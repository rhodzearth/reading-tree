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
 try{G=localStorage.getItem(KEY)==="f"?"f":"m"}catch(e){}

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
 function paint(c,g){
  var f=g==="f",skin="#f6cf9b",hair=f?"#8a4b1f":"#5a3a1e";
  c.setTransform(1.75,0,0,1.75,0,0);c.clearRect(0,0,64,64);
  c.save();c.beginPath();c.arc(32,32,30,0,6.2832);c.fillStyle="#cfeaa6";c.fill();c.clip();
  c.fillStyle="#a9d96c";c.fillRect(0,51,64,13);
  if(f)oval(c,32,36,15,17,hair);                       // long hair behind
  c.fillStyle="#e8b983";c.fillRect(28,38,8,11);        // neck
  oval(c,32,66,23,19,f?"#f2a3bf":"#c0392b");           // shirt
  c.fillStyle="#2f6fb3";c.fillRect(22,51,20,15);       // overalls bib
  c.fillRect(22,46,3.2,6);c.fillRect(38.8,46,3.2,6);   // straps
  oval(c,24,52,1.3,1.3,"#ffd54a");oval(c,40,52,1.3,1.3,"#ffd54a");
  oval(c,21,31,2.2,3,skin);oval(c,43,31,2.2,3,skin);   // ears
  oval(c,32,30,11,12,skin);                            // head
  c.fillStyle=hair;c.fillRect(21.5,24,3,8);c.fillRect(39.5,24,3,8);oval(c,32,26,10.5,3.8,hair); // side hair + fringe
  oval(c,27.5,31.5,1.6,1.9,"#2b2416");oval(c,36.5,31.5,1.6,1.9,"#2b2416"); // eyes
  oval(c,24.5,35,2.4,1.5,"rgba(240,110,110,.45)");oval(c,39.5,35,2.4,1.5,"rgba(240,110,110,.45)"); // cheeks
  c.beginPath();c.arc(32,34,4,.2*Math.PI,.8*Math.PI);c.strokeStyle=f?"#d6455d":"#9c4a2a";c.lineWidth=f?1.7:1.2;c.lineCap="round";c.stroke(); // smile
  if(f){c.beginPath();c.moveTo(25.8,30.2);c.lineTo(24.5,28.9);c.moveTo(38.2,30.2);c.lineTo(39.5,28.9);c.strokeStyle="#2b2416";c.lineWidth=1;c.stroke()} // eyelashes
  oval(c,32,21.5,21,5.5,"#e3b94f");                    // hat brim
  c.beginPath();c.moveTo(21.5,21);c.quadraticCurveTo(21,8,32,8);c.quadraticCurveTo(43,8,42.5,21);c.closePath();c.fillStyle="#f3d57e";c.fill(); // hat top
  c.fillStyle=f?"#e8567a":"#a0522d";c.fillRect(21.4,17,21.2,3.6); // hat band
  if(f){[17,47].forEach(function(x){oval(c,x,41,3.2,3.2,hair);oval(c,x,46,3.2,3.2,hair);oval(c,x,51,3.2,3.2,hair);oval(c,x,55,2.4,2.4,"#e8567a")})} // braids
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
  G=G==="f"?"m":"f";try{localStorage.setItem(KEY,G)}catch(x){}
  draw();say(G==="f"?"Hi! I'm your farmer girl now \uD83D\uDC69\u200D\uD83C\uDF3E (tap me to change)":"Hi! I'm your farmer boy now \uD83D\uDC68\u200D\uD83C\uDF3E (tap me to change)");
 },true);

 // ---- every toast message now comes out of the avatar's bubble (old toast kept as fallback) ----
 window.toast=function(m){try{say(m)}catch(e){if(old)old(m)}};
})();