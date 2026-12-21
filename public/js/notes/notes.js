// ############################################################################
// JsNotes.html - NOTES AND TEXT HIGHLIGHTS: select words to highlight them, tap a verse for a private note
// Select text -> a color bar appears (floating on desktop, docked at the bottom on phones). Locked colors are bought through the shop (JsShop.html).
// ############################################################################
var HL = [
{ id: "yellow", name: "Sunshine", day: "#fff176", night: "#66580a" }, { id: "mint", name: "Mint", day: "#b9f6ca", night: "#14573a" },
{ id: "sky", name: "Sky", day: "#b3e5fc", night: "#174d73" }, { id: "rose", name: "Rose", day: "#f8bbd0", night: "#6e2145" },
{ id: "peach", name: "Peach", day: "#ffcc80", night: "#704000" }, { id: "lavender", name: "Lavender", day: "#d1c4e9", night: "#48347a" },
{ id: "coral", name: "Coral", day: "#ffab91", night: "#7a2e1b" }, { id: "lime", name: "Lime", day: "#e6ee9c", night: "#4c590a" },
{ id: "aqua", name: "Aqua", day: "#b2ebf2", night: "#0c555c" }, { id: "sand", name: "Sand", day: "#e6d5b8", night: "#55442b" },
{ id: "slate", name: "Slate", day: "#cfd8dc", night: "#3b4a55" }, { id: "ruby", name: "Ruby", day: "#ef9a9a", night: "#702424" }
];
var RANGE_MAX = 40; // most highlighted pieces in one verse (same number as Notes.gs)
var NOTES = {}, vpCtx = null; // NOTES[chapter][verse] = { c: old whole-verse color, n: note, r: [{ s, e, c }] }
var SEL = null, selTimer = null, barDown = false, dragging = false, skipClick = false;

function hlOf(id) { for (var k = 0; k < HL.length; k++) if (HL[k].id === id) return HL[k]; return null; }

function tagVerses() { // marks each verse paragraph with its verse number and remembers its plain text
$("rtext").querySelectorAll("p:not(.note)").forEach(function (p) {
var m = /^(\d+)\s/.exec(p.textContent);
if (m) { p.setAttribute("data-v", m[1]); p._txt = p.textContent; }
});
}
function lenOf(p) { return p._txt != null ? p._txt.length : p.textContent.length; }
function entryOf(ch, v) { return (NOTES[ch] && NOTES[ch][v]) || { c: "", n: "", r: [] }; }

// ---------- highlight pieces ----------
function rangesOf(e, len) { // the pieces of a verse; an old whole-verse color counts as one piece covering everything
var r = e && e.r ? e.r.slice() : [];
if (e && e.c && !r.length) r = [{ s: 0, e: len, c: e.c }];
return r;
}
function cutRange(list, s, e) { // removes [s, e) from every piece (splitting where needed)
var out = [];
list.forEach(function (x) {
if (x.e <= s || x.s >= e) { out.push(x); return; }
if (x.s < s) out.push({ s: x.s, e: s, c: x.c });
if (x.e > e) out.push({ s: e, e: x.e, c: x.c });
});
return out;
}
function tidy(list) { // sorted, and touching pieces of the same color joined
list.sort(function (a, b) { return a.s - b.s; });
var out = [];
list.forEach(function (x) {
var l = out[out.length - 1];
if (l && l.c === x.c && x.s <= l.e) l.e = Math.max(l.e, x.e); else out.push({ s: x.s, e: x.e, c: x.c });
});
return out;
}

function paintVerse(p, e) { // rebuilds one verse: plain text + colored <mark> pieces + the note mark
var txt = p._txt != null ? p._txt : p.textContent, r = tidy(rangesOf(e, txt.length)), pos = 0;
p.removeAttribute("data-hl");
p.textContent = "";
r.forEach(function (x) {
var s = Math.max(pos, Math.min(txt.length, x.s)), en = Math.min(txt.length, x.e);
if (en <= s) return;
if (s > pos) p.appendChild(document.createTextNode(txt.slice(pos, s)));
var m = document.createElement("mark"); m.className = "hl"; m.setAttribute("data-hl", x.c); m.textContent = txt.slice(s, en); p.appendChild(m);
pos = en;
});
if (pos < txt.length) p.appendChild(document.createTextNode(txt.slice(pos)));
if (e && e.n) { var s2 = document.createElement("span"); s2.className = "notemark"; s2.textContent = "\uD83D\uDCDD"; p.appendChild(s2); }
}
function applyNotes(ch) {
var m = NOTES[ch] || {};
$("rtext").querySelectorAll("p[data-v]").forEach(function (p) { paintVerse(p, m[p.getAttribute("data-v")]); });
}
function loadNotes(ch) { // this reader's highlights and notes for the chapter on screen
if (NOTES[ch]) { applyNotes(ch); return; }
var L = LANG;
call("authNotes", [TOKEN, ch, L], function (list) {
if (L !== LANG) return; // the language was changed while loading
var m = {}; (list || []).forEach(function (x) { m[x.v] = { c: x.c, n: x.n, r: x.r || [] }; });
NOTES[ch] = m; if (viewIdx === ch) applyNotes(ch);
}, function (msg) { if (/log in/i.test(msg)) logout(); });
}

