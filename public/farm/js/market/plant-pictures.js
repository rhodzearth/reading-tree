// ===== PLANT PICTURES (front end only) =====
// Ready-made PNGs in farm/img/plants/<id>.png replace the code-drawn plants.
// Needs PIC_SET from farm/js/market/plant-list.js. Loads after crops-art.js,
// realistic-icons.js and trees-art.js, and before core/99-boot.js.
var PIC_CACHE = {};        // id -> Image (made once, then reused), or null
var PIC_CACHE_E = {};      // id -> Image of a FRUITLESS tree (growing stage), or null
var PIC_FIELD_H = 30;      // crop picture height on the field (tune here)
var PIC_TREE_H = 190;      // tree height on the FARM FIELD and in the JUNGLE, about barn height (tune here)
var PIC_TREE_CARD_H = 60;  // tree height inside market/barn CARDS (thumbnails) - keep the small look
var PIC_TREE_CARD = false; // true only while a market/barn card bake runs (set by the sprite wrapper below)

// the 50 fruit trees: each has <id>.png (with fruit) and <id>_empty.png (no fruit yet)
var PIC_TREE = {"apple":1,"orange":1,"lemon":1,"cherry":1,"pear":1,"peach":1,"plum":1,"mango":1,"banana":1,"calamansi":1,"guava":1,"papaya":1,"avocado":1,"pomegranate":1,"lychee":1,"fig":1,"coconut":1,"jackfruit":1,"rambutan":1,"durian":1,"kumquat":1,"lime":1,"tangerine":1,"grapefruit":1,"mulberry":1,"apricot":1,"nectarine":1,"loquat":1,"persimmon":1,"acerola":1,"kamias":1,"quince":1,"pomelo":1,"jujube":1,"santol":1,"crabapple":1,"starfruit":1,"longan":1,"tamarind":1,"chico":1,"olive":1,"atis":1,"soursop":1,"mangosteen":1,"date":1,"almond":1,"walnut":1,"cashew":1,"chestnut":1,"breadfruit":1};

// Clear the caches that already baked in a code-drawn picture, then repaint.
// Runs once per picture that finishes loading (NOT every frame).
var PIC_QUIET = false;          // true while the loading bar preloads pictures
var PIC_HOLD = [];              // keeps the preloaded fish and farmer pictures in memory
function picFlush(noDraw) {
  if (PIC_QUIET) return;        // no cache clearing while preloading (one clear at the end)
  if (window.CSPR) { CSPR = {}; CSPRN = 0; }   // field crop sprites (plantS)
  if (window.SPR) { SPR = {}; SPRN = 0; }      // field item/tree sprites
  if (window.MTH) MTH = {};                    // market thumbnails
  if (window.INVC) INVC = {};                  // barn thumbnails
  if (window.CI) CI = {};                      // seed-chip icons
  if (!noDraw && window.drawAll) drawAll();
}

function picGet(id) {
  var im = PIC_CACHE[id];
  if (im !== undefined) return im;
  if (!PIC_SET[id]) { PIC_CACHE[id] = null; return null; }
  im = new Image();
  im.onload = function () { picFlush(); };
  im.onerror = function () { PIC_CACHE[id] = null; };
  im.src = "farm/img/plants/" + id + ".png";
  PIC_CACHE[id] = im;
  return im;
}

function picReady(id) {
  var im = picGet(id);
  return !!(im && im.complete && im.naturalWidth > 0);
}

// The fruitless ("still growing, nothing to harvest yet") tree picture.
function picGetE(id) {
  var im = PIC_CACHE_E[id];
  if (im !== undefined) return im;
  if (!PIC_TREE[id]) { PIC_CACHE_E[id] = null; return null; }
  im = new Image();
  im.onload = function () { picFlush(); };
  im.onerror = function () { PIC_CACHE_E[id] = null; };
  im.src = "farm/img/plants/" + id + "_empty.png";
  PIC_CACHE_E[id] = im;
  return im;
}

// HTML for market and barn cards: the picture, or the old emoji if not loaded yet
function picIcon(c) {
  return picReady(c.id)
    ? "<img src='farm/img/plants/" + c.id + ".png' style='width:34px;height:34px;object-fit:contain;display:block;margin:0 auto'>"
    : c.icon;
}

// --- icons (market, barn, seed chips) ---
(function () {
  if (typeof iconOf !== "function") return;
  var _oldIcon = iconOf;
  iconOf = function (c) { return picReady(c.id) ? picIcon(c) : _oldIcon(c); };
})();

// --- ALL crops on the field ---
// plant0() is the real per-plant drawer: the NEWC ids go through newCrop2/newCrop,
// but tomato/corn/pumpkin/watermelon/eggplant/strawberry are drawn inline inside it.
// Wrapping plant0 covers every crop; newCrop/newCrop2 below stay as fallbacks.
// The picture is only used once the plant is RIPE; while it grows we keep the
// original code-drawn plant so its growth stages are still shown.
(function () {
  if (typeof plant0 !== "function") return;
  var _oldPlant0 = plant0;
  plant0 = function (id, q, pr, ripe, t) {
    if (ripe && picReady(id)) {
      var H = PIC_FIELD_H;
      X.drawImage(PIC_CACHE[id], q[0] - H / 2, q[1] - H * 0.85, H, H);
      return;
    }
    return _oldPlant0.apply(this, arguments);
  };
})();

