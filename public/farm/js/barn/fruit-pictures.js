// ===== FRUIT PICTURES (front end only) =====
// Barn "Fruits" cards show ready-made PNGs in farm/img/fruits/<id>.png instead of the code-drawn fruit.
// Loads AFTER farm/js/barn/barn-inventory.js (it wraps invIconURL). Nothing runs per frame:
// each picture is decoded once, its barn thumbnail is made once and cached in INVC, and
// the barn is redrawn at most once per burst of loads (150 ms debounce).
// Ids with no PNG (or an "unsure" one) keep the old code-drawn icon.
var FRUIT_PIC_SET = {"acerola":1,"almond":1,"apple":1,"apricot":1,"atis":1,"avocado":1,"banana":1,"breadfruit":1,"calamansi":1,"cashew":1,"cherry":1,"chestnut":1,"chico":1,"crabapple":1,"date":1,"durian":1,"fig":1,"grapefruit":1,"guava":1,"jackfruit":1,"jujube":1,"kamias":1,"kumquat":1,"lemon":1,"lime":1,"longan":1,"loquat":1,"lychee":1,"mango":1,"mangosteen":1,"mulberry":1,"nectarine":1,"olive":1,"orange":1,"papaya":1,"peach":1,"pear":1,"persimmon":1,"plum":1,"pomegranate":1,"pomelo":1,"quince":1,"rambutan":1,"santol":1,"soursop":1,"starfruit":1,"tamarind":1,"tangerine":1,"walnut":1};
var FRUIT_PIC = {};        // id -> Image (made once), or null when the id has no picture
var FRUIT_REDRAW_T = 0;    // debounce timer for the barn redraw

function fruitRedraw() {
  if (FRUIT_REDRAW_T) return;
  FRUIT_REDRAW_T = setTimeout(function () {
    FRUIT_REDRAW_T = 0;
    var b = document.getElementById("barnP");
    if (b && b.style.display === "block" && typeof renderInv === "function") renderInv();
  }, 150);
}

function fruitPicGet(id) {
  var im = FRUIT_PIC[id];
  if (im !== undefined) return im;
  if (!FRUIT_PIC_SET[id]) { FRUIT_PIC[id] = null; return null; }
  im = new Image();
  im.onload = function () {
    delete INVC["i:" + id];   // drop the old code-drawn thumbnail so the next draw uses the picture
    fruitRedraw();
  };
  im.onerror = function () { FRUIT_PIC[id] = null; };
  im.src = "farm/img/fruits/" + id + ".png";
  FRUIT_PIC[id] = im;
  return im;
}

// --- wrap invIconURL: fruit keys "i:<id>" use the picture when it is ready ---
(function () {
  if (typeof invIconURL !== "function") return;
  var _oldIcon = invIconURL;
  invIconURL = function (key) {
    var p = key.split(":");
    if (p[0] === "i" && FRUIT_PIC_SET[p[1]]) {
      if (INVC[key]) return INVC[key];
      var im = fruitPicGet(p[1]);
      if (im && im.complete && im.naturalWidth > 0) {
        var c = document.createElement("canvas"), g, s, w, h;
        c.width = c.height = 96;
        g = c.getContext("2d");
        s = Math.min(84 / im.naturalWidth, 84 / im.naturalHeight);
        w = im.naturalWidth * s; h = im.naturalHeight * s;
        g.drawImage(im, (96 - w) / 2, (96 - h) / 2 + 2, w, h);
        return INVC[key] = c.toDataURL();
      }
    }
    return _oldIcon.apply(this, arguments);   // not ready yet, or not a fruit: old art (redrawn on load)
  };
})();
