/* config.js — Sabitler ve oyun verisi: harita boyutları, arazi türleri, renkler, birlik/silah tanımları (DEF), takviye destesi (SQUADS), stratejik bölgeler (ZK), nehir geometrisi, yapay zekâ zorlukları. */

const W=4800;
const H=3000;
const CS=16;
const GW=W/CS;
const GH=H/CS;
const PI=Math.PI;
const TAU=PI*2;
const T={GRASS:0,FOREST:1,TOWN:2,ROAD:3,FIELD:4,WATER:5,FORD:6,SWAMP:7,CONC:8,BURNT:9};
const FINE=matchMedia('(pointer:fine)').matches;
const COL=[{hull:'#46657f',tur:'#5b819f',dark:'#1d2a35',ring:'#62a6e6',lt:'#9fcaf2'},{hull:'#82463c',tur:'#a05a4c',dark:'#341a16',ring:'#e2584b',lt:'#f2958a'},{hull:'#666861',tur:'#7a7c74',dark:'#2c2d29',ring:'#9a9c94',lt:'#b4b6ad'},{hull:'#2d2a25',tur:'#37332d',dark:'#141310',ring:'#555',lt:'#4a463f'}];
/* hızlar (sp, m/sn; 1 birim = 1 m): kara birimleri, gemiler ve dronlar gerçek hızlarının yaklaşık 3 katı (oyun zamanı sıkıştırılmış; oranlar gerçekçi:
   piyade ~5, tank ~27, ZMA ~33 arazide, yolda araç ×1,35). Uçak ve helikopterler harita küçük olduğundan gerçeğe yakın tutuldu */
