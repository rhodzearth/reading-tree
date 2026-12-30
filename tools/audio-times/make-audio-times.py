#!/usr/bin/env python3
"""
make-audio-times.py  -  LOCAL TOOL ONLY. It is NOT part of the web app and is
never deployed (Vercel only serves the public/ folder).

WHAT IT DOES
  Uses OpenAI Whisper (via faster-whisper) to find the second where each verse
  starts inside a whole-chapter MP3, then adds the line
      "Book Chapter": [v1, v2, v3, ...],
  to public/js/reader/audio-times.js so the recorded voice can play verse by
  verse in public/js/reader/audio.js.

WHAT IT READS (all inside the repo)
  public/js/config.js              -> SUPABASE_URL (to download the MP3s)
  public/js/reader/state.js        -> the 239 chapter titles, in order (ITEMS)
  public/book/eng/<index>.json     -> the verse text of each chapter
  public/js/reader/audio-times.js  -> chapters that are already timed

WHAT IT WRITES
  public/js/reader/audio-times.js  -> new "title": [times] lines, inserted just
                                      before the closing };  (unchanged otherwise)
  tools/audio-times/backups/       -> a timestamped backup of audio-times.js
  tools/audio-times/cache/mp3/     -> downloaded MP3s (re-used on later runs)

THE HANDOVER RULES IT KEEPS
  * chapters already timed are skipped
  * the hand-marked "1 Nephi 1" is NEVER overwritten: it is re-derived and
    printed as an accuracy test instead
  * doubtful matches are flagged for you, not silently written

INSTALL ONCE (a virtual environment is recommended)
    py -m venv .venv
    .venv\Scripts\activate
    pip install faster-whisper

RUN
    py tools/audio-times/make-audio-times.py --books "1 Nephi"     # only 1 Nephi
    py tools/audio-times/make-audio-times.py --dry-run             # preview, no write
    py tools/audio-times/make-audio-times.py --model small         # default model

No system ffmpeg is needed: faster-whisper decodes MP3 with its own bundled
ffmpeg libraries.
"""

import argparse
import difflib
import json
import os
import re
import shutil
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime

# ----------------------------------------------------------------------------
# paths
# ----------------------------------------------------------------------------
HERE = os.path.dirname(os.path.abspath(__file__))          # .../tools/audio-times
REPO = os.path.dirname(os.path.dirname(HERE))              # .../reading-tree
CONFIG_JS = os.path.join(REPO, "public", "js", "config.js")
STATE_JS = os.path.join(REPO, "public", "js", "reader", "state.js")
TIMES_JS = os.path.join(REPO, "public", "js", "reader", "audio-times.js")
BOOK_DIR = os.path.join(REPO, "public", "book", "eng")
CACHE_DIR = os.path.join(HERE, "cache", "mp3")
BACKUP_DIR = os.path.join(HERE, "backups")
OUT_TIMES = TIMES_JS          # where the updated audio-times.js is written (see --output)


def read_text(path):
    with open(path, "r", encoding="utf-8") as fh:
        return fh.read()


# ----------------------------------------------------------------------------
# small helpers
# ----------------------------------------------------------------------------
def supabase_url():
    src = read_text(CONFIG_JS)
    m = re.search(r'var\s+SUPABASE_URL\s*=\s*"([^"]+)"', src)
    if not m:
        sys.exit("Could not find SUPABASE_URL in " + CONFIG_JS)
    return m.group(1).rstrip("/")


def book_list():
    """Parse the chapter list straight out of state.js so it can never drift."""
    src = read_text(STATE_JS)
    books = re.findall(r'\["([^"]+)",\s*"([^"]+)",\s*(\d+)\]', src)
    if not books:
        sys.exit("Could not read the book list from " + STATE_JS)
    items = []  # (index, title)
    idx = 0
    for _slug, name, count in books:
        for c in range(1, int(count) + 1):
            items.append((idx, "%s %d" % (name, c)))
            idx += 1
    return items


def existing_key_times(src):
    """Return {title: [seconds]} already present in audio-times.js."""
    m = re.search(r"var\s+AUDIO_TIMES\s*=\s*\{", src)
    if not m:
        sys.exit("Could not find AUDIO_TIMES in " + TIMES_JS)
    body_end = src.find("\n};", m.end())
    body = src[m.end():body_end if body_end != -1 else len(src)]
    out = {}
    for km in re.finditer(r'"([^"]+)"\s*:\s*\[([^\]]*)\]', body):
        vals = []
        for part in km.group(2).split(","):
            part = part.strip()
            if part:
                try:
                    vals.append(float(part))
                except ValueError:
                    pass
        out[km.group(1)] = vals
    return out


