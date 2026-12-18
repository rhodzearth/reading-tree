/* ================= MAP =================
FILE: farm/js/game/farmer-avatar.js
WHAT: A small farmer avatar (boy or girl, tap it to change). Every toast message is shown as the avatar's speech bubble instead of the green box at the bottom.
DEFINES: nothing global (everything is inside one function). It replaces `toast` (02-helpers-api.js) with a version that talks through the avatar.
USES: `$` (01-globals.js), TOKEN and the old `toast` (02-helpers-api.js, kept as a fallback). Page elements: `#main`.
USED BY: every file that calls toast(...).
LOAD: farm.html, just above core/99-boot.js (after plot-tools.js).
END MAP ================================ */
(function(){
 var KEY="farmerG_"+String(typeof TOKEN==="string"?TOKEN:"").slice(-12),G="m",T=0,el=null,old=window.toast;
 try{G=localStorage.getItem(KEY)==="f"?"f":"m"}catch(e){}window.FARMER_G=G;

 // ---- style (injected, so base.css and panels.css stay untouched) ----
 var st=document.createElement("style");
 st.textContent=
  "#farmer{position:fixed;right:8px;top:calc(118px + env(safe-area-inset-top));z-index:13;display:flex;flex-direction:row-reverse;align-items:flex-start;gap:9px;pointer-events:none}"+
  "#farmer.talk{z-index:60}"+
  "#fmAv{width:56px;height:56px;flex:none;border-radius:50%;pointer-events:auto;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)}"+
  "#fmBub{display:none;position:relative;max-width:min(230px,calc(100vw - 92px));margin-top:6px;background:var(--card);color:var(--tx);border:2px solid var(--gr);border-radius:16px;padding:8px 12px;font-size:13px;font-weight:600;line-height:1.3;text-align:left;box-shadow:0 3px 10px rgba(0,0,0,.3)}"+
  "#fmBub::after{content:'';position:absolute;right:-10px;top:14px;border-style:solid;border-width:7px 0 7px 9px;border-color:transparent transparent transparent var(--gr)}"+
  "#farmer.talk #fmBub{display:block;animation:fmPop .18s ease-out}"+
  "@keyframes fmPop{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}"+
  "body.cam #farmer{visibility:hidden!important}";
 document.head.appendChild(st);

 // ---- drawing (once, on a small canvas; no animation loop = no lag) ----
 function oval(c,x,y,rx,ry,f){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.2832);c.fillStyle=f;c.fill()}
 function sph(c,x,y,rx,ry,a,b,ox,oy){c.save();c.translate(x,y);c.scale(rx,ry);var g=c.createRadialGradient(ox==null?-.3:ox,oy==null?-.4:oy,.05,0,0,1.1);g.addColorStop(0,a);g.addColorStop(1,b);c.beginPath();c.arc(0,0,1,0,6.2832);c.fillStyle=g;c.fill();c.restore()}
 function clipE(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.2832);c.clip()}
 function lin(c,x0,y0,x1,y1,s){var g=c.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<s.length;i+=2)g.addColorStop(s[i],s[i+1]);return g}
 function paint(c,g){
  var f=g==="f",k=c.canvas.width/64,H1=f?"#9a5428":"#6b4526",H2=f?"#4f2610":"#2e1a0c",i,x;
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,64,64);c.lineCap="round";c.lineJoin="round";
  c.save();c.beginPath();c.arc(32,32,30,0,6.2832);c.clip();
  // --- farm background: sky, hills, barn ---
  c.fillStyle=lin(c,0,0,0,64,[0,"#8fd0f7",.5,"#e4f4d2",1,"#9fd070"]);c.fillRect(0,0,64,64);
  c.globalAlpha=.9;oval(c,10,57,34,13,"#82bb55");oval(c,58,58,30,13,"#6aa443");
  c.fillStyle="#b53b2f";c.fillRect(44,39,13,9);c.beginPath();c.moveTo(42.5,39.5);c.lineTo(50.5,33);c.lineTo(58.5,39.5);c.closePath();c.fillStyle="#8f2a22";c.fill();
  c.fillStyle="#f1e6d2";c.fillRect(48.3,42,4.4,6);c.globalAlpha=1;
  // --- back hair (girl) ---
  if(f)sph(c,32,37,15.5,18.5,H1,H2);
  // --- neck ---
  c.fillStyle=lin(c,27,0,37,0,[0,"#f0c196",1,"#c98f62"]);c.fillRect(27.5,36,9,13);
  // --- shirt ---
  c.save();c.beginPath();c.ellipse(32,67,24,20,0,0,6.2832);c.clip();
  c.fillStyle=f?"#f4e6cf":"#b73228";c.fillRect(0,40,64,30);
  if(f){c.fillStyle="rgba(90,140,200,.55)";for(i=0;i<40;i++)c.fillRect(10+(i*13)%46,46+(i*7)%20,1.2,1.2)}
  else{c.fillStyle="rgba(40,10,8,.38)";for(x=6;x<60;x+=5)c.fillRect(x,40,1.8,30);for(x=42;x<70;x+=5)c.fillRect(0,x,64,1.8);c.fillStyle="rgba(255,190,170,.22)";for(x=8.5;x<60;x+=5)c.fillRect(x,40,.8,30)}
  c.restore();
  // --- denim overalls ---
  c.save();c.beginPath();c.moveTo(22,49);c.lineTo(42,49);c.lineTo(44,66);c.lineTo(20,66);c.closePath();c.fillStyle=lin(c,20,0,44,0,[0,"#4d82c4",.5,"#3a6aae",1,"#2c568f"]);c.fill();c.clip();
  c.strokeStyle="rgba(255,255,255,.18)";c.lineWidth=.5;for(x=50;x<66;x+=1.6){c.beginPath();c.moveTo(18,x);c.lineTo(46,x+1.2);c.stroke()}
  c.restore();
  [[22,45.5,25.4],[38.6,45.5,42]].forEach(function(s){c.beginPath();c.moveTo(s[0],s[1]);c.lineTo(s[2],s[1]);c.lineTo(s[2]+.6,52);c.lineTo(s[0]+.4,52);c.closePath();c.fillStyle="#3d6fb3";c.fill()});
  c.strokeStyle="#e9c675";c.lineWidth=.5;c.setLineDash([1.2,.9]);c.strokeRect(27.5,54,9,7);c.beginPath();c.moveTo(22,49);c.lineTo(42,49);c.stroke();c.setLineDash([]);
  sph(c,23.4,51.6,1.5,1.5,"#fff2b8","#b98a22");sph(c,40.6,51.6,1.5,1.5,"#fff2b8","#b98a22");
  // collar
  c.fillStyle=f?"#e7d4b4":"#8e251d";c.beginPath();c.moveTo(27,45.5);c.lineTo(31.2,52);c.lineTo(28,50);c.closePath();c.fill();c.beginPath();c.moveTo(37,45.5);c.lineTo(32.8,52);c.lineTo(36,50);c.closePath();c.fill();
  // --- ears + head ---
  sph(c,21,31.5,2.5,3.3,"#f2c79c","#c88d63");sph(c,43,31.5,2.5,3.3,"#f2c79c","#c88d63");
  sph(c,32,30,11.4,12.8,"#ffe3c4","#d89c6c",-.25,-.45);
  c.save();clipE(c,32,30,11.4,12.8);
  c.fillStyle=lin(c,0,32,0,43,[0,"rgba(150,80,40,0)",1,"rgba(150,80,40,.3)"]);c.fillRect(18,32,28,12);   // jaw shade
  c.fillStyle=lin(c,18,0,46,0,[0,"rgba(150,80,40,.22)",.25,"rgba(150,80,40,0)",.75,"rgba(150,80,40,0)",1,"rgba(150,80,40,.28)"]);c.fillRect(18,22,28,22); // side shade
  if(!f){c.fillStyle=lin(c,0,34,0,43,[0,"rgba(60,40,30,0)",1,"rgba(60,40,30,.22)"]);c.fillRect(18,34,28,10)}      // light stubble
  c.fillStyle=lin(c,0,22,0,29,[0,"rgba(50,25,10,.34)",1,"rgba(50,25,10,0)"]);c.fillRect(18,22,28,7);               // hat shadow on the face
  c.restore();
  oval(c,24.6,35.4,2.8,1.8,"rgba(235,110,110,.28)");oval(c,39.4,35.4,2.8,1.8,"rgba(235,110,110,.28)");
  if(f){c.fillStyle="rgba(150,85,50,.55)";[[24,34.2],[26,35.6],[25.2,33.6],[40,34.2],[38,35.6],[38.8,33.6]].forEach(function(p){c.fillRect(p[0],p[1],.5,.5)})}
  // --- eyes ---
  [27.4,36.6].forEach(function(ex,n){
   oval(c,ex,31.4,2.6,1.7,"#fffdf8");sph(c,ex+(n?-.1:.1),31.4,1.45,1.45,f?"#6fb08a":"#9a6a3c",f?"#2f6a4d":"#4b2f18");oval(c,ex+(n?-.1:.1),31.4,.7,.7,"#0d0d0d");oval(c,ex+.5,30.8,.5,.5,"rgba(255,255,255,.9)");
   c.beginPath();c.ellipse(ex,31.5,2.6,1.7,0,3.45,5.97);c.strokeStyle="#2b1a0e";c.lineWidth=f?1.2:1;c.stroke()});
  if(f){c.strokeStyle="#2b1a0e";c.lineWidth=.9;c.beginPath();c.moveTo(24.9,30.6);c.lineTo(23.7,29.5);c.moveTo(25.6,30.2);c.lineTo(24.8,28.8);c.moveTo(39.1,30.6);c.lineTo(40.3,29.5);c.moveTo(38.4,30.2);c.lineTo(39.2,28.8);c.stroke()}
  c.strokeStyle=H2;c.lineWidth=f?1.1:1.7;c.beginPath();c.moveTo(24.2,28.3);c.quadraticCurveTo(27,26.6,30,27.7);c.moveTo(39.8,28.3);c.quadraticCurveTo(37,26.6,34,27.7);c.stroke(); // eyebrows
  // nose
  c.strokeStyle="rgba(150,80,45,.55)";c.lineWidth=.8;c.beginPath();c.moveTo(31.2,32);c.quadraticCurveTo(30.4,35,32,35.6);c.quadraticCurveTo(33.2,35.8,33.6,35.2);c.stroke();oval(c,32.6,32.6,.7,2,"rgba(255,255,255,.3)");
  // --- mouth ---
  c.beginPath();c.moveTo(29,37.6);c.quadraticCurveTo(32,41,35,37.6);c.quadraticCurveTo(32,38.6,29,37.6);c.closePath();c.fillStyle="#fffaf2";c.fill();
  c.strokeStyle=f?"#cf4a60":"#a4523a";c.lineWidth=f?1.2:1.1;c.beginPath();c.moveTo(28.8,37.4);c.quadraticCurveTo(32,41.3,35.2,37.4);c.stroke();
  if(f)oval(c,32,40.3,1.8,.6,"rgba(255,255,255,.35)");
  // --- hair on top ---
  if(f){sph(c,21.8,38,4.3,10.5,H1,H2,-.2,-.5);sph(c,42.2,38,4.3,10.5,H1,H2,-.2,-.5);
   c.save();clipE(c,32,30,11.8,13);c.beginPath();c.moveTo(20,26);c.quadraticCurveTo(26,21,34,25);c.quadraticCurveTo(42,27,44,36);c.lineTo(44,20);c.lineTo(20,20);c.closePath();c.fillStyle=lin(c,0,22,0,32,[0,H2,1,H1]);c.fill();c.restore()}
  else{sph(c,32,24.8,11.4,3.7,H1,H2,-.2,-.6);c.fillStyle=H2;c.fillRect(21.2,25,2.8,8);c.fillRect(40,25,2.8,8)}
  c.strokeStyle="rgba(255,225,170,.38)";c.lineWidth=.6;for(i=0;i<5;i++){c.beginPath();c.moveTo(24+i*3.6,25.8);c.quadraticCurveTo(25.5+i*3.6,23.9,27.5+i*3.6,24.6);c.stroke()}
  // --- straw hat ---
  sph(c,32,22,23,6.3,"#f6dc92","#c3943a",-.15,-.55);
  c.save();c.beginPath();c.ellipse(32,22,23,6.3,0,3.3,6.12);c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=.8;c.stroke();c.restore();
  c.save();c.beginPath();c.moveTo(21.3,21.8);c.quadraticCurveTo(20.6,7.6,32,7.6);c.quadraticCurveTo(43.4,7.6,42.7,21.8);c.closePath();c.fillStyle=lin(c,21,0,43,0,[0,"#f6dc92",.45,"#efcf78",1,"#c9993f"]);c.fill();c.clip();
  c.strokeStyle="rgba(140,95,30,.28)";c.lineWidth=.45;for(x=9.5;x<22;x+=1.7){c.beginPath();c.moveTo(20,x);c.lineTo(44,x);c.stroke()}
  c.fillStyle=f?"#d93f69":"#8a4a22";c.fillRect(20,16.8,24,3.8);c.fillStyle="rgba(255,255,255,.22)";c.fillRect(20,16.8,24,.9);c.restore();
  c.beginPath();c.moveTo(24.8,10.2);c.quadraticCurveTo(32,7.6,39.2,10.2);c.strokeStyle="rgba(120,80,25,.4)";c.lineWidth=.7;c.stroke();
  if(f){sph(c,40.6,18.6,2.2,1.7,"#ff7fa2","#c02c58");sph(c,43.6,19.6,1.9,1.4,"#ff7fa2","#c02c58");oval(c,41.9,19,.9,.9,"#a22349")}
  // --- girl: braid over the shoulder (front of everything) ---
  if(f){[[44.6,43.5,3.3],[45.4,48,3.3],[46,52.5,3.1],[46.4,56.6,2.8]].forEach(function(p){sph(c,p[0],p[1],p[2],p[2]*1.05,"#b46a36","#5a2c12")});oval(c,46.4,60,2.4,1.6,"#d93f69")}
  c.restore();
  c.beginPath();c.arc(32,32,30,0,6.2832);c.lineWidth=2.4;c.strokeStyle="#fff";c.stroke();
 }
 //END PAINT

 function draw(){var cv=$("fmAv");if(cv)paint(cv.getContext("2d"),G)}
 function say(m){
  var b=$("fmBub");if(!b||!el)throw 0;
  b.textContent=m;el.classList.add("talk");
  clearTimeout(T);T=setTimeout(function(){el.classList.remove("talk")},3000);
 }

 // ---- build the avatar inside #main (so it is hidden while the farm is loading) ----
 var host=$("main");
 if(!host||!document.createElement("canvas").getContext)return;
 el=document.createElement("div");el.id="farmer";
 el.innerHTML='<canvas id="fmAv" width="112" height="112" title="Tap to change your farmer"></canvas><div id="fmBub"></div>';
 host.appendChild(el);draw();

 // ---- tap the avatar = switch boy / girl (caught first, so it can never plant or harvest by mistake) ----
 var av=$("fmAv");
 ["pointerdown","touchstart","mousedown"].forEach(function(n){av.addEventListener(n,function(e){e.stopPropagation()})});
 window.addEventListener("click",function(e){
  if(e.target!==av)return;
  e.stopPropagation();e.preventDefault();
  G=G==="f"?"m":"f";window.FARMER_G=G;try{localStorage.setItem(KEY,G)}catch(x){}
  draw();say(G==="f"?"Hi! I'm your farmer girl now \uD83D\uDC69\u200D\uD83C\uDF3E (tap me to change)":"Hi! I'm your farmer boy now \uD83D\uDC68\u200D\uD83C\uDF3E (tap me to change)");
 },true);

 // ---- every toast message now comes out of the avatar's bubble (old toast kept as fallback) ----
 window.toast=function(m){try{say(m)}catch(e){if(old)old(m)}};
})();