const DEF={
 rifle:{n:'Tüfekçi',tag:'TÜF',hp:20,sp:5,vis:400,inf:1,gren:2,w:[{n:'Piyade tüfeği',r:270,dmg:9,ap:0,rl:1.2,acc:.42,k:'rifle',sup:5}]},
 mg:{n:'Makineli Tüfekçi',tag:'MAK',hp:22,sp:4.1,vis:400,inf:1,w:[{n:'Makineli tüfek',r:340,dmg:6,ap:0,rl:.14,acc:.17,k:'mg',sup:9,proneBonus:1.8}]},
 rpg:{n:'Roketatarcı',tag:'RKT',hp:20,sp:4.7,vis:380,inf:1,w:[{n:'Roketatar',r:230,dmg:120,ap:11,rl:5,acc:.5,k:'rpg',pen:'heat',ammo:5,soft:.35,splash:18,sup:25,anti:1},{n:'Tabanca',r:150,dmg:5,ap:0,rl:1.2,acc:.35,k:'rifle',sup:2}]},
 atgm:{n:'Güdümlü Füze Atıcı',tag:'GFA',hp:20,sp:3.8,vis:420,inf:1,w:[{n:'Güdümlü füze',r:420,dmg:140,ap:14,rl:7,acc:.75,k:'atgm',pen:'heat',ammo:4,soft:.3,stat:1,anti:1,sup:25},{n:'Tabanca',r:150,dmg:5,ap:0,rl:1.2,acc:.35,k:'rifle',sup:2}]},
 scout:{n:'Keşifçi',tag:'KŞF',hp:20,sp:6.2,vis:680,inf:1,stealth:1,w:[{n:'Karabina',r:240,dmg:8,ap:0,rl:1.1,acc:.42,k:'rifle',sup:4}]},
 sniper:{n:'Keskin Nişancı',tag:'KNŞ',hp:20,sp:5,vis:600,inf:1,stealth:1,w:[{n:'Keskin nişancı tüfeği',r:520,dmg:22,ap:0,rl:4,acc:.72,k:'snipe',sup:30,stat:1}]},
 mortar:{n:'Havancı',tag:'HVN',hp:20,sp:4.1,vis:360,inf:1,indirect:1,setupT:2.5,packT:1.5,trav:3,w:[{n:'81 mm havan',r:950,min:120,dmg:45,ap:3,rl:3.5,k:'mortar',splash:45,soft:1,sup:45,ammo:{he:18,smoke:6},scat:26,spd:380,base:1.4}]},
 ifv:{n:'Zırhlı Muharebe Aracı',tag:'ZMA',hp:240,stab:.65,crew:2,cap:6,sp:33,vis:460,aF:4,aS:3,aR:2,turn:2.2,ts:2.6,veh:1,smokeL:2,w:[{n:'25 mm top',r:350,dmg:15,ap:3,rl:.5,acc:.45,k:'auto',pen:'ke',ammo:150,sup:12},{n:'Eş eksenli makineli',r:300,dmg:5,ap:0,rl:.2,acc:.3,k:'mg',sup:8}]},
 tank:{n:'Ana Muharebe Tankı',tag:'TNK',hp:400,stab:.85,aps:3,era:{F:2,S:2},crew:3,sp:27,vis:420,aF:10,aS:6,aR:4,turn:1.4,ts:1.7,veh:1,smokeL:2,w:[{n:'120 mm top',r:440,dmg:120,ap:13,rl:4,acc:.7,k:'gun',pen:'ke',ammo:36,soft:.7,splash:22,sup:40,anti:1},{n:'Makineli tüfek',r:300,dmg:5,ap:0,rl:.2,acc:.3,k:'mg',sup:8}]},
 /* hassas füze aracı: topçu altyapısıyla (mevzilenme, ateş görevi, karşı batarya) çalışır; dsc: mesafeye bağlı dağılım (obüs .03), bld: binaya hasar çarpanı */
 hfa:{n:'Hassas Füze Aracı',tag:'HFA',hp:170,sp:33,vis:300,aF:1,aS:1,aR:1,turn:1.4,veh:1,indirect:1,setupT:6,packT:4,trav:.8,w:[{n:'Güdümlü füze',r:3200,min:500,dmg:180,ap:8,rl:10,k:'arty',splash:70,soft:1.2,sup:80,ammo:{he:6,smoke:0},scat:12,dsc:.006,spd:900,base:1.5,bld:3}]},
 arty:{n:'155 mm Obüs',tag:'OBS',hp:150,sp:24,vis:280,aF:1,aS:1,aR:1,turn:1.2,veh:1,indirect:1,setupT:5,packT:3,trav:.6,w:[{n:'155 mm obüs',r:1700,min:350,dmg:110,ap:6,rl:7,k:'arty',splash:80,soft:1.2,sup:70,ammo:{he:24,smoke:8},scat:55,spd:450,base:2.2}]},
 supply:{n:'İkmal Kamyonu',tag:'İKM',hp:120,sp:30,vis:300,aF:1,aS:1,aR:1,turn:2,veh:1,supply:1,w:[]},
 crew:{n:'Mürettebat',tag:'MÜR',hp:16,sp:5.3,vis:380,inf:1,w:[{n:'Tabanca',r:150,dmg:5,ap:0,rl:1.2,acc:.35,k:'rifle',sup:2}]},
 manpads:{n:'Omuzdan Füze Atıcı',tag:'OAF',hp:20,sp:4.4,vis:420,inf:1,w:[{n:'Omuzdan atılan füze',k:'irm',aaOnly:1,rLow:560,rHigh:0,dmg:100,pk:.62,rl:5,ammo:2,msp:620,stat:1},{n:'Tabanca',r:150,dmg:5,ap:0,rl:1.2,acc:.35,k:'rifle',sup:2}]},
 shorad:{n:'Kısa Menzilli Hava Savunma',tag:'KMH',hp:200,stab:.6,crew:2,sp:33,vis:460,aF:3,aS:2,aR:2,turn:2,ts:3,veh:1,w:[{n:'35 mm uçaksavar topu',r:480,dmg:12,ap:3,rl:.12,acc:.32,k:'flak',pen:'ke',ammo:400,sup:12},{n:'Kızılötesi füze',k:'irm',aaOnly:1,rLow:950,rHigh:950,dmg:110,pk:.72,rl:2.5,ammo:8,msp:680}]},
 sam:{n:'Orta Menzilli Hava Savunma',tag:'OMH',hp:150,sp:27,vis:300,aF:1,aS:1,aR:1,turn:1.4,ts:2,veh:1,radar:1,w:[{n:'Radar güdümlü füze',k:'sam',aaOnly:1,rLow:850,rHigh:1800,dmg:140,pk:.75,rl:4,ammo:6,msp:780,needRadar:1}]},
 heliA:{n:'Taarruz Helikopteri',tag:'THK',hp:180,sp:105,vis:520,aF:0,aS:0,aR:0,ts:3,air:1,heli:1,flares:4,w:[{n:'Tanksavar füzesi',r:500,dmg:140,ap:14,rl:5,acc:.78,k:'atgm',pen:'heat',ammo:8,soft:.3,stat:1,anti:1,sup:25},{n:'Roket',r:400,dmg:30,ap:3,rl:.3,acc:.4,k:'rocket',pen:'heat',ammo:38,splash:26,sup:35,soft:1},{n:'20 mm top',r:360,dmg:10,ap:3,rl:.12,acc:.35,k:'auto',pen:'ke',ammo:300,sup:10}]},
 heliT:{n:'Nakliye Helikopteri',tag:'NHK',hp:200,sp:115,vis:420,aF:0,aS:0,aR:0,ts:3,air:1,heli:1,flares:4,cap:12,w:[{n:'Kapı makineli tüfeği',r:300,dmg:5,ap:0,rl:.18,acc:.3,k:'mg',sup:8}]},
 cas:{n:'Taarruz Uçağı',tag:'TUÇ',hp:170,sp:200,turn:1.05,vis:0,air:1,plane:1,fuel:150,flares:6,rearm:45,pay:{gun:3,rockets:2},w:[]},
 mr:{n:'Çok Rollü Uçak',tag:'ÇRU',hp:110,sp:245,turn:1.2,vis:0,air:1,plane:1,fuel:120,flares:6,rearm:50,pay:{lgb:4,aam:2},w:[]},
 sead:{n:'SEAD Uçağı',tag:'SEAD',hp:110,sp:245,turn:1.2,vis:0,air:1,plane:1,fuel:120,flares:6,rearm:55,pay:{arm:4,aam:2},w:[]},
 ftr:{n:'Hava Üstünlük Uçağı',tag:'AVC',hp:120,sp:265,turn:1.45,vis:0,air:1,plane:1,fuel:130,flares:8,rearm:40,pay:{aam:4,ir:2},w:[]},
 rec:{n:'Keşif Uçağı',tag:'KŞU',hp:100,sp:270,turn:1.3,vis:780,gvis:1,air:1,plane:1,fuel:150,flares:8,rearm:40,pay:{},w:[]},
 tb2:{n:'Silahlı İHA',tag:'SİHA',hp:70,sp:108,turn:1.1,vis:620,gvis:1,air:1,plane:1,uav:1,highOnly:1,fuel:280,flares:0,rearm:45,pay:{mam:4},w:[]},
 uav:{n:'Keşif Dronu',tag:'DRN',hp:25,sp:60,vis:520,aF:0,aS:0,aR:0,ts:4,air:1,heli:1,drone:1,uav:1,bat:160,flares:0,w:[]},
 fpv:{n:'Kamikaze Dron',tag:'KMK',hp:15,sp:105,vis:300,aF:0,aS:0,aR:0,ts:6,air:1,heli:1,drone:1,uav:1,fpv:1,bat:110,flares:0,w:[]},
 /* dron operatörü: kamikaze dron fırlatır ve yönetir; drones: başlangıç stoku (kişi başı), ctrl: kontrol menzili (aşılırsa bağlantı kopar) */
 dop:{n:'Dron Operatörü',tag:'DOP',hp:20,sp:4.7,vis:420,inf:1,dronOp:1,drones:3,ctrl:1400,w:[{n:'Karabina',r:240,dmg:8,ap:0,rl:1.1,acc:.4,k:'rifle',sup:4}]},
 /* gemiler: naval:1 olan birlik karaya çıkamaz; ship: SHIPC sınıfı (seyir alanı ve gövde boyutu; yoksa 'patrol').
    Yeni gemi: DEF'e naval:1 ve ship ile birlik, SQUADS sonuna {k,n,cost,m:[...],cat:'deniz'}, AVE ve ROLE'a birer satır. */
 boat:{n:'Devriye Botu',tag:'BOT',hp:160,sp:60,vis:480,aF:2,aS:2,aR:1,turn:1.6,ts:2.5,veh:1,naval:1,ship:'patrol',w:[{n:'12,7 mm makineli',r:360,dmg:8,ap:1,rl:.18,acc:.3,k:'mg',sup:10}]},
 /* büyük gemiler: hareket etmez (fixed), yalnızca ordu kurma ekranında alınır (SQUADS pre) ve açık denize konuşlanır; radarlı (SEAD hedefi olur).
    ciws: yakın savunma topu sayısı; ciwsR menzil, ciwsPk vuruş olasılığı: gemiye gelen roket, füze, bomba ve mermileri havada vurur (projectiles.js pointDefense) */
 frigate:{n:'Fırkateyn',tag:'FRK',hp:1400,sp:0,vis:950,aF:4,aS:4,aR:3,turn:0,ts:1.2,veh:1,naval:1,ship:'frigate',fixed:1,radar:1,ciws:1,ciwsR:380,ciwsPk:.5,w:[
   {n:'76 mm baş topu',r:1150,dmg:50,ap:6,rl:1.4,acc:.5,k:'gun',pen:'ke',ammo:320,soft:1,splash:32,sup:40},
   {n:'Yakın savunma topu',r:380,dmg:10,ap:2,rl:.06,acc:.35,k:'flak',pen:'ke',ammo:1500,sup:8},
   {n:'Kısa menzilli füze',k:'irm',aaOnly:1,rLow:800,rHigh:800,dmg:110,pk:.66,rl:3,ammo:8,msp:700},
   {n:'Orta menzilli füze (24 hücre)',k:'sam',aaOnly:1,rLow:900,rHigh:2100,dmg:140,pk:.72,rl:3.5,ammo:24,msp:820,needRadar:1}]},
 destroyer:{n:'Destroyer',tag:'DST',hp:2300,sp:0,vis:1150,aF:5,aS:5,aR:4,turn:0,ts:1,veh:1,naval:1,ship:'destroyer',fixed:1,radar:1,strike:1,ciws:2,ciwsR:460,ciwsPk:.6,w:[
   {n:'127 mm baş topu',r:1400,dmg:95,ap:9,rl:3,acc:.5,k:'gun',pen:'ke',ammo:400,soft:1,splash:55,sup:55},
   {n:'Yakın savunma topu',r:460,dmg:11,ap:2,rl:.05,acc:.38,k:'flak',pen:'ke',ammo:1500,sup:8},
   {n:'Yakın savunma topu',r:460,dmg:11,ap:2,rl:.05,acc:.38,k:'flak',pen:'ke',ammo:1500,sup:8},
   {n:'Gelişmiş kısa menzilli füze',k:'irm',aaOnly:1,rLow:1100,rHigh:1100,dmg:120,pk:.78,rl:2,ammo:16,msp:760},
   {n:'Uzun menzilli füze (96 hücre)',k:'sam',aaOnly:1,rLow:950,rHigh:2700,dmg:150,pk:.8,rl:2.5,ammo:96,msp:900,needRadar:1}]},
 bmb:{n:'Stratejik Bombardıman',tag:'BMB',hp:280,sp:165,turn:.55,vis:0,air:1,plane:1,highOnly:1,fuel:170,flares:10,rearm:90,pay:{carpet:1},w:[]},
};
/* Oyun hızı çarpanı: DEF'teki sp değerleri gerçek hızlardır (m/sn); haritada oynanabilirlik için hava dışı birimler
   sınıf içi oranlar korunarak hızlandırılır (kullanıcı geri bildirimi 2026-12-04: gerçek hızlar çok yavaş). */
