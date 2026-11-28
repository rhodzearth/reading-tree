// ===== PURE-CODE JUNGLE on the back of the farm (top-left and top-right), deep and dense =====
// Plants are drawn ONCE into small cached images (sprites). Each frame only copies the sprites on screen.
// Called from drawSea() as jungleOverlay(G.P).

// ---- tuning knobs ----
var JG_DEPTH=110;     // how far back (in tiles) the jungle reaches from your land, toward the top of the screen
var JG_STEP=2.4;      // spacing between plant spots (smaller = denser)
var JG_KEEP=0.62;     // share of spots that get a plant (smaller = more open)

var JG=null;          // cached plant list, rebuilt only when the land layout changes
var JSPR={};          // sprite cache: "type:variant" -> {c, w, h, ox, oy}
var JSK=2;            // sprite resolution (2 = sharp on phones)
// sprite size [w, h, anchor x, anchor y] in px, anchor = the base point of the plant
var JSIZE={tree:[160,160,80,140],crown:[120,110,60,80],palm:[160,180,80,160],fern:[84,44,42,24],bush:[64,44,32,30],vine:[30,100,15,75]};

// bounding box of all your land (tile numbers)
function jgLayout(P){
 var L={c0:1e9,c1:-1e9,r0:1e9,r1:-1e9},i;
 for(i=0;i<P.length;i++){L.c0=Math.min(L.c0,P[i].c0);L.c1=Math.max(L.c1,P[i].c1);L.r0=Math.min(L.r0,P[i].r0);L.r1=Math.max(L.r1,P[i].r1)}
 return L}

// is the tile point (c,r) in the back jungle? (left part or right part, never the front sea)
function jgBack(c,r,L){return (c<L.c0&&r<L.r1)||(r<L.r0&&c<L.c1)}

// make the plant list once per land layout: a dense, even spread that reaches far back
function jgBuild(L){
 var rn=mk(77),list=[],c,r,t,c0=L.c0-JG_DEPTH,c1=L.c1+8,r0=L.r0-JG_DEPTH,r1=L.r1+8,
  types=["tree","tree","tree","crown","crown","palm","palm","fern","fern","fern","bush","bush","bush","vine"];
 for(c=c0;c<c1;c+=JG_STEP){
  for(r=r0;r<r1;r+=JG_STEP){
   if(!jgBack(c,r,L))continue;
   if(rn()>JG_KEEP)continue;
   // random spot inside each grid cell, so the jungle looks natural, not like a grid
   var pc=c+rn()*JG_STEP,pr=r+rn()*JG_STEP;
   if(!jgBack(pc,pr,L))continue;
   t=types[Math.floor(rn()*types.length)];
   list.push({t:t,c:pc,r:pr,s:.9+rn()*.6,ph:rn()*6.28,k:Math.floor(rn()*3),a:(rn()-.5)*1.2})}}
 list.sort(function(a,b){return(a.c+a.r)-(b.c+b.r)});   // far plants first, near plants last
 return list}

// one leaf (frond): base -> control point -> tip, with a midrib
function jgFrond(x0,y0,cx,cy,ex,ey,w,col){
 var nx=-(ey-y0),ny=ex-x0,d=Math.sqrt(nx*nx+ny*ny)||1;nx/=d;ny/=d;
 X.fillStyle=col;X.beginPath();X.moveTo(x0,y0);
 X.quadraticCurveTo(cx+nx*w,cy+ny*w,ex,ey);
 X.quadraticCurveTo(cx-nx*w*.6,cy-ny*w*.6,x0,y0);X.closePath();X.fill();
 X.strokeStyle="rgba(8,30,12,.5)";X.lineWidth=.8;X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo(cx,cy,ex,ey);X.stroke()}

