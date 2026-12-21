// ===== ADD TO GROUP right after highlighting (Skip, or tap outside, to ignore) =====
(function () {
  var box = $("grpBox"), ask = 0, ctx = null;
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  function close() { ctx = null; ask++; box.style.display = "none"; }

  function put(c, gid, title) { // puts every highlighted verse into the chosen group
    close();
    var left = c.vs.length, bad = false;
    c.vs.forEach(function (v) {
      call("authGroupSet", [TOKEN, c.ch, v, LANG, gid], function () {
        left--; if (left === 0 && !bad) toast("\u2713 Added to " + title);
      }, function (m) { if (!bad) { bad = true; toast(m); } if (/log in/i.test(m)) logout(); });
    });
  }

  function draw(groups) {
    var c = ctx; if (!c) return;
    box.textContent = "";
    box.appendChild(el("div", "gbHead", "Add " + ITEMS[c.ch].t + ":" + c.vs.join(", ") + " to a group?"));
    var row = el("div", "gbRow");
    groups.forEach(function (g) {
      var b = el("button", "gbChip", g.title); b.type = "button";
      b.onclick = function () { put(c, g.id, g.title); };
      row.appendChild(b);
    });
    if (groups.length) box.appendChild(row);
    var nw = el("div", "gbNew");
    var inp = document.createElement("input"); inp.maxLength = 60; inp.autocomplete = "off";
    inp.placeholder = groups.length ? "Or make a new group..." : "Name your first group...";
    var mk = el("button", "gbGo", "Create & add"); mk.type = "button";
    mk.onclick = function () {
      var t = inp.value.trim().slice(0, 60);
      if (!t) { inp.focus(); return; }
      mk.disabled = true;
      call("authGroupCreate", [TOKEN, t], function (id) { put(c, Number(id), t); }, function (m) { mk.disabled = false; toast(m); });
    };
    inp.onkeydown = function (e) { if (e.key === "Enter") mk.click(); };
    nw.appendChild(inp); nw.appendChild(mk); box.appendChild(nw);
    var sk = el("button", "gbSkip", "Skip"); sk.id = "grpSkip"; sk.type = "button"; sk.onclick = close;
    box.appendChild(sk);
    box.style.display = "block";
  }

  window.grpAsk = function (ch, vs) { // called by applyColor after a highlight is saved
    if (!TOKEN || !vs || !vs.length) return;
    var my = ++ask; ctx = null; box.style.display = "none";
    call("authGroups", [TOKEN], function (gl) {
      if (my !== ask) return;
      call("authGroupItems", [TOKEN], function (its) {
        if (my !== ask) return;
        var have = {}; (its || []).forEach(function (x) { if (x.lang === LANG) have[x.ch + ":" + x.v] = 1; });
        var todo = vs.filter(function (v) { return !have[ch + ":" + v]; }); // verses already in a group are not asked again
        if (!todo.length) return;
        ctx = { ch: ch, vs: todo };
        draw((gl || []).map(function (x) { return { id: Number(x.id), title: x.title }; }));
      }, function () {});
    }, function () {}); // any problem: stay quiet, reading is never blocked
  };

  document.addEventListener("pointerdown", function (e) { if (ctx && !box.contains(e.target)) close(); }); // tap outside = skip

  var realLogout3 = window.logout;
  window.logout = function () { close(); return realLogout3.apply(this, arguments); };
})();
