/* ===== MAP =====
FILE: farm/js/sheds/farm-chicken.js
WHAT: The chicken placed on the farm. A standing copy of the shed hen (chicken-shed.js, drawHen): white, red comb and wattle, orange beak. Drawn ONCE into cached pictures by asprite(): legs+body+wing (part 1), neck+head (part 2), tail feathers (part 3). drawQuad rotates the head (peck/sway) and the tail (swish). Also adds a_chicken to QD so drawQuad is used for it.
DEFINES: DEC.a_chicken (replaced), QD.a_chicken
USES: market/animals-art.js (DEC, ANP, ANPV, X, QD)
USED BY: market/animals-art.js (asprite, drawQuad), market and barn picture cards (DEC.a_chicken with ANP=0 draws the whole hen)
LOAD: farm.html: directly ABOVE core/99-boot.js, after sheds/farm-sheep.js
COPY OF: sheds/chicken-shed.js drawHen (not linked: change both if the shed hen changes). SC = size on the farm.
===== */
(function(){
var SC=.65,P={m:"#f7f3e8",d:"#d8d0bb",l:"#ffffff",w:"#e6dec8",t:"#cfc6ae"},cx,
 RX=7,RY=-21,NA=-1.24,NL=10.6,
 HX=RX+Math.cos(NA)*NL,HY=RY+Math.sin(NA)*NL,
 CXN=RX+Math.cos(NA)*NL*.5+Math.sin(NA)*2.5,CYN=RY+Math.sin(NA)*NL*.5-Math.cos(NA)*2.5;
function leg(lx,col){cx.lineCap="round";cx.lineJoin="round";cx.strokeStyle=col;cx.lineWidth=2;cx.beginPath();cx.moveTo(lx,-10);cx.lineTo(lx,-5);cx.lineTo(lx,-1);cx.stroke();
 cx.lineWidth=1.4;cx.beginPath();cx.moveTo(lx,-1);cx.lineTo(lx+4.4,-.7);cx.moveTo(lx,-1);cx.lineTo(lx+2.6,1);cx.moveTo(lx,-1);cx.lineTo(lx-2.4,-.4);cx.stroke()}
/* part 1: shadow, far leg, body, wing, near leg */
function body(){var g,i;
 cx.save();cx.scale(1,.2);g=cx.createRadialGradient(0,0,1,0,0,20);g.addColorStop(0,"rgba(10,20,5,.45)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,20,0,7);cx.fill();cx.restore();
 leg(-4.5,"#c78a1c");
 g=cx.createLinearGradient(0,-28,0,-7);g.addColorStop(0,P.l);g.addColorStop(.45,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.beginPath();cx.ellipse(0,-17,14.5,10,-.1,0,7);cx.fill();
 g=cx.createRadialGradient(8,-18,1,8,-18,9);g.addColorStop(0,P.l);g.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=g;cx.beginPath();cx.ellipse(8,-17,8,8.5,0,0,7);cx.fill();
 cx.fillStyle=P.w;cx.beginPath();cx.ellipse(-1.5,-17,8.5,5.8,-.25,0,7);cx.fill();
 cx.strokeStyle="rgba(0,0,0,.22)";cx.lineWidth=.8;for(i=0;i<3;i++){cx.beginPath();cx.moveTo(-8+i*1.5,-15+i*2.4);cx.quadraticCurveTo(-1,-14+i*2.6,5,-17+i*1.8);cx.stroke()}
 cx.fillStyle="rgba(255,255,255,.16)";cx.beginPath();cx.ellipse(1,-23,9,2.6,-.1,0,7);cx.fill();
 leg(3.5,"#e0a028")}
/* part 3: tail feathers, joint at (-12,-21). The body shape is cut out so the feathers look like they sit behind the body */
function tail(){var i;cx.save();
 cx.beginPath();cx.rect(-60,-80,120,90);cx.moveTo(14.43,-18.45);cx.ellipse(0,-17,14.5,10,-.1,0,7);cx.clip("evenodd");
 for(i=0;i<4;i++){cx.save();cx.translate(-12,-21);cx.rotate(-2.5+i*.3);cx.fillStyle=i%2?P.t:P.d;cx.beginPath();cx.ellipse(8,0,9,3.6,0,0,7);cx.fill();cx.restore()}
 cx.restore()}
/* part 2: neck + head, joint at the neck base (RX,RY) */
function head(){var g,hx=HX,hy=HY;
 cx.lineCap="round";cx.strokeStyle=P.m;cx.lineWidth=8;cx.beginPath();cx.moveTo(RX,RY);cx.quadraticCurveTo(CXN,CYN,hx-1,hy+2);cx.stroke();
 cx.strokeStyle=P.l;cx.lineWidth=3.2;cx.beginPath();cx.moveTo(RX+1,RY);cx.quadraticCurveTo(CXN+1,CYN,hx,hy+2);cx.stroke();
 g=cx.createRadialGradient(hx-1.3,hy-1.5,.5,hx,hy,5.4);g.addColorStop(0,P.l);g.addColorStop(1,P.m);cx.fillStyle=g;cx.beginPath();cx.arc(hx,hy,4.7,0,7);cx.fill();
 cx.fillStyle="#d9322a";[[-2.5,-5],[.3,-6.3],[3,-5.2]].forEach(function(o){cx.beginPath();cx.arc(hx+o[0],hy+o[1],2.1,0,7);cx.fill()});
 cx.fillStyle="#f0a21a";cx.beginPath();cx.moveTo(hx+4,hy-1.4);cx.lineTo(hx+9.6,hy+.6);cx.lineTo(hx+4,hy+1.4);cx.closePath();cx.fill();
 cx.fillStyle="#cf8410";cx.beginPath();cx.moveTo(hx+4,hy+.8);cx.lineTo(hx+8.4,hy+1.1);cx.lineTo(hx+4,hy+2.4);cx.closePath();cx.fill();
 cx.fillStyle="#d9322a";cx.beginPath();cx.ellipse(hx+3.4,hy+4,1.5,2.4,0,0,7);cx.fill();
 cx.fillStyle="#f4efe6";cx.beginPath();cx.ellipse(hx-1.4,hy+1.6,1.4,1,0,0,7);cx.fill();
 cx.fillStyle="#1a1208";cx.beginPath();cx.arc(hx+1.7,hy-1,1.05,0,7);cx.fill();cx.fillStyle="#fff";cx.beginPath();cx.arc(hx+2,hy-1.35,.38,0,7);cx.fill()}
DEC.a_chicken=function(p){var o=ANP;cx=X;
 cx.save();cx.translate(p[0],p[1]);cx.scale(SC,SC);
 if(o===0||o===1)body();
 if(o===0||o===3)tail();
 if(o===0||o===2)head();
 cx.restore();
 ANPV={h:[RX*SC,RY*SC],t:[-12*SC,-21*SC]}};
QD.a_chicken=1;
})();
/* END of farm/js/sheds/farm-chicken.js */