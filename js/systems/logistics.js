/* systems/logistics.js — Taraf geneli yakıt ve mühimmat stoğu (state.lgs, değerler config.js LOG).
   Üretim: üs hattı + tutulan depo (yakıt, mühimmat), havaalanı (yakıt), fabrika (mühimmat); nokta sağlamlığıyla ölçeklenir.
   Tüketim: hareket eden araç, gemi ve helikopter yakıt; ikmalde doldurulan mühimmat; uçak kalkışı yakıt.
   Kayıp: yakıt tankı, hangar, mühimmat ambarı ve ikmal kamyonu vurulunca stoktan düşer.
   Sıkıntı: yakıt LOG.low altında araçlar yavaşlar (en az %15 hız); uçak hazırlığı ve araç takviyesi gecikir; mühimmat azalınca ikmal kısılır. */
import {state} from '../state.js';
import {LOG} from '../config.js';
import {log} from '../ui/feedback.js';
import {zoneEff} from './zones.js';

/* sandbox modunda oyuncunun stoğu sınırsız */
const free=s=>s===0&&state.sandbox;
function lgReset(){state.lgs=[0,1].map(()=>({fuel:LOG.start,ammo:LOG.start,pf:0,pa:0,wfuel:0,wammo:0}))}
function lgUse(s,k,a){const g=state.lgs&&state.lgs[s];if(!g||free(s))return;g[k]=Math.max(0,g[k]-a)}
/* 0..1 sıkıntı çarpanı: stok LOG.low üstünde 1, 0'da 0 */
const fuelF=s=>{const g=state.lgs&&state.lgs[s];return!g||free(s)?1:Math.min(1,g.fuel/LOG.low)};
const ammoF=s=>{const g=state.lgs&&state.lgs[s];return!g||free(s)?1:Math.min(1,g.ammo/LOG.low)};
/* yapı/kamyon kaybı: stoktan düş, oyuncuya bildir */
function lgLose(s,k,a){if(s<0||!state.lgs)return;lgUse(s,k,a);if(s===0&&!free(0))log(`${k==='fuel'?'Yakıt':'Mühimmat'} stoğu vuruldu: −${Math.round(a)}`,'bad')}
const MSG={fuel:['Yakıt yeniden yeterli','Yakıt azaldı: araçlar yavaşlıyor, takviye ve uçaklar gecikiyor','Yakıt bitti: araçlar çok yavaş ilerliyor'],ammo:['Mühimmat yeniden yeterli','Mühimmat azaldı: ikmal kısıldı','Mühimmat bitti: ikmal durdu']};
/* saniyede bir: üretim, yakıt tüketimi ve sıkıntı bildirimleri */
function updLogistics(dt){if(!state.lgs)return;for(const s of [0,1]){const g=state.lgs[s];let pf=LOG.base,pa=LOG.base;
    for(const o of state.objs){if(o.owner!==s)continue;const r=LOG.prod[o.k];if(!r)continue;const e=zoneEff(o);pf+=(r.fuel||0)*e;pa+=(r.ammo||0)*e}
    /* tüketim hızla orantılı: sıkıntıda yavaşlayan araç daha az yakar, böylece araçlar donmaz, üretimin yettiği hızda ilerler */
    g.pf=pf;g.pa=pa;let use=0;const sf=fuelF(s);
    for(const u of state.units)if(u.side===s&&u.moving&&!u.d.inf&&!u.d.plane&&!u.d.drone&&!u.d.fixed)use+=(u.d.heli?LOG.useHeli:u.d.naval?LOG.useShip:u.d.aF>=6?LOG.useHeavy:LOG.useVeh)*Math.max(.15,sf);
    if(free(s)){g.fuel=g.ammo=LOG.cap;continue}
    g.fuel=Math.min(LOG.cap,Math.max(0,g.fuel+(pf-use)*dt));g.ammo=Math.min(LOG.cap,Math.max(0,g.ammo+pa*dt));
    if(s===0)for(const k of ['fuel','ammo']){const st=g[k]<=0?2:g[k]<LOG.low?1:0,w='w'+k;if(st!==g[w]){if(st>g[w]||st===0)log(MSG[k][st],st?'bad':'good');g[w]=st}}}}

export {ammoF,fuelF,lgLose,lgReset,lgUse,updLogistics};
