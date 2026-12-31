// vehicles-back.js: top-left and top-right views for vehicles. Load right AFTER vehicles.js.
// ===== BACK VIEWS (top left / top right): same drawings, turned along their length. Front views are not changed. =====
var VXB=0,VXL=null;
var vxman0=vxman,_vxP=vxP;vxP=function(o,u,v,z){var p=_vxP(o,VXB?-u:u,v,z);p.u=u;return p};
function vxadd(u0,u1,v0,v1,z0,z1,fn){VXL.push({u0:-u1,u1:-u0,v0:v0,v1:v1,z0:z0,z1:z1,fn:fn})}
function vxrng(a,i){var n=a.map(function(q){return q[i]});return[Math.min.apply(0,n),Math.max.apply(0,n)]}
function vxhook(f,rec){return function(){var a=arguments,L=VXL,self=this;if(!VXB||!L)return f.apply(self,a);
 rec(a,function(){var K=VXL;VXL=null;f.apply(self,a);VXL=K})}}
vxq=vxhook(vxq,function(a,fn){var u=vxrng(a[1],0),v=vxrng(a[1],1),z=vxrng(a[1],2),front=0;
 if(u[0]===u[1]&&u[0]>0)return; // headlights, grille, front glass: hidden from behind
 if(u[0]<u[1]&&z[0]<z[1]&&v[0]<v[1]){a[1].forEach(function(q){if(q[2]===z[0]&&q[0]===u[1])front=1});if(front)return}
 vxadd(u[0],u[1],v[0],v[1],z[0],z[1],fn)});
var _vxbox=vxbox;vxbox=vxhook(function(o,u0,u1,v0,v1,z0,z1,c,ec){if(VXB)_vxbox(o,u1,u0,v0,v1,z0,z1,c,ec);else _vxbox(o,u0,u1,v0,v1,z0,z1,c,ec)},
 function(a,fn){vxadd(a[1],a[2],a[3],a[4],a[5],a[6],fn)});
vxdisc=vxhook(vxdisc,function(a,fn){fn()});
vxdiscE=vxhook(vxdiscE,function(a,fn){}); // front lamps
vxwheel=vxhook(vxwheel,function(a,fn){var u=a[1],v=a[2],r=a[3];vxadd(u-r,u+r,v-(a[5]||.2),v,0,r*2,fn)});
vxl=vxhook(vxl,function(a,fn){var p=[a[1],a[2]],u=vxrng(p,0),v=vxrng(p,1),z=vxrng(p,2);vxadd(u[0],u[1],v[0],v[1],z[0],z[1],fn)});
vxring=vxhook(vxring,function(a,fn){var u=a[1],v=a[2],z=a[3],r=a[4];vxadd(u-r,u+r,v,v,z-r,z+r,fn)});
vxringH=vxhook(vxringH,function(a,fn){var u=a[1],v=a[2],z=a[3],r=a[4];vxadd(u-r,u+r,v-r,v+r,z,z,fn)});
vxcyl=vxhook(vxcyl,function(a,fn){var u=a[1],r=a[5];vxadd(u-r,u+r,a[2],a[3],a[4]-r,a[4]+r,fn)});
vxman=vxhook(function(h,fs,hd,sh,cap,lean){vxman0(h,fs,hd,sh,cap,VXB?-lean:lean)},function(a,fn){var u=a[0].u;vxadd(u-.2,u+.2,-.3,.3,1,1.9,fn)});
var _vxcab=vxcab;vxcab=vxhook(function(o,u0,u1,ra,fa,w,z0,zt,c,gl,mid){if(!VXB)return _vxcab(o,u0,u1,ra,fa,w,z0,zt,c,gl,mid);
 var st="rgba(0,0,0,.25)",fl=.09/(zt-z0),fh=1-fl,zl=z0+.09,zh=zt-.09,gw=w-.07,um;
 vxq(o,[[u0+ra,-w,zt],[u1-fa,-w,zt],[u1-fa,w,zt],[u0+ra,w,zt]],cmul(c,1.15),st,.7);
 vxq(o,[[u0,-w,z0],[u0,w,z0],[u0+ra,w,zt],[u0+ra,-w,zt]],cmul(c,.95),st,.7);
 vxq(o,[[u0+ra*fl,-gw,zl],[u0+ra*fl,gw,zl],[u0+ra*fh,gw,zh],[u0+ra*fh,-gw,zh]],gl);
 vxq(o,[[u0,w,z0],[u1,w,z0],[u1-fa,w,zt],[u0+ra,w,zt]],cmul(c,.8),st,.7);
 vxq(o,[[u0+ra*fl+.1,w,zl],[u1-fa*fl-.08,w,zl],[u1-fa*fh-.08,w,zh],[u0+ra*fh+.08,w,zh]],gl,"rgba(0,0,0,.3)",.7);
 if(mid){um=(u0+u1)/2+(ra-fa)*.25;vxl(o,[um,w,zl],[um,w,zh],cmul(c,.8),2.2)}},
 function(a,fn){vxadd(a[1],a[2],-a[5],a[5],a[6],a[7],fn)});
