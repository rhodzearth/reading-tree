/* ===== MAP =====
FILE: farm/js/core/05-cow-colors.js
WHAT: One shared list of cow colors. Each color is {m: body, d: shade, s: spots}.
      Used by wild cows in the jungle, shed cows, calves and the cow placed on the farm map.
      cowMix() makes the color of a calf from two parents.
DEFINES: COW_PAL, cowPalOrWhite(), cowMix(), cowCalfPal()
USES: nothing
USED BY: render/jungle-sea.js (WC_PAL), sheds/cow-shed-dialog.js (newCow)
LOAD: farm.html: right after core/04-menu-buttons.js, before render/iso-engine.js
===== */
var COW_PAL=[
 {m:"#f6f2ea",d:"#d6d0c2",s:"#2a2a2e"},   // 0 white with black spots (normal shed cow)
 {m:"#f1e8da",d:"#d2c6b0",s:"#7b4a2a"},   // 1 white with brown spots
 {m:"#8a5a34",d:"#5e3a1e",s:"#3a2412"},   // 2 brown
 {m:"#d9b98a",d:"#b08e5e",s:"#f0e6d2"}    // 3 tan with light patches
];
// the color to use for a cow item: its own saved color, or the normal white cow if it has none
function cowPalOrWhite(p){return p&&p.m&&p.d&&p.s?p:COW_PAL[0]}
// the middle color of two palettes (used for calves of two different parents)
function cowMix(a,b){
 function hx(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
 function avg(x,y){var p=hx(x),q=hx(y),o="#",i;for(i=0;i<3;i++)o+=("0"+Math.round((p[i]+q[i])/2).toString(16)).slice(-2);return o}
 return{m:avg(a.m,b.m),d:avg(a.d,b.d),s:avg(a.s,b.s)}}
 // calf color: same rule as the server (sheds-core.ts calfPal_)
function cowCalfPal(cows,calfId){
 var h=0,i,n=cows.length;if(!n)return null;
 for(i=0;i<calfId.length;i++)h=(h*31+calfId.charCodeAt(i))|0;h=Math.abs(h);
 return cowMix(cowPalOrWhite(cows[h%n].pal),cowPalOrWhite(cows[Math.floor(h/7)%n].pal))}
// a baby is wild when its color is not the normal white with black spots (same rule as calfWild_ on the server)
function calfWild(q){if(q&&q.hp!=null)return q.hp!==0;var p=q&&q.p,n=COW_PAL[0];return !!p&&!(p.m===n.m&&p.d===n.d&&p.s===n.s)}
// horse foal color number: the color of one shed horse picked by the foal's number (same rule as calfHorse_ on the server). A normal horse = 0.
function horseCalfHp(horses,calfId){var h=0,i,n=horses.length,o;if(!n)return 0;for(i=0;i<calfId.length;i++)h=(h*31+calfId.charCodeAt(i))|0;h=Math.abs(h);o=horses[h%n];return o&&o.w&&o.hp!=null?o.hp:0}
/* END of farm/js/core/05-cow-colors.js */