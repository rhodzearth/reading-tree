/* ===== MAP =====
FILE: farm/js/sheds/farm-goat.js
WHAT: The realistic 3D goat, used on the farm map AND inside the goat shed (goat-shed-dialog.js uses drawQuad with this drawing). Drawn ONCE per color into cached pictures by asprite(): body+legs+udder (part 1), head with beard and horns (part 2), tail (part 3). Lit from the top-left, belly in shade.
DEFINES: DEC.a_goat, window.GOAT_SC
USES: market/animals-art.js (DEC, ANP, ANPV, ANCOLP, X, cmul)
USED BY: market/animals-art.js (asprite, drawQuad), market and barn picture cards (ANP=0), sheds/goat-shed-dialog.js (drawGoat)
LOAD: farm.html: directly AFTER sheds/farm-cow.js (ABOVE core/99-boot.js)
SC = size on the farm (window.GOAT_SC).
===== */
(function(){
var SC=.55,GOAT_PAL=[{m:"#f4f2ea",d:"#c9c4b4",s:"#2a2a2e"}],P=GOAT_PAL[0],hx=34,hy=-66,cx;
window.GOAT_SC=SC;
function leg(x0,far,hind){
 var kx=x0+(hind?-1.5:1.5),ky=-14,fx=x0+(hind?-1:2),fy=-1.5;
 cx.lineCap="round";cx.lineJoin="round";
 cx.strokeStyle=far?cmul(P.d,.82):P.m;cx.lineWidth=5.6;cx.beginPath();cx.moveTo(x0,-28);cx.lineTo(kx,ky);cx.stroke();
 cx.lineWidth=3.6;cx.beginPath();cx.moveTo(kx,ky);cx.lineTo(fx,fy-3);cx.stroke();
 cx.strokeStyle="rgba(40,36,30,.22)";cx.lineWidth=1.4;cx.beginPath();cx.moveTo(x0+1.4,-27);cx.lineTo(kx+1,ky);cx.lineTo(fx+1,fy-3);cx.stroke();
 cx.fillStyle=far?"#2a2622":P.s;cx.beginPath();cx.moveTo(fx-2.4,fy-4);cx.lineTo(fx+2.4,fy-4);cx.lineTo(fx+3,fy+1.6);cx.lineTo(fx-3,fy+1.6);cx.closePath();cx.fill();
}
/* part 1: shadow, far legs, neck, barrel, udder, near legs */
function body(){var g,j,fx0,fy0;
 cx.save();cx.translate(4,1);cx.scale(1,.17);g=cx.createRadialGradient(0,0,2,0,0,40);g.addColorStop(0,"rgba(10,20,5,.45)");g.addColorStop(1,"rgba(10,20,5,0)");cx.fillStyle=g;cx.beginPath();cx.arc(0,0,40,0,7);cx.fill();cx.restore();
 leg(-16,1,1);leg(14,1,0);
 g=cx.createLinearGradient(0,-66,0,-34);g.addColorStop(0,cmul(P.m,1.1));g.addColorStop(1,P.d);cx.fillStyle=g;
 cx.beginPath();cx.moveTo(10,-48);cx.bezierCurveTo(18,-58,25,-64,hx-2,hy+2);cx.lineTo(hx+5,hy+6);cx.bezierCurveTo(hx+7,hy+14,30,-54,24,-38);cx.lineTo(12,-32);cx.closePath();cx.fill();
 cx.beginPath();cx.moveTo(-24,-45);cx.bezierCurveTo(-24,-55,-14,-57,-5,-55);cx.bezierCurveTo(5,-57,15,-56,21,-49);cx.bezierCurveTo(27,-43,26,-31,19,-27);cx.bezierCurveTo(10,-22,-8,-22,-16,-25);cx.bezierCurveTo(-24,-28,-26,-36,-24,-45);cx.closePath();
 g=cx.createRadialGradient(-8,-44,4,-4,-38,30);g.addColorStop(0,cmul(P.m,1.16));g.addColorStop(.5,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;cx.fill();
 cx.save();cx.clip();
 g=cx.createLinearGradient(0,-40,0,-20);g.addColorStop(0,"rgba(40,32,22,0)");g.addColorStop(1,"rgba(40,32,22,.42)");cx.fillStyle=g;cx.fillRect(-30,-40,60,30);
 cx.strokeStyle="rgba(60,52,40,.1)";cx.lineWidth=.8;cx.beginPath();for(j=0;j<34;j++){fx0=-20+((j*37)%40);fy0=-50+((j*23)%22);cx.moveTo(fx0,fy0);cx.lineTo(fx0+2.6,fy0+2)}cx.stroke();
 cx.restore();
 cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=1;cx.beginPath();cx.moveTo(-24,-45);cx.bezierCurveTo(-24,-55,-14,-57,-5,-55);cx.bezierCurveTo(5,-57,15,-56,21,-49);cx.bezierCurveTo(27,-43,26,-31,19,-27);cx.bezierCurveTo(10,-22,-8,-22,-16,-25);cx.bezierCurveTo(-24,-28,-26,-36,-24,-45);cx.stroke();
 g=cx.createLinearGradient(0,-25,0,-16);g.addColorStop(0,"#f2c8c0");g.addColorStop(1,"#c98e86");cx.fillStyle=g;cx.beginPath();cx.ellipse(-4,-22,6,4,0,0,Math.PI);cx.fill();
 leg(-13,0,1);leg(12,0,0)}
/* part 3: short upright tail */
function tail(){cx.lineCap="round";cx.strokeStyle=P.m;cx.lineWidth=2.6;cx.beginPath();cx.moveTo(-24,-46);cx.quadraticCurveTo(-30,-51,-30,-58);cx.stroke();cx.lineCap="butt"}
/* part 2: head with horns, beard and goat eye, joint at (hx,hy) */
function head(){var g;cx.save();cx.translate(hx,hy);cx.rotate(.2);
 cx.fillStyle=cmul(P.d,.9);cx.beginPath();cx.ellipse(-6,-6,7,3.2,-.5,0,7);cx.fill();
 cx.strokeStyle="#e9dec4";cx.lineCap="round";cx.lineWidth=2.4;cx.beginPath();cx.moveTo(-2,-7);cx.quadraticCurveTo(-4,-14,-10,-17);cx.stroke();
 cx.lineWidth=1;cx.strokeStyle="rgba(120,100,70,.5)";cx.beginPath();cx.moveTo(-3,-9);cx.lineTo(-6,-12);cx.stroke();
 g=cx.createLinearGradient(0,-9,0,12);g.addColorStop(0,cmul(P.m,1.12));g.addColorStop(.6,P.m);g.addColorStop(1,P.d);cx.fillStyle=g;
 cx.beginPath();cx.moveTo(-8,-6);cx.bezierCurveTo(-3,-10,4,-9,9,-6);cx.bezierCurveTo(14,-2,20,2,24,6);cx.bezierCurveTo(26,9,24,11,20,11);cx.bezierCurveTo(14,11,6,10,0,8);cx.bezierCurveTo(-6,6,-9,0,-8,-6);cx.closePath();cx.fill();
 cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=.9;cx.stroke();
 cx.fillStyle=cmul(P.m,1.05);cx.beginPath();cx.ellipse(19,7,5,3.8,.2,0,7);cx.fill();
 cx.fillStyle=P.s;cx.beginPath();cx.ellipse(23.2,5.4,1.5,1.2,.2,0,7);cx.fill();
 g=cx.createLinearGradient(0,8,0,21);g.addColorStop(0,cmul(P.d,.92));g.addColorStop(1,P.d);cx.fillStyle=g;cx.beginPath();cx.moveTo(14,10);cx.quadraticCurveTo(19,17,15,21);cx.quadraticCurveTo(11,15,9,10);cx.closePath();cx.fill();
 cx.fillStyle="#e8d9a8";cx.beginPath();cx.ellipse(2,-2.5,2.6,2,0,0,7);cx.fill();
 cx.fillStyle=P.s;cx.beginPath();cx.ellipse(2,-2.5,2,.8,0,0,7);cx.fill();
 cx.fillStyle=P.m;cx.strokeStyle="rgba(40,30,20,.35)";cx.lineWidth=.9;cx.beginPath();cx.ellipse(-4,-5,8,3.4,-.2,0,7);cx.fill();cx.stroke();
 cx.fillStyle=cmul(P.d,1.05);cx.beginPath();cx.ellipse(-5,-5,4.6,1.7,-.2,0,7);cx.fill();
 cx.restore()}
DEC.a_goat=function(p){var o=ANP;cx=X;P=ANCOLP||GOAT_PAL[0];
 cx.save();cx.translate(p[0],p[1]);cx.scale(SC,SC);
 if(o===0||o===1)body();
 if(o===0||o===3)tail();
 if(o===0||o===2)head();
 cx.restore();
 ANPV={h:[hx*SC,hy*SC],t:[-24*SC,-47*SC]}};
})();
/* END of farm/js/sheds/farm-goat.js */