// ===================== SCENERY: the back two sides of the sea (ocean or jungle) =====================
// Ocean is free. Jungle is bought once (1000 white fruits), then you can switch any time.
// Locked until all lands are max expanded. You always preview first.
// Prices must match data/scenery.ts on the server.
var SCENERY=[
 {id:"ocean",name:"Ocean",wf:0,desc:"The default sea."},
 {id:"jungle",name:"Jungle",wf:1000,desc:"Jungle along the top-left and top-right sea."}
];
var SCPREV=null; // the scenery being previewed (not bought yet); null = no preview

function sceneryOwned(id){return (S.sco||["ocean"]).indexOf(id)>=0}

// unlocked when the main land AND all 3 extension lands are bought and max (the server decides: S.landBuy.all)
function sceneryUnlocked(){return S.exp===null&&landsAllMax()}

// the bar with Cancel / Buy shown during a preview
function sceneryBar(){var b=$("scPrev");
 if(!b){
  b=document.createElement("div");b.id="scPrev";
  b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);z-index:60;display:none;align-items:center;gap:8px;background:rgba(255,255,255,.94);padding:8px 12px;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,.25);font-size:14px;white-space:nowrap";
  b.innerHTML="<span id='scPrevTxt'></span><button class='btn alt' id='scPrevNo'>&#10006; Cancel</button><button class='btn ok' id='scPrevYes'>&#10004; Buy</button>";
  document.body.appendChild(b);
  $("scPrevNo").onclick=scenePreviewCancel;
  $("scPrevYes").onclick=scenePreviewBuy}
 b.style.bottom=($("botBar").offsetHeight+14)+"px";
 return b}

function scenePreviewStart(s){
 SCPREV=s.id;
 $("mkt").style.display="none";
 var b=sceneryBar();
 $("scPrevTxt").textContent="Preview: "+s.name+" \u00B7 "+s.wf+" \u26AA";
 b.style.display="flex";
 drawAll()}

function scenePreviewCancel(){
 SCPREV=null;
 $("scPrev").style.display="none";
 drawAll();
 $("mkt").style.display="flex";
 renderMkt()}

function scenePreviewBuy(){
 var s=SCENERY.filter(function(x){return x.id===SCPREV})[0];
 if(!s)return;
 if(!sceneryUnlocked()){toast("Scenery unlocks when you own all 4 lands and each one is 60 x 60.");return}
 if((S.wf||0)<s.wf){toast(s.name+" costs "+s.wf+" white fruits. You have "+(S.wf||0)+".");return}
 SCPREV=null;
 $("scPrev").style.display="none";
 landCall("farmScenery",s.id,"Buying scenery...",function(){toast("Bought "+s.name+" scenery")})}

// owned scenery (or the free ocean) is applied at once; a new one is previewed first
function useScenery(s){
 if(sceneryOwned(s.id)||s.wf===0){
  landCall("farmScenery",s.id,"Changing scenery...",function(){toast("Scenery: "+s.name)});
  return}
 if(!sceneryUnlocked()){toast("Scenery unlocks when you own all 4 lands and each one is 60 x 60.");return}
 scenePreviewStart(s)}