// ---------- saving ----------
function putEntry(ch, v, p, c, n, r) { // updates the screen at once, then saves in the background
NOTES[ch] = NOTES[ch] || {};
if (!c && !n && !r.length) delete NOTES[ch][v]; else NOTES[ch][v] = { c: c, n: n, r: r };
if (viewIdx === ch && p) paintVerse(p, NOTES[ch][v]);
toast("\uD83D\uDCBE Saving...");
call("authSaveNote", [TOKEN, ch, v, c, n, JSON.stringify(r), LANG], function () {
toast("\u2713 Saved");
}, function (m) {
toast("Error saving: " + m);
if (/log in/i.test(m)) { logout(); return; }
delete NOTES[ch]; if (viewIdx === ch) loadNotes(ch); // put the screen back to what the server really has
});
}

// ---------- reading the selection ----------
function verseOf(node) { var el = node && (node.nodeType === 1 ? node : node.parentNode); return el && el.closest ? el.closest("p[data-v]") : null; }
function offsetIn(p, node, off) { var r = document.createRange(); r.selectNodeContents(p); r.setEnd(node, off); return r.toString().length; }

function readSel() { // the selected words as pieces of verses, or null
var sel = window.getSelection ? window.getSelection() : null;
if (!TOKEN || !sel || !sel.rangeCount || sel.isCollapsed || String(sel).trim() === "") return null;
var rg = sel.getRangeAt(0), box = $("rtext");
if (!box.contains(rg.commonAncestorContainer)) return null;
var pa = verseOf(rg.startContainer), pb = verseOf(rg.endContainer), segs = [];
box.querySelectorAll("p[data-v]").forEach(function (p) {
if (!rg.intersectsNode(p)) return;
var txt = p._txt != null ? p._txt : p.textContent, len = txt.length;
var s = p === pa ? offsetIn(p, rg.startContainer, rg.startOffset) : 0, e = p === pb ? offsetIn(p, rg.endContainer, rg.endOffset) : len;
e = Math.min(e, len);
while (s < e && /\s/.test(txt.charAt(s))) s++; // do not highlight spaces at the edges
while (e > s && /\s/.test(txt.charAt(e - 1))) e--;
if (e > s) segs.push({ p: p, v: Number(p.getAttribute("data-v")), s: s, e: e });
});
return segs.length ? { ch: viewIdx, segs: segs, rect: rg.getBoundingClientRect() } : null;
}

// ---------- the color bar ----------
function paintSwatches() { // which colors are locked
$("hlColors").querySelectorAll(".sw").forEach(function (b) {
var id = b.getAttribute("data-c");
b.classList.toggle("lock", colors.indexOf(id) < 0);
b.title = hlOf(id).name + (id === "yellow" ? " (free)" : colors.indexOf(id) >= 0 ? " (owned)" : " (" + shopPriceOf(id) + " fruits)");
});
}
function hideBar() { $("hlBar").classList.remove("open"); $("hlBuy").style.display = "none"; SEL = null; }
function clearSel() { var s = window.getSelection && window.getSelection(); if (s && s.removeAllRanges) s.removeAllRanges(); hideBar(); }

function showBar() {
if (dragging) return;
var info = readSel();
if (!info) { if (!barDown && $("hlBuy").style.display !== "block") hideBar(); return; }
SEL = info;
var bar = $("hlBar");
paintSwatches();
var any = info.segs.some(function (g) { return rangesOf(entryOf(info.ch, g.v), lenOf(g.p)).some(function (x) { return x.s < g.e && x.e > g.s; }); });
$("hlErase").style.display = any ? "" : "none";
bar.classList.add("open");
if (window.innerWidth > 800) { // desktop: float above the selection
bar.classList.remove("dock");
var w = bar.offsetWidth, h = bar.offsetHeight, rc = info.rect;
var left = Math.max(8, Math.min(window.innerWidth - w - 8, rc.left + rc.width / 2 - w / 2)), top = rc.top - h - 10;
if (top < 8) top = rc.bottom + 10;
bar.style.left = left + "px"; bar.style.top = top + "px"; bar.style.bottom = "auto";
} else { // phone: dock at the bottom of the screen
bar.classList.add("dock"); bar.style.left = ""; bar.style.top = ""; bar.style.bottom = "";
}
}
function queueSel() { clearTimeout(selTimer); selTimer = setTimeout(showBar, 250); }

