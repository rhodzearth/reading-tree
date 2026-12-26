// ============================================================
// JOURNAL (reading panel, placed just before the night button)
// Each reader's own journal, saved to their Supabase account (journal_entries table).
// Self-contained: adds its own button and pop-up. Entries load only when the
// journal is opened, so the reader and the tree are not slowed down.
// Uses call() from account.js and the journal functions in adapter.js.
// ============================================================
(function () {
  var entries = [], loaded = false, current = null, busy = false, searchTimer = 0;
  var m, list, count, search, tools, ed, edMeta, edTitle, edBody, status, saveBtn, delBtn, confirmBox, confirmYes;

  function node(tag, cls, text) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = text;
    return x;
  }
  function stamp(ts) {
    var d = new Date(ts);
    return d.toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" }) +
      " \u00b7 " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  function edited(e) { return new Date(e.updated_at) - new Date(e.created_at) > 60000; }
  function setStatus(t) { status.textContent = t || ""; }

  function showList() {
    current = null;
    ed.style.display = "none";
    tools.style.display = ""; count.style.display = ""; list.style.display = "";
    renderList();
  }
  function showEditor() {
    tools.style.display = "none"; count.style.display = "none"; list.style.display = "none";
    ed.style.display = "";
  }

  function renderList() {
    var q = search.value.trim().toLowerCase();
    var shown = entries.filter(function (e) {
      return !q || (e.title || "").toLowerCase().indexOf(q) > -1 || (e.body || "").toLowerCase().indexOf(q) > -1;
    });
    count.textContent = entries.length ? shown.length + " of " + entries.length + " entr" + (entries.length === 1 ? "y" : "ies") : "";
    list.textContent = "";
    if (!shown.length) {
      list.appendChild(node("div", "jn-empty", entries.length
        ? "No entries match your search."
        : "Your journal is empty. Tap \u201C+ New entry\u201D to write your first reflection."));
      return;
    }
    shown.forEach(function (e) {
      var item = node("div", "jn-item");
      item.appendChild(node("div", "jn-item-title", e.title || "Untitled"));
      item.appendChild(node("div", "jn-item-meta", stamp(e.created_at) + (edited(e) ? " \u00b7 edited" : "")));
      var snip = (e.body || "").replace(/\s+/g, " ").trim();
      if (snip.length > 140) snip = snip.slice(0, 140) + "\u2026";
      item.appendChild(node("div", "jn-item-body", snip));
      item.onclick = function () { openEditor(e); };
      list.appendChild(item);
    });
  }

  function loadEntries(done) {
    list.textContent = "";
    list.appendChild(node("div", "jn-empty", "Loading your journal..."));
    call("journalList", [TOKEN], function (rows) {
      entries = rows || []; loaded = true;
      if (done) done(); else renderList();
    }, function (msg) {
      list.textContent = "";
      list.appendChild(node("div", "jn-empty", msg || "Could not load your journal."));
    });
  }

  function openEditor(e) {
    current = e || null;
    setStatus("");
    edTitle.value = e ? (e.title || "") : "";
    edBody.value = e ? (e.body || "") : "";
    edMeta.textContent = e
      ? "Written " + stamp(e.created_at) + (edited(e) ? "  \u00b7  Last edited " + stamp(e.updated_at) : "")
      : "New entry \u00b7 " + stamp(new Date());
    delBtn.style.display = e ? "" : "none";
    showEditor();
    edBody.focus();
  }

  function save() {
    if (busy) return;
    var title = edTitle.value.trim(), body = edBody.value.trim();
    if (!title && !body) { setStatus("Write something before saving."); return; }
    busy = true; saveBtn.disabled = true; setStatus("Saving...");
    call("journalSave", [TOKEN, current ? current.id : null, title, body], function () {
      busy = false; saveBtn.disabled = false;
      loadEntries(function () { showList(); });
    }, function (msg) {
      busy = false; saveBtn.disabled = false;
      setStatus(msg || "Could not save. Please try again.");
    });
  }

  function remove() { // opens the styled confirmation box instead of the browser popup
    if (!current || busy) return;
    confirmBox.style.display = "flex";
    confirmYes.focus();
  }
  function doDelete() { // runs only when the reader presses "Yes, delete"
    confirmBox.style.display = "none";
    if (!current || busy) return;
    busy = true; setStatus("Deleting...");
    call("journalDelete", [TOKEN, current.id], function () {
      busy = false;
      loadEntries(function () { showList(); });
    }, function (msg) {
      busy = false; setStatus(msg || "Could not delete. Please try again.");
    });
  }

  function openJournal() {
    if (!TOKEN) return;
    m.style.display = "flex";
    showList();
    if (!loaded) loadEntries();
  }
  function closeJournal() {
    if (confirmBox) confirmBox.style.display = "none";
    m.style.display = "none";
    current = null;
  }

  function build() {
    var night = document.getElementById("night");
    if (!night || document.getElementById("journalBtn")) return;

    // the journal button, placed directly BEFORE the night (dark mode) button
    var btn = node("button", night.className, "\uD83D\uDCD3");
    btn.id = "journalBtn"; btn.type = "button"; btn.title = "Journal";
    btn.setAttribute("aria-label", "Journal");
    btn.onclick = openJournal;
    night.parentNode.insertBefore(btn, night);

    // the pop-up
    m = node("div", "jn-modal"); m.id = "jnModal"; m.style.display = "none";
    var card = node("div", "jn-card");

    var head = node("div", "jn-head");
    var tb = node("div", "");
    tb.appendChild(node("div", "jn-kicker", "Your reading journal"));
    tb.appendChild(node("h2", "jn-h", "Journal"));
    var x = node("button", "jn-x", "\u2715");
    x.type = "button"; x.setAttribute("aria-label", "Close"); x.onclick = closeJournal;
    head.appendChild(tb); head.appendChild(x);

    tools = node("div", "jn-tools");
    search = node("input", "jn-search");
    search.type = "search"; search.placeholder = "Search your entries...";
    search.oninput = function () { clearTimeout(searchTimer); searchTimer = setTimeout(renderList, 150); };
    var newBtn = node("button", "jn-new", "+ New entry");
    newBtn.type = "button"; newBtn.onclick = function () { openEditor(null); };
    tools.appendChild(search); tools.appendChild(newBtn);

    count = node("div", "jn-count");
    list = node("div", "jn-list");

    // the editor
    ed = node("div", "jn-editor"); ed.style.display = "none";
    edMeta = node("div", "jn-meta");
    edTitle = node("input", "jn-in-title");
    edTitle.type = "text"; edTitle.placeholder = "Title (optional)"; edTitle.maxLength = 200;
    edBody = node("textarea", "jn-in-body");
    edBody.placeholder = "Write what you read, what touched you, what you want to remember...";
    edBody.maxLength = 20000;
    status = node("div", "jn-status");
    var row = node("div", "jn-row");
    delBtn = node("button", "jn-btn danger", "Delete");
    delBtn.type = "button"; delBtn.onclick = remove;
    var cancel = node("button", "jn-btn ghost", "Back");
    cancel.type = "button"; cancel.onclick = showList;
    saveBtn = node("button", "jn-btn primary", "Save");
    saveBtn.type = "button"; saveBtn.onclick = save;
    row.appendChild(delBtn); row.appendChild(cancel); row.appendChild(saveBtn);
    ed.appendChild(edMeta); ed.appendChild(edTitle); ed.appendChild(edBody);
    ed.appendChild(status); ed.appendChild(row);

    card.appendChild(head); card.appendChild(tools); card.appendChild(count);
    card.appendChild(list); card.appendChild(ed);
    m.appendChild(card);

    // styled delete confirmation
    confirmBox = node("div", "jn-confirm"); confirmBox.style.display = "none";
    var cdlg = node("div", "jn-confirm-card");
    var ico = node("div", "jn-confirm-icon", "\uD83D\uDDD1\uFE0F");
    var ct = node("h3", "jn-confirm-title", "Delete this entry?");
    var cp = node("p", "jn-confirm-text", "This journal entry will be permanently removed. You can\u2019t undo this.");
    var crow = node("div", "jn-confirm-row");
    var cNo = node("button", "jn-btn ghost", "Keep it");
    cNo.type = "button"; cNo.onclick = function () { confirmBox.style.display = "none"; };
    confirmYes = node("button", "jn-btn danger-solid", "Yes, delete");
    confirmYes.type = "button"; confirmYes.onclick = doDelete;
    crow.appendChild(cNo); crow.appendChild(confirmYes);
    cdlg.appendChild(ico); cdlg.appendChild(ct); cdlg.appendChild(cp); cdlg.appendChild(crow);
    confirmBox.appendChild(cdlg);
    m.appendChild(confirmBox);
    document.body.appendChild(m);

    // Escape: editor -> back to the list, list -> close
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || m.style.display === "none") return;
      if (confirmBox.style.display !== "none") { confirmBox.style.display = "none"; return; } // Escape closes the warning first
      if (ed.style.display !== "none") showList(); else closeJournal();
    });
  }

  function init() {
    if (!document.getElementById("night") || document.getElementById("jnModal")) return;
    build();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();