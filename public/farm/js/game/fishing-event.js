/* ================= MAP =================
FILE: farm/js/game/fishing-event.js
WHAT: The FISHING FIESTA event (farm version of Archero 2's event). A round fishing button under the farmer badge opens a FULL-SCREEN fishing scene (4 lakes, big bending rod, cast / reel / catch animations, zoned line-tension gauge, round hold-to-reel button). Collection, shop and results open as small windows over the scene. Caught fish are kept in the barn tab "Fish".
DEFINES: window.fishTotal and window.fishCards (read by barn/barn-inventory.js), window.FISHEV (small test hook). Nothing else is global.
USES: `$`, `S`, `TOKEN`, `call`, `flush`, `toast`, `paint` (core/game files). Page field `S.fh` (sent by the server, see db/farm-store.ts). Server file: actions/fishing.ts (ops fishdaily, fishcast, fishreel, fishmile, fishshop; the adapter names are farmFishDaily, farmFishCast, farmFishReel, farmFishMile, farmFishShop in farm_adapter.js).
KEEP EQUAL WITH actions/fishing.ts: the FISH list (names are page only; ids, lake, category and weights must match), FISH_LAKES (LAKES kg), the rods (RODS kg, bonus) and the shop table (SHOP).
SPEED: nothing runs in the farm's drawing loop. The only timer is a 20 s check for the red dot on the button. The scene background is painted ONCE per lake into a cached picture; the fight uses requestAnimationFrame ONLY while a fight is on screen (it copies the cached background and draws a rod, a line and a splash), and stops when it ends or the window closes. Fish pictures are drawn once per species and cached.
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
 var SHOP=[["wf1","\uD83D\uDC1B 1 Fish Lure","wf",5,9999],["lure","\uD83D\uDC1B 1 Fish Lure","br",1,50],["p1","\uD83E\uDE99 10,000 coins","pt",200,50],["p2","\uD83D\uDC1B 3 Fish Lures","pt",300,30],["e1","\uD83E\uDE99 50,000 coins","sc",1,60],["e2","\uD83D\uDC1B 10 Fish Lures","sc",2,30]];
 var CUR={wf:["\u26AA","white fruits"],br:["\uD83E\uDDF5","snapped line"],pt:["\u2B50","points"],sc:["\uD83D\uDC51","scale"]};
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
  "#fishBtn.dot::after,.fsRound.dot::after{content:'';position:absolute;right:-3px;top:-3px;width:13px;height:13px;border-radius:50%;background:#e53935;border:2px solid #fff}"+
  "body.cam #fishBtn{visibility:hidden!important}"+
  "#fsh{position:fixed;left:0;right:0;top:0;bottom:0;z-index:55;display:none;background:#000}"+
  "#fsStage{position:absolute;left:50%;top:0;bottom:0;width:min(100%,480px);transform:translateX(-50%);overflow:hidden;background:#1a1040;color:#fff;font-family:'Arial Rounded MT Bold',system-ui,-apple-system,sans-serif;-webkit-user-select:none;user-select:none}"+
  "#fsCv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none}"+
  "#fsHud{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;text-shadow:0 2px 0 rgba(0,0,0,.6),0 0 6px rgba(0,0,0,.45)}"+
  "#fsHud [data-a]{pointer-events:auto}"+
  ".fsRound{position:absolute;width:42px;height:42px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(24,16,70,.62);color:#fff;font-size:20px;line-height:1;padding:0;box-shadow:0 2px 6px rgba(0,0,0,.45)}"+
  ".fsBack{left:10px;top:calc(10px + env(safe-area-inset-top))}"+
  ".fsS1{right:10px;top:calc(62px + env(safe-area-inset-top))}.fsS2{right:10px;top:calc(112px + env(safe-area-inset-top))}.fsGift{left:10px;top:calc(62px + env(safe-area-inset-top));background:rgba(229,57,53,.85);animation:fsPulse 1.2s infinite}"+
  "@keyframes fsPulse{50%{transform:scale(1.1)}}"+
  ".fsLures{color:#fff;font-family:inherit;position:absolute;right:10px;top:calc(10px + env(safe-area-inset-top));height:42px;padding:0 13px;border-radius:21px;border:2px solid rgba(255,255,255,.9);background:rgba(24,16,70,.62);display:flex;align-items:center;font-size:16px;font-weight:800}"+
  ".fsLake{position:absolute;left:58px;right:98px;top:calc(10px + env(safe-area-inset-top));height:42px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:13px;font-weight:800;text-align:center;line-height:1.1}"+
  ".fsLake button{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:rgba(24,16,70,.62);color:#fff;font-size:13px;padding:0;flex:none}"+
  ".fsLake small{display:block;font-size:10.5px;opacity:.9;font-weight:700}"+
  ".fsPill{position:absolute;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));padding:6px 14px;border-radius:99px;background:rgba(24,16,70,.68);font-weight:800;font-size:13px;white-space:nowrap}"+
  ".fsReel{position:absolute;left:50%;top:74.5%;width:min(36vw,150px);height:min(36vw,150px);transform:translate(-50%,-50%);border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 50% 30%,#fff1bf,#e3b550 58%,#a8741c);box-shadow:0 5px 0 #6a4410,0 9px 16px rgba(0,0,0,.5);touch-action:none;-webkit-touch-callout:none}"+
  ".fsReel::before{content:'';position:absolute;left:6%;top:6%;right:6%;bottom:6%;border-radius:50%;border:4px dotted #fff;opacity:.92;pointer-events:none}"+
  ".fsReel span{position:absolute;left:17%;top:17%;right:17%;bottom:17%;border-radius:50%;background:radial-gradient(circle at 50% 28%,#ffbf55,#f08a14 62%,#c4620a);display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-weight:900;font-size:clamp(13px,4.3vw,20px);line-height:1.05;text-shadow:0 2px 0 #8a4a08,0 0 6px rgba(0,0,0,.35);pointer-events:none;padding:4px}"+
  ".fsReel span small{display:block;font-size:.62em;margin-top:3px}"+
  ".fsReel:active{transform:translate(-50%,-47%);box-shadow:0 2px 0 #6a4410,0 4px 10px rgba(0,0,0,.5)}.fsReel.off{filter:grayscale(.55) brightness(.85)}"+
  "#fsHud .fsReel{pointer-events:auto}"+
  ".fsReel.warm{box-shadow:0 5px 0 #6a4410,0 0 18px 6px rgba(255,194,46,.65)}.fsReel.hot{box-shadow:0 5px 0 #6a4410,0 0 24px 10px rgba(255,58,36,.85)}.fsReel.hot span{background:radial-gradient(circle at 50% 28%,#ff9a86,#e03a24 62%,#a8200f)}"+
  ".fsInfo{position:absolute;right:8px;bottom:calc(10px + env(safe-area-inset-bottom));width:min(36vw,152px);padding:7px 8px;border-radius:12px;background:rgba(24,14,48,.66);text-align:center;font-size:11.5px;font-weight:800;line-height:1.25;pointer-events:none}"+
  ".fsInfo i{display:block;font-style:normal;color:#f7a233;margin-top:3px}.fsInfo b{font-size:13px}"+
  ".fsMsg{position:absolute;left:0;right:0;top:48%;text-align:center;font-size:19px;font-weight:800}"+
  "#fsMod{position:absolute;left:0;top:0;right:0;bottom:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:10px}"+
  ".fsBox{width:100%;max-height:88%;overflow:auto;background:var(--card,#fff);color:var(--tx,#222);border-radius:16px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.5);text-align:left;text-shadow:none;font-family:system-ui,-apple-system,sans-serif}"+
  ".fsTop{display:flex;align-items:center;justify-content:space-between;font-size:17px;margin-bottom:8px}"+
  ".fsPills{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}.fsPills span{background:rgba(127,127,127,.16);border-radius:99px;padding:3px 9px;font-size:12.5px;font-weight:600}"+
  ".fsBig{width:100%;font-size:16px;padding:11px;margin-top:6px}.fsSm{font-size:12.5px;opacity:.8;margin:4px 0}"+
  ".fsRow{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid rgba(127,127,127,.25);font-size:13.5px}.fsRow>span:first-child{flex:1}"+
  ".fsDex{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 10px}.fsDex div{background:rgba(127,127,127,.12);border-radius:10px;padding:5px 3px;text-align:center;font-size:11px;line-height:1.25}"+
  ".fsDex img{width:54px;height:54px}.fsDex img.no{filter:brightness(0);opacity:.35}"+
  ".fsRes{text-align:center}.fsRes img{width:120px;height:120px}.fsRes .big{font-size:20px;font-weight:800}";
 document.head.appendChild(st);

 // ---------- the button under the farmer badge ----------
 var btn=document.createElement("button");btn.id="fishBtn";btn.type="button";btn.title="Fishing Fiesta";btn.textContent="\uD83C\uDFA3";
 main.appendChild(btn);
 function dot(){var h=H(),ok=typeof S!=="undefined"&&S&&S.coins!=null;btn.classList.toggle("dot",!!ok&&(h.ld!==today()||!!h.pn||nspec(h)>=(MILES[h.cm]?MILES[h.cm][0]:99)))}
 setInterval(dot,20000);setTimeout(dot,3000);
 ["pointerdown","touchstart","mousedown"].forEach(function(n){btn.addEventListener(n,function(e){e.stopPropagation()})});

 // ---------- the scene (canvas). Background is painted ONCE per lake and cached; a frame only copies it and draws rod, line and splash ----------
 var CX=null,W=360,Hh=640,BGC={l:-1,c:null};
 function G_(g,x0,y0,x1,y1,st){var gr=g.createLinearGradient(x0,y0,x1,y1);st.forEach(function(s){gr.addColorStop(s[0],s[1])});return gr}
 function ell(g,x,y,rx,ry,f){g.fillStyle=f;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);g.fill()}
 function hill(g,x,y,rx,ry,f){g.fillStyle=f;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,Math.PI,2*Math.PI);g.closePath();g.fill()}
 function poly(g,pts,f){g.fillStyle=f;g.beginPath();pts.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])});g.closePath();g.fill()}
 var SKYC=[
  {s:[[0,"#ff9d72"],[.5,"#ffcf9c"],[1,"#fff1cc"]],w:[[0,"#64d8e8"],[.5,"#2b9bd2"],[1,"#1b5aa8"]]},
  {s:[[0,"#58b6f4"],[1,"#e2f7ff"]],w:[[0,"#5de8ca"],[.5,"#20a99b"],[1,"#106a7a"]]},
  {s:[[0,"#5e44a8"],[.5,"#ff866a"],[1,"#ffd47c"]],w:[[0,"#ffb98a"],[.22,"#3ac2da"],[1,"#1a58b0"]]},
  {s:[[0,"#120a46"],[.6,"#4528a4"],[1,"#18d4e0"]],w:[[0,"#18d4e0"],[.1,"#3a64d4"],[.3,"#5a34c0"],[1,"#22126f"]]}];
 function berg(g,x,w,h,hz){poly(g,[[x,hz+2],[x+.05*w,hz-.55*h],[x+.5*w,hz-h],[x+.95*w,hz-.6*h],[x+w,hz+2]],G_(g,0,hz-h,0,hz,[[0,"#4cb6ee"],[1,"#1b6cba"]]));
  poly(g,[[x+.05*w,hz-.55*h],[x+.5*w,hz-h],[x+.95*w,hz-.6*h],[x+.9*w,hz-.42*h],[x+.5*w,hz-.58*h],[x+.1*w,hz-.38*h]],"#eaf5ff");
  poly(g,[[x+.62*w,hz-.5*h],[x+.95*w,hz-.6*h],[x+w,hz+2],[x+.7*w,hz+2]],"rgba(10,50,120,.28)")}
 function ribbon(g,rgb,xs,xe,hz,ph,u){var x,t,top,len,gr,st=5*u;for(x=xs;x<=xe;x+=st){t=(x-xs)/(xe-xs);top=hz*(.08+.2*Math.sin(t*3.1+ph)+.1*t);len=hz*(.3+.12*Math.sin(t*5+ph));
  gr=g.createLinearGradient(0,top,0,top+len);gr.addColorStop(0,"rgba("+rgb+",0)");gr.addColorStop(.4,"rgba("+rgb+","+(.5*Math.sin(t*3.14)+.12)+")");gr.addColorStop(1,"rgba("+rgb+",0)");g.fillStyle=gr;g.fillRect(x,top,st+1,len)}}
 function paintBG(g,lake,W_,H_){var u=W_/360,hz=H_*.4,i,x,y,sd=7,c=SKYC[lake];
  g.fillStyle=G_(g,0,0,0,hz,c.s);g.fillRect(0,0,W_,hz+2);
  if(lake===3){for(i=0;i<70;i++){sd=(sd*9301+49297)%233280;x=sd/233280*W_;sd=(sd*9301+49297)%233280;y=sd/233280*hz*.8;g.fillStyle="rgba(255,255,255,"+(.35+(i%4)*.15)+")";g.fillRect(x,y,(1+i%2)*u,(1+i%2)*u)}
   ribbon(g,"255,80,210",W_*.04,W_*.62,hz,0,u);ribbon(g,"50,255,225",W_*.4,W_*.98,hz,2.2,u)}
  if(lake===0){ell(g,W_*.7,hz-6*u,70*u,70*u,"rgba(255,246,200,.35)");ell(g,W_*.7,hz-6*u,34*u,34*u,"#fff6c8");[[.2,.12,60],[.55,.07,46],[.85,.16,52]].forEach(function(p){ell(g,W_*p[0],H_*p[1]+20*u,p[2]*u,12*u,"rgba(255,255,255,.7)");ell(g,W_*p[0]+18*u,H_*p[1]+12*u,p[2]*.6*u,12*u,"rgba(255,255,255,.7)")})}
  if(lake===1){[[.18,.1,64],[.58,.16,54],[.88,.07,44]].forEach(function(p){ell(g,W_*p[0],H_*p[1]+16*u,p[2]*u,13*u,"rgba(255,255,255,.85)");ell(g,W_*p[0]+20*u,H_*p[1]+8*u,p[2]*.6*u,13*u,"rgba(255,255,255,.85)")})}
  if(lake===2){ell(g,W_*.5,hz-2*u,92*u,92*u,"rgba(255,232,140,.3)");ell(g,W_*.5,hz-2*u,46*u,46*u,"#fff0a6")}
  g.fillStyle=G_(g,0,hz,0,H_,c.w);g.fillRect(0,hz,W_,H_-hz);
  if(lake===0){[[-.04,.34,.1],[.74,.3,.075]].forEach(function(p){hill(g,W_*(p[0]+p[1]/2),hz+2,W_*p[1]/2,H_*p[2],"#4fae62");hill(g,W_*(p[0]+p[1]/2),hz+2,W_*p[1]/2*.84,H_*p[2]*.72,"#6cc878")});
   [[.07,.07],[.14,.055],[.84,.05],[.9,.04]].forEach(function(p){poly(g,[[W_*p[0],hz-H_*p[1]-16*u],[W_*p[0]-8*u,hz-H_*p[1]+8*u],[W_*p[0]+8*u,hz-H_*p[1]+8*u]],"#2f8a4a")});
   g.fillStyle="rgba(255,240,180,.35)";for(i=0;i<6;i++)ell(g,W_*.7,hz+(8+i*10)*u,(34-i*4)*u,2.4*u,"rgba(255,240,180,.4)")}
  if(lake===1){poly(g,[[0,hz+2],[0,hz-.22*H_],[.1*W_,hz-.24*H_],[.17*W_,hz-.12*H_],[.27*W_,hz+2]],"#8d6c4a");poly(g,[[.17*W_,hz-.12*H_],[.1*W_,hz-.24*H_],[.0,hz-.22*H_],[0,hz-.1*H_]],"rgba(255,255,255,.12)");ell(g,.06*W_,hz-.225*H_,.1*W_,.02*H_,"#5cb352");
   poly(g,[[W_,hz+2],[W_,hz-.18*H_],[.88*W_,hz-.2*H_],[.8*W_,hz-.08*H_],[.74*W_,hz+2]],"#8d6c4a");ell(g,.94*W_,hz-.19*H_,.1*W_,.02*H_,"#5cb352")}
  if(lake===2){hill(g,W_*.1,hz+2,W_*.3,H_*.012,"#e8c88a");hill(g,W_*.88,hz+3*u,W_*.13,H_*.014,"#e8c88a");g.strokeStyle="#6a4426";g.lineWidth=7*u;g.lineCap="round";g.beginPath();g.moveTo(W_*.88,hz+4*u);g.quadraticCurveTo(W_*.84,hz-.07*H_,W_*.86,hz-.15*H_);g.stroke();
   g.strokeStyle="#2b7d3c";g.lineWidth=6*u;[[-1.2,-.1],[-.6,-.5],[0,-.7],[.7,-.45],[1.2,-.05],[-1.5,.3],[1.4,.35]].forEach(function(a){g.beginPath();g.moveTo(W_*.86,hz-.15*H_);g.quadraticCurveTo(W_*.86+a[0]*24*u,hz-.15*H_+a[1]*40*u-14*u,W_*.86+a[0]*44*u,hz-.15*H_+a[1]*30*u+16*u);g.stroke()});
   for(i=0;i<7;i++)ell(g,W_*.5,hz+(6+i*9)*u,(44-i*5)*u,2.4*u,"rgba(255,235,150,.45)")}
  if(lake===3){berg(g,-.05*W_,.42*W_,.14*H_,hz);berg(g,.2*W_,.27*W_,.085*H_,hz);berg(g,.8*W_,.3*W_,.13*H_,hz);
   g.save();g.globalAlpha=.2;g.translate(0,2*hz);g.scale(1,-1);berg(g,-.05*W_,.42*W_,.14*H_,hz);berg(g,.8*W_,.3*W_,.13*H_,hz);g.restore()}
  // boat rail at the bottom (the reel button sits on it)
  g.fillStyle="#3c2430";g.fillRect(0,.86*H_,W_,.14*H_);
  ell(g,W_*.5,H_*1.01,W_*.78,H_*.31,"#6e2634");ell(g,W_*.5,H_*1.01,W_*.74,H_*.275,"#9a3444");ell(g,W_*.5,H_*1.03,W_*.68,H_*.25,"#4a2e26");
  g.strokeStyle="rgba(0,0,0,.18)";g.lineWidth=2*u;for(i=1;i<9;i++){g.beginPath();g.moveTo(W_*i/9,.8*H_);g.lineTo(W_*(.5+(i/9-.5)*1.5),H_);g.stroke()}
  [[.9,.86],[.8,.9]].forEach(function(p){g.fillStyle="#8c5b38";g.fillRect(W_*p[0]-17*u,H_*p[1]-18*u,34*u,38*u);g.fillStyle="#5a3a22";g.fillRect(W_*p[0]-17*u,H_*p[1]-8*u,34*u,4*u);g.fillRect(W_*p[0]-17*u,H_*p[1]+8*u,34*u,4*u);ell(g,W_*p[0],H_*p[1]-18*u,17*u,5*u,"#a8744a")});
  g.fillStyle="#f2c43a";g.fillRect(W_*.07-17*u,H_*.93-14*u,34*u,30*u);g.fillStyle="#d8342a";g.fillRect(W_*.07-3*u,H_*.93-14*u,6*u,30*u);g.fillRect(W_*.07-17*u,H_*.93-2*u,34*u,6*u)}
 function bg(lake){if(BGC.l===lake&&BGC.c)return BGC.c;var c=document.createElement("canvas"),g;c.width=W;c.height=Hh;g=c.getContext("2d");paintBG(g,lake,W,Hh);BGC={l:lake,c:c};return c}
 function sizeCanvas(){var stg=$("fsStage"),cv=$("fsCv");if(!stg||!cv)return;var w=stg.clientWidth||360,h=stg.clientHeight||640,s=Math.min(window.devicePixelRatio||1,1.5),nw=Math.round(w*s),nh=Math.round(h*s);
  if(cv.width!==nw||cv.height!==nh){cv.width=nw;cv.height=nh;BGC={l:-1,c:null}}W=nw;Hh=nh;CX=cv.getContext("2d")}
 // ---------- rod, line, splash, gauge and the animations ----------
 // ONE animation loop (requestAnimationFrame) runs only while a cast / fight / ending is on screen. A = the running animation, VW = the shared look (rod bend, swing, reel spin, water drops).
 var RAF=0,A=null,VW={k:0,bend:0,sw:0,vib:0,crank:0,drops:[],zone:0};
 function ease(p){return p<=0?0:p>=1?1:p*p*(3-2*p)}
 function rest(){return[.586*W,.523*Hh]}                       // where the float rests = where a fight starts
 function fishPos(Fi){var s=1-Fi.dist/100,u=W/360;return[W*(.64-.12*s)+Math.sin(VW.k*(Fi.pull?13:4))*(Fi.pull?9:3)*u,Hh*(.46+.14*s),.7+.7*s]}
 // rod: one curved path from the bottom-left to the top. bd = bend (0 straight, 1 deeply bent), sw = swing for casting (-1 back, +1 forward), vb = shaking of the tip
 function rodGeo(bd,sw,vb){return{bx:.10*W,by:.80*Hh,x1:(.13+.02*sw)*W,y1:.58*Hh,x2:(.31+.05*bd+.10*sw)*W,y2:(.33+.12*bd-.02*sw)*Hh,tx:(.575+.085*bd+.17*sw)*W,ty:(.355+.135*bd+.04*sw)*Hh+vb}}
 function bz(G,t){var m=1-t;return[m*m*m*G.bx+3*m*m*t*G.x1+3*m*t*t*G.x2+t*t*t*G.tx,m*m*m*G.by+3*m*m*t*G.y1+3*m*t*t*G.y2+t*t*t*G.ty]}
 function rodW(t,u){return(15-12*t)*u}
 function drawRod(g,G,u,cr){var n=24,i,t,p,q,pass,cols=[["#7a1a14","#a8620e"],["#c9302a","#f2a621"],["rgba(255,255,255,.35)","rgba(255,255,255,.35)"]],cx,cy;g.lineCap="round";
  for(pass=0;pass<3;pass++)for(i=0;i<n;i++){t=i/n;p=bz(G,t);q=bz(G,(i+1)/n);g.strokeStyle=cols[pass][t<.42?0:1];g.lineWidth=pass===0?rodW(t,u)+3*u:pass===1?rodW(t,u):rodW(t,u)*.3;
   g.beginPath();g.moveTo(p[0]-(pass===2?rodW(t,u)*.22:0),p[1]);g.lineTo(q[0]-(pass===2?rodW(t,u)*.22:0),q[1]);g.stroke()}
  g.lineCap="butt";g.strokeStyle="#f6c445";[.1,.24,.4,.56,.72,.88].forEach(function(r){var a=bz(G,r-.011),b=bz(G,r+.011);g.lineWidth=rodW(r,u)+3.5*u;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()});
  p=bz(G,0);ell(g,p[0],p[1],11*u,11*u,"#f2b92a");p=bz(G,.2);cx=p[0]+13*u;cy=p[1]+3*u;ell(g,cx,cy,12*u,12*u,"#f6c445");ell(g,cx,cy,8*u,8*u,"#8a5a12");
  g.strokeStyle="#c8c8c8";g.lineWidth=1.4*u;g.lineCap="round";for(i=0;i<3;i++){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(cr+i*2.09)*8*u,cy+Math.sin(cr+i*2.09)*8*u);g.stroke()} // the spool spins
  g.strokeStyle="#d8342a";g.lineWidth=6*u;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(cr)*17*u,cy+Math.sin(cr)*17*u);g.stroke();ell(g,cx+Math.cos(cr)*19*u,cy+Math.sin(cr)*19*u,5*u,5*u,"#f2b92a")}
 // the fishing line from the rod tip. It shakes a little when it is tight
 function ln(g,G,x,y,tr,u,jit){var mx=(G.tx+x)/2+2*u,my=(G.ty+y)/2+12*u*(1-tr),i,t,m,px,py,nx,ny,d,o;g.strokeStyle=tr>.8?"#d0201a":"#1c1c1c";g.lineWidth=1.6*u;g.lineCap="round";g.beginPath();g.moveTo(G.tx,G.ty);
  if(jit>0){for(i=1;i<=10;i++){t=i/10;m=1-t;px=m*m*G.tx+2*m*t*mx+t*t*x;py=m*m*G.ty+2*m*t*my+t*t*y;nx=-(y-G.ty);ny=(x-G.tx);d=Math.sqrt(nx*nx+ny*ny)||1;o=Math.sin(VW.k*55+i*1.7)*jit*u*Math.sin(t*3.14)*(i<10?1:0);g.lineTo(px+nx/d*o,py+ny/d*o)}}
  else g.quadraticCurveTo(mx,my,x,y);g.stroke()}
 function lure(g,x,y,u,rot){g.save();g.translate(x,y);g.rotate(rot||0);ell(g,0,0,5*u,5*u,"#fff");g.fillStyle="#e03a2a";g.beginPath();g.arc(0,0,5*u,Math.PI,0);g.fill();g.restore()}
 function shadow(g,x,y,ps,w,pull,k,u){var L=(12+Math.min(24,w*2.4))*u*ps,wg=Math.sin(k*(pull?22:8))*L*.14,yy=y+6*u*ps;g.fillStyle="rgba(10,20,60,"+(pull?.34:.24)+")";g.beginPath();g.ellipse(x,yy,L,L*.34,0,0,7);g.fill();poly(g,[[x-L+2*u,yy],[x-L*1.55,yy-L*.3+wg],[x-L*1.55,yy+L*.3+wg]],"rgba(10,20,60,"+(pull?.34:.24)+")")}
 function splash(g,x,y,ps,pull,k,u){var j,i,r,h,bx;
  for(j=0;j<2;j++){r=(22+j*17+((k*28+j*9)%14))*u*ps;g.strokeStyle="rgba(255,255,255,"+(.55-j*.2)+")";g.lineWidth=2.2*u;g.beginPath();g.ellipse(x,y+4*u,r,r*.3,0,0,7);g.stroke()}
  for(i=0;i<5;i++){h=(26+(i%2?11:0)+(pull?18:0)+6*Math.sin(k*18+i*1.7))*u*ps;bx=x+(i-2)*7*u*ps;poly(g,[[bx-3.5*u*ps,y+2*u],[bx+(i-2)*2.5*u,y-h],[bx+3.5*u*ps,y+2*u]],"#a4eaff");ell(g,bx+(i-2)*2.5*u,y-h,2.2*u,2.2*u,"#fff")}}
 function rings(g,x,y,tl,u){var j,r,a;for(j=0;j<3;j++){r=(tl*60-j*14)*u;if(r<=0||r>60*u)continue;a=.6*(1-r/(60*u));g.strokeStyle="rgba(255,255,255,"+a+")";g.lineWidth=2*u;g.beginPath();g.ellipse(x,y+3*u,r,r*.3,0,0,7);g.stroke()}}
 function tag(g,x,y,txt,u){g.fillStyle="#ffc22e";g.beginPath();g.moveTo(x+3*u,y);g.lineTo(x+17*u,y);g.lineTo(x+17*u,y+15*u);g.lineTo(x+3*u,y+15*u);g.lineTo(x,y+12*u);g.lineTo(x,y+3*u);g.closePath();g.fill();
  ell(g,x+8*u,y+7.5*u,4.4*u,2.8*u,"#b8601a");poly(g,[[x+11.5*u,y+7.5*u],[x+14.5*u,y+4.5*u],[x+14.5*u,y+10.5*u]],"#b8601a");
  g.font="800 "+Math.round(13*u)+"px sans-serif";g.textAlign="left";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=3*u;g.strokeStyle="rgba(0,0,0,.65)";g.strokeText(txt,x+21*u,y+8*u);g.fillStyle="#fff";g.fillText(txt,x+21*u,y+8*u)}
 function banner(g,txt,col,p,u){var sc=1+.3*Math.sin(Math.min(1,p*4)*3.14),al=p>.75?1-(p-.75)*4:1;g.save();g.globalAlpha=Math.max(0,al);g.font="900 "+Math.round(34*u*sc)+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=7*u;g.strokeStyle="rgba(20,8,50,.9)";g.strokeText(txt,W/2,.42*Hh);g.fillStyle=col;g.fillText(txt,W/2,.42*Hh);g.restore()}
 // the line-tension gauge: green = keep reeling, yellow = get ready to let go, red = LET GO. White needle = how tight the line is right now.
 function gauge(g,tr,k,u,hold){var cx=.5*W,R=.2*W,cy=.595*Hh+R,a0=3.49,a1=5.93,Z=[[0,.55,"#3fd05a"],[.55,.8,"#ffc22e"],[.8,1,"#ff3a24"]],i,z,e,txt,col,sc,na,nx,ny,mx,my;
  function ang(v){return a0+(a1-a0)*v}
  g.lineCap="round";g.lineWidth=27*u;g.strokeStyle="rgba(18,8,60,.72)";g.beginPath();g.arc(cx,cy,R,a0-.012,a1+.012);g.stroke();
  g.lineCap="butt";
  for(i=0;i<3;i++){z=Z[i];g.lineWidth=20*u;g.strokeStyle=z[2];g.globalAlpha=.3;g.beginPath();g.arc(cx,cy,R,ang(z[0]),ang(z[1]));g.stroke();
   if(tr>z[0]){e=Math.min(tr,z[1]);g.globalAlpha=1;g.beginPath();g.arc(cx,cy,R,ang(z[0]),ang(e));g.stroke()}}
  g.globalAlpha=1;
  na=ang(Math.min(1,tr));nx=cx+Math.cos(na)*(R+17*u);ny=cy+Math.sin(na)*(R+17*u);mx=cx+Math.cos(na)*(R-17*u);my=cy+Math.sin(na)*(R-17*u);
  g.strokeStyle="rgba(20,8,50,.8)";g.lineWidth=7*u;g.lineCap="round";g.beginPath();g.moveTo(mx,my);g.lineTo(nx,ny);g.stroke();g.strokeStyle="#fff";g.lineWidth=4*u;g.beginPath();g.moveTo(mx,my);g.lineTo(nx,ny);g.stroke();
  if(tr>=.8){txt="RELEASE!";col=Math.sin(k*28)>0?"#ff4a30":"#ffd0c8";sc=1.25}else if(tr>=.55){txt="EASE OFF...";col="#ffc22e";sc=1}else{txt=hold?"KEEP REELING!":"HOLD!";col="#5af070";sc=1}
  g.font="900 "+Math.round(21*u*sc)+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=5*u;g.strokeStyle="rgba(20,8,50,.88)";g.strokeText(txt,cx,cy-R-34*u);g.fillStyle=col;g.fillText(txt,cx,cy-R-34*u)}
 function spawnDrops(x,y,u,n){var i;for(i=0;i<n&&VW.drops.length<24;i++)VW.drops.push({x:x+(Math.random()-.5)*14*u,y:y,vx:(Math.random()-.5)*90*u,vy:-(80+Math.random()*120)*u,l:.7})}
 function moveDrops(dt,u){var d=VW.drops,i;for(i=d.length-1;i>=0;i--){d[i].vy+=520*u*dt;d[i].x+=d[i].vx*dt;d[i].y+=d[i].vy*dt;d[i].l-=dt;if(d[i].l<=0){d[i]=d[d.length-1];d.pop()}}}
 // ONE picture of the scene (copies the cached background, then draws only the moving parts)
 function scene(){var g=CX;if(!g)return;var u=W/360,Fi=A&&A.type==="fight"?F:null,E=A&&A.type==="end"?A:null,C=A&&A.type==="cast"?A:null,k=VW.k,G=A?rodGeo(VW.bend,VW.sw,VW.vib*u):rodGeo(0,0,0),tr=Fi?Math.min(1,Fi.ten/Fi.rod.dur):E?E.tr:0,rp=rest(),x,y,ps,i,p,t,fp,d;
  g.clearRect(0,0,W,Hh);g.drawImage(bg(V.lake),0,0);
  if(A){g.strokeStyle="rgba(255,255,255,.13)";g.lineWidth=1.6*u;for(i=0;i<4;i++){g.beginPath();for(x=0;x<=W;x+=18*u){y=Hh*(.46+i*.06)+Math.sin(k*2+x*.04+i*1.3)*2.5*u;if(x)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke()}}
  if(C){t=C.t;
   if(t<.46){x=G.tx-VW.sw*10*u+Math.sin(k*9)*1.5*u;y=G.ty+(42-12*Math.abs(VW.sw))*u;ln(g,G,x,y,.5,u,0);lure(g,x,y,u,VW.sw)}
   else if(t<1.06){p=(t-.46)/.6;x=C.sx+(rp[0]-C.sx)*p;y=C.sy+(rp[1]-C.sy)*p-.2*Hh*4*p*(1-p);ln(g,G,x,y,.3+.5*p,u,0);lure(g,x,y,u,k*14)}
   else{p=t-1.06;rings(g,rp[0],rp[1],p,u);if(p<.3)splash(g,rp[0],rp[1],.8,1,k,u);else{rings(g,rp[0],rp[1],p+.4+Math.sin(k*3)*.05,u)}ln(g,G,rp[0],rp[1]-4*u,.2,u,0);lure(g,rp[0],rp[1]-3*u+Math.sin(k*4)*1.2*u,u,0)}}
  else if(Fi){fp=fishPos(Fi);x=fp[0];y=fp[1];ps=fp[2];shadow(g,x,y,ps,Fi.w,Fi.pull,k,u);ln(g,G,x,y-4*u,tr,u,tr>.45||Fi.pull?Math.min(3.2,.8+tr*2.4):0);splash(g,x,y,ps,Fi.pull,k,u);tag(g,x+16*u*ps,y-42*u*ps,Math.round(Fi.dist)+"M",u)}
  else if(E){t=E.t;p=Math.min(1,t/E.dur);
   if(E.ok){x=E.x+(.5*W-E.x)*ease(p);y=E.y+(.30*Hh-E.y)*ease(p)-Math.sin(p*3.14)*.13*Hh;var sz=(36+94*Math.pow(p,.8))*u;
    if(t<.45)splash(g,E.x,E.y,E.ps,1,k,u);
    ln(g,G,x,y+sz*.3,.3,u,0);
    if(E.cat===2){var rg=g.createRadialGradient(x,y,0,x,y,sz*.85);rg.addColorStop(0,"rgba(255,214,90,"+(.6*p)+")");rg.addColorStop(1,"rgba(255,214,90,0)");g.fillStyle=rg;g.fillRect(x-sz,y-sz,sz*2,sz*2)}
    g.save();g.translate(x,y);g.rotate(Math.sin(p*9)*.28*(1-p));g.drawImage(ic(E.id),-sz/2,-sz/2,sz,sz);g.restore();banner(g,"CAUGHT!","#ffd45a",p,u)}
   else if(E.why===-1){g.strokeStyle="#1c1c1c";g.lineWidth=1.6*u;g.lineCap="round";g.beginPath();g.moveTo(G.tx,G.ty);g.lineTo(G.tx+22*u*t,G.ty+(26+170*t*t)*u);g.stroke();
    g.beginPath();g.moveTo(E.x,E.y-4*u);g.lineTo(E.x+30*u*t,E.y-4*u+10*u*t);g.stroke();if(t<.5)splash(g,E.x,E.y,E.ps,1,k,u);banner(g,"SNAP!","#ff5a40",p,u)}
   else{ln(g,G,E.x,E.y+t*26*u,0,u,0);if(t<.55)splash(g,E.x,E.y,E.ps,1,k,u);else rings(g,E.x,E.y,t-.5,u);banner(g,"IT GOT AWAY!","#9fe0ff",p,u)}}
  else{rings(g,rp[0],rp[1],.35,u);lure(g,rp[0],rp[1]-3*u,u,0);ln(g,G,rp[0],rp[1]-4*u,.2,u,0)}
  drawRod(g,G,u,VW.crank);
  d=VW.drops;if(d.length){for(i=0;i<d.length;i++){g.fillStyle="rgba(200,240,255,"+Math.min(1,d[i].l*1.6)+")";g.beginPath();g.arc(d[i].x,d[i].y,2.2*u,0,7);g.fill()}}
  if(Fi)gauge(g,tr,k,u,Fi.hold)}
 function go(a){if(A&&A.type==="end"&&A!==a)A.dead=1;A=a;A.t0=0;if(!RAF)RAF=requestAnimationFrame(tick)}
 function halt(){if(A)A.dead=1;A=null;if(RAF){cancelAnimationFrame(RAF);RAF=0}}
 function tick(t){RAF=0;if(!A)return;var dt=A.t0?Math.min(.05,Math.max(0,(t-A.t0)/1000)):0;A.t0=t;VW.k+=dt;
  if(A.type==="cast")upCast(dt);else if(A.type==="fight")upFight(dt);else if(A.type==="end")upEnd(dt);
  scene();if(A&&!RAF&&!(A.type==="end"&&A.done))RAF=requestAnimationFrame(tick)}
 // cast: the rod swings back, whips forward, the float flies in an arc and lands with a splash (the server is asked at the same time, so there is no waiting)
 function upCast(dt){var c=A,t,g0,o;c.t+=dt;t=c.t;
  if(t<.30)VW.sw=-ease(t/.30);else if(t<.48)VW.sw=-1+2*ease((t-.30)/.18);else if(t<.95)VW.sw=1-ease((t-.48)/.47);else VW.sw=0;
  VW.bend=0;VW.vib=0;
  if(!c.sx&&t>=.46){g0=rodGeo(0,VW.sw,0);c.sx=g0.tx;c.sy=g0.ty}
  if(t>=1.3&&c.o){o=c.o;startFight(o.id,o.w,o.cat,V.lake)}}
 // fight: the rod bends with the line tension, the reel spins, drops fly when the fish pulls
 function upFight(dt){var Fi=F,r,tr,tgt,z,fp,b,u=W/360;if(!Fi)return;
  r=step(Fi,dt);tr=Math.min(1,Fi.ten/Fi.rod.dur);
  tgt=Fi.hold?.35+.65*tr:.12+.4*tr;if(Fi.pull)tgt=Math.min(1,tgt+.18);
  VW.bend+=(tgt-VW.bend)*Math.min(1,dt*10);VW.sw=0;VW.vib=Fi.pull?Math.sin(VW.k*50)*(1.2+2.2*tr):Math.sin(VW.k*30)*tr*1.2;
  VW.crank+=(Fi.hold?15:Fi.pull?-9:-1)*dt;
  if(Fi.pull&&!Fi.wp){fp=fishPos(Fi);spawnDrops(fp[0],fp[1],u,8)}Fi.wp=Fi.pull;moveDrops(dt,u);
  z=tr>=.8?2:tr>=.55?1:0;
  if(z!==VW.zone){VW.zone=z;b=$("fsReel");if(b)b.className="fsReel"+(z===2?" hot":z===1?" warm":"");if(z===2){try{if(navigator.vibrate)navigator.vibrate(25)}catch(e){}}}
  if(r)endFight(r)}
 function endFight(r){var ok=r===1,fp=fishPos(F),E={type:"end",ok:ok,why:r,t:0,dur:ok?1.05:.95,x:fp[0],y:fp[1],ps:fp[2],id:F.id,cat:F.cat,w:F.w,tr:Math.min(1,F.ten/F.rod.dur),b0:VW.bend,done:0,R:null};
  F.over=1;F.hold=0;F=null;V.why=r;V.mode="end";V.modal="";VW.zone=0;render();go(E);finish(ok,E)}
 function upEnd(dt){var E=A,t;E.t+=dt;t=E.t;
  if(E.ok)VW.bend*=Math.max(0,1-dt*8);else if(E.why===-1)VW.bend=E.b0*Math.cos(t*22)*Math.exp(-t*4.5);else VW.bend=E.b0*Math.exp(-t*6);
  VW.vib=0;VW.sw=0;moveDrops(dt,W/360);
  if(t>=E.dur&&!E.done){E.done=1;tryShow(E)}}

 // ---------- window (full screen) ----------
 var ov=null,V={mode:"idle",modal:"",lake:0,res:null,note:"",retry:null,why:0,cf:null},F=null,FB=0;
 function build(){if(ov)return;ov=document.createElement("div");ov.id="fsh";ov.innerHTML="<div id='fsStage'><canvas id='fsCv'></canvas><div id='fsHud'></div><div id='fsMod'></div></div>";
  document.body.appendChild(ov);
  ov.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-a]");if(b&&!b.disabled){onAct(b);return}
   if(ev.target.id==="fsMod"&&V.modal&&V.modal!=="result"&&V.modal!=="retry"){V.modal="";render()}});
  // letting go ANYWHERE on the screen releases the reel (so a finger that slides off the circle can never leave it stuck)
  var up=function(e){if(F&&F.hold){if(e&&e.type&&e.type.indexOf("touch")===0&&e.touches&&e.touches.length)return;F.hold=0}};
  ["pointerup","pointercancel","touchend","touchcancel","mouseup"].forEach(function(n){window.addEventListener(n,up)});
  window.addEventListener("blur",function(){if(F)F.hold=0});
  window.addEventListener("resize",function(){if(ov&&ov.style.display==="flex"){sizeCanvas();scene()}})}
 function close(){halt();F=null;VW.bend=0;VW.sw=0;VW.vib=0;VW.drops=[];VW.zone=0;if(ov)ov.style.display="none";V.mode="idle";V.modal="";V.res=null;V.retry=null;dot()}
 function shown(e){return!!e&&getComputedStyle(e).display!=="none"}
 function visiting(){return shown($("visit"))||shown($("lay"))}
 btn.onclick=function(){if(typeof S==="undefined"||!S||S.coins==null){toast("Your farm is still loading.");return}
  if(visiting()){toast("Leave the other farm first, then go fishing.");return}
  build();halt();F=null;V.mode="idle";V.modal="";ov.style.display="flex";sizeCanvas();render()};

 // ---------- calls (every call first sends your waiting farm actions, then asks the server) ----------
 function act(name,args,coin,okf,badf){
  if(FB)return;FB=1;
  flush(function(){
   call(name,[TOKEN].concat(args),function(s){FB=0;if(s&&s.fh)S.fh=s.fh;
     if(coin&&s&&typeof s.coins==="number"){S.coins=s.coins;if(typeof s.wf==="number"){S.wf=s.wf;S.tok=String(s.wf)}try{paint()}catch(e){}}
     dot();if(okf)okf((s&&s.out)||{})},
    function(m){FB=0;toast(m);if(badf)badf(m)})})}

 function onAct(b){var a=b.dataset.a,h=H(),L=LAKES[V.lake],c;
  if(a==="x"){close();return}
  if(a==="lk"){V.lake=(V.lake+(+b.dataset.d)+LAKES.length)%LAKES.length;render();return}
  if(a==="dex"||a==="shop"){V.modal=a;render();return}
  if(a==="mx"||a==="home"){V.modal="";V.res=null;render();return}
  if(a==="daily"){act("farmFishDaily",[],false,function(o){toast("\uD83C\uDF81 +"+(o.got||5)+" fish lures!");render()});return}
  if(a==="cast"){var cost=lureCost(h.at+1);
   if(FB)return;
   if(h.kg<L.kg){toast("This lake opens at "+L.kg+" kg of total catch.");return}
   if(h.lu<cost){toast("You need "+cost+" fish lure"+(cost>1?"s":"")+". Take your free lures or exchange snapped lines in the Shop.");return}
   // the cast animation starts at once and the server is asked at the same time
   c={type:"cast",t:0,o:null};V.mode="cast";V.modal="";VW.bend=0;VW.sw=0;render();go(c);
   act("farmFishCast",[V.lake],false,
    function(o){if(A!==c)return;if(!o.id){halt();VW.sw=0;V.mode="idle";render();toast("Nothing bit the line. Try again.")}else c.o=o},
    function(){if(A!==c)return;halt();VW.sw=0;V.mode="idle";render()});return}
  if(a==="resume"){var p=h.pn;if(p&&FM[p.id])startFight(p.id,p.w,FM[p.id][3],p.lk|0);return}
  if(a==="retry"){if(V.retry){var ok0=V.retry.ok;V.modal="";V.mode="busy";render();finish(ok0,{done:1,R:null})}return}
  if(a==="mile"){act("farmFishMile",[],true,function(o){toast("\uD83C\uDF81 +"+(o.lu||0)+" lures and +"+num(o.co||0)+"\uD83E\uDE99");render()});return}
  if(a==="buy"){var bid=b.dataset.id;
   if(bid==="wf1"&&!(V.cf&&V.cf.id===bid&&Date.now()-V.cf.t<5000)){V.cf={id:bid,t:Date.now()};render();toast("Tap Confirm to spend 5 \u26AA white fruits on 1 fish lure.");return}
   V.cf=null;
   act("farmFishShop",[bid,1],true,function(o){toast("\uD83D\uDED2 Bought! "+(o.lu?"+"+o.lu+" lures ":"")+(o.co?"+"+num(o.co)+"\uD83E\uDE99":""));render()});return}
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
 window.FISHEV={newFight:newFight,step:step,FISH:FISH,lureCost:lureCost,cur:function(){return F},anim:function(){return A},vw:function(){return VW},mode:function(){return V}};
 function startFight(id,w,cat,lake){V.lake=lake|0;F=newFight(id,w,cat,lake,H().kg);F.wp=0;VW.bend=0;VW.sw=0;VW.zone=0;VW.drops=[];V.mode="fight";V.modal="";render();go({type:"fight"})}
 // fight over: tell the server (ok = reeled in). The result window opens when BOTH the ending animation and the server answer are done.
 function finish(ok,E){var kg0=H().kg;V.retry={ok:ok};
  act("farmFishReel",[ok?1:0],false,function(o){var h=H(),i,n="";V.res=o;V.retry=null;
    if(o.caught){for(i=1;i<LAKES.length;i++)if(kg0<LAKES[i].kg&&h.kg>=LAKES[i].kg)n+="\uD83D\uDD13 New lake: "+LAKES[i].n+"!  ";for(i=1;i<RODS.length;i++)if(kg0<RODS[i].kg&&h.kg>=RODS[i].kg)n+="\uD83C\uDFA3 New rod: "+RODS[i].n+"!  "}
    V.note=n;E.R="ok";tryShow(E)},
   function(){E.R="bad";tryShow(E)})}
 function tryShow(E){if(E.dead||!E.done||!E.R)return;halt();F=null;VW.bend=0;VW.sw=0;VW.vib=0;V.mode="idle";V.modal=E.R==="ok"?"result":"retry";render()}

 // ---------- screens ----------
 function pill(i,t,v){return"<span>"+i+" "+t+" <b>"+v+"</b></span>"}
 function nextGoal(h){var c=[];LAKES.forEach(function(l){if(l.kg>h.kg)c.push([l.kg,l.n])});RODS.forEach(function(r){if(r.kg>h.kg)c.push([r.kg,r.n])});c.sort(function(a,b){return a[0]-b[0]});return c.length?c[0][1]+" "+c[0][0]+"kg":"Complete"}
 function infoHTML(h){var m=MILES[h.cm];return"<div class='fsInfo'>Total Catches:<br><b>"+h.kg.toFixed(2)+"KG</b><i>Next Goal:</i>"+nextGoal(h)+"<i>Unlocking Soon:</i>"+(m?"Collection "+m[0]+" fish":"Complete")+"</div>"}
 function hudHTML(){var h=H(),L=LAKES[V.lake],lk=h.kg>=L.kg,cost=lureCost(h.at+1),back="<button class='fsRound fsBack' data-a='x'>\u2190</button>",x,lab,off;
  if(V.mode==="fight"&&F)return back+"<div class='fsPill' style='color:"+(F.cat===2?"#ffd45a":"#fff")+"'>"+(F.cat===2?"\uD83D\uDC51 EMPEROR FISH":CATN[F.cat].toUpperCase()+" FISH")+" &middot; about "+F.w.toFixed(1)+" kg</div><button class='fsReel' id='fsReel' type='button'><span>Hold down to reel in</span></button>"+infoHTML(h);
  if(V.mode==="cast")return back+"<div class='fsPill'>\uD83C\uDFA3 Casting...</div>";
  if(V.mode==="end")return back;
  if(V.mode==="busy")return"<div class='fsMsg'>Checking your catch...</div>";
  x=back+"<div class='fsLake'><button data-a='lk' data-d='-1'>\u25C0</button><div>"+L.i+" "+L.n+(lk?"":"<small>\uD83D\uDD12 opens at "+L.kg+" kg</small>")+"</div><button data-a='lk' data-d='1'>\u25B6</button></div>"+
   "<button class='fsLures' data-a='shop' title='Buy lures'>\uD83D\uDC1B&nbsp;"+h.lu+"&nbsp;<span style='color:#7dff8a'>+</span></button>"+
   "<button class='fsRound fsS1"+(nspec(h)>=(MILES[h.cm]?MILES[h.cm][0]:99)?" dot":"")+"' data-a='dex' title='Collection'>\uD83D\uDCD6</button><button class='fsRound fsS2' data-a='shop' title='Shop'>\uD83D\uDED2</button>";
  if(h.ld!==today())x+="<button class='fsRound fsGift' data-a='daily' title='Free lures'>\uD83C\uDF81</button>";
  if(h.pn&&FM[h.pn.id])lab="Reel it in!";else if(!lk)lab="Locked<small>"+L.kg+" kg</small>";else lab="Cast<small>\uD83D\uDC1B "+cost+(h.lu<cost?" needed":"")+"</small>";
  off=!(h.pn&&FM[h.pn.id])&&(!lk||h.lu<cost);
  return x+"<button class='fsReel"+(off?" off":"")+"' id='fsCast' type='button' data-a='"+(h.pn&&FM[h.pn.id]?"resume":"cast")+"'><span>"+lab+"</span></button>"+infoHTML(h)}
 function dexHTML(h){var x="",l,i,f,got,n=nspec(h),nm=MILES[h.cm],ready=nm&&n>=nm[0];
  x+="<div class='fsSm'><b>Discovered "+n+" / "+FISH.length+"</b>"+(nm?" &middot; next reward at "+nm[0]+" species: \uD83D\uDC1B"+nm[1]+" + \uD83E\uDE99"+num(nm[2]):" &middot; all rewards claimed")+"</div>";
  if(ready)x+="<button class='btn ok fsBig' data-a='mile'>\uD83C\uDF81 Claim collection reward</button>";
  for(l=0;l<LAKES.length;l++){x+="<div class='fsSm'><b>"+LAKES[l].i+" "+LAKES[l].n+"</b></div><div class='fsDex'>";
   for(i=0;i<FISH.length;i++){f=FISH[i];if(f[2]!==l)continue;got=h.sp[f[0]];
    x+="<div><img class='"+(got?"":"no")+"' src='"+iconURL(f[0])+"'><br><b style='color:"+CATC[f[3]]+"'>"+(got?f[1]:"???")+"</b><br>"+(got?"\u00D7"+(h.f[f[0]]|0)+" &middot; best "+(+h.bw[f[0]]||0).toFixed(2)+" kg":f[4].toFixed(1)+"-"+f[5].toFixed(1)+" kg")+"</div>"}
   x+="</div>"}
  return x}
 function shopHTML(h){var x="<div class='fsPills'>"+pill("\u26AA","White fruits",num(S.wf|0))+pill("\u2B50","Points",num(h.pt))+pill("\uD83D\uDC51","Scales",h.sc)+pill("\uD83E\uDDF5","Lines",h.br)+"</div><div class='fsSm'>Snapped lines come from fish that got away. Points come from the weight of your catches. Emperor scales come from Emperor fish.</div>",i,s,have,used;
  for(i=0;i<SHOP.length;i++){s=SHOP[i];have=s[2]==="wf"?(S.wf|0):(h[s[2]]|0);used=h.ex[s[0]]|0;
   x+="<div class='fsRow'><span>"+s[1]+"<br><small>"+CUR[s[2]][0]+" "+num(s[3])+" "+CUR[s[2]][1]+(s[2]==="wf"?"":" &middot; bought "+used+"/"+s[4])+"</small></span><button class='btn "+(have>=s[3]&&used<s[4]?"ok":"alt")+"' data-a='buy' data-id='"+s[0]+"'"+(have>=s[3]&&used<s[4]?"":" disabled")+">"+(V.cf&&V.cf.id===s[0]&&Date.now()-V.cf.t<5000?"Confirm?":"Buy")+"</button></div>"}
  return x}
 function resultHTML(){var o=V.res||{},f,x;
  if(!o.caught)return"<div class='fsRes'><div style='font-size:46px'>"+(V.why===-1?"\uD83D\uDCA5":"\uD83D\uDCA8")+"</div><div class='big'>"+(V.why===-1?"The line snapped!":"The fish got away!")+"</div><div class='fsSm'>+1 \uD83E\uDDF5 snapped line. Exchange it for a fish lure in the Shop.</div><button class='btn ok fsBig' data-a='home'>\uD83C\uDFA3 Try again</button></div>";
  f=FM[o.id]||FISH[0];
  x="<div class='fsRes'><img src='"+iconURL(f[0])+"'><div class='big' style='color:"+CATC[f[3]]+"'>"+f[1]+"</div><div class='big'>"+(+o.w).toFixed(2)+" kg</div>"+
   "<div class='fsSm'>"+CATN[f[3]]+" fish &middot; +"+num(o.pts|0)+" \u2B50 points"+(o.scale?" &middot; +1 \uD83D\uDC51 Emperor scale":"")+"</div>"+
   (o.isNew?"<div class='fsSm' style='color:#2a8a3a'><b>\u2728 New species added to your collection!</b></div>":"")+
   (V.note?"<div class='fsSm'><b>"+V.note+"</b></div>":"")+
   "<div class='fsSm'>The fish was put in your barn (tab \"Fish\").</div><button class='btn ok fsBig' data-a='home'>\uD83C\uDFA3 Fish again</button></div>";
  return x}
 function modalHTML(){var h=H(),t,c;
  if(V.modal==="result")return"<div class='fsBox'>"+resultHTML()+"</div>";
  if(V.modal==="retry")return"<div class='fsBox'><div class='fsRes'><div class='fsSm'>The result could not be saved. Check your connection.</div><button class='btn ok fsBig' data-a='retry'>Try again</button></div></div>";
  if(V.modal==="dex"){t="\uD83D\uDCD6 Collection";c=dexHTML(h)}else if(V.modal==="shop"){t="\uD83D\uDED2 Shop";c=shopHTML(h)}else return"";
  return"<div class='fsBox'><div class='fsTop'><b>"+t+"</b><button class='btn alt' data-a='mx'>\u2715</button></div>"+c+"</div>"}
 function render(){var hud=$("fsHud"),mod=$("fsMod"),mh,rb,dn;if(!hud||!mod)return;
  hud.innerHTML=hudHTML();
  if(V.mode==="fight"&&F){rb=$("fsReel");dn=function(e){if(e.cancelable)e.preventDefault();if(F)F.hold=1};
   ["pointerdown","touchstart","mousedown"].forEach(function(n){rb.addEventListener(n,dn)})}
  mh=modalHTML();mod.style.display=mh?"flex":"none";mod.innerHTML=mh;scene()}
})();