// ############################################################################
// JsReadingCheck.html - THE READING CHECK and HARVEST: what makes a chapter count
// Tracks real reading (time + verses on screen), decides what the Finished/Prev/Next buttons do, asks the server to count the chapter,
// and harvests fruits from the tree into the basket.
// ############################################################################

// ============================================================
// READING CHECK + HARVEST
// The tree grows only when the reader's CURRENT reading chapter is read properly. Browsing (Prev, jump menu) never changes growth.
// The check needs BOTH: enough real reading time for the chapter's length, and every verse on screen long enough to be read.
// Time only counts while the page is visible and the reader is active (scrolling or touching). The server double-checks the clock.
// After the tree is fully grown, each chapter read properly gives one fruit for every verse in it, and the same chapter can give again after 24 hours. Harvest moves fruits into the basket.
// ============================================================
var RC = { idx: -1, ready: false, failed: false, eligible: false, verified: false, need: 0, wait: 0, reward: 1, active: 0, paras: [], needP: [], seen: [], lastAct: 0, lastSave: 0 };
var RCSAVE = {}, IDLE_SEC = 120, RC_KEEP_HOURS = 12, RC_JUST = -1; // RC_JUST = chapter that was just completed on this screen
var RC_SEC_PER_WORD = 0.22; // seconds each word must stay on screen. Bigger = slower gold rail (0.2 is about 300 words a minute)
function rcMark() { RC.lastAct = Date.now(); }
function wordsOf(p) { var t = p.textContent.trim(); return t ? t.split(/\s+/).length : 0; }

// ---------- remembering progress (so a closed window does not reset it) ----------
function rcKey(i) { return "rcp3_" + (myId || "x") + "_" + i; }
function rcStore(i) { // saves the time read and how long each verse was on screen
  if (i < 0 || !RC.paras.length) return;
  var o = { a: Math.round(RC.active * 10) / 10, t: Date.now(), f: rcFracs() };
  RCSAVE[i] = o; RC.lastSave = Date.now();
  try { localStorage.setItem(rcKey(i), JSON.stringify(o)); } catch (e) {}
}
function rcLoad(i) {
  var o = RCSAVE[i];
  if (!o) { try { o = JSON.parse(localStorage.getItem(rcKey(i)) || "null"); } catch (e) { o = null; } }
  if (!o || !o.f || Date.now() - o.t > RC_KEEP_HOURS * 3600000) return null;
  return o;
}
function rcDrop(i) { delete RCSAVE[i]; try { localStorage.removeItem(rcKey(i)); } catch (e) {} }
function rcFlush() { if (RC.ready && RC.eligible && RC.idx >= 0) { rcStore(RC.idx); rcSync(); } }
function rcSave() { rcFlush(); } // called when you leave a chapter with Prev / Next / Jump

// ---------- the vertical rail ----------
function rcFirstOpen() { for (var k = 0; k < RC.paras.length; k++) if (RC.seen[k] < RC.needP[k]) return k; return -1; } // first verse not read enough yet
function rcPaint() { // fills each verse's piece of the rail (top to bottom) and puts the dot where you stopped
  var on = RC.ready && RC.eligible, cur = on ? rcFirstOpen() : -1, k, p, v;
  for (k = 0; k < RC.paras.length; k++) {
    p = RC.paras[k];
    if (!on) { if (p._rc != null) { p.classList.remove("rc", "rc-cur"); p.style.removeProperty("--rp"); p._rc = null; } continue; }
    v = Math.round(Math.min(1, RC.seen[k] / RC.needP[k]) * 50) / 50;
    if (p._rc !== v) { p._rc = v; p.classList.add("rc"); p.style.setProperty("--rp", v); }
    p.classList.toggle("rc-cur", k === cur);
  }
}
function rcGoto(k, instant) { // scrolls the text so verse k is near the top
  var p = RC.paras[k], box = $("rtext"); if (!p) return;
  var top = Math.max(0, box.scrollTop + p.getBoundingClientRect().top - box.getBoundingClientRect().top - 24);
  if (box.scrollTo) box.scrollTo({ top: top, behavior: instant ? "auto" : "smooth" }); else box.scrollTop = top;
}
function rcInView(p) { var vr = $("rtext").getBoundingClientRect(), r = p.getBoundingClientRect(); return r.bottom > vr.top && r.top < vr.bottom; }