const MOVE={inf:4,veh:1.8,naval:1.5};
for(const d of Object.values(DEF))if(!d.air&&d.sp){d.sp0=d.sp;d.sp*=d.inf?MOVE.inf:d.naval?MOVE.naval:MOVE.veh}
const SQUADS=[
 {k:'inf',n:'Piyade Mangası',cost:70,m:['rifle','rifle','rifle','rifle','mg','rpg'],cat:'kara'},
 {k:'at',n:'Tanksavar Timi',cost:110,m:['atgm','atgm','rifle'],cat:'kara'},
 {k:'recon',n:'Keşif Timi',cost:80,m:['scout','scout','sniper'],cat:'kara'},
 {k:'mortar',n:'Havan Timi',cost:100,m:['mortar','mortar'],cat:'kara'},
 {k:'supply',n:'İkmal Kamyonu',cost:80,m:['supply'],cat:'kara'},
 {k:'ifv',n:'Zırhlı Muharebe Aracı',cost:160,m:['ifv'],cat:'kara'},
 {k:'mech',n:'Mekanize Piyade',cost:220,m:['ifv'],cat:'kara'},
 {k:'tank',n:'Ana Muharebe Tankı',cost:280,m:['tank'],cat:'kara'},
 {k:'arty',n:'Obüs Bataryası',cost:210,m:['arty'],cat:'kara'},
 {k:'manpads',n:'Hava Savunma Timi',cost:90,m:['manpads','manpads'],cat:'hsv'},
 {k:'shorad',n:'Kısa Menzilli Hava Savunma',cost:170,m:['shorad'],cat:'hsv'},
 {k:'sam',n:'Orta Menzilli Hava Savunma',cost:220,m:['sam'],cat:'hsv'},
 {k:'heliA',n:'Taarruz Helikopteri',cost:240,m:['heliA'],cat:'hava'},
 {k:'heliT',n:'Hava İndirme Mangası',cost:190,m:['heliT'],cat:'hava'},
 {k:'cas',n:'Taarruz Uçağı',cost:220,plane:'cas',m:[],cat:'hava'},
 {k:'mr',n:'Çok Rollü Uçak',cost:240,plane:'mr',m:[],cat:'hava'},
 {k:'sead',n:'SEAD Uçağı',cost:200,plane:'sead',m:[],cat:'hava'},
 {k:'ftr',n:'Hava Üstünlük Uçağı',cost:200,plane:'ftr',m:[],cat:'hava'},
 {k:'bmb',n:'Stratejik Bombardıman',cost:340,plane:'bmb',m:[],cat:'hava'},
 {k:'rec',n:'Keşif Uçağı',cost:120,plane:'rec',m:[],cat:'hava'},
 {k:'tb2',n:'Silahlı İHA',cost:210,plane:'tb2',m:[],cat:'hava'},
 {k:'uav',n:'Keşif Dronu',cost:55,m:['uav'],cat:'hava'},
 {k:'fpv',n:'Kamikaze Dron Timi',cost:110,m:['fpv','fpv','fpv'],cat:'hava'},
 /* sona eklendi: önceki dizinler (deste, varsayılan başlangıç) değişmesin */
 {k:'dronop',n:'Dron Operatör Timi',cost:130,m:['dop','dop'],cat:'kara'},
 /* gemiler (cat:'deniz'): deste ve ordu ekranında Deniz sekmesi/kategorisi otomatik görünür */
 {k:'bot',n:'Devriye Botu',cost:120,m:['boat'],cat:'deniz'},
 /* pre: yalnızca ordu kurma ekranında alınır, maç içi destede yoktur */
 {k:'frig',n:'Fırkateyn',cost:380,m:['frigate'],cat:'deniz',pre:1},
 {k:'dest',n:'Destroyer',cost:620,m:['destroyer'],cat:'deniz',pre:1},
 {k:'hfa',n:'Hassas Füze Aracı',cost:260,m:['hfa'],cat:'kara'},
];
/* uçak mühimmatı */
/* uçak mühimmatı: ana değerler doğrudan isabet (güdümlülerde), bina, siper, köprü ve krater içindir; blast: araçları da etkileyen yakın patlama,
   frag: yalnız piyadeye parça tesiri. Yaklaşık değerler: 227 kg bomba (GBU-12/Mk-82) ~28 m öldürücü, ~45 m yaralar; 70 mm roket ~8 m; 30 mm HEI ~3 m.
   crit: güdümlü doğrudan isabet araçta alt sistem hasarı ve mürettebat terki yapabilir */
