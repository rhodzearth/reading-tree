// ============================================================
// PLACES DROPDOWNS (create account: country list, then the cities of that country)
// Lists come from the "Places" tab of your sheet through getCountries() / getCities() in Code.gs.
// "Other (type it)" lets a reader type a place that is not in the list.
// ============================================================
function fillSelect(sel, items, placeholder, withOther) { // rebuilds a dropdown: placeholder, the items, then "Other"
sel.innerHTML = "";
var first = document.createElement("option"); first.value = ""; first.textContent = placeholder; sel.appendChild(first);
items.forEach(function (t) { var o = document.createElement("option"); o.value = t; o.textContent = t; sel.appendChild(o); });
if (withOther) { var x = document.createElement("option"); x.value = "__other__"; x.textContent = "Other (type it)"; sel.appendChild(x); }
}
function pick(selId, otherId) { // the chosen value, or what was typed under "Other"
var v = $(selId).value;
return v === "__other__" ? $(otherId).value : v;
}
function onCity() { $("aCityOther").style.display = $("aCity").value === "__other__" ? "" : "none"; }
function onCountry() { // a country was chosen: load its cities
var v = $("aCountry").value, cs = $("aCity");
$("aCountryOther").style.display = v === "__other__" ? "" : "none";
if (v === "__other__") { fillSelect(cs, [], "Type your city below", true); cs.value = "__other__"; cs.disabled = true; onCity(); return; }
if (!v) { fillSelect(cs, [], "Choose a country first", false); cs.disabled = true; onCity(); return; }
fillSelect(cs, [], "Loading cities...", false); cs.disabled = true;
function done(list) { fillSelect(cs, list || [], "Select your city", true); cs.disabled = false; onCity(); }
call("getCities", [v], done, function () { done([]); });
}
function initPlaces() {
$("aCountry").onchange = onCountry;
$("aCity").onchange = onCity;
function done(list) {
fillSelect($("aCountry"), list || [], "Select your country", true);
if (!list || !list.length) $("aCountry").value = "__other__"; // no list available: let the reader type it
onCountry();
}
call("getCountries", [], done, function () { done([]); });
}