// ---------- starting a chapter ----------
function rcBegin(i) { // a chapter is on screen: collect its verses, restore saved progress, ask the server if it counts
  var ps = $("rtext").querySelectorAll("p:not(.note)"), k;
  RC_JUST = -1; RC.finishing = false; RC.tries = 0;
    RC.keep = false;
  RC.idx = i; RC.ready = false; RC.failed = false; RC.eligible = false; RC.verified = false; RC.need = 0; RC.wait = 0; RC.reward = 1; RC.active = 0; RC.paras = []; RC.needP = []; RC.seen = [];
  for (k = 0; k < ps.length; k++) { RC.paras.push(ps[k]); RC.needP.push(Math.max(1.5, wordsOf(ps[k]) * RC_SEC_PER_WORD)); RC.seen.push(0); }
  var sv = rcLoad(i);
  if (sv && sv.f.length === RC.seen.length) { RC.active = sv.a || 0; for (k = 0; k < sv.f.length; k++) RC.seen[k] = sv.f[k] * RC.needP[k]; }
  rcMark(); rcPaint(); rcUI();
  RC.goneTo = -1;
  var o0 = rcFirstOpen();
  if (SCROLLPOS[i] != null) { RC.goneTo = o0; RC.keep = true; $("rtext").scrollTop = SCROLLPOS[i]; } // came back after browsing: keep the screen exactly as it was
else if (sv && o0 > 0) { RC.goneTo = o0; rcGoto(o0, true); } // jump at once to where you stopped, without waiting for the server
  rcStart(i, 0);
}
function rcStart(i, tries) {
  RC.failed = false;
  call("authStart", [TOKEN, i], function (r) {
    if (RC.idx !== i) return;
    RC.ready = true; RC.failed = false; RC.eligible = !!r.eligible; RC.need = r.need || 0; RC.wait = r.wait || 0; RC.reward = r.reward || 1; RC.doneRound = !!r.doneRound;
    if (RC.eligible) {
      var el = r.elapsed || 0, n = RC.paras.length, k;
      if (r.cp && n) { // the server remembers how far this reader got (maybe on another device): continue from the furthest point
        var cv = Math.min(n, Math.max(0, parseInt(r.cp.v, 10) || 0)), cf = Math.max(0, Math.min(1, Number(r.cp.p) || 0));
        if (cv + (cv < n ? cf : 0) > rcScoreOf(rcFracs()) + 0.001) {
          for (k = 0; k < n; k++) RC.seen[k] = k < cv ? RC.needP[k] : (k === cv ? cf * RC.needP[k] : 0);
          RC.active = Math.max(RC.active, Number(r.cp.a) || 0);
        }
      }
      if (RC.active > el + 2) RC.active = el; // never claim more reading time than the server has seen pass
      RC.verified = false;
      var o = rcFirstOpen();
      if (o > 0 && o !== RC.goneTo && !RC.keep) rcGoto(o, true); // only jump if the server knows a different spot than the one already shown
    } else { rcDrop(i); RC.active = 0; for (var k = 0; k < RC.seen.length; k++) RC.seen[k] = 0; }
    rcPaint(); rcUI();
  }, function (m) {
    if (/log in/i.test(m)) { logout(); return; }
    if (RC.idx !== i) return;
    if (tries < 3) setTimeout(function () { if (RC.idx === i && !RC.ready) rcStart(i, tries + 1); }, 1500 * (tries + 1)); // try again by itself
    else { RC.failed = true; rcUI(); }
  });
}