// a round leafy crown (small tree)
function jgCrown(x,y,s,k,sh){
 var R=(20+sh*10)*s,i,ang,dx,dy,r,
  dark=["#123a1a","#1a4a22","#21572a"],light=["#3a8a3c","#4ea64a","#66bf58"];
 X.fillStyle="rgba(4,22,8,.5)";X.beginPath();X.ellipse(x+3*s,y+4*s,R*1.1,R*.42,0,0,7);X.fill();
 X.strokeStyle="#3a2a18";X.lineWidth=3*s;X.beginPath();X.moveTo(x,y);X.lineTo(x,y-R*.6);X.stroke();
 for(i=0;i<8;i++){ang=i*.785+k;dx=x+Math.cos(ang)*R*.6;dy=y-R*.8+Math.sin(ang)*R*.35;r=R*(.5+(i%3)*.08);
  X.fillStyle=dark[i%3];X.beginPath();X.arc(dx,dy,r,0,7);X.fill()}
 for(i=0;i<6;i++){ang=i*1.05+k*.7+.4;dx=x+Math.cos(ang)*R*.35;dy=y-R*1.05+Math.sin(ang)*R*.25;
  X.fillStyle=dark[1+(i%2)];X.beginPath();X.arc(dx,dy,R*.42,0,7);X.fill()}
 for(i=0;i<4;i++){ang=-2.4+i*.4+k*.2;dx=x+Math.cos(ang)*R*.4;dy=y-R*1.15+Math.sin(ang)*R*.2;
  X.fillStyle=light[i%3];X.beginPath();X.arc(dx,dy,R*.22,0,7);X.fill()}}

// a tall tree with a big leafy canopy
function jgTall(x,y,s,k){
 var cx=x,cy=y-95*s,i,ang,dx,dy,r,R=38*s,
  dark=["#123a1a","#1a4a22","#21572a"],light=["#3a8a3c","#4ea64a","#66bf58"];
 X.fillStyle="rgba(4,22,8,.45)";X.beginPath();X.ellipse(x+5*s,y+4*s,R*1.2,R*.35,0,0,7);X.fill();
 X.strokeStyle="#4a3420";X.lineWidth=7*s;X.lineCap="round";X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+2*s,y-40*s,cx,cy+10*s);X.stroke();X.lineCap="butt";
 for(i=0;i<16;i++){ang=i*.39+k*.5;dx=cx+Math.cos(ang)*R*.7;dy=cy+Math.sin(ang)*R*.55;r=R*(.42+(i%3)*.06);
  X.fillStyle=dark[i%3];X.beginPath();X.arc(dx,dy,r,0,7);X.fill()}
 for(i=0;i<8;i++){ang=i*.78+k*.3+.3;dx=cx+Math.cos(ang)*R*.35;dy=cy-R*.25+Math.sin(ang)*R*.3;
  X.fillStyle=dark[1+(i%2)];X.beginPath();X.arc(dx,dy,R*.4,0,7);X.fill()}
 for(i=0;i<5;i++){ang=-2.3+i*.35+k*.2;dx=cx+Math.cos(ang)*R*.4;dy=cy-R*.6+Math.sin(ang)*R*.2;
  X.fillStyle=light[i%3];X.beginPath();X.arc(dx,dy,R*.2,0,7);X.fill()}}

// a palm tree with a trunk and fronds
function jgPalm(x,y,s,a,ph){
 var h=110*s,lean=Math.sin(ph)*16*s,tx=x+lean,ty=y-h,mx=x+lean*.25,my=y-h*.55,k,ang,L,ex,ey,cx,cy;
 X.lineCap="round";
 X.strokeStyle="#3e2a16";X.lineWidth=9*s;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(mx,my,tx,ty);X.stroke();
 X.strokeStyle="#8a6a3c";X.lineWidth=5*s;X.beginPath();X.moveTo(x-1.5*s,y);X.quadraticCurveTo(mx-1.5*s,my,tx-1*s,ty);X.stroke();
 X.lineCap="butt";
 for(k=0;k<9;k++){
  ang=-Math.PI*.9+k*Math.PI*.23+a*.5;L=(48+(k%3)*9)*s;
  ex=tx+Math.cos(ang)*L;ey=ty+Math.sin(ang)*L*.45+L*.35;
  cx=tx+Math.cos(ang)*L*.5;cy=ty+Math.sin(ang)*L*.35-6*s;
  jgFrond(tx,ty,cx,cy,ex,ey,7*s,k%2?"#2c8a38":"#3fa34a")}
 X.fillStyle="#5a3d1e";X.beginPath();X.arc(tx-3*s,ty+5*s,3.4*s,0,7);X.fill();
 X.beginPath();X.arc(tx+3.5*s,ty+6*s,3.4*s,0,7);X.fill()}

