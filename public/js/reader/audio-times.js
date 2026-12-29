// Recorded MP3 voice: where each verse starts (in seconds).
// Chapters not listed here keep using the browser voice.
var AUDIO_BASE = SUPABASE_URL.replace(/\/$/, "") + "/storage/v1/object/public/audio/"; // public bucket named "audio"
var AUDIO_TIMES = {
  // Paste the lines from verse-marker.html below, for example:
  // "1 Nephi 1": [0.4, 21.3, 35.0],
    "1 Nephi 1": [0.2, 25.1, 33.9, 42.3, 62.1, 72.8, 87.4, 98.4, 113.5, 122.6, 129.6, 140.1, 145.1, 163.8, 193, 206.9, 224.9, 242.1, 261, 282.5],
};