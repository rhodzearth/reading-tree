// ===== PURE-CODE JUNGLE (dense canopy, like the reference image) =====
// Drawn only on the top-left and top-right sea. Called from jungleOverlay(G.P) in sea-style.js.

var JG=null;            // cached plant list, rebuilt only when the land layout changes
var JS0=-160,JS1=200;   // how far along the coast the jungle is planned (tile numbers)

// how far the back-left jungle reaches from the land, for each row (in tiles)
function jgDL(s){return 11+2.6*Math.sin(s*.19)+1.8*Math.sin(s*.53+1.3)+.9*Math.sin(s*1.1+.4)}
// how far the back-right jungle reaches from the land, for each column (in tiles)
function jgDR(s){return 11+2.6*Math.sin(s*.17+2.1)+1.8*Math.sin(s*.61+.7)+.9*Math.sin(s*1.3+2.2)}

// bounding box of all your land (tile numbers)
function jgLayout(P){
 var L={c0:1e9,c1:-1e9,r0:1e9,r1:-1e9},i;
 for(i=0;i<P.length;i++){L.c0=Math.min(L.c0,P[i].c0);L.c1=Math.max(L.c1,P[i].c1);L.r0=Math.min(L.r0,P[i].r0);L.r1=Math.max(L.r1,P[i].r1)}
 return L}

// build the coast edges and the plant list once per land layout (same random spots every time)
function jgBuild(L){
 var rn=mk(77),list=[],EL=[],ER=[],s,k,dd,base,i,t,
  types=["crown","crown","crown","palm","palm","fern","fern","vine","bush"];
 for(s=JS0;s<=JS1;s+=1){EL.push([L.c0-jgDL(s),s]);ER.push([s,L.r0-jgDR(s)])}
 for(i=0;i<520;i++){
  k=rn()<.5?0:1;
  s=JS0+rn()*(JS1-JS0);
  dd=1+Math.pow(rn(),.6)*12;                       // distance behind the coast
  base=k===0?[L.c0-jgDL(s)-dd,s]:[s,L.r0-jgDR(s)-dd];
  t=types[Math.floor(rn()*types.length)];
  list.push({t:t,c:base[0],r:base[1],dd:dd,s:.9+rn()*.7,ph:rn()*6.28,k:Math.floor(rn()*5),a:(rn()-.5)*1.2,sh:rn()})}
 list.sort(function(a,b){return b.dd-a.dd});       // far plants first, near plants last (near ones overlap far ones)
 return{list:list,EL:EL,ER:ER}}

// draw a closed polygon given in tile numbers
function jgPathClosed(arr){
 var j,z;X.beginPath();
 for(j=0;j<arr.length;j++){z=Pp(arr[j][0],arr[j][1]);j?X.lineTo(z[0],z[1]):X.moveTo(z[0],z[1])}
 X.closePath()}

// one leaf (frond): base -> control point -> tip, with a midrib
function jgFrond(x0,y0,cx,cy,ex,ey,w,col){
 var nx=-(ey-y0),ny=ex-x0,d=Math.sqrt(nx*nx+ny*ny)||1;nx/=d;ny/=d;
 X.fillStyle=col;X.beginPath();X.moveTo(x0,y0);
 X.quadraticCurveTo(cx+nx*w,cy+ny*w,ex,ey);
 X.quadraticCurveTo(cx-nx*w*.6,cy-ny*w*.6,x0,y0);X.closePath();X.fill();
 X.strokeStyle="rgba(8,30,12,.5)";X.lineWidth=.8;X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo(cx,cy,ex,ey);X.stroke()}

