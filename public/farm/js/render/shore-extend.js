// ===== SHORE EXTEND: the full main shoreline, continued straight to the top (top-left and top-right) =====
// Uses the SAME colour layers and widths as the main shoreline in drawSea() (decorations-art.js).
// Drawn after the normal sea, only when the scenery is "jungle".

// same layers as drawSea's LY table: [distance from land in tiles, colour]
// Sand, white foam, then the sky-blue wave bands that fade into the dark ocean.
var SHORE_LY=[
 [0,"#efdba8"],[.64,"#efdba8"],[3.4,"#ead298"],[6,"#dfc58c"],
 [7.8,"#ffffff"],[8.04,"#b4f6ee"],[9.2,"#86eede"],[10.6,"#5cdcd4"],
 [12,"#44c8d4"],[13.4,"#33acd2"],[14.6,"#2b92c8"],[15.6,"#2a7db4"]
];

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

function shoreExtend(P){
 var L=jgLayout(P),far=-400,i,d;
 // same stacking as drawSea: widest strip first, narrower strips on top
 for(i=SHORE_LY.length-1;i>0;i--){
  d=SHORE_LY[i][0];
  X.fillStyle=SHORE_LY[i-1][1];
  // left: along the back-left jungle edge, from the land out to the top of the screen
  shoreRect([[far,L.r1],[L.c0,L.r1],[L.c0,L.r1+d],[far,L.r1+d]]);
  // right: along the back-right jungle edge, from the land out to the top of the screen
  shoreRect([[L.c1,far],[L.c1+d,far],[L.c1+d,L.r0],[L.c1,L.r0]])}}

// wrap drawSea so the extension is drawn on top of it, only in jungle mode
(function(){
 var base=drawSea;
 drawSea=function(){
  base.apply(this,arguments);
  var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle");
  if(jf&&G.P&&G.P.length)shoreExtend(G.P)}})();