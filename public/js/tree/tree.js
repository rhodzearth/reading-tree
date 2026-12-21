// ============================================================
// TREE: TRUNK BARK LINES
// The thin dark lines on the trunk.
// ============================================================

var bl = $("bark-lines");
for (var i = 0; i < 16; i++) {
var u = i / 15, xb = 342 + 116 * u + (rnd() - .5) * 6, xt = 381 + 38 * u + (rnd() - .5) * 3;
el(bl, "path", { d: "M" + xb + ",528 Q" + ((xb + xt) / 2 + (rnd() - .5) * 14) + ",460 " + xt + ",400" });
}

// ============================================================
// TREE: CANOPY SHAPE + COLORS
// Size of the leaf crown, the green color palette, and where leaves are allowed to grow.
// ============================================================

var CX = 400, CY = 235, RX = 345, RY = 190;
function lim(x) { return CY + 150 + 28 * Math.sin(x * .05) + 18 * Math.sin(x * .13); }
var pal = [[26, 62, 20], [44, 98, 28], [76, 138, 40], [120, 177, 64], [176, 214, 104]];
function shade(t, p) {
p = p || pal;
t = Math.max(0, Math.min(.999, t)) * (p.length - 1);
var i = Math.floor(t), f = t - i, a = p[i], b = p[i + 1];
return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * f) + "," + Math.round(a[1] + (b[1] - a[1]) * f) + "," + Math.round(a[2] + (b[2] - a[2]) * f) + ")";
}
function dome() {
for (;;) {
var a = rnd() * 6.283, r = Math.sqrt(rnd());
var x = CX + Math.cos(a) * RX * r, y = CY + Math.sin(a) * RY * r;
if (y < lim(x)) return [x, y];
}
}

// ============================================================
// TREE: BRANCHES
// Builds all branches. Each branch remembers its level so it can grow in later.
// ============================================================

var br = $("branches"), tips = [], BR = [], D = [], T = [], H = [], F = [];
function branch(x, y, ang, len, depth, w) {
var x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
var be = seg(br, x, y, x2, y2, w, "#5c3f26"); be.setAttribute("pathLength", 1); BR.push([be, 4 - depth]);
if (depth === 0) { tips.push([x2, y2]); return; }
var n = depth === 1 && rnd() < .5 ? 3 : 2;
for (var i = 0; i < n; i++) {
var a = ang + (rnd() - .5) * 1.0 + (i - (n - 1) / 2) * .4;
a += (-Math.PI / 2 - a) * .06;
branch(x2, y2, a, len * (.7 + rnd() * .1), depth - 1, Math.max(w * .64, 1));
}
}
[-2.75, -2.3, -1.95, -1.55, -1.2, -0.8, -0.4].forEach(function (a) {
branch(400 + (rnd() - .5) * 14, 410, a, 105 + rnd() * 25, 4, 13);
});

// ============================================================
// TREE: LEAVES
// Builds the leaves (8000 crown leaves + tip leaves). Change the 8000 for a fuller or lighter crown.
// ============================================================

var leaves = $("leaves");
function leaf(x, y, size, t) {
var e = el(leaves, "ellipse", { cx: x, cy: y, rx: size, ry: size * .6, fill: shade(t), transform: "rotate(" + ((rnd() * 180) | 0) + " " + x + " " + y + ")" });
e.lt = t;
return e;
}
function lit(x, y) {
return .42 - ((y - CY) / RY) * .3 - ((x - CX) / RX) * .12 + (rnd() - .5) * .5;
}
for (var j = 0; j < 5000; j++) {
var q = dome();
D.push(leaf(q[0], q[1], 6 + rnd() * 6, lit(q[0], q[1])));
}
tips.forEach(function (t) {
for (var k = 0; k < 26; k++) {
var x = t[0] + (rnd() - .5) * 70, y = t[1] + (rnd() - .5) * 56;
T.push(leaf(x, y, 5 + rnd() * 5, lit(x, y)));
}
});
// (bright highlight leaves on the top-left of the crown)
for (var h = 0; h < 260; h++) {
var s = dome();
if (s[1] < CY && s[0] < CX + 80) H.push(leaf(s[0], s[1], 4 + rnd() * 3, .78 + rnd() * .2));
}

