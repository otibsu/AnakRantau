import test from 'node:test';import assert from 'node:assert/strict';import {initialProfile,normalize,level,quest,ROUTE,PLACES} from '../src/data.js';
test('profile default',()=>{const p=initialProfile('Otib');assert.equal(p.cash,2500);assert.equal(level(p),1);assert.equal(p.name,'Otib')});
test('profile sanitization',()=>{const p=normalize({name:'  ',cash:-5,xp:Infinity,skin:75,body:9,shirt:'bad',inventory:['bad','brick'],position:[999,-999]});assert.equal(p.cash,0);assert.equal(p.xp,0);assert.equal(p.skin,2);assert.equal(p.body,1.2);assert.equal(p.shirt,'teal');assert.deepEqual(p.position,[43,-43]);assert(p.inventory.includes('brick'));assert(!p.inventory.includes('bad'))});
test('quest progression and level',()=>{const p=initialProfile();assert.equal(quest(p)[0],'Awal yang baru');p.work=1;p.xp=120;assert.equal(quest(p)[0],'Latihan untuk berkembang');assert.equal(level(p),2)});
test('closed bicycle route, unique destinations',()=>{assert.deepEqual(ROUTE[0],ROUTE.at(-1));assert.equal(new Set(PLACES.map(p=>p.id)).size,11);
for(const id of ['home','work','gym','arena','panco','race','coffee','shop','futsal','bambuTimur','bambuBarat'])assert(PLACES.some(p=>p.id===id),id)});
