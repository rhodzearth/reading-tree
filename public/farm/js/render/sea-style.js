// ===== SEA STYLE (like the reference image) =====
// Deep ocean, translucent teal bands, white lace foam, and a sand beach with a faint grid.
// This file loads AFTER decorations-art.js, so its drawSea() is the one that runs.
// To go back to the old sea, delete this file and its line in farm.html.

// outline of one land, pushed out by o tiles (uses isleRaw from decorations-art.js)
function seaCoast(q,o){return isleRaw(q,o)}

// draw a closed polygon given in tile numbers
function seaPoly(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath()}

function drawSea(){
 var jf=(X.canvas.id!=="vCanvas"&&SCPREV)?SCPREV==="jungle":((X.canvas.id==="vCanvas"?(V&&V.sc):(S&&S.sc))==="jungle"),
  pd=220,x0=VW.x0-pd,y0=VW.y0-pd,w=VW.x1-VW.x0+2*pd,h=VW.y1-VW.y0+2*pd,
  bands=[[6.2,"#2a9fc6"],[4.6,"#4fc4d8"],[3.2,"#8fe0e6"],[2.2,"#c9f5f2"]],
  P=G.P,i,k,c,r,a,b,ar,z;

 // 1. deep ocean
 X.fillStyle="#1573b8";X.fillRect(x0,y0,w,h);

 // 2. translucent teal bands, outermost first
 for(i=0;i<bands.length;i++){
  X.fillStyle=bands[i][1];
  for(k=0;k<P.length;k++){seaPoly(seaCoast(P[k],bands[i][0]));X.fill()}}

 // 3. white foam band, then sand beach
 X.fillStyle="#ffffff";
 for(k=0;k<P.length;k++){seaPoly(seaCoast(P[k],1.9));X.fill()}
 X.fillStyle="#ecd6a0";
 for(k=0;k<P.length;k++){seaPoly(seaCoast(P[k],1.2));X.fill()}

 // 4. faint tile grid over the sea and beach (skipped when zoomed far out)
 if(LOD<=1){
  X.strokeStyle="rgba(60,40,10,.08)";X.lineWidth=1;X.beginPath();
  for(c=Math.floor(VW.x0);c<=VW.x1;c++){a=Pp(c,VW.y0);b=Pp(c,VW.y1);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1])}
  for(r=Math.floor(VW.y0);r<=VW.y1;r++){a=Pp(VW.x0,r);b=Pp(VW.x1,r);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1])}
  X.stroke()}

 // 5. lace foam: small white bubbles along the foam line
 if(LOD<=1){
  X.fillStyle="rgba(255,255,255,.92)";
  for(k=0;k<P.length;k++){
   ar=seaCoast(P[k],2.0);
   for(i=0;i<ar.length;i+=2){z=Pp(ar[i][0],ar[i][1]);
    X.beginPath();X.arc(z[0]+Math.sin(i*1.7)*3,z[1]+Math.cos(i*2.3)*3,2.6,0,7);X.fill()}}}

 // 6. cut the land out of the sea, so the land tiles show on top
 X.save();X.globalCompositeOperation="destination-out";
 for(k=0;k<P.length;k++){seaPoly(seaCoast(P[k],0));X.fill()}
 X.restore();

 // 7. the back jungle (top-left and top-right), only when the scenery is jungle
 if(jf)jungleOverlay(P)}