// ############################################################################
// JsAccounts.html - ACCOUNTS: login, create account, log out, change password, country and city dropdowns
// call() is the one function that talks to the server (Code files). persist() saves night mode. Also the sign-up country/city dropdowns and the change-password screen.
// ############################################################################

// ============================================================
// ACCOUNTS (LOGIN / CREATE ACCOUNT / LOG OUT)
// Each reader has their own row in the "Readers" sheet. TOKEN proves who is logged in (kept in this browser for 30 days).
// call() talks to Code.gs. persist() saves THIS reader's night mode (growth and fruits are saved by the server itself).
// In the preview (no Apps Script) test accounts are kept in this browser only.
// ============================================================
var TOKEN = "", mode = "login", saveTimer = null;
function tokenSet(t) { TOKEN = t || ""; try { if (t) localStorage.setItem("readerToken", t); else localStorage.removeItem("readerToken"); } catch (e) {} }
function call(name, args, ok, bad) { SB_CALL(name, args, ok, bad); }
function persist() { // saves this reader's state 0.4 s after the last change
if (!TOKEN) return;
clearTimeout(saveTimer);
saveTimer = setTimeout(function () {
call("authSave", [TOKEN, { night: document.body.classList.contains("night") }], function () {}, function (m) { if (/log in/i.test(m)) logout(); });
}, 400);
}
function startApp(st) { // a reader is logged in: load THEIR saved state
$("auth").style.display = "none";
$("whoName").textContent = "Reader: " + st.username;
applyState(st); viewIdx = st.cur || 0; loadedIdx = -1; RCSAVE = {}; applyNight(st.night); show();
if (st.mustChange) openPw(true); else { pendingPw = ""; focusReader(); } // the owner reset this password: force a new one
if (typeof inboxStart === "function") inboxStart();
if (typeof themeLoad === "function") themeLoad();
if (typeof leafLoad === "function") leafLoad();
}
// ====== EXACT REPLACEMENT FOR logout in JsAccounts.html ======

function logout() {
if (typeof inboxStop === "function") inboxStop();
try { if (window.sbSignOut) sbSignOut(); } catch (e) {}
tokenSet(""); cache = {}; NOTES = {}; colors = ["yellow"]; owned = []; closeVerse(); progress = 0; fruits = 0; tokens = 0; curIdx = 0; curWait = 0; viewIdx = 0; loadedIdx = -1; RCSAVE = {}; RC.ready = false; RC.eligible = false;
$("rtext").textContent = ""; 
streak = 0;
$("auth").classList.remove("resuming");
// Restore visibility of auth form elements that were hidden during token loading
$("aUser").style.display = "";
$("aPass").style.display = "";
$("aGo").style.display = "";
var tabsEl = document.querySelector("#auth .atabs");
if (tabsEl) tabsEl.style.display = "";
$("aErr").textContent = "";
$("auth").style.display = "flex"; 
setMode("login"); // Keeps original setMode("login") logic intact
}
function setMode(m) { // switches the form between Log in and Create account
mode = m;
$("signupOnly").style.display = m === "signup" ? "" : "none";
$("tabLogin").className = m === "login" ? "on" : ""; $("tabSignup").className = m === "signup" ? "on" : "";
$("aGo").textContent = m === "login" ? "Log in" : "Create account";
$("aPass").setAttribute("autocomplete", m === "login" ? "current-password" : "new-password");
$("aErr").textContent = "";
}
function authGo() { // Log in / Create account button
var d = { username: $("aUser").value, password: $("aPass").value, country: pick("aCountry", "aCountryOther"), city: pick("aCity", "aCityOther"), agree: $("aAgree").checked };
$("aGo").disabled = true; $("aErr").textContent = "Please wait...";
call(mode === "login" ? "authLogin" : "authSignup", [d], function (r) {
$("aGo").disabled = false; $("aPass").value = ""; $("aErr").textContent = ""; tokenSet(r.token); pendingPw = d.password;
if (mode === "signup") showWelcome(r.state); else startApp(r.state); // new accounts see the welcome dialog first
}, function (m) { $("aGo").disabled = false; $("aErr").textContent = m; });
}