const AW={
 gun:{n:'30 mm top',dmg:22,ap:7,splash:6,sup:30,k:'agun',soft:1,top:1,blast:{dmg:22,ap:7,splash:5,sup:30,k:'agun',top:1},frag:{dmg:25,ap:0,splash:6,sup:30,k:'frag',soft:1}},
 rockets:{n:'Roket salvosu',dmg:70,ap:8,splash:20,sup:50,k:'arock',soft:1,top:1,blast:{dmg:70,ap:8,splash:6,sup:50,k:'arock',top:1},frag:{dmg:30,ap:0,splash:20,sup:50,k:'frag',soft:1}},
 lgb:{n:'Lazer güdümlü bomba',dmg:700,ap:30,splash:35,sup:100,k:'lgb',soft:1.2,top:1,crit:1,range:900,blast:{dmg:420,ap:6,splash:16,sup:100,k:'bomb',top:1,soft:1.2},frag:{dmg:40,ap:1,splash:45,sup:100,k:'frag',soft:1}},
 carpet:{n:'Halı bombardımanı',dmg:240,ap:6,splash:35,sup:100,k:'bomb',soft:1.2,top:1,blast:{dmg:420,ap:6,splash:16,sup:100,k:'bomb',top:1,soft:1.2},frag:{dmg:40,ap:1,splash:45,sup:100,k:'frag',soft:1}},
 aam:{n:'Radar güdümlü hava-hava füzesi',k:'aam',dmg:130,pk:.72,range:1250,msp:950},
 ir:{n:'Kızılötesi hava-hava füzesi',k:'irm',dmg:110,pk:.78,range:520,msp:800},
 arm:{n:'Anti-radyasyon füzesi',k:'arm',dmg:180,ap:20,pk:.9,range:1500,msp:700},
 mam:{n:'Akıllı mikro mühimmat',dmg:260,ap:24,splash:15,sup:60,k:'lgb',soft:1,top:1,crit:1,pen:'heat',range:700,frag:{dmg:30,ap:0,splash:15,sup:60,k:'frag',soft:1}},
 /* kamikaze dron (RPG-7 türü başlık): kümülatif (HEAT) başlık doğrudan hedefi üstten deler, araçta alt sistem hasarı ve mürettebat terki olabilir;
    parça tesiri ayrı: ~7 m içinde öldürücü, ~12 m'ye kadar yaralar, araçlara etkisiz */
 fpv:{n:'Kamikaze harp başlığı',dmg:150,ap:22,splash:0,sup:70,k:'fpv',soft:1,top:1,pen:'heat'},
 fpvFrag:{n:'Parça tesiri',dmg:40,ap:0,splash:12,sup:70,k:'frag',soft:1},
};
const PAYN={gun:'30 mm top (geçiş)',rockets:'Roket salvosu',lgb:'Lazer güdümlü bomba',aam:'Hava-hava füzesi (radar)',ir:'Hava-hava füzesi (IR)',arm:'Anti-radyasyon füzesi',carpet:'Halı bombardımanı',mam:'Akıllı mikro mühimmat'};
const AIRMUL={rifle:.15,mg:.45,snipe:.2,auto:.9,flak:1,gun:.6,rpg:.8,atgm:.9,rocket:.5};
const RANKN=['Acemi','Tecrübeli','Kıdemli','Elit'];
const FMN={free:'Serbest ateş',ret:'Sadece karşılık',hold:'Ateş kes'};
const AVE={inf:[14,5],mech:[8,10],at:[8,6],recon:[6,5],mortar:[5,7],supply:[5,8],ifv:[8,10],tank:[8,14],arty:[4,16],manpads:[8,6],shorad:[5,12],sam:[3,14],heliA:[5,10],heliT:[5,10],cas:[4,0],mr:[3,0],sead:[3,0],ftr:[4,0],bmb:[2,0],rec:[3,0],tb2:[3,0],uav:[6,6],fpv:[6,6],dronop:[5,7],bot:[3,8],frig:[2,0],dest:[1,0],hfa:[3,18]};
SQUADS.forEach(S=>{S.av=AVE[S.k][0];S.eta=AVE[S.k][1]});
const GREN={n:'El bombası',dmg:40,ap:1,splash:34,soft:1,sup:50,k:'gren'};
const COVN={trench:'Siper hattı',sandbag:'Kum torbası',wall:'Taş duvar',hedge:'Çit',fox:'Tüfekçi çukuru',rubble:'Enkaz',wreck:'Araç enkazı'};
const STN={stand:'Ayakta',crouch:'Çömelmiş',prone:'Yatık'};
/* gemi sınıfları — nav: 'all' nehir ve deniz (köprü altından geçer) | 'sea' yalnız açık deniz (nehre ve nehir ağzına girmez, nehir haritasında kullanılamaz);
   L/B: gövde boyu/eni (px): çizim, çarpışma, seçim ve isabet dağılımı buna göre */