function rcCounts(p, vr) { // is this verse on screen enough to be read? (at least half of it, or half the screen for a very long verse)
  var r = p.getBoundingClientRect(), vis = Math.min(r.bottom, vr.bottom) - Math.max(r.top, vr.top);
  return vis > 0 && vis >= Math.min(r.height, vr.height) * 0.5;
}
function rcOpenWhere(o) { // where is the verse that still needs reading? "here", "above", "below" (just ahead, normal) or "far"
  var p = RC.paras[o], vr = $("rtext").getBoundingClientRect(), r = p.getBoundingClientRect();
  if (rcCounts(p, vr)) return "here";
  if (r.top < vr.top) return "above";
  return r.top > vr.bottom + vr.height ? "far" : "below";
}

function rcFracs() { return RC.seen.map(function (x, k) { return Math.round(Math.min(1, x / RC.needP[k]) * 1000) / 1000; }); } // how much of each verse is done (0 to 1)
function rcScoreOf(fr) { var k = 0; while (k < fr.length && fr[k] >= 1) k++; return k + (k < fr.length ? fr[k] : 0); } // verses finished + part of the next one
function rcSync() { // sends "where I am" to the server so any other device can continue from here
  if (!RC.ready || !RC.eligible || RC.idx < 0 || !RC.paras.length) return;
  var fr = rcFracs(), v = 0; while (v < fr.length && fr[v] >= 1) v++;
  RC.lastSync = Date.now();
  call("authCheckpoint", [TOKEN, RC.idx, v, v < fr.length ? fr[v] : 0, Math.round(RC.active)], function () {}, function (m) { if (/log in/i.test(m)) logout(); });
}

