// ===== PURE-CODE 3D JUNGLE on the back of the farm (top-left and top-right) =====
// Realistic 3D trees, bushes, palms, rocks and ponds, with cast shadows and light from the top-left.
// Each plant type is drawn ONCE into a cached image (JSPR). Each frame only copies them.
// Called from drawSea() as jungleOverlay(G.P).
// Nothing grows within JG_CLEAR tiles of the white beach, so no bush is cut by the sand bands.

// ---- tuning knobs ----
var JG_DEPTH=220;     // how far back (in tiles) the jungle reaches from your land, toward the top of the screen
var JG_STEP=2.6;      // spacing between plant spots (smaller = denser)
var JG_KEEP=0.9;      // share of spots that get a plant (smaller = more open)

var JG=null;          // cached plant list, rebuilt only when the land layout changes
var JSPR={};          // sprite cache: "type:variant" -> {c, w, h, ox, oy}
var JGTEX=null;       // cached forest-floor pattern
var JSK=2;            // sprite resolution (2 = sharp on phones)

// sprite size [w, h, anchor x, anchor y] in px. The anchor is the base point of the plant (where it stands).
var JSIZE={
 oak:[190,200,95,185],
 broad:[170,180,85,170],
 tall:[110,230,55,215],
 sapling:[80,110,40,100],
 palm:[180,200,90,190],
 palmY:[110,130,55,120],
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

// ---- distances from the white beach ----
var JG_CLEAR=17;    // nothing (plants, logs, rocks, ponds) grows closer than this many tiles to the white beach.
                    // The sand bands reach 15.6 tiles, so 17 keeps every plant clear of them.
var JG_REACH=0;     // 0 = no plant is drawn after the sand, so nothing sits on top of the beach
var JG_MARGIN=6;    // kept for compatibility
var JG_SMALL=2.5;   // kept for compatibility
var JG_SHORE_TYPES=["palmY","palmY","bushSmall","bushSmall","fern","fern","orchid","sapling"];

// bounding box of all your land (tile numbers)
function jgLayout(P){
 var L={c0:1e9,c1:-1e9,r0:1e9,r1:-1e9},i;
 for(i=0;i<P.length;i++){L.c0=Math.min(L.c0,P[i].c0);L.c1=Math.max(L.c1,P[i].c1);L.r0=Math.min(L.r0,P[i].r0);L.r1=Math.max(L.r1,P[i].r1)}
 return L}

// is the tile point (c,r) in the back jungle? (left part or right part, never the front sea)
function jgBack(c,r,L){return (c<L.c0&&r<L.r1)||(r<L.r0&&c<L.c1)}

// plant mix: old and thick trees are less common, young and small plants are common
var JG_TYPES=["oak","oak","broad","broad","broad","tall","tall","tall","tall","sapling","sapling","sapling","sapling",
 "palm","palm","palmY","palmY",
 "bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig","bushBig",
 "bushSmall","bushSmall","bushSmall","bushSmall","bushSmall","bushSmall","bushSmall","bushSmall","bushSmall","bushSmall",
 "fern","fern","fern","fern","fern","fern","fern","fern","orchid","orchid","orchid","vine","vine"];
var JG_BIG=["oak","broad","tall","palm"];   // the only plants drawn when zoomed far out

// distance (tiles) from a jungle point to the nearest straight shore edge
function jgEdgeD(c,r,L){
 var d=1e9;
 if(c<L.c0)d=Math.min(d,L.r1-r);
 if(r<L.r0)d=Math.min(d,L.c1-c);
 return d}

// make the plant list once per land layout: a dense spread, nothing within JG_CLEAR of the beach
// ---- extra scattered big trees, spread over the whole back jungle ----
// A coarse grid of big trees (oak, broad, tall, palm). Sparse on purpose, so it reads as open forest.
// Keeps the same JG_CLEAR distance from the white beach as every other plant.
var JG_SCAT_STEP=4;                                  // grid size for the extra trees (tiles). Bigger = fewer trees
var JG_SCAT_KEEP=0.8;                                // share of grid cells that get a tree (0..1)
var JG_SCAT_TYPES=["oak","oak","oak","broad","broad","broad","tall","tall","palm","palmY"];

function jgScatter(L){
 var rn=mk(4242),list=[],c,r,pc,pr,md,t,
  c0=L.c0-JG_DEPTH,c1=L.c1+8,r0=L.r0-JG_DEPTH,r1=L.r1+8;
 for(c=c0;c<c1;c+=JG_SCAT_STEP){
  for(r=r0;r<r1;r+=JG_SCAT_STEP){
   if(rn()>JG_SCAT_KEEP)continue;
   pc=c+rn()*JG_SCAT_STEP;pr=r+rn()*JG_SCAT_STEP;
   if(!jgBack(pc,pr,L))continue;
   md=jgEdgeD(pc,pr,L);
   if(md<JG_CLEAR)continue;                          // same beach clearance as the rest of the jungle
   t=JG_SCAT_TYPES[Math.floor(rn()*JG_SCAT_TYPES.length)];
   list.push({t:t,c:pc,r:pr,s:.9+rn()*.4,ph:rn()*6.28,k:Math.floor(rn()*3),a:(rn()-.5)*1.2,f:rn()<.5,md:md})}}
 return list}
// ---- extra real bushes: a fine grid of bushes and ferns that replaces the leafy floor look ----
var JG_BUSH_STEP=2.2;                                // grid size for the extra bushes (tiles). Smaller = denser
var JG_BUSH_KEEP=0.85;                               // share of grid cells that get a bush (0..1)
var JG_BUSH_TYPES=["bushBig","bushBig","bushBig","bushSmall","bushSmall","bushSmall","fern","fern","orchid"];

function jgBushes(L){
 var rn=mk(6161),list=[],c,r,pc,pr,md,t,
  c0=L.c0-JG_DEPTH,c1=L.c1+8,r0=L.r0-JG_DEPTH,r1=L.r1+8;
 for(c=c0;c<c1;c+=JG_BUSH_STEP){
  for(r=r0;r<r1;r+=JG_BUSH_STEP){
   if(rn()>JG_BUSH_KEEP)continue;
   pc=c+rn()*JG_BUSH_STEP;pr=r+rn()*JG_BUSH_STEP;
   if(!jgBack(pc,pr,L))continue;
   md=jgEdgeD(pc,pr,L);
   if(md<JG_CLEAR)continue;                          // same beach clearance as every other plant
   t=JG_BUSH_TYPES[Math.floor(rn()*JG_BUSH_TYPES.length)];
   list.push({t:t,c:pc,r:pr,s:.85+rn()*.5,ph:rn()*6.28,k:Math.floor(rn()*3),a:(rn()-.5)*1.2,f:rn()<.5,md:md})}}
 return list}

// make the plant list once per land layout: the dense mix plus the extra scattered trees
function jgBuild(L){
 var rn=mk(77),list=[],c,r,t,c0=L.c0-JG_DEPTH,c1=L.c1+8,r0=L.r0-JG_DEPTH,r1=L.r1+8,pc,pr,md;
 for(c=c0;c<c1;c+=JG_STEP){
  for(r=r0;r<r1;r+=JG_STEP){
   if(!jgBack(c,r,L))continue;
   if(rn()>JG_KEEP)continue;
   pc=c+rn()*JG_STEP;pr=r+rn()*JG_STEP;          // random spot inside each cell, so it looks natural
   if(!jgBack(pc,pr,L))continue;
   md=jgEdgeD(pc,pr,L);
   if(md<JG_CLEAR)continue;                       // too close to the white beach: nothing here
   t=JG_TYPES[Math.floor(rn()*JG_TYPES.length)];
   list.push({t:t,c:pc,r:pr,s:.85+rn()*.5,ph:rn()*6.28,k:Math.floor(rn()*3),a:(rn()-.5)*1.2,f:rn()<.5,md:md})}}
 list=list.concat(jgScatter(L)).concat(jgBushes(L));   // add the scattered big trees and the extra real bushes
 list.sort(function(a,b){return(a.c+a.r)-(b.c+b.r)});   // far plants first, near plants last
 return list}

// ---- ground scatter: grass tufts, logs, branches, rocks, leaf litter (all at least JG_CLEAR from the beach) ----
function jgDecor(L){
 var rn=mk(555),out=[],i,k,c,r;
 for(i=0;i<260;i++){
  if(rn()<.5){c=L.c0-rn()*JG_DEPTH;r=L.r1-JG_CLEAR-rn()*5}    // left shore strip, clear of the sand
  else{c=L.c1-JG_CLEAR-rn()*5;r=L.r0-rn()*JG_DEPTH}          // right shore strip, clear of the sand
  k=rn();
  out.push({kind:k<.35?"tuft":k<.55?"log":k<.7?"branch":k<.87?"rock":"litter",
   c:c,r:r,len:.8+rn()*1.4,ang:(rn()-.5)*.8,rad:1.2+rn()*1.4})}
 return out}

// draw one decor item (screen coordinates from Pp)
function jgDrawDecor(d){
 var p=Pp(d.c,d.r),i,q,g;
 if(d.kind==="tuft"){                              // a little clump of grass blades
  X.strokeStyle="#7fb84a";X.lineWidth=1.2;X.beginPath();
  for(i=-2;i<=2;i++){X.moveTo(p[0]+i*2.5,p[1]);X.lineTo(p[0]+i*3.2,p[1]-7-Math.abs(i)*1.5)}
  X.stroke();return}
 if(d.kind==="log"){                               // fallen log: cast shadow, round body, light bark edge
  q=Pp(d.c+Math.cos(d.ang)*d.len,d.r+Math.sin(d.ang)*d.len);
  X.lineCap="round";
  X.strokeStyle="rgba(10,20,8,.5)";X.lineWidth=9;X.beginPath();X.moveTo(p[0]+3,p[1]+3);X.lineTo(q[0]+3,q[1]+3);X.stroke();
  X.strokeStyle="#3a2412";X.lineWidth=7;X.beginPath();X.moveTo(p[0],p[1]+1);X.lineTo(q[0],q[1]+1);X.stroke();
  X.strokeStyle="#8a5e34";X.lineWidth=5;X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke();
  X.strokeStyle="rgba(220,170,110,.45)";X.lineWidth=1.4;X.beginPath();X.moveTo(p[0],p[1]-1.5);X.lineTo(q[0],q[1]-1.5);X.stroke();
  X.lineCap="butt";return}
 if(d.kind==="branch"){                            // small dry branch with a twig
  q=Pp(d.c+Math.cos(d.ang)*d.len*.8,d.r+Math.sin(d.ang)*d.len*.8);
  X.strokeStyle="rgba(10,20,8,.4)";X.lineWidth=1.6;X.lineCap="round";X.beginPath();
  X.moveTo(p[0]+1.5,p[1]+1.5);X.lineTo(q[0]+1.5,q[1]+1.5);X.stroke();
  X.strokeStyle="#6b4a2a";X.lineWidth=1.6;X.beginPath();
  X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);
  X.moveTo(p[0]+(q[0]-p[0])*.5,p[1]+(q[1]-p[1])*.5);X.lineTo(p[0]+(q[0]-p[0])*.5+5,p[1]+(q[1]-p[1])*.5-5);
  X.stroke();X.lineCap="butt";return}
 if(d.kind==="rock"){                              // 3D stone: cast shadow, lit top-left face, dark bottom-right face
  X.fillStyle="rgba(10,20,10,.45)";X.beginPath();X.ellipse(p[0]+3,p[1]+3,8,3,0,0,6.283);X.fill();
  g=X.createLinearGradient(p[0]-7,p[1]-6,p[0]+6,p[1]+4);
  g.addColorStop(0,"#d4d8cc");g.addColorStop(.5,"#8d9186");g.addColorStop(1,"#4d5148");
  X.fillStyle=g;X.beginPath();
  X.moveTo(p[0]-6,p[1]+1);X.quadraticCurveTo(p[0]-7,p[1]-5,p[0]-1,p[1]-6);
  X.quadraticCurveTo(p[0]+5,p[1]-7,p[0]+7,p[1]-1);X.quadraticCurveTo(p[0]+6,p[1]+4,p[0],p[1]+4);
  X.quadraticCurveTo(p[0]-5,p[1]+4,p[0]-6,p[1]+1);X.fill();
  X.fillStyle="rgba(240,245,230,.55)";X.beginPath();X.ellipse(p[0]-2,p[1]-4,2.5,1.4,-.3,0,6.283);X.fill();return}
 // leaf litter: small brown and orange specks
 for(i=0;i<6;i++){
  X.fillStyle=i%2?"rgba(60,36,16,.8)":"rgba(185,121,58,.85)";
  X.beginPath();X.ellipse(p[0]+(i*7%11)-5,p[1]+(i*5%7)-3,2,1,i*.7,0,6.283);X.fill()}}

// fill a straight rectangle given in tile numbers (kept for compatibility, not used)
function jgRectFill(c0,r0,c1,r1){
 var a=Pp(c0,r0),b=Pp(c1,r0),c=Pp(c1,r1),d=Pp(c0,r1);
 X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.lineTo(c[0],c[1]);X.lineTo(d[0],d[1]);X.closePath();X.fill()}

// ---------- shading helpers (draw on X, the current canvas) ----------

// one leafy ball with light from the top-left: lit top-left, dark bottom-right
function jgPuff(x,y,r,p){
 var g=X.createRadialGradient(x-r*.35,y-r*.42,r*.06,x,y,r);
 g.addColorStop(0,p[2]);g.addColorStop(.55,p[1]);g.addColorStop(1,p[0]);
 X.fillStyle=g;X.beginPath();X.arc(x,y,r,0,7);X.fill()}

