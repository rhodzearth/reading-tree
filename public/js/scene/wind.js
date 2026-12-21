// WIND: every ~5 seconds a gust bends the tree and grass and blows a few leaves away. Visual only: no data, no server and no app logic is touched.
(function () {
var EVERY = 8; // seconds between gusts
var JITTER = 2; // random +/- seconds so it feels natural (0 = exactly on time)
var FIRST = 4; // seconds before the first gust after the page opens
var STRENGTH = 1; // 0.5 = gentle breeze, 1 = normal, 2 = strong
var LEAVES = false; // small leaves blowing away with the gust
var WIND_ON_SMALL = false; // false = no FULL wind on phones or when zoomed in (this is what removes the flicker and the lag)
var WIND_PHONE_LITE = true; // true = on phones only the tree sways, gently, without the grass. Set false to turn all wind off on phones.

if (!document.body.animate) return;
if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
var NSV = "http://www.w3.org/2000/svg", byId = function (i) { return document.getElementById(i); };
var scene = byId("scene"), tree = byId("tree"), crown = byId("crown"), early = byId("early"), grass = byId("grass");
if (!scene || !tree || !crown) return;
function base(el) { el.style.transformBox = "fill-box"; el.style.transformOrigin = "50% 100%"; } // bends from the bottom

var cw = document.createElementNS(NSV, "g"); // wrapper so the crown can flex a little more than the trunk
crown.parentNode.insertBefore(cw, crown); cw.appendChild(crown);
base(cw); base(tree); if (early) base(early);

var rows = []; // each grass row gets its own wrapper so it can bend on its own
if (grass) Array.prototype.slice.call(grass.children).forEach(function (el) {
if (el.tagName.toLowerCase() !== "g") return;
var w = document.createElementNS(NSV, "g"); grass.insertBefore(w, el); w.appendChild(el); base(w); rows.push(w);
});

function sway(A) { // lean with the wind, rebound, then settle (negative angle = to the right)
var m = [0, -1, .35, -.6, .2, -.25, 0], o = [0, .2, .38, .55, .7, .85, 1];
return m.map(function (v, i) { return { offset: o[i], transform: "skewX(" + (v * A).toFixed(2) + "deg)", easing: "ease-in-out" }; });
}

function blow() { // a few leaves leave the crown and drift to the right
if (getComputedStyle(tree).display === "none") return;
var rc = crown.getBoundingClientRect(), m = scene.getScreenCTM();
if (!m || rc.width < 20) return;
var inv = m.inverse(), sw = scene.getBoundingClientRect().width || 1;
var n = 3 + Math.round(5 * Math.min(1, rc.width / (sw * .7))), cols = ["#4f9a2a", "#6fb23a", "#8cc152", "#3f8a2a"];
var layer = byId("windLeaves");
if (!layer) { layer = document.createElementNS(NSV, "g"); layer.setAttribute("id", "windLeaves"); layer.setAttribute("pointer-events", "none"); scene.appendChild(layer); }
for (var k = 0; k < n; k++) {
var pt = scene.createSVGPoint(); pt.x = rc.left + Math.random() * rc.width; pt.y = rc.top + rc.height * (.15 + Math.random() * .55);
var p = pt.matrixTransform(inv), rx = 5 + Math.random() * 3;
var e = document.createElementNS(NSV, "ellipse");
e.setAttribute("cx", p.x.toFixed(1)); e.setAttribute("cy", p.y.toFixed(1)); e.setAttribute("rx", rx.toFixed(1)); e.setAttribute("ry", (rx * .55).toFixed(1));
e.setAttribute("fill", cols[k % cols.length]);
e.style.transformBox = "fill-box"; e.style.transformOrigin = "50% 50%";
layer.appendChild(e);
var dx = 280 + Math.random() * 320, dy = 30 + Math.random() * 170, spin = (Math.random() < .5 ? -1 : 1) * (360 + Math.random() * 360);
var a = e.animate([
{ transform: "translate(0px,0px) rotate(0deg)", opacity: 0, offset: 0 },
{ opacity: 1, offset: .12 },
{ transform: "translate(" + (dx * .5) + "px," + (dy * .15 - 28) + "px) rotate(" + (spin * .5) + "deg)", opacity: 1, offset: .55 },
{ transform: "translate(" + dx + "px," + dy + "px) rotate(" + spin + "deg)", opacity: 0, offset: 1 }
], { duration: 2800 + Math.random() * 1600, delay: Math.random() * 800, easing: "ease-in", fill: "both" });
a.onfinish = (function (x) { return function () { x.remove(); }; })(e);
}
}

var live = [], scrolling = false, scT = 0, waiting = false;
function track(a) { live.push(a); a.onfinish = a.oncancel = function () { var k = live.indexOf(a); if (k >= 0) live.splice(k, 1); }; return a; }
function stopGust() { // stops a gust in progress and clears flying leaves, so scrolling gets the whole phone
live.slice().forEach(function (a) { a.cancel(); });
var L = byId("windLeaves"); if (L) while (L.firstChild) L.removeChild(L.firstChild);
}

function gust() {
var au = byId("auth");
if (document.hidden || (au && au.style.display === "flex")) return; // no gust while the tab is hidden or the login screen is up
var small = window.innerWidth <= 800;
if (small && !WIND_ON_SMALL && !WIND_PHONE_LITE) return; // phone layout: no wind unless the lite wind is on
if (scrolling) { if (!waiting) { waiting = true; setTimeout(function () { waiting = false; gust(); }, 1500); } return; } // wait until scrolling stops
var S = small ? STRENGTH * 0.7 : STRENGTH, step = small ? 2 : 1; // phones: gentler sway, every other grass row
track(tree.animate(sway(1.3 * S), { duration: 3600 }));
track(cw.animate(sway(1.9 * S), { duration: 3600, delay: 160 }));
if (early) track(early.animate(sway(5 * S), { duration: 3200 }));
rows.forEach(function (w, i) {
if (small && !WIND_ON_SMALL) return; // lite wind on phones: the grass stays still
if (i % step) return;
var t = i / Math.max(1, rows.length - 1);
track(w.animate(sway((2.2 + 5.5 * t) * S), { duration: 3300, delay: i * 50 + Math.random() * 90 }));
});
if (LEAVES) blow();
}

var rt = byId("rtext");
if (rt) { // scrolling the reading text pauses the wind
var hit = function () { scrolling = true; clearTimeout(scT); scT = setTimeout(function () { scrolling = false; }, 1200); stopGust(); };
rt.addEventListener("scroll", hit, { passive: true });
rt.addEventListener("touchmove", hit, { passive: true });
rt.addEventListener("wheel", hit, { passive: true });
}

function loop(first) {
var s = first ? FIRST : EVERY + (Math.random() * 2 - 1) * JITTER;
setTimeout(function () { gust(); loop(false); }, s * 1000);
}
loop(true);
})();