// --- crops on the field (kept as the instruction's fallback) ---
(function () {
  if (typeof newCrop !== "function") return;
  var _oldCrop = newCrop;
  newCrop = function (id, x, y, pr, ripe, w, s) {
    if (ripe && picReady(id)) {
      var H = PIC_FIELD_H * (s || 1);
      X.drawImage(PIC_CACHE[id], x - H / 2, y - H * 0.85, H, H);
      return;
    }
    return _oldCrop.apply(this, arguments);
  };
})();

(function () {
  if (typeof newCrop2 !== "function") return;
  var _oldCrop2 = newCrop2;
  newCrop2 = function (id, x, y, pr, ripe, w, s) {
    if (ripe && picReady(id)) {
      var H = PIC_FIELD_H * (s || 1);
      X.drawImage(PIC_CACHE[id], x - H / 2, y - H * 0.85, H, H);
      return true;
    }
    return _oldCrop2.apply(this, arguments);
  };
})();

// --- fruit trees on the map ---
// Trees are baked by sprite() -> ftree(p, s, k, stage). stage 0 = blossoms,
// stage 1 = small unripe fruit, stage 2 = ripe / ready to harvest.
// Growing tree  -> fruitless picture (<id>_empty.png)
// Ready tree    -> picture with fruit  (<id>.png)
(function () {
  if (typeof ftree !== "function") return;
  var _oldTree = ftree;
  function treeImg(k, stage) {
    var im = (stage === 2) ? picGet(k) : picGetE(k);
    if (im && im.complete && im.naturalWidth > 0) return im;
    im = (stage === 2) ? picGetE(k) : picGet(k);   // fall back to the other picture
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }
  ftree = function (p, s, k, stage) {
    var im = treeImg(k, stage);
    if (im) {
      // Big on the farm field and in the jungle; small inside market/barn CARDS.
      var H = (PIC_TREE_CARD ? PIC_TREE_CARD_H : PIC_TREE_H) * (s / 32);
            // soft shadow to the bottom-right on the ground (field only, cached with the sprite)
      if (typeof SHC !== "undefined" && SHC) {
        var rx1 = H * 0.42, ry1 = H * 0.2;    // outer soft part
        var rx2 = H * 0.28, ry2 = H * 0.13;   // darker core
        SHC.push([130 + H * 0.22 - rx1 * 0.35, 170 + H * 0.06, rx1, ry1, 0.10]);
        SHC.push([130 + H * 0.22 - rx2 * 0.35, 170 + H * 0.06, rx2, ry2, 0.22]);
      }
      X.drawImage(im, p[0] - H / 2, p[1] - H * 0.9, H, H);
      return;
    }
    return _oldTree.apply(this, arguments);
  };
})();
// The market and barn CARDS bake the tree through sprite(...,nc=1); the farm
// field uses sprite(...,nc undefined). Flip PIC_TREE_CARD around the card bake
// so only the field/jungle gets the big tree, the cards keep the small look.
(function () {
  if (typeof sprite !== "function") return;
  var _oldSprite = sprite;
  sprite = function (kind, dpr, stage, nc) {
    if (!nc) return _oldSprite(kind, dpr, stage, nc);
    var was = PIC_TREE_CARD;
    PIC_TREE_CARD = true;
    try { return _oldSprite(kind, dpr, stage, nc); }
    finally { PIC_TREE_CARD = was; }
  };
})();
// ===== PRELOAD (runs under the loading bar, before the farm is shown) =====
// Loads all plant PNGs, the fruitless tree PNGs, fish PNGs and farmer pictures,
// so the market, barn and field draw pictures from the first frame.
// onStep(0..1) moves the bar. done() runs when everything has loaded, or after 8 seconds.
function picPreloadAll(onStep, done) {
  var ids = Object.keys(PIC_SET), trees = Object.keys(PIC_TREE), extra = [], i, total, got = 0, fin = false, tm;
  function finish() {
    if (fin) return;
    fin = true; clearTimeout(tm);
    PIC_QUIET = false;
    picFlush(true);             // clear the caches once; the page is drawn next
    done();
  }
  function step() {
    if (fin) return;
    got++;
    if (onStep) onStep(got / total);
    if (got >= total) finish();
  }
  function wait(im) {
    if (!im || im.complete) { step(); return; }
    im.addEventListener("load", step);
    im.addEventListener("error", step);
  }
  for (i = 1; i <= 74; i++) extra.push("farm/img/fish/f" + (i < 10 ? "0" : "") + i + ".png");
  extra.push("farm/img/farmer_m.png", "farm/img/farmer_f.png",
             "farm/img/farmer_m_avatar.png", "farm/img/farmer_f_avatar.png");
  total = ids.length + trees.length + extra.length;
  tm = setTimeout(finish, 8000);
  PIC_QUIET = true;
  ids.forEach(function (id) { wait(picGet(id)); });      // plants (cached by picGet)
  trees.forEach(function (id) { wait(picGetE(id)); });   // fruitless trees (growing stage)
  extra.forEach(function (u) {                            // fish and farmer pictures
    var im = new Image();
    PIC_HOLD.push(im);
    im.src = u;
    wait(im);
  });
}
