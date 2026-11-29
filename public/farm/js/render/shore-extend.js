// ===== SHORE EXTEND (v4): the main shoreline continued to the top ======
// The sea, foam and sea-side wobble are the same as v3 (not touched).
// The white sand now blends gradually into the dark green jungle floor,
// starting at the jungle edge and fading out before the white foam line.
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

// ---- sea-side wobble (unchanged from v3: keeps the sea exactly as it was) ----
var SHORE_WOB_AMP=1.2;     // max wobble in tiles at the outer edge
var SHORE_WOB_REF=15.6;    // wobble grows with distance from the land (0 at the land edge)
var SHORE_N=40;            // points per edge

// ---- sand-to-jungle blend (new) ----
var SHORE_FADE_IN=-1;      // blend starts just inside the jungle, so no seam shows
var SHORE_FADE_OUT=6.2;    // blend ends on the sand, before the white foam (7.8), so the sea is not touched
var SHORE_FADE_WOB=0.8;    // how irregular the green/sand edge is
var SHORE_GREEN="#1d5224"; // forest-floor colour the sand melts into
var SHORE_STEPS=10;        // number of nested layers (more = smoother)
var SHORE_STEP_A=.16;      // opacity of each layer

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

// smooth, irregular wave along the shore (u = position along the shore, in tiles)
function shoreWob(u){return Math.sin(u*.61)*.55+Math.sin(u*1.7+1.3)*.3+Math.sin(u*4.3+.4)*.15}

// sea-side offset: distance x from the land, moved by the wobble (0 stays on the land edge)
function shoreOff(u,x){return x+SHORE_WOB_AMP*(x/SHORE_WOB_REF)*shoreWob(u)}

// blend-edge offset: a wobble of constant size, so the sand/jungle edge is irregular too
function shoreEdge(u,x){return x+SHORE_FADE_WOB*shoreWob(u)}

// one point on the shore: position u along the back edge, offset x (uses offset function f)
function shorePt(L,left,u,x,f){var o=f(u,x);return left?[u,L.r1+o]:[L.c1+o,u]}

// polygon between offset a (inner) and offset b (outer), along one back edge
function shoreZone(L,far,a,b,left,f){
 var fn=f||shoreOff,uL=left?L.c0:L.r0,uN=Math.max(far,uL-80),us=[far],pts=[],i;
 for(i=0;i<=SHORE_N;i++)us.push(uN+(uL-uN)*i/SHORE_N);
 for(i=0;i<us.length;i++)pts.push(shorePt(L,left,us[i],a,fn));
 for(i=us.length-1;i>=0;i--)pts.push(shorePt(L,left,us[i],b,fn));
 return pts}

// sand-to-jungle blend: the layers all start at the jungle edge.
// Near the jungle edge all layers overlap (mostly green); near the foam only one is left (almost sand).
function shoreFade(L,far){
 var k,W,S=SHORE_FADE_IN,E=SHORE_FADE_OUT;
 X.fillStyle=SHORE_GREEN;
 X.globalAlpha=SHORE_STEP_A;
 for(k=0;k<SHORE_STEPS;k++){
  W=E-(E-S)*k/SHORE_STEPS;
  shoreRect(shoreZone(L,far,S,W,true,shoreEdge));    // left back edge
  shoreRect(shoreZone(L,far,S,W,false,shoreEdge))}   // right back edge
 X.globalAlpha=1}

function shoreExtend(P){
 var L=jgLayout(P),far=-400,SL=LOD>1?SHORE_FAR:SHORE_LY,i,d;
 // same stacking as drawSea: widest strip first, narrower strips on top
 for(i=SL.length-1;i>0;i--){
  d=SL[i][0];
  X.fillStyle=SL[i-1][1];
  shoreRect(shoreZone(L,far,0,d,true));    // left back edge
  shoreRect(shoreZone(L,far,0,d,false))}   // right back edge
 // then blend the sand into the jungle floor (sea is not touched)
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