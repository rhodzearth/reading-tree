# Reading Tree — Architecture

The Reading Tree main app is a **static, no-build** site. `public/index.html` is only a
markup shell: it loads one stylesheet and a fixed, ordered list of classic
`<script src>` files that all share a **single global scope** (no ESM, no bundler,
no TypeScript). Because there are no modules, the "exports" listed below are
**global functions/variables** that other scripts call directly, and **load order
matters** — each script may call functions/variables defined by earlier scripts, and a
few are intentionally re-assigned later (late overrides).

> Read the scope note: Reading Farm (`public/farm.html`, `public/farm/**`) and Fruitdoku
> (`public/fruitdoku.html`, `public/fruitdoku_adapter.js`) are separate apps and are
> **not** part of this structure.

## How a page loads

1. `js/config.js` — sets `SUPABASE_URL`, `SUPABASE_KEY`, `HIDDEN_DOMAIN`.
2. Supabase CDN (`supabase.js`) — global `supabase`.
3. `js/adapter.js` — defines `window.SB_CALL()` and maps the app's old call names
   (`authStart`, `authChapter`, `leaderboardList`, …) to Supabase RPCs.
4. The feature scripts below, in the exact order they appear at the bottom of
   `index.html`'s `<body>`.

## Folder structure

```
public/
├─ index.html                  # markup shell + ordered <link>/<script> tags
├─ css/
│  └─ reading-tree.css         # all app styles (the 7 former inline <style> blocks)
└─ js/
   ├─ config.js                # Supabase URL / anon key / hidden auth domain
   ├─ adapter.js               # data layer: SB_CALL() + Supabase RPC name mapping
   ├─ core/helpers.js          # shared low-level helpers
   ├─ ui/cover.js              # loading cover
   ├─ ui/app-shell.js          # v2 shell behaviours (logout confirm, text size, Back)
   ├─ scene/grass.js           # grass art
   ├─ scene/stars.js           # night-sky star art
   ├─ scene/wind.js            # periodic wind gusts (visual)
   ├─ tree/tree.js             # tree drawing, growth and celebration
   ├─ reader/state.js          # game constants + shared mutable globals
   ├─ reader/reader.js         # reading panel (text, jump menu, progress bar, night)
   ├─ reader/reading-check.js  # reading check + harvest rail
   ├─ reader/swipe.js          # swipe left/right to change chapter
   ├─ shop/shop.js             # fruit shop / unlocking colours & themes
   ├─ gifts/gifts.js           # "Gift fruits" screen
   ├─ notes/notes.js           # verse notes + text-highlight selection bar
   ├─ notes/notebook.js        # "Highlights & notes" modal
   ├─ account/account.js       # auth, token, toast, password flow, startApp
   ├─ account/places.js        # country / city dropdowns
   ├─ account/username.js      # change-username dialog
   ├─ account/language.js      # language dialog (English / Tagalog)
   ├─ panels/panels.js         # About, hide/show reading, Settings hub
   ├─ panels/leaderboard.js    # leaderboard modal
   ├─ panels/inbox.js          # inbox badge/modal + admin announcement
   ├─ panels/themes.js         # reading themes
   ├─ panels/leaf-colors.js    # tree leaf colours
   ├─ panels/groups.js         # add-to-group picker after highlighting
   ├─ dev/preview.js           # preview-only fake server (see note below)
   └─ start.js                 # bootstrap + key handlers (must stay last)
```

## Files and what they export

