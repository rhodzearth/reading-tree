// ============================================================
// AUDIO: reads the open chapter aloud (free, uses the browser voices)
// Loads AFTER reader.js and state.js, and BEFORE start.js.
// Wraps only loadReader() and logout() to stop the voice; behaviour is otherwise unchanged.
// Reads ONE verse at a time: after a verse finishes it pauses and waits for the reader
// to scroll the text before it reads the next verse.
// English only (the buttons hide for other languages) and the last verse read is remembered,
// so a page refresh carries on from the same place the reading panel restores to.
// ============================================================
(function () {
  var synth = window.speechSynthesis, Ut = window.SpeechSynthesisUtterance;
  if (!synth || !Ut) return; // this browser cannot speak: no audio buttons are shown

  var voices = [], gender = "female", playing = false, awaitScroll = false, waitAt = 0;
  var paras = [], pos = 0, audioChap = -1, gen = 0, hl = null, waitTimer = 0;
  var playBtn = null, voiceBtn = null;
    // ---------- recorded MP3 voice (falls back to the browser voice) ----------
  var clip = new Audio(), clipTimer = 0, badClips = {};
  clip.preload = "none"; // nothing downloads until Play is pressed

  function clipUrl(title) { // "1 Nephi 1" -> 1_Nephi_01_from_verse_1.mp3
    var file = title.replace(/ (\d+)$/, function (_, c) { return "_" + ("0" + c).slice(-2); }).replace(/ /g, "_");
    return AUDIO_BASE + encodeURIComponent(file.replace(/_/g, " ") + " from verse 1.mp3");
  }
  function stopClip() {
    clearInterval(clipTimer);
    clip.onended = clip.onerror = clip.onloadedmetadata = null;
    clip.pause();
  }
  // Plays the verse on screen from the MP3. Returns false if this verse has no recording.
  function playClip(g) {
    var times = typeof AUDIO_TIMES !== "undefined" && ITEMS[audioChap] && AUDIO_TIMES[ITEMS[audioChap].t];
    var m = paras[pos].textContent.match(/^\s*(\d+)\s/);
    if (!times || !m) return false;
    var start = times[m[1] - 1], end = times[m[1]], url = clipUrl(ITEMS[audioChap].t);
    if (start === undefined || badClips[url]) return false;

    function done() { // same rules as the browser voice
      stopClip();
      if (g !== gen) return;
      pos++; speakNext();
    }
    function fail() { // MP3 missing or blocked: use the browser voice instead
      stopClip();
      if (g !== gen) return;
      badClips[url] = true;
      speakNext();
    }
    stopClip();
    if (clip.getAttribute("src") !== url) clip.src = url;
    clip.onloadedmetadata = function () { clip.currentTime = start; };
    if (Math.abs(clip.currentTime - start) > 0.3) clip.currentTime = start;
    clip.onended = done;
    clip.onerror = fail;
    var p = clip.play();
    if (p) p.catch(function (e) {
      if (g !== gen || e.name === "AbortError") return;
      if (e.name === "NotAllowedError") stopAudio(); else fail();
    });
    if (end !== undefined) clipTimer = setInterval(function () { if (clip.currentTime >= end) done(); }, 50);
    return true;
  }

  try { gender = localStorage.getItem("treeVoice") === "male" ? "male" : "female"; } catch (e) {}

  function loadVoices() { voices = synth.getVoices() || []; }
  loadVoices();
  synth.onvoiceschanged = loadVoices;

  var FEMALE_RE = /female|aria|jenny|michelle|\bana\b|sara|emma|\bava\b|samantha|zira|hazel|libby|sonia|natasha|clara/i;
  var MALE_RE = /\bmale\b|guy|davis|andrew|brian|christopher|eric|roger|steffan|ryan|david|\bmark\b/i;
  function isFemale(n) { return FEMALE_RE.test(n); }
  function isMale(n) { return !FEMALE_RE.test(n) && MALE_RE.test(n); }

  // Picks the most natural free English voice: Edge "Natural" and "Online" voices first, then Google voices.
  function pickVoice() {
    var best = null, bestScore = -1;
    voices.forEach(function (v) {
      if (!/^en/i.test(v.lang || "")) return;
      var n = v.name || "", s = 0;
      if (/natural/i.test(n)) s += 6;
      if (/online/i.test(n)) s += 3;
      if (/google/i.test(n)) s += 2;
      if (gender === "male" ? isMale(n) : isFemale(n)) s += 5;
      if (s > bestScore) { best = v; bestScore = s; }
    });
    return best;
  }

  function mark() {
    if (hl) hl.style.background = "";
    hl = paras[pos] || null;
    if (hl) hl.style.background = "rgba(212,175,55,.22)";
  }

  // ---------- remembering where the voice was (so a refresh carries on) ----------
  function savePos() {
    try { localStorage.setItem("treeAudio", JSON.stringify({ c: audioChap, p: pos })); } catch (e) {}
  }
  function resumePos(chap) {
    var s = null;
    try { s = JSON.parse(localStorage.getItem("treeAudio") || "null"); } catch (e) {}
    if (s && s.c === chap && typeof s.p === "number" && s.p >= 0) return s.p | 0; // the verse this chapter was left on
    try { // nothing saved for this chapter yet: start where the reading panel stopped
      if (typeof RC !== "undefined" && typeof rcFirstOpen === "function" && RC.idx === chap && RC.paras && RC.paras.length) {
        var o = rcFirstOpen();
        if (o > 0) return o;
      }
    } catch (e) {}
    return 0;
  }

  // ---------- following the yellow rail ----------
  function railState() {
    if (typeof RC === "undefined") return "none";
    if (RC_JUST === audioChap) return "done"; // rail reached the bottom
    if (RC.idx !== audioChap) return "none";
    if (!RC.ready) return RC.failed ? "none" : "wait";
    return RC.eligible ? "on" : "none"; // "none" = viewing only, there is no rail
  }
  function mayRead() { // never read past the verse where the rail is
    var s = railState();
    if (s === "wait") return false;
    if (s !== "on") return true;
    var o = rcFirstOpen();
    return o < 0 || RC.paras.indexOf(paras[pos]) <= o;
  }
  function onScreen() { // is the verse at "pos" shown on the reading panel (or already passed)?
    var b = $("rtext").getBoundingClientRect(), r = paras[pos].getBoundingClientRect();
    var bottom = Math.min(b.bottom, window.innerHeight);
    if (r.bottom <= bottom + 4) return true;
    return r.top <= b.top + 4; // a very tall verse whose start reached the top
  }
  function speakNext() {
    clearTimeout(waitTimer);
    if (!playing) return;
    while (pos < paras.length && !paras[pos].textContent.trim()) pos++;
    if (pos >= paras.length) { pos = 0; stopAudio(); return; } // end of chapter
    if (!mayRead() || !onScreen()) { awaitScroll = false; waitTimer = setTimeout(speakNext, 500); return; } // wait for the rail or a scroll
    awaitScroll = false;
    setPlayIcon();
    mark();
    savePos();
        if (playClip(gen)) return; // recorded MP3 first; browser voice if there is none
    var v = pickVoice(), g = gen;
    var u = new Ut(paras[pos].textContent.replace(/^\s*\d+\s+/, "")); // leave out the verse number so it reads smoothly
    if (v) u.voice = v;
    u.lang = v ? v.lang : "en-US";
    u.rate = 0.95;
    var realMale = !!v && isMale(v.name || ""); // is this truly a male voice?
    u.pitch = gender === "male" ? (realMale ? 0.9 : 0.65) : 1.05;
    u.onend = function () {
      if (g !== gen) return;
      if (railState() !== "none") { pos++; speakNext(); return; } // follow the rail
      awaitScroll = true; // viewing only: hold here until the reader scrolls
      waitAt = Date.now();
      setPlayIcon();
    };
    u.onerror = function (e) {
      if (g === gen && e.error !== "interrupted" && e.error !== "canceled") { pos++; speakNext(); }
    };
    synth.speak(u);
  }

  // The next verse is read only once the reader scrolls the text (a short guard ignores
  // any leftover scroll motion from just before the verse ended).
  function onScroll() {
    if (playing && awaitScroll && Date.now() - waitAt > 300) { pos++; speakNext(); }
  }

  function setPlayIcon() {
    if (!playBtn) return;
    playBtn.textContent = playing ? "\u23F8" : "\uD83D\uDD0A";
    playBtn.title = !playing ? "Listen to this chapter" : (awaitScroll ? "Scroll the text down to read on (tap to stop)" : "Pause reading");
    playBtn.setAttribute("aria-label", playBtn.title);
  }
  function setVoiceIcon() {
    if (!voiceBtn) return;
    voiceBtn.textContent = gender === "male" ? "\u2642" : "\u2640";
    voiceBtn.title = "Voice: " + gender + " (tap to change)";
    voiceBtn.setAttribute("aria-label", voiceBtn.title);
  }
  // The audio is English only: the buttons are hidden and the voice is stopped for any other language.
  function syncAudioAvailability() {
    var ok = LANG === "eng";
    if (playBtn) playBtn.style.display = ok ? "" : "none";
    if (voiceBtn) voiceBtn.style.display = ok ? "" : "none";
    var bar = $("audioBar");
    if (bar) bar.style.display = ok ? "" : "none";
    if (!ok && playing) stopAudio();
  }

  function startAudio() {
    if (LANG !== "eng") return; // audio is English only
    var box = $("rtext");
    if (!box) return;
    if (audioChap !== viewIdx) { audioChap = viewIdx; pos = resumePos(viewIdx); } // new chapter: carry on from the saved verse
    paras = Array.prototype.filter.call(box.querySelectorAll("p"), function (p) {
      return !p.classList.contains("note") && p.textContent !== "Loading...";
    });
    if (!paras.length) return;
    if (pos < 0 || pos >= paras.length) pos = 0;
        if (railState() === "on") { // do not start below the rail
      var o = rcFirstOpen(), k = o < 0 ? -1 : paras.indexOf(RC.paras[o]);
      if (k >= 0 && pos > k) pos = k;
    }
        while (pos > 0 && !onScreen()) pos--; // start from a verse you can see
    playing = true; awaitScroll = false; gen++;
    try { synth.cancel(); } catch (e) {}
    speakNext();
  }

  function stopAudio() {
    playing = false; awaitScroll = false; gen++;
    clearTimeout(waitTimer);
        stopClip();
    try { synth.cancel(); } catch (e) {}
    if (hl) { hl.style.background = ""; hl = null; }
    setPlayIcon();
  }

  function toggleVoice() {
    gender = gender === "male" ? "female" : "male";
    try { localStorage.setItem("treeVoice", gender); } catch (e) {}
    setVoiceIcon();
    if (playing) { stopAudio(); startAudio(); } // restart the current paragraph with the new voice
  }

  function build() {
    var night = $("night");
    if (!night || !night.parentNode) return;

    var bar = document.createElement("div");
    bar.id = "audioBar";

    playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.id = "audioPlay";
    playBtn.onclick = function () { if (playing) stopAudio(); else startAudio(); };

    voiceBtn = document.createElement("button");
    voiceBtn.type = "button";
    voiceBtn.id = "audioVoice";
    voiceBtn.onclick = toggleVoice;

    bar.appendChild(playBtn);
    bar.appendChild(voiceBtn);
    $("fruitbar").appendChild(bar); // right after the Harvest button
    setPlayIcon();
    setVoiceIcon();
    syncAudioAvailability();

    $("rtext").addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", stopAudio);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stopAudio(); });
  }

  // STEP 3 WRAPPERS: stop the voice when another chapter opens or the reader logs out.
  // loadReader() also runs when the language changes, so the English-only gate is refreshed here.
  var _loadReaderBase = loadReader;
  loadReader = function () {
    if (playing && viewIdx !== audioChap) stopAudio();
    syncAudioAvailability();
    return _loadReaderBase.apply(this, arguments);
  };
  var _logoutBase = logout;
  logout = function () {
    stopAudio();
    return _logoutBase.apply(this, arguments);
  };

  build();
})();