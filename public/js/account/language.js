// ===== LANGUAGE: Settings > Language (English / Tagalog) =====
function paintLang() { // ticks the chosen language and shows it on the Settings button
  var e = $("langEng"), t = $("langTgl");
  if (!e || !t) return;
  e.classList.toggle("on", LANG === "eng"); t.classList.toggle("on", LANG === "tgl");
  e.querySelector(".setCheck").textContent = LANG === "eng" ? "\u2713" : "";
  t.querySelector(".setCheck").textContent = LANG === "tgl" ? "\u2713" : "";
  $("langNow").textContent = LANG === "tgl" ? "Tagalog" : "English";
}
function openLang() { closeSettings(); $("langErr").textContent = ""; paintLang(); $("langModal").style.display = "flex"; }
function closeLang() { $("langModal").style.display = "none"; }
function pickLang(l) {
  if (l === LANG) { closeLang(); return; }
  var err = $("langErr"); err.textContent = "Please wait...";
  $("langEng").disabled = true; $("langTgl").disabled = true;
  try { rcSave(); } catch (e) {} // keep the reading progress of the chapter on screen
  call("authSetLanguage", [TOKEN, l], function (r) {
    $("langEng").disabled = false; $("langTgl").disabled = false;
    applyState(r.state); show(); closeLang();
    toast(l === "tgl" ? "Language: Tagalog" : "Language: English");
  }, function (m) {
    $("langEng").disabled = false; $("langTgl").disabled = false; err.textContent = m;
    if (/log in/i.test(m)) { closeLang(); logout(); }
  });
}
$("langBtn").onclick = openLang;
$("langEng").onclick = function () { pickLang("eng"); };
$("langTgl").onclick = function () { pickLang("tgl"); };
$("langClose").onclick = function () { closeLang(); openSettings(); };
paintLang();
