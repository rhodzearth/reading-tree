// ############################################################################
// MY NOTES & HIGHLIGHTS (opens from Settings): your highlights and notes, grouped under titles you choose
// ############################################################################
(function () {
  var NT = { groups: [], items: {}, rows: [], filter: "all", sort: "new" };
  // NT.items["chapter:verse:lang"] = group id (a missing key means no group)

  function $n(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function gOf(r) { var g = NT.items[r.ch + ":" + r.v + ":" + LANG]; return g == null ? null : String(g); }
  function curGroup() { for (var k = 0; k < NT.groups.length; k++) if (String(NT.groups[k].id) === NT.filter) return NT.groups[k]; return null; }
  function countIn(key) { return NT.rows.filter(function (r) { var g = gOf(r); return key === "none" ? g == null : g === key; }).length; }

  // 1) read the highlights and notes of every chapter (in small batches, so the page stays responsive)
  function loadAll(done) {
    var L = LANG, rows = [], ch = 0, active = 0, WAIT = 12;
    function pump() {
      while (active < WAIT && ch < CHAPTERS) send(ch++);
      if (ch >= CHAPTERS && active === 0) done(rows);
    }
    function send(c) {
      active++;
      call("authNotes", [TOKEN, c, L], function (list) {
        if (L === LANG) (list || []).forEach(function (x) {
          if (x.c || x.n || (x.r && x.r.length)) rows.push({ ch: c, v: Number(x.v), c: x.c || "", n: x.n || "", r: x.r || [], cr: Number(x.cr) || 0, up: Number(x.up) || 0 });
        });
        active--; pump();
      }, function () { active--; pump(); });
    }
    pump();
  }

  // 2) draw one verse with its colored pieces (same rules as the reader)
  function drawSnip(node, txt, e) {
    var list = (e.r && e.r.length) ? e.r.slice() : (e.c ? [{ s: 0, e: txt.length, c: e.c }] : []);
    list.sort(function (a, b) { return a.s - b.s; });
    var pos = 0;
    list.forEach(function (x) {
      var s = Math.max(pos, Math.min(txt.length, x.s)), en = Math.min(txt.length, x.e);
      if (en <= s) return;
      if (s > pos) node.appendChild(document.createTextNode(txt.slice(pos, s)));
      var m = el("mark", "hl", txt.slice(s, en)); m.setAttribute("data-hl", x.c); node.appendChild(m);
      pos = en;
    });
    if (pos < txt.length) node.appendChild(document.createTextNode(txt.slice(pos)));
  }
  function fmtT(ms) { // "Dec 21, 2026 · 4:49 PM" in Philippine time
    if (!ms) return "";
    try {
      var d = new Date(ms);
      return d.toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" }) + " \u00b7 " +
             d.toLocaleTimeString("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });
    } catch (e) { return ""; }
  }
  // 3) one note card
  function itemBox(r) {
    var box = el("div", "nItem");
    box.appendChild(el("div", "nRef", ITEMS[r.ch].t + ":" + r.v));
    var tmTxt = fmtT(r.cr);
    if (tmTxt) {
      var stamp = "Highlighted " + tmTxt;
      if (r.up && r.cr && r.up - r.cr > 60000) stamp += " \u00b7 Edited " + fmtT(r.up); // both times, only when they differ
      box.appendChild(el("div", "nTime", stamp));
    }
    var snip = el("div", "nSnip", "Loading verse...");
    box.appendChild(snip);
    if (r.n) box.appendChild(el("div", "nNote", "\uD83D\uDCDD " + r.n));

    var row = el("div", "nRow");
    var sel = document.createElement("select");
    var none = el("option", "", "No group"); none.value = ""; sel.appendChild(none);
    NT.groups.forEach(function (g) { var o = el("option", "", g.title); o.value = String(g.id); sel.appendChild(o); });
    sel.value = gOf(r) || "";
    sel.onchange = function () { moveTo(r, sel.value ? Number(sel.value) : null); };
    var go = el("button", "", "Open \u2197"); go.type = "button";
    go.onclick = function () { closeNotes(false); jumpTo(r.ch); };
    row.appendChild(sel); row.appendChild(go);
    box.appendChild(row);

    getChap(r.ch, function (d) {
      snip.textContent = "";
      var line = d ? d.filter(function (x) { return String(x.t).indexOf(r.v + " ") === 0; })[0] : null;
      if (!line) { snip.textContent = "(verse text not found)"; return; }
      drawSnip(snip, line.t, r);
    });
    return box;
  }

  // 4) draw the chips and the list
  function addChip(parent, key, label) {
    var b = el("button", "nChip" + (NT.filter === key ? " on" : ""), label);
    b.type = "button";
    b.onclick = function () { NT.filter = key; render(); };
    parent.appendChild(b);
  }
  function render() {
    var bar = $n("nGroupBar"); bar.textContent = "";
    addChip(bar, "all", "All (" + NT.rows.length + ")");
    NT.groups.forEach(function (g) { addChip(bar, String(g.id), g.title + " (" + countIn(String(g.id)) + ")"); });
    addChip(bar, "none", "Ungrouped (" + countIn("none") + ")");
    var plus = el("button", "nChip", "+ New group"); plus.type = "button"; plus.onclick = newGroup;
    bar.appendChild(plus);
    var rf = el("button", "nChip", "\u27F3 Refresh"); rf.type = "button";
    rf.onclick = function () { cacheDrop(); openNotes(); };
    bar.appendChild(rf);
        var sc = el("button", "nChip", NT.sort === "edit" ? "\u21C5 Sort: last edited" : "\u21C5 Sort: newest"); sc.type = "button";
    sc.onclick = function () { NT.sort = NT.sort === "edit" ? "new" : "edit"; render(); };
    bar.appendChild(sc);
    if (curGroup()) {
      var ren = el("button", "nChip", "Rename"); ren.type = "button"; ren.onclick = renameGroup;
      var del = el("button", "nChip", "Delete group"); del.type = "button"; del.onclick = deleteGroup;
      bar.appendChild(ren); bar.appendChild(del);
    }

    var list = $n("nList"); list.textContent = "";
    var shown = NT.rows.filter(function (r) {
      if (NT.filter === "all") return true;
      var g = gOf(r);
      return NT.filter === "none" ? g == null : g === NT.filter;
    }).sort(function (a, b) {
      var ka = NT.sort === "edit" ? a.up : a.cr, kb = NT.sort === "edit" ? b.up : b.cr;
      return (kb - ka) || (a.ch - b.ch) || (a.v - b.v); // newest first; ties and missing dates fall back to book order
    });
    if (!shown.length) {
      list.appendChild(el("div", "nEmpty", NT.rows.length ? "Nothing in this group yet. Use the dropdown on a note to move it here." : "No highlights or notes yet. Select words in a chapter to highlight them, or tap a verse to add a note."));
      return;
    }
    shown.forEach(function (r) { list.appendChild(itemBox(r)); });
  }

  // 5) group actions
  function newGroup() {
    var t = (window.prompt("Title for the new group (for example: Faith, Family talks, Study):") || "").trim().slice(0, 60);
    if (!t) return;
    call("authGroupCreate", [TOKEN, t], function (id) {
      NT.groups.push({ id: Number(id), title: t }); NT.filter = String(id); render(); toast("\u2713 Group created");
    }, function (m) { toast(m); });
  }
  function renameGroup() {
    var g = curGroup(); if (!g) return;
    var t = (window.prompt("New title for this group:", g.title) || "").trim().slice(0, 60);
    if (!t) return;
    call("authGroupRename", [TOKEN, g.id, t], function () { g.title = t; render(); toast("\u2713 Renamed"); }, function (m) { toast(m); });
  }
  function deleteGroup() {
    var g = curGroup(); if (!g) return;
    if (!window.confirm('Delete the group "' + g.title + '"? Its notes and highlights stay, they just become ungrouped.')) return;
    call("authGroupDelete", [TOKEN, g.id], function () {
      NT.groups = NT.groups.filter(function (x) { return String(x.id) !== String(g.id); });
      Object.keys(NT.items).forEach(function (k) { if (String(NT.items[k]) === String(g.id)) delete NT.items[k]; });
      NT.filter = "all"; render(); toast("\u2713 Group deleted");
    }, function (m) { toast(m); });
  }
  function moveTo(r, g) {
    call("authGroupSet", [TOKEN, r.ch, r.v, LANG, g], function () {
      var k = r.ch + ":" + r.v + ":" + LANG;
      if (g == null) delete NT.items[k]; else NT.items[k] = g;
      render(); toast("\u2713 Moved");
    }, function (m) { toast(m); render(); });
  }

  // 6) open and close the screen, with a saved copy so it opens instantly
  var CACHE_MEM = {};
  function cacheKey() { return "notesCache:v2:" + (myId || "me") + ":" + LANG; }
  function cacheGet() {
    var k = cacheKey(); if (CACHE_MEM[k]) return CACHE_MEM[k];
    try { var s = localStorage.getItem(k); if (s) { CACHE_MEM[k] = JSON.parse(s); return CACHE_MEM[k]; } } catch (e) {}
    return null;
  }
  function cacheSave(data) {
    var k = cacheKey(); CACHE_MEM[k] = data;
    try { localStorage.setItem(k, JSON.stringify(data)); } catch (e) {}
  }
  function cacheDrop() { // forget the saved copy (after a change, a refresh, or at logout)
    CACHE_MEM = {};
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("notesCache:") === 0) localStorage.removeItem(k); }); } catch (e) {}
  }

  // any save of a note or a group makes the saved copy out of date, so it is dropped
  var CHANGES = { authSaveNote: 1, authGroupCreate: 1, authGroupRename: 1, authGroupDelete: 1, authGroupSet: 1 };
  var realCall = window.call;
  window.call = function (name, args, ok, bad) { if (CHANGES[name]) cacheDrop(); return realCall(name, args, ok, bad); };
  // logging out clears the saved copy, so the next reader on this device never sees it
  var realLogout = window.logout;
  window.logout = function () { cacheDrop(); return realLogout.apply(this, arguments); };

  function showLoad(on) { $n("nLoad").classList.toggle("show", !!on); }
  function paintScreen(data) {
    NT.groups = data.groups; NT.items = data.items; NT.rows = data.rows;
    render();
  }
  function fetchAll(done, fail) {
    call("authGroups", [TOKEN], function (g) {
      call("authGroupItems", [TOKEN], function (its) {
        var items = {}; (its || []).forEach(function (x) { items[x.ch + ":" + x.v + ":" + x.lang] = x.g; });
        loadAll(function (rows) {
          done({ groups: (g || []).map(function (x) { return { id: Number(x.id), title: x.title }; }), items: items, rows: rows });
        });
      }, fail);
    }, fail);
  }
  function openNotes() {
    NT.filter = "all";
    $n("notesModal").style.display = "flex";
    var cached = cacheGet();
    if (cached) { paintScreen(cached); return; } // opens at once from the saved copy
    $n("nGroupBar").textContent = ""; $n("nList").textContent = "";
    showLoad(true); // loading box until the notes are ready
    fetchAll(function (data) {
      cacheSave(data); paintScreen(data); showLoad(false);
    }, function (m) {
      showLoad(false); $n("nList").textContent = m; if (/log in/i.test(m)) logout();
    });
  }
  function closeNotes(back) { $n("notesModal").style.display = "none"; if (back) openSettings(); }

  $n("myNotesBtn").onclick = function () { closeSettings(); openNotes(); };
  $n("notesClose").onclick = function () { closeNotes(true); };
})();
