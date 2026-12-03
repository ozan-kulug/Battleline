/* Köprüler: hasara göre geçiş (%66 altı ağır araç, %33 altı tüm araç geçemez), hasarlı köprü kamyonla onarılır */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot,install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),Tm=await load('js/world/terrain.js'),Br=await load('js/systems/bridges.js'),{findPath}=await load('js/systems/pathfinding.js');
const state=await boot('river');
const br=state.bridges[0],tl=C.STRIKE.tlam.w;
const pass=()=>({tank:Tm.brPass(br,C.DEF.tank),hfa:Tm.brPass(br,C.DEF.hfa),ifv:Tm.brPass(br,C.DEF.ifv),inf:Tm.brPass(br,C.DEF.rifle)});

test('sağlam köprüden herkes geçer',()=>assert.deepEqual(pass(),{tank:true,hfa:true,ifv:true,inf:true}));
test('Tomahawk sonrası (%35): ağır araç geçemez, ZMA ve piyade geçer; tank rotası köprüyü kullanmaz',()=>{Br.hitBridge(br.x,br.y,tl,'bomb');
  assert.ok(br.hp/br.max<C.DMG.brHeavy&&br.hp/br.max>=C.DMG.brLight,'oran '+br.hp/br.max);assert.deepEqual(pass(),{tank:false,hfa:false,ifv:true,inf:true});
  const p=findPath({x:br.x-200,y:br.y,d:C.DEF.tank},br.x+200,br.y);assert.ok(!p||!p.some(q=>Math.abs(q.y-br.y)<40&&Math.abs(q.x-br.x)<80))});
test('hasarlı köprü kamyonla dolar',async()=>{const U=await load('js/systems/units.js');const ix=C.SQUADS.findIndex(S=>S.k==='supply');
  const e=Br.ends(br)[0],t=U.spawnSquad(0,ix,e.x,e.y).m[0];Object.assign(t,{x:e.x,y:e.y,dest:null,moving:false,repB:br});const h0=br.hp;Br.updBridges(10);assert.ok(br.hp>h0)});
