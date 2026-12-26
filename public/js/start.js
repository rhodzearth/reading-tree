// ############################################################################
// JsStart.html - STARTUP: connects the buttons and starts the page (loads LAST)
// Calls every init function in the right order, shows the login screen or resumes a saved login. If you add a new feature file, call its init function here.
// ############################################################################

// ============================================================
// BUTTONS + STARTUP
// Prev / Next buttons, arrow keys, then show the login screen (or resume a saved login). The reader's state loads in startApp().
// ============================================================
buildJump();
initNight();
initReadingToggle();
$("prev").onclick = prevStep;
$("next").onclick = nextStep;
$("harvest").onclick = harvest;
initReadingCheck(); // start the reading-check timer
function focusReader() { // asks the browser to send keyboard presses to this page, so no click is needed
  try {
    window.focus();
    var b = $("rtext");
    if (b) { b.setAttribute("tabindex", "-1"); b.style.outline = "none"; b.focus({ preventScroll: true }); }
  } catch (e) {}
}
function modalOpen() { // true while a pop-up (settings, gift, login...) is on screen, so the arrow keys leave it alone
  var ids = ["auth", "pw", "gift", "about", "welcome", "settingsModal", "notesModal", "gamesModal", "lbModal", "langModal", "goLoading", "nameModal", "logoutModal", "inboxModal", "adminModal", "themeModal", "grpBox", "jnModal"], k, m;
  for (k = 0; k < ids.length; k++) { m = $(ids[k]); if (m && m.style.display && m.style.display !== "none") return true; }
  return $("vp").classList.contains("open");
}
window.addEventListener("keydown", function (e) {
  if (!TOKEN || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || modalOpen()) return; // ignore while typing or when a pop-up is open
  var k = e.key;
  if (k === "ArrowLeft") { e.preventDefault(); prevStep(); }
  else if (k === "ArrowRight") { e.preventDefault(); nextStep(); }
  else if (k === "ArrowUp" || k === "ArrowDown") { // scroll the chapter text up or down
    e.preventDefault();
    var box = $("rtext");
    if (box) box.scrollBy({ top: k === "ArrowDown" ? 80 : -80 });
  }
});
window.addEventListener("load", focusReader);
document.addEventListener("pointermove", focusReader, { once: true }); // the first mouse movement over the page also tries to take focus
initAuth(); // show the login screen, or resume a saved login
initPlaces(); // fill the country dropdown for the Create-account form
initPassword(); // wire the change-password screen
initGift(); // wire the gift screen
initAbout(); // wire the About & privacy screen
initSettings(); // wire the settings modal
initNotes(); // wire the verse panel (notes + highlights)
