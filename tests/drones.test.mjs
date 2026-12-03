/* Kamikaze dronların kendiliğinden dalışı: destedeki dron her iki modda dalar, operatör dronu oyuncu modunda dalmaz, uçarken dalmaz */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot,install,load} from './helpers/env.mjs';
install();
const C=await load('js/config.js'),U=await load('js/systems/units.js'),Air=await load('js/systems/air.js');
const state=await boot('river');
const ix=k=>C.SQUADS.findIndex(S=>S.k===k);
const e=U.spawnSquad(1,ix('tank'),1500,1500).m[0];state.vis=[new Set([e.id]),new Set()];
const op=U.spawnSquad(0,ix('dronop'),1100,1500).m[0];
const dives=opts=>{const d=U.spawnSquad(0,ix('fpv'),1200,1500).m[0];Object.assign(d,{x:1200,y:1500,dest:null,mode:'move',hold:false,home:false,kTgt:null},opts);Air.updDrone(d,1/60);const r=d.kTgt===e;d.hp=0;d.gone=true;return r};
const away={dest:{x:2000,y:1500},mode:'move'},atk={dest:{x:2000,y:1500},mode:'attack'};

for(const man of [false,true])test(`mod: ${man?'Ben yönetirim':'Operatör yönetir'}`,()=>{state.droneManual=man;
  assert.equal(dives({}),true,'destedeki dron boşta');assert.equal(dives(away),false,'destedeki dron uçarken');assert.equal(dives(atk),true,'destedeki dron saldırıda');
  assert.equal(dives({op}),!man,'operatör dronu boşta');assert.equal(dives({op,...atk}),true,'operatör dronu saldırıda');state.droneManual=false});
test('ölü hedefe dalmaz',()=>{const hp=e.hp;e.hp=0;assert.equal(dives({}),false);e.hp=hp});