// soft dark ground shadow (an ellipse that fades out). al = darkness (0..1)
function jgShadow(x,y,rx,ry,al){
 var a=al===undefined?.5:al,g;
 X.save();X.translate(x,y);X.scale(1,ry/rx);
 g=X.createRadialGradient(0,0,0,0,0,rx);
 g.addColorStop(0,"rgba(0,0,0,"+a+")");g.addColorStop(.6,"rgba(0,0,0,"+(a*.5)+")");g.addColorStop(1,"rgba(0,0,0,0)");
 X.fillStyle=g;X.beginPath();X.arc(0,0,rx,0,7);X.fill();X.restore()}

// one almond-shaped leaf pointing along angle ang; rim = optional light edge
function jgLeaf(x,y,len,ang,col,rim){
 var w=len*.42;
 X.save();X.translate(x,y);X.rotate(ang);
 X.fillStyle=col;X.beginPath();X.moveTo(0,0);
 X.quadraticCurveTo(len*.5,-w,len,0);
 X.quadraticCurveTo(len*.5,w,0,0);X.fill();
 if(rim){X.strokeStyle=rim;X.lineWidth=.6;X.beginPath();X.moveTo(0,0);X.quadraticCurveTo(len*.5,-w*.6,len*.9,-w*.05);X.stroke()}
 X.restore()}

// a leafy 3D canopy: ground shadow, deep shade underneath, lit body, pale sunlit tops, leaves, flecks, gaps
function jgCanopy(cx,cy,R,n,p,seed){
 var rn=mk(seed),i,a,d,x,y,r,cnt,sh,leaf,dark=p[0],mid=p[1],lit=p[2];
 // 0. cast shadow on the ground (thrown to the bottom-right, away from the light)
 jgShadow(cx+R*.2,cy+R*.7,R*1.15,R*.36,.6);
 // 1. deep shade: dark puffs low in the clump (gives the clump its volume)
 for(i=0;i<n;i++){a=rn()*6.28;d=R*.5*rn();x=cx+Math.cos(a)*d;y=cy+Math.sin(a)*d*.6+R*.14;r=R*(.34+rn()*.18);
  jgPuff(x,y,r,[dark,dark,mid])}
 // 2. body: mid-tone puffs, lit on the top-left
 for(i=0;i<n;i++){a=rn()*6.28;d=R*.6*rn();x=cx+Math.cos(a)*d;y=cy+Math.sin(a)*d*.62-R*.04;r=R*(.3+rn()*.16);
  jgPuff(x,y,r,[dark,mid,lit])}
 // 3. many small leaves; the top-left side is brighter, the bottom-right darker
 cnt=Math.round(n*5);
 for(i=0;i<cnt;i++){
  a=rn()*6.28;d=R*(.15+.8*Math.sqrt(rn()));
  x=cx+Math.cos(a)*d;y=cy+Math.sin(a)*d*.7;
  sh=(Math.cos(a+2.36)+1)/2;            // 1 = top-left (light), 0 = bottom-right (shade)
  leaf=sh>.6?lit:(sh>.3?mid:dark);
  jgLeaf(x,y,R*(.2+rn()*.14),a+(rn()-.5)*.8,leaf,sh>.55?"rgba(220,255,160,.35)":null)}
 // 4. sunlit tops: small pale puffs on the top-left edge
 for(i=0;i<Math.ceil(n*.5);i++){
  a=Math.PI*(1.1+rn()*.6);d=R*(.4+rn()*.3);
  x=cx+Math.cos(a)*d;y=cy+Math.sin(a)*d*.7;
  jgPuff(x,y,R*(.09+rn()*.07),[mid,lit,"#b9ec7a"])}
 // 5. sun flecks on the top-left edge
 for(i=0;i<Math.ceil(n*.8);i++){
  x=cx-R*.4+rn()*R*.55;y=cy-R*.5+rn()*R*.35;
  X.fillStyle="rgba(200,255,140,"+(.25+rn()*.3).toFixed(2)+")";
  X.beginPath();X.arc(x,y,R*(.03+rn()*.03),0,7);X.fill()}
 // 6. dark gaps between leaves
 for(i=0;i<Math.ceil(n*.5);i++){
  x=cx+(rn()-.5)*R*1.1;y=cy+(rn()-.2)*R*.7;
  X.fillStyle="rgba(4,18,6,.45)";X.beginPath();X.arc(x,y,R*(.03+rn()*.04),0,7);X.fill()}}

// a trunk with flared roots, bark cracks, a light stripe on the lit side, a moss patch and a shaded foot
function jgTrunk(x,y,w,h,lean,tint){
 var tx=x+lean,ty=y-h,g,i,n,bx,by,rn=mk(Math.round(x*7+h));
 // flared roots at the base (drawn first, under the trunk)
 X.fillStyle="#24160a";
 [-1,1].forEach(function(sd){
  X.beginPath();X.moveTo(x+sd*w*.25,y-3);
  X.quadraticCurveTo(x+sd*w*.75,y-4,x+sd*w*.95,y+3);
  X.quadraticCurveTo(x+sd*w*.5,y+1,x+sd*w*.2,y+1);X.closePath();X.fill()});
 // trunk body: cylinder shading, dark edges, lit middle
 X.beginPath();X.moveTo(x-w*.5,y);X.quadraticCurveTo(x-w*.42+lean*.4,y-h*.5,tx-w*.36,ty);
 X.lineTo(tx+w*.36,ty);X.quadraticCurveTo(x+w*.42+lean*.4,y-h*.5,x+w*.5,y);X.closePath();
 g=X.createLinearGradient(x-w*.5,0,x+w*.5,0);
 g.addColorStop(0,"#1a0f07");g.addColorStop(.3,tint||"#7a5630");g.addColorStop(.55,"#5e4024");g.addColorStop(1,"#1a0f07");
 X.fillStyle=g;X.fill();
 // bark: dark cracks and light streaks
 n=Math.max(4,Math.round(w/2.5));
 for(i=0;i<n;i++){
  bx=x-w*.42+rn()*w*.84;by=y-h*(.05+rn()*.7);
  X.strokeStyle=rn()<.6?"rgba(18,10,4,.6)":"rgba(190,150,95,.3)";
  X.lineWidth=.7+rn()*.6;X.beginPath();X.moveTo(bx,by);
  X.quadraticCurveTo(bx+(rn()-.5)*2,by-h*.06,bx+(rn()-.5)*2.5,by-h*(.08+rn()*.1));X.stroke()}
 // light stripe on the lit side of the trunk
 X.strokeStyle="rgba(230,190,120,.28)";X.lineWidth=Math.max(1,w*.12);X.beginPath();
 X.moveTo(x-w*.22,y-h*.06);X.lineTo(tx-w*.2,ty+6);X.stroke();
 // moss patch on the shaded side near the base
 X.fillStyle="rgba(70,140,50,.5)";X.beginPath();X.ellipse(x-w*.22,y-h*.14,w*.2,w*.09,0,0,7);X.fill();
 // dark shadow at the foot
 X.fillStyle="#2a1a0c";X.beginPath();X.ellipse(x,y,w*.62,w*.22,0,0,7);X.fill()}

// one leaf (frond): base -> control point -> tip, with a midrib
function jgFrond(x0,y0,cx,cy,ex,ey,w,col){
 var nx=-(ey-y0),ny=ex-x0,d=Math.sqrt(nx*nx+ny*ny)||1;nx/=d;ny/=d;
 X.fillStyle=col;X.beginPath();X.moveTo(x0,y0);
 X.quadraticCurveTo(cx+nx*w,cy+ny*w,ex,ey);
 X.quadraticCurveTo(cx-nx*w*.6,cy-ny*w*.6,x0,y0);X.closePath();X.fill();
 X.strokeStyle="rgba(8,30,12,.5)";X.lineWidth=.8;X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo(cx,cy,ex,ey);X.stroke()}

// ---------- plant builders (ox, oy = the base point of the sprite) ----------

function jgOak(ox,oy,k){
 jgTrunk(ox,oy,22,112,-3+k*2);
 jgCanopy(ox,oy-138,50,16,JGP[k%3],310+k)}

function jgBroad(ox,oy,k){
 jgTrunk(ox,oy,16,92,-2+k*2);
 jgCanopy(ox,oy-112,44,14,JGP[(k+1)%3],330+k)}

function jgTall(ox,oy,k){
 jgTrunk(ox,oy,9,165,1-k);
 jgCanopy(ox,oy-178,26,9,JGP[k%3],350+k);
 jgCanopy(ox,oy-146,24,8,JGP[(k+2)%3],360+k)}

function jgSapling(ox,oy,k){
 jgTrunk(ox,oy,4,52,k-1,"#8a6a3c");
 jgCanopy(ox,oy-72,22,7,JGY,370+k)}

// palm with a ringed trunk, arching fronds and leaflets along each frond
function jgPalm(x,y,s,a,ph){
 var h=110*s,lean=Math.sin(ph)*16*s,tx=x+lean,ty=y-h,mx=x+lean*.25,my=y-h*.55,k,j,ang,L,ex,ey,cx,cy,t,u,fx,fy;
 jgShadow(x+6*s,y+2,22*s,5*s);
 X.lineCap="round";
 X.strokeStyle="#2e1f0e";X.lineWidth=9*s;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(mx,my,tx,ty);X.stroke();
 X.strokeStyle="#8a6a3c";X.lineWidth=5*s;X.beginPath();X.moveTo(x-1.5*s,y);X.quadraticCurveTo(mx-1.5*s,my,tx-1*s,ty);X.stroke();
 X.strokeStyle="rgba(230,190,120,.25)";X.lineWidth=1.2*s;X.beginPath();X.moveTo(x-2.5*s,y-4*s);X.quadraticCurveTo(mx-2.5*s,my,tx-2*s,ty+4*s);X.stroke();
 // leaf scars on the trunk
 X.strokeStyle="rgba(40,24,10,.55)";X.lineWidth=.9*s;X.beginPath();
 for(k=1;k<9;k++){t=k/9;u=1-t;
  fx=u*u*x+2*u*t*mx+t*t*tx;fy=u*u*y+2*u*t*my+t*t*ty;
  X.moveTo(fx-3*s,fy);X.lineTo(fx+3*s,fy-1*s)}
 X.stroke();
 X.lineCap="butt";
 for(k=0;k<9;k++){
  ang=-Math.PI*.9+k*Math.PI*.23+a*.5;L=(48+(k%3)*9)*s;
  ex=tx+Math.cos(ang)*L;ey=ty+Math.sin(ang)*L*.45+L*.35;
  cx=tx+Math.cos(ang)*L*.5;cy=ty+Math.sin(ang)*L*.35-6*s;
  jgFrond(tx,ty,cx,cy,ex,ey,7*s,k%2?"#1f5a26":"#3fa34a");
  // leaflets hanging from both sides of the frond
  X.strokeStyle=k%2?"#2c6e34":"#5cbf5e";X.lineWidth=1*s;X.beginPath();
  for(j=1;j<=7;j++){t=j/8;u=1-t;
   fx=u*u*tx+2*u*t*cx+t*t*ex;fy=u*u*ty+2*u*t*cy+t*t*ey;
   X.moveTo(fx,fy);X.lineTo(fx+3*s,fy+6*s);
   X.moveTo(fx,fy);X.lineTo(fx-3*s,fy+5*s)}
  X.stroke()}
 // coconuts
 X.fillStyle="#5a3d1e";X.beginPath();X.arc(tx-3*s,ty+5*s,3.4*s,0,7);X.fill();
 X.beginPath();X.arc(tx+3.5*s,ty+6*s,3.4*s,0,7);X.fill()}

// a low fern: arching fronds with small leaflets (pinnae) along each one
function jgFern(x,y,s,a){
 var k,j,ang,L,ex,ey,cx,cy,t,u,fx,fy;
 jgShadow(x,y+2,26*s,5*s);
 for(k=0;k<7;k++){
  ang=-Math.PI*.5+(k-3)*.42+a*.3;L=26*s;
  ex=x+Math.cos(ang)*L;ey=y+Math.sin(ang)*L*.6+8*s;   // the tip droops
  cx=x+Math.cos(ang)*L*.5;cy=y+Math.sin(ang)*L*.5-4*s;
  jgFrond(x,y,cx,cy,ex,ey,3.5*s,k%2?"#1f5a26":"#3f9448");
  X.strokeStyle=k%2?"#2c6e34":"#5cbf5e";X.lineWidth=.9*s;X.beginPath();
  for(j=1;j<=6;j++){t=j/7;u=1-t;
   fx=u*u*x+2*u*t*cx+t*t*ex;fy=u*u*y+2*u*t*cy+t*t*ey;
   X.moveTo(fx,fy);X.lineTo(fx-2.5*s,fy+3.5*s);
   X.moveTo(fx,fy);X.lineTo(fx+2.5*s,fy+3.5*s)}
  X.stroke()}}

// bushes: a dense 3D clump (canopy with shadow) with a dark ground pocket underneath
function jgBushBig(ox,oy,k){
 jgShadow(ox+4,oy-2,30,6,.45);
 jgCanopy(ox,oy-22,22,8,JGP[k%3],380+k)}
function jgBushSmall(ox,oy,k){
 jgShadow(ox+2,oy-1,18,4,.4);
 jgCanopy(ox,oy-12,13,6,JGP[(k+1)%3],390+k)}

function jgOrchid(ox,oy,k){
 var rn=mk(400+k),i,x,y;
 jgFern(ox,oy,.6,k*.3);
 for(i=0;i<6;i++){x=ox+(rn()-.5)*30;y=oy-6-rn()*12;
  X.fillStyle=JGF[(k+i)%4];X.beginPath();X.arc(x,y,2.6,0,7);X.fill()}}