// one leafy crown: dark shadow, back clumps, mid clumps, light highlights, leaf dots
function jgCrown(x,y,s,k,sh){
 var R=(18+sh*10)*s,i,ang,dx,dy,r,
  dark=["#123a1a","#1a4a22","#21572a"],light=["#3a8a3c","#4ea64a","#66bf58"];
 X.fillStyle="rgba(4,22,8,.5)";X.beginPath();X.ellipse(x+3*s,y+4*s,R*1.1,R*.42,0,0,7);X.fill();
 X.strokeStyle="#3a2a18";X.lineWidth=3*s;X.beginPath();X.moveTo(x,y);X.lineTo(x,y-R*.6);X.stroke();
 for(i=0;i<8;i++){ang=i*.785+k;dx=x+Math.cos(ang)*R*.6;dy=y-R*.8+Math.sin(ang)*R*.35;r=R*(.5+(i%3)*.08);
  X.fillStyle=dark[i%3];X.beginPath();X.arc(dx,dy,r,0,7);X.fill()}
 for(i=0;i<6;i++){ang=i*1.05+k*.7+.4;dx=x+Math.cos(ang)*R*.35;dy=y-R*1.05+Math.sin(ang)*R*.25;
  X.fillStyle=dark[1+(i%2)];X.beginPath();X.arc(dx,dy,R*.42,0,7);X.fill()}
 for(i=0;i<4;i++){ang=-2.4+i*.4+k*.2;dx=x+Math.cos(ang)*R*.4;dy=y-R*1.15+Math.sin(ang)*R*.2;
  X.fillStyle=light[i%3];X.beginPath();X.arc(dx,dy,R*.22,0,7);X.fill()}
 X.fillStyle="rgba(6,24,10,.55)";
 for(i=0;i<6;i++){dx=x+Math.sin(i*2.7+k)*R*.7;dy=y-R*.9+Math.cos(i*1.9)*R*.5;X.beginPath();X.arc(dx,dy,1.6*s,0,7);X.fill()}}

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

function jgFern(x,y,s,a){
 var k,ang,L,ex,ey,cx,cy;
 for(k=0;k<7;k++){
  ang=-Math.PI*.5+(k-3)*.42+a*.3;L=26*s;
  ex=x+Math.cos(ang)*L;ey=y+Math.sin(ang)*L*.6+4*s;
  cx=x+Math.cos(ang)*L*.5;cy=y+Math.sin(ang)*L*.5-4*s;
  jgFrond(x,y,cx,cy,ex,ey,3.5*s,k%2?"#2f7d3a":"#3f9448")}}

function jgBush(x,y,s,k){
 var i,dx,dy,r;
 for(i=0;i<7;i++){
  dx=x+Math.sin(i*2.1+k)*12*s;dy=y-5*s+Math.cos(i*1.7)*4*s;r=(7+(i*3)%4)*s;
  X.fillStyle=i%2?"#1f5a26":"#2a7a34";X.beginPath();X.arc(dx,dy,r,0,7);X.fill()}}

// a hanging liana (vine)
function jgVine(x,y,s,ph){
 X.strokeStyle="rgba(70,120,46,.75)";X.lineWidth=1.6*s;X.beginPath();
 X.moveTo(x,y-70*s);X.bezierCurveTo(x+10*s*Math.sin(ph),y-30*s,x-10*s,y,x+4*s,y+20*s);X.stroke()}

function jgDraw(it){
 var p=Pp(it.c,it.r),x=p[0],y=p[1],s=it.s;
 switch(it.t){
  case "crown": jgCrown(x,y,s,it.k,it.sh);break;
  case "palm":  jgPalm(x,y,s,it.a,it.ph);break;
  case "fern":  jgFern(x,y,s,it.a);break;
  case "bush":  jgBush(x,y,s,it.k);break;
  case "vine":  jgVine(x,y,s,it.ph);break;
 }}

// Paint the back jungle: ground first, then the plants (far to near)
function jungleOverlay(P){
 var L=jgLayout(P),key=L.c0+","+L.c1+","+L.r0+","+L.r1+","+P.length,
  x0=VW.x0-260,x1=VW.x1+260,y0=VW.y0-260,y1=VW.y1+260,i,it,p,lod=LOD>1,k,regs,far=-400;
 if(!JG||JG.key!==key){var B=jgBuild(L);JG={key:key,list:B.list,EL:B.EL,ER:B.ER}}
 regs=[
  JG.EL.concat([[far,JS1],[far,JS0]]),        // back-left jungle
  JG.ER.concat([[JS1,far],[JS0,far]])         // back-right jungle
 ];
 for(k=0;k<2;k++){
  X.save();jgPathClosed(regs[k]);X.clip();
  X.fillStyle="#0f2e14";X.fillRect(x0,y0,x1-x0,y1-y0);
  X.restore()}
 for(i=0;i<JG.list.length;i++){
  it=JG.list[i];
  p=Pp(it.c,it.r);
  if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;   // skip what is off screen
  if(lod&&it.t!=="crown"&&it.t!=="palm")continue;   // zoomed far out: big plants only
  jgDraw(it)}}