def mp3_name(title):
    """'1 Nephi 2' -> '1 Nephi 02 from verse 1.mp3'  (same rule as audio.js)."""
    m = re.match(r"^(.*)\s+(\d+)$", title)
    book, ch = m.group(1), int(m.group(2))
    return "%s %02d from verse 1.mp3" % (book, ch)


def mp3_url(base, title):
    name = mp3_name(title)
    return base + "/storage/v1/object/public/audio/" + urllib.parse.quote(name, safe="")


def fetch_mp3(base, title, mp3_dir):
    """Return a local path to the MP3, downloading into the cache if needed."""
    name = mp3_name(title)
    if mp3_dir:
        path = os.path.join(mp3_dir, name)
        return path if os.path.isfile(path) else None
    os.makedirs(CACHE_DIR, exist_ok=True)
    path = os.path.join(CACHE_DIR, name)
    if os.path.isfile(path) and os.path.getsize(path) > 0:
        return path
    url = mp3_url(base, title)
    try:
        with urllib.request.urlopen(url, timeout=60) as resp, open(path, "wb") as fh:
            shutil.copyfileobj(resp, fh)
        return path
    except Exception as exc:  # missing / blocked / offline
        if os.path.isfile(path):
            os.remove(path)
        print("    MP3 not available: %s  (%s)" % (name, exc))
        return None


# ----------------------------------------------------------------------------
# text -> comparable word tokens
# ----------------------------------------------------------------------------
_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
         "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
         "sixteen", "seventeen", "eighteen", "nineteen"]