// ============================================================
// TREE: WHITE FRUITS = THE TREE TURNS WHITE
// Unharvested fruits gradually cover the leaves: leaf after leaf turns white (scattered, not in a line), until the whole crown is white.
// Harvesting brings the green back. Change FULL_WHITE_AT to make the tree whiten faster or slower.
// ============================================================
var fruits = 0; // fruits on the tree right now (every one is counted, there is no limit)
var FULL_WHITE_AT = 3000; // unharvested fruits needed to cover every leaf
var LEAFW = [], ORIGW = [], ORIGRX = [], ORIGRY = [], whiteN = 0, WHITES = ["#ffffff", "#fbfaf2", "#f6f7ee", "#fffef8"];
(function () {
var all = D.concat(T, H), idx = [], i, n, tmp;
for (i = 0; i < all.length; i++) idx.push(i);
for (i = idx.length - 1; i > 0; i--) { n = Math.floor(rnd() * (i + 1)); tmp = idx[i]; idx[i] = idx[n]; idx[n] = tmp; } // shuffle so the white spreads over the whole crown
idx.forEach(function (k) { 
LEAFW.push(all[k]); 
ORIGW.push(all[k].getAttribute("fill")); 
ORIGRX.push(all[k].getAttribute("rx"));
ORIGRY.push(all[k].getAttribute("ry"));
});
})();
function updateFruits() { // turns the right number of leaves white and makes them bigger & rounder
var target = Math.floor(clamp(fruits / FULL_WHITE_AT) * LEAFW.length), i;
if (target === whiteN) return;
if (target > whiteN) {
for (i = whiteN; i < target; i++) { 
LEAFW[i].setAttribute("fill", WHITES[i % 4]); 
LEAFW[i].setAttribute("stroke", "#bcd0a0"); 
LEAFW[i].setAttribute("stroke-width", "1");
LEAFW[i].setAttribute("rx", "12"); // Larger size for fruit
LEAFW[i].setAttribute("ry", "12"); // Equal width/height makes it a distinct round circle
}
} else {
for (i = target; i < whiteN; i++) { 
LEAFW[i].setAttribute("fill", ORIGW[i]); 
LEAFW[i].removeAttribute("stroke"); 
LEAFW[i].removeAttribute("stroke-width");
LEAFW[i].setAttribute("rx", ORIGRX[i]); // Restore original leaf width
LEAFW[i].setAttribute("ry", ORIGRY[i]); // Restore original leaf height
}
}
whiteN = target;
}

// ============================================================
// GROWTH STAGES (1 = seed ... 239 = full tree)
// render(stage) shows how big the tree is. drawEarly() draws the seed and sprout (stages 1-40).
// ============================================================

function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function setN(a, n) { for (var i = 0; i < a.length; i++) a[i].style.display = i < n ? "" : "none"; }