function rcStats() { // verses are read in order, so progress is how much of the total reading time has been earned
  var n = RC.paras.length, k, got = 0, tot = 0, done = 0;
  for (k = 0; k < n; k++) { tot += RC.needP[k]; got += Math.min(RC.seen[k], RC.needP[k]); if (RC.seen[k] >= RC.needP[k]) done++; }
  var cov = n ? done / n : 0, last = n ? RC.seen[n - 1] >= RC.needP[n - 1] : false;
  var pct = Math.min(tot ? got / tot : 0, RC.need ? RC.active / RC.need : 0, 1);
  if (cov < 1) pct = Math.min(pct, 0.99);
  return { cov: cov, last: last, pct: pct };
}
function rcDialogOpen() { // true while any pop-up is on screen (settings, inbox, notes, gifts, leaderboard...), so reading time does not count
  try { if (typeof modalOpen === "function" && modalOpen()) return true; } catch (e) {}
  var lb = $("lbModal");
  return !!(lb && lb.style.display && lb.style.display !== "none");
}
function rcTick() { // runs twice a second (same rules as before: verse must be on screen long enough, page visible, reader active)
  if (!RC.ready || !RC.eligible || RC.verified) return;
    if (document.body.classList.contains("reading-hidden") || rcDialogOpen()) return; // panel hidden or a pop-up is open: the rail stops here
  if (document.visibilityState !== "visible" || Date.now() - RC.lastAct > IDLE_SEC * 1000) { rcUI(true); return; }
  var vr = $("rtext").getBoundingClientRect();
  if (vr.height <= 0) return; // reading panel hidden: nothing is being read
  RC.active += 0.5;
  var o = rcFirstOpen(); // only the first unfinished verse earns time, and only while it is on screen
  if (o >= 0 && rcCounts(RC.paras[o], vr)) RC.seen[o] += 0.5;
  if (Date.now() - RC.lastSave > 3000) rcStore(RC.idx);
  if (Date.now() - RC.lastSync > 15000) rcSync();
  rcPaint(); rcUI(false);
}
function fmtWait(sec) { // 5 hours 12 minutes -> "5h 12m"
  var h = Math.floor(sec / 3600), m = Math.ceil((sec % 3600) / 60);
  if (m === 60) { h += 1; m = 0; }
  return h > 0 ? h + "h " + m + "m" : Math.max(1, m) + "m";
}
function rcTitle() { $("rtitle").textContent = ""; }
function rcUI(paused) {
  rcTitle();
  var s = rcStats(), t = $("rcTxt"), a, jr = $("rcJumpRow");
  if (RC.ready && RC.eligible && !RC.verified && RC.active >= RC.need && s.cov >= 1) { RC.verified = true; rcStore(RC.idx); rcAutoFinish(); } // rail reached the bottom: count it automatically
  t.textContent = ""; jr.style.display = "none";
  var pill = $("rcPill"); if (pill) pill.style.display = "none";
  if (!RC.ready) {
    if (RC.failed) {
      t.appendChild(document.createTextNode("\u26A0 Could not check this chapter. "));
      a = document.createElement("a"); a.textContent = "Try again"; a.onclick = function () { rcStart(RC.idx, 0); rcUI(); }; t.appendChild(a);
    } else t.textContent = "Checking this chapter...";
    $("rcFill").style.width = "0%"; return;
  }
  if (RC_JUST === RC.idx) { t.textContent = "\u2713 Chapter complete \u00b7 swipe left for the next chapter"; $("rcFill").style.width = "100%"; return; }
  if (!RC.eligible) {
    if (progress === CHAPTERS) t.appendChild(document.createTextNode((RC.doneRound ? "\u2713 This chapter already gave its fruits this round. " : "\uD83D\uDC41 Viewing only. ") + "Your current chapter: " + ITEMS[curIdx].t + " "));
    else t.appendChild(document.createTextNode("\uD83D\uDC41 Viewing only. Your tree grows when you read: " + ITEMS[curIdx].t + " "));
    a = document.createElement("a"); a.textContent = "Go there"; a.onclick = function () { view(curIdx); }; t.appendChild(a);
    $("rcFill").style.width = "0%"; return;
  }
  var prize = ""; // reward text removed from the screen ? " \u00b7 reward: " + RC.reward + " fruit" + (RC.reward === 1 ? "" : "s") : "";
  if (RC.verified) { t.textContent = "\u2713 Reading complete" + prize; $("rcFill").style.width = "100%"; return; }
  var pct = Math.floor(s.pct * 100), o = rcFirstOpen();
  t.textContent = "\uD83D\uDCD6 Reading check: " + pct + "%" + prize + (paused === true ? " \u00b7 paused - scroll or tap to continue" : "");
  if (o >= 0 && RC.paras[o]) {
    var where = rcOpenWhere(o);
    if (where === "above" || where === "far") {
      var vn = RC.paras[o].getAttribute("data-v") || (o + 1), arrow = where === "above" ? "\u21A5 " : "\u21A7 ";
      $("rcJump").textContent = arrow + "Go to verse " + vn + " (where you stopped)";
      jr.style.display = "";
      if (pill) { pill.textContent = arrow + "Your reading is waiting at verse " + vn + " \u2013 tap to continue"; pill.style.top = ($("rtext").offsetTop + 10) + "px"; pill.style.display = "block"; }
    }
  }
  $("rcFill").style.width = pct + "%";
}
function rcAutoFinish() { // called once when the rail reaches the bottom
  if (RC.finishing) return;
  RC.finishing = true;
  var i = RC.idx;
  setTimeout(function () { if (RC.idx === i && RC.ready && RC.eligible && RC.verified) rcFinish(); else RC.finishing = false; }, 400);
}
function rcFinish() { // ask the server to count this chapter (stays on the same chapter; the reader swipes when ready)
  var s = rcStats(), i = RC.idx;
  call("authComplete", [TOKEN, i, { active: Math.round(RC.active), covered: Math.round(s.cov * 100) / 100 }], function (r) {
    var wasFull = progress === CHAPTERS;
    RC.finishing = false; rcDrop(i); applyState(r.state);
    if (RC.idx === i) { RC.eligible = false; RC.verified = false; RC_JUST = i; rcPaint(); }
    show(); rcUI();
    if (r.result.grew && progress === CHAPTERS && !wasFull) celebrate();
    else if (r.result.roundDone) { celebrate("\uD83C\uDF89 Round " + (r.state.round - 1) + " complete!", "You read the whole book again. Round " + r.state.round + " begins now: every chapter can give fruits once more."); }
    else if (r.result.fruit) toast("\u26AA " + (r.result.fruits || 1) + " fruit" + ((r.result.fruits || 1) === 1 ? "" : "s") + " grew on your tree!");
    else if (r.result.grew) toast("\uD83C\uDF31 Your tree grew!");
  }, function (m) {
    if (/log in/i.test(m)) { logout(); return; }
    if (/open the chapter/i.test(m)) { RC.finishing = false; RC.verified = false; RC.ready = false; rcUI(); rcStart(i, 0); return; }
    if (/not your current/i.test(m)) {
      RC.finishing = false;
      call("authState", [TOKEN], function (st) { applyState(st); if (RC.idx === i) { RC.eligible = false; RC.verified = false; rcPaint(); } show(); rcUI(); }, function () {});
      return;
    }
    RC.tries = (RC.tries || 0) + 1;
    if (RC.tries <= 3) setTimeout(function () { RC.finishing = false; if (RC.idx === i && RC.verified) rcAutoFinish(); }, 6000); // try again by itself a few times
    else { RC.finishing = false; toast(m); }
  });
}
var SCROLLPOS = {}; // where each chapter was scrolled to when you left it (this visit only)
function view(i) { try { var bx = $("rtext"); if (bx.clientHeight > 0) SCROLLPOS[viewIdx] = bx.scrollTop; } catch (e) {} rcSave(); closeVerse(); viewIdx = Math.max(0, Math.min(CHAPTERS - 1, i)); show(); } // look at a chapter (never changes growth)
function prevStep() { goChapter(viewIdx - 1, -1); }
function nextStep() { goChapter(viewIdx + 1, 1); } // used by the arrow-right key; browsing never changes growth
function jumpTo(i) { view(i); }
function initReadingCheck() {
  setInterval(rcTick, 500);
  ["scroll", "wheel", "touchstart", "touchmove", "mousemove", "pointerdown", "keydown"].forEach(function (ev) { $("rtext").addEventListener(ev, rcMark, { passive: true }); });
  ["mousemove", "keydown", "touchstart", "pointerdown"].forEach(function (ev) { document.addEventListener(ev, rcMark, { passive: true }); }); // activity anywhere on the page counts
  // the "go to where I stopped" link lives outside rcTxt so it is not rebuilt twice a second (clicks would be lost)
  var row = document.createElement("div"); row.id = "rcJumpRow"; row.style.display = "none";
  var a = document.createElement("a"); a.id = "rcJump"; a.onclick = function () { var o = rcFirstOpen(); if (o >= 0) rcGoto(o, false); };
  row.appendChild(a); $("rcheck").insertBefore(row, $("rcheck").querySelector(".track"));
  var pl = document.createElement("button"); pl.id = "rcPill"; pl.type = "button"; // big gold button shown when the unfinished verse is off screen
  pl.onclick = function () { var o = rcFirstOpen(); if (o >= 0) rcGoto(o, false); };
  $("reader").appendChild(pl);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") rcFlush(); });
  window.addEventListener("pagehide", rcFlush);
  window.addEventListener("beforeunload", rcFlush);
}

