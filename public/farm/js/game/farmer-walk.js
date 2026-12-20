/* ================= MAP =================
FILE: farm/js/game/farmer-walk.js
WHAT: The 3D farmer (boy or girl, same choice as the avatar badge) walks around inside the farm map by himself/herself: strolls on free tiles in the 4 map directions, stops, breathes, sometimes waves.
DEFINES: window.farmerList(cv,list,edit) (called from iso() in render/trees-art.js, adds the farmer to the depth-sorted draw list) and window.farmerDraw(t) (draws him/her). Nothing else is global.
USES: S, tileFree (game/decorate-mode.js, later versions win), freeTile, Pp, X, LOD, CR, rp (render/iso-engine.js, decorations-art.js), window.FARMER_G (set by game/farmer-avatar.js). Pictures: farm/img/farmer_m.png and farm/img/farmer_f.png (a sheet: 4 rows = walking directions, 11 columns = 8 walk frames + stand + 2 wave frames).
USED BY: render/trees-art.js (two small lines inside iso()).
LOAD: farm.html, just above core/99-boot.js, after farmer-avatar.js.
TUNING: FARMER_SCALE (size), FARMER_STEP_MS (ms per tile, bigger = slower), FARMER_RADIUS (how far from his start tile he may roam).
Speed rule: no timers here and no drawing code: the pictures are ready-made, each frame is one drawImage. Nothing runs while the farm is not drawn (edit mode, visiting, zoomed far out).
END MAP ================================ */
(function(){
 var FARMER_SCALE=.52,FARMER_STEP_MS=1000,FARMER_RADIUS=14,WALK_MS=900,FARMER_IMG="farm/img/farmer_",CW=80,CH=120,WATER_MS=2600,SCAN_MS=400;
 var IMG={},F=null,FK="",LAST=0,D=null,DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
  var HAND=[[52,58],[58,60],[58,62],[59,62],[52,58],[45,66],[43,67],[49,60],[52,60]];   // right-hand position on each sprite cell, frames 0-7 walking, 8 standing (cell coords)
 var PL={walk:{},crop:{},n:0,cn:0,order:[]},NEXT=0,LM=null; // plot tiles, planted plots, all plots in order, land map (rebuilt when needed)

 // ================= pictures: the sheet is loaded once per gender, then only copied =================
 function sheet(g){var im=IMG[g];if(!im){im=IMG[g]=new Image();im.src=FARMER_IMG+g+".png"}return im.complete&&im.naturalWidth?im:null}

 // ================= where he/she goes =================
 function free(c,r){return !!PL.walk[kk(c,r)]}   // only plot tiles can be walked on
 function kk(c,r){return(c+2048)*4096+r+2048}
 function scan(){var i,q,k,n=0,cn=0,w={},c={},ord=[];
  for(i=0;i<S.np;i++){q=S.pp[i];if(!q)continue;k=kk(q[0],q[1]);w[k]=1;n++;ord.push([q[0],q[1]]);if(S.plots[i]){c[k]=1;cn++}}
  PL={walk:w,crop:c,n:n,cn:cn,order:ord}}
 // a tile he may walk on: a plot, or free land (used only to cross between plot groups)
 function walkOK(k){return !!PL.walk[k]||!!(LM&&LM.ok[k])}
 function plotOK(k){return !!PL.walk[k]}
  // ================= lanes: he walks on the LINES between tiles (where fences stand), never on the plots =================
 var FB={},FBT=0,LP=null;   // FB = lines that have a fence on them, LP = land parcels (both refreshed at most every 3 s, only when a trip starts)
 function landT(c,r){if(!LP)LP=parS();return inLandP(LP,c,r)&&flAt(c,r)!=="wt"}
 function tileOK(c,r,k){return !!PL.walk[k]||!!(LM&&LM.ok[k])||landT(c,r)}
 function ek(c0,r0,c1,r1){return r0===r1?kk(Math.min(c0,c1),r0)*2:kk(c0,Math.min(r0,r1))*2+1}
 function fe(c,r,e){return e===0?kk(c,r)*2:e===2?kk(c,r+1)*2:e===1?kk(c,r)*2+1:kk(c+1,r)*2+1}
 function buildFence(){FB={};FBT=Date.now();
  (S.dc||[]).forEach(function(it){var k=it.k,r,ed,i;
   if(it.s||!isF(k)||k==="stoplight"||k==="f_gate"||/_g$/.test(k))return;   // stored, not a fence, or a gate: skip
   r=(it.rot||0)&3;ed=isCorner(k)?[[0,1],[0,3],[2,3],[2,1]][r]:[r];
   for(i=0;i<ed.length;i++)FB[fe(it.c,it.r,ed[i])]=1})}
 // may he walk the line from corner (c0,r0) to the next corner (c1,r1)? It must touch a plot (or free land when crossing), have no fence, stay on land.
 function edgeOK(c0,r0,c1,r1,landToo){var ac,ar,bc,br,k1,k2;
  if(FB[ek(c0,r0,c1,r1)])return false;
  if(r0===r1){ac=bc=Math.min(c0,c1);ar=r0-1;br=r0}else{ar=br=Math.min(r0,r1);ac=c0-1;bc=c0}
  k1=kk(ac,ar);k2=kk(bc,br);
  if(!(PL.walk[k1]||PL.walk[k2]||(landToo&&LM&&(LM.ok[k1]||LM.ok[k2]))))return false;
  return tileOK(ac,ar,k1)&&tileOK(bc,br,k2)}
 // a corner point is valid if one of the 4 tiles around it is a plot (or free land)
 function vertOK(c,r){var a=kk(c-1,r-1),b=kk(c,r-1),d=kk(c-1,r),e=kk(c,r);
  return !!(PL.walk[a]||PL.walk[b]||PL.walk[d]||PL.walk[e]||(LM&&(LM.ok[a]||LM.ok[b]||LM.ok[d]||LM.ok[e])))}
 // the nearest corner of plot t that the search reached: the list of points to walk (empty = already on a corner)
 function best(s,t){var cs=[[t[0],t[1]],[t[0]+1,t[1]],[t[0],t[1]+1],[t[0]+1,t[1]+1]],i,p,b=null;
  for(i=0;i<4;i++){if(!s.seen[kk(cs[i][0],cs[i][1])])continue;p=pathTo(s,cs[i]);if(!b||p.length<b.length)b=p;if(!p.length)break}
  return b}
 // the land map: every free tile of the farm (no decor, no water). Rebuilt at most every 3 s, only when a trip needs it.
 function buildLand(){var sz=S.sz||8,B=wbox(sz,S.ls),blk={},ok={},P=parS(),a,b,c,r,k;
  (S.dc||[]).forEach(function(o){if(o.s||isF(o.k))return;var fw=footW(o.k)||1,fh=footH(o.k)||1;for(a=0;a<fw;a++)for(b=0;b<fh;b++)blk[kk(o.c+a,o.r+b)]=1});
  for(c=B.c0;c<B.c1;c++)for(r=B.r0;r<B.r1;r++){k=kk(c,r);if(blk[k]||!inLandP(P,c,r)||flAt(c,r)==="wt")continue;ok[k]=1}
  LM={ok:ok,t:Date.now()}}
 // breadth-first search from the farmer's tile over the tiles that pass ok()
 function search(landToo){var sc=F.c,sr=F.r,ks=kk(sc,sr),q=[[sc,sr]],prev={},seen={},h=0,cur,j,nb,nk;
  seen[ks]=1;
  while(h<q.length){cur=q[h++];
   for(j=0;j<4;j++){nb=[cur[0]+DIRS[j][0],cur[1]+DIRS[j][1]];nk=kk(nb[0],nb[1]);
    if(seen[nk]||!edgeOK(cur[0],cur[1],nb[0],nb[1],landToo))continue;seen[nk]=1;prev[nk]=cur;q.push(nb)}}
  return{seen:seen,prev:prev}}
 function pathTo(s,t){var ks=kk(F.c,F.r),kx=kk(t[0],t[1]),out=[],x=t;
  while(kx!==ks){out.unshift(x);x=s.prev[kx];kx=kk(x[0],x[1])}
  return out}
 // the next plot in plot-number order (1 -> last -> 1 ...) that he can reach: over plots first, over land only when needed.
 // Returns the list of tiles to walk (empty = he is already on it), or null if no plot can be reached.
 function nextStop(){var n=PL.order.length,sp=null,sl=null,i,t,p;
  if(!n)return null;
  LP=parS();if(Date.now()-FBT>3000)buildFence();
  sp=search(0);
  for(i=0;i<n;i++){t=PL.order[F.ti%n];F.ti=(F.ti+1)%n;
   p=best(sp,t);
   if(!p){if(!sl){if(!LM||Date.now()-LM.t>3000)buildLand();sl=search(1)}p=best(sl,t)}
   if(p){F.tg=kk(t[0],t[1]);F.tc=t[0];F.tr=t[1];return p}}
  return null}
 function disp(c,r){return(typeof CR!=="undefined"&&CR&&typeof rp==="function")?rp(c,r):[c,r]}   // a corner point of the grid (on the lines)
 function cdisp(c,r){return disp(c+.5,r+.5)}   // the middle of a tile
 function spawn(){var i,q,s=null;for(i=0;i<S.np;i++){q=S.pp[i];if(!q)continue;if(!s)s=q;if(S.plots[i]){s=q;break}}
  return s?{c:s[0],r:s[1],nc:s[0],nr:s[1],u:0,m:0,n:0,until:0,hc:s[0],hr:s[1],dc:1,dr:0,fb:0,fm:0,wv:0,wp:[],w:0,lk:-1,ti:0}:null}
 function pick(){var o=DIRS.slice().sort(function(){return Math.random()-.5}),i,d,nc,nr,a,b,dx,dy;
  if((F.dc||F.dr)&&Math.random()<.65)o.unshift([F.dc,F.dr]);
  for(i=0;i<o.length;i++){d=o[i];nc=F.c+d[0];nr=F.r+d[1];
   if(Math.abs(nc-F.hc)+Math.abs(nr-F.hr)>FARMER_RADIUS)continue;
   if(free(nc,nr)){a=disp(F.c,F.r);b=disp(nc,nr);dx=(b[0]-a[0])-(b[1]-a[1]);dy=(b[0]-a[0])+(b[1]-a[1]);
    F.nc=nc;F.nr=nr;F.dc=d[0];F.dr=d[1];F.u=0;F.fb=dy<0?1:0;F.fm=dx<0?1:0;return true}}
  return false}
 function rest(t){F.m=0;F.until=t+1200+Math.random()*4200;F.wv=Math.random()<.35?t+1800:0}
 function goTo(c,r){var a=disp(F.c,F.r),b=disp(c,r),dx=(b[0]-a[0])-(b[1]-a[1]),dy=(b[0]-a[0])+(b[1]-a[1]);
  F.nc=c;F.nr=r;F.dc=c-F.c;F.dr=r-F.r;F.u=0;F.fb=dy<0?1:0;F.fm=dx<0?1:0;F.m=1}
 function water(t){var a=disp(F.c,F.r),b=cdisp(F.tc,F.tr),dx=(b[0]-a[0])-(b[1]-a[1]),dy=(b[0]-a[0])+(b[1]-a[1]);
  if(dy)F.fb=dy<0?1:0;if(dx)F.fm=dx<0?1:0;   // turn toward the plot he waters
  F.m=2;F.until=t+WATER_MS;F.w=0;F.wp=[];F.lk=kk(F.c,F.r)}
 function trip(t){var r=nextStop(),p;
  if(r){F.w=1;F.wp=r;
   if(r.length){p=F.wp.shift();goTo(p[0],p[1])}
   else{F.w=0;F.wp=[];if(PL.crop[F.tg])water(t);else{F.m=0;F.until=t+700}}
   return}
  F.until=t+1500}
 function tick(t){var dt=LAST?Math.min(250,t-LAST):0,k=(S.me||"")+"|"+(S.fno||1),p;LAST=t;
  if(t>=NEXT){NEXT=t+SCAN_MS;scan()}
  if(!PL.n){F=null;return false}                          // no plots at all: he is hidden
  if(!F||k!==FK){FK=k;F=spawn();if(!F)return false;rest(t)}
  if(!vertOK(F.c,F.r)){F=null;return false}           // the tile under him is gone: start again
  if(F.m===1){
   F.u+=dt/FARMER_STEP_MS;
   if(F.u>=1){F.c=F.nc;F.r=F.nr;F.u=0;
    if(F.wp.length){p=F.wp.shift();if(edgeOK(F.c,F.r,p[0],p[1],1))goTo(p[0],p[1]);else{F.wp=[];F.w=0;F.m=0;F.until=t+700}}
    else if(F.w){F.w=0;if(PL.crop[F.tg])water(t);else{F.m=0;F.until=t+700}}  // stop reached: water if planted, else pause
    else{F.m=0;F.until=t+700}}
  }else if(F.m===2){if(t>=F.until){F.m=0;F.until=t}}      // done watering: go to the next plot
  else if(t>=F.until)trip(t);
  return true}
 // ================= hooks used by iso() in trees-art.js =================
 window.farmerList=function(cv,list,edit){
  D=null;
  if(edit||LOD!==1||!S||!cv||cv.id!=="field")return;
  var t=Date.now(),g=window.FARMER_G==="f"?"f":"m",fc,fr,q,p,a;
  if(!tick(t))return;
  fc=F.c+(F.nc-F.c)*F.u;fr=F.r+(F.nr-F.r)*F.u;
  q=disp(fc,fr);p=Pp(q[0],q[1]);
  D={x:p[0],y:p[1],g:g,back:F.m?F.fb:0,mir:F.fm,wave:!F.m&&F.wv>t,water:F.m===2,carry:F.m===1&&!!F.w&&!!PL.crop[F.tg],wx:0,wy:0};
  if(F.m===2){a=cdisp(F.tc,F.tr);a=Pp(a[0],a[1]);D.wx=a[0]-p[0];D.wy=a[1]-p[1];   // spray lands at the center of the plot
   var cx0=[],cy0=[],k,cc;for(k=0;k<4;k++){cc=disp(F.tc+(k&1),F.tr+(k>>1));cc=Pp(cc[0],cc[1]);cx0.push(cc[0]);cy0.push(cc[1])}
   D.rx=(Math.max.apply(null,cx0)-Math.min.apply(null,cx0))/2;D.ry=(Math.max.apply(null,cy0)-Math.min.apply(null,cy0))/2}   // half the plot's size on screen
  list.push([q[0]+q[1]+.3,-2,null])};
 // ---- watering can and water: drawn in the farmer's right hand ----
 function tipOf(x,y,m,ang,cs){var c=Math.cos(ang),s=Math.sin(ang),lx=22*cs,ly=-5*cs;return[x+m*(lx*c-ly*s),y+lx*s+ly*c]}
 function can(x,y,m,ang,cs){
  X.translate(x,y);X.scale(m,1);X.rotate(ang);
  X.lineJoin="round";X.lineCap="round";
  X.strokeStyle="#1d4a1a";X.lineWidth=1.4*cs;
  X.beginPath();X.arc(0,-6*cs,6.5*cs,Math.PI*1.1,Math.PI*1.9);X.stroke();                 // handle
  X.fillStyle="#44a646";X.beginPath();X.moveTo(-8*cs,-6*cs);X.lineTo(8*cs,-6*cs);X.quadraticCurveTo(11*cs,-6*cs,11*cs,-2*cs);
  X.lineTo(10*cs,8*cs);X.quadraticCurveTo(10*cs,10*cs,8*cs,10*cs);X.lineTo(-8*cs,10*cs);X.quadraticCurveTo(-10*cs,10*cs,-10*cs,8*cs);
  X.lineTo(-11*cs,-2*cs);X.quadraticCurveTo(-11*cs,-6*cs,-8*cs,-6*cs);X.closePath();X.fill();X.stroke();   // body
  X.fillStyle="rgba(255,255,255,.4)";X.fillRect(-7*cs,-3*cs,2*cs,9*cs);                   // highlight
  X.fillStyle="#2f7d2c";X.beginPath();X.moveTo(9*cs,0);X.lineTo(22*cs,-6*cs);X.lineTo(22*cs,-3*cs);X.lineTo(10*cs,5*cs);X.closePath();X.fill(); // spout
  X.fillStyle="#1d4a1a";X.fillRect(20*cs,-8*cs,4*cs,5*cs)}                              // rose
  
 // a hand closed around the top of the can handle (drawn in the can's own space, sizes in canvas pixels)
 function grip(x,y,m,ang,cs){
  X.translate(x,y);X.scale(m,1);X.rotate(ang);
  var hy=-12.5*cs;
  X.lineWidth=.5;X.strokeStyle="#6b3f22";
  X.fillStyle="#e8b58a";X.beginPath();X.ellipse(0,hy,2.7,2.2,0,0,6.2832);X.fill();X.stroke();   // closed fist around the handle
  X.fillStyle="#d89c70";X.beginPath();X.ellipse(-.4,hy+1.2,2.1,.9,0,0,6.2832);X.fill();          // lower fingers, shade
  X.fillStyle="#f2c9a2";X.beginPath();X.ellipse(.6,hy-1.1,1,.7,0,0,6.2832);X.fill();             // thumb highlight
 }
 // sprinkler spray: separate droplets leave the rose, arc out and land in a spread around the plant, then fade.
 // wet spots mark where drops have landed. Positions come from fixed math (no random), so nothing jumps between frames.
 // sprinkler spray: drops leave the rose and land spread over the WHOLE plot (rx, ry = half the plot's size on screen).
 // Positions come from fixed math (no random), so nothing jumps between frames.
 function pour(t,tx,ty,sx,sy,rx,ry){var s=FARMER_SCALE,i,p,x,y,r,a,f,ux,uy,q;
  rx=(rx||8)*.9;ry=(ry||4)*.9;
  // wet ground spots across the plot, drawn first so the drops sit on top
  for(i=0;i<12;i++){q=(t/700+i/12)%1;a=(i*2.399)%6.283;f=Math.sqrt(((i*37)%13+.5)/13);
   X.fillStyle="rgba(120,190,245,"+(.28*Math.sin(q*Math.PI))+")";
   X.beginPath();X.ellipse(tx+Math.cos(a)*rx*f,ty+Math.sin(a)*ry*f,(2.5+3*q)*s,(1.2+1.5*q)*s,0,0,6.2832);X.fill()}
  // 24 droplets, staggered, each landing on its own spot spread across the plot
  for(i=0;i<24;i++){
   p=(t/700+i/24)%1;
   a=(i*2.399)%6.283;
   f=Math.sqrt(((i*37)%23+.5)/23);
   ux=tx+Math.cos(a)*rx*f;uy=ty+Math.sin(a)*ry*f;
   x=sx+(ux-sx)*p;y=sy+(uy-sy)*p-16*s*Math.sin(p*Math.PI);
   r=(1.3-.5*p)*s+.35;
   X.fillStyle="rgba(90,170,245,"+(.95*(1-p*.4))+")";X.beginPath();X.arc(x,y,r,0,6.2832);X.fill();
   X.fillStyle="rgba(255,255,255,.85)";X.beginPath();X.arc(x-r*.35,y-r*.35,r*.35,0,6.2832);X.fill()}}
 window.farmerDraw=function(t){
  if(!D)return;
  var im=sheet(D.g);if(!im)return;
  var walk=F&&F.m===1,sc=FARMER_SCALE,m=D.mir?-1:1,i,row,br,a,hx,hy,ang,cs=sc*.75,L=40*sc,sx,sy,tp,ox,oy;
  // walking: the real walk frames. watering: the standing frame (arm at the side, reaching forward with the can).
  i=walk?Math.floor(((t/WALK_MS)%1)*8)%8:(D.wave&&!D.back&&!D.water&&!D.carry)?9+(Math.floor(t/260)&1):8;
  row=(D.back?2:0)+(D.mir?1:0);br=walk?0:Math.sin(t/900)*.012;
  X.fillStyle="rgba(10,20,5,.3)";X.beginPath();X.ellipse(D.x+2,D.y,9*sc+3,3.6*sc+1.2,0,0,7);X.fill();
  X.save();X.translate(D.x,D.y);if(br)X.scale(1,1+br);
  X.drawImage(im,i*CW,row*CH,CW,CH,-40*sc,-108*sc,CW*sc,CH*sc);X.restore();
  if(D.carry||D.water){
   var hq=HAND[i]||HAND[8],px=D.mir?80-hq[0]:hq[0];hx=D.x+(px-40)*sc;hy=D.y+(hq[1]-108)*sc;   // right hand of the frame being shown                                 // shoulder of the hand that holds the can
   if(D.water){a=.85;ang=.95+.08*Math.sin(t/420)}               // arm reaches forward, can tipped over the plant
   else{a=Math.sin((t/WALK_MS)*Math.PI*2)*.35;ang=Math.sin((t/WALK_MS)*Math.PI*2-.5)*.07}        // arm swings with the step, can follows the swing
   ox=hx-m*12.5*cs*Math.sin(ang);oy=hy+12.5*cs*Math.cos(ang);   // can origin: the top of the handle sits exactly in the hand
   X.save();can(ox,oy,m,ang,cs);X.restore();                    // can hangs from the hand
   X.save();grip(ox,oy,m,ang,cs);X.restore();                   // fingers closed around the handle
   if(D.water){tp=tipOf(ox,oy,m,ang,cs);X.save();pour(t,D.x+D.wx,D.y+D.wy-2*sc,tp[0],tp[1],D.rx,D.ry);X.restore()}}};
})();