// a hanging vine with small leaves along it
function jgVine(ox,oy,k){
 var j,t,u,x,y,p1x=ox+10*Math.sin(k),p2x=ox-10;
 X.strokeStyle="rgba(70,120,46,.8)";X.lineWidth=1.6;X.beginPath();
 X.moveTo(ox,oy-70);X.bezierCurveTo(p1x,oy-30,p2x,oy,ox+4,oy+20);X.stroke();
 for(j=1;j<=6;j++){t=j/7;u=1-t;
  x=u*u*u*ox+3*u*u*t*p1x+3*u*t*t*p2x+t*t*t*(ox+4);
  y=u*u*u*(oy-70)+3*u*u*t*(oy-30)+3*u*t*t*oy+t*t*t*(oy+20);
  jgLeaf(x,y,7,j%2?-.7:.7,j%3?"#4f9a3c":"#79bd52",null)}}

// forest floor: a repeating tile of dense shaded canopy.
// Each canopy is drawn 9 times around the tile (wrapping at the edges), so nothing is cut at a seam.
// forest floor: the same grass tile the farm uses (grassTile in trees-art.js), so the jungle ground matches the farm grass
// forest floor: a repeating tile of dense shaded canopy.
// Each canopy is drawn 9 times around the tile (wrapping at the edges), so nothing is cut at a seam.
function jgFloorTex(){
 if(JGTEX)return JGTEX;
 var c=document.createElement("canvas"),T=260,x,ks,rn=mk(911),i,dx,dy,cx,cy,R;
 c.width=T*JSK;c.height=T*JSK;x=c.getContext("2d");x.setTransform(JSK,0,0,JSK,0,0);
 ks=X;X=x;
 try{
  for(i=0;i<0;i++){
   cx=20+rn()*220;cy=20+rn()*220;R=30+rn()*16;
   for(dx=-T;dx<=T;dx+=T)for(dy=-T;dy<=T;dy+=T)jgCanopy(cx+dx,cy+dy,R,6,JGP[i%3],920+i)}
 }finally{X=ks}
 JGTEX=X.createPattern(c,"repeat");
 return JGTEX}

// draw one plant type into a small cached image, once.
// A transparent margin (PAD) is added around each sprite, so nothing is cut at its edge.
function jgSprite(t,k){
 var key=t+":"+k,sz=JSIZE[t],PAD=14,c,x,ks,ox=sz[2]+PAD,oy=sz[3]+PAD;
 if(JSPR[key])return JSPR[key];
 c=document.createElement("canvas");c.width=(sz[0]+PAD*2)*JSK;c.height=(sz[1]+PAD*2)*JSK;
 x=c.getContext("2d");x.setTransform(JSK,0,0,JSK,0,0);
 ks=X;X=x;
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
 JSPR[key]={c:c,w:sz[0]+PAD*2,h:sz[1]+PAD*2,ox:ox,oy:oy};
 return JSPR[key]}

// copy one cached plant onto the screen (mirrored for variety when f is set)
// ---- FRUIT TREES IN THE JUNGLE (picture version) ----
// Only the tree types below use fruit tree pictures. Bushes, ferns, orchids
// and vines keep the old code drawing.
var JG_TREE_TYPES={oak:1,broad:1,tall:1,sapling:1,palm:1,palmY:1};
var JG_FRUIT_H=190;        // picture height on screen = the farm tree height (PIC_TREE_H), about barn height
var JG_FRUIT_SCALE=1;      // picture height = JG_FRUIT_H x this x the tree's own s (tune here)
var JG_FRUIT_IDS=null;     // list of the fruit tree ids (made on first use)
// picks a fruit tree id for one jungle tree; the same tree always gets the same id
function jgFruitId(it){
 var h,n;
 if(!JG_FRUIT_IDS)JG_FRUIT_IDS=Object.keys(PIC_TREE);
 n=JG_FRUIT_IDS.length;
 h=Math.sin(it.c*12.9898+it.r*78.233)*43758.5453;
 h=h-Math.floor(h);
 return JG_FRUIT_IDS[Math.floor(h*n)]}

function jgDraw(it){
 var p=Pp(it.c,it.r),s=it.s,sp,im,H,w;
 // fruit tree picture: only for trees, only once the picture is loaded
 if(JG_TREE_TYPES[it.t]&&typeof picGet==="function"&&JSIZE[it.t]){
  im=picGetE(jgFruitId(it));
  if(im&&im.complete&&im.naturalWidth>0){
   H=JG_FRUIT_H*JG_FRUIT_SCALE*s;
   w=H*im.naturalWidth/im.naturalHeight;
   jgShadow(p[0]+w*.08,p[1],w*.38,H*.11,.35);     // soft ground shadow
   X.save();X.translate(p[0],p[1]);if(it.f)X.scale(-1,1);
   X.drawImage(im,-w/2,-H*.92,w,H);X.restore();
   return}}
 // old code drawing (bushes, and trees while their picture is still loading)
 sp=jgSprite(it.t,it.k);
 X.save();X.translate(p[0],p[1]);if(it.f)X.scale(-1,1);
 X.drawImage(sp.c,-sp.ox*s,-sp.oy*s,sp.w*s,sp.h*s);X.restore()}

// ---------- ponds ----------
// the outline of a pond in screen space; sc = 1 water, >1 wider rim
function jgPondShape(pd,sc){
 var i,out=[];
 for(i=0;i<pd.pts.length;i++){out.push(Pp(pd.c+pd.pts[i][0]*sc,pd.r+pd.pts[i][1]*sc))}
 return out}

// fill a list of screen points as one closed shape
function jgPath(pts){
 X.beginPath();
 pts.forEach(function(z,j){j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])});
 X.closePath()}

// make the ponds once per land layout: many small ponds and some big ones, kept well clear of the beach
function jgPonds(L){
 var rn=mk(131),list=[],tries,pd,k,a,rad,pts,ok,i,c,r,n,small,goal=28;
 for(tries=0;tries<3000&&list.length<goal;tries++){
  c=L.c0-JG_DEPTH*.9+rn()*(L.c1-L.c0+JG_DEPTH*.9);
  r=L.r0-JG_DEPTH*.9+rn()*(L.r1-L.r0+JG_DEPTH*.9);
  small=rn()<.6;                                  // 60% small ponds, 40% big ones
  rad=small?1+rn()*1.2:3.5+rn()*2.5;
  n=small?10:12;
  if(jgEdgeD(c,r,L)<JG_CLEAR+rad*1.5)continue;    // keep every pond clear of the white beach
  pts=[];ok=jgBack(c,r,L);
  for(i=0;i<n;i++){
   a=i/n*6.283;k=.8+rn()*.3;
   pts.push([Math.cos(a)*rad*k,Math.sin(a)*rad*k]);
   if(!jgBack(c+Math.cos(a)*rad*1.4,r+Math.sin(a)*rad*1.4,L))ok=false}
  if(!ok)continue;
  for(k=0;k<list.length;k++){                     // keep a small gap between ponds
   if(Math.hypot(list[k].c-c,list[k].r-r)<list[k].rad+rad+1.5){ok=false;break}}
  if(!ok)continue;
  pd={c:c,r:r,rad:rad,pts:pts,seed:Math.floor(rn()*9999),pads:[],small:small};
  for(i=0;i<(small?2:4);i++){pd.pads.push([(rn()-.5)*rad*1.2,(rn()-.5)*rad*1.2,.05+rn()*.04,rn()<.3?1:0])}
  list.push(pd)}
 return list}

// is a tile point inside a pond? (used so no plant grows in the water)
function jgInPond(c,r,list){
 var k;
 for(k=0;k<list.length;k++){if(Math.hypot(c-list[k].c,r-list[k].r)<list[k].rad*1.1)return true}
 return false}

// draw one pond with depth: cast shadow, raised earth bank, wet edge, deep water, reflections, ripples, lily pads, reeds
function jgPond(pd){
 var w=jgPondShape(pd,1),rim=jgPondShape(pd,1.14),g,i,q,z,p,wd,
  xs=w.map(function(v){return v[0]}),ys=w.map(function(v){return v[1]}),
  minX=Math.min.apply(null,xs),maxX=Math.max.apply(null,xs),minY=Math.min.apply(null,ys),maxY=Math.max.apply(null,ys);
 wd=maxX-minX;
 // 1. cast shadow of the bank, thrown to the bottom-right
 X.save();X.translate(wd*.04,wd*.06);jgPath(jgPondShape(pd,1.3));X.fillStyle="rgba(4,14,6,.5)";X.fill();X.restore();
 // 2. earth bank: lit top-left, dark bottom-right (gives the pond height)
 g=X.createLinearGradient(minX,minY,maxX,maxY);
 g.addColorStop(0,"#6b8a40");g.addColorStop(.5,"#34502a");g.addColorStop(1,"#14260f");
 jgPath(rim);X.fillStyle=g;X.fill();
 // 3. wet muddy edge
 jgPath(jgPondShape(pd,1.04));X.fillStyle="#3a3320";X.fill();
 // 4. water: light at the top-left, deep at the bottom-right
 g=X.createLinearGradient(minX,minY,maxX,maxY);
 g.addColorStop(0,"#8fe0d4");g.addColorStop(.35,"#3d9aa6");g.addColorStop(.75,"#1d5f70");g.addColorStop(1,"#0c2e3a");
 jgPath(w);X.fillStyle=g;X.fill();
 // 5. inner shadow along the far bank (the bottom-right part of the water)
 X.save();jgPath(w);X.clip();
 X.translate(-wd*.02,-wd*.03);X.strokeStyle="rgba(5,25,30,.6)";X.lineWidth=wd*.12;jgPath(w);X.stroke();
 X.restore();
 // 6. sky reflections (light streaks, top-left) and ripples around the centre
 X.save();jgPath(w);X.clip();
 X.fillStyle="rgba(230,255,250,.45)";
 for(i=0;i<3;i++){X.beginPath();X.ellipse(minX+wd*(.25+.12*i),minY+(maxY-minY)*(.28+.08*i),wd*.07,wd*.02,-.3,0,6.283);X.fill()}
 p=Pp(pd.c-pd.rad*.2,pd.r-pd.rad*.2);
 X.strokeStyle="rgba(220,255,250,.3)";X.lineWidth=1;
 for(i=1;i<=2;i++){X.beginPath();X.ellipse(p[0],p[1],wd*(.12*i),wd*(.05*i),0,0,6.283);X.stroke()}
 X.restore();
 // 7. lily pads with a small shadow under each, some with a pink flower
 pd.pads.forEach(function(v){
  p=Pp(pd.c+v[0],pd.r+v[1]);
  X.fillStyle="rgba(4,14,6,.35)";X.beginPath();X.ellipse(p[0]+2,p[1]+3,wd*v[2],wd*v[2]*.5,0,0,6.283);X.fill();
  X.fillStyle="#2f7a34";X.beginPath();X.ellipse(p[0],p[1],wd*v[2],wd*v[2]*.5,0,.35,6.2);X.lineTo(p[0],p[1]);X.fill();
  X.fillStyle="#4fa84c";X.beginPath();X.ellipse(p[0],p[1]-wd*v[2]*.1,wd*v[2]*.6,wd*v[2]*.25,0,0,6.283);X.fill();
  if(v[3]){X.fillStyle="#ff8fd0";X.beginPath();X.arc(p[0],p[1]-wd*v[2]*.2,wd*.02,0,6.283);X.fill()}});
 // 8. reeds standing on the bank (in front of the water)
 X.strokeStyle="#5f9a44";X.lineWidth=Math.max(1,wd*.01);X.beginPath();
 for(i=0;i<rim.length;i+=3){
  z=rim[i];q=wd*(.05+((i*37+pd.seed)%7)*.01);
  X.moveTo(z[0],z[1]);X.lineTo(z[0]-q*.3,z[1]-q);
  X.moveTo(z[0]+wd*.01,z[1]);X.lineTo(z[0]+q*.2,z[1]-q*.8)}
 X.stroke()}

