// ===== SHORE EXTEND (v2): the main shoreline continued to the top, fading softly into the jungle =====
// Same colour bands as before, then a soft green fade from the sand into the forest floor.
// Drawn after drawSea() (which draws the jungle), only in jungle mode.
// Plants near the shore are drawn after this by jgFringe() (jungle-sea.js), so they stand on top of the fade.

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

// ---- the soft fade (tiles from your land edge) ----
var SHORE_FADE_START=5;     // the green starts to creep in here (over the sand)
var SHORE_FADE_END=18;      // fully green here (the jungle floor colour)
var SHORE_GREEN="#1d5224";  // forest-floor colour the shore melts into
var SHORE_STEPS=10;         // number of nested layers (more = smoother)
var SHORE_STEP_A=.12;       // opacity of each layer

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

// soft fade: each layer starts a bit further out and runs to the fade end.
// Points near the fade end get many layers (mostly green), points near the start get few (mostly sand).
function shoreFade(L,far){
 var k,s,i=SHORE_STEPS,E=SHORE_FADE_END;
 X.fillStyle=SHORE_GREEN;
 X.globalAlpha=SHORE_STEP_A;
 for(k=0;k<i;k++){
  s=SHORE_FADE_START+(E-SHORE_FADE_START)*k/i;
  // left: along the back-left edge
  shoreRect([[far,L.r1+s],[L.c0,L.r1+s],[L.c0,L.r1+E],[far,L.r1+E]]);
  // right: along the back-right edge
  shoreRect([[L.c1+s,far],[L.c1+E,far],[L.c1+E,L.r0],[L.c1+s,L.r0]])}
 X.globalAlpha=1}

function shoreExtend(P){
 var L=jgLayout(P),far=-400,SL=LOD>1?SHORE_FAR:SHORE_LY,i,d;
 // same stacking as drawSea: widest strip first, narrower strips on top
 for(i=SL.length-1;i>0;i--){
  d=SL[i][0];
  X.fillStyle=SL[i-1][1];
  shoreRect([[far,L.r1],[L.c0,L.r1],[L.c0,L.r1+d],[far,L.r1+d]]);
  shoreRect([[L.c1,far],[L.c1+d,far],[L.c1+d,L.r0],[L.c1,L.r0]])}
 // then melt the outer part into the jungle
 shoreFade(L,far)}

// wrap drawSea so the extension is drawn on top of it, only in jungle mode
(function(){
 var base=drawSea;
 drawSea=function(){
  base.apply(this,arguments);
  var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle");
  if(jf&&G.P&&G.P.length){shoreExtend(G.P);jgFringe()}}})();