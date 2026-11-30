/* ===== MAP =====
FILE: farm/js/sheds/farm-cow.js
WHAT: The cow placed on the farm. A standing copy of the shed cow (cow-shed-dialog.js, drawCow): white with black spots. Drawn ONCE into cached pictures by asprite(): body+legs+udder+neck base (part 1), head (part 2), tail (part 3). drawQuad rotates the head (graze/sway) and the tail (swish).
DEFINES: DEC.a_cow (replaced)
USES: market/animals-art.js (DEC, ANP, ANPV, X)
USED BY: market/animals-art.js (asprite, drawQuad), market and barn picture cards (DEC.a_cow with ANP=0 draws the whole cow)
LOAD: farm.html: directly ABOVE core/99-boot.js, after sheds/farm-horse.js
COPY OF: sheds/cow-shed-dialog.js drawCow (not linked: change both if the shed cow changes). SC = size on the farm.
===== */
(function(){
var SC=.6,P={m:"#f6f2ea",d:"#d6d0c2",s:"#2a2a2e"},
 SP=[[-20,-46,6,5,.5],[4,-52,9,6,1.7],[-2,-30,5,4,2.6],[24,-40,5,5,1]],
 nA=.27,nL=26,na=Math.cos(nA),nb=Math.sin(nA),hx=20+na*nL,hy=-46+nb*nL,cx;
function rg(h,al){return"rgba("+parseInt(h.substr(1,2),16)+","+parseInt(h.substr(3,2),16)+","+parseInt(h.substr(5,2),16)+","+al+")"}
function hs(n){var v=Math.sin(n*12.9898)*43758.5453;return v-Math.floor(v)}
function leg(x0,far,hind){var kx=x0+(hind?-3:2),ky=-15,fx2=x0+(hind?-1:1),fy=-1.5;
 cx.lineCap="round";cx.lineJoin="round";cx.strokeStyle=P.m;cx.lineWidth=hind?8.6:7.4;cx.beginPath();cx.moveTo(x0,-30);cx.lineTo(kx,ky);cx.stroke();
 cx.lineWidth=4.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx2,fy-3);cx.stroke();
 cx.strokeStyle="rgba(50,38,26,.28)";cx.lineWidth=3;cx.beginPath();cx.moveTo(x0+2,-28);cx.lineTo(kx+1.6,ky);cx.lineTo(fx2+1.4,fy-3);cx.stroke();
 cx.fillStyle="#2b211b";cx.beginPath();cx.moveTo(fx2-3.2,fy-4);cx.lineTo(fx2+3.2,fy-4);cx.lineTo(fx2+4.2,fy+1.8);cx.lineTo(fx2-4.2,fy+1.8);cx.closePath();cx.fill();
 cx.fillStyle="rgba(255,255,255,.18)";cx.fillRect(fx2-2.4,fy-3.6,1.6,3);
 if(far){cx.strokeStyle="rgba(30,22,14,.4)";cx.lineWidth=hind?8.6:7.4;cx.beginPath();cx.moveTo(x0,-30);cx.lineTo(kx,ky);cx.stroke();cx.lineWidth=4.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx2,fy-3);cx.stroke()}}
