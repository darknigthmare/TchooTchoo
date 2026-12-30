import test from 'node:test';
import assert from 'node:assert/strict';
import {RailwayPlay,fastenerIds} from '../src/railway-play.mjs';
import {railway} from '../src/railway.mjs';

class FakePhysics{
 constructor(){this.objects=new Map(railway.objects.map(o=>[o.id,{...o,position:[...o.position]}]));this.targets=new Map()}
 unlock(id){const o=this.objects.get(id);if(!o?.visible)return false;o.movable=true;return true}
 visible(id,v){this.objects.get(id).visible=v}
 pose(id){return {position:[...this.objects.get(id).position]}}
 hold(id,p){this.targets.set(id,p)}
 release(id){this.targets.delete(id)}
 step(){for(const [id,p] of this.targets)this.objects.get(id).position=[...p]}
}
const origin=[0,1.05,3];
function start(){const p=new FakePhysics();return {p,g:new RailwayPlay(p)}}
function detach(g){assert.equal(g.interact('crate').ok,true);assert.equal(g.grab('left','tool',origin).ok,true);for(const id of fastenerIds)assert.equal(g.interact(id).ok,true)}
test('pieces start fixed and cannot be detached without the virtual tool',()=>{const {g}=start();assert.equal(g.grab('right','board',origin).ok,false);assert.equal(g.interact('fastener-a').ok,false);assert.equal(g.sim.objects.get('fastener-a').movable,false)});
test('each component remains visible, and both are required to release the board',()=>{const {g,p}=start();g.interact('crate');g.grab('left','tool',origin);assert.equal(g.interact('fastener-a').ok,true);assert.equal(g.interact('fastener-a').ok,false);assert.equal(p.objects.get('fastener-a').visible,true);assert.equal(p.objects.get('fastener-a').movable,true);assert.equal(g.grab('right','fastener-a',origin).ok,true);g.release('right');assert.equal(g.sim.objects.get('board').movable,false);assert.equal(g.interact('fastener-b').ok,true);assert.equal(g.sim.objects.get('board').movable,true);assert.equal(g.sim.objects.get('module').visible,false)});
test('module only appears after physical displacement and board remains reusable',()=>{const {g,p}=start();detach(g);g.step(.016);assert.equal(g.sim.objects.get('module').visible,false);assert.equal(g.grab('right','board',origin).ok,true);g.step(.016,{right:[0,.8,2]});assert.equal(p.objects.get('module').visible,true);assert.equal(g.sim.objects.get('board').visible,true);assert.equal(g.interact('module').ok,true);assert.equal(g.interact('module').ok,true);assert.equal(g.sim.state,'escaped')});
test('alternate route and timeout are retained',()=>{let {g}=start();for(let i=0;i<3;i++)assert.equal(g.interact('beacon').ok,true);assert.equal(g.sim.state,'escaped');({g}=start());g.step(91);assert.equal(g.sim.state,'failed');assert.equal(g.interact('crate').ok,false)});
test('new run restores attached parts, hidden tool and module',()=>{const {g}=start();detach(g);const next=start().g;assert.equal(next.sim.objects.get('board').movable,false);assert.equal(next.sim.objects.get('tool').visible,false);assert.equal(next.sim.objects.get('module').visible,false);assert.equal(next.assembly.detached.size,0)});
