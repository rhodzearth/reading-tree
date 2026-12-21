// ===== TREE LEAF COLORS =====
(function () {
  var LF = [
    { id: "default", name: "Classic", p: pal },
    { id: "leaf_emerald", name: "Deep Emerald", p: [[6,52,34],[14,86,54],[31,122,77],[62,164,108],[128,206,154]] },
    { id: "leaf_crimson", name: "Crimson Maple", p: [[74,12,24],[122,24,42],[168,40,60],[204,74,84],[232,132,128]] },
    { id: "leaf_copper", name: "Copper Autumn", p: [[82,36,8],[132,62,16],[184,96,31],[216,134,52],[240,178,98]] },
    { id: "leaf_plum", name: "Royal Plum", p: [[42,20,54],[72,38,90],[106,61,124],[142,94,162],[188,148,204]] },
    { id: "leaf_spruce", name: "Blue Spruce", p: [[22,50,58],[40,82,94],[63,116,128],[102,154,166],[160,200,208]] },
    { id: "leaf_yellow", name: "Golden Yellow", p: [[110,78,8],[160,115,10],[204,153,18],[232,186,40],[248,214,90]] }
  ];
  var cur = "default";
  function byId(id) { for (var k = 0; k < LF.length; k++) if (LF[k].id === id) return LF[k]; return LF[0]; }

  function apply(id) {
    var c = byId(id);
    if (c.id !== cur) {
      cur = c.id;
      for (var i = 0; i < LEAFW.length; i++) {
        ORIGW[i] = shade(LEAFW[i].lt, c.p);
        if (i >= whiteN) LEAFW[i].setAttribute("fill", ORIGW[i]); // white fruits stay white
      }
    }
    render();
  }

  function render() {
    var list = $("lfList"); list.textContent = "";
    LF.forEach(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.className = "setBtn" + (c.id === cur ? " on" : "");
      var sw = document.createElement("span"); sw.className = "thSw"; sw.style.background = "rgb(" + c.p[2].join(",") + ")";
      var nm = document.createElement("span"); nm.className = "setTxt"; nm.textContent = c.name;
      var st = document.createElement("span"); st.className = "setSoon";
      st.textContent = c.id === cur ? "\u2713" : (c.id === "default" || ownsItem(c.id)) ? "Use" : "\uD83D\uDD12 " + shopPriceOf(c.id);
      b.appendChild(sw); b.appendChild(nm); b.appendChild(st);
      b.onclick = function () { pick(c); };
      list.appendChild(b);
    });
  }

  function save(id) {
    var prev = cur;
    apply(id);
    call("authSetLeaf", [TOKEN, id], function () { toast("\u2713 Leaf color changed"); }, function (m) {
      apply(prev); toast(m);
      if (/log in/i.test(m)) logout();
    });
  }

  function pick(c) {
    if (c.id === cur) return;
    if (c.id === "default" || ownsItem(c.id)) { $("lfBuy").style.display = "none"; save(c.id); return; }
    shopAsk($("lfBuy"), c.name, c.id, function () { save(c.id); });
  }

  window.leafLoad = function () {
    call("authGetLeaf", [TOKEN], function (id) { apply(id); }, function () {});
  };
  $("themeBtn").addEventListener("click", function () { $("lfBuy").style.display = "none"; render(); });

  var realLogout = window.logout;
  window.logout = function () { apply("default"); return realLogout.apply(this, arguments); };
})();