function updateBasket() { // basket count, Harvest button and the reader's ID
$("basket").textContent = "\uD83E\uDDFA " + tokens;
$("fruitN").textContent = fruits;
$("harvest").style.display = fruits > 0 ? "" : "none";
$("myId").textContent = myId ? "ID: " + myId : "";
}
function harvestFly(count) { // ANIMATION ONLY: white fruits glow, rise and fly from the tree into the basket. It never changes any data.
try {
if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
if (!document.body.animate) return;
var tgtEl = $("basket"), tr = tgtEl.getBoundingClientRect(), tx, ty, k;
if (!tr.width) { tgtEl = $("showRead"); tr = tgtEl.getBoundingClientRect(); } // reading panel hidden: fly to the "Show reading panel" button
if (tr.width) { tx = tr.left + tr.width / 2; ty = tr.top + tr.height / 2; } else { tx = window.innerWidth / 2; ty = window.innerHeight - 30; }

var n = Math.min(whiteN, LEAFW.length), pick = [], cand = [], rc;
for (k = 0; k < Math.min(n, 90); k++) pick.push(LEAFW[Math.floor(Math.random() * n)]); // a random sample of the white fruits on the tree
pick.forEach(function (el) {
rc = el.getBoundingClientRect();
if (rc.width > 0 && rc.right > 0 && rc.left < window.innerWidth && rc.bottom > 0 && rc.top < window.innerHeight) cand.push(rc);
});
cand = cand.slice(0, 36); // at most 36 flying fruits, so it stays smooth on phones
if (!cand.length) { // fallback: start from the middle of the tree
var sr = $("scene").getBoundingClientRect();
for (k = 0; k < 12; k++) cand.push({ left: sr.left + sr.width * (.3 + Math.random() * .4), top: sr.top + sr.height * (.15 + Math.random() * .35), width: 12, height: 12 });
}

var layer = document.createElement("div"), done = 0, total = cand.length, SZ = 16;
layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden";
document.body.appendChild(layer);
setTimeout(function () { if (layer.parentNode) layer.remove(); }, 4000); // safety clean-up

cand.forEach(function (r) {
var sx = r.left + r.width / 2 - SZ / 2, sy = r.top + r.height / 2 - SZ / 2;
var f = document.createElement("div");
f.style.cssText = "position:absolute;left:" + sx + "px;top:" + sy + "px;width:" + SZ + "px;height:" + SZ + "px;border-radius:50%;opacity:0;background:radial-gradient(circle at 35% 30%,#fff,#f6f7ee 60%,#dfe6cc);box-shadow:0 0 10px 3px rgba(255,255,255,.9),0 0 2px 1px #bcd0a0";
layer.appendChild(f);
var dx = tx - sx - SZ / 2, dy = ty - sy - SZ / 2, arc = -(60 + Math.random() * 80), side = (Math.random() - .5) * 120;
var a = f.animate([
{ transform: "translate(0,0) scale(.6)", opacity: 0, offset: 0 },
{ transform: "translate(" + (side * .3) + "px," + (arc * .5) + "px) scale(1.25)", opacity: 1, offset: .2 },
{ transform: "translate(" + (dx * .55 + side) + "px," + (dy * .5 + arc) + "px) scale(1.1)", opacity: 1, offset: .6 },
{ transform: "translate(" + dx + "px," + dy + "px) scale(.35)", opacity: .95, offset: 1 }
], { duration: 900 + Math.random() * 400, delay: Math.random() * 650, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "both" });
a.onfinish = function () {
f.remove(); done++;
tgtEl.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 220 }); // the basket pops each time a fruit lands
if (done === total) {
layer.remove();
var p = document.createElement("div");
p.textContent = "+" + count;
p.style.cssText = "position:fixed;left:" + tx + "px;top:" + (ty - 10) + "px;font:700 16px system-ui,sans-serif;color:#1b5e20;background:rgba(255,255,255,.95);padding:2px 10px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;z-index:81";
document.body.appendChild(p);
p.animate([
{ opacity: 0, transform: "translate(-50%,0)" },
{ opacity: 1, transform: "translate(-50%,-18px)", offset: .25 },
{ opacity: 0, transform: "translate(-50%,-44px)" }
], { duration: 1100, easing: "ease-out" }).onfinish = function () { p.remove(); };
}
};
});
} catch (e) {} // an animation problem must never stop a harvest
}

function harvest() { // move every fruit on the tree into the basket
$("harvest").disabled = true;
harvestFly(fruits); // the pretty part: fruits fly from the tree to the basket
call("authHarvest", [TOKEN], function (r) {
$("harvest").disabled = false; applyState(r.state); show();
toast("\u26AA Harvested " + r.harvested + " fruit" + (r.harvested === 1 ? "" : "s") + " into your basket");
}, function (m) { $("harvest").disabled = false; toast(m); if (/log in/i.test(m)) logout(); });
}
