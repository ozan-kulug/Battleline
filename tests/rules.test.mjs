/* Oyun kuralları: KP ve kart, sandbox, büyük gemi sınırları, destroyer füze saldırısı, yıkılabilir nokta geliri */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot,install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),U=await load('js/systems/units.js'),A=await load('js/systems/army.js'),O=await load('js/systems/orders.js'),E=await load('js/systems/economy.js'),Cb=await load('js/systems/combat.js'),Z=await load('js/systems/zones.js');
const ix=k=>C.SQUADS.findIndex(S=>S.k===k);

test('normal mod: 0 KP ile kart çağrılamaz; sandbox: KP ve kart düşmeden çağrılır, 3 sn varış',async()=>{const state=await boot('river');
  state.sandbox=false;state.money[0]=0;assert.equal(U.deploy(0,ix('tank')),false);
  state.sandbox=true;const av=state.avail[0][ix('tank')];assert.equal(U.deploy(0,ix('tank')),true);
  assert.equal(state.money[0],0);assert.equal(state.avail[0][ix('tank')],av);assert.equal(state.pending[0].at(-1).t,3);state.sandbox=false});

test('ordu kurma: en fazla 2 fırkateyn, 1 destroyer; Nehir Hattı\'nda büyük gemi yok',async()=>{await boot('coast');
  assert.deepEqual(A.checkArmy(['frig','frig','dest','inf'],1500).err,[]);assert.ok(A.addBlock(['frig','frig'],'frig',1500));assert.ok(A.addBlock(['dest'],'dest',1500));
  await boot('river');assert.equal(A.checkArmy(['frig','inf'],1500).ok,false)});

test('fırkateyn ve destroyer maç içinde çağrılamaz, hareket emri almaz',async()=>{const state=await boot('coast',[['dest','inf'],['inf']]);state.money[0]=5000;
  assert.equal(U.deploy(0,ix('frig')),false);assert.equal(U.deploy(0,ix('dest')),false);
  const d=state.units.find(u=>u.key==='destroyer');U.giveMove(d,400,1500,'move');assert.equal(d.dest,null)});

test('destroyer füzesi: geçersiz hedef ve yetersiz KP para harcamaz, geçerli atış bir kez 280 KP düşer',async()=>{const state=await boot('coast',[['dest','inf'],['inf']]);state.time=0;
  const d=state.units.find(u=>u.key==='destroyer');d.sel=true;state.money[0]=1000;
  O.setStrikeArm('tlam');O.strikeAt(100,1000);assert.equal(state.money[0],1000,'denize Tomahawk');
  O.setStrikeArm('hpn');O.strikeAt(150,1000);assert.equal(state.money[0],1000,'gemisiz Harpoon');
  state.money[0]=100;O.setStrikeArm('tlam');O.strikeAt(3650,1350);assert.equal(state.money[0],100,'yetersiz KP');
  state.money[0]=1000;const p0=state.proj.length;O.setStrikeArm('tlam');O.strikeAt(3650,1350);assert.equal(state.money[0],720);assert.equal(state.proj.length,p0+1)});

test('nokta geliri sağlamlıkla düşer: fabrika sağlam 10, yıkık 3 KP/sn (taban)',async()=>{const state=await boot('river');
  const o=state.objs.find(x=>x.k==='factory'&&x.x<C.W/2);o.owner=0;o.own=100;
  const inc=()=>{state.money[0]=0;E.perSecond();return state.money[0]};
  assert.equal(Math.round(inc()*10)/10,10);for(const b of o.bl)Cb.hurtB(b,b.max+1,0);assert.equal(Z.zoneEff(o),0);assert.equal(Math.round(inc()*10)/10,3)});
