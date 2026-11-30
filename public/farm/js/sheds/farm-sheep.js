/* ===== MAP =====
FILE: farm/js/sheds/farm-sheep.js
WHAT: The sheep placed on the farm. A standing copy of the shed sheep (sheep-shed.js, the 3D-look drawSheep): white wool, dark face, full fleece. Drawn ONCE into cached pictures by asprite(): legs+wool body (part 1), head+ears+throat wool (part 2), wool tail (part 3). drawQuad rotates the head (graze/sway) and the tail (swish).
DEFINES: DEC.a_sheep (replaced)
USES: market/animals-art.js (DEC, ANP, ANPV, X)
USED BY: market/animals-art.js (asprite, drawQuad), market and barn picture cards (DEC.a_sheep with ANP=0 draws the whole sheep)
LOAD: farm.html: directly ABOVE core/99-boot.js, after sheds/farm-pig.js
COPY OF: sheds/sheep-shed.js drawSheep + wSprite (not linked: change both if the shed sheep changes). SC = size on the farm.
===== */
(function(){
var SC=.65,P={m:"#fbf9f3",d:"#dad4c5",l:"#3a3436",s:"#3a3436"},WSF={},WCL=null,cx,
 RX=24,RY=13,GX=1.1,GY=1.1,CY=-33,HP=17,HX=40,HY=-43,TX=-RX*GX-2,TY=-35;
function wHs(n){var v=Math.sin(n*12.9898)*43758.5453;return v-Math.floor(v)}
function wRgb(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
function wMix(a,b,t){var p=wRgb(a),q=wRgb(b);return"rgb("+Math.round(p[0]+(q[0]-p[0])*t)+","+Math.round(p[1]+(q[1]-p[1])*t)+","+Math.round(p[2]+(q[2]-p[2])*t)+")"}
/* one shaded wool puff, made once per tone (0 = light top, 1 = middle, 2 = dark underside) */
function wSprite(tone){var c=WSF[tone],g,gr,i,a,x,y,tp,md,ed;if(c)return c;
 c=document.createElement("canvas");c.width=c.height=72;g=c.getContext("2d");
 tp=[wMix(P.m,"#ffffff",.6),wMix(P.m,"#ffffff",.2),wMix(P.m,P.d,.55)][tone];md=[P.m,wMix(P.m,P.d,.45),P.d][tone];ed=[wMix(P.m,P.d,.6),wMix(P.d,"#000000",.12),wMix(P.d,"#2a2418",.45)][tone];
 gr=g.createRadialGradient(26,24,2,36,36,33);gr.addColorStop(0,tp);gr.addColorStop(.55,md);gr.addColorStop(1,ed);
 g.fillStyle=gr;g.beginPath();g.arc(36,36,28,0,7);g.fill();
 for(i=0;i<11;i++){a=i/11*6.2832+i*.37;x=36+Math.cos(a)*23;y=36+Math.sin(a)*23;g.beginPath();g.arc(x,y,8+(i%3),0,7);g.fill()}
 g.lineCap="round";g.lineWidth=2;
 for(i=0;i<9;i++){a=wHs(i)*6.28;x=36+Math.cos(a)*wHs(i+9)*20;y=36+Math.sin(a)*wHs(i+9)*20;g.strokeStyle=i%2?"rgba(255,255,255,.4)":ed.replace("rgb","rgba").replace(")",",.3)");g.beginPath();g.arc(x,y,4+wHs(i+3)*3,wHs(i)*6,wHs(i)*6+2.6);g.stroke()}
 if(tone<2){g.fillStyle="rgba(255,255,255,.3)";g.beginPath();g.ellipse(25,23,8,5,-.6,0,7);g.fill()}
 WSF[tone]=c;return c}
function wClumps(){var o,i,a;if(WCL)return WCL;o=[];
 for(i=0;i<18;i++){a=i/18*6.2832+wHs(i)*.25;o.push([Math.cos(a)*1.02,Math.sin(a),.36+wHs(i+30)*.1,0,i])}
 for(i=0;i<14;i++){a=i/14*6.2832+.2+wHs(i+60)*.3;o.push([Math.cos(a)*.62,Math.sin(a)*.62,.36+wHs(i+90)*.1,1,i+30])}
 for(i=0;i<8;i++){a=i/8*6.2832+.4;o.push([Math.cos(a)*.28,Math.sin(a)*.28-.12,.34+wHs(i+120)*.08,2,i+60])}
 o.sort(function(p,q){return p[3]-q[3]||q[1]-p[1]});WCL=o;return o}
function leg(lx,far,front){var kx=lx+(front?2.2:-3),ky=-HP*.5,col=far?"#241f21":P.l;
 cx.lineCap="round";cx.lineJoin="round";cx.strokeStyle=col;cx.lineWidth=6.4;cx.beginPath();cx.moveTo(lx,-HP-3);cx.lineTo(kx,ky);cx.stroke();
 cx.lineWidth=4.2;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(lx,-1);cx.stroke();
 if(!far){cx.strokeStyle="rgba(255,255,255,.14)";cx.lineWidth=1.3;cx.beginPath();cx.moveTo(lx-1.6,-HP+1);cx.lineTo(kx-1.4,ky);cx.lineTo(lx-1,-1);cx.stroke()}
 cx.fillStyle="#150f11";cx.beginPath();cx.ellipse(lx+.8,0,3.4,1.9,0,0,7);cx.fill()}
/* part 1: shadow, legs, skin, wool clumps */
function body(){var g,i,e,rr,x,y,tn,WC=wClumps();
 cx.save();cx.translate(3,1);cx.scale(1,.17);g=cx.createRadialGradient(0,0,2,0,0,46);g.addColorStop(0,"rgba(10,20,5,.5)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,46,0,7);cx.fill();cx.restore();
 leg(-16,1,0);leg(14,1,1);leg(-9,0,0);leg(22,0,1);
 cx.save();cx.translate(0,CY);
 g=cx.createLinearGradient(0,-RY,0,RY);g.addColorStop(0,"#f4e0d4");g.addColorStop(1,"#c6a898");cx.fillStyle=g;cx.beginPath();cx.ellipse(0,0,RX*GX*.95,RY*GY*.95,0,0,7);cx.fill();
 for(i=0;i<WC.length;i++){e=WC[i];rr=e[2]*30;x=e[0]*RX*GX*(e[3]?1:1.04);y=e[1]*RY*GY;
  tn=e[1]<-.35?0:e[1]>.4?2:1;if(e[3]===2)tn=0;if(e[3]===1&&tn===2)tn=1;
  cx.drawImage(wSprite(tn),x-rr,y-rr,rr*2,rr*2)}
 cx.restore()}
/* part 3: wool tail, joint at (TX,TY) */
function tail(){cx.save();cx.translate(TX,TY);cx.rotate(-.5);cx.drawImage(wSprite(1),-8,-6,12,12);cx.restore()}
/* part 2: throat wool + head, joint at (HX,HY) */
function head(){var g,rr=(5+4)*.9;
 cx.drawImage(wSprite(1),HX-13-rr,HY+3-rr,rr*2,rr*2);cx.drawImage(wSprite(2),HX-8-rr*.9,HY+9-rr*.9,rr*1.8,rr*1.8);
 cx.save();cx.translate(HX,HY);cx.rotate(-.12);
 cx.save();cx.rotate(-.35);cx.fillStyle="#1d181b";cx.beginPath();cx.ellipse(-7,-9,6.2,2.2,0,0,7);cx.fill();cx.restore();
 g=cx.createLinearGradient(0,-11,0,10);g.addColorStop(0,"#625560");g.addColorStop(.55,P.s);g.addColorStop(1,"#171214");cx.fillStyle=g;
 cx.beginPath();cx.moveTo(-7,-3);cx.bezierCurveTo(-7,-10,3,-11,8,-8);cx.bezierCurveTo(13,-6,17,-1,17,3);cx.bezierCurveTo(17,7,12,9,7,9);cx.bezierCurveTo(1,10,-7,8,-7,-3);cx.closePath();cx.fill();
 cx.strokeStyle="rgba(255,255,255,.16)";cx.lineWidth=1.3;cx.lineCap="round";cx.beginPath();cx.moveTo(1,-8.4);cx.quadraticCurveTo(9,-7,15,-1);cx.stroke();
 cx.fillStyle="rgba(120,100,108,.55)";cx.beginPath();cx.ellipse(13,4,4.6,3.8,.1,0,7);cx.fill();
 cx.fillStyle="#d99c96";cx.beginPath();cx.ellipse(16.4,2,2,1.6,0,0,7);cx.fill();cx.fillStyle="#5a2f2f";cx.beginPath();cx.arc(16.8,1.4,.6,0,7);cx.fill();
 cx.strokeStyle="rgba(0,0,0,.55)";cx.lineWidth=.9;cx.beginPath();cx.moveTo(8,6.6);cx.quadraticCurveTo(12,7.4,16,5.4);cx.stroke();
 cx.fillStyle="#e7d79a";cx.beginPath();cx.ellipse(3.8,-2.2,2.3,1.7,0,0,7);cx.fill();
 cx.fillStyle="#120c0e";cx.beginPath();cx.ellipse(3.9,-2.2,1.4,.75,0,0,7);cx.fill();cx.fillStyle="rgba(255,255,255,.9)";cx.beginPath();cx.arc(3.2,-3,.55,0,7);cx.fill();
 cx.save();cx.rotate(.5);cx.fillStyle="#2c2528";cx.beginPath();cx.ellipse(-9,-2,7.4,2.7,0,0,7);cx.fill();cx.fillStyle="rgba(217,156,150,.65)";cx.beginPath();cx.ellipse(-8.6,-1.8,4.6,1.2,0,0,7);cx.fill();cx.restore();
 rr=8;cx.drawImage(wSprite(0),-2.5-rr,-9.5-rr,rr*2,rr*2);cx.drawImage(wSprite(1),-8-rr*.7,3-rr*.7,rr*1.4,rr*1.4);
 cx.restore()}
DEC.a_sheep=function(p){var o=ANP;cx=X;
 cx.save();cx.translate(p[0],p[1]);cx.scale(SC,SC);
 if(o===0||o===1)body();
 if(o===0||o===3)tail();
 if(o===0||o===2)head();
 cx.restore();
 ANPV={h:[HX*SC,HY*SC],t:[TX*SC,TY*SC]}};
})();
/* END of farm/js/sheds/farm-sheep.js */