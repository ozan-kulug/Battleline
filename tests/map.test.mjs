/* Harita: nehir haritasının yapısı, kıyı haritası köprüleri, gemi rotaları ve düşman fabrikası */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),Tm=await load('js/world/terrain.js'),{state}=await load('js/state.js'),{findPath}=await load('js/systems/pathfinding.js');
const gen=k=>{C.setMap(k);Tm.genTerrain()};
const enemyFactory=()=>state.buildings.filter(b=>Math.hypot(b.x+b.w/2-3450,b.y+b.h/2-2380)<260);

test('Nehir Hattı: orta nehir, 3 köprü, 11 nokta, düşman fabrikası 3 bina',()=>{gen('river');
  for(let y=0;y<C.H;y+=97)assert.equal(C.riverX(y),C.midX(y));
  assert.equal(state.bridges.length,3);assert.equal(Tm.OBJ0.length,11);assert.equal(enemyFactory().length,3)});

test('Kıyı Cephesi: 6 köprünün hepsinden tank geçer, düşman fabrikası 3 bina, 10 nokta',()=>{gen('coast');
  assert.equal(state.bridges.length,6);assert.equal(Tm.OBJ0.length,10);assert.equal(enemyFactory().length,3);
  for(const q of state.bridges){const e=q.L+30;assert.ok(findPath({x:q.x-q.dx*e,y:q.y-q.dy*e,d:C.DEF.tank},q.x+q.dx*e,q.y+q.dy*e),q.n+' geçilemiyor')}});

test('Kıyı Cephesi: devriye botu limandan nehrin doğu ucuna gider, rota karaya taşmaz',()=>{gen('coast');
  const P=C.MAP.port,p=findPath({x:150,y:P.y,d:C.DEF.boat},4700,2683);assert.ok(p&&p.length);
  let px=150,py=P.y;for(const s of p){const L=Math.hypot(s.x-px,s.y-py);for(let d=0;d<=L;d+=8)assert.ok(Tm.riverAt(px+(s.x-px)*d/L,py+(s.y-py)*d/L,2));px=s.x;py=s.y}});

test('Kıyı Cephesi: büyük gemi nehre giremez, açık denizde kalır',()=>{gen('coast');
  assert.equal(Tm.shipAt(C.DEF.destroyer,2428,1536),false);assert.equal(Tm.shipAt(C.DEF.destroyer,120,C.MAP.port.y),true);
  assert.equal(findPath({x:120,y:C.MAP.port.y,d:C.DEF.destroyer},2428,1536),null)});

test('Devriye botu için gemi suyu ile nehir sorgusu aynı',()=>{for(const k of ['river','coast']){gen(k);
  for(let y=4;y<C.H;y+=61)for(let x=4;x<C.W;x+=61)assert.equal(Tm.shipAt(C.DEF.boat,x,y,6),Tm.riverAt(x,y,6))}});
