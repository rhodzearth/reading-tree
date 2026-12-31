// ############################################################################
// v2 additions: log out confirmation, text size buttons, Back button for pop-ups
// ############################################################################
(function () {
  function el(id) { return document.getElementById(id); }

  // ---- Log out: ask first, then show the loading dialog ----
  function closeConfirm() { el("logoutModal").style.display = "none"; }
  el("logout").onclick = function (e) { e.preventDefault(); el("logoutModal").style.display = "flex"; };
  el("logoutNo").onclick = closeConfirm;
  el("logoutYes").onclick = function () {
    closeConfirm();
    el("goTitle").textContent = "Logging out...";
    el("goLoading").style.display = "flex";
    setTimeout(function () { logout(); el("goLoading").style.display = "none"; }, 900);
  };

  // ---- Text size: minus and plus (remembered in this browser) ----
  var FS_MIN = 13, FS_MAX = 30, fs = 17;
  try { var s = parseInt(localStorage.getItem("treeFont"), 10); if (s >= FS_MIN && s <= FS_MAX) fs = s; } catch (e) {}
  function applyFont() { el("rtext").style.fontSize = fs + "px"; try { localStorage.setItem("treeFont", String(fs)); } catch (e) {} }
  el("fsMinus").onclick = function () { fs = Math.max(FS_MIN, fs - 1); applyFont(); };
  el("fsPlus").onclick = function () { fs = Math.min(FS_MAX, fs + 1); applyFont(); };
  applyFont();

  // ---- Phone Back button: closes the pop-up on top instead of leaving or reloading the page ----
  // Every pop-up that opens adds one history step; Back removes it and closes that pop-up.
  var CLOSERS = { fullMark: "fullBtn", settingsModal: "settingsClose", notesModal: "notesClose", gamesModal: "gamesClose", lbModal: "lbClose", langModal: "langClose", nameModal: "nameBack",
                gift: "giftBack", about: "aboutClose", logoutModal: "logoutNo", pw: "pwCancel",
                inboxModal: "ibClose", adminModal: "adBack", themeModal: "thClose", grpBox: "grpSkip" }; // welcome has no closer: Back cannot skip it
var ORDER = ["fullMark", "settingsModal", "notesModal", "gamesModal", "lbModal", "langModal", "nameModal", "gift", "about", "pw", "inboxModal", "adminModal", "themeModal", "grpBox", "welcome", "logoutModal"];
  var depth = 0, skip = 0;
  function isOpen(id) { var m = el(id); return !!m && m.style.display !== "" && m.style.display !== "none"; }
  function openList() { return ORDER.filter(isOpen); }
  function sync() {
    var n = openList().length;
    while (depth < n) { try { history.pushState({ ov: depth + 1 }, ""); } catch (e) {} depth++; }
    if (depth > n) { var d = depth - n; depth = n; skip++; history.go(-d); }
  }
  window.addEventListener("popstate", function () {
    if (skip > 0) { skip--; return; }
    if (depth > 0) {
      depth--;
      var open = openList(), top = open[open.length - 1], c = top && CLOSERS[top] && el(CLOSERS[top]);
      if (top === "pw" && window.pwForced) c = null; // forced new password: Back must not log the reader out
      if (c) c.click();
      sync(); // if nothing could close (welcome, forced password), the step is put back
    }
  });
  var mo = new MutationObserver(sync);
  ORDER.forEach(function (id) { if (el(id)) mo.observe(el(id), { attributes: true, attributeFilter: ["style"] }); });
})();
