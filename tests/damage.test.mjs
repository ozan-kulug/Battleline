/* Hasar: kamikaze dron ve uçak mühimmatının doğrudan isabet, yakın patlama ve parça tesiri mesafeleri */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot,install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),U=await load('js/systems/units.js'),Air=await load('js/systems/air.js'),Pj=await load('js/systems/projectiles.js');
const state=await boot('river');
const ix=k=>C.SQUADS.findIndex(S=>S.k===k);
const X=1500,Y=1600;
const clear=()=>{state.units=[];state.squads=new Map();state.proj=[];state.vis=[new Set(),new Set()]};
/* tek birim: (X+dx, Y+dy), siper ve bina yok, ayakta */
const one=(k,dx=0,dy=0,side=1)=>{const u=U.spawnSquad(side,ix(k),X+dx,Y+dy).m[0];for(const m of u.sq?u.sq.m:[u])if(m!==u)m.hp=0;Object.assign(u,{x:X+dx,y:Y+dy,inB:null,cov:null,stM:'stand',trk:0,tur:0});return u};
const drone=t=>{state.vis[0].add(t.id);const d=U.spawnSquad(0,ix('fpv'),t.x+5,t.y).m[0];Object.assign(d,{x:t.x+5,y:t.y,dest:null,kTgt:t,home:false});Air.updDrone(d,1/60)};
const drop=(key,tgt)=>{const w=C.AW[key];state.proj.push({k:w.k,x:X,y:Y-50,sx:X,sy:Y-50,tx:X,ty:Y,t:0,T:.01,w,side:0,from:0,tgt,hit:!!tgt,ox:X,oy:Y-60});for(let i=0;i<3&&state.proj.length;i++)Pj.updProj(1/60)};

test('kamikaze dron: tanka 150 hasar, tankı tek başına yok etmez',()=>{clear();const t=one('tank');drone(t);assert.equal(t.hp,250)});
test('kamikaze dron: parça tesiri 5 m öldürür, 10 m öldürmez',()=>{clear();const tg=one('inf'),p5=one('inf',5),p10=one('inf',10);drone(tg);
  assert.ok(p5.hp<=0,'5 m');assert.ok(p10.hp>0,'10 m')});
test('lazer güdümlü bomba: tam isabet tankı yok eder; piyade 20 m ölür, 30 m yaşar',()=>{clear();const t=one('tank'),p20=one('inf',0,20),p30=one('inf',0,30);drop('lgb',t);
  assert.ok(t.hp<=0,'tank');assert.ok(p20.hp<=0,'20 m');assert.ok(p30.hp>0,'30 m')});
test('halı bombardımanındaki bomba: 45 m\'deki piyade yaşar',()=>{clear();const p=one('inf',0,45);drop('carpet',null);assert.ok(p.hp>0)});
test('roket: piyade 5 m ölür, 10 m yaşar',()=>{clear();const p5=one('inf',0,5),p10=one('inf',0,10);drop('rockets',null);assert.ok(p5.hp<=0);assert.ok(p10.hp>0)});
test('Tomahawk hasarı 520',()=>assert.equal(C.STRIKE.tlam.w.dmg,520));
