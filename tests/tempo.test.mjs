/* Tempo: gerçekçi hızlar, nokta ele geçirme süresi, YZ açılış evresi (oyuncu emir vermeden maç simülasyonu) */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot,install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),L=await load('js/game-loop.js'),A=await load('js/systems/army.js'),E=await load('js/systems/economy.js'),U=await load('js/systems/units.js');

test('gerçek hızlar (sp0) gerçekçi, oyun hızı = sp0 × MOVE çarpanı; uçaklar değişmedi',()=>{for(const [k,d] of Object.entries(C.DEF)){if(d.inf)assert.ok(d.sp0<=6.5,k);else if(d.veh&&!d.naval)assert.ok(d.sp0<=35,k);
  if(!d.air&&d.sp0)assert.equal(d.sp,d.sp0*(d.inf?C.MOVE.inf:d.naval?C.MOVE.naval:C.MOVE.veh),k)}assert.equal(C.DEF.mr.sp,245);assert.equal(C.DEF.rifle.sp,20)});

test('4 askerle tarafsız nokta 10 sn\'de alınmaz, 14 sn\'de alınır',async()=>{const state=await boot('river');const o=state.objs.find(x=>x.k==='factory'&&x.x>C.W/2);
  state.units=state.units.filter(u=>u.side!==1);const sq=U.spawnSquad(1,C.SQUADS.findIndex(S=>S.k==='inf'),o.x,o.y);sq.m.slice(4).forEach(u=>u.hp=0);for(const u of sq.m)Object.assign(u,{x:o.x,y:o.y});state.units=state.units.filter(u=>u.hp>0);
  for(let t=0;t<40;t++)E.updObjs(.25);assert.equal(o.owner,-1);for(let t=0;t<16;t++)E.updObjs(.25);assert.equal(o.owner,1)});

test('YZ açılış evresinde (Normal 75 sn) oyuncu yarısındaki hiçbir noktayı almaz, ilk dakikada ortaya ulaşmaz',async()=>{const state=await boot('river',[A.DEFAULT_ARMY,A.autoArmy(1000)],true);
  const open=C.AIDIF[state.aiDiff].open;let front=C.W;
  for(let s=0;s<open;s+=1/30){L.simStep(1/30);for(const o of state.objs)if(o.owner===1)assert.ok(o.x>=C.W/2,`${o.n} (${o.k}) ${Math.round(state.time)} sn`);
    if(state.time<60)for(const u of state.units)if(u.side===1&&!u.d.air&&u.hp>0)front=Math.min(front,u.x)}
  assert.ok(front>C.W/2,'öncü x='+Math.round(front))});