const SHIPC={patrol:{n:'Devriye',nav:'all',L:34,B:12},frigate:{n:'Fırkateyn',nav:'sea',L:222,B:48},destroyer:{n:'Destroyer',nav:'sea',L:294,B:60}};
const shipC=d=>SHIPC[d.ship]||SHIPC.patrol;
const seaOnly=d=>!!d.naval&&shipC(d).nav==='sea';
/* birliğin gövde yarıçapı (çarpışma, seçim, isabet dağılımı): piyade 5, araç 20, gemi boyunun ~%30'u (devriye botu 20) */
const bodyR=d=>d.inf?5:d.naval?Math.max(20,shipC(d).L*.3):20;
/* yalnız-deniz gemileri için yol bulma kıyı payı: en geniş gövdeye göre */
const DEEP_M=14+Math.max(...Object.values(SHIPC).filter(c=>c.nav==='sea').map(c=>c.B))/2;
/* stratejik nokta sağlamlığı (systems/zones.js) — dead: bu oranın altında yıkık · reach: bağlı binalar nokta yarıçapının kaç katında ·
   repT: tek kamyonla tam onarım süresi (sn) · trucks: hızlandıran en fazla kamyon · revive: yıkık bina bu oranda canla yeniden kurulur */
const ZONE={dead:.25,reach:1.25,repT:60,trucks:3,revive:.5};
/* destroyer'ın ücretli füze saldırıları (Codex araştırması DESTROYER_MISSILE_STRIKE_RESEARCH.md; değerler ilk denge önerisi, gerçek menzil/başlık değil).
   tgt: land kara noktası | ship denizde görünen düşman gemisi (uçuşta izlenir) | shipAir düşman gemisi ya da görünen hava hedefi.
   r: menzil (dünya birimi), sp: uçuş hızı; w: vuruş (kara vuruşu bomba gibi alan, bina ve köprü hasarı verir; bld: binaya hasar çarpanı). Destroyer'ın 96 hücrelik hava savunmasından ayrıdır */
const STRIKE={
 tlam:{n:'Tomahawk',cost:280,tgt:'land',r:5200,sp:380,w:{n:'Tomahawk',k:'bomb',dmg:520,ap:9,splash:100,sup:100,soft:1.3,top:1,bld:5},b:'Kara koordinatı · birlik, bina, köprü'},
 mst:{n:'Maritime Strike Tomahawk',cost:340,tgt:'ship',r:5200,sp:380,w:{n:'Maritime Strike Tomahawk',k:'bomb',dmg:720,ap:22,splash:30,sup:60,top:1},b:'Denizdeki düşman gemisi · uçuşta izler'},
 sm6:{n:'SM-6',cost:380,tgt:'shipAir',r:2800,sp:1100,w:{n:'SM-6',k:'sam',dmg:270,ap:12,splash:20,sup:40,pk:.92,msp:1100},b:'Hava hedefi ya da düşman gemisi · hızlı, gemiye hasarı düşük'},
 hpn:{n:'RGM-84 Harpoon',cost:140,tgt:'ship',r:2000,sp:300,w:{n:'RGM-84 Harpoon',k:'bomb',dmg:520,ap:18,splash:24,sup:60,top:1},b:'Gemisavar · kısa/orta menzil'},
};
/* hasara göre işlev kaybı — brHeavy: köprü bu sağlamlığın altında ağır araçları (tank, topçu, füze aracı) geçirmez · brLight: bunun altında yalnız piyade geçer ·
   brSlow: hasarlı köprüde araç hızı çarpanı · bldOut: bina bu canın altında kullanılamaz (içindekiler çıkar); kapasite ve koruma canla düşer */
