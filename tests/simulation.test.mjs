import test from 'node:test';import assert from 'node:assert/strict';import {Simulation,validate} from '../src/simulation.mjs';import {railway} from '../src/railway.mjs';
test('valid graph',()=>assert.equal(validate(railway),true));
test('mechanical route',()=>{let s=new Simulation(railway);assert.equal(s.action('release'),false);for(let a of ['inspect','collect','detach','lift','align','release'])assert.equal(s.action(a),true);assert.equal(s.state,'escaped');assert.equal(s.objects.get('board').visible,true);assert.equal(s.objects.get('module').visible,true)});
test('signal route',()=>{let s=new Simulation(railway);for(let a of ['beacon','pattern','rescue'])assert.equal(s.action(a),true);assert.equal(s.state,'escaped')});
test('timeout and reset',()=>{let s=new Simulation(railway);s.tick(100);assert.equal(s.state,'failed');assert.equal(s.action('inspect'),false);s.reset();assert.equal(s.state,'running');assert.equal(s.elapsed,0)});
test('pause',()=>{let s=new Simulation(railway);s.paused=true;s.tick(100);assert.equal(s.elapsed,0);assert.equal(s.action('inspect'),false)});
test('grab reach and exclusivity',()=>{let s=new Simulation(railway);assert.equal(s.grab('left','tool',[0,0,0]),false);s.action('inspect');assert.equal(s.grab('left','tool',[-.8,.5,1.5]),true);assert.equal(s.grab('right','tool',[-.8,.5,1.5]),false);assert.equal(s.move('left',[100,0,0],[0,0,0]),false);assert.equal(s.release('left'),true)});
test('unreachable graph',()=>assert.throws(()=>validate({...railway,actions:[{id:'a',requires:['b'],exit:true}]})));

