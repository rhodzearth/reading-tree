// ############################################################################
// JsShop.html - THE SHOP: spend fruits from the basket (generic, add new things to buy here)
// shopAsk() shows the price and asks; shopBuy() calls the server (Shop.gs). Highlighter colors use it now; any new item can use the same two functions.
// ############################################################################

// ============================================================
// SHOP (spend fruits from the basket on things like highlighter colors)
// Every purchase goes through shopAsk() (shows the price and asks) and shopBuy() (the server function authBuyItem in Shop.gs).
// TO ADD SOMETHING NEW TO BUY LATER: add it to SHOP_ITEMS in Shop.gs, then call
// shopAsk(someBoxElement, "Item name", "item-id", function () { ...what to do after it is bought... })
// from the screen of your new feature. The reader's owned items are in owned[], prices in shopPrices{} (both come from the server).
// ============================================================
var colors = ["yellow"], owned = [], hlPrice = 50, shopPrices = {}; // what this reader owns (filled in by applyState)
function shopPriceOf(id) { return shopPrices[id] || hlPrice; }
function ownsItem(id) { return owned.indexOf(id) >= 0; }
function shopAsk(box, name, id, afterBuy) { // shows "Unlock X for N fruits?" inside box (or explains why it is not possible yet)
var price = shopPriceOf(id);
box.textContent = ""; box.style.display = "block";
if (tokens < price) {
box.appendChild(document.createTextNode("\uD83D\uDD12 " + name + " costs " + price + " fruits. Your basket has " + tokens + ". Harvest more fruit from your tree to unlock it. "));
var ok = document.createElement("button"); ok.className = "alt"; ok.textContent = "OK"; ok.onclick = function () { box.style.display = "none"; }; box.appendChild(ok); return;
}
box.appendChild(document.createTextNode("Unlock " + name + " for " + price + " fruits? Your basket: " + tokens + ". "));
var yes = document.createElement("button"); yes.textContent = "Unlock"; yes.onclick = function () { shopBuy(id, name, box, afterBuy); };
var no = document.createElement("button"); no.className = "alt"; no.textContent = "Not now"; no.onclick = function () { box.style.display = "none"; };
box.appendChild(yes); box.appendChild(no);
}
// ====== EXACT REPLACEMENT FOR shopBuy in JsShop.html ======

function shopBuy(id, name, box, afterBuy) { 
// 3. Loading notification
box.textContent = "Purchasing " + name + "...";
box.style.display = "block";
toast("🛍️ Purchasing " + name + "...");

call("authBuyItem", [TOKEN, id], function (r) {
var price = shopPriceOf(id);
applyState(r.state); 
show(); 
box.style.display = "none";
toast("🎨 Unlocked " + name + " (-" + price + " fruits)");
if (afterBuy) afterBuy();
}, function (m) { 
box.textContent = m; 
box.style.display = "block"; 
toast("Purchase failed: " + m);
if (/log in/i.test(m)) logout(); 
});
}