const DMG={brHeavy:.66,brLight:.33,brSlow:.6,bldOut:.33};
/* içeriğe göre büyük patlama profilleri (effects.js blast) — s: ana patlama boyu · sec/secT/secS: ikincil patlama sayısı, süreye yayılımı (sn), boyu ·
   fire: [yarıçap, süre sn, şiddet] uzun yangın · hurt: yangın çevresindekilere saniyede hasar verir · smoke: kara duman sütunu parçacığı · spark: mühimmat kıvılcımı */
const BLAST={
 fuel:{s:4.2,sec:6,secT:7,secS:1.4,fire:[60,170,2.2],hurt:1,smoke:24},
 ammo:{s:2.2,sec:12,secT:6,secS:.55,fire:[26,70,1.3],hurt:1,smoke:9,spark:1},
 ship:{s:3,sec:8,secT:8,secS:.9,fire:[40,150,1.8],hurt:0,smoke:18},
 wreck:{s:0,sec:0,fire:[14,90,1.3],hurt:0,smoke:7},
};
/* lojistik (systems/logistics.js): taraf başına yakıt ve mühimmat stoğu — start/cap başlangıç ve tavan · low: bunun altında sıkıntı başlar ·
   base: üs hattından gelen üretim (sn başına) · prod: tutulan noktanın üretimi (sağlamlıkla) · use*: hareket ederken saniyede yakıt (hafif araç, ağır araç, gemi, helikopter) ·
   sortie: uçak kalkışı yakıtı · shell/round: ikmalde doldurulan mermi başına mühimmat · lose: vurulunca stok kaybı */
const LOG={start:400,cap:800,low:150,base:.1,
 prod:{depot:{fuel:.45,ammo:.45},airfield:{fuel:.3},factory:{ammo:.35}},
 useVeh:.15,useHeavy:.25,useShip:.2,useHeli:.3,sortie:40,
 shell:{arty:3,mortar:1},round:{gun:1.5,rpg:2,atgm:3,irm:5,sam:6},
 lose:{tank:80,hangar:40,ware:80,truckFuel:30,truckAmmo:40}};
const STATEN={travel:'Seyir',deploying:'Mevzileniyor',deployed:'Mevzide',packing:'Toparlanıyor'};
/* ---------- harita ---------- */
/* İki harita: 'river' (nehir haritayı ikiye böler; 3 köprü, 2 sığ geçit; merkeze göre simetrik) ve
   'coast' (oyuncu tarafında deniz, koy ve liman; nehir koydan çıkıp haritayı çaprazlama keserek doğu kenara uzanır). Etkin harita MAP'tedir, setMap ile değişir.
   Kıyı nehri çoklu çizgidir (path; düşman fabrikasının binalarını batıdan ve güneyden dolaşır): köprüler yolların nehri kestiği yerlerde terrain.js'te kurulur, geçitler (cross) nokta olarak verilir.
   midX: nehir haritasının orta nehri; yol ve arazi yerleşimi her iki haritada buna göre yapılır. */
const RIV={A:230,P:1750,hw:40};
const midX=y=>W/2+RIV.A*Math.sin(TAU*(y-H/2)/RIV.P);
const CROSS_R=[{y:620,t:'bridge'},{y:1060,t:'ford'},{y:1500,t:'bridge'},{y:1940,t:'ford'},{y:2380,t:'bridge'}];
const MAPS={
 river:{n:'Nehir Hattı',riv:midX,ry:[-Infinity,Infinity],cross:CROSS_R,bobj:[620,2380],coast:null},
 coast:{n:'Kıyı Cephesi',riv:null,ry:[1,0],cross:[{x:705,y:1000,t:'ford'},{x:1300,y:218,t:'ford'},{x:2230,y:1040,t:'ford'},{x:3080,y:2180,t:'ford'},{x:4050,y:2390,t:'ford'}],bobj:[[714,656]],port:{x:400,y:1730},
  path:[...[1260,1200,1140,1080,1020,960,900,840,780,720,656].map(y=>[760+70*Math.sin(y/230+1),y]),[740,560],[772,444],[850,320],[936,244],[1154,215],[1445,226],[1700,371],[1918,626],[2137,881],[2319,1209],[2428,1536],[2501,1900],[2683,2082],[2974,2137],[3193,2228],[3230,2420],[3360,2590],[3560,2620],[3700,2590],[3811,2574],[3957,2410],[4139,2373],[4357,2483],[4576,2665],[4794,2683],[4900,2690]],
  coast:y=>230+45*Math.sin(y/310+.7)+28*Math.sin(y/120)+820*Math.exp(-(((y-1250)/200)**2))},
};
const MAP={k:'river',...MAPS.river};
/* geçitler: etkin haritanınkiler (dizi yerinde güncellenir, içe aktaranlar aynı diziyi görür) */
const CROSS=[...CROSS_R];
function setMap(k){if(!MAPS[k])k='river';const M=MAPS[k];if(M.path&&!M.rp)buildRiver(M);Object.assign(MAP,{k,path:null,rp:null,rb:null,port:null},M);CROSS.length=0;CROSS.push(...MAP.cross)}
/* çoklu çizgi nehir: Catmull-Rom ile ~30 px aralıklı noktalara yumuşatılır; 160 px kovalara yakın parçalar dizinlenir */
const RB=160,RBW=Math.ceil(W/RB)+2;
function buildRiver(M){const P=M.path,rp=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/30));
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);rp.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
  rp.push(P[P.length-1]);const rb=new Map(),pad=240;
  for(let i=0;i<rp.length-1;i++){const [ax,ay]=rp[i],[bx,by]=rp[i+1];for(let gy=Math.floor((Math.min(ay,by)-pad)/RB);gy<=Math.floor((Math.max(ay,by)+pad)/RB);gy++)for(let gx=Math.floor((Math.min(ax,bx)-pad)/RB);gx<=Math.floor((Math.max(ax,bx)+pad)/RB);gx++){const key=(gy+1)*RBW+gx+1;let l=rb.get(key);if(!l)rb.set(key,l=[]);l.push(i)}}
  M.rp=rp;M.rb=rb}
