/* Çeviri: İngilizce modda HTML kimlikleri korunur (Devriye Botu ordu ekranı çökmesinin önlenmesi) */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {install,load} from './helpers/env.mjs';
install('en');
const I=await load('js/i18n.js');

test('İngilizce mod etkin',()=>assert.equal(I.lang,'en'));
test('data-* kimlikleri çevrilmez, metin ve title çevrilir',()=>{
  const h=I.tr('<button class="btn" data-add="bot" data-k="bot" title="Devriye Botu">Devriye Botu <b>BOT</b></button>');
  assert.match(h,/data-add="bot"/);assert.match(h,/data-k="bot"/);assert.match(h,/title="Patrol Boat"/);assert.match(h,/>Patrol Boat </);assert.match(h,/<b>PB<\/b>/)});
test('cümle kalıpları çevrilir',()=>assert.equal(I.tr('A noktası ele geçirildi'),'Point A captured'));
test('öznitelik ve parça kalıpları: aria-label, "arkasında", sandbox bütçe mesajı',()=>{
  assert.match(I.tr('<button aria-label="Bir Devriye Botu ekle">+</button>'),/aria-label="Add one Patrol Boat"/);
  assert.match(I.tr('<div class="row"><span>Gövde siperi</span><b>Duvar arkasında</b></div>'),/<b>Behind /);
  assert.equal(I.tr('Hazır · sınırsız bütçe (sandbox)'),'Ready · unlimited budget (sandbox)')});
