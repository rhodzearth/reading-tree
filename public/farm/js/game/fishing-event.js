/* ================= MAP =================
FILE: farm/js/game/fishing-event.js
WHAT: The FISHING FIESTA event (farm version of Archero's event). A round fishing button under the farmer badge opens a window: free daily lures, 4 lakes, a hold-to-reel fishing mini-game, the fish collection (with rewards) and an exchange shop. Caught fish are kept in the barn tab "Fish".
DEFINES: window.fishTotal and window.fishCards (read by barn/barn-inventory.js), window.FISHEV (small test hook). Nothing else is global.
USES: `$`, `S`, `TOKEN`, `call`, `flush`, `toast`, `paint` (core/game files). Page field `S.fh` (sent by the server, see db/farm-store.ts). Server file: actions/fishing.ts (ops fishdaily, fishcast, fishreel, fishmile, fishshop; the adapter names are farmFishDaily, farmFishCast, farmFishReel, farmFishMile, farmFishShop in farm_adapter.js).
KEEP EQUAL WITH actions/fishing.ts: the FISH list (names are page only; ids, lake, category and weights must match), FISH_LAKES (LAKES kg), the rods (RODS kg, bonus) and the shop table (SHOP).
SPEED: nothing runs in the farm's drawing loop. The only timer is a 20 s check for the red dot on the button. The mini-game uses requestAnimationFrame ONLY while a fight is on screen, and stops when it ends or the window closes. Fish pictures are drawn once per species and cached.
LOAD: farm.html, just above game/farmer-avatar.js (after plot-tools.js).
END MAP ================================ */
(function(){
 var main=$("main");
 if(!main||!document.createElement("canvas").getContext)return;

 // ---------- data (same ids / lakes / weights as actions/fishing.ts) ----------
 var LAKES=[{n:"Serenity Lake",kg:0,i:"\uD83C\uDFDE\uFE0F",w:["#7fd0f0","#2f86c8"]},{n:"Limpid River",kg:25,i:"\uD83C\uDF0A",w:["#7fe0c8","#2a9a86"]},{n:"Brilliant Beach",kg:60,i:"\uD83C\uDFD6\uFE0F",w:["#78d8ee","#1f78b4"]},{n:"Mysterious Depths",kg:100,i:"\uD83C\uDF0C",w:["#4a5aa8","#161c48"]}];
 var RODS=[{n:"Great Rod",kg:0,b:0,dur:100,str:1000,reel:1000},{n:"Rare Rod",kg:15,b:10,dur:120,str:1150,reel:1500},{n:"Epic Rod",kg:40,b:20,dur:145,str:1300,reel:2000}];
 var CATN=["Common","Valuable","Emperor"],CATC=["#5a8a5a","#2a78c8","#c8921a"];
 // [id, name, lake, category (0 common, 1 valuable, 2 emperor), min kg, max kg, picture type, body color, fin color]
 var FISH=[
  ["f01","Illusive Violet Zipfish",0,0,.225,.375,"fish","#9a7be0","#5a3fa8"],["f02","Pink-Robed Carp",0,0,.3375,.5625,"fish","#f2a0b8","#c9607e"],["f03","Amber Flying Fish",0,0,.675,1.125,"wing","#f0b04a","#a8681a"],
  ["f04","Speckled Beaker",0,1,.675,1.125,"spot","#8fb86a","#4d7a32"],["f05","Garfish",0,1,1.6875,2.8125,"long","#7fb2c8","#3f7a94"],["f06","Koi",0,2,3.375,5.625,"koi","#f4f0e8","#e8602a"],
  ["f07","Jadeblue Fate Crab",1,0,.315,.525,"crab","#3fb8a0","#1f7a68"],["f08","Emerald Phantafin",1,0,.4725,.7875,"fish","#3fbf7a","#1f8a4a"],["f09","Violet Starlight Fish",1,0,.945,1.575,"fish","#a05ae0","#6a2ea8"],
  ["f10","Crystal Jade Fish",1,1,.945,1.575,"fish","#7fe0c8","#3aa890"],["f11","Mauveshade Billower",1,1,2.3625,3.9375,"round","#b07ab0","#7a4a7a"],["f12","Starry Goldfin",1,2,5.4,9,"fish","#f5c542","#c88a10"],
  ["f13","Pearl Pincer Crab",2,0,.42,.7,"crab","#f0d8e4","#c890a8"],["f14","Yellowgown Starfish",2,0,.63,1.05,"star","#f5d442","#c89a10"],["f15","Amber Mystfish",2,0,1.26,2.1,"fish","#e8a050","#a8641a"],
  ["f16","Bluetide Brave",2,1,1.26,2.1,"fish","#4a8ae0","#2a54a8"],["f17","Dreamy Bluetailed Fairy",2,1,3.15,5.25,"wing","#e07ac8","#4a6ae0"],["f18","Ribbon Eel",2,2,8.1,13.5,"eel","#e84a6a","#a02a44"],
  ["f19","Amber Sunfish",3,0,.9,1.5,"round","#f5a030","#c06a10"],["f20","Violetine Lampfish",3,0,1.35,2.25,"fish","#7a5ae0","#4a2ea8"],["f21","Squid",3,0,2.7,4.5,"squid","#e87a7a","#b44a4a"],
  ["f22","Netherblue Crystail",3,1,2.7,4.5,"fish","#3a5ae0","#1f34a8"],["f23","Jasper Wandering Turtle",3,1,6.75,11.25,"turtle","#c0603a","#7a3a1e"],["f24","Azurean Warlord Shark",3,2,16.2,27,"shark","#3a7ac8","#1f4a88"]
 ];
 var FM={};FISH.forEach(function(f){FM[f[0]]=f});
 // exchange shop: [id, text, currency, cost, limit]
 var SHOP=[["lure","\uD83D\uDC1B 1 Fish Lure","br",1,50],["p1","\uD83E\uDE99 10,000 coins","pt",200,50],["p2","\uD83D\uDC1B 3 Fish Lures","pt",300,30],["e1","\uD83E\uDE99 50,000 coins","sc",1,60],["e2","\uD83D\uDC1B 10 Fish Lures","sc",2,30]];
 var CUR={br:["\uD83E\uDDF5","snapped line"],pt:["\u2B50","points"],sc:["\uD83D\uDC51","scale"]};
 var MILES=[[2,2,500],[4,4,1000],[6,6,1500],[10,8,2000],[15,10,2500],[20,15,3000]]; // species, lures, coins (same as the server)

 // ---------- small helpers ----------
 function H(){var h=(typeof S!=="undefined"&&S&&S.fh)||{};return{lu:h.lu|0,at:h.at|0,kg:+h.kg||0,pt:h.pt|0,sc:h.sc|0,br:h.br|0,cm:h.cm|0,ld:h.ld||"",sp:h.sp||{},f:h.f||{},bw:h.bw||{},ex:h.ex||{},pn:h.pn||null}}
 function today(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)} // Manila day, like the server
 function lureCost(n){return n<=10?1:n<=30?2:n<=50?3:n<=100?4:n<=250?5:6}
 function rodOf(kg){var r=RODS[0],i;for(i=0;i<RODS.length;i++)if(kg>=RODS[i].kg)r=RODS[i];return r}
 function nextRod(kg){var i;for(i=0;i<RODS.length;i++)if(kg<RODS[i].kg)return RODS[i];return null}
 function nspec(h){return Object.keys(h.sp).length}
 function sh(c,k){var n=parseInt(c.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;return"rgb("+Math.min(255,Math.round(r*k))+","+Math.min(255,Math.round(g*k))+","+Math.min(255,Math.round(b*k))+")"}
 function num(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",")}

 // ---------- fish pictures: each species is drawn ONCE into a 96 x 96 canvas and cached ----------
 var IC={},IU={};
 function eye(g,x,y,r){g.fillStyle="#fff";g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle="#111";g.beginPath();g.arc(x+r*.25,y,r*.5,0,7);g.fill()}
 function fishD(g,f,o){o=o||{};var rx=o.rx||29,ry=o.ry||17,cx=50,cy=50,c=f[7],d=f[8],gr,i;
  g.fillStyle=d;g.beginPath();g.moveTo(cx-rx+4,cy);g.lineTo(cx-rx-(o.tl||14),cy-ry*.9);g.quadraticCurveTo(cx-rx-6,cy,cx-rx-(o.tl||14),cy+ry*.9);g.closePath();g.fill();
  if(!o.long){g.beginPath();g.moveTo(cx-8,cy-ry+3);g.quadraticCurveTo(cx+4,cy-ry-14,cx+16,cy-ry+3);g.closePath();g.fill();
   g.beginPath();g.moveTo(cx-4,cy+ry-3);g.quadraticCurveTo(cx+4,cy+ry+10,cx+10,cy+ry-3);g.closePath();g.fill()}
  else{g.beginPath();g.moveTo(cx-18,cy-ry+2);g.lineTo(cx-8,cy-ry-8);g.lineTo(cx-2,cy-ry+2);g.closePath();g.fill()}
  if(o.wing){g.fillStyle=sh(d,1.2);g.beginPath();g.moveTo(cx-2,cy-4);g.quadraticCurveTo(cx+4,cy-ry-26,cx-20,cy-ry-10);g.quadraticCurveTo(cx-10,cy-ry+2,cx-2,cy-4);g.fill()}
  gr=g.createLinearGradient(0,cy-ry,0,cy+ry);gr.addColorStop(0,sh(c,1.12));gr.addColorStop(.6,c);gr.addColorStop(1,sh(c,.78));
  g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill();
  if(o.patch){g.fillStyle=o.patch;g.beginPath();g.ellipse(cx-8,cy-6,10,6,.2,0,7);g.fill();g.beginPath();g.ellipse(cx+10,cy+4,7,5,0,0,7);g.fill();g.beginPath();g.ellipse(cx-18,cy+5,5,4,0,0,7);g.fill()}
  if(o.spots){g.fillStyle=o.spots;for(i=0;i<9;i++){g.beginPath();g.arc(cx-16+(i*7)%34,cy-8+(i*5)%16,1.8+(i%3)*.5,0,7);g.fill()}}
  g.fillStyle="rgba(255,255,255,.28)";g.beginPath();g.ellipse(cx+2,cy+ry*.38,rx*.78,ry*.32,0,0,7);g.fill();
  g.strokeStyle="rgba(0,0,0,.25)";g.lineWidth=1.6;g.beginPath();g.arc(cx+rx*.38,cy,ry*.7,1.9,4.4);g.stroke();
  eye(g,cx+rx*.62,cy-ry*.22,Math.max(3.2,ry*.24))}
 var DR={
  fish:function(g,f){fishD(g,f)},
  round:function(g,f){fishD(g,f,{rx:25,ry:25})},
  long:function(g,f){fishD(g,f,{rx:38,ry:9,long:1,tl:10})},
  koi:function(g,f){fishD(g,f,{patch:f[8]})},
  wing:function(g,f){fishD(g,f,{wing:1})},
  spot:function(g,f){fishD(g,f,{spots:f[8]})},
  crab:function(g,f){var c=f[7],d=f[8],s,i,gr;g.lineCap="round";g.strokeStyle=d;g.lineWidth=4;
   [-1,1].forEach(function(s){for(i=0;i<3;i++){g.beginPath();g.moveTo(48+s*14,58+i*5);g.lineTo(48+s*32,60+i*7);g.lineTo(48+s*38,72+i*5);g.stroke()}
    g.beginPath();g.moveTo(48+s*20,48);g.lineTo(48+s*32,36);g.stroke();g.fillStyle=c;g.beginPath();g.arc(48+s*34,30,10,0,7);g.fill();g.fillStyle=d;g.beginPath();g.moveTo(48+s*34,20);g.lineTo(48+s*40,30);g.lineTo(48+s*34,32);g.closePath();g.fill()});
   gr=g.createLinearGradient(0,40,0,76);gr.addColorStop(0,sh(c,1.15));gr.addColorStop(1,sh(c,.75));g.fillStyle=gr;g.beginPath();g.ellipse(48,58,26,18,0,0,7);g.fill();
   g.strokeStyle=d;g.lineWidth=2.4;g.beginPath();g.moveTo(40,44);g.lineTo(40,34);g.moveTo(56,44);g.lineTo(56,34);g.stroke();eye(g,40,32,4);eye(g,56,32,4)},
  star:function(g,f){var c=f[7],d=f[8],i,a,r,gr;g.beginPath();for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;r=i%2?15:38;g.lineTo(48+Math.cos(a)*r,52+Math.sin(a)*r)}g.closePath();
   gr=g.createRadialGradient(44,46,3,48,52,40);gr.addColorStop(0,sh(c,1.2));gr.addColorStop(1,sh(c,.8));g.fillStyle=gr;g.fill();g.strokeStyle=d;g.lineWidth=2;g.lineJoin="round";g.stroke();
   g.fillStyle=d;for(i=0;i<5;i++){a=-Math.PI/2+i*2*Math.PI/5;g.beginPath();g.arc(48+Math.cos(a)*24,52+Math.sin(a)*24,2.4,0,7);g.fill();g.beginPath();g.arc(48+Math.cos(a)*14,52+Math.sin(a)*14,2,0,7);g.fill()}},
  eel:function(g,f){var c=f[7],d=f[8],p=function(){g.beginPath();g.moveTo(8,72);g.bezierCurveTo(24,28,40,92,56,54);g.bezierCurveTo(66,32,78,40,84,46)};
   g.lineCap="round";p();g.strokeStyle=d;g.lineWidth=18;g.stroke();p();g.strokeStyle=c;g.lineWidth=13;g.stroke();
   p();g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=4;g.setLineDash([2,9]);g.stroke();g.setLineDash([]);
   g.fillStyle=c;g.beginPath();g.ellipse(84,45,9,7,-.3,0,7);g.fill();eye(g,86,42,3.2)},
  squid:function(g,f){var c=f[7],d=f[8],i,x;g.fillStyle=d;g.beginPath();g.moveTo(40,18);g.lineTo(18,32);g.lineTo(37,36);g.closePath();g.fill();g.beginPath();g.moveTo(56,18);g.lineTo(78,32);g.lineTo(59,36);g.closePath();g.fill();
   g.fillStyle=c;g.beginPath();g.moveTo(48,6);g.bezierCurveTo(70,18,66,50,60,56);g.lineTo(36,56);g.bezierCurveTo(30,50,26,18,48,6);g.fill();
   g.fillStyle="rgba(255,255,255,.3)";g.beginPath();g.ellipse(42,26,4,12,.2,0,7);g.fill();
   g.strokeStyle=c;g.lineWidth=4;g.lineCap="round";for(i=0;i<6;i++){x=34+i*5.6;g.beginPath();g.moveTo(x,60);g.quadraticCurveTo(x+(i%2?8:-8),76,x+(i-2.5)*3,90);g.stroke()}
   g.fillStyle=c;g.beginPath();g.ellipse(48,58,15,9,0,0,7);g.fill();eye(g,41,58,4);eye(g,55,58,4)},
  turtle:function(g,f){var c=f[7],d=f[8],gr,i,a;g.fillStyle=d;[[22,34],[74,34],[22,68],[74,68]].forEach(function(p){g.beginPath();g.ellipse(p[0],p[1],11,6,p[0]<48?-.5:.5,0,7);g.fill()});
   g.beginPath();g.moveTo(8,50);g.lineTo(0,46);g.lineTo(0,54);g.closePath();g.fill();g.fillStyle=sh(d,1.4);g.beginPath();g.ellipse(86,51,9,8,0,0,7);g.fill();eye(g,89,48,2.6);
   gr=g.createRadialGradient(42,42,4,48,52,34);gr.addColorStop(0,sh(c,1.2));gr.addColorStop(1,sh(c,.78));g.fillStyle=gr;g.beginPath();g.ellipse(46,51,31,24,0,0,7);g.fill();
   g.strokeStyle=d;g.lineWidth=2.2;g.beginPath();for(i=0;i<6;i++){a=i*Math.PI/3;g.lineTo(46+Math.cos(a)*11,51+Math.sin(a)*9)}g.closePath();g.stroke();
   for(i=0;i<6;i++){a=i*Math.PI/3;g.beginPath();g.moveTo(46+Math.cos(a)*11,51+Math.sin(a)*9);g.lineTo(46+Math.cos(a)*30,51+Math.sin(a)*23);g.stroke()}},
  shark:function(g,f){var c=f[7],d=f[8],gr;g.fillStyle=d;g.beginPath();g.moveTo(16,54);g.lineTo(2,32);g.lineTo(20,50);g.lineTo(4,76);g.closePath();g.fill();
   g.beginPath();g.moveTo(40,42);g.lineTo(52,12);g.lineTo(64,44);g.closePath();g.fill();g.beginPath();g.moveTo(46,62);g.lineTo(40,78);g.lineTo(58,64);g.closePath();g.fill();
   gr=g.createLinearGradient(0,34,0,70);gr.addColorStop(0,sh(c,1.1));gr.addColorStop(.55,c);gr.addColorStop(.56,"#e8f0f4");gr.addColorStop(1,"#cfdde6");
   g.fillStyle=gr;g.beginPath();g.moveTo(10,56);g.quadraticCurveTo(40,28,92,52);g.quadraticCurveTo(60,72,10,56);g.fill();
   g.strokeStyle="rgba(0,0,0,.3)";g.lineWidth=1.6;g.beginPath();for(var i=0;i<3;i++){g.moveTo(62+i*4,46+i*.5);g.lineTo(60+i*4,56)}g.stroke();
   eye(g,76,48,3.4);g.strokeStyle="rgba(0,0,0,.4)";g.beginPath();g.moveTo(84,56);g.quadraticCurveTo(76,60,70,57);g.stroke()}
 };
 function ic(id){if(IC[id])return IC[id];var c=document.createElement("canvas"),g,f=FM[id];c.width=c.height=96;g=c.getContext("2d");
  try{DR[f[6]](g,f)}catch(e){g.clearRect(0,0,96,96);g.font="44px serif";g.textAlign="center";g.fillText("\uD83D\uDC1F",48,62)}
  if(f[3]===2){g.beginPath();var i,a,r;for(i=0;i<10;i++){a=-Math.PI/2+i*Math.PI/5;r=i%2?5:11;g.lineTo(80+Math.cos(a)*r,16+Math.sin(a)*r)}g.closePath();g.fillStyle="#ffc83a";g.fill();g.strokeStyle="#8a5a10";g.lineWidth=1.4;g.stroke()}
  return IC[id]=c}
 function iconURL(id){return IU[id]||(IU[id]=ic(id).toDataURL())}

 // ---------- barn tab "Fish" (called by barn/barn-inventory.js) ----------
 window.fishTotal=function(){var f=H().f,n=0,k;for(k in f)n+=f[k]|0;return n};
 window.fishCards=function(){var h=H(),ids=Object.keys(h.f).filter(function(k){return h.f[k]>0&&FM[k]}),x="";ids.sort();
  ids.forEach(function(k){var f=FM[k];x+="<div class='ivc'><img style='width:76px;height:76px' src='"+iconURL(k)+"'><b>"+f[1]+"</b>\u00D7"+h.f[k]+"<br><span class='small'>"+CATN[f[3]]+" &middot; best "+(+h.bw[k]||0).toFixed(2)+" kg</span></div>"});
  x+=ids.length?"<div class='small' style='color:#fff;grid-column:1/-1'>Your fish are kept safe in the barn. They are not sold by \"Sell all\".</div>":"<div class='small' style='color:#fff;grid-column:1/-1'>No fish yet. Tap the \uD83C\uDFA3 button under your farmer to go fishing.</div>";
  return x};

 // ---------- style (injected, so base.css and panels.css stay untouched) ----------
 var st=document.createElement("style");
 st.textContent=
  "#fishBtn{position:fixed;right:15px;top:calc(188px + env(safe-area-inset-top));z-index:13;width:46px;height:46px;border-radius:50%;border:2px solid #fff;background:linear-gradient(#4aa8e8,#2a74c0);color:#fff;font-size:22px;line-height:1;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer}"+
  "#fishBtn.dot::after{content:'';position:absolute;right:-3px;top:-3px;width:13px;height:13px;border-radius:50%;background:#e53935;border:2px solid #fff}"+
  "body.cam #fishBtn{visibility:hidden!important}"+
  "#fsh{position:fixed;left:0;right:0;top:0;bottom:0;z-index:55;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:10px}"+
  ".fsBox{width:min(390px,100%);max-height:92vh;overflow:auto;background:var(--card,#fff);color:var(--tx,#222);border-radius:16px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.5);text-align:left}"+
  ".fsTop{display:flex;align-items:center;justify-content:space-between;font-size:17px;margin-bottom:8px}"+
  ".fsPills{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}.fsPills span{background:rgba(127,127,127,.16);border-radius:99px;padding:3px 9px;font-size:12.5px;font-weight:600}"+
  ".fsTabs{display:flex;gap:6px;margin:6px 0 10px}.fsTabs .btn{flex:1}"+
  ".fsLakes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.fsLakes .btn{font-size:13px;padding:8px 6px}.fsLakes .btn.lock{opacity:.5}"+
  ".fsBig{width:100%;font-size:16px;padding:11px;margin-top:6px}"+
  ".fsSm{font-size:12.5px;opacity:.8;margin:4px 0}"+
  ".fsRow{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid rgba(127,127,127,.25);font-size:13.5px}.fsRow>span:first-child{flex:1}"+
  ".fsDex{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 10px}.fsDex div{background:rgba(127,127,127,.12);border-radius:10px;padding:5px 3px;text-align:center;font-size:11px;line-height:1.25}"+
  ".fsDex img{width:54px;height:54px}.fsDex img.no{filter:brightness(0);opacity:.35}"+
  "#fsCv{display:block;width:100%;border-radius:12px;background:#9ad;touch-action:none}"+
  ".fsReel{width:100%;margin-top:10px;font-size:19px;font-weight:800;padding:20px 8px;border-radius:14px;border:0;background:linear-gradient(#ffb43a,#e8801a);color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;box-shadow:0 4px 0 #a85a10}"+
  ".fsReel:active{transform:translateY(3px);box-shadow:0 1px 0 #a85a10}"+
  ".fsRes{text-align:center}.fsRes img{width:120px;height:120px}.fsRes .big{font-size:20px;font-weight:800}";
 document.head.appendChild(st);

 // ---------- the button under the farmer badge ----------
 var btn=document.createElement("button");btn.id="fishBtn";btn.type="button";btn.title="Fishing Fiesta";btn.textContent="\uD83C\uDFA3";
 main.appendChild(btn);
 function dot(){var h=H(),ok=typeof S!=="undefined"&&S&&S.coins!=null;btn.classList.toggle("dot",!!ok&&(h.ld!==today()||!!h.pn||nspec(h)>=(MILES[h.cm]?MILES[h.cm][0]:99)))}
 setInterval(dot,20000);setTimeout(dot,3000);
 ["pointerdown","touchstart","mousedown"].forEach(function(n){btn.addEventListener(n,function(e){e.stopPropagation()})});

 // ---------- window ----------
 var ov=null,V={mode:"home",tab:"go",lake:0,res:null,note:"",retry:null},F=null,FB=0;
 function build(){if(ov)return;ov=document.createElement("div");ov.id="fsh";ov.innerHTML="<div class='fsBox'><div class='fsTop'><b>\uD83C\uDFA3 Fishing Fiesta</b><button class='btn alt' data-a='x'>\u2715</button></div><div id='fsBody'></div></div>";
  document.body.appendChild(ov);
  ov.addEventListener("click",function(ev){if(ev.target===ov){close();return}var b=ev.target.closest&&ev.target.closest("[data-a]");if(b&&!b.disabled)onAct(b)})}
 function close(){stopFight();if(ov)ov.style.display="none";V.mode="home";V.res=null;V.retry=null;dot()}
 function stopFight(){if(F){F.over=1;if(F.raf)cancelAnimationFrame(F.raf);F.raf=0}F=null}
 function shown(e){return!!e&&getComputedStyle(e).display!=="none"}
 function visiting(){return shown($("visit"))||shown($("lay"))}
 btn.onclick=function(){if(typeof S==="undefined"||!S||S.coins==null){toast("Your farm is still loading.");return}
  if(visiting()){toast("Leave the other farm first, then go fishing.");return}
  build();V.mode="home";ov.style.display="flex";render()};

 // ---------- calls (every call first sends your waiting farm actions, then asks the server) ----------
 function act(name,args,coin,okf,badf){
  if(FB)return;FB=1;
  flush(function(){
   call(name,[TOKEN].concat(args),function(s){FB=0;if(s&&s.fh)S.fh=s.fh;
     if(coin&&s&&typeof s.coins==="number"){S.coins=s.coins;try{paint()}catch(e){}}
     dot();if(okf)okf((s&&s.out)||{})},
    function(m){FB=0;toast(m);if(badf)badf(m)})})}

 function onAct(b){var a=b.dataset.a,h=H();
  if(a==="x"){close();return}
  if(a==="tab"){V.tab=b.dataset.t;V.mode="home";render();return}
  if(a==="lake"){V.lake=+b.dataset.l;render();return}
  if(a==="home"){V.mode="home";V.res=null;render();return}
  if(a==="daily"){act("farmFishDaily",[],false,function(o){toast("\uD83C\uDF81 +"+(o.got||5)+" fish lures!");render()});return}
  if(a==="cast"){var cost=lureCost(h.at+1);if(h.lu<cost){toast("You need "+cost+" fish lure"+(cost>1?"s":"")+". Take your free lures or exchange snapped lines.");return}
   act("farmFishCast",[V.lake],false,function(o){if(!o.id){toast("Nothing bit the line. Try again.");render();return}startFight(o.id,o.w,o.cat,V.lake)});return}
  if(a==="resume"){var p=h.pn;if(p&&FM[p.id])startFight(p.id,p.w,FM[p.id][3],p.lk|0);return}
  if(a==="retry"){if(V.retry)finish(V.retry.ok);return}
  if(a==="mile"){act("farmFishMile",[],true,function(o){toast("\uD83C\uDF81 +"+(o.lu||0)+" lures and +"+num(o.co||0)+"\uD83E\uDE99");render()});return}
  if(a==="buy"){act("farmFishShop",[b.dataset.id,1],true,function(o){toast("\uD83D\uDED2 Bought! "+(o.lu?"+"+o.lu+" lures ":"")+(o.co?"+"+num(o.co)+"\uD83E\uDE99":""));render()});return}
 }

 // ---------- the fishing mini-game (hold = reel in, release = let the line cool down) ----------
 function newFight(id,w,cat,lake,kg){var rod=rodOf(kg||0);
  return{id:id,w:w,cat:cat,lake:lake,rod:rod,dist:55,ten:0,hold:0,pull:0,bt:.6,over:0,raf:0,t:0,rl:11.19*Math.pow(rod.reel/1000,.3),pw:(5.13+cat*2.31+Math.min(4.67,w*.59))*Math.pow(1000/rod.str,.71),hard:Math.min(3,w/5),k:0}}
 // returns 0 = go on, 1 = caught, -1 = line snapped, -2 = fish got away
 function step(Fi,dt){var r=Fi.rod,pl;
  Fi.bt-=dt;if(Fi.bt<=0){Fi.pull=Fi.pull?0:1;Fi.bt=Fi.pull?.5+Math.random()*.8:.7+Math.random()*1.4}
  pl=Fi.pull?Fi.pw:0;
  if(Fi.hold){Fi.dist-=Fi.rl*dt;Fi.ten+=(13.84+(Fi.pull?15.58:0)+Fi.hard*4.08)*dt;Fi.dist+=pl*.57*dt}
  else{Fi.ten-=28.9*dt;Fi.dist+=pl*1.1*dt}
  if(Fi.ten<0)Fi.ten=0;
  if(Fi.ten>=r.dur)return-1;if(Fi.dist>=100)return-2;if(Fi.dist<=0)return 1;return 0}
 window.FISHEV={newFight:newFight,step:step,FISH:FISH,lureCost:lureCost,cur:function(){return F}};
 function startFight(id,w,cat,lake){F=newFight(id,w,cat,lake,H().kg);F.res0=H().kg;V.mode="fight";render();
  var cv=$("fsCv");F.g=cv?cv.getContext("2d"):null;F.t=performance.now();F.raf=requestAnimationFrame(loop)}
 function loop(t){if(!F||F.over)return;var dt=Math.min(.05,Math.max(0,(t-F.t)/1000)),r;F.t=t;F.k+=dt;r=step(F,dt);draw();
  if(r){F.over=1;F.raf=0;var ok=r===1,why=r;V.why=why;finish(ok);return}
  F.raf=requestAnimationFrame(loop)}
 function draw(){var g=F&&F.g;if(!g)return;var W=320,Hh=180,L=LAKES[F.lake]||LAKES[0],tr=F.ten/F.rod.dur,k=F.k,x,y,i,wy,tx=44,ty=24,col;
  g.clearRect(0,0,W,Hh);
  var sk=g.createLinearGradient(0,0,0,56);sk.addColorStop(0,"#cfeefc");sk.addColorStop(1,"#f2fbff");g.fillStyle=sk;g.fillRect(0,0,W,56);
  var wt=g.createLinearGradient(0,52,0,Hh);wt.addColorStop(0,L.w[0]);wt.addColorStop(1,L.w[1]);g.fillStyle=wt;g.fillRect(0,52,W,Hh-52);
  g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=1.5;for(i=0;i<3;i++){g.beginPath();for(x=0;x<=W;x+=16){wy=60+i*26+Math.sin(k*2+x*.05+i)*2.5;if(x)g.lineTo(x,wy);else g.moveTo(x,wy)}g.stroke()}
  g.fillStyle="#8a5a30";g.fillRect(0,50,34,10);g.fillStyle="#6a4220";g.fillRect(6,60,5,22);g.fillRect(24,60,5,22);
  g.fillStyle="#e8c9a0";g.beginPath();g.arc(20,28,5,0,7);g.fill();g.fillStyle="#3a7ad0";g.fillRect(15,33,10,17);
  g.strokeStyle="#5a3a1a";g.lineWidth=2.4;g.beginPath();g.moveTo(24,40);g.lineTo(tx,ty);g.stroke();
  x=56+(F.dist/100)*(W-56-34);y=118+Math.sin(k*(F.pull?14:5))*(F.pull?7:3);
  col=tr<.55?"#2e9b3a":tr<.8?"#e8a020":"#e03020";
  g.strokeStyle=col;g.lineWidth=1.2+2*tr;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo((tx+x)/2,(ty+y)/2+16*(1-tr),x-18,y);g.stroke();
  g.drawImage(ic(F.id),x-24,y-24,48,48);
  g.fillStyle="rgba(0,0,0,.3)";g.fillRect(96,8,210,12);g.fillStyle=col;g.fillRect(96,8,210*Math.min(1,tr),12);
  g.fillStyle="#fff";g.font="bold 11px sans-serif";g.textAlign="left";g.fillText("LINE",58,18);
  if(F.pull){g.fillStyle="#fff";g.font="bold 14px sans-serif";g.textAlign="center";g.fillStyle="#ffe14a";g.fillText("It pulls hard!",W/2,Hh-10)}}
 // fight over: tell the server (ok = reeled in)
 function finish(ok){var kg0=H().kg;V.mode="busy";V.retry={ok:ok};render();
  act("farmFishReel",[ok?1:0],false,function(o){var h=H(),i,n="";V.res=o;V.retry=null;
    if(o.caught){for(i=1;i<LAKES.length;i++)if(kg0<LAKES[i].kg&&h.kg>=LAKES[i].kg)n+="\uD83D\uDD13 New lake: "+LAKES[i].n+"!  ";for(i=1;i<RODS.length;i++)if(kg0<RODS[i].kg&&h.kg>=RODS[i].kg)n+="\uD83C\uDFA3 New rod: "+RODS[i].n+"!  "}
    V.note=n;V.mode="result";F=null;render()},
   function(){V.mode="retry";F=null;render()})}

 // ---------- screens ----------
 function pill(i,t,v){return"<span>"+i+" "+t+" <b>"+v+"</b></span>"}
 function homeHTML(){var h=H(),rod=rodOf(h.kg),nx=nextRod(h.kg),cost=lureCost(h.at+1),i,x;
  if(!LAKES[V.lake]||h.kg<LAKES[V.lake].kg)V.lake=0;
  x="<div class='fsPills'>"+pill("\uD83D\uDC1B","Lures",h.lu)+pill("\u2696\uFE0F","Total",h.kg.toFixed(1)+" kg")+pill("\u2B50","Points",num(h.pt))+pill("\uD83D\uDC51","Scales",h.sc)+pill("\uD83E\uDDF5","Lines",h.br)+"</div>"+
   "<div class='fsTabs'><button class='btn' data-a='tab' data-t='go'>\uD83C\uDFA3 Fish</button><button class='btn alt' data-a='tab' data-t='dex'>\uD83D\uDCD6 Collection</button><button class='btn alt' data-a='tab' data-t='shop'>\uD83D\uDED2 Shop</button></div>";
  x=x.replace("data-t='"+V.tab+"'","data-t='"+V.tab+"' style='outline:3px solid #2a74c0'");
  if(V.tab==="dex")return x+dexHTML(h);
  if(V.tab==="shop")return x+shopHTML(h);
  x+="<div class='fsSm'>\uD83C\uDFA3 <b>"+rod.n+"</b> (+"+rod.b+"% fish weight)"+(nx?" &middot; next rod at "+nx.kg+" kg":" &middot; best free rod")+"</div>";
  if(h.ld!==today())x+="<button class='btn ok fsBig' data-a='daily'>\uD83C\uDF81 Take today's free lures (+5)</button>";
  else x+="<div class='fsSm'>\u2705 Free lures taken today. New ones tomorrow!</div>";
  if(h.pn&&FM[h.pn.id])return x+"<button class='btn ok fsBig' data-a='resume'>\uD83D\uDC1F A fish is still on your line! Reel it in</button>";
  x+="<div class='fsLakes'>";for(i=0;i<LAKES.length;i++){var lk=h.kg>=LAKES[i].kg;x+="<button class='btn "+(V.lake===i&&lk?"":"alt")+(lk?"":" lock")+"' "+(lk?"data-a='lake' data-l='"+i+"'":"disabled")+">"+(lk?LAKES[i].i:"\uD83D\uDD12")+" "+LAKES[i].n+(lk?"":"<br><small>opens at "+LAKES[i].kg+" kg</small>")+"</button>"}x+="</div>";
  x+="<button class='btn ok fsBig' data-a='cast'"+(h.lu<cost?" style='opacity:.55'":"")+">\uD83C\uDFA3 Cast the line (\uD83D\uDC1B "+cost+")</button><div class='fsSm'>The cost goes up the more you fish. Attempt number "+(h.at+1)+".</div>";
  return x}
 function dexHTML(h){var x="",l,i,f,got,n=nspec(h),nm=MILES[h.cm],ready=nm&&n>=nm[0];
  x+="<div class='fsSm'><b>Discovered "+n+" / "+FISH.length+"</b>"+(nm?" &middot; next reward at "+nm[0]+" species: \uD83D\uDC1B"+nm[1]+" + \uD83E\uDE99"+num(nm[2]):" &middot; all rewards claimed")+"</div>";
  if(ready)x+="<button class='btn ok fsBig' data-a='mile'>\uD83C\uDF81 Claim collection reward</button>";
  for(l=0;l<LAKES.length;l++){x+="<div class='fsSm'><b>"+LAKES[l].i+" "+LAKES[l].n+"</b></div><div class='fsDex'>";
   for(i=0;i<FISH.length;i++){f=FISH[i];if(f[2]!==l)continue;got=h.sp[f[0]];
    x+="<div><img class='"+(got?"":"no")+"' src='"+iconURL(f[0])+"'><br><b style='color:"+CATC[f[3]]+"'>"+(got?f[1]:"???")+"</b><br>"+(got?"\u00D7"+(h.f[f[0]]|0)+" &middot; best "+(+h.bw[f[0]]||0).toFixed(2)+" kg":f[4].toFixed(1)+"-"+f[5].toFixed(1)+" kg")+"</div>"}
   x+="</div>"}
  return x}
 function shopHTML(h){var x="<div class='fsSm'>Snapped lines come from fish that got away. Points come from the weight of your catches. Emperor scales come from Emperor fish.</div>",i,s,have,used;
  for(i=0;i<SHOP.length;i++){s=SHOP[i];have=h[s[2]]|0;used=h.ex[s[0]]|0;
   x+="<div class='fsRow'><span>"+s[1]+"<br><small>"+CUR[s[2]][0]+" "+num(s[3])+" "+CUR[s[2]][1]+" &middot; bought "+used+"/"+s[4]+"</small></span><button class='btn "+(have>=s[3]&&used<s[4]?"ok":"alt")+"' data-a='buy' data-id='"+s[0]+"'"+(have>=s[3]&&used<s[4]?"":" disabled")+">Buy</button></div>"}
  return x}
 function fightHTML(){var c=CATN[F.cat];
  return"<div style='text-align:center;margin-bottom:6px'><b style='color:"+CATC[F.cat]+"'>"+(F.cat===2?"\uD83D\uDC51 EMPEROR FISH! ":"A "+c.toLowerCase()+" fish! ")+"</b>about "+F.w.toFixed(2)+" kg</div>"+
   "<canvas id='fsCv' width='320' height='180'></canvas><button class='fsReel' id='fsReel' type='button'>HOLD TO REEL IN</button><div class='fsSm' style='text-align:center'>Hold to pull the fish in. Let go when the LINE bar turns red, or the line snaps!</div>"}
 function resultHTML(){var o=V.res||{},f,x;
  if(!o.caught)return"<div class='fsRes'><div style='font-size:46px'>"+(V.why===-1?"\uD83D\uDCA5":"\uD83D\uDCA8")+"</div><div class='big'>"+(V.why===-1?"The line snapped!":"The fish got away!")+"</div><div class='fsSm'>+1 \uD83E\uDDF5 snapped line. Exchange it for a fish lure in the Shop.</div><button class='btn ok fsBig' data-a='home'>\uD83C\uDFA3 Try again</button></div>";
  f=FM[o.id]||FISH[0];
  x="<div class='fsRes'><img src='"+iconURL(f[0])+"'><div class='big' style='color:"+CATC[f[3]]+"'>"+f[1]+"</div><div class='big'>"+(+o.w).toFixed(2)+" kg</div>"+
   "<div class='fsSm'>"+CATN[f[3]]+" fish &middot; +"+num(o.pts|0)+" \u2B50 points"+(o.scale?" &middot; +1 \uD83D\uDC51 Emperor scale":"")+"</div>"+
   (o.isNew?"<div class='fsSm' style='color:#2a8a3a'><b>\u2728 New species added to your collection!</b></div>":"")+
   (V.note?"<div class='fsSm'><b>"+V.note+"</b></div>":"")+
   "<div class='fsSm'>The fish was put in your barn (tab \"Fish\").</div><button class='btn ok fsBig' data-a='home'>\uD83C\uDFA3 Fish again</button></div>";
  return x}
 function render(){var b=$("fsBody");if(!b)return;
  if(V.mode==="fight"&&F){b.innerHTML=fightHTML();var cv=$("fsCv"),rb=$("fsReel");F.g=cv.getContext("2d");
   var dn=function(e){if(e.cancelable)e.preventDefault();if(F)F.hold=1},up=function(){if(F)F.hold=0};
   ["pointerdown","touchstart","mousedown"].forEach(function(n){rb.addEventListener(n,dn)});
   ["pointerup","pointercancel","pointerleave","touchend","touchcancel","mouseup","mouseleave"].forEach(function(n){rb.addEventListener(n,up)});
   draw();return}
  if(V.mode==="busy"){b.innerHTML="<div class='fsRes'><div style='font-size:40px'>\uD83C\uDFA3</div><div class='fsSm'>Checking your catch...</div></div>";return}
  if(V.mode==="retry"){b.innerHTML="<div class='fsRes'><div class='fsSm'>The result could not be saved. Check your connection.</div><button class='btn ok fsBig' data-a='retry'>Try again</button></div>";return}
  if(V.mode==="result"){b.innerHTML=resultHTML();return}
  b.innerHTML=homeHTML()}
})();