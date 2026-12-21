// ############################################################################
// JsPreview.html - PREVIEW ONLY: a fake server so the page can be tried outside Apps Script
// Used only when the page is NOT running inside Apps Script (for example in a preview). In your deployed web app it is never used,
// so you may keep it or delete it. Cut this file out and you lose only the preview feature.
// ############################################################################

function demoCall(name, a, ok, bad) { // PREVIEW ONLY: a fake server so the screens can be tried
setTimeout(function () {
try {
var db = JSON.parse(localStorage.getItem("demoReaders") || "{}"), d = a[0] || {}, key = String(d.username || "").trim().toLowerCase(), u;
function who(t) { var x = db[String(t).replace("demo:", "")]; if (!x) throw new Error("Please log in again."); return x; }
function put() { localStorage.setItem("demoReaders", JSON.stringify(db)); }
var CD = 60000; // the preview uses a 1 minute rest instead of 24 hours so it can be tried quickly
function stOf(x) {
var p = x.progress || 0, cur = p, curWait = 0, ready = "", i, left, best = 0, bestLeft = Infinity, pos = x.pos >= 0 ? x.pos : 0;
for (i = 0; i < CHAPTERS; i++) { left = x.stamps && x.stamps[i] ? x.stamps[i] + CD - Date.now() : 0; ready += left <= 0 ? "1" : "0"; }
if (p === CHAPTERS) { // continue from the bookmark, in book order, at the first chapter that is ready
for (var k = 0; k < CHAPTERS; k++) { i = (pos + k) % CHAPTERS; left = x.stamps && x.stamps[i] ? x.stamps[i] + CD - Date.now() : 0; if (left <= 0) { best = i; bestLeft = 0; break; } if (left < bestLeft) { bestLeft = left; best = i; } }
cur = best; curWait = bestLeft > 0 ? Math.ceil(bestLeft / 1000) : 0;
}
return { id: "R-DEMO" + String(x.username).slice(0, 4).toUpperCase(), username: x.username, progress: p, fruits: x.fruits || 0, tokens: x.tokens || 0, round: 1, ready: ready, cur: cur, curWait: curWait, giftLeft: 100 - (x.giftDay === new Date().toISOString().slice(0, 10) ? (x.giftUsed || 0) : 0), night: !!x.night, mustChange: !!x.mustChange, colors: ["yellow"].concat(x.colors || []), owned: (x.colors || []).slice(), hlPrice: 50, shopPrices: { mint: 50, sky: 50, rose: 50, peach: 50, lavender: 50, coral: 50, lime: 50, aqua: 50, sand: 50, slate: 50, ruby: 50 } };
}
function elig(x, i) { return (x.progress || 0) < CHAPTERS ? i === (x.progress || 0) : !(x.stamps && x.stamps[i] && Date.now() < x.stamps[i] + CD); }
if (name === "authSignup") {
if (!/^[A-Za-z0-9_.-]{3,20}$/.test(String(d.username).trim())) throw new Error("Username must be 3-20 characters: letters, numbers, dot, dash or underscore.");
if (String(d.password).length < 6) throw new Error("Password must be at least 6 characters.");
if (d.agree !== true) throw new Error("Please tick the box to accept the About & privacy notice.");
if (!d.country || !d.city) throw new Error("Please enter your country and city.");
if (db[key]) throw new Error("Username already exists. Please try creating again with a different username.");
db[key] = { username: String(d.username).trim(), pw: d.password, progress: key.indexOf("demo238") === 0 ? 238 : 0, fruits: 0, tokens: 0, stamps: {}, night: false }; put();
return ok({ token: "demo:" + key, state: stOf(db[key]) });
}
if (name === "authLogin") { u = db[key]; if (!u || u.pw !== d.password) throw new Error("Wrong username or password."); return ok({ token: "demo:" + key, state: stOf(u) }); }
if (name === "authState") return ok(stOf(who(a[0])));
if (name === "authSave") { u = who(a[0]); u.night = a[1].night; put(); return ok(true); }
if (name === "authStart") { // the preview uses a 12 second chapter so the check can be tried quickly
u = who(a[0]); var i = a[1], e = elig(u, i);
if (e && (!u.sess || u.sess.i !== i)) { u.sess = { i: i, t0: Date.now() }; put(); }
var w = (!e && (u.progress || 0) === CHAPTERS && u.stamps && u.stamps[i]) ? Math.max(0, Math.ceil((u.stamps[i] + CD - Date.now()) / 1000)) : 0;
return ok({ eligible: e, need: 12, words: 100, wait: w, reward: 6 });
}
if (name === "authComplete") {
u = who(a[0]); var j = a[1];
if (!elig(u, j)) throw new Error("This chapter is not your current reading chapter, so it cannot grow your tree.");
if (!u.sess || u.sess.i !== j) throw new Error("Please open the chapter and read it first.");
var left = Math.ceil(12 - (Date.now() - u.sess.t0) / 1000);
if (left > 0) throw new Error("Please keep reading - about " + left + " more seconds are needed on this chapter.");
var res = { grew: false, fruit: false, roundDone: false };
if ((u.progress || 0) < CHAPTERS) { u.progress = (u.progress || 0) + 1; res.grew = true; }
else { u.stamps = u.stamps || {}; u.stamps[j] = Date.now(); u.fruits = (u.fruits || 0) + 6; res.fruit = true; res.fruits = 6; u.pos = (j + 1) % CHAPTERS; }
u.sess = null; put(); return ok({ state: stOf(u), result: res });
}
if (name === "authSetLanguage") { u = who(a[0]); u.lang = a[1]; put(); var sx = stOf(u); sx.lang = u.lang; return ok({ state: sx }); }
if (name === "authHarvest") {
u = who(a[0]); if (!(u.fruits > 0)) throw new Error("There are no fruits to harvest yet.");
var n = u.fruits; u.tokens = (u.tokens || 0) + n; u.fruits = 0; put(); return ok({ state: stOf(u), harvested: n });
}
if (name === "authChapter") { who(a[0]); return ok([]); }
if (name === "authNotes") { u = who(a[0]); var nm = (u.notes && u.notes[a[1]]) || {}; return ok(Object.keys(nm).map(function (v) { return { v: Number(v), c: nm[v].c, n: nm[v].n }; })); }
if (name === "authSaveNote") {
u = who(a[0]); var cc = String(a[3] || ""), nn = String(a[4] || "").trim();
if (cc && stOf(u).colors.indexOf(cc) < 0) throw new Error("You have not unlocked that color yet.");
if (nn.length > 500) throw new Error("A note can have up to 500 characters.");
u.notes = u.notes || {}; var cm = u.notes[a[1]] = u.notes[a[1]] || {};
if (!cc && !nn) delete cm[a[2]]; else cm[a[2]] = { c: cc, n: nn };
put(); return ok({ v: Number(a[2]), c: cc, n: nn });
}
if (name === "authBuyColor" || name === "authBuyItem") {
u = who(a[0]); var cid = String(a[1] || "");
if (["mint", "sky", "rose", "peach", "lavender", "coral", "lime", "aqua", "sand", "slate", "ruby"].indexOf(cid) < 0) throw new Error("That color is not for sale.");
if (stOf(u).colors.indexOf(cid) >= 0) throw new Error("You already own that color.");
if ((u.tokens || 0) < 50) throw new Error("A color costs 50 fruits. You have " + (u.tokens || 0) + " in your basket.");
u.tokens -= 50; u.colors = (u.colors || []).concat(cid); put(); return ok({ state: stOf(u) });
}
if (name === "authLookup") {
u = who(a[0]); var tid = String(a[1] || "").trim().toUpperCase(), found = null;
for (var kk in db) if (stOf(db[kk]).id === tid) found = db[kk];
if (!found) throw new Error("No reader has that ID. Please check it and try again.");
if (found === u) throw new Error("That is your own ID. Please enter another reader's ID.");
return ok({ id: tid, username: found.username });
}
if (name === "authGift") {
u = who(a[0]); var gid = String(a[1] || "").trim().toUpperCase(), amt = Number(a[2]), rec = null, gk;
for (gk in db) if (stOf(db[gk]).id === gid) rec = db[gk];
if (!(amt >= 1) || amt % 1 !== 0) throw new Error("Please enter a whole number of fruits, 1 or more.");
if (!rec) throw new Error("No reader has that ID.");
if (rec === u) throw new Error("You cannot gift fruits to yourself.");
if (amt > (u.tokens || 0)) throw new Error("You only have " + (u.tokens || 0) + " fruits in your basket.");
var day = new Date().toISOString().slice(0, 10), usedToday = u.giftDay === day ? u.giftUsed : 0;
if (amt > 100 - usedToday) throw new Error("The daily gift limit is 100 fruits. You can gift " + (100 - usedToday) + " more today.");
u.tokens -= amt; rec.tokens = (rec.tokens || 0) + amt; u.giftDay = day; u.giftUsed = usedToday + amt; put();
return ok({ state: stOf(u), gifted: amt, to: rec.username });
}
if (name === "authChangePassword") { u = who(a[0]); if (u.pw !== a[1]) throw new Error("Your current password is not correct."); if (String(a[2]).length < 6) throw new Error("The new password must be at least 6 characters."); u.pw = a[2]; u.mustChange = false; put(); return ok(true); }
if (name === "getCountries") return ok(["Japan", "Philippines", "United States"]);
if (name === "getCities") return ok(({ "Philippines": ["Cebu City", "Davao City", "Manila", "Quezon City"], "United States": ["Los Angeles", "New York", "Salt Lake City"], "Japan": ["Osaka", "Tokyo"] })[a[0]] || []);
} catch (e) { bad(e.message); }
}, 60);
}