// rear details: [u, v0, v1, z0, z1, color]
var VXR=(function(){var R="#d8231c",G="rgba(150,205,232,.92)";function lamps(u,a,b,z0,z1){return[[u,a,b,z0,z1,R],[u,-b,-a,z0,z1,R]]}
 return{v_trike:lamps(-.66,.5,.64,.45,.6),v_cart:lamps(-1.21,.3,.5,.34,.46),v_wagon:lamps(-1.81,.55,.85,.62,.78),v_tractor:lamps(-1.52,.4,.62,.75,.9),
 v_car:lamps(-2.11,.45,.75,.34,.48).concat([[-2.11,-.25,.25,.34,.46,"#f4f4f0"]]),v_pickup:lamps(-2.51,.6,.85,.7,.95).concat([[-2.51,-.3,.3,.5,.68,"#f4f4f0"]]),
 v_van:lamps(-2.47,.6,.88,.6,.95).concat([[-2.47,-.8,.8,1.3,1.95,G],[-2.47,-.3,.3,.6,.8,"#f4f4f0"]]),
 v_jeepney:lamps(-3.11,.7,.92,.62,.95).concat([[-3.11,-.45,.45,.5,1.98,"#7a5c12"],[-3.12,-.35,.35,1.35,1.9,G]])}})();
function vxback(id,o,st){var L,done=[],out,i,j,A,B,ok;
 function ov(a0,a1,b0,b1){return a0<=b1+.02&&b0<=a1+.02}
 VXB=1;VXL=L=[];
 try{VEH[id](o,st);
  (VXR[id]||[]).forEach(function(q){vxq(o,[[q[0],q[1],q[3]],[q[0],q[2],q[3]],[q[0],q[2],q[4]],[q[0],q[1],q[4]]],q[5],"rgba(0,0,0,.35)",.7)});
  if(id==="v_moto"||id==="v_bike")vxadd(-1,-.85,-.1,.1,.7,.9,function(){var K=VXL,p;VXL=null;p=vxP(o,id==="v_moto"?-.84:-.55,0,id==="v_moto"?.74:.9);dot(p[0],p[1],2.6,"#d8231c");VXL=K});
  // paint the far parts first (this runs only once per picture, then the picture is reused)
  for(out=0;out<L.length;out++){var pick=-1;
   for(i=0;i<L.length&&pick<0;i++){if(done[i])continue;B=L[i];ok=1;
    for(j=0;j<L.length;j++){A=L[j];if(j===i||done[j]||!ov(A.v0,A.v1,B.v0,B.v1)||!ov(A.z0,A.z1,B.z0,B.z1))continue;
     if(A.u1<=B.u0+.001&&B.u1>A.u0+.001){ok=0;break} // A is farther away
     if(j<i&&!(B.u1<=A.u0+.001)&&ov(A.u0,A.u1,B.u0,B.u1)){ok=0;break}} // touching parts keep their old order
    if(ok)pick=i}
   for(i=0;pick<0&&i<L.length;i++)if(!done[i])pick=i;
   done[pick]=1;L[pick].fn()}
 }finally{VXB=0;VXL=null}}
// register the back views as their own pictures (v_car_b and so on)
Object.keys(VEH).forEach(function(id){var k=id+"_b";DEC[k]=function(p,st){var s=VSC[id]||1;try{X.save();X.translate(p[0],p[1]);X.scale(s,s);vxback(id,[0,0],st)}catch(e){}X.restore()};if(BSC[id])BSC[k]=BSC[id];if(HB[id])HB[k]=HB[id]});