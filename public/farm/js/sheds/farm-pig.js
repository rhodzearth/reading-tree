/* ===== MAP =====
FILE: farm/js/sheds/farm-pig.js
WHAT: The pig placed on the farm. A standing copy of the shed pig (pig-shed.js, drawPig): pink only, no spots. Drawn ONCE into cached pictures by asprite(): body+legs+teats (part 1), head+ear+snout (part 2), curly tail (part 3). drawQuad rotates the head (root/sway) and the tail (swish).
DEFINES: DEC.a_pig (replaced)
USES: market/animals-art.js (DEC, ANP, ANPV, X)
USED BY: market/animals-art.js (asprite, drawQuad), market and barn picture cards (DEC.a_pig with ANP=0 draws the whole pig)
LOAD: farm.html: directly ABOVE core/99-boot.js, after sheds/farm-cow.js
COPY OF: sheds/pig-shed.js drawPig (not linked: change both if the shed pig changes). SC = size on the farm.
===== */
(function(){
var SC=.52,P={m:"#f6bcc0",d:"#d98f97",e:"#e58d9c"},hx=33,hy=-35,cx;
function leg(x0,far,hind){var kx=x0+(hind?-2.5:1.5),ky=-13,fx=x0+(hind?-1:1),fy=-1;
 cx.lineCap="round";cx.lineJoin="round";cx.strokeStyle=far?P.d:P.m;cx.lineWidth=hind?10:8.6;cx.beginPath();cx.moveTo(x0,-26);cx.lineTo(kx,ky);cx.stroke();
 cx.lineWidth=5.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx,fy-3);cx.stroke();
 if(far){cx.strokeStyle="rgba(40,20,20,.28)";cx.lineWidth=hind?10:8.6;cx.beginPath();cx.moveTo(x0,-26);cx.lineTo(kx,ky);cx.stroke();cx.lineWidth=5.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx,fy-3);cx.stroke()}
 else{cx.strokeStyle="rgba(120,50,60,.22)";cx.lineWidth=2.6;cx.beginPath();cx.moveTo(x0+2.4,-24);cx.lineTo(kx+1.8,ky);cx.lineTo(fx+1.4,fy-3);cx.stroke()}
 cx.fillStyle="#2c2220";cx.beginPath();cx.moveTo(fx-3.6,fy-4);cx.lineTo(fx+3.6,fy-4);cx.lineTo(fx+4.4,fy+1.6);cx.lineTo(fx+.4,fy+1.6);cx.lineTo(fx-.2,fy-1);cx.lineTo(fx-.4,fy+1.6);cx.lineTo(fx-4.4,fy+1.6);cx.closePath();cx.fill();
 cx.fillStyle="rgba(255,255,255,.2)";cx.fillRect(fx-2.6,fy-3.6,1.5,2.6)}
function hs(n){var v=Math.sin(n*12.9898)*43758.5453;return v-Math.floor(v)}
/* part 1: shadow, far legs, barrel body, teats, near legs */
function body(){var g,j,fx0,fy0;
 cx.save();cx.translate(2,1);cx.scale(1,.17);g=cx.createRadialGradient(0,0,2,0,0,44);g.addColorStop(0,"rgba(10,20,5,.45)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,44,0,7);cx.fill();cx.restore();
 leg(-22,1,1);leg(22,1,0);
 cx.beginPath();cx.moveTo(-35,-33);cx.bezierCurveTo(-38,-46,-29,-54,-14,-55);cx.bezierCurveTo(-2,-56,10,-56,20,-54);cx.bezierCurveTo(31,-51,38,-43,37,-33);cx.bezierCurveTo(36,-24,28,-18,18,-17);cx.bezierCurveTo(6,-15,-8,-15,-20,-17);cx.bezierCurveTo(-31,-19,-34,-26,-35,-33);cx.closePath();
 g=cx.createLinearGradient(0,-56,0,-16);g.addColorStop(0,P.m);g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
 cx.save();cx.clip();
 cx.strokeStyle="rgba(90,40,40,.13)";cx.lineWidth=.8;cx.beginPath();for(j=0;j<110;j++){fx0=-38+hs(j)*76;fy0=-56+hs(j+100)*40;cx.moveTo(fx0,fy0);cx.lineTo(fx0+2.5,fy0+1.8)}cx.stroke();
 g=cx.createLinearGradient(0,-56,0,-16);g.addColorStop(0,"rgba(255,255,255,.28)");g.addColorStop(.3,"rgba(255,255,255,0)");g.addColorStop(.7,"rgba(90,30,40,.12)");g.addColorStop(1,"rgba(60,20,30,.5)");cx.fillStyle=g;cx.fillRect(-40,-58,82,44);
 g=cx.createLinearGradient(-38,0,38,0);g.addColorStop(0,"rgba(70,25,35,.3)");g.addColorStop(.22,"rgba(0,0,0,0)");g.addColorStop(.78,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(70,25,35,.28)");cx.fillStyle=g;cx.fillRect(-40,-58,82,44);
 [[-20,-45,15,8],[22,-44,12,9]].forEach(function(h){cx.save();cx.translate(h[0],h[1]);cx.scale(h[2],h[3]);g=cx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,"rgba(255,255,255,.28)");g.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,1,0,7);cx.fill();cx.restore()});
 cx.strokeStyle="rgba(100,40,50,.2)";cx.lineWidth=1.1;cx.beginPath();cx.moveTo(-28,-40);cx.bezierCurveTo(-22,-30,-24,-24,-30,-22);cx.moveTo(24,-48);cx.bezierCurveTo(28,-40,27,-30,22,-24);cx.stroke();
 cx.restore();
 cx.strokeStyle="rgba(90,35,45,.35)";cx.lineWidth=1.1;cx.beginPath();cx.moveTo(-35,-33);cx.bezierCurveTo(-38,-46,-29,-54,-14,-55);cx.bezierCurveTo(-2,-56,10,-56,20,-54);cx.bezierCurveTo(31,-51,38,-43,37,-33);cx.stroke();
 cx.fillStyle=P.e;[-14,-6,2].forEach(function(u){cx.beginPath();cx.ellipse(u,-17.2,1.2,1.5,0,0,7);cx.fill()});
 leg(-26,0,1);leg(17,0,0)}
