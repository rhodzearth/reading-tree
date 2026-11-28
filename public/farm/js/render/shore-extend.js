// ===== SHORE EXTEND: straight white beach along the back jungle edges (top-left and top-right) =====
// Wraps drawSea() from decorations-art.js. Runs AFTER the normal sea, so the straight beach
// covers the rounded corner. Only drawn when the scenery is "jungle".

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

// bands from outside to inside: [width in tiles, colour]
var SHORE_BANDS=[[3.0,"#3fc4d4"],[2.2,"#7fe8e6"],[1.9,"#ffffff"],[1.2,"#ecd6a0"]];

function shoreExtend(P){
 var L=jgLayout(P),far=-400,i,o;
 for(i=0;i<SHORE_BANDS.length;i++){
  o=SHORE_BANDS[i][0];
  X.fillStyle=SHORE_BANDS[i][1];
  // left: along the back-left jungle edge (row L.r1), from the land corner out to the top of the screen
  shoreRect([[far,L.r1],[L.c0,L.r1],[L.c0,L.r1+o],[far,L.r1+o]]);
  // right: along the back-right jungle edge (column L.c1), from the land corner up to the top of the screen
  shoreRect([[L.c1,far],[L.c1+o,far],[L.c1+o,L.r0],[L.c1,L.r0]])}}

// wrap drawSea so the extension is drawn on top of it, only in jungle mode
(function(){
 var base=drawSea;
 drawSea=function(){
  base.apply(this,arguments);
  var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle");
  if(jf&&G.P&&G.P.length)shoreExtend(G.P)}})();