// Paint the back jungle: forest floor under the sand, ground scatter, ponds, then plants (far to near)
function jungleOverlay(P){
 var L=jgLayout(P),key=L.c0+","+L.c1+","+L.r0+","+L.r1+","+P.length,
  x0=VW.x0-260,x1=VW.x1+260,y0=VW.y0-260,y1=VW.y1+260,i,it,p,lod=LOD>1,far=-600;
 if(!JG||JG.key!==key){JG={key:key,list:jgBuild(L),ponds:jgPonds(L),deco:jgDecor(L)};JG.wild=wcBuild(L,JG.ponds)}
 // the back area, drawn 2 tiles under the sand so no dark seam shows at the shore
 X.save();
 X.beginPath();
 [[far,far],[L.c1+2,far],[L.c1+2,L.r0],[L.c0,L.r0],[L.c0,L.r1+2],[far,L.r1+2]].forEach(function(q,j){
  var z=Pp(q[0],q[1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])});
 X.closePath();X.clip();
 X.fillStyle="#163f1c";X.fillRect(x0,y0,x1-x0,y1-y0);
 if(!lod){
  X.fillStyle=jgFloorTex();X.fillRect(x0,y0,x1-x0,y1-y0)}     // forest floor (not when far out)
 X.restore();
 if(!lod){
  for(i=0;i<JG.deco.length;i++)if(JG.deco[i].kind!=="patch")jgDrawDecor(JG.deco[i])}   // tufts, logs, branches, rocks, litter
 // ponds (on the floor, under the plants)
 for(i=0;i<JG.ponds.length;i++){
  p=Pp(JG.ponds[i].c,JG.ponds[i].r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;
  jgPond(JG.ponds[i])}
 // plants (only the ones on screen, and none standing in a pond)
 wcStep();var wcl=lod?[]:wcList(),wj=0;
 for(i=0;i<JG.list.length;i++){
  it=JG.list[i];
  while(wj<wcl.length&&wcl[wj].c+wcl[wj].r<=it.c+it.r){wcDraw(wcl[wj],x0,x1,y0,y1);wj++}
  p=Pp(it.c,it.r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;
  if(lod&&JG_BIG.indexOf(it.t)<0)continue;     // zoomed far out: big trees only
  if(it.md<JG_REACH)continue;                   // near the shore: drawn later by jgFringe() (none with JG_REACH=0)
  if(jgInPond(it.c,it.r,JG.ponds))continue;
    if(wcInMeadow(it.c,it.r))continue;
  jgDraw(it)}
 while(wj<wcl.length){wcDraw(wcl[wj],x0,x1,y0,y1);wj++}}

// ===== TREE WALL along the white beach edge =====
// A straight row of trees that stands on the boundary between the white sand and the dark green jungle.
// Drawn AFTER the sand (from jgFringe), so the trunks sit right on the edge like a wall.
var JG_WALL_IN=1.2;                       // how far inside the jungle the trunks stand (tiles from the straight edge)
var JG_WALL_STEP=2.0;                     // spacing between trees along the edge (tiles). Smaller = denser wall
var JG_WALL_RUN=160;                      // how far along the edge the wall reaches (tiles)
var JG_WALL_TYPES=["oak","broad","palm","tall"];   // tree types used in the wall

// build the wall once per land layout: a straight line of trees along the left and right edges
function jgWall(L){
 var rn=mk(2024),list=[],i,n=Math.ceil(JG_WALL_RUN/JG_WALL_STEP),u,t;
 // left edge: runs along r = L.r1 (jungle is above it), from the corner out to the left
 for(i=0;i<n;i++){
  u=L.c0-1-i*JG_WALL_STEP;
  t=JG_WALL_TYPES[Math.floor(rn()*JG_WALL_TYPES.length)];
  list.push({t:t,c:u+(rn()-.5)*.3,r:L.r1-JG_WALL_IN+(rn()-.5)*.2,s:.92+rn()*.16,k:Math.floor(rn()*3),f:rn()<.5})}
 // right edge: runs along c = L.c1 (jungle is to its left), from the corner upward
 for(i=0;i<n;i++){
  u=L.r0-1-i*JG_WALL_STEP;
  t=JG_WALL_TYPES[Math.floor(rn()*JG_WALL_TYPES.length)];
  list.push({t:t,c:L.c1-JG_WALL_IN+(rn()-.5)*.2,r:u+(rn()-.5)*.3,s:.92+rn()*.16,k:Math.floor(rn()*3),f:rn()<.5})}
 // far trees first, near trees last (same order rule as the plants)
 list.sort(function(a,b){return(a.c+a.r)-(b.c+b.r)});
 return list}

// draw the wall trees that are on screen
function jgWallDraw(list){
 var i,it,p,x0=VW.x0-260,x1=VW.x1+260,y0=VW.y0-260,y1=VW.y1+260;
 for(i=0;i<list.length;i++){
  it=list[i];
  p=Pp(it.c,it.r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;
  jgDraw(it)}}

// plants and the tree wall drawn AFTER the sand (called from shore-extend.js)
function jgFringe(){
 if(!JG||LOD>1)return;
 var i,it,p,x0=VW.x0-260,x1=VW.x1+260,y0=VW.y0-260,y1=VW.y1+260;
 // the tree wall: built once per land layout, then reused
 if(!JG.wall||JG.wallKey!==JG.key){JG.wall=jgWall(jgLayout(G.P));JG.wallKey=JG.key}
 jgWallDraw(JG.wall);
 // near-shore plants (none while JG_REACH=0)
 for(i=0;i<JG.list.length;i++){
  it=JG.list[i];
  if(it.md>=JG_REACH)continue;
  p=Pp(it.c,it.r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;
  if(jgInPond(it.c,it.r,JG.ponds))continue;
  jgDraw(it)}}
  // temporary test: draws a red dot where each wall tree should be
function jgWallDraw(list){
 var i,it,p;
 for(i=0;i<list.length;i++){
  it=list[i];
  p=Pp(it.c,it.r);
  X.fillStyle="red";X.beginPath();X.arc(p[0],p[1],5,0,6.283);X.fill()}}
// ===== TREE WALL + SCATTERED TREES NEAR THE WHITE BEACH =====
// Called from shore-extend_1.js after the sand is drawn. Both the straight wall and the scattered
// trees stand in the strip next to the beach, so the bare area near the shore is filled
// without putting anything on the beach itself.
var JG_WALL_IN=0.2;                                  // wall trunks: 0.2 tiles inside the jungle (on the edge)
var JG_WALL_STEP=1.4;                                // spacing of the wall (tiles). Smaller = denser
var JG_WALL_RUN=180;                                 // how far along each edge the wall reaches (tiles)
var JG_WALL_TYPES=["oak","broad","palm","tall"];     // tree types in the wall
var JG_NEAR_DEPTH=14;                                // scattered trees stand 1..14 tiles from the beach edge (was 12)
var JG_NEAR_STEP=1.5;                                // spacing along the edge (was 2.6): more trees per length
var JG_NEAR_KEEP=0.95;                               // share of slots that get a tree (was 0.6): almost every slot
var JG_NEAR_TYPES=["palmY","broad","sapling","tall","palm","bushBig"];   // types for the scattered trees
var JG_WALL_CACHE=null;                              // built list, rebuilt only when the land layout changes
var JG_WALL_KEY="";

// build the wall and the scattered trees once per land layout
function jgWallBuild(L){
 var rn=mk(2024),list=[],i,n=Math.ceil(JG_WALL_RUN/JG_WALL_STEP),
  m=Math.ceil(JG_WALL_RUN/JG_NEAR_STEP),u,t,md;

 // 1. the wall: a straight row of trunks standing on the edge
 // left edge: along r = L.r1, running out to the left
 for(i=0;i<n;i++){
  u=L.c0-1-i*JG_WALL_STEP;
  t=JG_WALL_TYPES[Math.floor(rn()*JG_WALL_TYPES.length)];
  list.push({t:t,c:u+(rn()-.5)*.25,r:L.r1-JG_WALL_IN,s:.95+rn()*.1,k:Math.floor(rn()*3),f:rn()<.5})}
 // right edge: along c = L.c1, running up
 for(i=0;i<n;i++){
  u=L.r0-1-i*JG_WALL_STEP;
  t=JG_WALL_TYPES[Math.floor(rn()*JG_WALL_TYPES.length)];
  list.push({t:t,c:L.c1-JG_WALL_IN,r:u+(rn()-.5)*.25,s:.95+rn()*.1,k:Math.floor(rn()*3),f:rn()<.5})}

 // 2. scattered trees in the strip between the wall and the clear zone (both shores)
 // left edge
 for(i=0;i<m;i++){
  if(rn()>JG_NEAR_KEEP)continue;
  u=L.c0-1-i*JG_NEAR_STEP+(rn()-.5)*JG_NEAR_STEP;
  md=1+rn()*(JG_NEAR_DEPTH-1);
  t=JG_NEAR_TYPES[Math.floor(rn()*JG_NEAR_TYPES.length)];
  list.push({t:t,c:u,r:L.r1-md,s:.8+rn()*.3,k:Math.floor(rn()*3),f:rn()<.5})}
 // right edge
 for(i=0;i<m;i++){
  if(rn()>JG_NEAR_KEEP)continue;
  u=L.r0-1-i*JG_NEAR_STEP+(rn()-.5)*JG_NEAR_STEP;
  md=1+rn()*(JG_NEAR_DEPTH-1);
  t=JG_NEAR_TYPES[Math.floor(rn()*JG_NEAR_TYPES.length)];
  list.push({t:t,c:L.c1-md,r:u,s:.8+rn()*.3,k:Math.floor(rn()*3),f:rn()<.5})}

 // far trees first, near trees last
 list.sort(function(a,b){return(a.c+a.r)-(b.c+b.r)});
 return list}

// draw the wall and the scattered trees (called once per frame from shore-extend_1.js)
function jgWallNow(){
 var L=jgLayout(G.P),key=L.c0+","+L.c1+","+L.r0+","+L.r1,i;
 if(!JG_WALL_CACHE||JG_WALL_KEY!==key){JG_WALL_CACHE=jgWallBuild(L);JG_WALL_KEY=key}
 for(i=0;i<JG_WALL_CACHE.length;i++){
  var it=JG_WALL_CACHE[i],p=Pp(it.c,it.r);
  if(p[0]<VW.x0-260||p[0]>VW.x1+260||p[1]<VW.y0-260||p[1]>VW.y1+260)continue;
  if(LOD>1&&(it.t==="sapling"||it.t==="bushBig"))continue;
  jgDraw(it)}}
 // ===== WILD COWS (herds in jungle meadows) =====
// A few herds live in grassy clearings in the back jungle. Cows are drawn live (not cached) so they can walk, graze and swing the tail.
// The cow picture is copied from drawCow in cow-shed-dialog.js. Only the size and the position are different.
var WC_HERDS=6;        // number of meadows (one herd each)
var WC_R=5;            // herd area radius in tiles (trees are cleared inside it)
var WC_RANGE=70;       // how far from your land (tiles) the meadows may be
var WC_SCALE=0.52;     // cow size. The cow in the shed is 1.0. Smaller = smaller cow in the jungle
var WC_SPEED=0.45;     // walking speed in tiles per second
var WC_PAL=COW_PAL; // shared list, see core/05-cow-colors.js
var WC_T=0;            // last frame time (for smooth movement)

// make the meadows and the herds once per land layout (called from jungleOverlay)
// ---- wild cow placement: single cows scattered over the whole back jungle ----
var WC_COUNT=300;      // how many wild cows in total
var WC_SHOW=150;       // how many of those 300 spots show a cow. The other spots (WC_COUNT - WC_SHOW) get a horse instead
var WC_SPARE=60;       // spare wild cows: each catch sends one back 24 h later (numbers 300 and up)
// the color of wild cow number i (same formula as wildPalIdx_ in the back end)
function wcPalIdx(i){var v=Math.sin((i+1)*12.9898)*43758.5453;return Math.floor((v-Math.floor(v))*WC_PAL.length)}
var WC_GAP=2.0;        // no tree, bush or plant closer than this many tiles around a cow
var WC_FRONT_X=3;      // a tree standing in front of a cow must not cover it: sideways reach (tiles)
var WC_FRONT_Y=5;      // ...and how far in front the tree can be (tiles)
var WC_APART=2.8;      // minimum distance between two cows (tiles)
var WC_SHRINK=0;    // how much of each plant picture's edge counts as empty (0 = strict, bigger = more cows fit)
var WC_SOFT=["bushBig","bushSmall","fern","orchid","vine"];   // low plants: removed around a cow instead of blocking it
function wcBuild(L,ponds){
 var rn=mk(808),W={meadows:[],cows:[]},tries,c,r,md,ok,k,it,q,sp,cw,list=JG.list,deco=JG.deco,
  grid={},GS=120,gk,i,j,gi,gj,cell,p,px,py,sz,s,cp,hw=40*WC_SCALE*1.1,hu=64*WC_SCALE*1.1,hd=6,
  pl,L1,R1,T1,B1,mx,my;
 // 1. screen box of every plant picture, stored in a grid of 120px cells
 for(k=0;k<list.length;k++){
  it=list[k];if(WC_SOFT.indexOf(it.t)>=0)continue;sz=JSIZE[it.t];s=it.s;p=Pp(it.c,it.r);
  mx=(sz[0]*s)*WC_SHRINK;my=(sz[1]*s)*WC_SHRINK;
  mx=(Math.max(sz[2],sz[0]-sz[2])+14)*s-mx;                    // half width, with the margin, same for a mirrored plant
  it.bx0=p[0]-mx;it.bx1=p[0]+mx;                               // left and right edge
  it.by0=p[1]-(sz[3]+14)*s+my;it.by1=p[1]+(sz[1]-sz[3]+14)*s-my;   // top and bottom edge
  gi=Math.floor(p[0]/GS);gj=Math.floor(p[1]/GS);
  for(i=Math.floor(it.bx0/GS);i<=Math.floor(it.bx1/GS);i++)
   for(j=Math.floor(it.by0/GS);j<=Math.floor(it.by1/GS);j++){gk=i+","+j;(grid[gk]||(grid[gk]=[])).push(it)}}
 // 2. try random spots; keep only spots where nothing overlaps the cow picture
 for(tries=0;tries<200000&&W.cows.length<WC_COUNT+WC_SPARE;tries++){
  c=L.c0-JG_DEPTH+rn()*(L.c1-L.c0+JG_DEPTH+8);
  r=L.r0-JG_DEPTH+rn()*(L.r1-L.r0+JG_DEPTH+8);
  if(!jgBack(c,r,L))continue;
  md=jgEdgeD(c,r,L);
  if(md<JG_CLEAR+3)continue;                                  // away from the beach and the tree wall
  ok=true;
  for(k=0;k<ponds.length&&ok;k++)if(Math.hypot(ponds[k].c-c,ponds[k].r-r)<ponds[k].rad*1.4+2)ok=false;
  for(k=0;k<W.cows.length&&ok;k++)if(Math.hypot(W.cows[k].c-c,W.cows[k].r-r)<WC_APART)ok=false;
  for(k=0;k<deco.length&&ok;k++)if(Math.hypot(deco[k].c-c,deco[k].r-r)<1.5)ok=false;   // rocks, logs, branches, tufts
  if(!ok)continue;
  cp=Pp(c,r);
  L1=cp[0]-hw-12;R1=cp[0]+hw+12;T1=cp[1]-hu-8;B1=cp[1]+hd+6;   // the cow picture box, with a small safety border
  gi=Math.floor(cp[0]/GS);gj=Math.floor(cp[1]/GS);
  for(i=gi-1;i<=gi+1&&ok;i++)for(j=gj-1;j<=gj+1&&ok;j++){
   cell=grid[i+","+j];if(!cell)continue;
   for(k=0;k<cell.length;k++){
    it=cell[k];
    if(L1<it.bx1&&R1>it.bx0&&T1<it.by1&&B1>it.by0){ok=false;break}}}   // any plant picture touches the cow
  if(!ok)continue;
  sp=[];for(k=0;k<4;k++)sp.push([-24+rn()*50,-54+rn()*26,5+rn()*7,4+rn()*5,rn()*3]);
  q=rn()<.4;
  cw={c:c,r:r,hc:c,hr:r,tc:0,tr:0,dir:rn()<.5?-1:1,st:q?"graze":"idle",t:rn()*3,
   ph:rn()*6,hd:q?1:0,tp:rn()*6,z:rn()<.15?.55:.92+rn()*.16,sp:sp,pal:(rn(),WC_PAL[wcPalIdx(W.cows.length)]),n:W.cows.length};
  W.cows.push(cw)}
 // ---- wild horses: they stand on the spots of cow number WC_SHOW up to WC_COUNT-1. Those cows stay hidden, so the cow numbers and the catch system do not change ----
 var rh=mk(909),hn=0,hq,hs;
 for(k=WC_SHOW;k<WC_COUNT&&k<W.cows.length&&hn<WH_COUNT;k++){
  hs=W.cows[k];hq=rh();
  W.cows.push({c:hs.c,r:hs.r,hc:hs.c,hr:hs.r,tc:0,tr:0,dir:rh()<.5?-1:1,st:"idle",t:0,ph:0,hd:0,tp:rh()*6,z:rh()<WH_FOAL?.62:.94+rh()*.14,sp:[],pal:WC_PAL[0],
   h:1,hid:hn,hp:(hn<WH_PAL.length||rh(),whPalIdx(hn)),hpose:hq<.55?0:hq<.85?1:2,hyaw:Math.floor(rh()*3),hlv:Math.floor(rh()*4)});   // every colour is used at least once
  hn++}
 // remove every low plant whose picture touches a cow, so each cow stands on plain ground
 var cps=W.cows.map(function(cw2){return Pp(cw2.c,cw2.r)});
 JG.list=list.filter(function(t){
  var q,sz2,s2,hx,i,y0b,y1b;
  if(WC_SOFT.indexOf(t.t)<0)return true;
  q=Pp(t.c,t.r);sz2=JSIZE[t.t];s2=t.s;hx=(Math.max(sz2[2],sz2[0]-sz2[2])+14)*s2+hw+12;
  y0b=q[1]-(sz2[3]+14)*s2;y1b=q[1]+(sz2[1]-sz2[3]+14)*s2;
  for(i=0;i<cps.length;i++){
   if(Math.abs(q[0]-cps[i][0])<hx&&y0b<cps[i][1]+hd+6&&y1b>cps[i][1]-hu-8)return false}
  return true});
 return W}

// move the cows (once per frame)
function wcStep(){return;
 var n=performance.now(),dt=WC_T?Math.min(.05,(n-WC_T)/1000):0,W=JG&&JG.wild,i,c,dx,dy,d,s,q,v,a,rr;
 WC_T=n;if(!W||!dt)return;
 for(i=0;i<W.cows.length;i++){
  c=W.cows[i];c.t-=dt;
  if(c.st==="walk"){
   dx=c.tc-c.c;dy=c.tr-c.r;d=Math.hypot(dx,dy);
   if(d<.12){c.st="idle";c.t=1.5+Math.random()*3}
   else{
    s=WC_SPEED*(c.z<.7?1.25:1)*dt;if(s>d)s=d;
    c.c+=dx/d*s;c.r+=dy/d*s;
    q=Pp(c.c+dx/d,c.r+dy/d)[0]-Pp(c.c,c.r)[0];            // which way the cow goes on the screen
    if(q>.5)c.dir=1;else if(q<-.5)c.dir=-1;
    c.ph+=dt*5.4}}
  else if(c.t<=0){
   v=Math.random();
   if(v<.4){c.st="walk";a=Math.random()*6.283;rr=Math.random()*(WC_R-1.5);c.tc=c.hc+Math.cos(a)*rr;c.tr=c.hr+Math.sin(a)*rr}
   else if(v<.8){c.st="graze";c.t=3+Math.random()*4}
   else{c.st="idle";c.t=2+Math.random()*3}}
  c.hd+=((c.st==="graze"?1:0)-c.hd)*Math.min(1,dt*4)}}

// cows sorted far to near (so they can be mixed in with the trees)
function wcList(){
 var W=JG&&JG.wild;
 return W?W.cows.filter(wcShown).sort(function(a,b){return(a.c+a.r)-(b.c+b.r)}):[]}
// is this wild cow in the jungle now? caught cows are hidden; a spare comes back 24 h after its catch
function wcShown(c){
 var w=(X&&X.canvas&&X.canvas.id==="vCanvas")?V:S,k;
 if(c.h){var hr=w&&w.wh&&w.wh.r&&w.wh.r[c.hid];return !(hr&&hr>nowT())}   // a caught wild horse is hidden until its 24 hours pass
 if(!w||!w.wc)return c.n<WC_SHOW;
 if(w.wc.c.indexOf(c.n)>=0)return false;
 if(c.n<WC_COUNT)return c.n<WC_SHOW;
 k=c.n-WC_COUNT;return !!w.wc.rs[k]&&w.wc.rs[k].at<=nowT()}
// a tap on a wild cow: returns true if a wild cow was tapped
function wcTap(cv,e){
 var p=ptr(cv,e),best=null,bd=1e9;
 wcList().forEach(function(c){var q=Pp(c.c,c.r),k=(c.h?WH_SCALE:WC_SCALE)*c.z,hw=Math.max(c.h?30:22,(c.h?70:44)*k),up=Math.max(c.h?46:34,(c.h?110:84)*k),d;
  if(Math.abs(p[0]-q[0])<hw&&p[1]>q[1]-up&&p[1]<q[1]+14){d=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);if(d<bd){bd=d;best=c}}});
 if(!best)return false;
 if(best.h)whAsk(best.hid);else wcAsk(best.n);return true}
function wcAsk(n){
 infoDlg("\uD83D\uDC04","Catch this wild cow?","It goes into your barn as a Wild Cow. A new wild cow comes back to the jungle 24 hours later.",["\u26AA 30 white fruits","You have: "+(S.wf||0)],function(){wcCatch(n)},"Catch")}
function wcCatch(n){
 if((S.wf||0)<30){toast("A wild cow costs 30 white fruits. You have "+(S.wf||0)+".");return}
 busyShow("Catching the wild cow...");
 flush(function(){call("farmCatchWild",[TOKEN,n],function(s){if(!Q.length&&!busy)S=s;paint();drawAll();busyHide();toast("\uD83D\uDC04 Wild Cow is in your barn!")},function(m){busyHide();toast(m)})})}

 // ---- catch a wild horse (same steps as the wild cow) ----
function whAsk(n){
 infoDlg("\uD83D\uDC0E","Catch this wild horse?","It goes into your barn as a Wild Horse and keeps its color. The same horse comes back to the jungle "+WH_BACK_H+" hours later.",["\u26AA "+WH_COST+" white fruits","You have: "+(S.wf||0)],function(){whCatch(n)},"Catch")}
function whCatch(n){
 if((S.wf||0)<WH_COST){toast("A wild horse costs "+WH_COST+" white fruits. You have "+(S.wf||0)+".");return}
 busyShow("Catching the wild horse...");
 flush(function(){call("farmCatchWildHorse",[TOKEN,n],function(s){if(!Q.length&&!busy)S=s;paint();drawAll();busyHide();toast("\uD83D\uDC0E Wild Horse is in your barn!")},function(m){busyHide();toast(m)})})}
// is a tile point inside a meadow? (trees are not drawn there)
function wcInMeadow(c,r){
 var W=JG&&JG.wild,i,m,q=WC_R*1.3;
 if(!W)return false;
 for(i=0;i<W.meadows.length;i++){m=W.meadows[i];if((c-m.c)*(c-m.c)+(r-m.r)*(r-m.r)<q*q)return true}
 return false}

// draw the grass of every meadow (3 soft layers, under the cows)
function wcMeadows(){
 var W=JG&&JG.wild,i,m,p,k,a,q,x0=VW.x0-260,x1=VW.x1+260,y0=VW.y0-260,y1=VW.y1+260;
 if(!W)return;
 for(i=0;i<W.meadows.length;i++){
  m=W.meadows[i];p=Pp(m.c,m.r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;
  [[1.15,"rgba(70,130,50,.28)"],[.95,"rgba(100,165,65,.38)"],[.62,"rgba(130,190,80,.38)"]].forEach(function(ly){
   X.beginPath();
   for(k=0;k<20;k++){a=k/20*6.283;q=Pp(m.c+Math.cos(a)*WC_R*ly[0]*(1+m.w[k]),m.r+Math.sin(a)*WC_R*ly[0]*(1+m.w[k]));k?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1])}
   X.closePath();X.fillStyle=ly[1];X.fill()})}}

// draw one wild cow if it is on screen
function wcDraw(c,x0,x1,y0,y1){
 var p=Pp(c.c,c.r),k=WC_SCALE*c.z,g;
 if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)return;
 if(c.h){whDraw(c,p);return}      // a wild horse: drawn by whDraw()
 // plain dark green ground under the cow (same colour as the jungle base), soft edge
 X.save();X.translate(p[0],p[1]-10*k);X.scale(1,.55);
 g=X.createRadialGradient(0,0,0,0,0,110*k);
 g.addColorStop(0,"rgba(22,63,28,1)");g.addColorStop(.65,"rgba(22,63,28,.95)");g.addColorStop(1,"rgba(22,63,28,0)");
 X.fillStyle=g;X.beginPath();X.arc(0,0,110*k,0,7);X.fill();X.restore();
 wcCow({x:p[0],y:p[1],dir:c.dir,st:c.st,ph:c.ph,hd:c.hd,tp:c.tp,sp:c.sp,pal:c.pal},performance.now()/1000,k)}

// the cow picture: copied from drawCow (cow-shed-dialog.js). cx = the current canvas X, k = size
function wcCow(c,t,k){
 var cx=X,wk=c.st==="walk",nA=.27+c.hd*.8,nL=26+c.hd*7.5,na=Math.cos(nA),nb=Math.sin(nA),hx=20+na*nL,hy=-46+nb*nL,P=c.pal,bob=wk?Math.sin(c.ph*2)*1.1:Math.sin(t*1.7+c.tp)*.3,br=1+Math.sin(t*1.9+c.tp)*.012,tw=Math.sin(t*2.4+c.tp)*5,ch=c.st==="idle"?Math.sin(t*9+c.tp):c.st==="graze"?Math.sin(t*7+c.tp)*1.4:0,fl=Math.max(0,Math.sin(t*.9+c.tp*3)-.88)*9,g,j;
 function rg(h,al){return"rgba("+parseInt(h.substr(1,2),16)+","+parseInt(h.substr(3,2),16)+","+parseInt(h.substr(5,2),16)+","+al+")"}
 function hs(n){var v=Math.sin(n*12.9898)*43758.5453;return v-Math.floor(v)}
 function leg(hx2,ph,far,hind){var s=wk?Math.sin(ph):0,l=wk?Math.max(0,Math.cos(ph))*5:0,kx=hx2+(hind?-3:2)+s*5,ky=-15-l*.4,fx2=hx2+(hind?-1:1)+s*9,fy=-1.5-l;
  cx.lineCap="round";cx.lineJoin="round";cx.strokeStyle=P.m;cx.lineWidth=hind?8.6:7.4;cx.beginPath();cx.moveTo(hx2,-30);cx.lineTo(kx,ky);cx.stroke();
  cx.lineWidth=4.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx2,fy-3);cx.stroke();
  cx.strokeStyle="rgba(50,38,26,.28)";cx.lineWidth=3;cx.beginPath();cx.moveTo(hx2+2,-28);cx.lineTo(kx+1.6,ky);cx.lineTo(fx2+1.4,fy-3);cx.stroke();
  cx.fillStyle="#2b211b";cx.beginPath();cx.moveTo(fx2-3.2,fy-4);cx.lineTo(fx2+3.2,fy-4);cx.lineTo(fx2+4.2,fy+1.8);cx.lineTo(fx2-4.2,fy+1.8);cx.closePath();cx.fill();
  cx.fillStyle="rgba(255,255,255,.18)";cx.fillRect(fx2-2.4,fy-3.6,1.6,3);
  if(far){cx.strokeStyle="rgba(30,22,14,.4)";cx.lineWidth=hind?8.6:7.4;cx.beginPath();cx.moveTo(hx2,-30);cx.lineTo(kx,ky);cx.stroke();cx.lineWidth=4.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx2,fy-3);cx.stroke()}}
 function spot(s){var n=18,i,a,r,x,y;cx.beginPath();for(i=0;i<=n;i++){a=i/n*6.2832;r=1+.3*Math.sin(3*a+s[4])+.18*Math.sin(5*a+s[0]);x=s[0]+Math.cos(a+s[4])*s[2]*1.7*r;y=s[1]+Math.sin(a+s[4])*s[3]*1.5*r;i?cx.lineTo(x,y):cx.moveTo(x,y)}cx.closePath();cx.fill();cx.stroke()}
 cx.save();cx.translate(c.x,c.y+bob*k);cx.scale(c.dir*k,k);
 cx.save();cx.translate(5,1-bob);cx.scale(1,.17);g=cx.createRadialGradient(0,0,2,0,0,48);g.addColorStop(0,"rgba(0,0,0,.45)");g.addColorStop(1,"rgba(0,0,0,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,48,0,7);cx.fill();cx.restore();
 leg(-21,c.ph+Math.PI,1,1);leg(21,c.ph,1,0);
 cx.strokeStyle=P.m;cx.lineWidth=2.8;cx.lineCap="round";cx.beginPath();cx.moveTo(-34,-51);cx.bezierCurveTo(-41,-46,-40+tw*.4,-38,-38+tw,-24);cx.stroke();
 cx.strokeStyle="rgba(40,30,20,.3)";cx.lineWidth=1;cx.beginPath();cx.moveTo(-33,-51);cx.bezierCurveTo(-40,-46,-39+tw*.4,-38,-37+tw,-24);cx.stroke();
 cx.fillStyle=P.s;cx.beginPath();cx.ellipse(-38+tw,-20,3,6.5,tw*.03,0,7);cx.fill();cx.strokeStyle=rg(P.s,.7);cx.lineWidth=.8;cx.beginPath();cx.moveTo(-38+tw,-15);cx.lineTo(-38+tw*1.2,-12);cx.moveTo(-39+tw,-16);cx.lineTo(-40+tw*1.2,-13);cx.stroke();
 cx.beginPath();cx.moveTo(18,-56);cx.bezierCurveTo(30,-60,hx-3*na+9*nb-10*na,hy-3*nb-9*na-10*nb,hx-3*na+9*nb,hy-3*nb-9*na);cx.lineTo(hx-3*na-9*nb,hy-3*nb+9*na);cx.bezierCurveTo(hx-3*na-9*nb-9*na,hy-3*nb+9*na-9*nb,24,-30,22,-24);cx.lineTo(16,-30);cx.closePath();
 g=cx.createLinearGradient(0,-60,0,-26);g.addColorStop(0,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
 cx.save();cx.clip();cx.fillStyle="rgba(60,45,30,.18)";cx.beginPath();cx.ellipse(hx-8,hy+8,12,5,.5,0,7);cx.fill();cx.strokeStyle="rgba(60,45,30,.22)";cx.lineWidth=.9;cx.beginPath();cx.moveTo(26,-33);cx.quadraticCurveTo(34,-30,hx-6,hy+9);cx.moveTo(28,-38);cx.quadraticCurveTo(36,-35,hx-4,hy+4);cx.stroke();cx.restore();
 cx.save();cx.translate(0,-22);cx.scale(1,br);cx.translate(0,22);
 cx.beginPath();cx.moveTo(-34,-50);cx.bezierCurveTo(-32,-57,-25,-59,-18,-57);cx.bezierCurveTo(-8,-54,6,-55,16,-58);cx.bezierCurveTo(26,-60,33,-55,36,-46);cx.bezierCurveTo(39,-36,34,-26,27,-23);cx.bezierCurveTo(18,-19,2,-20,-12,-21);cx.bezierCurveTo(-24,-21,-34,-26,-36,-37);cx.bezierCurveTo(-37,-42,-36,-47,-34,-50);cx.closePath();
 g=cx.createLinearGradient(0,-60,0,-20);g.addColorStop(0,P.m);g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
 cx.save();cx.clip();cx.fillStyle=P.s;cx.strokeStyle=rg(P.s,.22);cx.lineWidth=1.6;cx.lineJoin="round";for(j=0;j<c.sp.length;j++)spot(c.sp[j]);
 cx.strokeStyle="rgba(60,45,30,.11)";cx.lineWidth=.8;cx.beginPath();for(j=0;j<80;j++){var fx0=-36+hs(j)*74,fy0=-60+hs(j+100)*40;cx.moveTo(fx0,fy0);cx.lineTo(fx0+4,fy0+1.4)}cx.stroke();
 g=cx.createLinearGradient(0,-60,0,-19);g.addColorStop(0,"rgba(255,255,255,.14)");g.addColorStop(.3,"rgba(255,255,255,0)");g.addColorStop(.7,"rgba(60,45,30,.2)");g.addColorStop(1,"rgba(40,28,18,.6)");cx.fillStyle=g;cx.fillRect(-40,-62,82,44);
 g=cx.createLinearGradient(-38,0,38,0);g.addColorStop(0,"rgba(40,28,18,.34)");g.addColorStop(.22,"rgba(0,0,0,0)");g.addColorStop(.78,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(40,28,18,.3)");cx.fillStyle=g;cx.fillRect(-40,-62,82,44);
 [[-19,-48,13,8],[20,-47,11,9]].forEach(function(h){cx.save();cx.translate(h[0],h[1]);cx.scale(h[2],h[3]);g=cx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,1,0,7);cx.fill();cx.restore()});
 cx.strokeStyle="rgba(50,38,26,.22)";cx.lineWidth=1.1;cx.beginPath();cx.moveTo(-31,-48);cx.bezierCurveTo(-24,-54,-14,-53,-6,-51);cx.moveTo(22,-50);cx.bezierCurveTo(26,-44,26,-36,22,-30);cx.stroke();
 cx.restore();
 cx.strokeStyle="rgba(40,30,20,.4)";cx.lineWidth=1.2;cx.beginPath();cx.moveTo(-34,-50);cx.bezierCurveTo(-32,-57,-25,-59,-18,-57);cx.bezierCurveTo(-8,-54,6,-55,16,-58);cx.bezierCurveTo(26,-60,33,-55,36,-46);cx.stroke();
 cx.restore();
 g=cx.createLinearGradient(0,-24,0,-14);g.addColorStop(0,"#eab0a8");g.addColorStop(1,"#c98780");cx.fillStyle=g;cx.beginPath();cx.ellipse(-4,-20,8,5.4,0,0,Math.PI);cx.fill();cx.fillStyle="#d48f89";[-8,-1.5].forEach(function(u){cx.beginPath();cx.ellipse(u,-15.5,1.5,2.6,0,0,7);cx.fill()});
 leg(-25,c.ph,0,1);leg(15,c.ph+Math.PI,0,0);
 cx.save();cx.translate(hx,hy);cx.rotate(.3+c.hd*.88);
 g=cx.createLinearGradient(0,-9,0,9);g.addColorStop(0,P.m);g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;
 cx.beginPath();cx.moveTo(-9,-7);cx.bezierCurveTo(-4,-11,3,-10,9,-6);cx.bezierCurveTo(14,-4,19,-2,19,2);cx.bezierCurveTo(19,6,16,8,12,8);cx.bezierCurveTo(6,10,-2,10,-7,7);cx.bezierCurveTo(-11,4,-11,-3,-9,-7);cx.closePath();cx.fill();
 cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=.9;cx.stroke();
 cx.save();cx.clip();cx.fillStyle=P.s;cx.strokeStyle=rg(P.s,.4);cx.lineWidth=2;cx.beginPath();cx.ellipse(-3,-5,7,4.6,-.3,0,7);cx.fill();cx.stroke();
 g=cx.createLinearGradient(0,-10,0,10);g.addColorStop(0,"rgba(255,255,255,.16)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(40,28,18,.4)");cx.fillStyle=g;cx.fillRect(-12,-12,34,24);cx.restore();
 g=cx.createLinearGradient(0,-3,0,9);g.addColorStop(0,"#f0b9b1");g.addColorStop(1,"#c98a84");cx.fillStyle=g;cx.beginPath();cx.ellipse(15.5,2.4+ch*.45,5.4,5.5,0,0,7);cx.fill();
 cx.fillStyle="#8a4a48";cx.beginPath();cx.ellipse(18,.4,1.1,1.6,.3,0,7);cx.ellipse(18,4.6+ch*.3,1.1,1.6,-.3,0,7);cx.fill();
 cx.fillStyle="rgba(255,255,255,.55)";cx.beginPath();cx.ellipse(14.2,-.8,1.8,.9,-.4,0,7);cx.fill();
 cx.strokeStyle="rgba(90,45,40,.55)";cx.lineWidth=.8;cx.beginPath();cx.moveTo(11,6.4+ch*.5);cx.quadraticCurveTo(15,8.4+ch*.7,19,5.6+ch*.4);cx.stroke();
 cx.fillStyle="#3a2418";cx.beginPath();cx.ellipse(3.6,-3.4,2.3,1.9,0,0,7);cx.fill();cx.fillStyle="#fff";cx.beginPath();cx.arc(4.3,-4.1,.75,0,7);cx.fill();
 cx.strokeStyle="rgba(20,12,8,.75)";cx.lineWidth=1;cx.beginPath();cx.moveTo(1,-4.6);cx.quadraticCurveTo(3.6,-6.6,6.6,-4.2);cx.stroke();
 cx.strokeStyle="rgba(90,60,40,.4)";cx.lineWidth=.8;cx.beginPath();cx.moveTo(3.4,-1.2);cx.quadraticCurveTo(3.8,1.4,2.4,3);cx.stroke();
 cx.save();cx.translate(-8,-5.5);cx.rotate(-.5+Math.sin(t*3+c.tp)*.05-fl*.05);cx.fillStyle=P.s;cx.beginPath();cx.ellipse(-5,0,8,3.4,0,0,7);cx.fill();cx.fillStyle="#d89a94";cx.beginPath();cx.ellipse(-4.6,.2,5.4,1.7,0,0,7);cx.fill();cx.restore();
 cx.strokeStyle="#e9dec4";cx.lineWidth=2.6;cx.lineCap="round";cx.beginPath();cx.moveTo(-3.5,-9.5);cx.quadraticCurveTo(-5.5,-14,-1.5,-15);cx.stroke();cx.strokeStyle="rgba(120,100,70,.5)";cx.lineWidth=.8;cx.beginPath();cx.moveTo(-3,-10.5);cx.lineTo(-4.4,-13);cx.stroke();
 cx.fillStyle=P.s;cx.beginPath();cx.ellipse(-1,-10,4,2.2,.2,0,7);cx.fill();
 cx.restore();cx.restore()}

// ===== WILD HORSES of the jungle: realistic 3D horse (same model as horse-shed.js) drawn ONCE per colour/pose/angle into a cached picture =====
// The barn horses stay brown. Only the jungle horses use WH_PAL (all the natural horse colours and patterns).
var WH_COUNT=150;      // how many wild horses in the jungle (at most WC_COUNT - WC_SHOW)
var WH_SCALE=0.5;      // horse size (the wild cow is 0.52). Bigger number = bigger horse
var WH_APART=3.6;      // minimum distance between two horses (tiles)
var WH_FOAL=0.16;      // share of horses that are small foals
var WH_COST=30;        // white fruits to catch one wild horse (same number as WILD_HORSE_COST_ in the back end)
var WH_BACK_H=24;      // hours until a caught wild horse is back (shown in the question window only; the back end decides)
// color number of wild horse number n: the first 23 use each color once, the rest use this formula (same as wildHorsePal_ in the back end)
function whPalIdx(n){if(n<WH_PAL.length)return n;var v=Math.sin((n+1)*78.233)*43758.5453;return Math.floor((v-Math.floor(v))*WH_PAL.length)}
// colour sets: m = coat, k = mane and tail, n = skin of the nose, mz = muzzle colour, b = white blaze (1), sock = white socks (1),
// pat = pattern (pinto, piebald, app, blanket, dapple, roan, dun), pw = white of the patches / spots colour of the pattern
var WH_PAL=[
 {nm:"bay",          m:"#8d4f2b",k:"#1c120a",n:"#d9a08a"},
 {nm:"dark bay",     m:"#5e3220",k:"#120b07",n:"#b88070"},
 {nm:"black",        m:"#26221f",k:"#0c0a0a",n:"#6a5048",mz:"#3a322c"},
 {nm:"chestnut",     m:"#a5562b",k:"#9a4a22",n:"#d9a08a",b:1},
 {nm:"liver chestnut",m:"#4f2a1c",k:"#3e2016",n:"#b88070"},
 {nm:"flaxen chestnut",m:"#9b4f26",k:"#e6cf9c",n:"#d9a08a",b:1,sock:1},
 {nm:"palomino",     m:"#d9a850",k:"#f6ecd2",n:"#e8b8a0",b:1},
 {nm:"buckskin",     m:"#c99650",k:"#1c120a",n:"#c89a80"},
 {nm:"dun",          m:"#c4a373",k:"#2a1d12",n:"#c89a80",pat:"dun"},
 {nm:"grullo",       m:"#8f8a84",k:"#2c2a2a",n:"#9a8078",pat:"dun"},
 {nm:"seal brown",   m:"#3d261c",k:"#1a0f0b",n:"#c0906c",mz:"#9a6a48"},
 {nm:"champagne",    m:"#c8a77e",k:"#8a6a4a",n:"#e4b79c"},
 {nm:"silver dapple",m:"#6c4b3d",k:"#d4d1ca",n:"#a07868",pat:"dapple"},
 {nm:"dapple grey",  m:"#aeb3ba",k:"#6f7279",n:"#8a8480",mz:"#6a6a70",pat:"dapple"},
 {nm:"white grey",   m:"#f1efea",k:"#e4e1da",n:"#e6b8ac",mz:"#cfc9c2"},
 {nm:"cremello",     m:"#f1dcbc",k:"#faf0de",n:"#ebb4a4",b:1},
 {nm:"blue roan",    m:"#707683",k:"#17151a",n:"#6a5a58",pat:"roan",hc:"#2a2830"},
 {nm:"strawberry roan",m:"#b4694a",k:"#7a3a28",n:"#d9a08a",pat:"roan",hc:"#7a3a28"},
 {nm:"tobiano pinto",m:"#8d4f2b",k:"#1c120a",n:"#d9a08a",pat:"pinto",b:1,sock:1},
 {nm:"black and white",m:"#26221f",k:"#0c0a0a",n:"#c89a88",pat:"pinto",b:1,sock:1},
 {nm:"palomino pinto",m:"#d9a850",k:"#f6ecd2",n:"#e8b8a0",pat:"pinto",b:1,sock:1},
 {nm:"leopard appaloosa",m:"#f0e8d8",k:"#3a2c24",n:"#d9a08a",pat:"app",pw:"#3a2a22"},
 {nm:"blanket appaloosa",m:"#7a3e22",k:"#2a1a12",n:"#d9a08a",pat:"blanket",pw:"#3a2418"}
];
var WH=(function(){
 var PSN=.55,PCS=Math.sqrt(1-PSN*PSN),LGX=-.5,LGY=.8,LGZ=.45,LSX,LSY,HX=0,HY=0,HS=1,CA=1,SA=0,PN=0,PR=[],PX=0,PY=0,PD=0,RX=0,RY=0,pi,cx=null,
  LGN=Math.sqrt(LGX*LGX+LGY*LGY+LGZ*LGZ),FUR=[],FU=["rgba(30,10,0,.2)","rgba(255,228,190,.14)"],FW=.016,CACHE={},built=0,stamp=0,
  SW=240,SH=200,OX=120,OY=170,LY=0;
 LGX/=LGN;LGY/=LGN;LGZ/=LGN;LSX=LGX;LSY=-LGY*PCS+LGZ*PSN;pi=Math.sqrt(LSX*LSX+LSY*LSY);LSX/=pi;LSY/=pi;
 for(pi=0;pi<420;pi++)PR.push({t:0,d:0,x:0,y:0,rx:1,ry:1,th:0,hx:0,hy:0,c:null,x1:0,y1:0,x2:0,y2:0,w:1,ly:0});
 for(pi=0;pi<40;pi++)FUR.push({x:Math.cos(pi*2.4)*Math.sqrt((pi+.5)/40)*.82,y:Math.sin(pi*2.4)*Math.sqrt((pi+.5)/40)*.82,l:.06+(pi*7%5)*.012});
 function rgb3(a){var m;if(a.charAt(0)==="#"){m=parseInt(a.slice(1),16);return[m>>16,(m>>8)&255,m&255]}m=a.match(/\d+/g);return[+m[0],+m[1],+m[2]]}
 function mixc(a,b,f){var A=rgb3(a),B=rgb3(b);return"rgb("+((A[0]*(1-f)+B[0]*f)|0)+","+((A[1]*(1-f)+B[1]*f)|0)+","+((A[2]*(1-f)+B[2]*f)|0)+")"}
 function lum(a){var A=rgb3(a);return(A[0]+A[1]+A[2])/3}
 function cset(m,d,rim){return[mixc(m,"#ffffff",.3),mixc(m,"#fff2dc",.14),m,mixc(d,m,rim),1]}
 /* the horse colours for one palette entry */
 function mkP(D){var P={m:D.m,k:D.k,n:D.n,b:D.b||0,sock:D.sock||0,pat:D.pat||"",pw:D.pw||"#fbf8f2"},L=lum(D.m),d=L>170?mixc(D.m,"#6a5a4a",.42):mixc(D.m,"#1a0a02",.45),rim=L>170?.8:.97,q1,q2;
  P.d=d;P.c=cset(P.m,d,rim);P.c2=[mixc(P.m,d,.5),mixc(P.m,d,.6),mixc(d,P.m,.35),mixc(d,"#000000",.3),1];
  P.cb=P.c.slice();P.cb[5]=1;P.cm=[P.c[1],P.c[2],P.c[2],P.c[3],1,1];
  P.hc=D.hc?cset(D.hc,mixc(D.hc,"#000000",.4),.97):P.cb;
  q1=mixc(P.m,P.k,.74);q2=mixc(P.m,P.k,.88);
  P.lg=[mixc(q1,"#ffffff",.12),q1,q1,mixc(q1,"#000000",.4),1];P.lg2=[mixc(q2,"#ffffff",.1),q2,q2,mixc(q2,"#000000",.4),1];
  P.mh=[mixc(P.k,"#c8ccd8",.28),mixc(P.k,"#aab0c0",.14),P.k,mixc(P.k,"#000000",.38)];
  P.sh=["rgba(20,6,0,.6)","rgba(20,6,0,.42)","rgba(20,6,0,.2)","rgba(20,6,0,0)",1];P.hl=["rgba(255,238,205,.55)","rgba(255,228,185,.34)","rgba(255,216,165,.14)","rgba(255,216,165,0)",1];
  P.sk=["#ffffff","#fbf8f2","#ece6da","#a8a091"];P.hf=["#6a5a50","#3a2c26","#241a16","#0e0908"];P.ey=["#8a6a44","#2a1a10","#130b07","#050302"];
  P.nn=[P.n,P.n,mixc(P.n,"#000000",.2),mixc(P.n,"#000000",.4)];
  P.mzc=D.mz?cset(D.mz,mixc(D.mz,"#000000",.4),.97):null;
  P.wh=["#fdfbf6","#f8f4ec","#f1ece2",mixc("#efe9de","#8a7a6a",.2),1];                       /* white patch (hard edge) */
  P.dk=[mixc(P.pw,"#ffffff",.12),P.pw,P.pw,mixc(P.pw,"#000000",.3),1];                          /* dark spot (hard edge) */
  P.dd=["rgba(35,30,34,.5)","rgba(35,30,34,.36)","rgba(35,30,34,.16)","rgba(35,30,34,0)",1];     /* dark dapple ring */
  P.dl=["rgba(255,255,255,.55)","rgba(255,255,255,.4)","rgba(255,255,255,.18)","rgba(255,255,255,0)",1]; /* light dapple */
  P.st=["rgba(30,18,10,.75)","rgba(30,18,10,.6)","rgba(30,18,10,.4)","rgba(30,18,10,0)",1];     /* dun back stripe */
  if(P.pat==="roan"){P.fu=["rgba(40,40,50,.22)","rgba(255,255,255,.7)",.032]}
  return P}
 function pj(x,y,z){var X=x*CA-z*SA,Z=x*SA+z*CA;PX=HX+X*HS;PY=HY+(-y*PCS+Z*PSN)*HS;PD=Z*PCS+y*PSN}
 function rot(x,y,a){var cs=Math.cos(a),sn=Math.sin(a);RX=x*cs-y*sn;RY=x*sn+y*cs}
 function el(x,y,z,rx,ry,rz,tau,col,bias){var o=PR[PN++],c1=Math.cos(tau),s1=Math.sin(tau),s11=0,s22=0,s12=0,i,ax,ay,az,X,Z,vx,vy,th,m,q,u,v;
  pj(x,y,z);o.t=0;o.ly=LY;o.x=PX;o.y=PY;o.d=PD+(bias||0);
  for(i=0;i<3;i++){ax=i===0?c1*rx:i===1?-s1*ry:0;ay=i===0?s1*rx:i===1?c1*ry:0;az=i===2?rz:0;X=ax*CA-az*SA;Z=ax*SA+az*CA;vx=X;vy=-ay*PCS+Z*PSN;s11+=vx*vx;s22+=vy*vy;s12+=vx*vy}
  th=.5*Math.atan2(2*s12,s11-s22);m=(s11+s22)/2;q=Math.sqrt((s11-s22)*(s11-s22)/4+s12*s12);
  o.rx=Math.sqrt(Math.max(.02,m+q))*HS;o.ry=Math.sqrt(Math.max(.02,m-q))*HS;o.th=th;
  u=LSX*Math.cos(th)+LSY*Math.sin(th);v=-LSX*Math.sin(th)+LSY*Math.cos(th);o.hx=u*.3;o.hy=v*.3;o.c=col}
 function hr(x0,y0,z0,x1,y1,z1,x2,y2,z2,w,col,bias){var o=PR[PN++];pj(x0,y0,z0);o.t=1;o.ly=LY;o.x=PX;o.y=PY;o.d=PD+(bias||0);pj(x1,y1,z1);o.x1=PX;o.y1=PY;pj(x2,y2,z2);o.x2=PX;o.y2=PY;o.w=w*HS;o.c=col}
 function fur(){var i,f;cx.lineCap="round";cx.lineWidth=FW;cx.strokeStyle=FU[0];cx.beginPath();for(i=0;i<FUR.length;i++){f=FUR[i];cx.moveTo(f.x,f.y);cx.lineTo(f.x-f.l*.45,f.y+f.l)}cx.stroke();cx.strokeStyle=FU[1];cx.beginPath();for(i=0;i<FUR.length;i++){f=FUR[i];cx.moveTo(f.x+.07,f.y-.03);cx.lineTo(f.x+.07-f.l*.45,f.y-.03+f.l)}cx.stroke()}
 function drawPart(o,g,c){
  if(o.t===0){c=o.c;cx.save();cx.translate(o.x,o.y);cx.rotate(o.th);cx.scale(o.rx,o.ry);
   g=cx.createRadialGradient(o.hx,o.hy,.03,o.hx*.25,o.hy*.25,1.1);g.addColorStop(0,c[0]);g.addColorStop(.17,c[1]);g.addColorStop(.55,c[2]);if(c[4]){g.addColorStop(.86,c[3]);g.addColorStop(1,"rgba(0,0,0,0)")}else g.addColorStop(1,c[3]);
   cx.fillStyle=g;cx.beginPath();cx.arc(0,0,1,0,7);cx.fill();if(c[5])fur();cx.restore()}
  else{c=o.c;cx.lineCap="round";cx.strokeStyle=c[3];cx.lineWidth=o.w*1.15;cx.beginPath();cx.moveTo(o.x,o.y);cx.quadraticCurveTo(o.x1,o.y1,o.x2,o.y2);cx.stroke();
   cx.strokeStyle=c[2];cx.lineWidth=o.w*.8;cx.stroke();cx.strokeStyle=c[1];cx.lineWidth=o.w*.3;cx.save();cx.translate(-o.w*.18,-o.w*.22);cx.stroke();cx.restore()}}
 function sortParts(){var i,j,o;for(i=1;i<PN;i++){o=PR[i];for(j=i-1;j>=0&&PR[j].d>o.d;j--)PR[j+1]=PR[j];PR[j+1]=o}}
 /* a flat decal painted on the coat: it is drawn above the body parts it lies on, whatever the turn of the horse */
 function dec(x,y,z,rx,ry,rz,tau,col,dz){el(x,y,z,rx,ry,rz,tau,col,52.2+dz+x*SA*.4-((x*SA+z*CA)*PCS+y*PSN))}
 /* coat patterns painted on the body (flat patches, so they look the same from both sides) */
 function pattern(P,by,sd){var i,a,b,x,y,r;
  if(P.pat==="pinto"){
   dec(-10,74+by,0,19,12,12,.12,P.wh,0);dec(-1,83+by,0,15,7,10,-.1,P.wh,0);dec(-24,79+by,0,12,10,11,.2,P.wh,0);
   dec(-33,70+by,0,9,12,11,0,P.wh,0);dec(12,72+by,0,8,9,10,.3,P.wh,0)}
  else if(P.pat==="blanket"){
   dec(-30,78+by,0,17,13,13,-.1,P.wh,0);dec(-16,86+by,0,14,6,10,0,P.wh,0);
   for(i=0;i<16;i++){a=sd(i);b=sd(i+50);x=-44+a*34;y=68+b*20;dec(x,y+by,0,2.2+a*1.6,2.4+b*1.4,3,0,P.dk,.1)}}
  else if(P.pat==="app"){
   for(i=0;i<34;i++){a=sd(i+3);b=sd(i+90);x=-44+a*74;y=55+b*34;r=1.8+sd(i+200)*2.4;dec(x,y+by,0,r,r*1.05,3,0,P.dk,.1)}}
  else if(P.pat==="dapple"){
   for(i=0;i<22;i++){a=sd(i+7);b=sd(i+120);x=-42+a*72;y=56+b*30;r=3+sd(i+300)*2.6;dec(x,y+by,0,r*1.5,r,3,0,i%2?P.dl:P.dd,.1)}}
  else if(P.pat==="dun"){
   dec(-6,89+by,0,29,2.4,3,0,P.st,.1);dec(20,76+by,0,2.4,10,3,0,P.st,.1)}}
  /* one horse picture. pose: 0 stand, 1 graze, 2 head up. yaw: turn of the body. lo = small leg offsets */
 function drawHorse(P,yaw,hd,tp,t,lo){var ox,oy,px,py,P0=P,cc=P.cb,hcol=P.hc,cf=P.c2,hA,a1,a2,N0x,N0y,N1x,N1y,N2x,N2y,hx,hy,ux,uy,i,u,v,s,w,sg,l,ang,len,sw,d,
   ef=Math.sin(t*3.1+tp)*.1,by=6,br=1,li=0,sd=function(n){var v2=Math.sin(n*12.9898+tp)*43758.5453;return v2-Math.floor(v2)};
  CA=Math.cos(yaw);SA=Math.sin(yaw);PN=0;LY=0;
  if(P.fu){FU=[P.fu[0],P.fu[1]];FW=P.fu[2]}else{FU=["rgba(30,10,0,.2)","rgba(255,228,190,.14)"];FW=.016}
  el(-4,67+by,0,31,23*br,15*br,0,cc);el(23,68+by,0,19,25*br,14*br,.05,cc,.05);el(-31,71+by,0,19,23,15.2,-.1,cc,.05);
  el(-6,84+by,0,27,9,10.5,0,cc,.04);el(25,88+by,0,11,8,6.6,.12,cc,.06);
  el(-1,52+by,0,27,10,13,0,cf,-.3);
  [-1,1].forEach(function(sd2){el(22,63+by,sd2*7,10,16,5,.15,P.cm,.1);el(-33,61+by,sd2*8,12,17,5.5,-.2,P.cm,.1)});
  dec(-3,48+by,0,30,6.5,12.5,0,P.sh,.6);dec(-20,53+by,0,12,8,12,0,P.sh,.6);dec(13,57+by,0,6,10,10,0,P.sh,.6);
  dec(-6,86+by,0,26,5,9,0,P.hl,.7);dec(22,78+by,0,9,10,9,0,P.hl,.7);dec(-33,83+by,0,11,8,9,0,P.hl,.7);
  pattern(P,by,sd);
  LY=1;                                         /* from here: neck, head, mane (the head layer) */
  a1=(58-80*hd)*Math.PI/180;a2=(46-80*hd)*Math.PI/180;hA=(-56-30*hd)*Math.PI/180;
  N0x=30;N0y=80+by;N1x=N0x+30*Math.cos(a1);N1y=N0y+30*Math.sin(a1);N2x=N1x+27*Math.cos(a2);N2y=N1y+27*Math.sin(a2);
  el((N0x+N1x)/2,(N0y+N1y)/2,0,21,17,10.4,a1,cc);el(N1x,N1y,0,12.5,13.5,8.6,0,cc);el((N1x+N2x)/2,(N1y+N2y)/2,0,17.5,11,7.6,a2,cc);
  hx=Math.cos(hA);hy=Math.sin(hA);ux=-hy;uy=hx;
  el(N2x+hx*1.5,N2y+hy*1.5,0,11,12,8.6,hA,hcol);
  el(N2x+hx*8+ux*-8.5,N2y+hy*8+uy*-8.5,0,12.5,10.5,7.4,hA,hcol,-.2);
  el(N2x+hx*18+ux*-1.5,N2y+hy*18+uy*-1.5,0,15,6.8,5.6,hA,hcol);
  el(N2x+hx*29+ux*-2.8,N2y+hy*29+uy*-2.8,0,6.6,5.8,5.2,hA,P.b?P.nn:(P.mzc||hcol),.1);
  el(N2x+hx*28.5+ux*-8.6,N2y+hy*28.5+uy*-8.6,0,4.8,3.6,4.1,hA,P.nn,.1);
  if(P.b)el(N2x+hx*14.4+ux*5.6,N2y+hy*14.4+uy*5.6,0,13.6,1.8,2.8,hA,P.sk,.6);
  [-1,1].forEach(function(s2){
   el(N2x+hx*5.4+ux*3.6,N2y+hy*5.4+uy*3.6,s2*7.8,3,3.2,1.3,hA,P.ey,.8);el(N2x+hx*5.9+ux*4.3,N2y+hy*5.9+uy*4.3,s2*8.5,1,1,.6,hA,P.sk,1.2);
   el(N2x+hx*33.4+ux*-2.4,N2y+hy*33.4+uy*-2.4,s2*3,2,1.5,1.2,hA,P.hf,.9);
   el(N2x+ux*10-hx*2,N2y+uy*10-hy*2,s2*5.2,7.4,2.8,1.7,hA+Math.PI/2+s2*ef,hcol,.2);el(N2x+ux*10-hx*1.4,N2y+uy*10-hy*1.4,s2*5.6,4.8,1.6,1.1,hA+Math.PI/2+s2*ef,P.nn,.45)});
  el(N2x+hx*22.5+ux*-1.8,N2y+hy*22.5+uy*-1.8,0,1.8,7.4,6.3,hA,["#9a6a3a","#7a4a24","#5e3416","#2a1608"],.3);
  LY=0;                                         /* legs belong to the body layer */
  [[0,22,9.5],[0,22,-9.5],[1,-30,10],[1,-30,-10]].forEach(function(L){var hind=L[0],x0=L[1],z0=L[2],sn=lo[li++]||0,lf=0,
   y0=72,kx,ky,fx2,fy2,tx2,ty2,hx2,hy2,sx,sy,sk=P.sock,bc,lc,bd;
   pj(0,64,0);bd=PD;pj(x0,y0,z0);bc=PD<bd-1?cf:P.cm;lc=sk?P.sk:(bc===cf?P.lg2:P.lg);
   if(!hind){
    rot(0,-33,sn*.45);kx=x0+RX;ky=y0+RY;rot(0,-30,sn*.45-lf*.95);fx2=kx+RX;fy2=ky+RY;rot(2,-8,sn*.45-lf*.7);tx2=fx2+RX;ty2=fy2+RY;rot(2,-3.5,sn*.45-lf*.7);hx2=tx2+RX;hy2=ty2+RY;
    ang=Math.atan2(ky-y0,kx-x0);el(x0+(kx-x0)*.3,y0+(ky-y0)*.3,z0,13,10,7.6,ang,bc);el(x0+(kx-x0)*.7,y0+(ky-y0)*.7,z0,11,6.4,6,ang,bc);el(kx,ky,z0,5.8,5.8,5,0,bc);
    ang=Math.atan2(fy2-ky,fx2-kx);el((kx+fx2)/2,(ky+fy2)/2,z0,16,4.1,3.8,ang,lc);el(fx2,fy2,z0,4.6,4.6,4.1,0,lc);
    ang=Math.atan2(ty2-fy2,tx2-fx2);el((fx2+tx2)/2,(fy2+ty2)/2,z0,6.4,4.2,4,ang,lc);
    el(hx2,hy2+1,z0,7.2,4.4,6.2,Math.atan2(hy2-ty2,hx2-tx2)*.5,P.hf,.15)}
   else{
    rot(5,-9,sn*.38);sx=x0+RX;sy=y0+RY;rot(-12,-26,sn*.38);kx=sx+RX;ky=sy+RY;rot(5,-27,sn*.38+lf*.95);fx2=kx+RX;fy2=ky+RY;rot(2,-8,sn*.38+lf*.55);tx2=fx2+RX;ty2=fy2+RY;rot(2,-3.5,sn*.38+lf*.55);hx2=tx2+RX;hy2=ty2+RY;
    ang=Math.atan2(ky-sy,kx-sx);el(sx+(kx-sx)*.3,sy+(ky-sy)*.3,z0,13,11,8,ang,bc);el(sx+(kx-sx)*.7,sy+(ky-sy)*.7,z0,11,6.8,6.2,ang,bc);el(kx,ky,z0,6,6.4,5.1,0,bc);
    ang=Math.atan2(fy2-ky,fx2-kx);el((kx+fx2)/2,(ky+fy2)/2,z0,16,4.2,3.9,ang,lc);el(fx2,fy2,z0,4.7,4.7,4.2,0,lc);
    ang=Math.atan2(ty2-fy2,tx2-fx2);el((fx2+tx2)/2,(fy2+ty2)/2,z0,6.4,4.2,4,ang,lc);
    el(hx2,hy2+1,z0,7.2,4.4,6.2,Math.atan2(hy2-ty2,hx2-tx2)*.5,P.hf,.15)}});
  LY=1;
  for(i=0;i<64;i++){u=i/63;sw=Math.sin(t*1.9+i*.6+tp)*(1.8+u*1.8)-hd*2;
   if(u<.5){ox=N0x+(N1x-N0x)*u*2;oy=N0y+(N1y-N0y)*u*2;ang=a1}else{ox=N1x+(N2x-N1x)*(u-.5)*2;oy=N1y+(N2y-N1y)*(u-.5)*2;ang=a2}
   w=14.5*(1-u)+10*u;px=ox-Math.sin(ang)*w*.92;py=oy+Math.cos(ang)*w*.92;sg=i%2?1:-1;len=17+(1-u)*13+((i*5)%7)*1.8;
   hr(px,py,sg*.6,px-4+sw*.5,py+3,sg*3.6,px-9+sw,py-len*.8,sg*(5.4+u*2),2.5-u*.6,P.mh,sg*.4)}
  for(i=0;i<6;i++){hr(N2x+hx*5+ux*8,N2y+hy*5+uy*8,(i-2.5)*1.5,N2x+hx*8+ux*10,N2y+hy*8+uy*10,(i-2.5)*2.6,N2x+hx*12+ux*3+Math.sin(t*2.3+i)*.8,N2y+hy*12+uy*3,(i-2.5)*2.4,2.2,P.mh,.5)}
  LY=2;                                         /* the tail layer */
  w=Math.sin(t*2.1+tp)*5;
  for(i=0;i<30;i++){sg=(i-14.5)*.42;l=((i*37)%7-3)*1.6;hr(-48,92+by,sg*.4,-64+w*.3+l*.6-(i%4)*1.5,76,sg*1.4+w*.4,-63+w*.9+l*1.4-(i%5)*2.4,26+Math.abs(sg)*1.6+(i%3)*5+(i%7),sg*2.2+w*.8,3.2,P.mh,-2.5)}
  sortParts();
  /* three pictures: body (with legs), head (neck, head, mane, forelock) and tail. whDraw() swings the head and the tail a little around their roots */
  var out=[],o,ly,bb,pv=[[0,0],null,null],cv2,bx0,by0;
  pj(N0x,N0y,0);pv[1]=[PX-HX,PY-HY];pj(-48,92+by,0);pv[2]=[PX-HX,PY-HY];
  for(ly=0;ly<3;ly++){
   bb=[1e9,1e9,-1e9,-1e9];
   if(ly===0){d=HS*66*Math.hypot(CA,SA*PSN);sg=HS*24*Math.hypot(SA,CA*PSN)+HS*5;bb=[HX+2-d,HY+1-sg,HX+2+d,HY+1+sg]}
   for(i=0;i<PN;i++){o=PR[i];if(o.ly!==ly)continue;
    if(o.t===0){s=Math.max(o.rx,o.ry)+3;bb[0]=Math.min(bb[0],o.x-s);bb[1]=Math.min(bb[1],o.y-s);bb[2]=Math.max(bb[2],o.x+s);bb[3]=Math.max(bb[3],o.y+s)}
    else{s=o.w*1.15+3;bb[0]=Math.min(bb[0],o.x-s,o.x1-s,o.x2-s);bb[1]=Math.min(bb[1],o.y-s,o.y1-s,o.y2-s);bb[2]=Math.max(bb[2],o.x+s,o.x1+s,o.x2+s);bb[3]=Math.max(bb[3],o.y+s,o.y1+s,o.y2+s)}}
   bx0=Math.floor(bb[0]);by0=Math.floor(bb[1]);
   cv2=document.createElement("canvas");cv2.width=Math.max(1,Math.ceil(bb[2])-bx0);cv2.height=Math.max(1,Math.ceil(bb[3])-by0);
   cx=cv2.getContext("2d");cx.translate(-bx0,-by0);
   if(ly===0){cx.save();cx.translate(HX+2,HY+1);cx.rotate(Math.atan2(SA*PSN,CA));d=HS*66*Math.hypot(CA,SA*PSN);sg=HS*24*Math.hypot(SA,CA*PSN)+HS*5;cx.scale(1,sg/Math.max(1,d));
    s=cx.createRadialGradient(0,0,2,0,0,d);s.addColorStop(0,"rgba(0,0,0,.5)");s.addColorStop(1,"rgba(0,0,0,0)");cx.fillStyle=s;cx.beginPath();cx.arc(0,0,d,0,7);cx.fill();cx.restore()}
   for(i=0;i<PN;i++)if(PR[i].ly===ly)drawPart(PR[i]);
   out.push({c:cv2,k:ly,x:bx0-HX,y:by0-HY,w:cv2.width,h:cv2.height,px:pv[ly][0],py:pv[ly][1]})}
  return out}
 var ORDER=[[2,0,1],[2,0,1],[1,0,2]],PCACHE=[],YAWS=[0,.62,-.62],POSES=[[0,0],[1,0],[-.3,0]],LOS=[[.1,-.12,.08,-.1],[.18,-.05,-.06,.12],[-.1,.14,.1,-.08],[0,0,0,0]];
 /* the cached picture of one horse (colour, pose, angle). returns null while the per-frame budget is used up */
 function sprite(pi2,pose,yi,sc,lv,force){var key=pi2+":"+pose+":"+yi+":"+lv,e=CACHE[key],n=performance.now(),P,out;
  if(e)return e;
  if(!force){if(n-stamp>8){stamp=n;built=0}
  if(built>=3)return null;
  built++}
  P=PCACHE[pi2]||(PCACHE[pi2]=mkP(WH_PAL[pi2]));
  HX=0;HY=0;HS=sc;
  out=drawHorse(P,YAWS[yi],POSES[pose][0],pi2*1.7+yi,3+pi2*.9+yi,LOS[lv%LOS.length]);
  e=CACHE[key]={o:ORDER[yi].map(function(k){return out[k]})};   /* layers in drawing order: far ones first */
  return e}
 return{sprite:sprite,mkP:mkP,YAWS:YAWS}
})();

// how far the head (k=1) or the tail (k=2) is turned around its root right now (radians). The body (k=0) stays still.
function whAng(c,k,t){
 if(k===1)return c.hpose===1?.03+Math.max(0,Math.sin(t*.9+c.tp*3))*.1+Math.sin(t*8+c.tp)*.005      // grazing: the head dips, chews a little
  :Math.sin(t*.6+c.tp*3)*.03-Math.max(0,Math.sin(t*.27+c.tp*5)-.6)*.14;                              // standing: slow nod, sometimes the head lifts
 if(k===2)return Math.sin(t*1.6+c.tp)*.13+Math.sin(t*.55+c.tp*2)*.08+(Math.sin(t*.31+c.tp*5)>.96?Math.sin(t*16)*.22:0);   // tail swish, now and then a quick flick
 return 0}

// draw one wild horse: its 3 cached pictures (body, head, tail) on a plain dark green ground patch; the head and tail move
function whDraw(c,p){
 var k=WH_SCALE*c.z,s=WH.sprite(c.hp,c.hpose,c.hyaw,WH_SCALE*JSK,c.hlv),g,t,a,i,L;
 if(!s)return;                                  // its pictures are still being made (a few per frame), it appears a moment later
 X.save();X.translate(p[0],p[1]-10*k);X.scale(1,.55);
 g=X.createRadialGradient(0,0,0,0,0,130*k);
 g.addColorStop(0,"rgba(22,63,28,1)");g.addColorStop(.65,"rgba(22,63,28,.95)");g.addColorStop(1,"rgba(22,63,28,0)");
 X.fillStyle=g;X.beginPath();X.arc(0,0,130*k,0,7);X.fill();X.restore();
 t=performance.now()/1000;
 X.save();X.translate(p[0],p[1]);X.scale(c.dir*c.z/JSK,c.z/JSK);
 for(i=0;i<s.o.length;i++){
  L=s.o[i];a=whAng(c,L.k,t);
  if(a){X.save();X.translate(L.px,L.py);X.rotate(a);X.translate(-L.px,-L.py);X.drawImage(L.c,L.x,L.y);X.restore()}
  else X.drawImage(L.c,L.x,L.y)}
 X.restore()}