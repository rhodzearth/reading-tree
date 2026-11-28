// ===== PURE-CODE 3D JUNGLE on the back of the farm (top-left and top-right) =====
// Shaded trees, bushes and plants: light from the top-left, shadow on the bottom-right, ground shadows.
// Each plant type is drawn ONCE into a small cached image. Each frame only copies the ones on screen.
// Called from drawSea() as jungleOverlay(G.P).

// ---- tuning knobs ----
var JG_DEPTH=110;     // how far back (in tiles) the jungle reaches from your land, toward the top of the screen
var JG_STEP=2.4;      // spacing between plant spots (smaller = denser)
var JG_KEEP=0.62;     // share of spots that get a plant (smaller = more open)

var JG=null;          // cached plant list, rebuilt only when the land layout changes
var JSPR={};          // sprite cache: "type:variant" -> {c, w, h, ox, oy}
var JSK=2;            // sprite resolution (2 = sharp on phones)

// sprite size [w, h, anchor x, anchor y] in px. The anchor is the base point of the plant (where it stands).
var JSIZE={
 oak:[190,200,95,185],        // old thick tree, big round canopy
 broad:[170,180,85,170],      // thick tree, wide canopy
 tall:[110,230,55,215],       // tall thin tree
 sapling:[80,110,40,100],     // young small tree
 palm:[180,200,90,190],       // tall palm
 palmY:[110,130,55,120],      // young palm
 bushBig:[90,60,45,52],
 bushSmall:[56,40,28,34],
 fern:[90,50,45,30],
 orchid:[50,30,25,26],
 vine:[30,110,15,100]
};

// shading palettes: [shadow, middle, light]
var JGP=[
 ["#0b2410","#17461e","#2c6e2e"],
 ["#0e2c14","#1d5224","#3a8236"],
 ["#102a16","#1f4a20","#4b8f3a"]
];
var JGY=["#3f8a2e","#5fae3e","#9ad65e"];   // young, bright leaves
var JGF=["#e066c8","#9b59d0","#ff8fd0","#ffd23a"]; // flower colours

// bounding box of all your land (tile numbers)
function jgLayout(P){
 var L={c0:1e9,c1:-1e9,r0:1e9,r1:-1e9},i;
 for(i=0;i<P.length;i++){L.c0=Math.min(L.c0,P[i].c0);L.c1=Math.max(L.c1,P[i].c1);L.r0=Math.min(L.r0,P[i].r0);L.r1=Math.max(L.r1,P[i].r1)}
 return L}

// is the tile point (c,r) in the back jungle? (left part or right part, never the front sea)
function jgBack(c,r,L){return (c<L.c0&&r<L.r1)||(r<L.r0&&c<L.c1)}

// plant mix: old and thick trees are less common, young and small plants are common
var JG_TYPES=["oak","oak","broad","broad","broad","tall","tall","tall","sapling","sapling","sapling","sapling",
 "palm","palm","palmY","palmY","bushBig","bushBig","bushBig","bushBig","bushSmall","bushSmall","bushSmall",
 "fern","fern","fern","fern","orchid","vine"];
var JG_BIG=["oak","broad","tall","palm"];   // the only plants drawn when zoomed far out

// make the plant list once per land layout: a dense, even spread that reaches far back
function jgBuild(L){
 var rn=mk(77),list=[],c,r,t,c0=L.c0-JG_DEPTH,c1=L.c1+8,r0=L.r0-JG_DEPTH,r1=L.r1+8,pc,pr;
 for(c=c0;c<c1;c+=JG_STEP){
  for(r=r0;r<r1;r+=JG_STEP){
   if(!jgBack(c,r,L))continue;
   if(rn()>JG_KEEP)continue;
   // random spot inside each grid cell, so the jungle looks natural, not like a grid
   pc=c+rn()*JG_STEP;pr=r+rn()*JG_STEP;
   if(!jgBack(pc,pr,L))continue;
   t=JG_TYPES[Math.floor(rn()*JG_TYPES.length)];
   list.push({t:t,c:pc,r:pr,s:.85+rn()*.5,ph:rn()*6.28,k:Math.floor(rn()*3),a:(rn()-.5)*1.2,f:rn()<.5})}}
 list.sort(function(a,b){return(a.c+a.r)-(b.c+b.r)});   // far plants first, near plants last
 return list}

// ---------- shading helpers (draw on X, the current canvas) ----------

// one leafy ball with light from the top-left: lit top-left, dark bottom-right
function jgPuff(x,y,r,p){
 var g=X.createRadialGradient(x-r*.35,y-r*.42,r*.06,x,y,r);
 g.addColorStop(0,p[2]);g.addColorStop(.55,p[1]);g.addColorStop(1,p[0]);
 X.fillStyle=g;X.beginPath();X.arc(x,y,r,0,7);X.fill()}

