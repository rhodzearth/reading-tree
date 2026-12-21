// ===== CHANGE USERNAME: Settings > Change username (step 1: type the new name, step 2: confirm) =====
var nmStep = 1, nmInfo = null, nmWanted = "";
function nmCurrent() { return $("whoName").textContent.replace(/^Reader:\s*/, ""); }
function nmDays(sec) { var d = Math.ceil(sec / 86400); return d + " day" + (d === 1 ? "" : "s"); }
function nmClose() { $("nameModal").style.display = "none"; }
function nmOpen() {
  closeSettings();
  nmStep = 1; nmInfo = null; nmWanted = "";
  $("nameForm").style.display = ""; $("nameConfirm").style.display = "none";
  $("nameNew").value = ""; $("nameErr").textContent = "";
  $("nameSub").textContent = "Loading...";
  $("nameGo").textContent = "Continue"; $("nameGo").disabled = true; $("nameBack").textContent = "Cancel";
  $("nameModal").style.display = "flex";
  call("authNameInfo", [TOKEN], function (r) {
    nmInfo = r;
    var t = "Current username: " + nmCurrent() + ". ";
    if (r.wait > 0) t += "You can change it again in " + nmDays(r.wait) + ".";
    else if (r.free) t += "Your first change is free. After that, each change costs " + 200 + " White Fruit and you must wait 6 months between changes.";
    else t += "This change costs " + r.cost + " White Fruit (your basket: " + tokens + "). After it, you must wait 6 months to change again.";
    $("nameSub").textContent = t;
    $("nameGo").disabled = r.wait > 0;
    if (r.wait <= 0 && r.cost > tokens) { $("nameErr").textContent = "Your basket has only " + tokens + " fruits. Harvest more to change your username."; $("nameGo").disabled = true; }
  }, function (m) { $("nameSub").textContent = m; if (/log in/i.test(m)) { nmClose(); logout(); } });
}
function nmGo() {
  var err = $("nameErr");
  if (!nmInfo) return;
  if (nmStep === 1) {
    var n = $("nameNew").value.trim();
    if (!/^[A-Za-z0-9_.-]{3,20}$/.test(n)) { err.textContent = "Username must be 3-20 characters: letters, numbers, dot, dash or underscore."; return; }
    if (n === nmCurrent()) { err.textContent = "That is already your username."; return; }
    if (nmInfo.cost > tokens) { err.textContent = "This change costs " + nmInfo.cost + " fruits. Your basket has " + tokens + "."; return; }
    nmWanted = n; nmStep = 2; err.textContent = "";
    $("nameForm").style.display = "none"; $("nameConfirm").style.display = "";
    $("nameConfirm").textContent = nmInfo.cost > 0
      ? "Change your username to \"" + n + "\" for " + nmInfo.cost + " White Fruit? You can change it again in 6 months."
      : "Change your username to \"" + n + "\"? This first change is free. Later changes cost 200 White Fruit and need a 6 month wait.";
    $("nameGo").textContent = "Confirm"; $("nameBack").textContent = "Back";
  } else {
    $("nameGo").disabled = true; err.textContent = "Saving...";
    call("authChangeUsername", [TOKEN, nmWanted], function (r) {
      applyState(r.state);
      $("whoName").textContent = "Reader: " + r.state.username;
      show(); nmClose();
      toast("\u2713 Username changed to " + r.state.username);
    }, function (m) {
      $("nameGo").disabled = false; err.textContent = m;
      if (/log in/i.test(m)) { nmClose(); logout(); }
    });
  }
}
function nmBack() {
  if (nmStep === 2) { // back to typing the name
    nmStep = 1; $("nameForm").style.display = ""; $("nameConfirm").style.display = "none";
    $("nameGo").textContent = "Continue"; $("nameBack").textContent = "Cancel"; $("nameErr").textContent = "";
  } else { nmClose(); openSettings(); }
}
$("chgUser").onclick = nmOpen;
$("nameGo").onclick = nmGo;
$("nameBack").onclick = nmBack;
$("nameModal").addEventListener("keydown", function (e) { if (e.key === "Enter" && !$("nameGo").disabled) nmGo(); });