| File | Purpose (one sentence) | Exports (global) |
| --- | --- | --- |
| `public/index.html` | Page shell: every screen's markup plus the ordered `<link>`/`<script src>` tags. | — |
| `public/css/reading-tree.css` | All app styling, merged verbatim from the former inline `<style>` blocks. | — |
| `public/js/config.js` | Supabase connection constants. | `SUPABASE_URL`, `SUPABASE_KEY`, `HIDDEN_DOMAIN` |
| `public/js/adapter.js` | Translates the app's legacy call names into Supabase RPCs and auth calls. | `SB_CALL()`, `sbSignOut()` |
| `public/js/core/helpers.js` | Shared SVG/DOM helpers and a deterministic pseudo-random generator. | `NS`, `seed`, `rnd()`, `el()`, `$()`, `seg()` |
| `public/js/ui/cover.js` | Loading cover that waits for `load` + first auth reply, then fades out (wraps `SB_CALL`). | — (self-contained IIFE) |
| `public/js/ui/app-shell.js` | v2 shell behaviours: log-out confirmation, text-size +/− buttons, phone Back-button pop-up closer. | — (self-contained IIFE) |
| `public/js/scene/grass.js` | Draws the animated grass field behind the tree. | — (self-contained IIFE) |
| `public/js/scene/stars.js` | Fills the night sky with twinkling stars. | — (self-contained IIFE) |
| `public/js/scene/wind.js` | Every few seconds bends the tree/grass and blows leaves (visual only). | — (self-contained IIFE) |
| `public/js/tree/tree.js` | Draws the book/trunk/branches/leaves and grows them as chapters are read. | `render()`, `updateFruits()`, `celebrate()`, `clamp()`, `setN()`, `drawEarly()`, module vars `fruits`, `pal`, `LEAFW` |
| `public/js/reader/state.js` | Game constants and the shared mutable globals every other script reads. | `CHAPTERS`, `ITEMS`, `BASE`, `progress`, `tokens`, `curIdx`, `curWait`, `giftLeft`, `viewIdx`, `myId`, `LANG`, `hasGas()` |
| `public/js/reader/reader.js` | The reading panel: loads chapter text, applies server state, jump menu, progress bar, night mode. | `loadReader()`, `getChap()`, `show()`, `applyState()`, `buildJump()`, `syncJump()`, `updateBar()`, `applyNight()`, `setNight()`, `initNight()` |
| `public/js/reader/reading-check.js` | Verifies the reader actually read a chapter, drives the gold rail, and runs harvest. | `RC`, `RCSAVE`, `rcMark()`, `rcBegin()`, `rcStart()`, `rcSave()`, `rcPaint()`, `rcGoto()`, `rcFlush()`, `rcStore()`, `rcLoad()`, `rcDrop()` |
| `public/js/reader/swipe.js` | Swipe the reading panel left/right to change chapter (touch). | `initSwipe()`, `goChapter()`, `SWIPE_RIGHT_IS_NEXT`, `SWIPE_MIN_X`, `SWIPE_MAX_MS` |
| `public/js/shop/shop.js` | Owns the reader's unlocked items and the "unlock for N fruits?" purchase flow. | `shopPriceOf()`, `ownsItem()`, `shopAsk()`, `shopBuy()`, `colors`, `owned`, `hlPrice` |
| `public/js/gifts/gifts.js` | The "Gift fruits" screen: two-step send fruits to another reader by Reader ID. | `openGift()`, `closeGift()`, `giftGo()`, `giftBack()`, `giftReset()`, `initGift()` |
| `public/js/notes/notes.js` | Verse panel + text-highlight selection bar: notes, highlights, colours, erase. | `initNotes()`, `applyNotes()`, `loadNotes()`, `openVerse()`, `closeVerse()`, `paintVerse()`, `putEntry()`, `showBar()`, `hideBar()`, `applyColor()`, `eraseSel()`, `tagVerses()`, `readSel()`, `HL`, `NOTES` |
| `public/js/notes/notebook.js` | The "Highlights & notes" modal: lists all notes/highlights and groups them. | — (self-contained IIFE) |
| `public/js/account/account.js` | Auth, token storage, `call()` bridge, toasts, password screen, and `startApp()` on login. | `TOKEN`, `call()`, `tokenSet()`, `persist()`, `startApp()`, `logout()`, `setMode()`, `authGo()`, `showWelcome()`, `initAuth()`, `toast()`, `openPw()`, `closePw()`, `pwGo()`, `initPassword()` |
| `public/js/account/places.js` | Country / city dropdowns for the Create-account form. | `fillSelect()`, `pick()`, `onCity()`, `onCountry()`, `initPlaces()` |
| `public/js/account/username.js` | Change-username dialog (with cooldown messaging). | `nmOpen()`, `nmGo()`, `nmBack()`, `nmClose()`, `nmCurrent()`, `nmDays()` |
| `public/js/account/language.js` | Language dialog: switch the Book of Mormon text between English and Tagalog. | `paintLang()`, `openLang()`, `closeLang()`, `pickLang()` |
| `public/js/panels/panels.js` | About & privacy, hide/show reading panel, and the Settings hub wiring. | `openAbout()`, `closeAbout()`, `initAbout()`, `setReadingHidden()`, `initReadingToggle()`, `openSettings()`, `closeSettings()`, `initSettings()`, `mirror()` |
| `public/js/panels/leaderboard.js` | Leaderboard modal: top readers by streak and chapters read today. | `lbOpen()`, `lbClose()` |
| `public/js/panels/inbox.js` | Inbox bell badge, inbox modal, and the admin "Send announcement" screen. | `IB`, `ibBadge()`, `ibRefresh()`, `inboxStart()`, `inboxStop()`, `ibLoad()`, `ibOpen()`, `ibClose()`, `adClose()` |
| `public/js/panels/themes.js` | Reading-theme picker (buy themes with 100 white fruits). | — (self-contained IIFE) |
| `public/js/panels/leaf-colors.js` | Tree leaf-colour picker. | — (self-contained IIFE) |
| `public/js/panels/groups.js` | "Add to group" picker shown right after highlighting. | — (self-contained IIFE) |
| `public/js/dev/preview.js` | Preview-only fake data server. | `demoCall()` |
| `public/js/start.js` | Bootstraps the app: focus handling, arrow-key navigation, and all `init*()` calls. | `focusReader()`, `modalOpen()` |

## Notes for maintainers

- **Load order is load-bearing.** Do not reorder the `<script src>` tags in
  `index.html`. Several scripts call functions defined earlier, and `ui/cover.js`
  and `ui/app-shell.js` extend earlier behaviour.
- **State is global.** There is no framework; shared state lives in `reader/state.js`
  (`progress`, `tokens`, `viewIdx`, `LANG`, …) and in the module-scoped variables of the
  other files. Controls are wired with DOM events (`onclick`, `addEventListener`).
- **No build step / no imports / no circular deps.** Scripts are classic, non-module
  files, so there are no `import`/`export` statements to resolve. Vercel serves the
  `public/` folder as-is (`vercel.json` → `outputDirectory: "public"`); there is nothing
  to compile.
- **`dev/preview.js`** defines `demoCall()`, but `adapter.js` always installs the real
  `SB_CALL`, so `demoCall` is unused in the deployed Supabase build. It is kept from the
  original code (safe to delete if preview support is not needed).
- **`patch_index.js`** (repo root) regenerates `public/index.html` from `Index.html`
  in the *pre-split* monolithic form. **Do not run it** now that the page is split;
  doing so would overwrite the modular `index.html`.
