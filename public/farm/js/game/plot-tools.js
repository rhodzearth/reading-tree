/* ===== MAP =====
FILE: farm/js/game/plot-tools.js
WHAT: Plot tools, the modern way. Tap an EMPTY plot -> a seed dialog (Crops / Flowers) opens. Pick a seed -> a small tray shows at the bottom: tap or SWIPE over empty plots to plant them one by one, or press "Plant all". Tap a RIPE plot -> a sickle tray shows: SWIPE over ripe plots to harvest them, or press "Harvest all". The old bottom-bar buttons (seed chip, gear, plant all, harvest all) are only HIDDEN here (other code still reads them), and "Plant all" / "Harvest all" simply press them, so your progress bar, animations, barn and saving logic are not changed.
DEFINES: plotTap, plotTree, plotDrag, plotToolStop, and the floating "Harvest N" button (#plReady, shows only when something is ready: crops, fruit, animal products, grown baby animals)
USES: market/market-core.js (tapTree), game/decorate-mode.js (pickDeco, ptr), addons/harvest-dialog.js (hvScan = the list of everything ready), core/01-globals.js ($, S, sel, V, EDIT, CAM), core/02-helpers-api.js (toast, cr), game/game-screen.js (isRipe, fmtDur), game/save-queue.js (tapPlot, plAll button), addons/harvest-dialog.js (hAll button), market/realistic-icons.js (iconOf), game/gear-menu.js (chip), render/trees-art.js (hit)
USED BY: render/trees-art.js ($("field").onclick calls plotTap and plotTree), render/minimap.js (addPan pointermove calls plotDrag)
LOAD: farm.html: just BEFORE core/99-boot.js (after all the other scripts)
===== */
(function(){
var T=null,DT="c",lastI=-1,dlg=null,tray=null;
var SICKLE="<svg viewBox='0 0 48 48' width='30' height='30'><path d='M9 41 L22 28' stroke='#8d5a2b' stroke-width='5' stroke-linecap='round'/><path d='M20 30 C13 15 29 3 43 10 C32 10 26 18 28 27 Z' fill='#e3e9ec' stroke='#78909c' stroke-width='2' stroke-linejoin='round'/></svg>";

// ---------- look ----------
var st=document.createElement("style");
st.textContent=
"#seedChip,#gearBtn,#plAll,#hAll{display:none!important}"+
"#plTray{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:12;display:none;align-items:center;gap:8px;padding:8px 10px;border-radius:999px;background:rgba(24,32,26,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 22px rgba(0,0,0,.4);color:#fff;max-width:96vw}"+
"#plTray .ti{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:24px;flex:none}"+
"#plTray .tt{font-size:11px;line-height:1.25;max-width:34vw}#plTray .tt b{display:block;font-size:13px}"+
"#plTray .btn{padding:9px 14px;font-size:13px;font-weight:700;pointer-events:auto}#plTray .btn.alt{background:rgba(255,255,255,.2);color:#fff}"+
"body.edit-top #plTray,body.cam #plTray{display:none!important}"+
"#plReady{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:12;display:none;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:0;background:linear-gradient(180deg,#ffb84a,#e8861c);color:#fff;font-weight:800;font-size:14px;box-shadow:0 3px 0 #a85a0c,0 8px 20px rgba(0,0,0,.35);animation:plPulse 1.6s ease-in-out infinite}"+
"#plReady b{background:rgba(0,0,0,.25);border-radius:99px;padding:2px 9px;font-size:13px}"+
"@keyframes plPulse{50%{transform:translateX(-50%) scale(1.06)}}"+
"body.edit-top #plReady,body.cam #plReady{display:none!important}"+
"#seedDlg{position:fixed;inset:0;z-index:30;display:none;align-items:flex-end;justify-content:center;background:rgba(10,20,8,.35)}"+
"#seedDlg .sb{width:100%;max-width:560px;max-height:72vh;display:flex;flex-direction:column;gap:10px;padding:14px 14px calc(14px + env(safe-area-inset-bottom));border-radius:20px 20px 0 0;background:var(--gl,rgba(255,255,255,.9));-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);border:1px solid rgba(255,255,255,.35);color:var(--tx)}"+
"#seedDlg .sh{display:flex;align-items:center;justify-content:space-between;font-size:16px}"+
"#seedDlg .sh .btn{width:34px;height:34px;padding:0;display:flex;align-items:center;justify-content:center}"+
"#seedDlg .stbs{display:flex;gap:8px}#seedDlg .stbs .btn{flex:1;padding:9px 6px}"+
"#seedDlg .sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;overflow-y:auto;overscroll-behavior:contain}"+
"#seedDlg .sg .seed{min-width:0;padding:6px 4px;font-size:11px}"+
"@media(min-width:700px){#seedDlg{align-items:center}#seedDlg .sb{border-radius:20px}}";
document.head.appendChild(st);

// ---------- seed dialog ----------
function dlgEl(){if(dlg)return dlg;dlg=document.createElement("div");dlg.id="seedDlg";
 dlg.innerHTML="<div class='sb'><div class='sh'><b>&#127793; Choose a seed</b><button class='btn alt' id='sdX'>&#10005;</button></div><div class='stbs'><button class='btn' id='sdC'>&#129365; Crops</button><button class='btn alt' id='sdF'>&#127800; Flowers</button></div><div class='sg' id='sdG'></div></div>";
 document.body.appendChild(dlg);
 dlg.onclick=function(e){if(e.target===dlg)seedClose()};
 $("sdX").onclick=seedClose;
 $("sdC").onclick=function(){DT="c";seedFill()};$("sdF").onclick=function(){DT="f";seedFill()};
 return dlg}
function seedFill(){var g=$("sdG");
 $("sdC").className="btn"+(DT==="c"?"":" alt");$("sdF").className="btn"+(DT==="f"?"":" alt");g.innerHTML="";
 S.crops.filter(function(c){return DT==="f"?!!c.fl:!c.fl}).sort(function(a,b){return a.lvl-b.lvl||a.cost-b.cost}).forEach(function(c){
  var b=document.createElement("button"),lock=S.level<c.lvl;b.className="seed"+(sel===c.id?" on":"")+(lock?" lock":"");
  b.innerHTML="<b>"+iconOf(c)+"</b>"+c.name+"<br>"+(lock?"&#128274; Lv "+c.lvl:c.cost+"&#129689; &middot; "+fmtDur(c.ms));
  b.onclick=function(){if(lock){toast(c.name+" unlocks at level "+c.lvl);return}pick(c)};g.appendChild(b)})}
function seedOpen(i){var c=cr(sel);dlgEl();dlg._i=i;DT=(c&&c.fl)?"f":"c";seedFill();dlg.style.display="flex"}
function seedClose(){if(dlg)dlg.style.display="none"}
function pick(c){var i=dlg._i;sel=c.id;try{chip()}catch(e){}seedClose();T={t:"p"};trayDraw();
 if(i>=0&&S.pp[i]&&!S.plots[i])tapPlot(i)} // the plot you tapped is planted right away

// ---------- bottom tray ----------
function trayEl(){if(tray)return tray;tray=document.createElement("div");tray.id="plTray";document.body.appendChild(tray);return tray}
function trayDraw(){var t=trayEl(),c;rdy();
 if(!T){t.style.display="none";return}
 if(T.t==="p"){c=cr(sel);
  t.innerHTML="<div class='ti' id='ptI' title='Change seed'>"+(c?iconOf(c):"&#127793;")+"</div><div class='tt'><b>"+(c?c.name:"Seed")+"</b>Tap or swipe over empty plots</div><button class='btn' id='ptAll'>Plant all</button><button class='btn alt' id='ptX'>&#10005;</button>";
  $("ptI").onclick=function(){seedOpen(-1)};
  $("ptAll").onclick=function(){stop();$("plAll").click()}}
 else{
  t.innerHTML="<div class='ti'>"+SICKLE+"</div><div class='tt'><b>Harvest</b>Swipe over ripe crops</div><button class='btn' id='ptAll'>Harvest all</button><button class='btn alt' id='ptX'>&#10005;</button>";
  $("ptAll").onclick=function(){stop();$("hAll").click()}}
 $("ptX").onclick=stop;t.style.bottom=(($("botBar")||{}).offsetHeight||0)+10+"px";t.style.display="flex"}
function stop(){T=null;lastI=-1;if(tray)tray.style.display="none";rdy()}
window.plotToolStop=stop;

// ---------- a plain TAP on a plot (called from the field click) ----------
window.plotTap=function(i){
 if(!S||V||EDIT||CAM)return false;
 var p=S.plots[i];
 if(!p){ // empty plot
  if(T&&T.t==="p")return false; // planting mode: the normal tap plants it
  seedOpen(i);return true}
 if(isRipe(p)){ // ripe plot
  if(!T||T.t!=="h"){T={t:"h"};trayDraw()}
  return false} // the normal tap harvests this one too
 return false}

// ---------- a one-finger / mouse DRAG on the farm (called from the pan code) ----------
var lastT="",tt=0;
function actTree(cv,ev){var n=performance.now(),t,f;if(n-tt<45)return;tt=n; // trees/animals on the farm: look at most every 45 ms
 try{t=pickDeco(cv,ptr(cv,ev));if(!t||t.id===lastT)return;f=FTD[t.k];
  if(f&&!t.s&&nowT()-t.t>=f.ms){lastT=t.id;tapTree(t)}}catch(e){}}
function act(cv,ev){var i,p,c;
 if(T.t==="h")actTree(cv,ev);
 i=hit(cv,ev);if(i<0||i===lastI)return;lastI=i;p=S.plots[i];
 if(T.t==="p"){if(p||!S.pp[i])return;c=cr(sel);
  if(c&&S.coins<c.cost&&c.id!==S.crops[0].id){if(!T.nc){T.nc=1;toast("Not enough coins for "+c.name+" seeds")}return}
  tapPlot(i)}
 else if(isRipe(p))tapPlot(i)}
window.plotDrag=function(e,cv,dx,dy){
 if(!T||cv.id!=="field"||!S||V||EDIT||CAM)return false; // false = the farm pans as before
 if(!T.d){if(Math.abs(dx)+Math.abs(dy)<8)return true;T.d=1;cv._drag=true;lastI=-1;act(cv,{clientX:e.clientX-dx,clientY:e.clientY-dy})} // include the plot where the finger started
 act(cv,e);return true};
function up(){if(T){T.d=0;T.nc=0}lastI=-1;lastT=""}
document.addEventListener("pointerup",up,true);document.addEventListener("pointercancel",up,true);

// ---------- a TAP on a ripe tree / farm animal (called from the field click, just before tapTree) ----------
window.plotTree=function(t){var f=FTD[t.k];
 if(!S||V||EDIT||CAM||!f||t.s)return;
 if(nowT()-t.t>=f.ms&&(!T||T.t!=="h")){T={t:"h"};trayDraw()}};

// ---------- floating "Harvest N" button: only visible when something is ready ----------
var rb=null;
function rdy(){var n=0,d;
 if(!rb){rb=document.createElement("button");rb.id="plReady";document.body.appendChild(rb);rb.onclick=function(){$("hAll").click()}}
 try{if(S&&!V&&!EDIT&&!CAM&&!T&&!document.hidden&&window.hvScan){d=hvScan();n=d.crops.length+d.fruits.length+d.prods.length+d.moves.length}}catch(e){}
 if(n!==rb._n){rb._n=n;rb.innerHTML="&#129530; Harvest <b>"+n+"</b>"}
 rb.style.bottom=(($("botBar")||{}).offsetHeight||0)+10+"px";rb.style.display=n?"flex":"none"}
setInterval(rdy,1500);
})();