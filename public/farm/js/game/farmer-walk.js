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
 var FARMER_SCALE=.52,FARMER_STEP_MS=1000,FARMER_RADIUS=14,WALK_MS=900,FARMER_IMG="farm/img/farmer_",CW=80,CH=120;
 var IMG={},F=null,FK="",LAST=0,D=null,DIRS=[[1,0],[0,1],[-1,0],[0,-1]];

 // ================= pictures: the sheet is loaded once per gender, then only copied =================
 function sheet(g){var im=IMG[g];if(!im){im=IMG[g]=new Image();im.src=FARMER_IMG+g+".png"}return im.complete&&im.naturalWidth?im:null}

 // ================= where he/she goes =================
 function free(c,r){try{return !!tileFree(c,r)}catch(e){return false}}
 function disp(c,r){return(typeof CR!=="undefined"&&CR&&typeof rp==="function")?rp(c+.5,r+.5):[c+.5,r+.5]}
 function spawn(){var p=null;try{p=freeTile()}catch(e){}
  return p?{c:p[0],r:p[1],nc:p[0],nr:p[1],u:0,m:0,n:0,until:0,hc:p[0],hr:p[1],dc:1,dr:0,fb:0,fm:0,wv:0}:null}
 function pick(){var o=DIRS.slice().sort(function(){return Math.random()-.5}),i,d,nc,nr,a,b,dx,dy;
  if((F.dc||F.dr)&&Math.random()<.65)o.unshift([F.dc,F.dr]);
  for(i=0;i<o.length;i++){d=o[i];nc=F.c+d[0];nr=F.r+d[1];
   if(Math.abs(nc-F.hc)+Math.abs(nr-F.hr)>FARMER_RADIUS)continue;
   if(free(nc,nr)){a=disp(F.c,F.r);b=disp(nc,nr);dx=(b[0]-a[0])-(b[1]-a[1]);dy=(b[0]-a[0])+(b[1]-a[1]);
    F.nc=nc;F.nr=nr;F.dc=d[0];F.dr=d[1];F.u=0;F.fb=dy<0?1:0;F.fm=dx<0?1:0;return true}}
  return false}
 function rest(t){F.m=0;F.until=t+1200+Math.random()*4200;F.wv=Math.random()<.35?t+1800:0}
 function tick(t){var dt=LAST?Math.min(250,t-LAST):0,k=(S.me||"")+"|"+(S.fno||1);LAST=t;
  if(!F||k!==FK){FK=k;F=spawn();if(!F)return false;rest(t)}
  if(F.m===0){
   if(t>=F.until){
    if(!free(F.c,F.r)){F=null;return false}     // something was built on this tile: start again somewhere free
    F.n=3+Math.floor(Math.random()*7);
    if(pick())F.m=1;else F.until=t+1500+Math.random()*1500}
  }else{
   F.u+=dt/FARMER_STEP_MS;
   if(F.u>=1){F.c=F.nc;F.r=F.nr;F.u=0;
    if(!free(F.c,F.r)){F=null;return false}
    if(--F.n<=0||!pick())rest(t)}}
  return true}

 // ================= hooks used by iso() in trees-art.js =================
 window.farmerList=function(cv,list,edit){
  D=null;
  if(edit||LOD!==1||!S||!cv||cv.id!=="field")return;
  var t=Date.now(),g=window.FARMER_G==="f"?"f":"m",fc,fr,q,p;
  if(!tick(t))return;
  fc=F.c+(F.nc-F.c)*F.u;fr=F.r+(F.nr-F.r)*F.u;
  q=disp(fc,fr);p=Pp(q[0],q[1]);
  D={x:p[0],y:p[1],g:g,back:F.m?F.fb:0,mir:F.fm,wave:!F.m&&F.wv>t};
  list.push([q[0]+q[1],-2,null])};
 window.farmerDraw=function(t){
  if(!D)return;
  var im=sheet(D.g);if(!im)return;
  var walk=F&&F.m,i=walk?Math.floor(((t/WALK_MS)%1)*8)%8:D.wave?9+(Math.floor(t/260)&1):8,
   row=(D.back?2:0)+(D.mir?1:0),br=walk?0:Math.sin(t/900)*.012,sc=FARMER_SCALE;
  X.fillStyle="rgba(10,20,5,.3)";X.beginPath();X.ellipse(D.x+2,D.y,9*sc+3,3.6*sc+1.2,0,0,7);X.fill();
  X.save();X.translate(D.x,D.y);if(br)X.scale(1,1+br);
  X.drawImage(im,i*CW,row*CH,CW,CH,-40*sc,-108*sc,CW*sc,CH*sc);X.restore()};
})();