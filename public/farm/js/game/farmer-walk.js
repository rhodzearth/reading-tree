/* ================= MAP =================
FILE: farm/js/game/farmer-walk.js
WHAT: The farmer (boy or girl, same choice as the avatar badge) walks around inside the farm map by himself/herself: strolls on free tiles, stops, breathes, sometimes waves.
DEFINES: window.farmerList(cv,list,edit) (called from iso() in render/trees-art.js, adds the farmer to the depth-sorted draw list) and window.farmerDraw(t) (draws him/her). Nothing else is global.
USES: S, tileFree (game/decorate-mode.js, later versions win), freeTile, Pp, X, LOD, CR, rp (render/iso-engine.js, decorations-art.js), window.FARMER_G (set by game/farmer-avatar.js).
USED BY: render/trees-art.js (two small lines inside iso()).
LOAD: farm.html, just above core/99-boot.js, after farmer-avatar.js.
TUNING: FARMER_SCALE (size), FARMER_STEP_MS (ms per tile, bigger = slower), FARMER_RADIUS (how far from his start tile he may roam).
Speed rule: no timers here. All walking pictures are drawn ONCE into small cached canvases; each frame is one drawImage. Nothing runs while the farm is not drawn (edit mode, visiting, zoomed far out).
END MAP ================================ */
(function(){
 var FARMER_SCALE=.8,FARMER_STEP_MS=1000,FARMER_RADIUS=14,WALK_MS=900;
 var SP={},SPG="",F=null,FK="",LAST=0,D=null,DIRS=[[1,0],[0,1],[-1,0],[0,-1]];

 // ================= pictures (made once, then copied) =================
 function oval(c,x,y,rx,ry,f){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.2832);c.fillStyle=f;c.fill()}
 function sph(c,x,y,rx,ry,a,b,ox,oy){c.save();c.translate(x,y);c.scale(rx,ry);var g=c.createRadialGradient(ox==null?-.3:ox,oy==null?-.4:oy,.05,0,0,1.1);g.addColorStop(0,a);g.addColorStop(1,b);c.beginPath();c.arc(0,0,1,0,6.2832);c.fillStyle=g;c.fill();c.restore()}
 function lin(c,x0,y0,x1,y1,s){var g=c.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<s.length;i+=2)g.addColorStop(s[i],s[i+1]);return g}
 //FIG START
 function figure(c,g,back,ph,wv){
  var f=g==="f",s=ph<0?0:Math.sin(ph*6.2832),lL=Math.max(0,s)*3,lR=Math.max(0,-s)*3,bob=ph<0?0:-Math.abs(s)*1.1,aL=s*2.6,aR=-aL,
   H1=f?"#9a5428":"#6b4526",H2=f?"#4f2610":"#2e1a0c",SK="#f2c79c",SKD="#d89c6c",SH=f?"#f4e6cf":"#b73228",D1="#4d82c4",D2="#2c568f",i,x,k=c.canvas.width/40;
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,40,64);c.lineCap="round";c.lineJoin="round";
  function leg(x,lift){var b=58-lift;c.beginPath();c.moveTo(x-3.3,39);c.lineTo(x+3.3,39);c.lineTo(x+3,b);c.lineTo(x-3,b);c.closePath();c.fillStyle=lin(c,x-3.3,0,x+3.3,0,[0,D1,1,D2]);c.fill();
   c.beginPath();c.moveTo(x-3.5,b-.6);c.lineTo(x+3.5,b-.6);c.lineTo(x+4.2,b+3.8);c.lineTo(x-4.2,b+3.8);c.closePath();c.fillStyle=lin(c,0,b-.6,0,b+3.8,[0,"#8a5630",1,"#3e2412"]);c.fill();
   c.fillStyle="#22140a";c.fillRect(x-4.2,b+3,8.4,.8)}
  function arm(sx,ex,ey,hx,hy){c.strokeStyle=SH;c.lineWidth=4.6;c.beginPath();c.moveTo(sx,23.8);c.lineTo(ex,ey);c.stroke();
   c.strokeStyle=SK;c.lineWidth=3.3;c.beginPath();c.moveTo(ex,ey);c.lineTo(hx,hy-1.4);c.stroke();oval(c,hx,hy,1.9,2,SK)}
  function arms(){arm(12.6,11.7,31+aL*.5,11.9,38.8+aL);
   if(wv)arm(27.4,32,19,33.4+wv*1.2,11.8);else arm(27.4,28.3,31+aR*.5,28.1,38.8+aR)}
  function hat(){sph(c,20,9.7,11.6,3.2,"#f6dc92","#c3943a",-.15,-.55);
   c.save();c.beginPath();c.moveTo(14.5,9.6);c.quadraticCurveTo(14.1,3.3,20,3.3);c.quadraticCurveTo(25.9,3.3,25.5,9.6);c.closePath();c.fillStyle=lin(c,14,0,26,0,[0,"#f6dc92",.45,"#efcf78",1,"#c9993f"]);c.fill();c.clip();
   c.fillStyle=f?"#d93f69":"#8a4a22";c.fillRect(13,7.2,14,2.1);c.fillStyle="rgba(255,255,255,.2)";c.fillRect(13,7.2,14,.5);
   c.strokeStyle="rgba(140,95,30,.25)";c.lineWidth=.3;for(x=4.4;x<7;x+=1.1){c.beginPath();c.moveTo(13,x);c.lineTo(27,x);c.stroke()}c.restore();
   if(f){sph(c,24.9,8.4,1.4,1.1,"#ff7fa2","#c02c58");sph(c,26.7,9,1.2,.9,"#ff7fa2","#c02c58")}}
  function hipband(){c.fillStyle=lin(c,13.6,0,26.4,0,[0,D1,1,D2]);c.fillRect(13.6,38.2,12.8,3.4);c.fillStyle="rgba(255,255,255,.18)";c.fillRect(13.6,38.2,12.8,.6)}
  leg(16.3,lL);leg(23.7,lR);
  c.save();c.translate(0,bob);
  if(!back){
   if(f)sph(c,20,19.5,6.9,9,H1,H2);
   c.fillStyle="#d79e72";c.fillRect(18,18.6,4,5);
   // shirt
   c.save();c.beginPath();c.moveTo(12,23.6);c.quadraticCurveTo(20,20.4,28,23.6);c.lineTo(26.6,39);c.lineTo(13.4,39);c.closePath();c.clip();
   c.fillStyle=lin(c,12,0,28,0,[0,SH,1,f?"#e6d3b4":"#9a2a22"]);c.fillRect(10,19,20,22);
   if(!f){c.fillStyle="rgba(40,10,8,.36)";for(x=13;x<28;x+=3.2)c.fillRect(x,19,1.1,22);for(x=22;x<40;x+=3.2)c.fillRect(10,x,20,1.1)}
   else{c.fillStyle="rgba(90,140,200,.55)";for(i=0;i<14;i++)c.fillRect(13+(i*7)%14,22+(i*5)%15,.8,.8)}
   c.restore();
   // overalls bib + straps
   c.beginPath();c.moveTo(15,29);c.lineTo(25,29);c.lineTo(25.8,40);c.lineTo(14.2,40);c.closePath();c.fillStyle=lin(c,14,0,26,0,[0,D1,1,D2]);c.fill();
   c.strokeStyle=D2;c.lineWidth=1.9;c.beginPath();c.moveTo(15.8,29);c.lineTo(16.7,22.6);c.moveTo(24.2,29);c.lineTo(23.3,22.6);c.stroke();
   c.strokeStyle="#e9c675";c.lineWidth=.3;c.setLineDash([.9,.7]);c.strokeRect(17.4,32.6,5.2,3.6);c.setLineDash([]);
   sph(c,15.8,29.6,.95,.95,"#fff2b8","#b98a22");sph(c,24.2,29.6,.95,.95,"#fff2b8","#b98a22");
   hipband();arms();
   // head
   sph(c,14.9,14,1.1,1.6,SK,SKD);sph(c,25.1,14,1.1,1.6,SK,SKD);
   sph(c,20,13.4,5.1,5.8,"#ffe3c4","#d89c6c",-.25,-.45);
   c.save();c.beginPath();c.ellipse(20,13.4,5.1,5.8,0,0,6.2832);c.clip();
   c.fillStyle=lin(c,0,10,0,13,[0,"rgba(50,25,10,.4)",1,"rgba(50,25,10,0)"]);c.fillRect(14,10,12,3.5);
   c.fillStyle=lin(c,0,14,0,19.4,[0,"rgba(150,80,40,0)",1,"rgba(150,80,40,.28)"]);c.fillRect(14,14,12,6);
   if(!f){c.fillStyle=lin(c,0,16,0,19.4,[0,"rgba(60,40,30,0)",1,"rgba(60,40,30,.2)"]);c.fillRect(14,16,12,4)}
   c.restore();
   oval(c,17.1,16.3,1.2,.8,"rgba(235,110,110,.3)");oval(c,22.9,16.3,1.2,.8,"rgba(235,110,110,.3)");
   oval(c,18,14.2,.95,1.05,"#2b1a0e");oval(c,22,14.2,.95,1.05,"#2b1a0e");oval(c,18.3,13.8,.3,.3,"#fff");oval(c,22.3,13.8,.3,.3,"#fff");
   c.strokeStyle=H2;c.lineWidth=f?.5:.8;c.beginPath();c.moveTo(16.4,12.2);c.quadraticCurveTo(18,11.4,19.3,12);c.moveTo(23.6,12.2);c.quadraticCurveTo(22,11.4,20.7,12);c.stroke();
   if(f){c.strokeStyle="#2b1a0e";c.lineWidth=.4;c.beginPath();c.moveTo(16.9,13.7);c.lineTo(16.2,13.1);c.moveTo(23.1,13.7);c.lineTo(23.8,13.1);c.stroke()}
   c.strokeStyle=f?"#cf4a60":"#a4523a";c.lineWidth=f?.7:.55;c.beginPath();c.arc(20,16.4,1.9,.25*Math.PI,.75*Math.PI);c.stroke();
   if(f){c.fillStyle=H1;c.beginPath();c.moveTo(14.6,12.6);c.quadraticCurveTo(18,8.6,25.6,12.4);c.lineTo(25.6,9);c.lineTo(14.6,9);c.closePath();c.fill();sph(c,15.6,19,1.7,5.4,H1,H2);sph(c,24.4,19,1.7,5.4,H1,H2)}
   else{c.fillStyle=H2;c.fillRect(15,11,1.6,4.4);c.fillRect(23.4,11,1.6,4.4);sph(c,20,10.9,5.3,1.9,H1,H2,-.2,-.5)}
   hat();
   if(f){[[26.8,25],[27.2,28],[27.4,31],[27.5,34]].forEach(function(p){sph(c,p[0],p[1],1.9,1.95,"#b46a36","#5a2c12")});oval(c,27.5,36.8,1.5,1,"#d93f69")}
  }else{
   c.fillStyle="#d79e72";c.fillRect(18,18.6,4,5);
   c.save();c.beginPath();c.moveTo(12,23.6);c.quadraticCurveTo(20,20.4,28,23.6);c.lineTo(26.6,39);c.lineTo(13.4,39);c.closePath();c.clip();
   c.fillStyle=lin(c,12,0,28,0,[0,SH,1,f?"#e6d3b4":"#9a2a22"]);c.fillRect(10,19,20,22);
   if(!f){c.fillStyle="rgba(40,10,8,.36)";for(x=13;x<28;x+=3.2)c.fillRect(x,19,1.1,22);for(x=22;x<40;x+=3.2)c.fillRect(10,x,20,1.1)}
   c.restore();
   c.beginPath();c.moveTo(14.6,28.4);c.lineTo(25.4,28.4);c.lineTo(26,40);c.lineTo(14,40);c.closePath();c.fillStyle=lin(c,14,0,26,0,[0,D1,1,D2]);c.fill();
   c.strokeStyle=D2;c.lineWidth=1.8;c.beginPath();c.moveTo(16.2,22.6);c.lineTo(24,29.6);c.moveTo(23.8,22.6);c.lineTo(16,29.6);c.stroke();
   c.strokeStyle="#e9c675";c.lineWidth=.3;c.setLineDash([.9,.7]);c.strokeRect(15.6,34.2,4,3.6);c.strokeRect(20.4,34.2,4,3.6);c.setLineDash([]);
   hipband();arms();
   sph(c,14.9,14,1.1,1.6,SK,SKD);sph(c,25.1,14,1.1,1.6,SK,SKD);
   sph(c,20,13.6,5.2,5.9,H1,H2,-.2,-.5);
   if(f){sph(c,20,21.5,6.9,9.6,H1,H2,-.2,-.5)}
   else{c.fillStyle="#cf9a70";c.fillRect(17.4,18.4,5.2,2)}
   c.strokeStyle="rgba(255,225,170,.3)";c.lineWidth=.35;for(i=0;i<4;i++){c.beginPath();c.moveTo(16.6+i*2.2,11.4);c.quadraticCurveTo(17.4+i*2.2,14,17+i*2.2,17.4);c.stroke()}
   hat();
   if(f){[[20,24.5],[20,27.6],[20,30.7],[20,33.8]].forEach(function(p){sph(c,p[0],p[1],2,2.05,"#b46a36","#5a2c12")});oval(c,20,36.6,1.6,1,"#d93f69")}
  }
  c.restore();
 }
 //FIG END

 // frames: 0-7 walk, 8 stand, 9-10 wave (front only)
 function spr(g,back,i){var key=(back?"b":"f")+i,cv;if(SPG!==g){SP={};SPG=g}
  cv=SP[key];if(cv)return cv;
  cv=document.createElement("canvas");cv.width=80;cv.height=128;
  figure(cv.getContext("2d"),g,back,i<8?i/8:-1,i===9?1:i===10?-1:0);SP[key]=cv;return cv}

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
  var i=F&&F.m?Math.floor(((t/WALK_MS)%1)*8)%8:D.wave?9+(Math.floor(t/260)&1):8,
   im=spr(D.g,D.back,i),br=F&&F.m?0:Math.sin(t/900)*.012,sc=FARMER_SCALE;
  X.fillStyle="rgba(10,20,5,.3)";X.beginPath();X.ellipse(D.x+2,D.y,9*sc+2,3.6*sc+.8,0,0,7);X.fill();
  X.save();X.translate(D.x,D.y);if(D.mir)X.scale(-1,1);if(br)X.scale(1,1+br);
  X.drawImage(im,-20*sc,-62*sc,40*sc,64*sc);X.restore()};
})();