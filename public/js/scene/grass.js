// GRASS: grows realistic clumps of blades behind the tree. Visual only.
(function () {
var SWAY = true; // set to false if the grass moving makes a phone feel slow
var X0 = -400, X1 = 1200, ROWS = 13, VAR = 4;
var EXTRA = 15; // extra rows reaching the bottom of tall phone screens (reading panel hidden)
var NSV = "http://www.w3.org/2000/svg", g = document.getElementById("grass");
if (!g) return;
var seed = 20261019;
function r() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function f(n) { return Math.round(n * 10) / 10; }
function mk(n, a, p) { var e = document.createElementNS(NSV, n); for (var k in a) e.setAttribute(k, a[k]); (p || g).appendChild(e); return e; }

var defs = mk("defs", {});
var gg = mk("linearGradient", { id: "grassGround", gradientUnits: "userSpaceOnUse", x1: 0, y1: 458, x2: 0, y2: 1700 }, defs);
[[0, "#3d7a2c"], [.12, "#2f6a27"], [.6, "#1d4a1e"], [1, "#173c19"]].forEach(function (c) { mk("stop", { offset: c[0], "stop-color": c[1] }, gg); });
mk("rect", { x: -3000, y: 458, width: 7000, height: 3000, fill: "url(#grassGround)" });

function blade(p, bx, by, h, w, l, fill) {
var tx = bx + l, ty = by - h;
mk("path", { d: "M" + f(bx - w / 2) + "," + f(by + 1) + " Q" + f(bx - w * .3 + l * .1) + "," + f(by - h * .6) + " " + f(tx) + "," + f(ty) + " Q" + f(bx + w * .3 + l * .1) + "," + f(by - h * .55) + " " + f(bx + w / 2) + "," + f(by + 1) + "Z", fill: fill }, p);
}

var v;
for (var i = 0; i < ROWS; i++) { // colors: dark at the root, sunlit at the tip, a few shades per row
var tc = i / (ROWS - 1);
for (v = 0; v < VAR; v++) {
var hue = 92 + (v - 1.5) * 6 - tc * 8, sat = 42 + tc * 22 + v * 3, lb = 15 + tc * 12, lt = 30 + tc * 24 + v * 3;
var lg = mk("linearGradient", { id: "gb" + i + "_" + v, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
mk("stop", { offset: 0, "stop-color": "hsl(" + hue + "," + sat + "%," + lb + "%)" }, lg);
mk("stop", { offset: .55, "stop-color": "hsl(" + (hue - 3) + "," + (sat + 6) + "%," + ((lb + lt) / 2) + "%)" }, lg);
mk("stop", { offset: 1, "stop-color": "hsl(" + (hue - 8) + "," + (sat + 10) + "%," + lt + "%)" }, lg);
}
}

for (i = 0; i < ROWS + EXTRA; i++) {
var t = i / (ROWS - 1), gi = Math.min(i, ROWS - 1), y = 460 + 380 * Math.pow(t, 1.45);
var xa = t > 1 ? -280 : X0, xb = t > 1 ? 1080 : X1; // the extra rows are only needed on narrow screens, so they stay narrow
var row = mk("g", {});
if (SWAY) {
row.setAttribute("class", "sway");
row.style.setProperty("--a", (0.5 + 1.3 * Math.min(t, 1.4)).toFixed(2) + "deg");
row.style.animationDuration = (5 + r() * 3).toFixed(1) + "s";
row.style.animationDelay = "-" + (r() * 6).toFixed(1) + "s";
}
var gap = 34 + t * 26, scale = 10 + 52 * t, x = xa + r() * gap;
while (x < xb) {
var n = 3 + Math.floor(r() * 3), lean0 = (r() - .5) * 22 * (.5 + t), k;
for (k = 0; k < n; k++) {
var h = scale * (.65 + r() * .75), w = (2.4 + t * 3.2) * (.8 + r() * .5);
var bx = x + (k - n / 2) * (w * .9 + r() * 2), l = lean0 + (k - (n - 1) / 2) * (h * .16) + (r() - .5) * 6;
blade(row, bx, y, h, w, l, "url(#gb" + gi + "_" + Math.floor(r() * VAR) + ")");
}
x += gap * (.7 + r() * .6);
}
}
mk("rect", { id: "grassShade", x: -3000, y: 430, width: 7000, height: 3300, fill: "#06122a" }); // night darkening
})();