// soft dark ground shadow (an ellipse that fades out)
function jgShadow(x,y,rx,ry){
 X.save();X.translate(x,y);X.scale(1,ry/rx);
 var g=X.createRadialGradient(0,0,0,0,0,rx);
 g.addColorStop(0,"rgba(0,0,0,.5)");g.addColorStop(1,"rgba(0,0,0,0)");
 X.fillStyle=g;X.beginPath();X.arc(0,0,rx,0,7);X.fill();X.restore()}

// a leafy canopy: shadow, dark back puffs, mid puffs, bright highlights on top-left
function jgCanopy(cx,cy,R,n,p,seed){
 var rn=mk(seed),i,a,d,x,y,r;
 jgShadow(cx+R*.12,cy+R*.62,R*1.05,R*.32);
 for(i=0;i<n;i++){a=rn()*6.28;d=R*.55*rn();x=cx+Math.cos(a)*d;y=cy+Math.sin(a)*d*.65;r=R*(.36+rn()*.2);
  jgPuff(x,y,r,[p[0],p[0],p[1]])}                      // back: dark
 for(i=0;i<n;i++){a=rn()*6.28;d=R*.5*rn();x=cx+Math.cos(a)*d;y=cy+Math.sin(a)*d*.6;r=R*(.3+rn()*.18);
  jgPuff(x,y,r,p)}                                     // middle
 for(i=0;i<Math.ceil(n*.6);i++){x=cx-R*.35+rn()*R*.6;y=cy-R*.45+rn()*R*.35;r=R*(.14+rn()*.1);
  jgPuff(x,y,r,[p[1],p[2],p[2]])}}                     // top-left highlights

// a trunk with a round shaded look (dark edges, lit middle) and bark lines
function jgTrunk(x,y,w,h,lean,tint){
 var tx=x+lean,ty=y-h,g,i,n,bx,by,rn=mk(Math.round(x*7+h));
 X.beginPath();X.moveTo(x-w*.5,y);X.quadraticCurveTo(x-w*.42+lean*.4,y-h*.5,tx-w*.36,ty);
 X.lineTo(tx+w*.36,ty);X.quadraticCurveTo(x+w*.42+lean*.4,y-h*.5,x+w*.5,y);X.closePath();
 g=X.createLinearGradient(x-w*.5,0,x+w*.5,0);
 g.addColorStop(0,"#1a0f07");g.addColorStop(.3,tint||"#7a5630");g.addColorStop(.55,"#5e4024");g.addColorStop(1,"#1a0f07");
 X.fillStyle=g;X.fill();
 n=Math.max(2,Math.round(w/4));
 X.strokeStyle="rgba(20,12,5,.55)";X.lineWidth=1;X.beginPath();
 for(i=0;i<n;i++){bx=x-w*.35+i*(w*.7/n);by=y-h*(.15+rn()*.6);X.moveTo(bx,by);X.lineTo(bx+(rn()-.5)*2,by-h*.12)}
 X.stroke();
 X.fillStyle="#2a1a0c";X.beginPath();X.ellipse(x,y,w*.62,w*.22,0,0,7);X.fill()}

// one leaf (frond): base -> control point -> tip, with a midrib
function jgFrond(x0,y0,cx,cy,ex,ey,w,col){
 var nx=-(ey-y0),ny=ex-x0,d=Math.sqrt(nx*nx+ny*ny)||1;nx/=d;ny/=d;
 X.fillStyle=col;X.beginPath();X.moveTo(x0,y0);
 X.quadraticCurveTo(cx+nx*w,cy+ny*w,ex,ey);
 X.quadraticCurveTo(cx-nx*w*.6,cy-ny*w*.6,x0,y0);X.closePath();X.fill();
 X.strokeStyle="rgba(8,30,12,.5)";X.lineWidth=.8;X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo(cx,cy,ex,ey);X.stroke()}

// ---------- plant builders (ox, oy = the base point of the sprite) ----------

// old thick tree
function jgOak(ox,oy,k){
 jgTrunk(ox,oy,22,112,-3+k*2);
 jgCanopy(ox,oy-138,50,16,JGP[k%3],310+k)}

// thick, wide tree
function jgBroad(ox,oy,k){
 jgTrunk(ox,oy,16,92,-2+k*2);
 jgCanopy(ox,oy-112,44,14,JGP[(k+1)%3],330+k)}

// tall thin tree: two stacked canopies
function jgTall(ox,oy,k){
 jgTrunk(ox,oy,9,165,1-k);
 jgCanopy(ox,oy-178,26,9,JGP[k%3],350+k);
 jgCanopy(ox,oy-146,24,8,JGP[(k+2)%3],360+k)}

// young small tree: thin trunk, bright new leaves
function jgSapling(ox,oy,k){
 jgTrunk(ox,oy,4,52,k-1,"#8a6a3c");
 jgCanopy(ox,oy-72,22,7,JGY,370+k)}

