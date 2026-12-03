/* Lojistik: yakıt/mühimmat stoğu, yapı kaybı, sıkıntı çarpanı, ikmalde mühimmat tüketimi, sandbox */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot,install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),Lg=await load('js/systems/logistics.js'),Cb=await load('js/systems/combat.js'),U=await load('js/systems/units.js');
const state=await boot('river');
const ix=k=>C.SQUADS.findIndex(S=>S.k===k);

test('başlangıç stoğu ve sıkıntı çarpanı',()=>{Lg.lgReset();assert.equal(state.lgs[0].fuel,C.LOG.start);assert.equal(Lg.fuelF(0),1);
  state.lgs[0].fuel=C.LOG.low/2;assert.equal(Lg.fuelF(0),.5);state.lgs[0].fuel=0;assert.equal(Lg.fuelF(0),0);Lg.lgReset()});

test('depodaki yakıt tankı vurulunca o noktayı tutan tarafın yakıtı düşer',()=>{Lg.lgReset();
  const o=state.objs.find(x=>x.k==='depot'&&x.x>C.W/2);o.owner=1;const tk=o.bl.find(b=>b.sh==='tank');assert.ok(tk);
  const f0=state.lgs[1].fuel;Cb.hurtB(tk,tk.max+1,0);assert.equal(state.lgs[1].fuel,f0-C.LOG.lose.tank);assert.equal(state.lgs[0].fuel,C.LOG.start)});

test('ikmal kamyonu imha edilince yakıt ve mühimmat kaybı',()=>{Lg.lgReset();const t=U.spawnSquad(0,ix('supply'),900,2600).m[0];const g=state.lgs[0];
  t.hp=0;Cb.kill(t);assert.equal(g.fuel,C.LOG.start-C.LOG.lose.truckFuel);assert.equal(g.ammo,C.LOG.start-C.LOG.lose.truckAmmo)});

test('sandbox: oyuncunun stoğu tavanda kalır',()=>{Lg.lgReset();state.sandbox=true;Lg.updLogistics(1);assert.equal(state.lgs[0].fuel,C.LOG.cap);state.sandbox=false;Lg.lgReset()});

test('hareket eden araçlar yakıt yakar, üretim tutulan noktalardan gelir',()=>{Lg.lgReset();for(const o of state.objs)o.owner=-1;
  const tanks=[0,1,2,3].map(i=>{const u=U.spawnSquad(1,ix('tank'),3000,600+i*60).m[0];u.moving=true;return u});
  const f0=state.lgs[1].fuel;Lg.updLogistics(1);assert.ok(Math.abs(state.lgs[1].fuel-(f0+C.LOG.base-4*C.LOG.useHeavy))<1e-9);
  for(const u of tanks)u.moving=false;const o=state.objs.find(x=>x.k==='depot'&&x.x>C.W/2);o.owner=1;Lg.updLogistics(1);assert.ok(state.lgs[1].pf>C.LOG.base)});

test('zarar veren yangında ölen araç düzgün imha edilir (kill): enkaz/kayıp sayımı ve kamyon lojistik kaybı',async()=>{Lg.lgReset();const E=await load('js/systems/economy.js');
  const t=U.spawnSquad(0,ix('supply'),900,2600).m[0];t.hp=2;state.fires.push({x:t.x,y:t.y,r:40,t:60,int:2,hurt:true});
  const lost=state.stats.lost[0],f0=state.lgs[0].fuel;E.perSecond();
  assert.equal(t.dead,1,'kill çağrılmadı');assert.equal(state.stats.lost[0],lost+1);assert.ok(state.lgs[0].fuel<f0,'kamyon yakıt kaybı yok');state.fires=[]});
