// ===== SHORE EXTEND (v3): the main shoreline continued to the top ======
// Draws the same colour bands as before, but the sea-side edge wobbles like a real coast,
// then fades softly into the jungle floor. Plants near the shore are drawn after this by jgFringe() (jungle-sea.js).
// Drawn after drawSea() (which draws the jungle), only in jungle mode.

// zoomed in (LOD 1): all layers, as drawSea() uses them
var SHORE_LY=[
 [0,"#efdba8"],[.64,"#efdba8"],[3.4,"#ead298"],[6,"#dfc58c"],
 [7.8,"#ffffff"],[8.04,"#b4f6ee"],[9.2,"#86eede"],[10.6,"#5cdcd4"],
 [12,"#44c8d4"],[13.4,"#33acd2"],[14.6,"#2b92c8"],[15.6,"#2a7db4"]
];

// zoomed out (LOD above 1): fewer layers
var SHORE_FAR=[
 [0,"#efdba8"],[3.4,"#ead298"],[7.8,"#ffffff"],[9.2,"#86eede"],[12,"#44c8d4"],[15.6,"#2a7db4"]
];

// ---- wobble: the sea-side edge is irregular, not a straight line ----
var SHORE_WOB_AMP=1.2;     // max wobble in tiles at the outer edge
var SHORE_WOB_REF=15.6;    // wobble grows with distance from the land (0 at the land edge)
var SHORE_N=40;            // points per edge (more = smoother wobble, a little more work)

// ---- soft fade into the jungle floor ----
var SHORE_FADE_START=5;    // green starts to creep over the sand here (tiles from land)
var SHORE_FADE_END=18;     // fully green here. Keep equal to JG_REACH in jungle-sea.js
var SHORE_GREEN="#1d5224"; // forest-floor colour the shore melts into
var SHORE_STEPS=10;        // number of nested fade layers (more = smoother)
var SHORE_STEP_A=.12;      // opacity of each fade layer

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

// smooth, irregular wave along the shore (u = position along the shore, in tiles)
function shoreWob(u){return Math.sin(u*.61)*.55+Math.sin(u*1.7+1.3)*.3+Math.sin(u*4.3+.4)*.15}

// distance x from the land, moved by the wobble (x = 0 stays exactly on the land edge)
function shoreOff(u,x){return x+SHORE_WOB_AMP*(x/SHORE_WOB_REF)*shoreWob(u)}

// one point on the shore: position u along the back edge, offset x from the land
function shorePt(L,left,u,x){return left?[u,L.r1+shoreOff(u,x)]:[L.c1+shoreOff(u,x),u]}

// polygon between offset a (land side) and offset b (sea side), along one back edge.
// Same shape as the old straight bands when there is no wobble.
function shoreZone(L,far,a,b,left){
 var uL=left?L.c0:L.r0,uN=Math.max(far,uL-80),us=[far],pts=[],i;
 for(i=0;i<=SHORE_N;i++)us.push(uN+(uL-uN)*i/SHORE_N);
 for(i=0;i<us.length;i++)pts.push(shorePt(L,left,us[i],a));
 for(i=us.length-1;i>=0;i--)pts.push(shorePt(L,left,us[i],b));
 return pts}

// soft fade: each layer starts a bit further out and runs to the fade end.
// Near the fade end many layers overlap (mostly green), near the start few (mostly sand).
function shoreFade(L,far){
 var k,s,E=SHORE_FADE_END;
 X.fillStyle=SHORE_GREEN;
 X.globalAlpha=SHORE_STEP_A;
 for(k=0;k<SHORE_STEPS;k++){
  s=SHORE_FADE_START+(E-SHORE_FADE_START)*k/SHORE_STEPS;
  shoreRect(shoreZone(L,far,s,E,true));
  shoreRect(shoreZone(L,far,s,E,false))}
 X.globalAlpha=1}

function shoreExtend(P){
 var L=jgLayout(P),far=-400,SL=LOD>1?SHORE_FAR:SHORE_LY,i,d;
 // same stacking as drawSea: widest strip first, narrower strips on top
 for(i=SL.length-1;i>0;i--){
  d=SL[i][0];
  X.fillStyle=SL[i-1][1];
  shoreRect(shoreZone(L,far,0,d,true));    // left back edge
  shoreRect(shoreZone(L,far,0,d,false))}   // right back edge
 // then melt the outer part into the jungle
 shoreFade(L,far)}

// wrap drawSea so the extension is drawn on top of it, only in jungle mode
(function(){
 var base=drawSea;
 drawSea=function(){
  base.apply(this,arguments);
  var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle");
  if(jf&&G.P&&G.P.length){
   shoreExtend(G.P);
   if(typeof jgFringe==="function")jgFringe()}}})();