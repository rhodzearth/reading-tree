// ############################################################################
// Jstree.html - THE TREE: drawing, growth stages, the white-tree effect and the celebration
// Basic helpers ($, el, rnd), then the tree (bark, canopy, branches, leaves), how big it is at each stage (render), unharvested fruits turning leaves white,
// and the falling-leaves celebration. Loads FIRST because every other file uses the helpers defined here.
// ############################################################################

// ============================================================
// BASIC HELPERS
// Random numbers (so the tree looks the same every time), shortcuts to draw SVG shapes.
// ============================================================
var NS = "http://www.w3.org/2000/svg";
var seed = 11;
function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function el(p, n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function $(id) { return document.getElementById(id); }

// ============================================================
// BRANCH SEGMENT HELPER
// Draws one slightly curved line (used by branches).
// ============================================================

function seg(g, x, y, x2, y2, w, col) {
var mx = (x + x2) / 2, my = (y + y2) / 2, dx = x2 - x, dy = y2 - y, bend = (rnd() - .5) * .35;
return el(g, "path", { d: "M" + x + "," + y + " Q" + (mx - dy * bend) + "," + (my + dx * bend) + " " + x2 + "," + y2, stroke: col, "stroke-width": w });
}
