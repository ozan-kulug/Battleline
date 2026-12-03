/* tests/helpers/env.mjs — Oyun modüllerini Node'da çalıştırmak için en küçük sahte tarayıcı ortamı.
   Çizim yapılmaz: canvas, DOM öğeleri ve bağlamlar her çağrıyı sessizce kabul eden vekillerdir.
   Kullanım: önce install(), sonra oyun modülleri dinamik import ile (statik import ortam kurulmadan değerlendirilir). */

const ROOT=new URL('../../',import.meta.url);

/* her özelliğe ve çağrıya yine kendini döndüren vekil (canvas bağlamı, gradyan vb.); piksel dizisi tek ve paylaşılan
   (her erişimde yeni dizi oluşturmak harita çizimini 20 sn'ye çıkarıyordu) */
const PIX=new Uint8ClampedArray(4*400*300);
const fake=()=>new Proxy(function(){},{get:(t,k)=>k==='data'?PIX:k===Symbol.toPrimitive?()=>0:fake(),apply:()=>fake(),set:()=>true});
/* DOM öğesi: bilinen alanlar gerçek, kalanlar boş metin */
const el=()=>new Proxy({getContext:()=>fake(),style:{},dataset:{},classList:{toggle(){},add(){},remove(){},contains(){return false}},addEventListener(){},
  querySelector:()=>el(),querySelectorAll:()=>[],appendChild(){},prepend(){},remove(){},children:[],setAttribute(){},hasAttribute(){return false},
  getBoundingClientRect:()=>({top:0,bottom:0,left:0,right:0})},{get:(t,k)=>k in t?t[k]:'',set:(t,k,v)=>{t[k]=v;return true}});

/* lang: 'tr' (bildirim metinleri Türkçe kalır) ya da 'en' */
function install(lang='tr'){
  Object.assign(globalThis,{matchMedia:()=>({matches:true}),document:{getElementById:el,createElement:el,documentElement:{},body:el(),title:'',createTreeWalker:()=>({nextNode:()=>null})},
    localStorage:{getItem:()=>null,setItem(){}},location:{search:'?lang='+lang,href:'http://test/?lang='+lang},addEventListener:()=>{},
    performance:{now:()=>0},requestAnimationFrame:()=>0,innerWidth:1400,innerHeight:900,setTimeout:()=>0})}

/* oyun modülü: load('js/game.js') */
const load=p=>import(new URL(p,ROOT).href);

/* maç kur: harita, iki ordu (anahtar listesi), konuşlanma safhasında; battle true ise savaşı başlatır */
async function boot(mapK='river',armies=[['inf'],['inf']],battle=false){
  const {state}=await load('js/state.js'),G=await load('js/game.js');
  state.VW=1400;state.VH=900;state.mapK=mapK;G.newGame({armies,deploy:true});if(battle)G.beginBattle();
  state.vis=state.vis||[new Set(),new Set()];return state}

export {boot,install,load};