function spot(s){var n=18,i,a,r,x,y;cx.beginPath();for(i=0;i<=n;i++){a=i/n*6.2832;r=1+.3*Math.sin(3*a+s[4])+.18*Math.sin(5*a+s[0]);x=s[0]+Math.cos(a+s[4])*s[2]*1.7*r;y=s[1]+Math.sin(a+s[4])*s[3]*1.5*r;i?cx.lineTo(x,y):cx.moveTo(x,y)}cx.closePath();cx.fill();cx.stroke()}
/* part 1: shadow, far legs, neck base, body, udder, near legs */
function body(){var g,j,fx0,fy0;
 cx.save();cx.translate(5,1);cx.scale(1,.17);g=cx.createRadialGradient(0,0,2,0,0,48);g.addColorStop(0,"rgba(10,20,5,.45)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,48,0,7);cx.fill();cx.restore();
 leg(-21,1,1);leg(21,1,0);
 /* neck (static base; the head part sits on top of its end) */
 cx.beginPath();cx.moveTo(18,-56);cx.bezierCurveTo(30,-60,hx-3*na+9*nb-10*na,hy-3*nb-9*na-10*nb,hx-3*na+9*nb,hy-3*nb-9*na);cx.lineTo(hx-3*na-9*nb,hy-3*nb+9*na);cx.bezierCurveTo(hx-3*na-9*nb-9*na,hy-3*nb+9*na-9*nb,24,-30,22,-24);cx.lineTo(16,-30);cx.closePath();
 g=cx.createLinearGradient(0,-60,0,-26);g.addColorStop(0,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
 cx.save();cx.clip();cx.fillStyle="rgba(60,45,30,.18)";cx.beginPath();cx.ellipse(hx-8,hy+8,12,5,.5,0,7);cx.fill();cx.strokeStyle="rgba(60,45,30,.22)";cx.lineWidth=.9;cx.beginPath();cx.moveTo(26,-33);cx.quadraticCurveTo(34,-30,hx-6,hy+9);cx.moveTo(28,-38);cx.quadraticCurveTo(36,-35,hx-4,hy+4);cx.stroke();cx.restore();
 /* barrel body */
 cx.beginPath();cx.moveTo(-34,-50);cx.bezierCurveTo(-32,-57,-25,-59,-18,-57);cx.bezierCurveTo(-8,-54,6,-55,16,-58);cx.bezierCurveTo(26,-60,33,-55,36,-46);cx.bezierCurveTo(39,-36,34,-26,27,-23);cx.bezierCurveTo(18,-19,2,-20,-12,-21);cx.bezierCurveTo(-24,-21,-34,-26,-36,-37);cx.bezierCurveTo(-37,-42,-36,-47,-34,-50);cx.closePath();
 g=cx.createLinearGradient(0,-60,0,-20);g.addColorStop(0,P.m);g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
 cx.save();cx.clip();cx.fillStyle=P.s;cx.strokeStyle=rg(P.s,.22);cx.lineWidth=1.6;cx.lineJoin="round";for(j=0;j<SP.length;j++)spot(SP[j]);
 cx.strokeStyle="rgba(60,45,30,.11)";cx.lineWidth=.8;cx.beginPath();for(j=0;j<80;j++){fx0=-36+hs(j)*74;fy0=-60+hs(j+100)*40;cx.moveTo(fx0,fy0);cx.lineTo(fx0+4,fy0+1.4)}cx.stroke();
 g=cx.createLinearGradient(0,-60,0,-19);g.addColorStop(0,"rgba(255,255,255,.14)");g.addColorStop(.3,"rgba(255,255,255,0)");g.addColorStop(.7,"rgba(60,45,30,.2)");g.addColorStop(1,"rgba(40,28,18,.6)");cx.fillStyle=g;cx.fillRect(-40,-62,82,44);
 g=cx.createLinearGradient(-38,0,38,0);g.addColorStop(0,"rgba(40,28,18,.34)");g.addColorStop(.22,"rgba(0,0,0,0)");g.addColorStop(.78,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(40,28,18,.3)");cx.fillStyle=g;cx.fillRect(-40,-62,82,44);
 [[-19,-48,13,8],[20,-47,11,9]].forEach(function(h){cx.save();cx.translate(h[0],h[1]);cx.scale(h[2],h[3]);g=cx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,1,0,7);cx.fill();cx.restore()});
 cx.strokeStyle="rgba(50,38,26,.22)";cx.lineWidth=1.1;cx.beginPath();cx.moveTo(-31,-48);cx.bezierCurveTo(-24,-54,-14,-53,-6,-51);cx.moveTo(22,-50);cx.bezierCurveTo(26,-44,26,-36,22,-30);cx.stroke();
 cx.restore();
 cx.strokeStyle="rgba(40,30,20,.4)";cx.lineWidth=1.2;cx.beginPath();cx.moveTo(-34,-50);cx.bezierCurveTo(-32,-57,-25,-59,-18,-57);cx.bezierCurveTo(-8,-54,6,-55,16,-58);cx.bezierCurveTo(26,-60,33,-55,36,-46);cx.stroke();
 /* udder */
 g=cx.createLinearGradient(0,-24,0,-14);g.addColorStop(0,"#eab0a8");g.addColorStop(1,"#c98780");cx.fillStyle=g;cx.beginPath();cx.ellipse(-4,-20,8,5.4,0,0,Math.PI);cx.fill();cx.fillStyle="#d48f89";[-8,-1.5].forEach(function(u){cx.beginPath();cx.ellipse(u,-15.5,1.5,2.6,0,0,7);cx.fill()});
 leg(-25,0,1);leg(15,0,0)}
/* part 3: tail, hangs from (-34,-51) */
function tail(){cx.lineCap="round";cx.strokeStyle=P.m;cx.lineWidth=2.8;cx.beginPath();cx.moveTo(-34,-51);cx.bezierCurveTo(-41,-46,-40,-38,-38,-24);cx.stroke();
 cx.strokeStyle="rgba(40,30,20,.3)";cx.lineWidth=1;cx.beginPath();cx.moveTo(-33,-51);cx.bezierCurveTo(-40,-46,-39,-38,-37,-24);cx.stroke();
 cx.fillStyle=P.s;cx.beginPath();cx.ellipse(-38,-20,3,6.5,0,0,7);cx.fill();cx.strokeStyle=rg(P.s,.7);cx.lineWidth=.8;cx.beginPath();cx.moveTo(-38,-15);cx.lineTo(-38,-12);cx.moveTo(-39,-16);cx.lineTo(-40,-13);cx.stroke()}
/* part 2: head, joint at (hx,hy) */
function head(){var g;cx.save();cx.translate(hx,hy);cx.rotate(.3);
 g=cx.createLinearGradient(0,-9,0,9);g.addColorStop(0,P.m);g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;
 cx.beginPath();cx.moveTo(-9,-7);cx.bezierCurveTo(-4,-11,3,-10,9,-6);cx.bezierCurveTo(14,-4,19,-2,19,2);cx.bezierCurveTo(19,6,16,8,12,8);cx.bezierCurveTo(6,10,-2,10,-7,7);cx.bezierCurveTo(-11,4,-11,-3,-9,-7);cx.closePath();cx.fill();
 cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=.9;cx.stroke();
 cx.save();cx.clip();cx.fillStyle=P.s;cx.strokeStyle=rg(P.s,.4);cx.lineWidth=2;cx.beginPath();cx.ellipse(-3,-5,7,4.6,-.3,0,7);cx.fill();cx.stroke();
 g=cx.createLinearGradient(0,-10,0,10);g.addColorStop(0,"rgba(255,255,255,.16)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(40,28,18,.4)");cx.fillStyle=g;cx.fillRect(-12,-12,34,24);cx.restore();
 g=cx.createLinearGradient(0,-3,0,9);g.addColorStop(0,"#f0b9b1");g.addColorStop(1,"#c98a84");cx.fillStyle=g;cx.beginPath();cx.ellipse(15.5,2.4,5.4,5.5,0,0,7);cx.fill();
 cx.fillStyle="#8a4a48";cx.beginPath();cx.ellipse(18,.4,1.1,1.6,.3,0,7);cx.ellipse(18,4.6,1.1,1.6,-.3,0,7);cx.fill();
 cx.fillStyle="rgba(255,255,255,.55)";cx.beginPath();cx.ellipse(14.2,-.8,1.8,.9,-.4,0,7);cx.fill();
 cx.strokeStyle="rgba(90,45,40,.55)";cx.lineWidth=.8;cx.beginPath();cx.moveTo(11,6.4);cx.quadraticCurveTo(15,8.4,19,5.6);cx.stroke();
 cx.fillStyle="#3a2418";cx.beginPath();cx.ellipse(3.6,-3.4,2.3,1.9,0,0,7);cx.fill();cx.fillStyle="#fff";cx.beginPath();cx.arc(4.3,-4.1,.75,0,7);cx.fill();
 cx.strokeStyle="rgba(20,12,8,.75)";cx.lineWidth=1;cx.beginPath();cx.moveTo(1,-4.6);cx.quadraticCurveTo(3.6,-6.6,6.6,-4.2);cx.stroke();
 cx.strokeStyle="rgba(90,60,40,.4)";cx.lineWidth=.8;cx.beginPath();cx.moveTo(3.4,-1.2);cx.quadraticCurveTo(3.8,1.4,2.4,3);cx.stroke();
 cx.save();cx.translate(-8,-5.5);cx.rotate(-.5);cx.fillStyle=P.s;cx.beginPath();cx.ellipse(-5,0,8,3.4,0,0,7);cx.fill();cx.fillStyle="#d89a94";cx.beginPath();cx.ellipse(-4.6,.2,5.4,1.7,0,0,7);cx.fill();cx.restore();
 cx.strokeStyle="#e9dec4";cx.lineWidth=2.6;cx.lineCap="round";cx.beginPath();cx.moveTo(-3.5,-9.5);cx.quadraticCurveTo(-5.5,-14,-1.5,-15);cx.stroke();cx.strokeStyle="rgba(120,100,70,.5)";cx.lineWidth=.8;cx.beginPath();cx.moveTo(-3,-10.5);cx.lineTo(-4.4,-13);cx.stroke();
 cx.fillStyle=P.s;cx.beginPath();cx.ellipse(-1,-10,4,2.2,.2,0,7);cx.fill();
 cx.restore()}
DEC.a_cow=function(p){var o=ANP;cx=X;P=ANCOLP||COW_PAL[0];
 cx.save();cx.translate(p[0],p[1]);cx.scale(SC,SC);
 if(o===0||o===1)body();
 if(o===0||o===3)tail();
 if(o===0||o===2)head();
 cx.restore();
 ANPV={h:[hx*SC,hy*SC],t:[-34*SC,-51*SC]}};
})();
/* END of farm/js/sheds/farm-cow.js */