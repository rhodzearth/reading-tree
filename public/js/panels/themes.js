// ===== READING THEMES: Settings > Reading theme (bought with 100 white fruits, saved on the server) =====
(function () {
  var TH = [
    { id: "default",         key: "",          name: "Classic",   sw: ["#fbf7ea", "#2f7d32"] },
    { id: "theme_parchment", key: "parchment", name: "Parchment", sw: ["#f4e8c8", "#6b4a12"] },
    { id: "theme_forest",    key: "forest",    name: "Forest",    sw: ["#e8f3e2", "#1b5e20"] },
    { id: "theme_ocean",     key: "ocean",     name: "Ocean",     sw: ["#e6f2fa", "#0d4f7a"] },
    { id: "theme_lavender",  key: "lavender",  name: "Lavender",  sw: ["#f0eaf8", "#5b2f9a"] },
    { id: "theme_rose",      key: "rose",      name: "Rose",      sw: ["#fbeaee", "#a3294f"] },
    { id: "theme_sunset",    key: "sunset",    name: "Sunset",    sw: ["#fff0e3", "#a34400"] }
  ];
  var cur = "default";
  function byId(id) { for (var k = 0; k < TH.length; k++) if (TH[k].id === id) return TH[k]; return null; }

  function render() {
    var list = $("thList"); list.textContent = "";
    TH.forEach(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.className = "setBtn" + (t.id === cur ? " on" : "");
      var sw = document.createElement("span"); sw.className = "thSw"; sw.style.background = "linear-gradient(135deg," + t.sw[0] + " 50%," + t.sw[1] + " 50%)";
      var nm = document.createElement("span"); nm.className = "setTxt"; nm.textContent = t.name;
      var st = document.createElement("span");
      if (t.id === cur) { st.className = "setCheck"; st.textContent = "\u2713"; }
      else if (t.id === "default" || ownsItem(t.id)) { st.className = "setSoon"; st.textContent = "Use"; }
      else { st.className = "setSoon"; st.textContent = "\uD83D\uDD12 " + shopPriceOf(t.id); }
      b.appendChild(sw); b.appendChild(nm); b.appendChild(st);
      b.onclick = function () { pick(t); };
      list.appendChild(b);
    });
    var c = byId(cur); $("themeNow").textContent = c ? c.name : "Classic";
  }

  function applyTheme(id) {
    var t = byId(id);
    if (!t || !t.key) { cur = "default"; document.body.removeAttribute("data-rt"); }
    else { cur = id; document.body.setAttribute("data-rt", t.key); }
    render();
  }

  function save(id) {
    var prev = cur;
    applyTheme(id); // shows at once, then saves
    call("authSetTheme", [TOKEN, id], function () { toast("\u2713 Theme changed"); }, function (m) {
      applyTheme(prev); toast(m);
      if (/log in/i.test(m)) logout();
    });
  }

  function pick(t) {
    if (t.id === cur) return;
    if (t.id === "default" || ownsItem(t.id)) { $("thBuy").style.display = "none"; save(t.id); return; }
    shopAsk($("thBuy"), t.name, t.id, function () { render(); save(t.id); }); // asks, buys with fruits, then uses it
  }

  window.themeLoad = function () {
    call("authGetTheme", [TOKEN], function (t) { applyTheme(typeof t === "string" ? t : "default"); }, function () {});
  };

  function openTheme() { closeSettings(); $("thBuy").style.display = "none"; render(); $("themeModal").style.display = "flex"; }
  function closeTheme(back) { $("themeModal").style.display = "none"; if (back) openSettings(); }
  $("themeBtn").onclick = openTheme;
  $("thClose").onclick = function () { closeTheme(true); };

  var realLogout2 = window.logout; // a new reader on this device must not see the last reader's theme
  window.logout = function () { applyTheme("default"); $("themeModal").style.display = "none"; return realLogout2.apply(this, arguments); };
})();
