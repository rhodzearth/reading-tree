// NIGHT STARS: fills the whole sky above the tree with stars (visible in dark mode). Visual only.
(function () {
var COUNT = 120; // how many stars (lower it if a phone feels slow)
var TWINKLE = 0; // share of stars that twinkle (the rest just shine)
var NSV = "http://www.w3.org/2000/svg", host = document.querySelector("#sky .nightsky");
if (!host) return;
var seed = 20261020;
function r() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function mk(n, a) { var e = document.createElementNS(NSV, n); for (var k in a) e.setAttribute(k, a[k]); host.appendChild(e); return e; }
var X0 = -1000, X1 = 1900, Y0 = -1500, Y1 = 430; // sky area: wide, and far above the tree for tall phone screens
for (var i = 0; i < COUNT; i++) {
var x = X0 + r() * (X1 - X0), y = Y0 + Math.pow(r(), 0.85) * (Y1 - Y0);
if (Math.abs(x - 860) < 75 && Math.abs(y - 90) < 75) continue; // keep the moon clear
var far = y < 0, rad = far ? 2.4 + r() * 2.6 : 1.4 + r() * 1.6; // high stars are drawn bigger so they still show on a small phone screen
var s = mk("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: rad.toFixed(1) });
if (r() < TWINKLE) { s.setAttribute("class", "st"); s.style.animationDelay = (r() * 3).toFixed(1) + "s"; s.style.animationDuration = (2.4 + r() * 2.4).toFixed(1) + "s"; }
else { s.setAttribute("fill", "#fffbe0"); s.setAttribute("opacity", (0.45 + r() * 0.5).toFixed(2)); }
}
for (i = 0; i < 6; i++) { // a few bigger four-point sparkles
var sx = X0 + r() * (X1 - X0), sy = Y0 + r() * (Y1 - 60 - Y0), z = (sy < 0 ? 1.6 : 1) * (0.9 + r() * 0.8);
if (Math.abs(sx - 860) < 90 && Math.abs(sy - 90) < 90) continue;
var p = mk("path", { "class": "st", d: "M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5Z", transform: "translate(" + sx.toFixed(1) + " " + sy.toFixed(1) + ") scale(" + z.toFixed(2) + ")" });
p.style.animationDelay = (r() * 3).toFixed(1) + "s";
}
})();
