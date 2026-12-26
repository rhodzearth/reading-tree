/* ===== MAP =====
FILE: farm/js/sheds/goat-shed.js
WHAT: Goat Shed building picture and footprint. Its own design (not the cow shed): sage-green board walls, stone base, straw roof, two windows, a wooden door and a gable plaque with goat horns. Same footprint as the cow shed (2 x 2) and the same HB box.
DEFINES: FOOT.goatshed, HB.goatshed, DEC.goatshed
USES: iso engine helpers (BFp, LPt, RPt, ibx, poly, lg, shade), X (canvas)
USED BY: render (the shed on the map, field tap in render/trees-art.js for k === "goatshed")
LOAD: farm.html: directly AFTER sheds/cow-shed-art.js
===== */
FOOT.goatshed=2;HB.goatshed=[-37,-56,37,22];
DEC.goatshed=function(p){var x=p[0],y=p[1],lu=40,lv=30,h=22,f=BFp(x,y,lu,lv),k,a,b,t,q,F,L,R,B,aF,aR,gc,r=12,
 Lp=function(t,z){return LPt(f,lv,t,z)},Rp=function(t,z){return RPt(f,lu,t,z)},
 ql=function(t0,t1,z0,z1,fl,st,lw){poly([Lp(t0,z0),Lp(t1,z0),Lp(t1,z1),Lp(t0,z1)],fl,st,lw)},
 qr=function(t0,t1,z0,z1,fl,st,lw){poly([Rp(t0,z0),Rp(t1,z0),Rp(t1,z1),Rp(t0,z1)],fl,st,lw)},
 ln=function(p1,p2,c,w){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(p1[0],p1[1]);X.lineTo(p2[0],p2[1]);X.stroke()};
 shade(p,50,17,.32);
 ibx(x,y,lu+3,lv+3,3,"#5d5a52","#7d796e","#968f80");
 ibx(x,y-3,lu,lv,h-3,"#6f8068","#8ea07f","#5a6b54");
 X.strokeStyle="rgba(20,30,15,.35)";X.lineWidth=1;X.beginPath();
 for(k=1;k<12;k++){a=Lp(k/12,3);b=Lp(k/12,h);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);a=Rp(k/12,3);b=Rp(k/12,h);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1])}X.stroke();
 ql(0,1,h-4,h,lg(Lp(.5,h)[0],Lp(.5,h)[1],Lp(.5,h-4)[0],Lp(.5,h-4)[1],[[0,"rgba(0,0,0,.4)"],[1,"rgba(0,0,0,0)"]]));
 [[.16,.42],[.58,.84]].forEach(function(w){var m=(w[0]+w[1])/2;ql(w[0],w[1],9,16,"#e9efe0","rgba(0,0,0,.35)",.8);ql(w[0]+.025,w[1]-.025,10,15,"#1f2a1e");
  X.strokeStyle="#e9efe0";X.lineWidth=.8;X.beginPath();a=Lp(m,10);b=Lp(m,15);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);a=Lp(w[0]+.025,12.5);b=Lp(w[1]-.025,12.5);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke()});
 qr(.3,.7,2.6,h-1,"#4b3a2a","rgba(0,0,0,.4)",.8);
 qr(.33,.67,3.8,h-2.4,"#8a6a44");
 X.strokeStyle="#4b3a2a";X.lineWidth=1.2;X.beginPath();a=Rp(.33,3.8);b=Rp(.67,h-2.4);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);a=Rp(.67,3.8);b=Rp(.33,h-2.4);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke();
 X.strokeStyle="#3a4434";X.lineWidth=2.4;X.beginPath();[0,.5,1].forEach(function(tt){a=Rp(tt,3);b=Rp(tt,h);X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1])});X.stroke();
 qr(0,1,h-5,h,lg(Rp(.5,h)[0],Rp(.5,h)[1],Rp(.5,h-5)[0],Rp(.5,h-5)[1],[[0,"rgba(0,0,0,.4)"],[1,"rgba(0,0,0,0)"]]));
 q=BFp(x,y,lu+4,lv+4);F=[q[0],q[1]-(h+1)];L=[F[0]-(lv+4),F[1]-(lv+4)/2];R=[F[0]+lu+4,F[1]-(lu+4)/2];B=[R[0]-(lv+4),R[1]-(lv+4)/2];aF=[(F[0]+L[0])/2,(F[1]+L[1])/2-r];aR=[(R[0]+B[0])/2,(R[1]+B[1])/2-r];
 poly([F,L,aF],"#8a6a44","rgba(0,0,0,.35)",.9);
 gc=[(F[0]+L[0])/2,(F[1]+L[1])/2-r*.4];
 X.strokeStyle="#efe4d0";X.lineWidth=1.6;X.lineCap="round";X.beginPath();X.moveTo(gc[0]-1,gc[1]);X.quadraticCurveTo(gc[0]-5,gc[1]-4,gc[0]-6,gc[1]+1);X.moveTo(gc[0]+1,gc[1]);X.quadraticCurveTo(gc[0]+5,gc[1]-4,gc[0]+6,gc[1]+1);X.stroke();X.lineCap="butt";
 poly([F,R,aR,aF],lg((F[0]+R[0])/2,(F[1]+R[1])/2,(aF[0]+aR[0])/2,(aF[1]+aR[1])/2,[[0,"#8f6e3c"],[.6,"#b99456"],[1,"#d9b872"]]),"rgba(0,0,0,.35)",.9);
 X.lineWidth=1;for(k=1;k<26;k++){t=k/26;ln([F[0]+(R[0]-F[0])*t,F[1]+(R[1]-F[1])*t],[aF[0]+(aR[0]-aF[0])*t,aF[1]+(aR[1]-aF[1])*t],k%2?"rgba(255,235,170,.25)":"rgba(80,50,15,.22)",1)}
 ln(aF,aR,"#5a4220",2.6);
 ln([F[0],F[1]+2.6],[R[0],R[1]+2.6],"#5a4220",1.3);
};
/* END of farm/js/sheds/goat-shed.js */