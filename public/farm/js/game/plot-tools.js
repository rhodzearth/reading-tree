/* ===== MAP =====
FILE: farm/js/game/plot-tools.js
WHAT: Plot tools, the modern way. Tap an EMPTY plot -> the seed dialog (Crops / Flowers) opens and NOTHING is planted yet. Pick a seed -> a tray shows at the bottom and the seed icon follows your finger/mouse: tap or SWIPE over empty plots to plant them, or press "Plant all". Tap a RIPE plot / tree / farm animal -> the sickle tray shows and NOTHING is harvested yet: tap or SWIPE over ripe things to harvest them, or press "Harvest all". The tool stays on until you tap somewhere it can't work (grass, sea, a building, any other button) or press X. The old bottom-bar buttons (seed chip, gear, plant all, harvest all) are only HIDDEN here (other code still reads them), and "Plant all" / "Harvest all" simply press them, so your progress bar, animations, barn and saving logic are not changed.
DEFINES: plotDrag, plotToolStop, the tap handler (a capture-phase click listener on document: it runs BEFORE the field's own click code and swallows the taps it handles), and the floating "Harvest N" button (#plReady, shows only when something is ready: crops, fruit, animal products, grown baby animals)
USES: market/market-core.js (tapTree), game/decorate-mode.js (pickDeco, ptr), addons/harvest-dialog.js (hvScan = the list of everything ready), core/01-globals.js ($, S, sel, V, EDIT, CAM), core/02-helpers-api.js (toast, cr), game/game-screen.js (isRipe, fmtDur), game/save-queue.js (tapPlot, plAll button), addons/harvest-dialog.js (hAll button), market/realistic-icons.js (iconOf), game/gear-menu.js (chip), render/trees-art.js (hit)
USED BY: render/minimap.js (addPan pointermove calls plotDrag). The old plotTap/plotTree lines in render/trees-art.js are no longer needed (harmless, they do nothing now).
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
"#plGhost{position:fixed;left:0;top:0;z-index:13;display:none;width:48px;height:48px;border-radius:50%;align-items:center;justify-content:center;font-size:26px;background:rgba(24,32,26,.78);border:2px solid rgba(255,255,255,.75);box-shadow:0 4px 14px rgba(0,0,0,.45);pointer-events:none;will-change:transform}"+
"#plGhost img{width:32px!important;height:32px!important;margin:0!important;display:block}"+
"body.edit-top #plGhost,body.cam #plGhost{display:none!important}"+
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
function seedOpen(){var c=cr(sel);dlgEl();DT=(c&&c.fl)?"f":"c";seedFill();dlg.style.display="flex"}
function seedClose(){if(dlg)dlg.style.display="none"}
function pick(c){sel=c.id;try{chip()}catch(e){}seedClose();T={t:"p"};trayDraw()} // nothing is planted yet: you choose how next (tap, swipe, or Plant all)

// ---------- bottom tray ----------
function trayEl(){if(tray)return tray;tray=document.createElement("div");tray.id="plTray";document.body.appendChild(tray);return tray}
function trayDraw(){var t=trayEl(),c;rdy();gdraw();
 if(!T){t.style.display="none";return}
 if(T.t==="p"){c=cr(sel);
  t.innerHTML="<div class='ti' id='ptI' title='Change seed'>"+(c?iconOf(c):"&#127793;")+"</div><div class='tt'><b>"+(c?c.name:"Seed")+"</b>Tap or swipe over empty plots</div><button class='btn' id='ptAll'>Plant all</button><button class='btn alt' id='ptX'>&#10005;</button>";
  $("ptI").onclick=function(){seedOpen()};
  $("ptAll").onclick=function(){stop();$("plAll").click()}}
 else{
  t.innerHTML="<div class='ti'>"+SICKLE+"</div><div class='tt'><b>Harvest</b>Tap or swipe over ripe things</div><button class='btn' id='ptAll'>Harvest all</button><button class='btn alt' id='ptX'>&#10005;</button>";
  $("ptAll").onclick=function(){stop();$("hAll").click()}}
 $("ptX").onclick=stop;t.style.bottom=(($("botBar")||{}).offsetHeight||0)+10+"px";t.style.display="flex"}
function stop(){T=null;lastI=-1;if(tray)tray.style.display="none";gdraw();rdy()}
window.plotToolStop=stop;

// ---------- a TAP on the farm (runs BEFORE the field's own click code) ----------
function what(t,i){var p,f; // what is under the tap?
 if(t){f=FTD[t.k];if(!f||t.s)return"";return nowT()-t.t>=f.ms?"ripeTree":"grow"}
 if(i<0)return"";p=S.plots[i];if(!p)return S.pp[i]?"empty":"";return isRipe(p)?"ripePlot":"grow"}
function eat(e){e.stopPropagation();e.preventDefault()}
function ontap(e){var cv=$("field"),t,i,k;
 if(e.target!==cv){ // a tap on any other button / panel: the tool goes away (but not on its own tray or seed dialog)
  if(T&&!(e.target.closest&&e.target.closest("#plTray,#seedDlg")))stop();return}
 if(!S||V||EDIT||CAM||cv._drag)return;
 try{t=pickDeco(cv,ptr(cv,e));i=t?-1:hit(cv,e);k=what(t,i)}catch(x){return}
 if(T){
  if(T.t==="p"&&k==="empty"){tapPlot(i);eat(e);return}   // planting tool: plant this plot
  if(T.t==="h"&&k==="ripePlot"){tapPlot(i);eat(e);return} // sickle: harvest this plot
  if(T.t==="h"&&k==="ripeTree"){tapTree(t);eat(e);return} // sickle: harvest this tree / animal
  if(k!=="empty"&&k!=="ripePlot"&&k!=="ripeTree"){stop();return} // the tool can't work here: it goes away, the normal tap code runs
  stop()} // empty/ripe but for the OTHER tool: switch to the right options below
 if(k==="empty"){seedOpen();eat(e)}                       // options first, nothing is planted yet
 else if(k==="ripePlot"||k==="ripeTree"){T={t:"h"};trayDraw();eat(e)} // options first, nothing is harvested yet
}
document.addEventListener("click",ontap,true);

// ---------- the icon that follows your finger / mouse ----------
var gh=null,downs={};
function ghEl(){if(gh)return gh;gh=document.createElement("div");gh.id="plGhost";document.body.appendChild(gh);return gh}
function gshow(on){ghEl().style.display=on&&T?"flex":"none"}
function gdraw(){var c;ghEl();if(!T){gh.style.display="none";return}
 if(T.t==="p"){c=cr(sel);gh.innerHTML=c?iconOf(c):"&#127793;"}else gh.innerHTML=SICKLE}
function gmove(e){var mouse=e.pointerType==="mouse";
 if(!T||EDIT||CAM||V){gshow(0);return}
 if(mouse){if(!(e.target&&e.target.id==="field")){gshow(0);return}}
 else if(!T.d||Object.keys(downs).length!==1){gshow(0);return} // touch: only while ONE finger is dragging
 ghEl().style.transform="translate3d("+(mouse?e.clientX+12:e.clientX-24)+"px,"+(mouse?e.clientY+12:e.clientY-72)+"px,0)";
 gshow(1)}
document.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse"&&e.target&&e.target.id==="field")downs[e.pointerId]=1},true);
document.addEventListener("pointermove",gmove,true);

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
function up(e){if(T){T.d=0;T.nc=0}lastI=-1;lastT="";if(e){delete downs[e.pointerId];if(e.pointerType!=="mouse")gshow(0)}}
document.addEventListener("pointerup",up,true);document.addEventListener("pointercancel",up,true);

// ---------- floating "Harvest N" button: only visible when something is ready ----------
var rb=null;
function rdy(){var n=0,d;
 if(!rb){rb=document.createElement("button");rb.id="plReady";document.body.appendChild(rb);rb.onclick=function(){$("hAll").click()}}
 try{if(S&&!V&&!EDIT&&!CAM&&!T&&!document.hidden&&window.hvScan){d=hvScan();n=d.crops.length+d.fruits.length+d.prods.length+d.moves.length}}catch(e){}
 if(n!==rb._n){rb._n=n;rb.innerHTML="&#129530; Harvest <b>"+n+"</b>"}
 rb.style.bottom=(($("botBar")||{}).offsetHeight||0)+10+"px";rb.style.display=n?"flex":"none"}
setInterval(rdy,1500);
})();