/* part 3: curly tail, hangs from (-34,-46) */
function tail(){cx.strokeStyle=P.e;cx.lineWidth=2.6;cx.lineCap="round";cx.beginPath();cx.moveTo(-34,-46);cx.bezierCurveTo(-41,-49,-40,-58,-34,-57);cx.bezierCurveTo(-29,-56,-31,-50,-36,-52);cx.stroke()}
/* part 2: head, joint at (hx,hy) */
function head(){var g;cx.save();cx.translate(hx,hy);cx.rotate(.1);
 g=cx.createLinearGradient(0,-14,0,12);g.addColorStop(0,P.m);g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;
 cx.beginPath();cx.moveTo(-11,-12);cx.bezierCurveTo(-3,-18,9,-16,16,-9);cx.bezierCurveTo(19,-7,22,-5,22,-1);cx.lineTo(22,4);cx.bezierCurveTo(20,8,12,11,3,12);cx.bezierCurveTo(-5,13,-12,8,-13,0);cx.bezierCurveTo(-14,-5,-14,-9,-11,-12);cx.closePath();cx.fill();
 cx.strokeStyle="rgba(90,35,45,.35)";cx.lineWidth=.9;cx.stroke();
 cx.save();cx.clip();
 g=cx.createLinearGradient(0,-14,0,12);g.addColorStop(0,"rgba(255,255,255,.22)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(60,20,30,.4)");cx.fillStyle=g;cx.fillRect(-16,-18,42,34);cx.restore();
 g=cx.createLinearGradient(0,-6,0,8);g.addColorStop(0,"#f9bcc4");g.addColorStop(1,"#d98692");cx.fillStyle=g;cx.beginPath();cx.ellipse(22.6,.4,3.6,6.4,0,0,7);cx.fill();cx.strokeStyle="rgba(120,50,60,.5)";cx.lineWidth=.8;cx.stroke();
 cx.fillStyle="#6a2434";cx.beginPath();cx.ellipse(23.6,-2,1,1.7,0,0,7);cx.ellipse(23.6,2.8,1,1.7,0,0,7);cx.fill();
 cx.fillStyle="rgba(255,255,255,.5)";cx.beginPath();cx.ellipse(21.8,-3,1,2,0,0,7);cx.fill();
 cx.strokeStyle="rgba(90,35,45,.55)";cx.lineWidth=.9;cx.beginPath();cx.moveTo(21,5);cx.quadraticCurveTo(14,7.6,7,6);cx.stroke();
 cx.fillStyle="#2a1a1a";cx.beginPath();cx.ellipse(8,-5,2.1,1.8,0,0,7);cx.fill();cx.fillStyle="#fff";cx.beginPath();cx.arc(8.7,-5.7,.7,0,7);cx.fill();
 cx.strokeStyle="rgba(60,25,25,.7)";cx.lineWidth=1;cx.beginPath();cx.moveTo(5,-7);cx.quadraticCurveTo(8,-9,11,-6.4);cx.stroke();
 cx.save();cx.translate(-6,-13);cx.rotate(-.1);
 g=cx.createLinearGradient(0,-6,0,12);g.addColorStop(0,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.beginPath();cx.moveTo(-5,1);cx.quadraticCurveTo(0,-9,12,-3);cx.quadraticCurveTo(16,3,13,10);cx.quadraticCurveTo(5,5,-5,1);cx.closePath();cx.fill();
 cx.strokeStyle="rgba(90,35,45,.4)";cx.lineWidth=.8;cx.stroke();cx.fillStyle=P.e;cx.globalAlpha=.5;cx.beginPath();cx.moveTo(-1,1);cx.quadraticCurveTo(3,-4,10,-1);cx.quadraticCurveTo(7,3,-1,1);cx.fill();cx.globalAlpha=1;cx.restore();
 cx.restore()}
DEC.a_pig=function(p){var o=ANP;cx=X;
 cx.save();cx.translate(p[0],p[1]);cx.scale(SC,SC);
 if(o===0||o===1)body();
 if(o===0||o===3)tail();
 if(o===0||o===2)head();
 cx.restore();
 ANPV={h:[hx*SC,hy*SC],t:[-34*SC,-46*SC]}};
})();
/* END of farm/js/sheds/farm-pig.js */