function showWelcome(st) { // dialog after a successful sign-up; the Reading Tree button opens the app
$("welcomeSub").textContent = "Welcome, " + st.username + "! Your Reader ID is " + st.id + ".";
$("welcome").style.display = "flex";
$("welcomeTree").onclick = function () { $("welcome").style.display = "none"; startApp(st); };
}
// ====== EXACT REPLACEMENT FOR initAuth in JsAccounts.html ======

function initAuth() { // wires the login screen, resumes a saved login if there is one
$("tabLogin").onclick = function () { setMode("login"); };
$("tabSignup").onclick = function () { setMode("signup"); };
$("aGo").onclick = authGo;
$("auth").addEventListener("keydown", function (e) { if (e.key === "Enter") authGo(); });
$("logout").onclick = function (e) { e.preventDefault(); logout(); };
if (!hasGas()) $("demoNote").style.display = "";
setMode("login");
var t = ""; 
try { t = localStorage.getItem("readerToken") || ""; } catch (e) {}
if (t) { 
// Token exists: show auth overlay with a loading message while verifying
$("auth").style.display = "flex";
$("aUser").style.display = "none";
$("aPass").style.display = "none";
$("aGo").style.display = "none";
var tabsEl = document.querySelector("#auth .atabs");
if (tabsEl) tabsEl.style.display = "none";
$("auth").classList.add("resuming"); // no message: the green progress cover is all the reader sees

TOKEN = t; 
call("authState", [t], startApp, function () { 
tokenSet(""); 
$("auth").classList.remove("resuming");
// If token verification fails, restore the login form inputs
$("aUser").style.display = "";
$("aPass").style.display = "";
$("aGo").style.display = "";
if (tabsEl) tabsEl.style.display = "";
$("aErr").textContent = "";
$("auth").style.display = "flex";
}); 
} else {
// No saved token found, show login screen immediately
$("auth").style.display = "flex";
}
}

// ============================================================
// PASSWORDS (change your password; forced new password after the owner resets it)
// "Change password" link in the name chip opens the screen. After an owner reset, the screen opens by itself at login.
// The server function is authChangePassword() in Code.gs.
// ============================================================
var pendingPw = "", pwForced = false;
function toast(msg) { // small message at the bottom of the screen
$("toast").textContent = msg; $("toast").style.display = "block";
setTimeout(function () { $("toast").style.display = "none"; }, 3500);
}
function openPw(forced) {
pwForced = forced;
var needOld = !(forced && pendingPw); // after a reset we already know the temporary password they just typed
$("pwTitle").textContent = forced ? "Choose a new password" : "Change password";
$("pwSub").textContent = forced ? "Your password was reset by the site owner. Please choose a new password to continue." : "Choose a new password for your account.";
$("pwOld").style.display = needOld ? "" : "none";
$("pwCancel").textContent = forced ? "Log out instead" : "Cancel"; // a way out, so this screen can never trap a reader
$("pwCancel").style.display = "";
$("pwOld").value = ""; $("pwNew").value = ""; $("pwNew2").value = ""; $("pwErr").textContent = ""; $("pwGo").disabled = false;
$("pw").style.display = "flex";
}
function closePw() { $("pw").style.display = "none"; $("pwOld").value = ""; $("pwNew").value = ""; $("pwNew2").value = ""; }
function pwGo() {
var oldPw = $("pwOld").style.display === "none" ? pendingPw : $("pwOld").value, n1 = $("pwNew").value, n2 = $("pwNew2").value;
if (n1.length < 6) { $("pwErr").textContent = "The new password must be at least 6 characters."; return; }
if (n1 !== n2) { $("pwErr").textContent = "The two new passwords do not match."; return; }
$("pwGo").disabled = true; $("pwErr").textContent = "Please wait...";
call("authChangePassword", [TOKEN, oldPw, n1], function (r) {
if (r && r.token) tokenSet(r.token); // keep this device logged in with the fresh token
pendingPw = ""; closePw(); toast("\u2713 Password changed");
}, function (m) { $("pwGo").disabled = false; $("pwErr").textContent = m; if (/log in/i.test(m)) { closePw(); logout(); } });
}
function initPassword() {
$("chgpw").onclick = function (e) { e.preventDefault(); openPw(false); };
$("pwGo").onclick = pwGo;
$("pwCancel").onclick = function () { if (pwForced) { closePw(); logout(); } else closePw(); }; // forced screen: "Log out instead"
$("pw").addEventListener("keydown", function (e) { if (e.key === "Enter") pwGo(); });
}
