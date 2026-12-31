// ############################################################################
// JsPanels.html - SMALL PANELS: About & privacy, and Hide/Show reading panel
// The About & privacy notice (put your contact in CONTACT) and the button that hides the reading panel so the tree fills the screen.
// ############################################################################

// ============================================================
// ABOUT & PRIVACY (independent-project notice, what is kept about readers, no cash value)
// Opens from the login screen, the sign-up box and the name chip. Put a way to reach you in CONTACT (for example an email address).
// ============================================================
var CONTACT = ""; // e.g. "yourname@gmail.com". Leave empty to show only "contact the site owner".
function openAbout(e) { if (e) e.preventDefault(); $("about").style.display = "flex"; }
function closeAbout() { $("about").style.display = "none"; }
function initAbout() {
["aboutLink", "aboutLink2", "aboutLink3"].forEach(function (id) { $(id).onclick = openAbout; });
$("aboutClose").onclick = closeAbout;
if (CONTACT) $("aboutContact").textContent = "To correct or delete your information, please contact the site owner: " + CONTACT;
}

// ============================================================
// HIDE / SHOW READING PANEL
// "Hide" button (reader header) hides the reading panel so the tree fills the screen, centered and bigger.
// "Show reading panel" (top of the tree) brings it back. The choice is remembered in this browser.
// ============================================================
function setReadingFull(on) {
if (document.body.classList.contains("reading-full") === on) return;
document.body.classList.toggle("reading-full", on);
$("fullMark").style.display = on ? "block" : "none"; // lets the phone Back button exit full screen
$("fullBtn").title = on ? "Exit full screen" : "Full screen";
window.dispatchEvent(new Event("resize"));
}
function setReadingHidden(on) {
if (on) setReadingFull(false);
document.body.classList.toggle("reading-hidden", on);
try { localStorage.setItem("treeHideReader", on ? "1" : "0"); } catch (e) {}
}
function initReadingToggle() {
$("hideRead").onclick = function () { setReadingHidden(true); };
$("showRead").onclick = function () { setReadingHidden(false); };
$("fullBtn").onclick = function () { setReadingFull(!document.body.classList.contains("reading-full")); };
function mirror() { $("miniLbl").textContent = $("lbl").textContent; } // copies the stage label onto the tree while the panel is hidden
new MutationObserver(mirror).observe($("lbl"), { childList: true, characterData: true, subtree: true });
mirror();
var on = false;
try { on = localStorage.getItem("treeHideReader") === "1"; } catch (e) {}
setReadingHidden(on);
}

// ============================================================
// SETTINGS MODAL
// ============================================================
function openSettings(e) { if (e) e.preventDefault(); $("settingsModal").style.display = "flex"; }
function closeSettings() { $("settingsModal").style.display = "none"; }
function initSettings() {
$("settingsBtn").onclick = openSettings;
$("settingsClose").onclick = closeSettings;
// Auto-close settings modal when clicking links inside it
$("chgpw").addEventListener("click", closeSettings);
$("aboutLink3").addEventListener("click", closeSettings);
$("logout").addEventListener("click", closeSettings);
// Games dialog: opens from Settings or from the Welcome dialog; Back returns to where you came from
var gamesFrom = "settings";
$("gamesBtn").onclick = function () { gamesFrom = "settings"; closeSettings(); $("gamesModal").style.display = "flex"; };
$("welcomeSecond").onclick = function () { gamesFrom = "welcome"; $("welcome").style.display = "none"; $("gamesModal").style.display = "flex"; };
$("gamesClose").onclick = function () {
$("gamesModal").style.display = "none";
if (gamesFrom === "welcome") $("welcome").style.display = "flex"; else openSettings();
};
// Journey game: opens the second page in this same tab, already logged in with your reader name
var appUrl = "";
call("getAppUrl", [], function (u) { appUrl = u; }, function () {});
$("gameJourney").onclick = function () {
if (!appUrl) { toast("Please wait a moment and try again."); return; }
try { localStorage.setItem("ARCHERO_LAST_USER", $("whoName").textContent.replace(/^Reader:\s*/, "")); } catch (e) {}
$("goTitle").textContent = "Opening Journey...";
$("goLoading").style.display = "flex"; // show the loading dialog right away
setTimeout(function () { $("goLoading").style.display = "none"; toast("This game is coming soon."); }, 400); // short pause so the dialog is drawn first
};
// If the reader comes back with the Back button, hide the loading dialog again
window.addEventListener("pageshow", function () { $("goLoading").style.display = "none"; });

// Bricks games: opens the third page in this same tab
$("gameBricks").onclick = function () {
if (!appUrl) { toast("Please wait a moment and try again."); return; }
$("goTitle").textContent = "Opening Bricks Games...";
$("goLoading").style.display = "flex"; // same loading dialog as Journey
setTimeout(function () { $("goLoading").style.display = "none"; toast("This game is coming soon."); }, 400);
};

// Fruitdoku: opens the fourth page in this same tab
$("gameFruitdoku").onclick = function () {
  $("goTitle").textContent = "Opening Fruitdoku...";
  $("goLoading").style.display = "flex";
  setTimeout(function () { window.location.href = "fruitdoku.html"; }, 150);
};

$("gameFarm").onclick = function () {
  $("goTitle").textContent = "Opening Reading Farm...";
  $("goLoading").style.display = "flex";
  setTimeout(function () { window.location.href = "farm.html"; }, 150);
};
window.addEventListener("pageshow", function () { $("goLoading").style.display = "none"; });

}
