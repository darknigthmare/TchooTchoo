import test from 'node:test';
import assert from 'node:assert/strict';
import {Assembly,railwayAssembly} from '../src/assembly.mjs';
test('board requires both components',()=>{const a=new Assembly(railwayAssembly);assert.equal(a.detach('board'),false);assert.equal(a.detach('fastener-a','tool'),true);assert.equal(a.detach('board'),false);assert.equal(a.detach('fastener-b','tool'),true);assert.equal(a.detach('board'),true)});
test('tool compatibility and duplicate actions',()=>{const a=new Assembly(railwayAssembly);assert.equal(a.detach('fastener-a','wrong'),false);assert.equal(a.detach('fastener-a','tool'),true);assert.equal(a.detach('fastener-a','tool'),false);assert.equal(a.detach('unknown','tool'),false)});
test('reset and available actions',()=>{const a=new Assembly(railwayAssembly);assert.deepEqual(a.available('tool'),['fastener-a','fastener-b']);a.detach('fastener-a','tool');a.reset();assert.ok(a.snapshot().every(p=>!p.detached));assert.deepEqual(a.available(),[])});
