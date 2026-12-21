// ############################################################################
// JsReader.html - THE READING PANEL: chapter list, current state, chapter text, jump menu, progress bar, night mode
// The 239 chapter titles (ITEMS), the reader's state (progress, fruits, tokens), show() which refreshes everything, loading chapter text from the sheet,
// the jump-to-chapter menu, the green progress bar and the night-mode button.
// ############################################################################

// ============================================================
// READING LIST
// The 239 chapters, 1 Nephi 1 to Moroni 10 (only numbered verses are shown; headings, summaries and front pages are not). Each item has a book name (b) for the jump menu.
// ============================================================

var CHAPTERS = 239; // chapters in the book (the tree grows over this many stages)
var ITEMS = [], BASE = "https://www.churchofjesuschrist.org/study/scriptures/bofm/";
[["1-ne", "1 Nephi", 22], ["2-ne", "2 Nephi", 33], ["jacob", "Jacob", 7], ["enos", "Enos", 1], ["jarom", "Jarom", 1], ["omni", "Omni", 1],
["w-of-m", "Words of Mormon", 1], ["mosiah", "Mosiah", 29], ["alma", "Alma", 63], ["hel", "Helaman", 16], ["3-ne", "3 Nephi", 30],
["4-ne", "4 Nephi", 1], ["morm", "Mormon", 9], ["ether", "Ether", 15], ["moro", "Moroni", 10]
].forEach(function (b) {
for (var c = 1; c <= b[2]; c++) ITEMS.push({ t: b[1] + " " + c, u: BASE + b[0] + "/" + c + "?lang=eng", b: b[1] });
});

// ============================================================
// PROGRESS
// progress = how many chapters THIS reader has PROVEN they read (0 to 239). Only the server can raise it (reading check, section 11).
// viewIdx = the chapter on screen (browsing never changes growth). curIdx = the reader's current reading chapter.
// ============================================================

var progress = 0, tokens = 0, curIdx = 0, curWait = 0, giftLeft = 100, viewIdx = 0, myId = "";
var LANG = "eng"; // reading language: "eng" or "tgl"
function hasGas() { return true; } // true when running inside Apps Script
