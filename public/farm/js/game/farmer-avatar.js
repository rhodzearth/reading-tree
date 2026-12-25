/* ================= MAP =================
FILE: farm/js/game/farmer-avatar.js
WHAT: The farmer badge (3D-rendered portrait, boy or girl, tap it to change) and the speech bubble. Every toast message is shown as the farmer's speech bubble instead of the green box at the bottom.
DEFINES: nothing global except window.FARMER_G ("m" or "f", read by farmer-walk.js). It replaces `toast` (02-helpers-api.js) with a version that talks through the avatar.
USES: `$` (01-globals.js), TOKEN and the old `toast` (02-helpers-api.js, kept as a fallback). Page elements: `#main`. Pictures: farm/img/farmer_m.png and farm/img/farmer_f.png (the portrait is the bottom-left part of each sheet).
USED BY: every file that calls toast(...).
LOAD: farm.html, just above core/99-boot.js (after plot-tools.js).
END MAP ================================ */
(function(){
 var SRC="farm/img/farmer_",KEY="farmerG_"+String(typeof TOKEN==="string"?TOKEN:"").slice(-12),G="m",T=0,el=null,old=window.toast,IM={};
 try{G=localStorage.getItem(KEY)==="f"?"f":"m"}catch(e){}
 window.FARMER_G=G;

 // ---- style (injected, so base.css and panels.css stay untouched) ----
 var st=document.createElement("style");
 st.textContent=
  "#farmer{position:fixed;right:8px;top:calc(118px + env(safe-area-inset-top));z-index:100;display:none;flex-direction:row-reverse;align-items:flex-start;gap:9px;pointer-events:none}"+
  "#farmer.talk{display:flex}"+
  "#fmAv{width:60px;height:60px;flex:none;border-radius:50%;pointer-events:auto;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)}"+
  "#fmBub{display:none;position:relative;max-width:min(230px,calc(100vw - 96px));margin-top:8px;background:var(--card);color:var(--tx);border:2px solid var(--gr);border-radius:16px;padding:8px 12px;font-size:13px;font-weight:600;line-height:1.3;text-align:left;box-shadow:0 3px 10px rgba(0,0,0,.3)}"+
  "#fmBub::after{content:'';position:absolute;right:-10px;top:14px;border-style:solid;border-width:7px 0 7px 9px;border-color:transparent transparent transparent var(--gr)}"+
  "#farmer.talk #fmBub{display:block;animation:fmPop .18s ease-out}"+
  "@keyframes fmPop{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}"+
  "body.cam #farmer{visibility:hidden!important}";
 document.head.appendChild(st);

 // ---- picture: farm background + the 3D portrait from the sheet (drawn once, only when the farmer changes) ----
 function sheet(){var im=IM[G];
  if(!im){im=IM[G]=new Image();im.onload=function(){if(IM[G]===im)draw()};im.src=SRC+G+".png"}
  return im.complete&&im.naturalWidth?im:null}
 function oval(c,x,y,rx,ry,f){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.2832);c.fillStyle=f;c.fill()}
 // the new, larger portrait (farm/img/farmer_<m|f>_avatar.png). Loaded once per gender, like the sheet.
 var AV={};
 function avatarImg(){var a=AV[G];if(!a){a=AV[G]=new Image();a.onload=function(){if(AV[G]===a)draw()};a.src=SRC+G+"_avatar.png"}return a.complete&&a.naturalWidth?a:null}
 function draw(){
  var cv=$("fmAv");if(!cv)return;
  var c=cv.getContext("2d"),k=cv.width/64,im=sheet(),g;
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,64,64);
  c.save();c.beginPath();c.arc(32,32,30,0,6.2832);c.clip();
  g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,"#8fd0f7");g.addColorStop(.55,"#e4f4d2");g.addColorStop(1,"#9fd070");c.fillStyle=g;c.fillRect(0,0,64,64);
  c.globalAlpha=.9;oval(c,10,57,34,13,"#82bb55");oval(c,58,58,30,13,"#6aa443");
  c.fillStyle="#b53b2f";c.fillRect(44,39,13,9);c.beginPath();c.moveTo(42.5,39.5);c.lineTo(50.5,33);c.lineTo(58.5,39.5);c.closePath();c.fillStyle="#8f2a22";c.fill();
  c.fillStyle="#f1e6d2";c.fillRect(48.3,42,4.4,6);c.globalAlpha=1;
  var av=avatarImg();
  if(av)c.drawImage(av,1,5,62,62);                 // new portrait
  else if(im)c.drawImage(im,0,480,168,168,1,5,62,62); // old portrait, used until the new file loads
  else{c.font="34px serif";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#000";c.fillText(G==="f"?"\uD83D\uDC69\u200D\uD83C\uDF3E":"\uD83D\uDC68\u200D\uD83C\uDF3E",32,36)}
  c.restore();
  c.beginPath();c.arc(32,32,30,0,6.2832);c.lineWidth=2.4;c.strokeStyle="#fff";c.stroke();
 }
 function say(m){
  var b=$("fmBub");if(!b||!el)throw 0;
  b.textContent=m;el.classList.add("talk");
  clearTimeout(T);T=setTimeout(function(){el.classList.remove("talk")},3000);
 }

 // ---- build the avatar inside #main (so it is hidden while the farm is loading) ----
 var host=$("main");
 if(!host||!document.createElement("canvas").getContext)return;
 el=document.createElement("div");el.id="farmer";
 el.innerHTML='<canvas id="fmAv" width="180" height="180" title="Tap to change your farmer"></canvas><div id="fmBub"></div>';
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