/* nehir merkez çizgisindeki en yakın nokta: {x,y,d,nx,ny (noktaya doğru birim normal),tx,ty}; çoklu çizgide ~240 px'ten uzaksa null */
function rivNear(x,y){if(!MAP.rp){const rx=MAP.riv(y),s=Math.sign(x-rx)||1;return{x:rx,y,d:Math.abs(x-rx),nx:s,ny:0,tx:0,ty:1}}
  const l=MAP.rb.get((Math.floor(y/RB)+1)*RBW+Math.floor(x/RB)+1);if(!l)return null;let bd=1e18,b=null;
  for(const i of l){const [ax,ay]=MAP.rp[i],[bx,by]=MAP.rp[i+1],vx=bx-ax,vy=by-ay,L2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/L2)),px=ax+vx*t,py=ay+vy*t,d=(x-px)**2+(y-py)**2;if(d<bd){bd=d;b={x:px,y:py,tx:vx,ty:vy}}}
  const d=Math.sqrt(bd),L=Math.hypot(b.tx,b.ty)||1;b.tx/=L;b.ty/=L;b.d=d;if(d>1e-6){b.nx=(x-b.x)/d;b.ny=(y-b.y)/d}else{b.nx=-b.ty;b.ny=b.tx}return b}
const riverX=y=>MAP.riv?MAP.riv(y):-1e9;
const riverOn=y=>y>=MAP.ry[0]&&y<=MAP.ry[1];
/* kıyı çizgisi (deniz bunun solunda); denizsiz haritada yok */
const coastX=y=>MAP.coast?MAP.coast(y):-1e9;
/* tarafın kara kenarı: oyuncu kıyı haritasında sahilden başlar */
const edgeX=(side,y)=>side?W:Math.max(0,coastX(y));
/* sudan uzaklık ölçüsü (büyüdükçe karaya doğru): nehir merkezinden ya da kıyıdan */
const shoreD=(x,y)=>{const n=riverOn(y)||MAP.rp?rivNear(x,y):null;return Math.min(n?n.d:1e9,MAP.coast?Math.max(0,x-coastX(y)+RIV.hw):1e9)};
/* stratejik bölgeler: ele geçirene gelir ve özel avantaj sağlar */
const ZK={
 airfield:{n:'Havaalanı',inc:3,v:2,r:165,pts:1,b:'Uçak ikmali %40 hızlı · inen helikopter ikmal alır'},
 factory:{n:'Fabrika',inc:7,v:3,r:145,pts:1,b:'Yüksek gelir'},
 depot:{n:'İkmal Deposu',inc:3,v:2,r:125,pts:1,b:'300 m içinde ikmal ve onarım'},
 hill:{n:'Radar Tepesi',inc:2,v:2,r:125,pts:1,b:'950 m gözetleme · tüm düşman uçakları görünür · topçuya gözcü'},
 city:{n:'Şehir Merkezi',inc:4,v:3,r:175,pts:2,b:'Çift puan'},
 bridge:{n:'Köprü',inc:2,v:1,r:120,pts:1,b:'Nehir geçidi'},
};
const OBJL=[{k:'factory',x:1350,y:620},{k:'depot',x:1150,y:1650},{k:'hill',x:1700,y:1980},{k:'airfield',x:780,y:2400}];
const RL=[
 [[0,700],[700,660],[1350,620],[midX(620)-RIV.hw-40,620]],
 [[0,1500],[600,1560],[1150,1650],[1700,1520],[midX(1500)-RIV.hw-40,1500]],
 [[0,2300],[780,2400],[1400,2320],[1700,1980],[1500,1800],[1150,1650]],
 [[1350,620],[1280,1100],[1150,1650]],
 [[midX(620)+RIV.hw+40,620],[2950,660],[3350,900],[3650,1350]],
 [[midX(1060)-RIV.hw-60,1060],[1950,1120],[1700,1520]],
 [[midX(1060)+RIV.hw+60,1060],[2850,1020],[3100,1020]],
];
/* YZ görev zaman aşımı çarpanı: hareket yavaşladığı için toplanma/saldırı/geri çekilme süreleri bu oranla uzar */
const AIPACE=2.5;
/* open: YZ açılış evresi (sn) — bu süre dolmadan yalnızca kendi yarısındaki noktaları hedefler, ortaya ve oyuncu tarafına sonra ilerler */
const AIDIF={easy:{n:'Kolay',inc:.8,plan:5,coord:.5,open:100},normal:{n:'Normal',inc:1,plan:3,coord:1,open:75},hard:{n:'Zor',inc:1.25,plan:2,coord:1,open:50}};
/* ---------- maç içi ekonomi (öneri değerleri; tempo görevi buradan ölçekler) ----------
   start: başlangıç KP · cap: rezerv tavanı · base: taban gelir (KP/sn) · objMul: nokta geliri çarpanı (fabrika hariç)
   upk: sahadaki birlik değeri kademesi → gelir çarpanı · killBounty: düşman imhasında değer payı
   deadCd: ölen kartın bekleme süresi (sn), deadCdCost maliyet aralığında doğrusal · exfilCd: geri çekilen kart bekleme süresi
   exfilMin: en az iade oranı · contestDecay: çekişmeli bölgede tarafsıza kayma (puan/sn) · aiMinUpk: YZ bu çarpanın altında acil değilse almaz */