// ===== market thumbnails: a small realistic preview picture of each scenery =====
var SCTH={};
function sceneRound_(cx,x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function sceneSea_(cx,W,H){
 var gr=cx.createLinearGradient(0,0,0,H),k,x,y;
 gr.addColorStop(0,"#155b86");gr.addColorStop(.45,"#2a86b8");gr.addColorStop(1,"#6cc6e0");
 cx.fillStyle=gr;cx.fillRect(0,0,W,H);
 cx.lineCap="round";
 for(k=0;k<8;k++){y=6+k*10;cx.strokeStyle="rgba(255,255,255,"+(.14+.05*Math.sin(k*1.3)).toFixed(3)+")";cx.lineWidth=1.1;cx.beginPath();
  for(x=-4;x<=W+4;x+=7){var yy=y+2*Math.sin(x*.24+k*1.4);x<=-4?cx.moveTo(x,yy):cx.lineTo(x,yy)}cx.stroke()}
 cx.lineCap="butt";
 for(k=0;k<16;k++){x=(k*37+7)%W;y=(k*53+9)%H;cx.fillStyle="rgba(255,255,255,"+(.3+.45*Math.abs(Math.sin(k*1.7))).toFixed(3)+")";cx.fillRect(x,y,2.2,1.6)}}
function scenePlant_(cx,t,k,x,y,s){var sp=jgSprite(t,k);cx.save();cx.translate(x,y);cx.fillStyle="rgba(10,25,5,.28)";cx.beginPath();cx.ellipse(0,0,sp.ox*s*.7,sp.ox*s*.28,0,0,7);cx.fill();cx.drawImage(sp.c,-sp.ox*s,-sp.oy*s,sp.w*s,sp.h*s);cx.restore()}
function sceneJungle_(cx,W,H){
 sceneSea_(cx,W,H);
 var band=H*.44,i,x,y;
 var gr=cx.createLinearGradient(0,0,0,band);gr.addColorStop(0,"#0c2a13");gr.addColorStop(1,"#1d5224");
 cx.fillStyle=gr;cx.fillRect(0,0,W,band);
 for(i=0;i<11;i++){x=(i*29%W);y=band*.62+(i%2)*5;cx.fillStyle=i%2?"#17461e":"#1f4a20";cx.beginPath();cx.arc(x,y,8+(i%3)*2.4,0,7);cx.fill()}
 for(i=0;i<10;i++){x=(i*41%W)+6;y=band*.96;cx.fillStyle="#2c6e2e";cx.beginPath();cx.arc(x,y,7+(i%3)*3,0,7);cx.fill()}
 cx.fillStyle="rgba(255,255,255,.35)";cx.fillRect(0,band-1.4,W,1.4);
 var P=[[W*.13,"palmY",.30],[W*.32,"sapling",.42],[W*.5,"broad",.26],[W*.68,"tall",.24],[W*.87,"palmY",.28],[W*.42,"bushBig",.5],[W*.78,"fern",.5],[W*.22,"fern",.48]];
 for(i=0;i<P.length;i++)scenePlant_(cx,P[i][1],i%3,P[i][0],band+2,P[i][2])}
function sceneryThumb(id,dpr){var key=id+"@"+dpr,c=SCTH[key],cx,W=84,H=84;if(c)return c;
 c=document.createElement("canvas");c.width=c.height=Math.round(W*dpr);c.style.cssText="width:84px;height:84px";
 cx=c.getContext("2d");cx.setTransform(dpr,0,0,dpr,0,0);
 var oX=X;X=cx;
 try{cx.save();sceneRound_(cx,0,0,W,H,10);cx.clip();
  if(id==="jungle")sceneJungle_(cx,W,H);else sceneSea_(cx,W,H);
  cx.fillStyle="rgba(255,255,255,.10)";cx.fillRect(0,0,W,H*.5);cx.restore();
 }finally{X=oX}
 return SCTH[key]=c}

function renderScenery(){var box=$("mList"),frag=document.createDocumentFragment(),locked=!sceneryUnlocked(),dpr=Math.min(2,window.devicePixelRatio||1);
 $("mtSc").className="btn";
 if(locked){
  var n=document.createElement("div");n.className="small";
  n.style.cssText="padding:8px 4px;color:#7a5a2a";
  n.innerHTML="&#128274; Scenery unlocks when you own all 4 lands and each one is 60 x 60 (main land and every extension land).";
  frag.appendChild(n)}
 SCENERY.forEach(function(s){
  var own=sceneryOwned(s.id),on=(S.sc||"ocean")===s.id,
   d=document.createElement("div"),v=document.createElement("div"),t=document.createElement("b"),sm=document.createElement("div"),b=document.createElement("button");
  d.className="mc";v.className="mcv";v.appendChild(sceneryThumb(s.id,dpr));
  t.textContent=s.name;sm.className="small";
  sm.innerHTML=s.desc+"<br>"+(own?"Owned":s.wf+" white fruits");
  b.className="btn"+(on?" alt":"");
  var lockedHere=locked&&!own&&s.wf>0;
  b.textContent=on?"In use":own?"Use":lockedHere?"Locked":"Preview & buy";
  b.disabled=on||lockedHere;
  b.onclick=function(){useScenery(s)};
  d.appendChild(v);d.appendChild(t);d.appendChild(sm);d.appendChild(b);frag.appendChild(d)});
 box.appendChild(frag)}

$("mtSc").onclick=function(){MK="scenery";renderMkt()};