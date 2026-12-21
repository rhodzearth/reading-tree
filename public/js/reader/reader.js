// ============================================================
// READER (LEFT SIDE)
// Loads the chapter text from your Google Sheet and shows it. show() refreshes tree + label + reader.
// ============================================================

var cache = {}, reqId = 0;
function addP(box, cls, text) {
var p = document.createElement("p"); if (cls) p.className = cls;
text.split("\n").forEach(function (line, k) { if (k) p.appendChild(document.createElement("br")); p.appendChild(document.createTextNode(line)); });
box.appendChild(p);
}
function getChap(i, cb) {
if (cache[i]) return cb(cache[i]);
var L = LANG;
call("authChapter", [TOKEN, i, L], function (d) { if (L === LANG) cache[i] = d; cb(d); }, function (m) { cb(null, { message: m }); if (/log in/i.test(m)) logout(); });
}
var loadedIdx = -1; // chapter currently on screen (the text is not reloaded when only the fruits change)
var DEMO_TEXT = [
"1 This is sample text for the preview. In your real page, each chapter of the book appears here, one verse per paragraph, loaded from your Google Sheet.",
"2 Read at a steady pace and scroll slowly, so that every paragraph stays on the screen long enough to be read. The reading check watches for exactly that.",
"3 If you scroll quickly to the bottom, or leave the page open without reading, the check does not move forward, and your tree does not grow.",
"4 Only your current reading chapter can grow the tree. You may browse other chapters, but they will show that you are only viewing them.",
"5 When the whole chapter has really been read, the Finished button turns on. Press it, and your tree grows one step.",
"6 Once the tree is fully grown, every chapter you read properly gives one fruit, which you can harvest into your basket whenever you like."
];
function loadReader() {
var i = viewIdx, box = $("rtext");
rcTitle();
if (loadedIdx === i) return;
loadedIdx = i;
if (!hasGas()) { // preview: harmless sample text so the reading check can be tried
box.innerHTML = ""; addP(box, "note", "Preview mode: this is sample text. In your deployed page the chapter comes from your Google Sheet.");
DEMO_TEXT.forEach(function (x) { addP(box, "", x); });
box.scrollTop = 0; tagVerses(); loadNotes(i); rcBegin(i); return;
}
var my = ++reqId; box.textContent = "Loading...";
getChap(i, function (d, err) {
if (my !== reqId) return;
box.innerHTML = "";
if (!d) { loadedIdx = -1; addP(box, "note", "Could not load this chapter. Have you imported the book into the sheet? " + (err && err.message ? err.message : "")); return; }
d.forEach(function (r) {
if (r.y === "link") { // text not shared here: show a link to the Church website instead
var lp = document.createElement("p"), la = document.createElement("a");
la.href = ITEMS[i].u.replace("lang=eng", "lang=" + LANG); la.target = "_blank"; la.rel = "noopener"; la.textContent = "Read this chapter on the Church website \u2197";
lp.appendChild(la); box.appendChild(lp);
} else if (r.y === "front") r.t.split("\n\n").forEach(function (x) { addP(box, "", x); });
else addP(box, r.y, r.t);
});
box.scrollTop = 0;
tagVerses(); loadNotes(i); // mark the verses and show this reader's highlights and notes
rcBegin(i); // start the reading check for this chapter
if (i + 1 < CHAPTERS && !cache[i + 1]) getChap(i + 1, function () {});
if (i > 0 && !cache[i - 1]) getChap(i - 1, function () {});
});
}