// palm with shaded fronds (back fronds dark, front fronds light)
function jgPalm(x,y,s,a,ph){
 var h=110*s,lean=Math.sin(ph)*16*s,tx=x+lean,ty=y-h,mx=x+lean*.25,my=y-h*.55,k,ang,L,ex,ey,cx,cy;
 jgShadow(x+6*s,y+2,22*s,5*s);
 X.lineCap="round";
 X.strokeStyle="#2e1f0e";X.lineWidth=9*s;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(mx,my,tx,ty);X.stroke();
 X.strokeStyle="#8a6a3c";X.lineWidth=5*s;X.beginPath();X.moveTo(x-1.5*s,y);X.quadraticCurveTo(mx-1.5*s,my,tx-1*s,ty);X.stroke();
 X.lineCap="butt";
 for(k=0;k<9;k++){
  ang=-Math.PI*.9+k*Math.PI*.23+a*.5;L=(48+(k%3)*9)*s;
  ex=tx+Math.cos(ang)*L;ey=ty+Math.sin(ang)*L*.45+L*.35;
  cx=tx+Math.cos(ang)*L*.5;cy=ty+Math.sin(ang)*L*.35-6*s;
  jgFrond(tx,ty,cx,cy,ex,ey,7*s,k%2?"#1f5a26":"#3fa34a")}
 X.fillStyle="#5a3d1e";X.beginPath();X.arc(tx-3*s,ty+5*s,3.4*s,0,7);X.fill();
 X.beginPath();X.arc(tx+3.5*s,ty+6*s,3.4*s,0,7);X.fill()}

// a low fern with shading
function jgFern(x,y,s,a){
 var k,ang,L,ex,ey,cx,cy;
 jgShadow(x,y+2,26*s,5*s);
 for(k=0;k<7;k++){
  ang=-Math.PI*.5+(k-3)*.42+a*.3;L=26*s;
  ex=x+Math.cos(ang)*L;ey=y+Math.sin(ang)*L*.6+4*s;
  cx=x+Math.cos(ang)*L*.5;cy=y+Math.sin(ang)*L*.5-4*s;
  jgFrond(x,y,cx,cy,ex,ey,3.5*s,k%2?"#1f5a26":"#3f9448")}}

// round shaded bush
function jgBushBig(ox,oy,k){
 jgCanopy(ox,oy-22,22,8,JGP[k%3],380+k)}

// small shaded bush
function jgBushSmall(ox,oy,k){
 jgCanopy(ox,oy-12,13,6,JGP[(k+1)%3],390+k)}

// a small orchid clump with flowers
function jgOrchid(ox,oy,k){
 var rn=mk(400+k),i,x,y;
 jgFern(ox,oy,.6,k*.3);
 for(i=0;i<6;i++){x=ox+(rn()-.5)*30;y=oy-6-rn()*12;
  X.fillStyle=JGF[(k+i)%4];X.beginPath();X.arc(x,y,2.6,0,7);X.fill()}}

// a hanging liana (vine)
function jgVine(ox,oy,k){
 X.strokeStyle="rgba(70,120,46,.8)";X.lineWidth=1.6;X.beginPath();
 X.moveTo(ox,oy-70);X.bezierCurveTo(ox+10*Math.sin(k),oy-30,ox-10,oy,ox+4,oy+20);X.stroke()}

// draw one plant type into a small cached image, once
function jgSprite(t,k){
 var key=t+":"+k,sz=JSIZE[t],c,x,ks,ox=sz[2],oy=sz[3];
 if(JSPR[key])return JSPR[key];
 c=document.createElement("canvas");c.width=sz[0]*JSK;c.height=sz[1]*JSK;
 x=c.getContext("2d");x.setTransform(JSK,0,0,JSK,0,0);
 ks=X;X=x;                       // the builders draw on X, so point X at the sprite for a moment
 try{
  switch(t){
   case "oak":       jgOak(ox,oy,k);break;
   case "broad":     jgBroad(ox,oy,k);break;
   case "tall":      jgTall(ox,oy,k);break;
   case "sapling":   jgSapling(ox,oy,k);break;
   case "palm":      jgPalm(ox,oy,1,k*.3-.3,k*1.1);break;
   case "palmY":     jgPalm(ox,oy,.8,k*.3-.3,k*1.1+.5);break;
   case "bushBig":   jgBushBig(ox,oy,k);break;
   case "bushSmall": jgBushSmall(ox,oy,k);break;
   case "fern":      jgFern(ox,oy,1,k*.4-.4);break;
   case "orchid":    jgOrchid(ox,oy,k);break;
   case "vine":      jgVine(ox,oy,k);break;
  }
 }finally{X=ks}
 JSPR[key]={c:c,w:sz[0],h:sz[1],ox:ox,oy:oy};
 return JSPR[key]}

// copy one cached plant onto the screen (mirrored for variety when f is set)
function jgDraw(it){
 var p=Pp(it.c,it.r),s=it.s,sp=jgSprite(it.t,it.k);
 X.save();X.translate(p[0],p[1]);if(it.f)X.scale(-1,1);
 X.drawImage(sp.c,-sp.ox*s,-sp.oy*s,sp.w*s,sp.h*s);X.restore()}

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
  if(lod&&JG_BIG.indexOf(it.t)<0)continue;     // zoomed far out: big trees only
  jgDraw(it)}}