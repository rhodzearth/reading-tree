// ===== SHORE EXTEND: the full main shoreline, continued straight to the top (top-left and top-right) =====
// Uses the SAME colour layers and widths as drawSea() (decorations-art.js), including the zoomed-out layers.
// Drawn after the normal sea, only when the scenery is "jungle".

// zoomed in (LOD 1): all layers, as drawSea() uses them
var SHORE_LY=[
 [0,"#efdba8"],[.64,"#efdba8"],[3.4,"#ead298"],[6,"#dfc58c"],
 [7.8,"#ffffff"],[8.04,"#b4f6ee"],[9.2,"#86eede"],[10.6,"#5cdcd4"],
 [12,"#44c8d4"],[13.4,"#33acd2"],[14.6,"#2b92c8"],[15.6,"#2a7db4"]
];

// zoomed out (LOD above 1): fewer layers, the same set drawSea() uses when zoomed out
var SHORE_FAR=[
 [0,"#efdba8"],[3.4,"#ead298"],[7.8,"#ffffff"],[9.2,"#86eede"],[12,"#44c8d4"],[15.6,"#2a7db4"]
];

// fill a closed polygon given in tile numbers
function shoreRect(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath();X.fill()}

// the sand and foam strips follow the same ragged edge as the jungle, so the layers stay parallel
function shoreExtend(P){
 var L=jgLayout(P),far=-400,SL=LOD>1?SHORE_FAR:SHORE_LY,i,d,c,r,pl,pr;
 // same stacking as drawSea: widest strip first, narrower strips on top
 for(i=SL.length-1;i>0;i--){
  d=SL[i][0];
  X.fillStyle=SL[i-1][1];
  // left: along the ragged back-left jungle edge, out to the top of the screen
  pl=[];
  for(c=far;c<=L.c0;c+=1.5)pl.push([c,L.r1+jgWob(c,0)+d]);
  for(c=L.c0;c>=far;c-=1.5)pl.push([c,L.r1+jgWob(c,0)]);
  shoreRect(pl);
  // right: along the ragged back-right jungle edge, out to the top of the screen
  pr=[];
  for(r=far;r<=L.r0;r+=1.5)pr.push([L.c1+jgWob(r,1.7)+d,r]);
  for(r=L.r0;r>=far;r-=1.5)pr.push([L.c1+jgWob(r,1.7),r]);
  shoreRect(pr)}}

// wrap drawSea so the extension is drawn on top of it, only in jungle mode
(function(){
 var base=drawSea;
 drawSea=function(){
  base.apply(this,arguments);
  var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle");
  if(jf&&G.P&&G.P.length)shoreExtend(G.P)}})();