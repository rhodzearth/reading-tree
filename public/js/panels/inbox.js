// ===== INBOX: bell badge, inbox modal, admin "Send announcement" =====
var IB = { timer: 0, open: false, openIds: {} };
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
      h.appendChild(dot); h.appendChild(t); h.appendChild(d);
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
