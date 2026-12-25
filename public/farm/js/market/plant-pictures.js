// ===== PLANT PICTURES (front end only) =====
// Ready-made PNGs in farm/img/plants/<id>.png replace the code-drawn plants.
// Needs PIC_SET from farm/js/market/plant-list.js. Loads after crops-art.js,
// realistic-icons.js and trees-art.js, and before core/99-boot.js.
var PIC_CACHE = {};        // id -> Image (made once, then reused), or null
var PIC_FIELD_H = 30;      // crop picture height on the field (tune here)
var PIC_TREE_H = 60;       // tree picture height on the field (tune here)

// Clear the caches that already baked in a code-drawn picture, then repaint.
// Runs once per picture that finishes loading (NOT every frame).
function picFlush() {
  if (window.CSPR) { CSPR = {}; CSPRN = 0; }   // field crop sprites (plantS)
  if (window.SPR) { SPR = {}; SPRN = 0; }      // field item/tree sprites
  if (window.MTH) MTH = {};                    // market thumbnails
  if (window.INVC) INVC = {};                  // barn thumbnails
  if (window.CI) CI = {};                      // seed-chip icons
  if (window.drawAll) drawAll();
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
(function () {
  if (typeof plant0 !== "function") return;
  var _oldPlant0 = plant0;
  plant0 = function (id, q, pr, ripe, t) {
    if (picReady(id)) {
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
    if (picReady(id)) {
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
    if (picReady(id)) {
      var H = PIC_FIELD_H * (s || 1);
      X.drawImage(PIC_CACHE[id], x - H / 2, y - H * 0.85, H, H);
      return true;
    }
    return _oldCrop2.apply(this, arguments);
  };
})();

// --- fruit trees on the map ---
// Trees are baked by sprite() -> ftree(p, s, k, stage). ftree makes the canopy
// with tree(p, ss, TP[k]) for the fruit kind k. Wrapping ftree replaces the
// whole tree picture (real parameter list is (p, s, k, stage), not (k, x, y)).
(function () {
  if (typeof ftree !== "function") return;
  var _oldTree = ftree;
  ftree = function (p, s, k, stage) {
    if (picReady(k)) {
      var H = PIC_TREE_H * (s / 32);
            // soft shadow to the bottom-right on the ground (field only, cached with the sprite)
      if (typeof SHC !== "undefined" && SHC) {
        var rx1 = H * 0.42, ry1 = H * 0.2;    // outer soft part
        var rx2 = H * 0.28, ry2 = H * 0.13;   // darker core
        SHC.push([130 + H * 0.22 - rx1 * 0.35, 170 + H * 0.06, rx1, ry1, 0.10]);
        SHC.push([130 + H * 0.22 - rx2 * 0.35, 170 + H * 0.06, rx2, ry2, 0.22]);
      }
      X.drawImage(PIC_CACHE[k], p[0] - H / 2, p[1] - H * 0.9, H, H);
      return;
    }
    return _oldTree.apply(this, arguments);
  };
})();
