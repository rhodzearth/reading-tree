// ===== INBOX: bell badge, inbox modal, admin "Send announcement" =====
var IB = { timer: 0, open: false, openIds: {} };
var IBC = null; // styled delete warning (built once, the first time it is needed)
function ibAskDelete(onYes) {
  if (!IBC) {
    IBC = document.createElement("div"); IBC.className = "ib-confirm"; IBC.style.display = "none";
    IBC.innerHTML = '<div class="jn-confirm-card">' +
      '<div class="jn-confirm-icon">\uD83D\uDDD1\uFE0F</div>' +
      '<h3 class="jn-confirm-title">Delete this message?</h3>' +
      '<p class="jn-confirm-text">It will be removed from your inbox. This cannot be undone.</p>' +
      '<div class="jn-confirm-row">' +
      '<button type="button" class="jn-btn ghost" id="ibcNo">Keep it</button>' +
      '<button type="button" class="jn-btn danger-solid" id="ibcYes">Yes, delete</button>' +
      '</div></div>';
    document.body.appendChild(IBC);
    IBC.querySelector("#ibcNo").onclick = function () { IBC.style.display = "none"; };
    IBC.querySelector("#ibcYes").onclick = function () { IBC.style.display = "none"; if (IBC.onYes) IBC.onYes(); };
    IBC.onclick = function (e) { if (e.target === IBC) IBC.style.display = "none"; }; // tap outside the box = keep it
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && IBC.style.display !== "none") { e.stopPropagation(); IBC.style.display = "none"; }
    });
  }
  IBC.onYes = onYes;
  IBC.style.display = "flex";
  IBC.querySelector("#ibcYes").focus();
}
function ibBadge(n) {
  ["inboxBadge", "miniBadge"].forEach(function (id) {
    var b = $(id); b.textContent = n > 99 ? "99+" : n; b.style.display = n > 0 ? "block" : "none";
  });
}
function ibRefresh() {
  if (!TOKEN) return;
  call("inboxSummary", [TOKEN], function (r) {
    ibBadge(r.unread || 0);
    $("adminBtn").style.display = r.admin ? "" : "none";
    if (IB.open) ibLoad();
  }, function (m) { if (/log in/i.test(m)) logout(); });
}
function inboxStart() { ibRefresh(); clearInterval(IB.timer); IB.timer = setInterval(ibRefresh, 60000); }
function inboxStop() { clearInterval(IB.timer); ibBadge(0); $("adminBtn").style.display = "none"; IB.open = false; $("inboxModal").style.display = "none"; }
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") ibRefresh(); });

function ibLoad() {
  call("inboxList", [TOKEN], function (list) {
    var box = $("ibList"); box.textContent = "";
    if (!list || !list.length) { var e = document.createElement("div"); e.id = "ibEmpty"; e.textContent = "No messages yet."; box.appendChild(e); return; }
    list.forEach(function (m) {
      var it = document.createElement("div"); it.className = "ibItem" + (m.is_read ? "" : " unread");
      if (IB.openIds[m.id]) it.classList.add("open");
      var h = document.createElement("div"); h.className = "ibHead";
      var dot = document.createElement("span"); dot.className = "ibDot";
      var t = document.createElement("span"); t.className = "ibTitle"; t.textContent = (m.kind === "gift" ? "\uD83C\uDF81 " : "") + m.title;
      var d = document.createElement("span"); d.className = "ibDate"; d.textContent = new Date(m.created_at).toLocaleDateString();
      var del = document.createElement("button"); del.type = "button"; del.className = "ibDel";
      del.title = "Delete"; del.setAttribute("aria-label", "Delete message"); del.textContent = "\u2715";
      del.onclick = function (e) { e.stopPropagation(); ibAskDelete(function () { ibDeleteOne(m.id, it); }); };
      h.appendChild(dot); h.appendChild(t); h.appendChild(d); h.appendChild(del);
      var b = document.createElement("div"); b.className = "ibBody"; b.textContent = m.body || "";
      it.appendChild(h); it.appendChild(b);
      it.onclick = function () {
        var nowOpen = it.classList.toggle("open");
        if (nowOpen) IB.openIds[m.id] = true; else delete IB.openIds[m.id];
        if (!m.is_read) {
          m.is_read = true; it.classList.remove("unread");
          call("inboxRead", [TOKEN, m.id], function () { ibRefresh(); }, function () {});
        }
      };
      box.appendChild(it);
    });
  }, function (m) { $("ibList").textContent = m; if (/log in/i.test(m)) { ibClose(); logout(); } });
}
function ibDeleteOne(id, it) { // removes one message from this reader's inbox only
  it.style.opacity = ".4";
  call("inboxDelete", [TOKEN, id], function () {
    delete IB.openIds[id];
    it.remove();
    ibRefresh(); // updates the badge count, and shows "No messages yet." if the list is now empty
  }, function (m) { it.style.opacity = ""; toast(m); });
}
function ibOpen() { IB.open = true; IB.openIds = {}; $("ibList").textContent = "Loading..."; $("inboxModal").style.display = "flex"; ibLoad(); }
function ibClose() { IB.open = false; $("inboxModal").style.display = "none"; ibRefresh(); }
$("bellBtn").onclick = ibOpen;
$("ibClose").onclick = ibClose;
$("ibAll").onclick = function () { call("inboxReadAll", [TOKEN], function () { ibLoad(); ibRefresh(); }, function (m) { toast(m); }); };

// ---- admin screen ----
function adClose() { $("adminModal").style.display = "none"; }
$("adminBtn").onclick = function () {
  closeSettings();
  $("adWho").value = "all"; $("adTo").style.display = "none"; $("adTo").value = ""; $("adTitle").value = ""; $("adBody").value = "";
  $("adErr").textContent = ""; $("adGo").disabled = false; $("adminModal").style.display = "flex";
};
$("adWho").onchange = function () { $("adTo").style.display = $("adWho").value === "some" ? "" : "none"; };
$("adBack").onclick = function () { adClose(); openSettings(); };
$("adGo").onclick = function () {
  var some = $("adWho").value === "some", to = $("adTo").value.trim(), title = $("adTitle").value.trim();
  if (some && !to) { $("adErr").textContent = "Please type at least one username or Reader ID."; return; }
  if (!title) { $("adErr").textContent = "Please write a title."; return; }
  $("adGo").disabled = true; $("adErr").textContent = "Sending...";
  call("adminSend", [TOKEN, title, $("adBody").value, some ? to : ""], function (r) {
    adClose(); toast("\u2713 Announcement sent to " + (r.sent === "everyone" ? "everyone" : r.sent + " reader" + (r.sent === 1 ? "" : "s")));
  }, function (m) { $("adGo").disabled = false; $("adErr").textContent = m; });
};