/* tickets:false → bilet sistemi kapalı; bir taraf, düşman tüm noktaları tutunca yenilir · capRate: noktada asker başına ele geçirme hızı (puan/sn, en fazla 4 asker; 100 puanda ele geçer) */
const ECON={tickets:false,capRate:2,start:400,cap:1500,base:3,objMul:.5,upk:[[1500,1],[3000,.85],[5000,.6],[Infinity,.35]],killBounty:.1,deadCd:[60,180],deadCdCost:[60,340],exfilCd:20,exfilMin:.2,contestDecay:3,aiMinUpk:.6};
const COMBAT=new Set(['inf','at','ifv','tank','mech']);
/* ---------- birlik inisiyatifi ----------
   Birlik yalnızca boştayken, emir verilen noktanın (çapa) çevresindeki küçük bir alanda karar verir.
   Hiçbir otomatik hareket düşmana yaklaştıramaz ve çapanın ötesine, düşman tarafına geçemez. */
const INITN={off:'Kapalı',on:'Temkinli',free:'Aktif'};
const FORMN={auto:'Otomatik',line:'Hat',wedge:'Kama',column:'Kol',spread:'Dağınık',circle:'Çevre savunması'};
/* ---------- savaş öncesi ordu ----------
   Ordu puanı (OP) yalnızca başlangıç kuvvetini belirler; savaş içindeki KP ekonomisinden ve takviye destesinden ayrıdır.
   İki taraf da aynı bütçeyle başlar. cap: bir birlik türünden en fazla kaç adet (kart sayısıyla da sınırlı). */
/* sandCap: sandbox modunda ordu kurmada birim başına üst sınır */
const ARMY={sandCap:20,budgets:[600,1000,1500],bn:{600:'Öncü',1000:'Tabur',1500:'Tugay'},def:1000,cap:6,name:'1. Tabur'};
const ARMYCAT=[
 {k:'inf',n:'Piyade',m:['inf','at','dronop']},
 {k:'recon',n:'Keşif',m:['recon','uav']},
 {k:'tank',n:'Tanklar',m:['tank']},
 {k:'arm',n:'Zırhlı Araçlar',m:['ifv','mech']},
 {k:'arty',n:'Topçu',m:['mortar','arty','hfa']},
 {k:'aa',n:'Hava Savunma',m:['manpads','shorad','sam']},
 {k:'air',n:'Hava Kuvvetleri',m:['heliA','heliT','fpv','cas','mr','sead','ftr','bmb','rec','tb2']},
 {k:'sup',n:'Destek',m:['supply']},
 {k:'naval',n:'Deniz Kuvvetleri',m:SQUADS.filter(S=>S.cat==='deniz').map(S=>S.k)},
].filter(c=>c.m.length);
const ROLE={inf:'Hat piyadesi · nokta tutar, el bombası atar',at:'Zırh avcısı · güdümlü tanksavar füzesi',recon:'Gözcü · geniş görüş, gizlenme, keskin nişancı',uav:'Hava gözcüsü · topçuya hedef gösterir',
 tank:'Ağır zırh · cephenin ana vurucu gücü',ifv:'Piyade desteği · 25 mm top, sis perdesi',mech:'ZMA ve içinde tam piyade mangası',mortar:'Hafif dolaylı ateş · çabuk mevzilenir',arty:'Ağır dolaylı ateş · çok uzun menzil',
 manpads:'Omuzdan füze · alçak uçan hedefler',shorad:'Uçaksavar topu ve kızılötesi füze',sam:'Radarlı uzun menzil · ARM hedefi olur',heliA:'Tanksavar füzesi, roket ve top',heliT:'Nakliye helikopteri ve içinde piyade mangası',
 fpv:'Üç kamikaze dron · hedefe dalar',cas:'30 mm top veya roket koşusu',mr:'Lazer güdümlü bomba ve hava-hava füzesi',sead:'Radar avcısı · anti-radyasyon füzesi',ftr:'Hava üstünlüğü · düşman uçağı avlar',
 bmb:'Halı bombardımanı · geniş alan',rec:'Yer gözetlemesi · hedefleri açığa çıkarır',tb2:'Silahlı İHA · akıllı mühimmat',supply:'İkmal ve onarım · 130 m çevre',dronop:'Kamikaze dron yönetir · 1400 m kontrol menzili, 6 dron',bot:'Nehir devriyesi · makineli tüfek, köprü altından geçer',frig:'Sabit savaş gemisi · 76 mm top, CIWS, 24 hücre füze',dest:'Sabit savaş gemisi · 127 mm top, 2× CIWS, 96 hücre füze',hfa:'Uzun menzilli hassas füze · 6 atış, binalara ağır hasar'};

export {AIDIF,AIPACE,AIRMUL,ARMY,ARMYCAT,AW,BLAST,COL,COMBAT,COVN,CROSS,CROSS_R,CS,DEEP_M,DEF,DMG,ECON,FINE,FMN,FORMN,GH,GREN,GW,H,INITN,LOG,MAP,MAPS,MOVE,OBJL,PAYN,PI,RANKN,RIV,RL,ROLE,SHIPC,SQUADS,STATEN,STN,STRIKE,T,TAU,W,ZK,ZONE,bodyR,coastX,edgeX,midX,riverOn,riverX,rivNear,seaOnly,setMap,shipC,shoreD};