function applyColor(id, info) { // highlight the selected words with this color
info = info || SEL; if (!info) return;
if (colors.indexOf(id) < 0) { // locked color: ask to buy it, then apply
shopAsk($("hlBuy"), hlOf(id).name, id, function () { paintSwatches(); applyColor(id, info); });
return;
}
if (info.segs.length > 8) { toast("Please select up to 8 verses at once."); return; }
info.segs.forEach(function (g) {
var e = entryOf(info.ch, g.v), r = cutRange(rangesOf(e, lenOf(g.p)), g.s, g.e);
r.push({ s: g.s, e: g.e, c: id });
putEntry(info.ch, g.v, g.p, "", e.n || "", tidy(r).slice(0, RANGE_MAX));
});
var gv = info.segs.map(function (g) { return g.v; }), gch = info.ch; // remembered before the selection is cleared
clearSel();
if (typeof grpAsk === "function") grpAsk(gch, gv); // offers to put the highlight in a group
}
function eraseSel() { // remove the highlight from the selected words only
var info = SEL; if (!info) return;
if (info.segs.length > 8) { toast("Please select up to 8 verses at once."); return; }
info.segs.forEach(function (g) {
var e = entryOf(info.ch, g.v), before = rangesOf(e, lenOf(g.p)), after = cutRange(before, g.s, g.e);
if (JSON.stringify(before) === JSON.stringify(after)) return; // nothing was highlighted here
putEntry(info.ch, g.v, g.p, "", e.n || "", tidy(after));
});
clearSel();
}

// ---------- the note panel (tap a verse) ----------
function closeVerse() { vpCtx = null; $("vp").classList.remove("open"); }
function openVerse(p) {
var ch = viewIdx, v = Number(p.getAttribute("data-v")), e = entryOf(ch, v);
vpCtx = { ch: ch, v: v, p: p };
$("vpHead").textContent = ITEMS[ch].t + ":" + v;
$("vpNote").value = e.n || "";
$("vpMsg").textContent = "";
$("vp").classList.add("open");
}

function initNotes() {
var css = "";
HL.forEach(function (c) { // one rule per color: a day shade and a night shade, plus one swatch button in the color bar
css += '[data-hl="' + c.id + '"], .sw[data-c="' + c.id + '"] { --c: ' + c.day + '; } body.night [data-hl="' + c.id + '"], body.night .sw[data-c="' + c.id + '"] { --c: ' + c.night + '; }\n';
var b = document.createElement("button"); b.type = "button"; b.className = "sw"; b.setAttribute("data-c", c.id); b.title = c.name + (c.id === "yellow" ? " (free)" : " (" + 50 + " fruits)");
b.onclick = function () { applyColor(c.id); };
$("hlColors").appendChild(b);
});
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

$("hlErase").onclick = eraseSel;
$("hlNote").onclick = function () { var info = SEL; if (!info) return; var p = info.segs[0].p; clearSel(); openVerse(p); };
$("hlBar").addEventListener("mousedown", function (e) { e.preventDefault(); }); // keeps the selection while pressing a button on desktop

$("vpSave").onclick = function () {
if (!vpCtx) return; var x = vpCtx, e = entryOf(x.ch, x.v), note = $("vpNote").value;
closeVerse(); putEntry(x.ch, x.v, x.p, "", note, rangesOf(e, lenOf(x.p)));
};
$("vpClear").onclick = function () { // removes ALL highlights of this verse (the note stays)
if (!vpCtx) return; var x = vpCtx, note = $("vpNote").value;
closeVerse(); putEntry(x.ch, x.v, x.p, "", note, []);
};
$("vpClose").onclick = closeVerse;

document.addEventListener("selectionchange", queueSel);
document.addEventListener("pointerdown", function (e) {
if ($("hlBar").contains(e.target)) { barDown = true; return; }
barDown = false; skipClick = $("hlBar").classList.contains("open"); // a tap that only dismisses the bar should not open the note panel
if (vpCtx && !$("vp").contains(e.target)) { closeVerse(); skipClick = true; } // tap outside the note panel closes it (and does not open another one)
if (e.pointerType === "mouse" && $("rtext").contains(e.target)) dragging = true;
hideBar();
});
document.addEventListener("pointerup", function () {
dragging = false; queueSel();
setTimeout(function () { barDown = false; skipClick = false; }, 400);
});
document.addEventListener("pointercancel", function () { dragging = false; queueSel(); });
$("rtext").addEventListener("scroll", function () { if (SEL) queueSel(); }, { passive: true });

$("rtext").addEventListener("click", function (e) { // tapping a verse (not while selecting text) opens the note panel
if (skipClick) { skipClick = false; return; }
var p = e.target && e.target.closest ? e.target.closest("p[data-v]") : null;
if (!p || !TOKEN) return;
if (window.getSelection && String(window.getSelection()) !== "") return;
openVerse(p);
});
}
