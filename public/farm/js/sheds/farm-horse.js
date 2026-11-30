/* ===== MAP =====
FILE: farm/js/sheds/farm-horse.js
WHAT: The horse placed on the farm. A standing copy of the shed horse (horse-shed.js, drawHorse 3D engine). Drawn ONCE into cached pictures by asprite(): body+legs+tail+mane-free (part 1) and neck+head+mane (part 2). drawQuad rotates only the head (part 2).
DEFINES: DEC.a_horse (replaced)
USES: market/animals-art.js (DEC, ANP, ANPV, X)
USED BY: market/animals-art.js (asprite, drawQuad)
LOAD: farm.html: directly ABOVE core/99-boot.js (after animals-art.js)
COPY OF: sheds/horse-shed.js drawHorse (not linked: change both if the shed horse changes). SC = size on the farm.
===== */
(function(){
var SC=.42,PSN=.55,PCS=Math.sqrt(1-PSN*PSN),LGX=-.5,LGY=.8,LGZ=.45,LSX,LSY,HX=0,HY=0,HS=1,CA=1,SA=0,PN=0,PR=[],PX=0,PY=0,PD=0,n,cx,P=null,FUR=[],FU=["rgba(30,10,0,.2)","rgba(255,228,190,.14)"],FW=.016,PDEF=null,PWL={},
 LGN=Math.sqrt(LGX*LGX+LGY*LGY+LGZ*LGZ);
LGX/=LGN;LGY/=LGN;LGZ/=LGN;LSX=LGX;LSY=-LGY*PCS+LGZ*PSN;n=Math.sqrt(LSX*LSX+LSY*LSY);LSX/=n;LSY/=n;
for(n=0;n<360;n++)PR.push({t:0,d:0,x:0,y:0,rx:1,ry:1,th:0,hx:0,hy:0,c:null,x1:0,y1:0,x2:0,y2:0,w:1});
for(n=0;n<40;n++)FUR.push({x:Math.cos(n*2.4)*Math.sqrt((n+.5)/40)*.82,y:Math.sin(n*2.4)*Math.sqrt((n+.5)/40)*.82,l:.06+(n*7%5)*.012});
function mixc(a,b,f){var A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),r=(A>>16)*(1-f)+(B>>16)*f,g=((A>>8)&255)*(1-f)+((B>>8)&255)*f,bl=(A&255)*(1-f)+(B&255)*f;return"rgb("+(r|0)+","+(g|0)+","+(bl|0)+")"}
function cset(m,d){return[mixc(m,"#ffffff",.3),mixc(m,"#fff2dc",.14),m,mixc(d,m,.97),1]}
function pal(){P={m:"#8d4f2b",d:"#5b3017",k:"#1c120a",n:"#d9a08a",b:0};
 P.c=cset(P.m,P.d);P.c2=[mixc(P.m,P.d,.5),mixc(P.m,P.d,.6),mixc(P.d,P.m,.35),mixc(P.d,"#000000",.3),1];
 P.sk=["#ffffff","#fbf8f2","#ece6da","#a8a091"];P.hf=["#6a5a50","#3a2c26","#241a16","#0e0908"];P.ey=["#8a6a44","#2a1a10","#130b07","#050302"];P.nn=[P.n,P.n,mixc(P.n,"#000000",.2),mixc(P.n,"#000000",.4)];
 P.cb=P.c.slice();P.cb[5]=1;P.cm=[P.c[1],P.c[2],P.c[2],P.c[3],1,1];
 var q1=mixc(P.m,P.k,.74),q2=mixc(P.m,P.k,.88);
 P.lg=[mixc(q1,"#ffffff",.12),q1,q1,mixc(q1,"#000000",.4),1];P.lg2=[mixc(q2,"#ffffff",.1),q2,q2,mixc(q2,"#000000",.4),1];
 P.mh=[mixc(P.k,"#8a8f9c",.3),mixc(P.k,"#6a6f7c",.2),P.k,mixc(P.k,"#000000",.35)];
 P.sh=["rgba(20,6,0,.6)","rgba(20,6,0,.42)","rgba(20,6,0,.2)","rgba(20,6,0,0)",1];P.hl=["rgba(255,238,205,.55)","rgba(255,228,185,.34)","rgba(255,216,165,.14)","rgba(255,216,165,0)",1]}
function pj(x,y,z){var xx=x*CA-z*SA,zz=x*SA+z*CA;PX=HX+xx*HS;PY=HY+(-y*PCS+zz*PSN)*HS;PD=zz*PCS+y*PSN}
function el(x,y,z,rx,ry,rz,tau,col,bias){var o=PR[PN++],c1=Math.cos(tau),s1=Math.sin(tau),s11=0,s22=0,s12=0,i,ax,ay,az,xx,zz,vx,vy,th,m,q,u,v;
 pj(x,y,z);o.t=0;o.x=PX;o.y=PY;o.d=PD+(bias||0);
 for(i=0;i<3;i++){ax=i===0?c1*rx:i===1?-s1*ry:0;ay=i===0?s1*rx:i===1?c1*ry:0;az=i===2?rz:0;xx=ax*CA-az*SA;zz=ax*SA+az*CA;vx=xx;vy=-ay*PCS+zz*PSN;s11+=vx*vx;s22+=vy*vy;s12+=vx*vy}
 th=.5*Math.atan2(2*s12,s11-s22);m=(s11+s22)/2;q=Math.sqrt((s11-s22)*(s11-s22)/4+s12*s12);
 o.rx=Math.sqrt(Math.max(.02,m+q))*HS;o.ry=Math.sqrt(Math.max(.02,m-q))*HS;o.th=th;
 u=LSX*Math.cos(th)+LSY*Math.sin(th);v=-LSX*Math.sin(th)+LSY*Math.cos(th);o.hx=u*.3;o.hy=v*.3;o.c=col}
function hr(x0,y0,z0,x1,y1,z1,x2,y2,z2,w,col,bias){var o=PR[PN++];pj(x0,y0,z0);o.t=1;o.x=PX;o.y=PY;o.d=PD+(bias||0);pj(x1,y1,z1);o.x1=PX;o.y1=PY;pj(x2,y2,z2);o.x2=PX;o.y2=PY;o.w=w*HS;o.c=col}
function fur(){var i,f;cx.lineCap="round";cx.lineWidth=FW;cx.strokeStyle=FU[0];cx.beginPath();for(i=0;i<FUR.length;i++){f=FUR[i];cx.moveTo(f.x,f.y);cx.lineTo(f.x-f.l*.45,f.y+f.l)}cx.stroke();cx.strokeStyle=FU[1];cx.beginPath();for(i=0;i<FUR.length;i++){f=FUR[i];cx.moveTo(f.x+.07,f.y-.03);cx.lineTo(f.x+.07-f.l*.45,f.y-.03+f.l)}cx.stroke()}
function drawPart(o,g,c){
 if(o.t===0){c=o.c;cx.save();cx.translate(o.x,o.y);cx.rotate(o.th);cx.scale(o.rx,o.ry);
  g=cx.createRadialGradient(o.hx,o.hy,.03,o.hx*.25,o.hy*.25,1.1);g.addColorStop(0,c[0]);g.addColorStop(.17,c[1]);g.addColorStop(.55,c[2]);if(c[4]){g.addColorStop(.86,c[3]);g.addColorStop(1,"rgba(0,0,0,0)")}else g.addColorStop(1,c[3]);
  cx.fillStyle=g;cx.beginPath();cx.arc(0,0,1,0,7);cx.fill();if(c[5])fur();cx.restore()}
 else{c=o.c;cx.lineCap="round";cx.strokeStyle=c[3];cx.lineWidth=o.w*1.15;cx.beginPath();cx.moveTo(o.x,o.y);cx.quadraticCurveTo(o.x1,o.y1,o.x2,o.y2);cx.stroke();
  cx.strokeStyle=c[2];cx.lineWidth=o.w*.8;cx.stroke();cx.strokeStyle=c[1];cx.lineWidth=o.w*.3;cx.save();cx.translate(-o.w*.18,-o.w*.22);cx.stroke();cx.restore()}}
function sortParts(){var i,j,o;for(i=1;i<PN;i++){o=PR[i];for(j=i-1;j>=0&&PR[j].d>o.d;j--)PR[j+1]=PR[j];PR[j+1]=o}}
/* a flat decal painted on the coat, and the coat patterns (copy of dec/pattern in sheds/horse-shed.js and render/jungle-sea.js) */
function dec(x,y,z,rx,ry,rz,tau,col,dz){el(x,y,z,rx,ry,rz,tau,col,52.2+dz+x*SA*.4-((x*SA+z*CA)*PCS+y*PSN))}
function pattern(P,by,rs){var i,a,b,x,y,r;
 if(P.pat==="pinto"){
  dec(-10,74+by,0,19,12,12,.12,P.wh,0);dec(-1,83+by,0,15,7,10,-.1,P.wh,0);dec(-24,79+by,0,12,10,11,.2,P.wh,0);
  dec(-33,70+by,0,9,12,11,0,P.wh,0);dec(12,72+by,0,8,9,10,.3,P.wh,0)}
 else if(P.pat==="blanket"){
  dec(-30,78+by,0,17,13,13,-.1,P.wh,0);dec(-16,86+by,0,14,6,10,0,P.wh,0);
  for(i=0;i<16;i++){a=rs(i);b=rs(i+50);x=-44+a*34;y=68+b*20;dec(x,y+by,0,2.2+a*1.6,2.4+b*1.4,3,0,P.dk,.1)}}
 else if(P.pat==="app"){
  for(i=0;i<34;i++){a=rs(i+3);b=rs(i+90);x=-44+a*74;y=55+b*34;r=1.8+rs(i+200)*2.4;dec(x,y+by,0,r,r*1.05,3,0,P.dk,.1)}}
 else if(P.pat==="dapple"){
  for(i=0;i<22;i++){a=rs(i+7);b=rs(i+120);x=-42+a*72;y=56+b*30;r=3+rs(i+300)*2.6;dec(x,y+by,0,r*1.5,r,3,0,i%2?P.dl:P.dd,.1)}}
 else if(P.pat==="dun"){
  dec(-6,89+by,0,29,2.4,3,0,P.st,.1);dec(20,76+by,0,2.4,10,3,0,P.st,.1)}}
/* part 1 = body, legs, tail. part 2 = neck, head, ears, halter, mane, forelock. Standing pose, head up, side view. */
function build(part){var by=6,br=1,cc=P.cb,cf=P.c2,a1,a2,hA,N0x,N0y,N1x,N1y,N2x,N2y,hx,hy,ux,uy,i,u,w,ox,oy,ang,px,py,sg,l,len,sw,ef=0;
   if(P.fu){FU=[P.fu[0],P.fu[1]];FW=P.fu[2]}else{FU=["rgba(30,10,0,.2)","rgba(255,228,190,.14)"];FW=.016}
 PN=0;
 if(part===1){
  el(-4,67+by,0,31,23*br,15*br,0,cc);el(23,68+by,0,19,25*br,14*br,.05,cc,.05);el(-31,71+by,0,19,23,15.2,-.1,cc,.05);
  el(-6,84+by,0,27,9,10.5,0,cc,.04);el(25,88+by,0,11,8,6.6,.12,cc,.06);
  el(-1,52+by,0,27,10,13,0,cf,-.3);
  [-1,1].forEach(function(sd){el(22,63+by,sd*7,10,16,5,.15,P.cm,.1);el(-33,61+by,sd*8,12,17,5.5,-.2,P.cm,.1)});
  if(!P.wp){el(-3,48+by,0,30,6.5,12.5,0,P.sh,10.8);el(-20,53+by,0,12,8,12,0,P.sh,7.9);el(13,57+by,0,6,10,10,0,P.sh,5.5);
  el(-6,86+by,0,26,5,9,0,P.hl,-10.1);el(22,78+by,0,9,10,9,0,P.hl,-6);el(-33,83+by,0,11,8,9,0,P.hl,-8.5)}
  if(P.wp){dec(-3,48+by,0,30,6.5,12.5,0,P.sh,.6);dec(-20,53+by,0,12,8,12,0,P.sh,.6);dec(13,57+by,0,6,10,10,0,P.sh,.6);dec(-6,86+by,0,26,5,9,0,P.hl,.7);dec(22,78+by,0,9,10,9,0,P.hl,.7);dec(-33,83+by,0,11,8,9,0,P.hl,.7);
   pattern(P,by,function(n){var v=Math.sin(n*12.9898+P.sd)*43758.5453;return v-Math.floor(v)})}
  [[0,22,9.5],[0,22,-9.5],[1,-30,10],[1,-30,-10]].forEach(function(L){var hind=L[0],x0=L[1],z0=L[2],y0=72,kx,ky,fx2,fy2,tx2,ty2,hx2,hy2,sx,sy,bd,bc,lc;
   pj(0,64,0);bd=PD;pj(x0,y0,z0);bc=PD<bd-1?cf:P.cm;lc=(P.sock&&P.sk)?P.sk:(bc===cf?P.lg2:P.lg);
   if(!hind){kx=x0;ky=y0-33;fx2=kx;fy2=ky-30;tx2=fx2+2;ty2=fy2-8;hx2=tx2+2;hy2=ty2-3.5;
    ang=Math.atan2(ky-y0,kx-x0);el(x0+(kx-x0)*.3,y0+(ky-y0)*.3,z0,13,10,7.6,ang,bc);el(x0+(kx-x0)*.7,y0+(ky-y0)*.7,z0,11,6.4,6,ang,bc);el(kx,ky,z0,5.8,5.8,5,0,bc);
    ang=Math.atan2(fy2-ky,fx2-kx);el((kx+fx2)/2,(ky+fy2)/2,z0,16,4.1,3.8,ang,lc);el(fx2,fy2,z0,4.6,4.6,4.1,0,lc)}
   else{sx=x0+5;sy=y0-9;kx=sx-12;ky=sy-26;fx2=kx+5;fy2=ky-27;tx2=fx2+2;ty2=fy2-8;hx2=tx2+2;hy2=ty2-3.5;
    ang=Math.atan2(ky-sy,kx-sx);el(sx+(kx-sx)*.3,sy+(ky-sy)*.3,z0,13,11,8,ang,bc);el(sx+(kx-sx)*.7,sy+(ky-sy)*.7,z0,11,6.8,6.2,ang,bc);el(kx,ky,z0,6,6.4,5.1,0,bc);
    ang=Math.atan2(fy2-ky,fx2-kx);el((kx+fx2)/2,(ky+fy2)/2,z0,16,4.2,3.9,ang,lc);el(fx2,fy2,z0,4.7,4.7,4.2,0,lc)}
   ang=Math.atan2(ty2-fy2,tx2-fx2);el((fx2+tx2)/2,(fy2+ty2)/2,z0,6.4,4.2,4,ang,lc);
   el(hx2,hy2+1,z0,7.2,4.4,6.2,Math.atan2(hy2-ty2,hx2-tx2)*.5,P.hf,.15)});
  for(i=0;i<30;i++){sg=(i-14.5)*.42;l=((i*37)%7-3)*1.6;hr(-48,92+by,sg*.4,-64+l*.6-(i%4)*1.5,76,sg*1.4,-63+l*1.4-(i%5)*2.4,26+Math.abs(sg)*1.6+(i%3)*5+(i%7),sg*2.2,3.2,P.mh,-2.5)}
 }
 if(part===2){
  a1=58*Math.PI/180;a2=46*Math.PI/180;hA=-56*Math.PI/180;
  N0x=30;N0y=80+by;N1x=N0x+30*Math.cos(a1);N1y=N0y+30*Math.sin(a1);N2x=N1x+27*Math.cos(a2);N2y=N1y+27*Math.sin(a2);
  el((N0x+N1x)/2,(N0y+N1y)/2,0,21,17,10.4,a1,cc);el(N1x,N1y,0,12.5,13.5,8.6,0,cc);el((N1x+N2x)/2,(N1y+N2y)/2,0,17.5,11,7.6,a2,cc);
  hx=Math.cos(hA);hy=Math.sin(hA);ux=-hy;uy=hx;
    if(P.hc)cc=P.hc;
  el(N2x+hx*1.5,N2y+hy*1.5,0,11,12,8.6,hA,cc);
  el(N2x+hx*8+ux*-8.5,N2y+hy*8+uy*-8.5,0,12.5,10.5,7.4,hA,cc,-.2);
  el(N2x+hx*18+ux*-1.5,N2y+hy*18+uy*-1.5,0,15,6.8,5.6,hA,cc);
  el(N2x+hx*29+ux*-2.8,N2y+hy*29+uy*-2.8,0,6.6,5.8,5.2,hA,P.b?P.nn:(P.mzc||cc),.1);
  el(N2x+hx*28.5+ux*-8.6,N2y+hy*28.5+uy*-8.6,0,4.8,3.6,4.1,hA,P.nn,.1);
    if(P.b)el(N2x+hx*14.4+ux*5.6,N2y+hy*14.4+uy*5.6,0,13.6,1.8,2.8,hA,P.sk,.6);
  [-1,1].forEach(function(sd){
   el(N2x+hx*5.4+ux*3.6,N2y+hy*5.4+uy*3.6,sd*7.8,3,3.2,1.3,hA,P.ey,.8);el(N2x+hx*5.9+ux*4.3,N2y+hy*5.9+uy*4.3,sd*8.5,1,1,.6,hA,P.sk,1.2);
   el(N2x+hx*33.4+ux*-2.4,N2y+hy*33.4+uy*-2.4,sd*3,2,1.5,1.2,hA,P.hf,.9);
   el(N2x+ux*10-hx*2,N2y+uy*10-hy*2,sd*5.2,7.4,2.8,1.7,hA+Math.PI/2+sd*ef,cc,.2);el(N2x+ux*10-hx*1.4,N2y+uy*10-hy*1.4,sd*5.6,4.8,1.6,1.1,hA+Math.PI/2+sd*ef,P.nn,.45)});
  el(N2x+hx*22.5+ux*-1.8,N2y+hy*22.5+uy*-1.8,0,1.8,7.4,6.3,hA,["#9a6a3a","#7a4a24","#5e3416","#2a1608"],.3);
  for(i=0;i<64;i++){u=i/63;sw=Math.sin(i*.6)*(1.8+u*1.8);
   if(u<.5){ox=N0x+(N1x-N0x)*u*2;oy=N0y+(N1y-N0y)*u*2;ang=a1}else{ox=N1x+(N2x-N1x)*(u-.5)*2;oy=N1y+(N2y-N1y)*(u-.5)*2;ang=a2}
   w=14.5*(1-u)+10*u;px=ox-Math.sin(ang)*w*.92;py=oy+Math.cos(ang)*w*.92;sg=i%2?1:-1;len=17+(1-u)*13+((i*5)%7)*1.8;
   hr(px,py,sg*.6,px-4+sw*.5,py+3,sg*3.6,px-9+sw,py-len*.8,sg*(5.4+u*2),2.5-u*.6,P.mh,sg*.4)}
  for(i=0;i<6;i++){hr(N2x+hx*5+ux*8,N2y+hy*5+uy*8,(i-2.5)*1.5,N2x+hx*8+ux*10,N2y+hy*8+uy*10,(i-2.5)*2.6,N2x+hx*12+ux*3+Math.sin(i)*.8,N2y+hy*12+uy*3,(i-2.5)*2.4,2.2,P.mh,.5)}
 }
 sortParts()}
function render(p,part){var i,g;cx=X;HX=p[0];HY=p[1];HS=SC;build(part);
 if(part===1){cx.save();cx.translate(p[0]+2,p[1]);cx.scale(1,.3);g=cx.createRadialGradient(0,0,2,0,0,SC*95);g.addColorStop(0,"rgba(10,20,5,.45)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,SC*95,0,7);cx.fill();cx.restore()}
 for(i=0;i<PN;i++)drawPart(PR[i])}
DEC.a_horse=function(p){var o=ANP,hp=(ANCOLP&&ANCOLP.hp!=null&&WH_PAL[ANCOLP.hp])?ANCOLP.hp:-1;
 if(hp>=0){P=PWL[hp]||(PWL[hp]=WH.mkP(WH_PAL[hp]));P.wp=1;P.sd=hp*1.7}else{if(!PDEF){pal();PDEF=P}P=PDEF}
 if(o===0||o===1)render(p,1);
 if(o===0||o===2)render(p,2);
 HX=p[0];HY=p[1];HS=SC;pj(30,86,0);ANPV={h:[PX-p[0],PY-p[1]],t:[-30,-40]}};
})();
/* END of farm/js/sheds/farm-horse.js */