var SWIPE_RIGHT_IS_NEXT = false; // false = swipe LEFT goes to the next chapter, swipe RIGHT goes back. Set true to flip.
var SWIPE_MIN_X = 40;            // how far (in pixels) the finger must move sideways
var SWIPE_MAX_MS = 1500;         // slowest swipe that still counts (the old limit was 1000)
var swipeBusy = false, swipeTimer = 0;

function initSwipe() {
  if (window.__swipeReady) return; // never attach twice
  window.__swipeReady = true;
  var box = $("rtext"), x0 = 0, y0 = 0, t0 = 0, track = false;
  box.style.touchAction = "pan-y pinch-zoom";
  box.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { track = false; return; }
    var t = e.touches[0];
    x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); track = true;
  }, { passive: true });
  box.addEventListener("touchcancel", function () { track = false; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (!track) return;
    track = false;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t || !TOKEN) return;
    var dx = t.clientX - x0, dy = t.clientY - y0, ms = Date.now() - t0;
    if (Math.abs(dx) < SWIPE_MIN_X || Math.abs(dy) > Math.abs(dx) || ms > SWIPE_MAX_MS) return; // too short, mostly vertical, or too slow
    if (window.getSelection && String(window.getSelection()) !== "") return; // not while selecting text to highlight
    var next = SWIPE_RIGHT_IS_NEXT ? dx > 0 : dx < 0;
    goChapter(viewIdx + (next ? 1 : -1), next ? 1 : -1);
  }, { passive: true });
}

function goChapter(i, dir) { // dir: 1 = going forward, -1 = going back
  i = Math.max(0, Math.min(CHAPTERS - 1, i));
  if (i === viewIdx || swipeBusy) return;
  var box = $("rtext");
  if (!box.animate || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { view(i); return; }
  swipeBusy = true;
  clearTimeout(swipeTimer);
  swipeTimer = setTimeout(function () { // safety: whatever happens, unlock and clean up
    swipeBusy = false;
    if (box.getAnimations) box.getAnimations().forEach(function (a) { a.cancel(); });
  }, 700);
  var out = box.animate(
    [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(" + (-dir * 40) + "px)", opacity: 0 }],
    { duration: 110, easing: "ease-in", fill: "forwards" });
  var moved = false;
  function step2() {
    if (moved) return;
    moved = true;
    try { view(i); } catch (err) {} // even if something fails, the text is shown again below
    out.cancel();
    var inn = box.animate(
      [{ transform: "translateX(" + (dir * 40) + "px)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }],
      { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" });
    inn.onfinish = inn.oncancel = function () { swipeBusy = false; clearTimeout(swipeTimer); };
  }
  out.onfinish = step2;
  setTimeout(step2, 250); // if the animation never finishes (a laggy phone), continue anyway
}

initSwipe(); // starts the swipe feature
