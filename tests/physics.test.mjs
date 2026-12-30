import test from 'node:test';
import assert from 'node:assert/strict';
import RAPIER from '@dimforge/rapier3d-compat';
import {PhysicsAdapter} from '../src/physics.mjs';
import {RailwayPlay,fastenerIds} from '../src/railway-play.mjs';
import {railway} from '../src/railway.mjs';
await RAPIER.init();
const origin=[0,1.05,3];
test('Rapier: fixed components, release, falling, physical grab, module clearance',()=>{
 const physics=new PhysicsAdapter(RAPIER,railway.objects);
 try{
  const game=new RailwayPlay(physics);
  const initial=physics.pose('board').position;
  for(let i=0;i<30;i++)game.step(1/60);
  assert.deepEqual(physics.pose('board').position,initial);
  assert.equal(game.interact('crate').ok,true);
  assert.equal(game.grab('left','tool',origin).ok,true);
  for(const id of fastenerIds)assert.equal(game.interact(id).ok,true);
  for(let i=0;i<60;i++)game.step(1/60,{left:[-.35,.7,2]});
  assert.ok(physics.pose('board').position[1]<initial[1]-.1,'released board must fall');
  assert.ok(physics.pose('board').position[1]>-.03,'board must collide with floor');
  assert.equal(game.sim.objects.get('board').visible,true);
  assert.equal(game.sim.objects.get('module').visible,false,'falling underneath does not clear panel');
  assert.equal(game.grab('right','board',origin).ok,true);
  for(let i=0;i<120;i++)game.step(1/60,{left:[-.35,.7,2],right:[.35,.85,2.1]});
  assert.equal(game.sim.objects.get('module').visible,true,'actual displaced board reveals module');
  assert.equal(game.release('right'),true);
  assert.equal(physics.bodies.get('board').held,false);
  assert.equal(game.interact('module').ok,true);
  assert.equal(game.interact('module').ok,true);
  assert.equal(game.sim.state,'escaped');
 } finally {physics.dispose()}
});
test('Rapier: rebuilding world restores fixed board and hidden props',()=>{
 const physics=new PhysicsAdapter(RAPIER,railway.objects);
 try{assert.equal(physics.bodies.get('board').movable,false);assert.equal(physics.bodies.get('tool').b.isEnabled(),false);assert.equal(physics.bodies.get('module').b.isEnabled(),false)}finally{physics.dispose()}
});
