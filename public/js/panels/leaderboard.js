// ===== LEADERBOARD: Settings > Leaderboard (loaded only when opened, top 50, no timers) =====
function lbClose() { $("lbModal").style.display = "none"; }
function lbOpen() {
  closeSettings();
  var box = $("lbList");
  box.textContent = "Loading...";
  $("lbModal").style.display = "flex";
  call("leaderboardList", [TOKEN], function (list) {
    box.textContent = "";
    if (!list || !list.length) {
      var e = document.createElement("div"); e.className = "lbEmpty";
      e.textContent = "No streaks yet. Read a chapter today to be the first!";
      box.appendChild(e); return;
    }
    var medals = ["\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49"];
    list.forEach(function (r, i) {
      var row = document.createElement("div"); row.className = "lbRow";
      var rk = document.createElement("span"); rk.className = "lbRank"; rk.textContent = i < 3 ? medals[i] : String(i + 1);
      var nm = document.createElement("span"); nm.className = "lbName"; nm.textContent = r.username;
      var mt = document.createElement("span"); mt.className = "lbMeta";
      mt.appendChild(document.createTextNode("\uD83D\uDD25 " + r.streak + " day" + (r.streak === 1 ? "" : "s")));
      mt.appendChild(document.createElement("br"));
      var tn = Number(r.today) || 0;
      mt.appendChild(document.createTextNode(tn + " chapter" + (tn === 1 ? "" : "s") + " read today"));
      row.appendChild(rk); row.appendChild(nm); row.appendChild(mt);
      box.appendChild(row);
    });
  }, function (m) {
    box.textContent = m;
    if (/log in/i.test(m)) { lbClose(); logout(); }
  });
}
$("lbBtn").onclick = lbOpen;
$("lbClose").onclick = function () { lbClose(); openSettings(); };
