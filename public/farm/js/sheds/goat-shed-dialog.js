function goatDlg(shId){var sd=dcById(shId),dlg=$("dlg"),body=$("dlgBody"),W=640,H=Math.min(1300,Math.round(640*Math.max(300,innerHeight-252)/Math.min(innerWidth-32,560))),FY0=H*.4,FY1=H*.95,Z=1.5,cv,cx,bg,goats=[],raf=0,last=0,alive=true,fx=[],shPt=[],sig="",lastSig=0,seed=7;
 if(!sd)return;
   var rm=0,pos=0,swp=0,bgL,bgR,kids={};
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function close(){alive=false;cancelAnimationFrame(raf);dlg.style.display="none";body.style.cssText="";dlg.onclick=null}
 function ripe(c){var f=FTD[c.k];return !!f&&nowT()-(c.t||0)>=f.ms}
 function barnCows(){return stored().filter(function(s){var o=s.t==="d"&&dcById(s.id);return o&&o.k==="a_goat"})}
 function mkBg(ew){var b=document.createElement("canvas"),g=b.getContext("2d"),i,x,y,gr;b.width=W;b.height=H;
  gr=g.createLinearGradient(0,0,0,FY0);gr.addColorStop(0,"#5e4026");gr.addColorStop(1,"#86602f");g.fillStyle=gr;g.fillRect(0,0,W,FY0);
  g.strokeStyle="rgba(30,15,5,.4)";g.lineWidth=2;for(x=0;x<W;x+=44){g.beginPath();g.moveTo(x,0);g.lineTo(x,FY0);g.stroke()}
  g.strokeStyle="rgba(255,220,150,.07)";for(x=22;x<W;x+=44){g.beginPath();g.moveTo(x,0);g.lineTo(x,FY0);g.stroke()}
  g.fillStyle="#3f2814";g.fillRect(0,0,W,18);g.fillRect(0,FY0-12,W,12);
  [0,W/3,2*W/3,W-14].forEach(function(px){g.fillStyle="#3a2411";g.fillRect(px,0,14,FY0)});
  g.fillStyle="rgba(255,236,170,.14)";g.beginPath();g.moveTo(120,18);g.lineTo(220,18);g.lineTo(330,FY0+40);g.lineTo(170,FY0+40);g.closePath();g.fill();
  g.fillStyle="#d9c9a0";g.fillRect(120,34,100,70);g.fillStyle="#bfe0f2";g.fillRect(126,40,41,58);g.fillRect(173,40,41,58);
  g.fillStyle="#8fbf5a";g.fillRect(126,78,41,20);g.fillRect(173,78,41,20);
  gr=g.createLinearGradient(0,FY0,0,H);gr.addColorStop(0,"#b99350");gr.addColorStop(1,"#d3ae66");g.fillStyle=gr;g.fillRect(0,FY0-4,W,H-FY0+4);
  g.strokeStyle="rgba(120,80,20,.5)";g.lineWidth=1.3;for(i=0;i<260;i++){x=rnd()*W;y=FY0+rnd()*(H-FY0);g.beginPath();g.moveTo(x,y);g.lineTo(x+6+rnd()*8,y+(rnd()-.5)*3);g.stroke()}
  g.strokeStyle="rgba(250,225,140,.55)";for(i=0;i<160;i++){x=rnd()*W;y=FY0+rnd()*(H-FY0);g.beginPath();g.moveTo(x,y);g.lineTo(x+5+rnd()*8,y+(rnd()-.5)*3);g.stroke()}
  g.fillStyle="#6a4422";g.fillRect(470,FY0+6,150,22);g.fillStyle="#4a2e14";g.fillRect(470,FY0+24,150,6);g.fillStyle="#5aa6d4";g.fillRect(476,FY0+10,138,8);
  g.fillStyle="#e0b84a";g.fillRect(14,FY0+10,70,36);g.fillStyle="#f0d36a";g.fillRect(14,FY0+10,70,10);g.strokeStyle="#9a7a20";g.lineWidth=1.4;g.strokeRect(14,FY0+10,70,36);
  g.beginPath();g.moveTo(14,FY0+28);g.lineTo(84,FY0+28);g.stroke();
  g.strokeStyle="#2a1a0c";g.lineWidth=2;g.beginPath();g.moveTo(W*.5,18);g.lineTo(W*.5,48);g.stroke();g.fillStyle="#f2b84a";g.beginPath();g.arc(W*.5,56,9,0,7);g.fill();g.fillStyle="rgba(255,200,80,.18)";g.beginPath();g.arc(W*.5,56,26,0,7);g.fill();
    (function(){var ix=0,iy=36,by=FY0-4,gg,n,t,hs=function(k){var v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)};
   function poly(p,f){g.beginPath();p.forEach(function(q,j){j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fillStyle=f;g.fill()}
   function ln(x1,y1,x2,y2,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
   function vg(y1,y2,a,c){var q=g.createLinearGradient(0,y1,0,y2);q.addColorStop(0,a);q.addColorStop(1,c);return q}
   function hg(x1,x2,a,c){if((x1<1||x2>W-1)&&/rgba\((0,0,0|30,15,0)/.test(a+c))a=c="rgba(0,0,0,0)";var q=g.createLinearGradient(x1,0,x2,0);q.addColorStop(0,a);q.addColorStop(1,c);return q}
   function bale(x,y,w,h,d){var q;g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(x+w/2+d/2,y+h+2,w*.7,7,0,0,7);g.fill();
    g.fillStyle=vg(y,y+h,"#ecc760","#c9992f");g.fillRect(x,y,w,h);
    for(q=0;q<26;q++){ln(x+hs(q)*w,y+hs(q+50)*h,x+hs(q)*w+8+hs(q+9)*10,y+hs(q+50)*h+(hs(q+3)-.5)*3,q%2?"rgba(120,80,15,.35)":"rgba(255,235,150,.45)",1.2)}
    ln(x+w*.25,y,x+w*.25,y+h,"#6b4a14",2.2);ln(x+w*.72,y,x+w*.72,y+h,"#6b4a14",2.2);
    poly([[x,y],[x+d,y-d*.85],[x+w+d,y-d*.85],[x+w,y]],"#f7e08a");poly([[x+w,y],[x+w+d,y-d*.85],[x+w+d,y+h-d*.85],[x+w,y+h]],"#a37a22");
    ln(x,y,x+w,y,"rgba(255,255,255,.5)",1.4)}
   /* ceiling */
   poly([[0,0],[W,0],[W-ix,iy],[ix,iy]],vg(0,iy,"#1a1007","#3b2610"));
   [.12,.3,.5,.7,.88].forEach(function(f){var xt=W*f,xb=ix+(W-2*ix)*f;ln(xt,0,xb,iy,"#24150a",11);ln(xt-3,0,xb-1.5,iy,"rgba(255,210,140,.22)",2)});
   g.fillStyle=vg(0,18,"#5a3a1c","#2a1a0c");g.fillRect(0,0,W,18);ln(0,1,W,1,"rgba(255,220,160,.35)",2);
   g.fillStyle=vg(iy-8,iy,"#4a2f16","#2a1a0c");g.fillRect(ix,iy-8,W-2*ix,8);
   /* back wall shading */
   g.fillStyle=vg(iy,by,"rgba(0,0,0,.45)","rgba(0,0,0,.12)");g.fillRect(ix,iy,W-2*ix,by-iy);
   g.fillStyle=hg(ix,ix+110,"rgba(0,0,0,.4)","rgba(0,0,0,0)");g.fillRect(ix,iy,110,by-iy);
   g.fillStyle=hg(W-ix-110,W-ix,"rgba(0,0,0,0)","rgba(0,0,0,.4)");g.fillRect(W-ix-110,iy,110,by-iy);
   /* side walls */
   poly([[0,0],[ix,iy],[ix,by],[0,by+46]],hg(0,ix,"#1b1008","#4d321a"));
   poly([[W,0],[W-ix,iy],[W-ix,by],[W,by+46]],hg(W-ix,W,"#4d321a","#1b1008"));
   for(n=1;n<8;n++){t=n/8;ln(0,(by+46)*t,ix,iy+(by-iy)*t,"rgba(0,0,0,.5)",2);ln(0,(by+46)*t+2,ix,iy+(by-iy)*t+2,"rgba(255,220,150,.1)",1.2);ln(W,(by+46)*t,W-ix,iy+(by-iy)*t,"rgba(0,0,0,.5)",2);ln(W,(by+46)*t+2,W-ix,iy+(by-iy)*t+2,"rgba(255,220,150,.1)",1.2)}
   ln(0,by+46,ix,by,"#1a0f06",5);ln(W,by+46,W-ix,by,"#1a0f06",5);
   /* floor perspective */
   for(n=0;n<=12;n++){var xb=ix+(W-2*ix)*n/12;ln(xb,by,xb,H,"rgba(60,35,10,.26)",2)}
   for(n=1;n<=9;n++){t=Math.pow(n/9,1.6);ln(0,FY0+(H-FY0)*t,W,FY0+(H-FY0)*t,"rgba(60,35,10,.22)",1.5);ln(0,FY0+(H-FY0)*t+2,W,FY0+(H-FY0)*t+2,"rgba(255,230,160,.12)",1.2)}
   g.fillStyle=vg(by,by+70,"rgba(0,0,0,.4)","rgba(0,0,0,0)");g.fillRect(0,by,W,70);
   g.fillStyle=hg(0,110,"rgba(0,0,0,.35)","rgba(0,0,0,0)");g.fillRect(0,by,110,H-by);
   g.fillStyle=hg(W-110,W,"rgba(0,0,0,0)","rgba(0,0,0,.35)");g.fillRect(W-110,by,110,H-by);
   /* posts */
   [W/3,2*W/3].forEach(function(px){g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(px+22,FY0+4,22,5,0,0,7);g.fill();
    g.fillStyle=hg(px,px+14,"#6a4524","#2a1a0c");g.fillRect(px,iy,14,by-iy+4);ln(px+2,iy,px+2,by,"rgba(255,220,160,.3)",1.5);
    g.fillStyle=hg(px-4,px+18,"#5a3a1c","#241509");g.fillRect(px-4,by-6,22,10);ln(px-4,by-6,px+18,by-6,"rgba(255,220,160,.35)",1.5)});
   /* hay rack on back wall */
   g.fillStyle=vg(by-32,by-4,"#9a7424","#d3ad55");g.fillRect(ix,by-32,W-2*ix,28);
   for(n=0;n<140;n++){var sx=ix+hs(n)*(W-2*ix),sy=by-32+hs(n+300)*28;ln(sx,sy,sx+8+hs(n+7)*8,sy+(hs(n+9)-.5)*5,n%2?"rgba(255,235,150,.55)":"rgba(110,75,15,.45)",1.3)}
   for(x=ix+10;x<W-ix;x+=26){g.fillStyle=hg(x,x+6,"#7a5230","#3a2411");g.fillRect(x,by-34,6,32)}
   g.fillStyle=vg(by-38,by-30,"#8a5c30","#4a2e14");g.fillRect(ix-4,by-38,W-2*ix+8,9);ln(ix-4,by-38,W-ix+4,by-38,"rgba(255,225,170,.5)",1.5);
   g.fillStyle=vg(by-4,by+6,"#5a3a1c","#241509");g.fillRect(ix-4,by-4,W-2*ix+8,9);
   g.fillStyle="rgba(0,0,0,.28)";g.fillRect(ix-4,by+5,W-2*ix+8,6);
   /* window frame */
   g.strokeStyle="#5a3a1c";g.lineWidth=7;g.strokeRect(120,34,100,70);ln(123,37,217,37,"rgba(255,225,170,.4)",1.5);
   g.fillStyle="#4a2e14";g.fillRect(166,36,8,66);g.fillStyle=vg(102,112,"#8a5c30","#3a2411");g.fillRect(112,102,116,10);ln(112,102,228,102,"rgba(255,230,180,.55)",1.5);
   g.fillStyle="rgba(0,0,0,.25)";g.fillRect(116,112,108,5);
   /* stall plates 1-5 */
   g.font="bold 17px sans-serif";g.textAlign="center";g.textBaseline="middle";
   for(n=0;n<5;n++){x=W*(n+.5)/5;y=FY0-92;ln(x-14,y-14,x-14,y,"#2a1a0c",2);ln(x+14,y-14,x+14,y,"#2a1a0c",2);
    g.fillStyle="rgba(0,0,0,.3)";g.fillRect(x-19,y+4,42,28);
    g.fillStyle=vg(y,y+26,"#b98a50","#7a5228");g.fillRect(x-21,y,42,26);g.strokeStyle="#3a2411";g.lineWidth=2;g.strokeRect(x-21,y,42,26);ln(x-20,y+1.5,x+20,y+1.5,"rgba(255,235,190,.5)",1.5);
    g.fillStyle="#2a1a0c";g.beginPath();g.arc(x-16,y+5,1.6,0,7);g.arc(x+16,y+5,1.6,0,7);g.fill();g.fillText(String(n+1),x,y+14)}
   g.textBaseline="alphabetic";
   /* hay bales (left) */
   bale(14,FY0+10,70,36,14);bale(20,FY0-24,58,32,12);
   /* water trough (right) */
   (function(x,y,w,h,d){g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.ellipse(x+w/2+8,y+h+9,w*.58,9,0,0,7);g.fill();
    g.fillStyle=hg(x,x+w,"#4a2e14","#3a2411");poly([[x,y],[x+d,y-d],[x+w+d,y-d],[x+w,y]],"#2e1c0c");
    poly([[x+7,y-1],[x+d+5,y-d+3],[x+w+d-5,y-d+3],[x+w-7,y-1]],vg(y-d,y,"#8fd0f4","#4f9cc8"));ln(x+d+8,y-d+5,x+w-6,y-d+5,"rgba(255,255,255,.55)",1.5);
    poly([[x+w,y],[x+w+d,y-d],[x+w+d,y+h-d],[x+w,y+h]],"#3b2511");
    g.fillStyle=vg(y,y+h,"#9a6836","#5a3a1c");g.fillRect(x,y,w,h);ln(x+w/3,y,x+w/3,y+h,"rgba(0,0,0,.4)",2);ln(x+2*w/3,y,x+2*w/3,y+h,"rgba(0,0,0,.4)",2);
    ln(x,y+1,x+w,y+1,"rgba(255,230,180,.6)",2);g.fillStyle="#2e1c0c";g.fillRect(x+10,y+h,10,8);g.fillRect(x+w-20,y+h,10,8)})(470,FY0+6,150,24,12);
   /* light + vignette */
   gg=g.createRadialGradient(W/2,56,6,W/2,56,270);gg.addColorStop(0,"rgba(255,215,130,.38)");gg.addColorStop(1,"rgba(255,215,130,0)");g.fillStyle=gg;g.fillRect(0,0,W,FY0+150);
   gg=g.createRadialGradient(W/2,H*.5,Math.min(W,H)*.3,W/2,H*.5,Math.max(W,H)*.78);gg.addColorStop(0,"rgba(0,0,0,0)");gg.addColorStop(1,"rgba(0,0,0,.42)");g.fillStyle=gg;g.fillRect(0,0,W,H);
   /* hanging lamp */
   ln(W/2,0,W/2,42,"#1a0f06",2.5);poly([[W/2-5,40],[W/2+5,40],[W/2+14,53],[W/2-14,53]],vg(40,53,"#5a3a1c","#2a1a0c"));
   gg=g.createRadialGradient(W/2-3,55,1,W/2,57,10);gg.addColorStop(0,"#fffbe0");gg.addColorStop(1,"#f2b84a");g.fillStyle=gg;g.beginPath();g.arc(W/2,57,9,0,7);g.fill()})();
  return b}
 function newCow(c,i){var sp=[],j,pal=cowPalOrWhite(c.pal);
  /* goat: plain white coat, no spots */
  return{id:c.id,x:90+rnd()*(W-180),y:FY0+14+rnd()*(FY1-FY0-18),dir:rnd()<.5?-1:1,st:"idle",t:rnd()*2,tx:0,ty:0,ph:rnd()*6,hd:0,tp:rnd()*6,sp:sp,pal:pal}}
 function sync(){var L=shedCows(sd),old={};goats.forEach(function(c){old[c.id]=c});goats=L.map(function(c,i){return old[c.id]||newCow(c,i)})}
 function leg(hx,ph,wk,col){var s=wk?Math.sin(ph):0,l=wk?Math.max(0,Math.cos(ph))*5:0,kx=hx+s*5,ky=-14-l*.4,fx2=hx+s*9,fy=-1-l;
  cx.lineCap="round";cx.strokeStyle=col;cx.lineWidth=6;cx.beginPath();cx.moveTo(hx,-27);cx.lineTo(kx,ky);cx.stroke();
  cx.lineWidth=4.4;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx2,fy);cx.stroke();
  cx.fillStyle="#2a1f1a";cx.beginPath();cx.moveTo(fx2-3,fy-3);cx.lineTo(fx2+3,fy-3);cx.lineTo(fx2+3.6,fy+2);cx.lineTo(fx2-3.6,fy+2);cx.closePath();cx.fill()}
   /* realistic 3D goat: the same shapes as the farm-map goat (sheds/farm-goat.js), drawn live so its four legs really step */
 function drawGoat(c,t){var wk=c.st==="walk",k=Z*(1.25+(c.y-FY0)/(FY1-FY0)*.55),
  bob=wk?Math.sin(c.ph*2)*1.3:Math.sin(t*1.7+c.tp)*.4,
  br=Math.sin(t*1.9+c.tp),
  tw=Math.sin(t*(wk?5.4:2.6)+c.tp)*(wk?5:3),
  ch=c.st==="idle"?Math.sin(t*8+c.tp)*.6:(c.st==="graze"?Math.sin(t*6+c.tp)*1.5:0),
  hd=c.hd||0,hx=34-hd*6,hy=-66+hd*22,ph=c.ph,
  P=(c.pal&&c.pal.m&&c.pal.d&&c.pal.s)?c.pal:{m:"#f4f2ea",d:"#c9c4b4",s:"#2a2a2e"},g,j,fx0,fy0;
  function leg(x0,far,hind,phq){var s=wk?Math.sin(phq):0,lf=wk?Math.max(0,Math.cos(phq))*4.6:0,
   kx=x0+(hind?-1.5:1.5)+s*4.6,ky=-14-lf*.5,fx2=x0+(hind?-1:2)+s*7,fy=-1.5-lf;
   cx.lineCap="round";cx.lineJoin="round";
   cx.strokeStyle=far?cmul(P.d,.82):P.m;cx.lineWidth=5.6;cx.beginPath();cx.moveTo(x0,-28);cx.lineTo(kx,ky);cx.stroke();
   cx.lineWidth=3.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx2,fy-3);cx.stroke();
   cx.strokeStyle="rgba(40,36,30,.22)";cx.lineWidth=1.4;cx.beginPath();cx.moveTo(x0+1.4,-27);cx.lineTo(kx+1,ky);cx.lineTo(fx2+1,fy-3);cx.stroke();
   cx.fillStyle=far?"#2a2622":P.s;cx.beginPath();cx.moveTo(fx2-2.4,fy-4);cx.lineTo(fx2+2.4,fy-4);cx.lineTo(fx2+3,fy+1.6);cx.lineTo(fx2-3,fy+1.6);cx.closePath();cx.fill()}
  cx.save();cx.translate(c.x,c.y+bob);cx.scale(c.dir*k,k);cx.scale(1-.006*br,1+.012*br);
  cx.save();cx.translate(4,1);cx.scale(1,.17);g=cx.createRadialGradient(0,0,2,0,0,40);g.addColorStop(0,"rgba(10,20,5,.45)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,40,0,7);cx.fill();cx.restore();
  leg(-16,1,1,ph);leg(14,1,0,ph+Math.PI);
  g=cx.createLinearGradient(0,-66,0,-34);g.addColorStop(0,cmul(P.m,1.1));g.addColorStop(1,P.d);cx.fillStyle=g;
  cx.beginPath();cx.moveTo(10,-48);cx.bezierCurveTo(18,-58,25,-64+hd*10,hx-2,hy+2);cx.lineTo(hx+5,hy+6);cx.bezierCurveTo(hx+7,hy+14,30,-54,24,-38);cx.lineTo(12,-32);cx.closePath();cx.fill();
  cx.beginPath();cx.moveTo(-24,-45);cx.bezierCurveTo(-24,-55,-14,-57,-5,-55);cx.bezierCurveTo(5,-57,15,-56,21,-49);cx.bezierCurveTo(27,-43,26,-31,19,-27);cx.bezierCurveTo(10,-22,-8,-22,-16,-25);cx.bezierCurveTo(-24,-28,-26,-36,-24,-45);cx.closePath();
  g=cx.createRadialGradient(-8,-44,4,-4,-38,30);g.addColorStop(0,cmul(P.m,1.16));g.addColorStop(.5,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
  cx.save();cx.clip();
  g=cx.createLinearGradient(0,-40,0,-20);g.addColorStop(0,"rgba(40,32,22,0)");g.addColorStop(1,"rgba(40,32,22,.42)");cx.fillStyle=g;cx.fillRect(-30,-40,60,30);
  cx.strokeStyle="rgba(60,52,40,.1)";cx.lineWidth=.8;cx.beginPath();for(j=0;j<34;j++){fx0=-20+((j*37)%40);fy0=-50+((j*23)%22);cx.moveTo(fx0,fy0);cx.lineTo(fx0+2.6,fy0+2)}cx.stroke();
  cx.restore();
  cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=1;cx.beginPath();cx.moveTo(-24,-45);cx.bezierCurveTo(-24,-55,-14,-57,-5,-55);cx.bezierCurveTo(5,-57,15,-56,21,-49);cx.bezierCurveTo(27,-43,26,-31,19,-27);cx.bezierCurveTo(10,-22,-8,-22,-16,-25);cx.bezierCurveTo(-24,-28,-26,-36,-24,-45);cx.stroke();
  g=cx.createLinearGradient(0,-25,0,-16);g.addColorStop(0,"#f2c8c0");g.addColorStop(1,"#c98e86");cx.fillStyle=g;cx.beginPath();cx.ellipse(-4,-22,6,4,0,0,Math.PI);cx.fill();
  leg(-13,0,1,ph+Math.PI);leg(12,0,0,ph);
  cx.lineCap="round";cx.strokeStyle=P.m;cx.lineWidth=2.6;cx.beginPath();cx.moveTo(-24,-46);cx.quadraticCurveTo(-30,-51,-30+tw,-58);cx.stroke();cx.lineCap="butt";
  cx.save();cx.translate(hx,hy);cx.rotate(.2+hd*.5+(wk?Math.sin(ph)*.04:0));
  cx.fillStyle=cmul(P.d,.9);cx.beginPath();cx.ellipse(-6,-6,7,3.2,-.5,0,7);cx.fill();
  cx.strokeStyle="#e9dec4";cx.lineCap="round";cx.lineWidth=2.4;cx.beginPath();cx.moveTo(-2,-7);cx.quadraticCurveTo(-4,-14,-10,-17);cx.stroke();
  cx.lineWidth=1;cx.strokeStyle="rgba(120,100,70,.5)";cx.beginPath();cx.moveTo(-3,-9);cx.lineTo(-6,-12);cx.stroke();
  g=cx.createLinearGradient(0,-9,0,12);g.addColorStop(0,cmul(P.m,1.12));g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;
  cx.beginPath();cx.moveTo(-8,-6);cx.bezierCurveTo(-3,-10,4,-9,9,-6);cx.bezierCurveTo(14,-2,20,2,24,6);cx.bezierCurveTo(26,9,24,11,20,11);cx.bezierCurveTo(14,11,6,10,0,8);cx.bezierCurveTo(-6,6,-9,0,-8,-6);cx.closePath();cx.fill();
  cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=.9;cx.stroke();
  cx.fillStyle=cmul(P.m,1.05);cx.beginPath();cx.ellipse(19,7,5,3.8,.2,0,7);cx.fill();
  cx.fillStyle=P.s;cx.beginPath();cx.ellipse(23.2,5.4+ch*.5,1.5,1.2,.2,0,7);cx.fill();
  g=cx.createLinearGradient(0,8,0,21);g.addColorStop(0,cmul(P.d,.92));g.addColorStop(1,P.d);cx.fillStyle=g;cx.beginPath();cx.moveTo(14,10);cx.quadraticCurveTo(19,17,15+ch*.5,21);cx.quadraticCurveTo(11,15,9,10);cx.closePath();cx.fill();
  cx.fillStyle="#e8d9a8";cx.beginPath();cx.ellipse(2,-2.5,2.6,2,0,0,7);cx.fill();
  cx.fillStyle=P.s;cx.beginPath();cx.ellipse(2,-2.5,2,.6,0,0,7);cx.fill();
  cx.fillStyle=P.m;cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=.9;cx.beginPath();cx.ellipse(-4,-5,8,3.4,-.2,0,7);cx.fill();cx.stroke();
  cx.fillStyle=cmul(P.d,1.05);cx.beginPath();cx.ellipse(-5,-5,4.6,1.7,-.2,0,7);cx.fill();
  cx.restore();
  cx.restore()}
 
 function upd(dt,t){goats.forEach(function(c){var dx,dy,d,r;
 c.t-=dt;if(c.hop>0)c.hop=Math.max(0,c.hop-dt);
 if(c.st==="walk"){dx=c.tx-c.x;dy=c.ty-c.y;d=Math.hypot(dx,dy);
  if(d<3){c.st="idle";c.t=1.2+rnd()*2.6}
  else{c.x+=dx/d*30*dt;c.y+=dy/d*18*dt;c.dir=dx>=0?1:-1;c.ph+=dt*6.2;
   if(c.sk==null)c.sk=2+rnd()*3;c.sk-=dt;if(c.sk<=0){c.sk=2.5+rnd()*4;if(rnd()<.35)c.hop=Math.max(c.hop||0,.42)}}}
 else if(c.st==="graze"){if(c.gz==null)c.gz=1+rnd()*1.5;c.gz-=dt;
  if(c.gz<=0){c.gz=1.1+rnd()*1.6;c.x+=(rnd()-.5)*7;c.y+=(rnd()-.5)*3;c.dir=rnd()<.5?-1:1}
  if(c.t<=0){c.st="idle";c.t=1+rnd()*2}}
 else if(c.t<=0){r=rnd();
  if(r<.5){c.st="walk";c.tx=60+rnd()*(W-120);c.ty=FY0+14+rnd()*(FY1-FY0-18)}
  else if(r<.82){c.st="graze";c.t=2.6+rnd()*3}
  else{c.st="idle";c.t=1.2+rnd()*2.4}}
 c.hd+=((c.st==="graze"?1:0)-c.hd)*Math.min(1,dt*4)})}
 function status(c){var f=FTD[c.k],el;if(!f)return"";el=nowT()-(c.t||0);return el>=f.ms?"Milk ready! +"+f.sell+"\uD83E\uDE99":"Next milk in "+fmtDur(f.ms-el)}
  function tm(){calfTick();var L=shedCows(sd),f=FTD.a_goat,best=1e18,rp=0,e;L.forEach(function(c){var el=nowT()-(c.t||0);if(f&&el>=f.ms)rp++;else if(f)best=Math.min(best,f.ms-el)});e=$("shTime");if(!e)return;e.textContent=rm?tmSide():!L.length?"":rp?"\uD83E\uDD5B Milk ready: "+rp:"Next harvest in "+fmtDur(best)}
 function rows(){var L=shedCows(sd),nb=barnCows().length;$("shSub").textContent=rm?(calfList(rm).length?"Kid room \u00B7 "+calfList(rm).length+"/5":"Empty room \u00B7 0/5"):L.length+"/5 goats";$("shPlus").style.opacity=rm?((grownKids()&&L.length<5)?"1":".35"):((L.length>=5||!nb)?".35":"1");$("shMinus").style.opacity=rm?(grownKids()?"1":".35"):(L.length?"1":".35");sig=L.map(function(c){return c.id+ripe(c)}).join();tm()}
 function frame(ts){var t=ts/1000,dt,fy;if(!alive)return;if(dlg.style.display!=="flex"||!$("shCv")){alive=false;return}
  dt=Math.min(.05,(ts-last)/1000||.016);last=ts;upd(dt,t);if(pos)kidsUpd(dt);pos+=(rm-pos)*Math.min(1,dt*9);if(Math.abs(rm-pos)<.003)pos=rm;
  cx.clearRect(0,0,W,H);drawSides(t);cx.save();cx.translate(-pos*W,0);cx.drawImage(bg,0,0);
  goats.slice().sort(function(a,b){return a.y-b.y}).forEach(function(c){var hp=c.hop>0?Math.sin((1-c.hop/.55)*Math.PI)*16:0;cx.save();cx.translate(0,-hp);drawGoat(c,t);cx.restore()});
    if(document.body.classList.contains("night")){cx.fillStyle="rgba(8,12,40,.5)";cx.fillRect(0,0,W,H);var lg=cx.createRadialGradient(W*.5,56,4,W*.5,56,W*.4);lg.addColorStop(0,"rgba(255,200,90,.55)");lg.addColorStop(1,"rgba(255,200,90,0)");cx.fillStyle=lg;cx.fillRect(0,0,W,H)}
    if(document.body.classList.contains("night")){cx.fillStyle="#070d26";cx.fillRect(126,40,41,58);cx.fillRect(173,40,41,58);cx.fillStyle="#101c2a";cx.fillRect(126,84,41,14);cx.fillRect(173,84,41,14);cx.fillStyle="#fff";[[134,48],[150,56],[160,46],[182,50],[206,70],[208,46],[190,78],[140,70]].forEach(function(s){cx.fillRect(s[0],s[1],1.6,1.6)});cx.fillStyle="#f4efd0";cx.beginPath();cx.arc(194,58,7,0,7);cx.fill();cx.fillStyle="#070d26";cx.beginPath();cx.arc(197,56,6,0,7);cx.fill()}
    shFx(dt);fx=fx.filter(function(e){return e.a>0});fx.forEach(function(e){e.y-=26*dt;e.a-=dt*.7;cx.globalAlpha=Math.max(0,e.a);cx.font="bold 20px sans-serif";cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="#7a4a10";cx.lineWidth=3;cx.strokeText(e.txt,e.x,e.y);cx.fillText(e.txt,e.x,e.y);cx.globalAlpha=1});
  cx.restore();
  if(ts-lastSig>500){lastSig=ts;if(sig!==shedCows(sd).map(function(c){return c.id+ripe(c)}).join()){sync();rows()}else if(rm)rows();else tm()}
  raf=requestAnimationFrame(frame)}
   function shBurst(cc,sell){var i,a,s,k=1.25+(cc.y-FY0)/(FY1-FY0)*.55,bx=cc.x,by=cc.y-34*k;
  cc.hop=.55;
  shPt.push({ty:"glow",x:bx,y:by,r:90,a:1});
  shPt.push({ty:"ring",x:bx,y:by,r:10,a:.9,w:6,g:170,d:0});
  shPt.push({ty:"ring",x:bx,y:by,r:4,a:.7,w:3,g:105,d:.12});
  for(i=0;i<16;i++){a=-Math.PI/2+(Math.random()-.5)*2.2;s=110+Math.random()*170;shPt.push({ty:"drop",x:bx+(Math.random()-.5)*24,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:2.6+Math.random()*3.2,a:1,life:.9+Math.random()*.5})}
  for(i=0;i<12;i++){a=Math.random()*6.283;s=40+Math.random()*120;shPt.push({ty:"spark",x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,r:5+Math.random()*6,a:1,life:.7+Math.random()*.5,rot:Math.random()*3})}
  for(i=0;i<5;i++)shPt.push({ty:"coin",x:bx+(Math.random()-.5)*30,y:by-10,vx:(Math.random()-.5)*120,vy:-190-Math.random()*90,r:8,a:1,life:1.2,ph:Math.random()*6});
  shPt.push({ty:"txt",x:bx,y:by-55,txt:"+"+sell+"\uD83E\uDE99",a:1.6,age:0})}
 function shFx(dt){var i,j,p,rr,sc,g;cx.save();
  shPt=shPt.filter(function(p){return p.a>0});
  for(i=0;i<shPt.length;i++){p=shPt[i];cx.globalAlpha=1;
   if(p.d>0){p.d-=dt;continue}
   if(p.ty==="glow"){p.a-=dt*1.8;g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,"rgba(255,244,190,"+Math.max(0,p.a*.8)+")");g.addColorStop(1,"rgba(255,244,190,0)");cx.fillStyle=g;cx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
   else if(p.ty==="ring"){p.r+=p.g*dt;p.a-=dt*1.5;cx.globalAlpha=Math.max(0,p.a);cx.strokeStyle="#fff6c8";cx.lineWidth=Math.max(.5,p.w*p.a);cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.stroke()}
   else if(p.ty==="drop"){p.vy+=460*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt/p.life;cx.globalAlpha=Math.max(0,p.a);cx.fillStyle="#fffdf5";cx.strokeStyle="rgba(180,205,230,.9)";cx.lineWidth=1.2;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.beginPath();cx.arc(p.x-p.r*.3,p.y-p.r*.3,p.r*.32,0,7);cx.fill()}
   else if(p.ty==="spark"){p.vx*=.97;p.vy=p.vy*.97+50*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt/p.life;p.rot+=dt*3;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.globalAlpha=Math.max(0,p.a);cx.globalCompositeOperation="lighter";cx.fillStyle="#ffe58a";cx.beginPath();for(j=0;j<8;j++){rr=j%2?p.r*.28:p.r;cx.lineTo(Math.cos(j*Math.PI/4)*rr,Math.sin(j*Math.PI/4)*rr)}cx.closePath();cx.fill();cx.restore()}
   else if(p.ty==="coin"){p.vy+=560*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt/p.life;p.ph+=dt*11;rr=Math.max(.8,Math.abs(Math.cos(p.ph))*p.r);cx.globalAlpha=Math.max(0,p.a);cx.fillStyle="#ffd23f";cx.strokeStyle="#a8740a";cx.lineWidth=1.6;cx.beginPath();cx.ellipse(p.x,p.y,rr,p.r,0,0,7);cx.fill();cx.stroke();cx.fillStyle="rgba(255,255,255,.55)";cx.beginPath();cx.ellipse(p.x-rr*.25,p.y-p.r*.3,rr*.3,p.r*.3,0,0,7);cx.fill()}
   else if(p.ty==="txt"){p.age+=dt;p.a-=dt*.8;p.y-=36*dt;sc=p.age<.2?.5+p.age*4.5:1.4-Math.min(.4,(p.age-.2)*1.2);cx.save();cx.translate(p.x,p.y);cx.scale(sc,sc);cx.globalAlpha=Math.min(1,Math.max(0,p.a));cx.font="bold 26px sans-serif";cx.textAlign="center";cx.lineWidth=5;cx.strokeStyle="#7a4a10";cx.fillStyle="#fff6c2";cx.strokeText(p.txt,0,0);cx.fillText(p.txt,0,0);cx.restore()}}
  cx.restore()}
 function collect(id){var c=dcById(id),f=c&&FTD[c.k],was=c&&ripe(c),cc;if(!c)return;tapTree(c);
  if(was){cc=goats.filter(function(q){return q.id===id})[0];if(cc)shBurst(cc,f.sell)}rows()}
 body.style.cssText="max-width:560px;margin-top:100px;margin-bottom:120px;padding:0;background:transparent!important;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;overflow:hidden";
 body.innerHTML="<div style='position:relative'><canvas id='shCv' style='width:100%;display:block;border-radius:18px;touch-action:manipulation'></canvas><button id='shX' onclick=\"this.parentNode.parentNode.parentNode.style.display='none';document.getElementById('dlgBody').style.cssText=''\" style='position:absolute;top:8px;right:8px;z-index:5;min-width:84px;height:46px;padding:0 16px;border-radius:23px;border:2px solid rgba(255,255,255,.9);background:rgba(0,0,0,.3);color:#fff;font:bold 18px sans-serif;line-height:1;text-shadow:0 2px 6px #000'>Close</button><div id='shSub' style='position:absolute;top:10px;left:0;right:0;text-align:center;font:bold 22px sans-serif;color:#fff;text-shadow:0 2px 6px #000'></div><div id='shTime' style='position:absolute;top:42px;left:0;right:0;text-align:center;font:bold 14px sans-serif;color:#fff;text-shadow:0 2px 6px #000'></div><div style='position:absolute;bottom:12px;left:0;right:0;display:flex;justify-content:center;gap:20px'><button id='shMinus' style='width:56px;height:56px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:transparent;color:#fff;font:bold 32px sans-serif;line-height:1;text-shadow:0 2px 6px #000'>-</button><button id='shHarv' style='height:56px;padding:0 18px;border-radius:28px;border:2px solid rgba(255,255,255,.9);background:transparent;color:#fff;font:bold 16px sans-serif;text-shadow:0 2px 6px #000'>Harvest</button><button id='shPlus' style='width:56px;height:56px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:transparent;color:#fff;font:bold 32px sans-serif;line-height:1;text-shadow:0 2px 6px #000'>+</button></div></div>";
 dlg.style.display="flex";cv=$("shCv");var dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cx=cv.getContext("2d");cx.setTransform(dpr,0,0,dpr,0,0);
 bg=mkBg();sync();rows();
  bgL=mkBg();bgR=mkBg();
 function nightFx(){if(!document.body.classList.contains("night"))return;cx.fillStyle="rgba(8,12,40,.5)";cx.fillRect(0,0,W,H);var g2=cx.createRadialGradient(W*.5,56,4,W*.5,56,W*.4);g2.addColorStop(0,"rgba(255,200,90,.55)");g2.addColorStop(1,"rgba(255,200,90,0)");cx.fillStyle=g2;cx.fillRect(0,0,W,H);cx.fillStyle="#070d26";cx.fillRect(126,40,41,58);cx.fillRect(173,40,41,58);cx.fillStyle="#101c2a";cx.fillRect(126,84,41,14);cx.fillRect(173,84,41,14);cx.fillStyle="#fff";[[134,48],[150,56],[160,46],[182,50],[206,70],[208,46],[190,78],[140,70]].forEach(function(s){cx.fillRect(s[0],s[1],1.6,1.6)});cx.fillStyle="#f4efd0";cx.beginPath();cx.arc(194,58,7,0,7);cx.fill();cx.fillStyle="#070d26";cx.beginPath();cx.arc(197,56,6,0,7);cx.fill()}
 function drawSides(t){[-1,1].forEach(function(r){var im=r<0?bgL:bgR,n,x,y=FY0+(FY1-FY0)*.42,L;if(!im||Math.abs(r-pos)>=1)return;
  cx.save();cx.translate((r-pos)*W,0);cx.drawImage(im,0,0);
  
  L=calfList(r);
  if(!L.length){cx.font="bold 28px sans-serif";cx.textAlign="center";cx.lineWidth=5;cx.strokeStyle="rgba(40,20,5,.8)";cx.fillStyle="#fff";cx.strokeText("Empty room",W/2,FY0+(FY1-FY0)*.75);cx.fillText("Empty room",W/2,FY0+(FY1-FY0)*.75)}
  else L.slice().sort(function(p,q){return kid(p).y-kid(q).y}).forEach(function(q){drawKid(q,t)});
  nightFx();cx.restore()})}
 var wrap=body.firstChild,ctl=$("shMinus").parentNode,dots=document.createElement("div"),aL=document.createElement("button"),aR=document.createElement("button"),ast="position:absolute;top:46%;z-index:4;width:42px;height:64px;padding:0;border-radius:21px;border:2px solid rgba(255,255,255,.85);background:rgba(0,0,0,.3);color:#fff;font:bold 30px sans-serif;line-height:1;text-shadow:0 2px 6px #000;transition:opacity .2s",tx0=0,ty0=0,tOn=false;
 aL.id="shL";aL.textContent="\u2039";aL.style.cssText=ast+";left:6px";aR.id="shR";aR.textContent="\u203A";aR.style.cssText=ast+";right:6px";
 dots.style.cssText="position:absolute;top:68px;left:0;right:0;display:flex;justify-content:center;gap:8px;pointer-events:none";dots.innerHTML="<i></i><i></i><i></i>";
 wrap.appendChild(aL);wrap.appendChild(aR);wrap.appendChild(dots);
 ctl.style.transition="opacity .2s";
 function roomUI(){aL.style.opacity=rm>-1?"1":"0";aL.style.pointerEvents=rm>-1?"auto":"none";aR.style.opacity=rm<1?"1":"0";aR.style.pointerEvents=rm<1?"auto":"none";
  ctl.style.opacity="1";ctl.style.pointerEvents="auto";
  [].forEach.call(dots.children,function(d,i){d.style.cssText="width:9px;height:9px;border-radius:50%;box-shadow:0 1px 4px #000;background:"+(i===rm+1?"#fff":"rgba(255,255,255,.4)")})}
 function goRoom(d){var n=Math.max(-1,Math.min(1,rm+d));if(n===rm)return;rm=n;roomUI();rows()}
 aL.onclick=function(){goRoom(-1)};aR.onclick=function(){goRoom(1)};
 wrap.addEventListener("touchstart",function(ev){if(ev.touches.length!==1||(ev.target.closest&&ev.target.closest("button"))){tOn=false;return}tOn=true;tx0=ev.touches[0].clientX;ty0=ev.touches[0].clientY},{passive:true});
 wrap.addEventListener("touchend",function(ev){var t0,dx,dy;if(!tOn)return;tOn=false;t0=ev.changedTouches[0];dx=t0.clientX-tx0;dy=t0.clientY-ty0;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){swp=Date.now();goRoom(dx<0?1:-1)}},{passive:true});
 function kh(ev){if(!alive||dlg.style.display!=="flex"||!$("shCv")){document.removeEventListener("keydown",kh,true);return}
  if(ev.key==="ArrowLeft"){ev.preventDefault();ev.stopPropagation();goRoom(-1)}else if(ev.key==="ArrowRight"){ev.preventDefault();ev.stopPropagation();goRoom(1)}}
 document.addEventListener("keydown",kh,true);roomUI();
  function SH(){return dcById(sd.id)||sd}
 function calfList(r){var h=SH();return h.cc?(h.cf||[]).filter(function(q){return q.r===r}):[]}
 function calfTick(){var h=SH(),c=h.cc,L,l,now=nowT();if(!c)return;L=h.cf=h.cf||[];
  if(shedCows(sd).length<1||L.length>=10){h.nx=0;return}
  if(!h.nx)h.nx=now+c.b;
  while(h.nx<=now&&L.length<10){l=L.filter(function(q){return q.r<0}).length;h.cn=(h.cn||0)+1;L.push({i:"c"+h.cn,b:h.nx,r:l<=L.length-l?-1:1,m:0,p:cowCalfPal(shedCows(sd),"c"+h.cn)});h.nx+=c.b}
  if(L.length>=10)h.nx=0}
 function kid(q){var k=kids[q.i],n;if(!k){k=kids[q.i]=newCow({id:"k_"+q.i,pal:q.p},parseInt(q.i.slice(1),10)||0);
  n=(SH().cf||[]).filter(function(z){return z.r===q.r&&(parseInt(z.i.slice(1),10)||0)<(parseInt(q.i.slice(1),10)||0)}).length;
  k.hx=W*(n%5+.5)/5;k.hy=FY0+(FY1-FY0)*(.3+.4*(n%2));k.x=k.hx;k.y=k.hy}return k}
 function kidsUpd(dt){var s=goats;goats=(SH().cf||[]).map(function(q){return kid(q)});goats.forEach(function(k){k.tx=Math.max(k.hx-42,Math.min(k.hx+42,k.tx));k.ty=Math.max(k.hy-14,Math.min(k.hy+14,k.ty))});upd(dt);goats.forEach(function(k){k.tx=Math.max(k.hx-42,Math.min(k.hx+42,k.tx));k.ty=Math.max(k.hy-14,Math.min(k.hy+14,k.ty))});goats=s}
 function kidGrow(q){return Math.min(1,Math.max(0,(nowT()-q.b)/SH().cc.g))}
 function drawKid(q,t){var c=SH().cc,k=kid(q),now=nowT(),g=kidGrow(q),sc=.42+.58*g,oz=Z,rdy=g>=(calfWild(q)?2/3:1)&&(!q.m||now-q.m>=c.m),by=k.y-66*oz*sc*(1.25+(k.y-FY0)/(FY1-FY0)*.55)-8,nm=(calfWild(q)?"Wild ":"")+(g<.34?"Baby":g<.67?"Kid":"Young");
  Z=oz*sc;try{drawGoat(k,t)}finally{Z=oz}
  cx.save();cx.textAlign="center";
  if(g<1){cx.fillStyle="rgba(0,0,0,.55)";cx.fillRect(k.x-20,by,40,6);cx.fillStyle="#8be37f";cx.fillRect(k.x-19,by+1,38*g,4);cx.font="bold 11px sans-serif";cx.lineWidth=3;cx.strokeStyle="rgba(0,0,0,.7)";cx.fillStyle="#fff";cx.strokeText(nm,k.x,by-3);cx.fillText(nm,k.x,by-3)}
  else if(rdy){cx.font="24px sans-serif";cx.fillText("\uD83E\uDD5B",k.x,by-2+Math.sin(t*4+k.tp)*3)}
  cx.restore()}
 function milkKid(q){var c=SH().cc,now=nowT(),k=kid(q);
  var need=calfWild(q)?c.g*2/3:c.g;if(now-q.b<need){toast("\uD83D\uDC10 Still growing: milk in "+fmtDur(need-(now-q.b)));return}
  if(q.m&&now-q.m<c.m){toast("Next milk in "+fmtDur(c.m-(now-q.m)));return}
  invAdd((calfWild(q)?"wy:":"y:")+sd.k,1);S.xp+=c.x;q.m=now;lvlUp();paint();toast("\uD83E\uDD5B Milk collected! +"+c.x+" XP, stored in barn");fx.push({x:k.x+rm*W,y:k.y-100,txt:"+1 \uD83D\uDCE6",a:1.2});send("farmCalfMilk",[TOKEN,sd.id,q.i]);tm()}
 function kidTap(px,py){var best=null,bd=1e9;calfList(rm).forEach(function(q){var k=kid(q),sc=Math.max(.75,.42+.58*kidGrow(q)),kk=1.25+(k.y-FY0)/(FY1-FY0)*.55,d=Math.abs(px-k.x)+Math.abs(py-(k.y-30*kk));
   if(Math.abs(px-k.x)<58*kk*sc&&py>k.y-70*kk*sc&&py<k.y+10&&d<bd){bd=d;best=q}});
  if(best)milkKid(best)}
   function grownKids(){var c=SH().cc,now=nowT();return c?calfList(rm).filter(function(q){return now-q.b>=c.g}).length:0}
 function kidHarvest(){var c=SH().cc,now=nowT(),n=0;if(!c)return;calfList(rm).forEach(function(q){if(now-q.b>=(calfWild(q)?c.g*2/3:c.g)&&(!q.m||now-q.m>=c.m)){n++;milkKid(q)}});if(!n)toast("No milk ready yet.")}
 function kidMove(toShed){var h=SH(),c=h.cc,now=nowT(),L=calfList(rm),q=null,i,m=1e18,id2,o;if(!c)return;
  for(i=0;i<L.length;i++){if(now-L[i].b>=c.g){q=L[i];break}m=Math.min(m,c.g-(now-L[i].b))}
  if(!q){toast(L.length?"\uD83D\uDC10 No fully grown calf yet. Next grown-up in "+fmtDur(m):"No kids in this room.");return}
  if(toShed&&shedCows(sd).length>=5){toast("The goat shed is full (5 goats).");return}
  id2="d"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
  o={id:id2,k:"a_goat",c:0,r:0,s:1,t:now,pal:q.p,w:calfWild(q)?1:0};S.dc.push(o);
  h.cf=(h.cf||[]).filter(function(z){return z!==q});kids={};
  if(toShed)sd.cw=(sd.cw||[]).concat([id2]);
  send("farmCalfOut",[TOKEN,sd.id,q.i,id2,toShed?1:0]);
  paint();sync();rows();toast(toShed?"\uD83D\uDC10 Grown calf moved into the goat room ("+shedCows(sd).length+"/5)":"\uD83D\uDC10 Grown calf moved to your barn")}
 function tmSide(){var c=SH().cc,L=calfList(rm),now=nowT(),rdy=0,nm=1e18,ng=1e18,a;if(!c)return"";
  L.forEach(function(q){a=now-q.b;if(a<c.g)ng=Math.min(ng,c.g-a);else if(!q.m||now-q.m>=c.m)rdy++;else nm=Math.min(nm,c.m-(now-q.m))});
  if(rdy)return"\uD83E\uDD5B Milk ready: "+rdy+" (tap the goat)";
  if(ng<1e18)return"Next grown-up in "+fmtDur(ng);
  if(nm<1e18)return"Next milk in "+fmtDur(nm);
  return SH().nx?"Next kid in "+fmtDur(Math.max(0,SH().nx-now)):"Put a goat in the shed to start a family"}
 cv.onclick=function(e){if(Math.abs(pos-rm)>.01||Date.now()-swp<400)return;var r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,py=(e.clientY-r.top)/r.height*H,best=null,bd=1e9;
   if(rm){kidTap(px,py);return}
  goats.forEach(function(c){var k=1.25+(c.y-FY0)/(FY1-FY0)*.55,d=Math.abs(px-c.x)+Math.abs(py-(c.y-30*k));if(Math.abs(px-c.x)<58*k&&py>c.y-70*k&&py<c.y+8&&d<bd){bd=d;best=c}});
  if(best)collect(best.id)};
 dlg.onclick=function(ev){var b=ev.target.closest&&ev.target.closest("button"),id;if(ev.target===dlg){close();return}if(!b)return;
   if(rm&&(b.id==="shHarv"||b.id==="shPlus"||b.id==="shMinus")){if(b.id==="shHarv")kidHarvest();else kidMove(b.id==="shPlus");return}
  if(b.id==="shPlus"){var L=shedCows(sd),bc=barnCows();if(L.length>=5){toast("The goat shed is full (5 goats).");return}if(!bc.length){toast("No goats in your barn. Buy a goat in the Market.");return}
   goatPickDlg(sd,"in");return}
   if(b.id==="shX"){close();return}
   if(b.id==="shHarv"){var n=0;shedCows(sd).forEach(function(c){if(ripe(c)){n++;collect(c.id)}});if(!n)toast("No milk ready yet.");return}
   if(b.id==="shMinus"){var L2=shedCows(sd);if(!L2.length){toast("No goats in the shed.");return}goatPickDlg(sd,"out")}};
 raf=requestAnimationFrame(frame)}
 // the + and - choosers: pick which goat goes into the shed (mode "in") or back to the barn (mode "out")
function goatPickDlg(sd,mode){
 var dlg=$("dlg"),body=$("dlgBody"),items=[],an,ks,box,i;
 if(mode==="in"){
  an=invAnimals();ks=an.ks.filter(function(k){return k==="a_goat"||k.indexOf("w|a_goat|")===0});
  ks.forEach(function(k){items.push({id:an.G[k][0].id,name:an.N[k],n:an.G[k].length,img:invAniURL("a_goat",an.P[k])})});
 }else{
  shedCows(sd).forEach(function(o){items.push({id:o.id,name:o.w?"Wild Goat":"Goat",n:1,img:invAniURL("a_goat",o.w&&o.pal?o.pal:null)})});
 }
 body.innerHTML="<div style='font-size:38px;line-height:1'>"+(mode==="in"?"\uD83D\uDC10":"\uD83C\uDFE1")+"</div><div class='dtitle'>"+(mode==="in"?"Move a goat into the shed":"Take a goat out of the shed")+"</div><div class='dsub'>"+(mode==="in"?"Shed: "+shedCows(sd).length+"/5 goats. Choose one from your barn.":"Choose the goat that goes back to your barn.")+"</div><div class='ivg' id='cpList' style='margin:8px 0'></div><div class='dbtns'><button class='btn alt' id='cpNo'>Close</button></div>";
 box=$("cpList");
 if(!items.length)box.innerHTML="<div class='small' style='color:#fff;grid-column:1/-1'>"+(mode==="in"?"No goats in your barn.":"No goats in the shed.")+"</div>";
 items.forEach(function(it){var d=document.createElement("div");d.className="ivc";
  d.innerHTML="<img style='width:76px;height:76px' src='"+it.img+"'><b>"+esc(it.name)+"</b>"+(it.n>1?"\u00D7"+it.n:"")+"<br><button class='btn pl'>"+(mode==="in"?"Move in":"Move out")+"</button>";
  d.querySelector("button").onclick=function(){goatPick(sd,mode,it.id)};box.appendChild(d)});
 $("cpNo").onclick=function(){goatDlg(sd.id)};
 dlg.style.display="flex";dlg.onclick=function(ev){if(ev.target===dlg)dlg.style.display="none"};
}
// do the move, then show the shed again
function goatPick(sd,mode,id){
 if(mode==="in"){
  if(shedCows(sd).length>=5){toast("The goat shed is full (5 goats).");return}
  var o=dcById(id);if(!o)return;
  sd.cw=(sd.cw||[]).concat([o.id]);send("farmCowIn",[TOKEN,o.id,sd.id]);paint();toast("\uD83D\uDC10 Goat moved into the shed ("+shedCows(sd).length+"/5)");
 }else{
  sd.cw=(sd.cw||[]).filter(function(q){return q!==id});send("farmCowOut",[TOKEN,id]);paint();toast("Goat moved to your barn");
 }
 goatDlg(sd.id);
}