// a low fern
function jgFern(x,y,s,a){
 var k,ang,L,ex,ey,cx,cy;
 for(k=0;k<7;k++){
  ang=-Math.PI*.5+(k-3)*.42+a*.3;L=26*s;
  ex=x+Math.cos(ang)*L;ey=y+Math.sin(ang)*L*.6+4*s;
  cx=x+Math.cos(ang)*L*.5;cy=y+Math.sin(ang)*L*.5-4*s;
  jgFrond(x,y,cx,cy,ex,ey,3.5*s,k%2?"#2f7d3a":"#3f9448")}}

// a bush
function jgBush(x,y,s,k){
 var i,dx,dy,r;
 for(i=0;i<7;i++){
  dx=x+Math.sin(i*2.1+k)*12*s;dy=y-5*s+Math.cos(i*1.7)*4*s;r=(7+(i*3)%4)*s;
  X.fillStyle=i%2?"#1f5a26":"#2a7a34";X.beginPath();X.arc(dx,dy,r,0,7);X.fill()}}

// a hanging liana (vine)
function jgVine(x,y,s,ph){
 X.strokeStyle="rgba(70,120,46,.75)";X.lineWidth=1.6*s;X.beginPath();
 X.moveTo(x,y-70*s);X.bezierCurveTo(x+10*s*Math.sin(ph),y-30*s,x-10*s,y,x+4*s,y+20*s);X.stroke()}

// draw one plant type into a small cached image, once
function jgSprite(t,k){
 var key=t+":"+k,sz=JSIZE[t],c,x,ks,ox=sz[2],oy=sz[3];
 if(JSPR[key])return JSPR[key];
 c=document.createElement("canvas");c.width=sz[0]*JSK;c.height=sz[1]*JSK;
 x=c.getContext("2d");x.setTransform(JSK,0,0,JSK,0,0);
 ks=X;X=x;                       // the plant functions draw on X, so point X at the sprite for a moment
 try{
  switch(t){
   case "tree":  jgTall(ox,oy,1,k);break;
   case "crown": jgCrown(ox,oy,1,k,.5);break;
   case "palm":  jgPalm(ox,oy,1,k*.3-.3,k*1.1);break;
   case "fern":  jgFern(ox,oy,1,k*.4-.4);break;
   case "bush":  jgBush(ox,oy,1,k);break;
   case "vine":  jgVine(ox,oy,1,k*1.3);break;
  }
 }finally{X=ks}
 JSPR[key]={c:c,w:sz[0],h:sz[1],ox:ox,oy:oy};
 return JSPR[key]}

// copy one cached plant onto the screen
function jgDraw(it){
 var p=Pp(it.c,it.r),s=it.s,sp=jgSprite(it.t,it.k);
 X.drawImage(sp.c,p[0]-sp.ox*s,p[1]-sp.oy*s,sp.w*s,sp.h*s)}

// Paint the back jungle: solid ground with straight edges, then the plants (far to near)
function jungleOverlay(P){
 var L=jgLayout(P),key=L.c0+","+L.c1+","+L.r0+","+L.r1+","+P.length,
  x0=VW.x0-260,x1=VW.x1+260,y0=VW.y0-260,y1=VW.y1+260,i,it,p,lod=LOD>1,far=-400;
 if(!JG||JG.key!==key)JG={key:key,list:jgBuild(L)};
 // the back area as one shape: its edges run straight along the land's back sides
 X.save();
 X.beginPath();
 [[far,far],[L.c1,far],[L.c1,L.r0],[L.c0,L.r0],[L.c0,L.r1],[far,L.r1]].forEach(function(q,j){
  var z=Pp(q[0],q[1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])});
 X.closePath();X.clip();
 X.fillStyle="#163f1c";X.fillRect(x0,y0,x1-x0,y1-y0);
 X.restore();
 // plants (only the ones on screen)
 for(i=0;i<JG.list.length;i++){
  it=JG.list[i];
  p=Pp(it.c,it.r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;
  if(lod&&it.t!=="tree"&&it.t!=="crown"&&it.t!=="palm")continue;   // zoomed far out: big plants only
  jgDraw(it)}}