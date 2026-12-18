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
 var PL={walk:{},crop:{},n:0,cn:0},NEXT=0; // plot tiles, plot tiles with a crop, counts (rebuilt every SCAN_MS)

 // ================= pictures: the sheet is loaded once per gender, then only copied =================
 function sheet(g){var im=IMG[g];if(!im){im=IMG[g]=new Image();im.src=FARMER_IMG+g+".png"}return im.complete&&im.naturalWidth?im:null}

 // ================= where he/she goes =================
 function free(c,r){return !!PL.walk[kk(c,r)]}   // only plot tiles can be walked on
 function kk(c,r){return(c+2048)*4096+r+2048}
 function scan(){var i,q,k,n=0,cn=0,w={},c={};
  for(i=0;i<S.np;i++){q=S.pp[i];if(!q)continue;k=kk(q[0],q[1]);w[k]=1;n++;if(S.plots[i]){c[k]=1;cn++}}
  PL={walk:w,crop:c,n:n,cn:cn}}
 // breadth-first search over plot tiles: the nearest planted plot (not the one just watered), or [] if he stands on the only one
 function route(){var sc=F.c,sr=F.r,ks=kk(sc,sr),q=[[sc,sr]],prev={},seen={},h=0,cur,kc,j,nb,nk,out,x,kx;
  seen[ks]=1;
  while(h<q.length){cur=q[h++];kc=kk(cur[0],cur[1]);
   if(PL.crop[kc]&&kc!==F.lk){out=[];x=cur;kx=kc;
    while(kx!==ks){out.unshift(x);x=prev[kx];kx=kk(x[0],x[1])}
    return out}
   for(j=0;j<4;j++){nb=[cur[0]+DIRS[j][0],cur[1]+DIRS[j][1]];nk=kk(nb[0],nb[1]);
    if(seen[nk]||!PL.walk[nk])continue;seen[nk]=1;prev[nk]=cur;q.push(nb)}}
  return PL.crop[ks]?[]:null}
 function disp(c,r){return(typeof CR!=="undefined"&&CR&&typeof rp==="function")?rp(c+.5,r+.5):[c+.5,r+.5]}
 function spawn(){var i,q,s=null;for(i=0;i<S.np;i++){q=S.pp[i];if(!q)continue;if(!s)s=q;if(S.plots[i]){s=q;break}}
  return s?{c:s[0],r:s[1],nc:s[0],nr:s[1],u:0,m:0,n:0,until:0,hc:s[0],hr:s[1],dc:1,dr:0,fb:0,fm:0,wv:0,wp:[],w:0,lk:-1}:null}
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
 function water(t){F.m=2;F.until=t+WATER_MS;F.w=0;F.wp=[];F.lk=kk(F.c,F.r)}
 function trip(t){var r=PL.cn?route():null,p;
  if(r){F.w=1;F.wp=r;if(r.length){p=F.wp.shift();goTo(p[0],p[1])}else water(t);return}
  F.w=0;F.wp=[];F.n=3+Math.floor(Math.random()*7);
  if(pick())F.m=1;else F.until=t+1500+Math.random()*1500}
 function tick(t){var dt=LAST?Math.min(250,t-LAST):0,k=(S.me||"")+"|"+(S.fno||1),p;LAST=t;
  if(t>=NEXT){NEXT=t+SCAN_MS;scan()}
  if(!PL.n){F=null;return false}                          // no plots at all: he is hidden
  if(!F||k!==FK){FK=k;F=spawn();if(!F)return false;rest(t)}
  if(!free(F.c,F.r)){F=null;return false}                 // the plot under him was removed: start again on a plot
  if(F.m===1){
   F.u+=dt/FARMER_STEP_MS;
   if(F.u>=1){F.c=F.nc;F.r=F.nr;F.u=0;
    if(F.wp.length){p=F.wp.shift();if(free(p[0],p[1]))goTo(p[0],p[1]);else{F.wp=[];F.w=0;rest(t)}}
    else if(F.w)water(t);                                  // arrived at the planted plot: water it
    else if(--F.n<=0||!pick())rest(t)}                     // idle wander on plots, as before
  }else if(F.m===2){if(t>=F.until){F.m=0;F.until=t}}      // done watering: next planted plot
  else if(t>=F.until)trip(t);
  return true}
 // ================= hooks used by iso() in trees-art.js =================
 window.farmerList=function(cv,list,edit){
  D=null;
  if(edit||LOD!==1||!S||!cv||cv.id!=="field")return;
  var t=Date.now(),g=window.FARMER_G==="f"?"f":"m",fc,fr,q,p;
  if(!tick(t))return;
  fc=F.c+(F.nc-F.c)*F.u;fr=F.r+(F.nr-F.r)*F.u;
  q=disp(fc,fr);p=Pp(q[0],q[1]);
  D={x:p[0],y:p[1],g:g,back:F.m?F.fb:0,mir:F.fm,wave:!F.m&&F.wv>t,water:F.m===2};
  list.push([q[0]+q[1]+1.5,-2,null])};
 window.farmerDraw=function(t){
  if(!D)return;
  var im=sheet(D.g);if(!im)return;
  var walk=F&&F.m===1,i,row,br,sc=FARMER_SCALE,j,fy;
  // watering uses the wave frames as a stand-in (the sheet has no watering pose); back-facing rows have no wave frames
  i=walk?Math.floor(((t/WALK_MS)%1)*8)%8:D.water?(D.back?8:9+(Math.floor(t/300)&1)):(D.wave&&!D.back)?9+(Math.floor(t/260)&1):8;
  row=(D.back?2:0)+(D.mir?1:0);br=walk?0:Math.sin(t/900)*.012;
  X.fillStyle="rgba(10,20,5,.3)";X.beginPath();X.ellipse(D.x+2,D.y,9*sc+3,3.6*sc+1.2,0,0,7);X.fill();
  X.save();X.translate(D.x,D.y);if(br)X.scale(1,1+br);
  X.drawImage(im,i*CW,row*CH,CW,CH,-40*sc,-108*sc,CW*sc,CH*sc);X.restore();
  if(D.water){X.save();X.fillStyle="rgba(120,190,255,.9)";
   for(j=0;j<3;j++){fy=(t/240+j/3)%1;X.beginPath();X.arc(D.x+(12+j*2)*sc,D.y-58*sc+fy*52*sc,1.6*sc+.6,0,6.2832);X.fill()}
   X.restore()}};
})();