_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def num_to_words(n):
    n = int(n)
    if n < 20:
        return _ONES[n]
    if n < 100:
        return _TENS[n // 10] + ((" " + _ONES[n % 10]) if n % 10 else "")
    if n < 1000:
        return _ONES[n // 100] + " hundred" + ((" " + num_to_words(n % 100)) if n % 100 else "")
    if n < 1000000:
        return num_to_words(n // 1000) + " thousand" + ((" " + num_to_words(n % 1000)) if n % 1000 else "")
    return str(n)


def tokenize(text):
    """Lower-case words with punctuation and apostrophes removed; digits read as
    words so '3' and 'three' compare equal on both sides."""
    text = text.lower().replace("'", "").replace("\u2019", "")
    text = text.replace("\u2014", " ").replace("\u2013", " ")
    out = []
    for tok in re.findall(r"[a-z]+|\d+", text):
        if tok.isdigit():
            out.extend(num_to_words(int(tok)).split())
        else:
            out.append(tok)
    return out


def strip_verse_number(verse):
    """Verse text starts with its number ('1 And it came...'); the recording does
    not read the number, and neither does audio.js, so drop it here too."""
    return re.sub(r"^\s*\d+\s+", "", verse)


# ----------------------------------------------------------------------------
# Whisper
# ----------------------------------------------------------------------------
def patch_av_open():
    """faster-whisper 1.2.1 calls av.open(..., metadata_errors="ignore"), but
    PyAV 14+ removed that argument. Drop it so decoding still works on the
    PyAV that installed (this tool is local-only; the web app is untouched)."""
    try:
        import av
    except ImportError:
        return
    if getattr(av.open, "_rt_patched", False):
        return
    orig = av.open

    def _open(*args, **kwargs):
        kwargs.pop("metadata_errors", None)
        return orig(*args, **kwargs)

    _open._rt_patched = True
    av.open = _open


def load_model(size):
    patch_av_open()
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper is not installed.\n"
                 "Run:  pip install faster-whisper")
    print("Loading Whisper model '%s' (first run downloads it)..." % size)
    return WhisperModel(size, device="cpu", compute_type="int8")


def transcribe(model, path):
    """Return (words, times): normalised word tokens and their start seconds."""
    segments, _info = model.transcribe(path, language="en", word_timestamps=True)
    words, times = [], []
    for seg in segments:
        for w in (seg.words or []):
            for tok in tokenize(w.word):
                words.append(tok)
                times.append(float(w.start))
    return words, times


# ----------------------------------------------------------------------------
# align verses to the transcript
# ----------------------------------------------------------------------------
def align(verses, twords, ttimes):
    """Return (starts, notes): the start second of each verse and any warnings.

    The reference is the chapter's verses read in order; the transcript is what
    Whisper heard. difflib matches the two word sequences, and each verse starts
    at the transcript word its first word lines up with."""
    ref, owner = [], []
    for vi, v in enumerate(verses):
        for tok in tokenize(strip_verse_number(v)):
            ref.append(tok)
            owner.append(vi)

    note = [""] * len(verses)
    starts = [None] * len(verses)
    if not ref or not twords:
        return starts, ["no transcript words"]

    sm = difflib.SequenceMatcher(a=ref, b=twords, autojunk=False)
    ops = sm.get_opcodes()

    matched_ref = [False] * len(ref)
    for tag, i1, i2, j1, j2 in ops:
        if tag == "equal":
            for k in range(i1, i2):
                matched_ref[k] = True

    first_ref = {}
    total_ref = [0] * len(verses)
    matched_cnt = [0] * len(verses)
    for ri, vi in enumerate(owner):
        first_ref.setdefault(vi, ri)
        total_ref[vi] += 1
        if matched_ref[ri]:
            matched_cnt[vi] += 1

    def ref_to_t(ri):
        for tag, i1, i2, j1, j2 in ops:
            if i1 <= ri < i2 and j1 < j2:
                return (j1 + (ri - i1)) if tag == "equal" else j1
        return None

    prev = -1.0
    for vi in range(len(verses)):
        ri = first_ref.get(vi)
        if ri is None:
            note[vi] = "empty verse"
            continue
        ti = ref_to_t(ri)
        if ti is None or ti >= len(ttimes):
            note[vi] = "verse not found in audio"
            continue
        t = ttimes[ti]
        frac = (matched_cnt[vi] / total_ref[vi]) if total_ref[vi] else 0.0
        if frac < 0.55:
            note[vi] = "doubtful match (%.0f%% of words matched)" % (frac * 100)
        if t <= prev:
            t = prev + 0.05
            note[vi] = (note[vi] + "; " if note[vi] else "") + "time not increasing"
        prev = t
        starts[vi] = round(t, 1)
    return starts, note


def process(title, verses, model, base, mp3_dir):
    path = fetch_mp3(base, title, mp3_dir)
    if not path:
        return None, ["MP3 missing"]
    twords, ttimes = transcribe(model, path)
    return align(verses, twords, ttimes)


# ----------------------------------------------------------------------------
# write audio-times.js  (insert new lines before the closing };)
# ----------------------------------------------------------------------------
def fmt(x):
    return str(int(round(x))) if abs(x - round(x)) < 0.05 else ("%.1f" % x)


def build_block(entries):
    lines = []
    for title, times in entries:
        lines.append('  "%s": [%s],' % (title, ", ".join(fmt(t) for t in times)))
    return "\n".join(lines)


def write_times(new_entries):
    src = read_text(TIMES_JS)
    m = re.search(r"var\s+AUDIO_TIMES\s*=\s*\{", src)
    end = src.find("\n};", m.end())
    if end == -1:
        sys.exit("Could not find the closing }; of AUDIO_TIMES in " + TIMES_JS)
    block = build_block(new_entries)
    new_src = src[:end] + "\n" + block + src[end:]

    os.makedirs(BACKUP_DIR, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    shutil.copy2(TIMES_JS, os.path.join(BACKUP_DIR, "audio-times-%s.js" % stamp))
    out_dir = os.path.dirname(os.path.abspath(OUT_TIMES))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    with open(OUT_TIMES, "w", encoding="utf-8") as fh:
        fh.write(new_src)
    return new_src


# ----------------------------------------------------------------------------
# main
# ----------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description="Generate AUDIO_TIMES with Whisper (local tool).")
    ap.add_argument("--books", default="", help='only these books, comma-separated, e.g. "1 Nephi"')
    ap.add_argument("--start", type=int, default=0, help="first chapter index (0 = 1 Nephi 1)")
    ap.add_argument("--end", type=int, default=238, help="last chapter index")
    ap.add_argument("--model", default="small", help="whisper model: tiny/base/small/medium (default small)")
    ap.add_argument("--mp3-dir", default="", help="use MP3s from this folder instead of downloading")
    ap.add_argument("--limit", type=int, default=0, help="stop after this many new chapters (0 = no limit)")
    ap.add_argument("--dry-run", action="store_true", help="show what would be written; do not save")
    ap.add_argument("--cache-dir", default="", help="store downloaded MP3s here (default: tools/audio-times/cache/mp3)")
    ap.add_argument("--backup-dir", default="", help="store the audio-times.js backup here (default: tools/audio-times/backups)")
    ap.add_argument("--output", default="", help="write the updated audio-times.js here instead of in place")
    args = ap.parse_args()

    global CACHE_DIR, BACKUP_DIR, OUT_TIMES
    if args.cache_dir:
        CACHE_DIR = args.cache_dir
    if args.backup_dir:
        BACKUP_DIR = args.backup_dir
    if args.output:
        OUT_TIMES = args.output

    base = supabase_url()
    items = book_list()
    src = read_text(TIMES_JS)
    have = existing_key_times(src)

    wanted = None
    if args.books:
        wanted = {b.strip() for b in args.books.split(",") if b.strip()}

    todo = []
    for idx, title in items:
        if idx < args.start or idx > args.end:
            continue
        if wanted is not None and title.rsplit(" ", 1)[0] not in wanted:
            continue
        todo.append((idx, title))

    already = [t for _i, t in todo if t in have]
    pending = [(i, t) for i, t in todo if t not in have]
    print("Chapters in range: %d   already timed (skipped): %d   to do: %d"
          % (len(todo), len(already), len(pending)))

    model = None  # loaded lazily so --dry-run with nothing to do is instant

    # ---- accuracy test: hand-marked "1 Nephi 1" (never overwritten) ----
    hand = have.get("1 Nephi 1")
    if hand and wanted in (None, {"1 Nephi"}) and args.start <= 0 <= args.end:
        vpath = os.path.join(BOOK_DIR, "0.json")
        if os.path.isfile(vpath):
            model = model or load_model(args.model)
            verses = json.loads(read_text(vpath))
            starts, note = process("1 Nephi 1", verses, model, base, args.mp3_dir)
            if starts and all(s is not None for s in starts):
                diffs = [abs(a - b) for a, b in zip(starts, hand) if b is not None]
                if diffs:
                    print("\nAccuracy test vs hand-marked '1 Nephi 1': "
                          "mean %.2fs, max %.2fs over %d verses"
                          % (sum(diffs) / len(diffs), max(diffs), len(diffs)))
                    worst = sorted(range(len(starts)), key=lambda k: -abs(starts[k] - hand[k]))[:3]
                    for k in worst:
                        print("   verse %d: derived %.1f  vs hand %.1f" % (k + 1, starts[k], hand[k]))
            else:
                print("\nAccuracy test skipped: could not read '1 Nephi 1' MP3.")

    # ---- the chapters to add ----
    entries, flagged = [], []
    done = 0
    for idx, title in pending:
        if args.limit and done >= args.limit:
            break
        vpath = os.path.join(BOOK_DIR, "%d.json" % idx)
        if not os.path.isfile(vpath):
            print("  %-14s no verse file, skipped" % title)
            continue
        verses = json.loads(read_text(vpath))
        model = model or load_model(args.model)
        t0 = time.time()
        starts, note = process(title, verses, model, base, args.mp3_dir)
        if not starts or all(s is None for s in starts):
            print("  %-14s FAILED (%s)" % (title, "; ".join(sorted(set(n for n in note if n))) or "no match"))
            continue
        good = [s for s in starts if s is not None]
        entries.append((title, starts))
        done += 1
        bad = [(k + 1, note[k]) for k in range(len(note)) if note[k]]
        for k, n in bad:
            flagged.append("%s verse %d: %s" % (title, k, n))
        print("  %-14s %d verses  %.1fs..%.1fs  (%.1fs)  %s"
              % (title, len(verses), good[0], good[-1], time.time() - t0,
                 "OK" if not bad else "%d flag(s)" % len(bad)))

    if flagged:
        print("\nFLAGGED (please check these):")
        for f in flagged:
            print("   " + f)

    if not entries:
        print("\nNothing new to write.")
        return

    if args.dry_run:
        print("\n--dry-run: these lines would be added to audio-times.js:\n")
        print(build_block(entries))
        return

    write_times(entries)
    print("\nWrote %d new chapter(s) to %s" % (len(entries), OUT_TIMES))
    print("Backup saved in %s" % BACKUP_DIR)


if __name__ == "__main__":
    main()