var lastTreeKey = "", treeTimer = 0;
function show() {
var key = progress + "|" + fruits;
if (key !== lastTreeKey) { // the heavy tree is redrawn a moment later, so swiping and the text never wait for it
lastTreeKey = key; clearTimeout(treeTimer);
treeTimer = setTimeout(function () { render(Math.max(1, progress)); updateFruits(); }, 80);
}
$("lbl").textContent = progress === CHAPTERS ? "" : progress ? "Stage " + progress + " / " + CHAPTERS + " \u00b7 " + ITEMS[progress - 1].t + " \u2713" : "Stage 0 / " + CHAPTERS + " \u00b7 Not started";
loadReader();
syncJump();
updateBar();
updateBasket();
}
var streak = 0; // consecutive days with a counted read (sent by the server; 0 = hidden)
function applyState(st) { // the server's answer is the truth about this reader's growth, fruits and basket
var nl = st.lang === "tgl" ? "tgl" : "eng";
if (nl !== LANG) { LANG = nl; cache = {}; NOTES = {}; loadedIdx = -1; } // language changed: forget the other language's text and highlights
if (typeof paintLang === "function") paintLang();
progress = st.progress; fruits = st.fruits; tokens = st.tokens || 0; curIdx = st.cur || 0; curWait = st.curWait || 0; giftLeft = st.giftLeft != null ? st.giftLeft : 100; colors = st.colors || ["yellow"]; owned = st.owned || []; hlPrice = st.hlPrice || 50; shopPrices = st.shopPrices || {};
if (st.id) myId = st.id;
if (st.streak != null) streak = st.streak;
}

// ============================================================
// JUMP TO CHAPTER MENU
// Dropdown in the reader header. Choosing a chapter only lets you LOOK at it; growth is decided by the reading check (section 11).
// ============================================================
function buildJump() { // fills the dropdown: one group per book
var sel = $("jump"), grp = null, last = "";
ITEMS.forEach(function (it, i) {
if (it.b !== last) { grp = document.createElement("optgroup"); grp.label = it.b; sel.appendChild(grp); last = it.b; }
var o = document.createElement("option"); o.value = i; o.textContent = it.t; grp.appendChild(o);
});
sel.onchange = function () { jumpTo(parseInt(sel.value, 10)); sel.blur(); focusReader(); }; // jump = just look at that chapter
}
function syncJump() { $("jump").value = viewIdx; } // keeps menu in step with Prev/Next

// ============================================================
// PROGRESS BAR + PERCENT COMPLETE
// Green bar under the chapter title. progress = chapters finished (0 to 239).
// ============================================================
function updateBar() {
var pct = Math.floor(progress / CHAPTERS * 100); // 100% only at the very end
$("pbarFill").style.width = (progress / CHAPTERS * 100) + "%";
$("pbarTxt").textContent = progress === CHAPTERS ? pct + "% complete \u00b7 " + progress + " of " + CHAPTERS + " chapters \u00b7 full tree" : ""; + "% complete \u00b7 " + progress + " of " + CHAPTERS + " chapters" + (progress === CHAPTERS ? " \u00b7 full tree" : "");
var sEl = $("streak");
if (streak > 0) { sEl.style.display = ""; sEl.textContent = "\uD83D\uDD25 " + streak + " day" + (streak === 1 ? "" : "s") + " in a row";
  if (streak >= 7) { var zp = document.createElement("span"); zp.className = "zap"; zp.textContent = "\u26A1"; zp.title = "Farm boost doubled: 12 hours instead of 6 for each chapter"; sEl.appendChild(zp); } }
else { sEl.style.display = "none"; }
}

// ============================================================
// NIGHT MODE (reading panel)
// Moon button in the reader header. Adds/removes the "night" class on <body>.
// Choice is saved in this reader's account (follows them to every device); the browser copy is only a quick fallback.
// ============================================================
function applyNight(on) { // only changes how the page looks
document.body.classList.toggle("night", on);
$("night").textContent = on ? "\u2600\uFE0F" : "\uD83C\uDF19"; // sun when night is on, moon when off
try { localStorage.setItem("treeNight", on ? "1" : "0"); } catch (e) {}
}
function setNight(on) { // button press: change look + save to this reader's account
applyNight(on);
persist();
}
function initNight() { // the saved choice is loaded when the reader logs in (see startApp)
$("night").onclick = function () { setNight(!document.body.classList.contains("night")); };
}
