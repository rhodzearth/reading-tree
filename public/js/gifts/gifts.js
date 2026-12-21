// ############################################################################
// JsGifts.html - GIFTS: send harvested fruits to another reader by ReaderID
// The Gift screen (step 1: ID + amount, step 2: confirm the username). The rules and the daily limit are enforced by the server (Gifts.gs).
// ############################################################################

// ============================================================
// GIFTS (send harvested fruits to another reader by ReaderID)
// 🎁 Gift button next to Harvest. Step 1: type the ReaderID and an amount. Step 2: confirm the username, then send.
// Gifts come only from the basket (tokens), up to the daily limit set in Code.gs (GIFT_DAILY_LIMIT). Gifts cannot be undone.
// Server functions: authLookup() and authGift() in Code.gs.
// ============================================================
var giftStep = 1, giftTarget = null;
function giftReset() { // back to step 1 with fresh numbers
giftStep = 1; giftTarget = null;
var most = Math.max(0, Math.min(tokens, giftLeft));
$("giftSub").textContent = "Your basket: " + tokens + " fruits. You can gift up to " + most + " now (" + giftLeft + " left of today's limit). Your ID is " + (myId || "?") + " - share it so others can gift you.";
$("giftForm").style.display = ""; $("giftConfirm").style.display = "none"; $("giftErr").textContent = "";
$("giftGo").textContent = "Continue"; $("giftGo").disabled = false; $("giftBack").textContent = "Cancel";
}
function openGift() { 
closeSettings(); // Auto-close settings modal when opening gift box
giftReset(); 
$("giftTo").value = ""; 
$("giftAmt").value = ""; 
$("gift").style.display = "flex"; 
}
function closeGift() { $("gift").style.display = "none"; }
function giftGo() {
var err = $("giftErr");
if (giftStep === 1) {
var to = $("giftTo").value.trim().toUpperCase(), n = Number($("giftAmt").value);
if (!to) { err.textContent = "Please type the Reader ID of the person you want to gift."; return; }
if (!(n >= 1) || n % 1 !== 0) { err.textContent = "Please enter a whole number of fruits, 1 or more."; return; }
if (n > tokens) { err.textContent = "You only have " + tokens + " fruits in your basket. Harvest your tree first."; return; }
if (n > giftLeft) { err.textContent = "The daily limit allows " + giftLeft + " more fruits today."; return; }
$("giftGo").disabled = true; err.textContent = "Checking the ID...";
call("authLookup", [TOKEN, to], function (r) {
giftTarget = { id: r.id, username: r.username, n: n }; giftStep = 2;
$("giftForm").style.display = "none"; $("giftConfirm").style.display = "";
$("giftConfirm").textContent = "Send " + n + " fruit" + (n === 1 ? "" : "s") + " to " + r.username + " (" + r.id + ")? A gift cannot be undone.";
$("giftGo").textContent = "Send gift"; $("giftGo").disabled = false; $("giftBack").textContent = "Back"; err.textContent = "";
}, function (m) { $("giftGo").disabled = false; err.textContent = m; if (/log in/i.test(m)) { closeGift(); logout(); } });
} else {
$("giftGo").disabled = true; err.textContent = "Sending...";
call("authGift", [TOKEN, giftTarget.id, giftTarget.n], function (r) {
applyState(r.state); show(); closeGift();
toast("\uD83C\uDF81 Sent " + r.gifted + " fruit" + (r.gifted === 1 ? "" : "s") + " to " + r.to);
}, function (m) { $("giftGo").disabled = false; err.textContent = m; if (/log in/i.test(m)) { closeGift(); logout(); } });
}
}
function giftBack() { if (giftStep === 2) giftReset(); else closeGift(); }
function initGift() {
$("giftBtn").onclick = openGift;
$("giftGo").onclick = giftGo;
$("giftBack").onclick = giftBack;
$("gift").addEventListener("keydown", function (e) { if (e.key === "Enter") giftGo(); });
}
