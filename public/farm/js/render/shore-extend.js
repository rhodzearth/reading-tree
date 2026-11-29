// ===== SHORE EXTEND (v6): the main shoreline continued to the top, straight ======
// The straight white beach and sea bands (unchanged from v5).
// After the sand, it calls jgWallNow() (jungle-sea_1.js) to draw the tree wall.
// Drawn only in jungle mode.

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

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

function shoreExtend(P){
 var L=jgLayout(P),far=-400,SL=LOD>1?SHORE_FAR:SHORE_LY,i,d;
 // same stacking as drawSea: widest strip first, narrower strips on top
 for(i=SL.length-1;i>0;i--){
  d=SL[i][0];
  X.fillStyle=SL[i-1][1];
  // left: along the back-left jungle edge, from the land out to the top of the screen
  shoreRect([[far,L.r1],[L.c0,L.r1],[L.c0,L.r1+d],[far,L.r1+d]]);
  // right: along the back-right jungle edge, from the land out to the top of the screen
  shoreRect([[L.c1,far],[L.c1+d,far],[L.c1+d,L.r0],[L.c1,L.r0]])}}

// wrap drawSea so the extension and the tree wall are drawn on top of it, only in jungle mode
(function(){
 var base=drawSea;
 drawSea=function(){
  base.apply(this,arguments);
  var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle");
  if(jf&&G.P&&G.P.length){
   shoreExtend(G.P);
   jgWallNow()}}})();