function drawEarly(st) {
var g = $("early"), gr = Math.min(st, 12);
el(g, "ellipse", { cx: 400, cy: 533, rx: 6 + gr * .9, ry: 2 + gr * .3, fill: "#6b4a2b" });
if (st <= 12) {
var sy = 526 + Math.min(st, 7) * .7;
el(g, "ellipse", { cx: 400, cy: sy, rx: 5 + st * .12, ry: 3.5 + st * .1, fill: "#7a4a22", stroke: "#4a2c14", "stroke-width": .8 });
el(g, "ellipse", { cx: 398.5, cy: sy - 1, rx: 1.6, ry: 1, fill: "#b98a55" });
if (st >= 9) el(g, "path", { d: "M396," + sy + " Q400," + (sy - 4) + " 404," + sy, fill: "none", stroke: "#d9c28a", "stroke-width": 1 });
if (st >= 4) el(g, "ellipse", { cx: 400, cy: 533, rx: 6 + gr * .9, ry: 2.6 + gr * .3, fill: "#6b4a2b" });
return;
}
var h = (st - 12) * 1.5, bend = (1 - Math.min(1, (st - 12) / 14)) * 12, tx = 400 + bend, ty = 533 - h;
el(g, "path", { d: "M400,533 Q" + (400 + bend * 1.2) + "," + (533 - h * .7) + " " + tx + "," + ty, fill: "none", stroke: "#8cc152", "stroke-width": 3, "stroke-linecap": "round" });
if (st >= 22) {
var cs = Math.min(8, (st - 21) * .5);
el(g, "ellipse", { cx: tx - cs, cy: ty, rx: cs, ry: cs * .5, fill: "#6fb23a", transform: "rotate(-25 " + tx + " " + ty + ")" });
el(g, "ellipse", { cx: tx + cs, cy: ty, rx: cs, ry: cs * .5, fill: "#6fb23a", transform: "rotate(25 " + tx + " " + ty + ")" });
}
if (st >= 32) {
var ls = Math.min(7, (st - 31) * .8);
el(g, "ellipse", { cx: tx - ls * .8, cy: ty - ls * .9, rx: ls, ry: ls * .5, fill: "#4f9a2a", transform: "rotate(-55 " + tx + " " + ty + ")" });
el(g, "ellipse", { cx: tx + ls * .8, cy: ty - ls * .9, rx: ls, ry: ls * .5, fill: "#4f9a2a", transform: "rotate(55 " + tx + " " + ty + ")" });
}
}

function render(st) {
$("early").innerHTML = "";
if (st <= 40) { $("tree").style.display = "none"; drawEarly(st); return; }
$("tree").style.display = "";
var u = (st - 41) / (CHAPTERS - 41), S = .09 + .91 * Math.pow(u, .85), wf = .35 + .65 * Math.pow(u, .7);
$("crown").setAttribute("transform", "translate(400 532) scale(" + S + ") translate(-400 -532)");
$("trunk").setAttribute("transform", "translate(400 532) scale(" + (S * wf) + " " + S + ") translate(-400 -532)");
BR.forEach(function (b) {
var p = clamp((u - .15 * b[1]) / .4);
b[0].style.strokeDasharray = p + " 2";
b[0].style.display = p > 0 ? "" : "none";
});
var f = clamp((u - .05) / .95);
setN(D, Math.floor(f * D.length));
setN(T, Math.floor(clamp((u - .65) / .35) * T.length));
setN(H, Math.floor(clamp((f - .5) / .5) * H.length));
if (u < .2) {
var ty = 532 - 130 * S, ls = 6 + u * 25;
el($("early"), "ellipse", { cx: 400 - ls * .8, cy: ty, rx: ls, ry: ls * .5, fill: "#4f9a2a", transform: "rotate(-35 400 " + ty + ")" });
el($("early"), "ellipse", { cx: 400 + ls * .8, cy: ty, rx: ls, ry: ls * .5, fill: "#4f9a2a", transform: "rotate(35 400 " + ty + ")" });
}
}

// ============================================================
// CELEBRATION (finishing Moroni 10 = stage 239)
// celebrate() drops falling leaves and shows the message. Called from rcFinish() when the tree becomes fully grown.
// ============================================================
function celebrate(title, msg) {
$("partyTitle").textContent = title || "\uD83C\uDF89 You finished all 239 chapters!";
$("partyMsg").textContent = msg || "Your tree is fully grown. Re-read each chapter to grow a white fruit on it.";
var rain = $("leafrain"), icons = ["\uD83C\uDF43", "\uD83C\uDF42", "\uD83C\uDF3F"]; // leaf emojis
for (var i = 0; i < 40; i++) {
var l = document.createElement("span");
l.className = "falling-leaf";
l.textContent = icons[i % icons.length];
l.style.left = (Math.random() * 100) + "%";
l.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
l.style.animationDuration = (4 + Math.random() * 4) + "s";
l.style.animationDelay = (Math.random() * 2.5) + "s";
rain.appendChild(l);
}
setTimeout(function () { rain.innerHTML = ""; }, 10000); // clean up after the rain
$("party").classList.add("show");
}
$("partyClose").onclick = function () { $("party").classList.remove("show"); };
