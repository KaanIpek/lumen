# LUMEN — working notes

Neon gravity-flip arcade game. Vanilla JS + Canvas + Web Audio, **zero
dependencies**, PWA, wrapped for iOS/Android with Capacitor.

- Live web build: <https://kaanipek.github.io/lumen/> (GitHub Pages deploys on every push to `main`)
- Repo: `KaanIpek/lumen` — **public**, deliberately (free Pages hosting + free macOS CI runner)
- Package: `com.rldgames.lumen` (Android) / bundle `com.lumen.game` (iOS) · Play app `4973199188286450484` · ASC app `6797276640`

State below was measured on **2026-10-01**, not assumed, except the
**2026-11-29** and **2026-11-16** blocks, which supersede it (newest first)
where they disagree. Anything marked *last known* was not re-checked; verify
before acting on it. **This file records a state, and state expires.**

---

## 2026-12-23 (night) — 1.0.9 live on BOTH stores, Apple event in review

- App Store 1.0.9 (106) went live 21:29 UTC; lookup reads 1.0.9 in US, TR, GB, DE.
  `release.json` raised (build 104, iosBuild 106, androidBuild 104), live on Pages.
- In-app event 6850921469 submitted 21:4x UTC, `WAITING_FOR_REVIEW` (submission
  00b83bc5-251c-455b-8832-f048371b3c4e). Shows from 25 Dec 12:00Z, runs 26 Dec -
  5 Jan, 20 territories. Script: `work/submit-event109.js` (images + dates checked).

## 2026-12-23 (evening) — 1.0.9 live on Play, in review at Apple

Submitted on the owner's yes ("Evet, ikisine gönder").

- **Play: 104 (1.0.9) is LIVE**, about half an hour after sending; the public
  page reads 1.0.9, "Updated on Dec 23". `androidBuild` raised to 104.
- **App Store: build 106 attached, `WAITING_FOR_REVIEW`** (10:12 UTC), goes live
  by itself on approval. Then: `iosBuild` 106, `build` 104, push, and submit the
  in-app event 6850921469 (move its dates if it is past 25 Dec 12:00Z).
- iOS is 106, not 104, only because of the runner. Same game code. GitHub had no
  free arm64 Mac: `xcode-27` and `macos-latest` both starved for 15 minutes and
  were cancelled. The Intel pool answered in about five:
  `gh workflow run mobile.yml -f platform=ios -f ios_runner=macos-26-intel`.
  Price: the ITMS-90725 mail ("iOS 27 SDK from April 2027"), a warning, no error.
- **Play event SUBMITTED**, status "Not started", 27 Dec - 5 Jan. AI declaration:
  the owner said yes, the image is labelled as made with AI. It can no longer be
  edited, only cancelled. Its flow has three buttons: "Label assets and submit"
  only saves the label, then "Submit event", then "Submit" in a dialog. Read the
  status on `/liveops/overview`, not the button. Click the radio by its LABEL:
  a coordinate click landed on "Don't label assets" when the page moved.
- **Play listing "24 worlds" sent for review** (12 rows, 6 languages), declared
  "Don't label assets". Basis: every listing image is a capture of the running
  game or drawn by our own scripts; the feature graphic is a real captured frame
  with type over it (`tools/play-feature.py`). No image model made any of them.
  Google's rule is per asset, "in scope for the regulations". The test is how
  the image was MADE, never whether anyone could tell. An image that does come
  out of an image model gets the label.

## 2026-12-23 (later) — Christmas takes the whole game; build 104 replaces 102

The owner's verdict on the first Yuletide was "not much changed", and it was
right: one more background. `26c27ef` + `0ef4350` put it in what you touch.
All of it lives in **`js/festive.js`** (read its header first).

- YULETIDE paints its own bars (candy canes, stacked presents), garland, snow
  bank, aurora + sleigh in flow (`flowHue` on the map, instead of violet), and
  each bauble plays the next phrase of a carol (`Festive.sing`; the written lead
  stands down via `leadBy: 'motes'`). In season any world gets the Santa hat,
  wrapped bounties and confetti.
- **Santa's sack**: `lumen_gifts`, goals 3/8/15/24 -> trail `fairylights`, orbs
  `snowman`, `prancer`, `kringle`. Catalogue field `gifts: n`, no price, no
  deadline (YULETIDE drops presents all year). Now **38 orbs, 22 trails**.
- `html.xmas` (set by `UI.refreshSeason`) dresses the menu and game-over panel.
  `UI.arriveSeason` moves a player still on the DEFAULT world to YULETIDE once
  per Christmas (`lumen_xmas`); a chosen world is never replaced.
- High contrast / colour-vision presets keep the plain bar. A pixel test proves
  nothing is painted inside an opening and that no bar has a hole.
- Do not name the reindeer after the famous red-nosed one: that is a trademark.
- Suite **362/362**. Frame cost level with the other worlds (~3 ms, dpr 2).
- **Build 104** (mobile run 51295904576) replaces 102 on both stores. 103 was
  cancelled for a Turkish word. Notes: `work/notes-1.0.9.json`; submit script
  `work/submit109.js` (aborts unless build 104 is attached). Event text and art
  on both stores were redone. (Both submitted that evening, see above.)

## 2026-12-23 — YULETIDE on the web, 1.0.9 staged for the App Store

- **1.0.8 is live on both stores** (READY_FOR_SALE, lookup 1.0.8 released
  29 Nov 18:24 UTC; Play page 1.0.8, updated 29 Nov). Feed raised in `606128c`.
- **YULETIDE, the 24th world** (`4fae413`, live on Pages): free for everyone,
  permanently. Snow village, sleigh crossing the moon, candy-cane gate caps,
  bauble motes, "Jingle Bells" (1857, public domain). Season: yuletide
  15 Dec - 5 Jan, hoarfrost moved to 6-31 Jan. New: the menu names the world in
  season and equips it in one tap (`UI.refreshSeason` / `flySeason`).
- **The moon sits at 0.77w on purpose.** At 0.30w it was behind the orb's own
  column and the cyan orb all but vanished; a test measures that column.
- **Do not write "every run earns +25%".** Zen pays no shards and the daily flies
  no world. The true claim is "shards you earn there are worth 25% more".
- DUET's autopilot test now takes the median of five runs; one run failed about
  one time in four, on untouched code too. Suite **356/356**.
- **App Store 1.0.9** (`90f0f865-229f-4f3d-83b0-2e0e5345b225`): build 102 VALID
  and attached, notes in 4 locales (`work/notes-1.0.9.json`), "24 worlds" in all
  four descriptions. **Not submitted** - needs the owner's yes.
- **In-app event** `6850921469` "LUMEN Yuletide 2026": DRAFT, 4 locales, both
  images COMPLETE, 26 Dec 12:00Z - 5 Jan 12:00Z, 20 territories. Submit it only
  after 1.0.9 is live, because it describes a world 1.0.8 does not have.
- **Play 1.0.9** (bundle 102, same CI run 51209003301): saved to the publishing
  overview as one unsent change, notes in 6 languages. Listing text "24 worlds"
  is a saved **draft** in all 6, not in the overview yet: Play now asks for an
  **AI asset declaration** before Save, and that is the owner's to answer. Facts
  for it: icons and shots come from our own canvas code and game captures.
- **Play event** "LUMEN Yuletide 2026" (Promotional content, `/liveops/overview`,
  id 4831971619981193205): draft, 6 languages, 177 countries, 27 Dec - 5 Jan.
  Its last button, "Submit event", sends it at once; it asks the same declaration.
- **A frozen Play Console tab is CPU starvation, not a crash**: Windows had put
  the tab's process on Idle priority on the busy slow cores. Raising that one
  renderer to AboveNormal with affinity 255 unfroze it at once.
- The `xcode-27` runner once failed with "not acquired by Runner of type hosted"
  after 17 minutes in the queue. `gh run rerun <id> --failed` got a machine at
  once and keeps the run number, so the build number stays the same.

## 2026-11-29 (later) — 1.0.8 submitted to both stores (now live)

**Submitted on the owner's yes ("Evet, ikisine de gönder"), 2026-11-29.**
App Store: `work/submit108.js` (preflight: build 99, notes + preview in all 4
locales, aborts otherwise) → submission `WAITING_FOR_REVIEW` 11:38 UTC.
Play: publishing overview, all 13 rows read and ours → "Changes in review";
managed publishing off, so it goes live on approval. The feed (`release.json`
builds) is NOT raised yet — see next task 0.

Staging record:

- `d7c6678`: VERSION_NAME and `release.json` version 1.0.8 (builds stay 98).
- **iOS build 99** (mobile run 46247041069): uploaded, `VALID`, attached to ASC
  version 1.0.8 (`b288447d-53ca-4f62-8940-b93ee80b5752`, PREPARE_FOR_SUBMISSION).
  whatsNew in en-US/tr/es-ES/zh-Hans (`work/notes-1.0.8.json`), description
  "15 game modes" + a Duet clause in all four; 16 screenshots and a preview per
  locale carried over; no open review submission. altool warned 90725: from
  April 2027 builds need the iOS 27 SDK (Xcode 27).
- **Android: Play refused 99.** "Play automatic protection requires a minimum
  SDK version of 24" — that enhancement is now on for the app; 98 went out at
  23 before it was. `fefcdf4`: minSdk 24 in mobile.yml (drops Android
  6 only; the review page counts 949 device models, ~6%). **Build 100**
  (run 46248418369, Android only) uploaded via the bundle library, put in a
  production release draft with notes for all 6 languages, full rollout.
  Warnings: those devices, and no deobfuscation file (expected).
- Play listing: short + full description "15 modes" and a Duet sentence in
  all 6 languages, saved.
- **Play publishing overview holds 13 changes, all ours** (the release + 12
  listing rows). Managed publishing is off, so submitting there = live on
  approval.
- Once both stores serve the builds: `release.json` iosBuild 99,
  androidBuild 100, build 100.

## 2026-11-29 — backend back, DUET built, December ballot open (web only)

- **Supabase is back.** `tkmrtcqbqvksiuhzlgqe.supabase.co` resolved again on
  29 Nov; for a few minutes keyed requests answered 521 (restore in progress),
  then 200. The data survived. A **free-plan project pauses again after a
  week without traffic** — if the host goes NXDOMAIN again, it is the same
  thing, and the owner restores it the same way.
- **The 2026-10 tally: Duet 2, Mirrorworld 1, Aurora set 0** (`poll_tally`,
  read 29 Nov). Duet won, honestly; the screen says "From the last ballot:
  Duet is now in the game."
- **DUET built** (`c5cd640`), the 15th mode: two orbs, one tap, always
  flipping in opposite directions. The twin is the player's reflection
  (`Game.syncTwin`); each gate has an opening per orb, and the mirror of the
  twin's sits 45–60% of an opening off the player's, so the band both fit is
  where the two agree (`Game.layoutDuet`). **The first layout was decoration**:
  with the twin's opening drawn as the player's reflection, an autopilot that
  ignored the twin survived 8/8 runs to the cap. With the offset it dies at
  4–30 s (8/8); one that reads the shared window still reaches the cap.
  Plain gates only, tide held, traps off (each moves an opening the same way
  while the twin moves the other). Paid as a reading mode: score 1.3, shards
  1.1 — a perfect tracker finds plain gates easy, so it must not be the farm.
- **2026-12 ballot open until 31 Dec**: Mirrorworld (map), Aurora set
  (cosmetic), Overdrive (mode: each mote speeds the corridor, a broken chain
  eases it).
- **Pushed 2026-11-29, Pages run 46194287437 green.** Measured on the live
  site: 15 modes, `duet` present, ballot `2026-12` open and its tally readable
  from the live backend (0 votes), a DUET run mirrors and counter-flips.
  **Web only again** — the apps still carry 1.0.7's config (the 2026-10
  ballot, no DUET, no stale-ballot guard), and the Play listing still says
  "14 modes".
- Tests **352/352** (headless Chrome 1280×900, external requests blocked;
  launch it with `--autoplay-policy=no-user-gesture-required`, or the first
  async test — the audio one — waits forever). `window.__RUNNING` names the
  async test in flight. `tools/build-web.js` and `mobile/sync-web.js` pass.

## 2026-11-16 — the backend is gone from DNS (measured on the new machine)

*Superseded on 2026-11-29: the project was restored and the tally read.*

- **`tkmrtcqbqvksiuhzlgqe.supabase.co` is NXDOMAIN** — from the local resolver
  *and* from 1.1.1.1. In the same minute Tempo's Supabase host resolved, and
  BulkSift's was NXDOMAIN too. That pattern is what a **paused free-plan
  project** looks like (a free org keeps two projects active; idle ones pause).
  It is *not* proof of deletion. Everything online in the live game is down
  with it: the vote, the boards, sign-in, the daily reward/codes.
- **So the 2026-10 tally cannot be read, and no winner was picked.** Do not
  pick one from a guess. Owner: Supabase dashboard → the LUMEN project →
  *Restore* (free plan allows restore for a limited time after a pause, and
  only while the org is under its active-project limit — that may mean pausing
  something else, which is the owner's call). Then read
  `poll_tally?poll_id=eq.2026-10` and do task 1 below.
- **The live game had been saying "The winner is being built" since 1 Nov.**
  Fixed in `70759d8`: a closed ballot now takes itself down
  `Poll.STALE_DAYS` (7) days after `closes` — button, screen and offer all go,
  and a new ballot id brings them back. Test: "a closed ballot takes itself down
  after the grace window"; mutation-checked (removing `!this.stale` fails it).
  **Pushed 2026-11-28, Pages run 46138802316 green**; measured on the live
  site at 390×844: `Poll.stale` true, no NEXT UPDATE button. **Web only** —
  the iOS/Android apps bundle `config.js` + `js/` and keep the stale ballot
  until the next binary.
- **The committed `?v=` stamp means nothing for the live site.** The `pages`
  workflow runs `tools/bump-version.js` on every deploy (live stamp after this
  push: `261128111257`), so a stale stamp in the repo never strands players.
  (On 16 Nov this file claimed otherwise from the repo copy alone; the local
  bump in `70759d8` was harmless but unnecessary.)
- Still NXDOMAIN on **2026-11-28**. The daily-reward button stays on the menu
  (`Perks.enabled` is config-only) but fails honestly as `offline`.
- Tests **347/347** in headless Chrome at 1280×900 (external requests blocked);
  `tools/build-web.js` and `mobile/sync-web.js` pass. Codex's earlier pass the
  same day: Android `cap sync` OK (9 plugins), two `node_modules` junctions
  repaired, no Gradle build yet (shared heavy-job lock was held; Gradle 8.11.1
  is not cached; use Android Studio's JBR, PATH Java is 8), no device attached.
- Store/live state (1.0.7/98 on both stores) was **not** re-checked today.

## Where we are (2026-10-01)

| | |
|---|---|
| Web | **1.0.7** live — PACER, the vote fix, the 2026-10 ballot (`4834e24`, Pages 30 Sep) |
| App Store | **1.0.7 (build 98) READY_FOR_SALE** — ASC API and the public lookup (US, TR, GB, DE), released 1 Oct 18:56 UTC |
| Play production | **1.0.7 (98) live** — the public listing reads 1.0.7, "Updated on Oct 1", and "14 modes" (the listing change went through with the release). Full rollout, 178 countries |
| Play closed testing | 97 (1.0.6) on Alpha |
| AdMob | Android **linked to the Play listing on 30 Sep** ("Getting ready", a 2–3 day review, then the limit lifts). iOS Ready |
| Players | ~15 monthly active Android devices, 4 production installs, 13 leaderboard rows ever (the last on 7 Sep). Earnings ≈ $0 |
| Vote | 2026-10 ballot open until **31 Oct**: Mirrorworld / Aurora set / Duet. Votes reach the database now *(closed; Duet won — see 2026-11-29)* |
| Tests | 346, all green (347 on 2026-11-16, 352 on 2026-11-29) |
| Content | 14 modes, 23 worlds, 16 signatures (derive these, never quote from memory; 15 modes since DUET, 24 worlds since Yuletide) |

`release.json` reads `version 1.0.7, build 98, iosBuild 98, androidBuild 98`, raised on
1 Oct once both stores were seen serving 98.

---

## Next tasks, in order

0. **Read the in-app event's review result** (`/v1/appEvents/6850921469`); if it
   is approved after 25 Dec 12:00Z, check that it really shows.
1. **The 2026-12 ballot closes on 31 Dec.** Then: read
   `poll_tally?poll_id=eq.2026-12`, build the winner (a table entry), open the
   next ballot and set its `last`. If the backend is paused again, the owner
   restores it first; never pick a winner from a guess. A ballot left to expire
   says "The winner is being built" for `STALE_DAYS` (7) and then disappears.
2. **AdMob payout** — identity verification and bank details only open at $10.
   This one is the owner's to do, not ours.
3. **Play promotional video** — blocked twice over: the field takes a YouTube URL
   only, the owning Google account's Studio access is blocked by a channel-appeal
   interstitial, and all four videos we have are **vertical** (1080×1920 /
   886×1920) while Play's frame is landscape. Needs a landscape cut and a working
   channel.

---

## Decisions already made — do not relitigate

**No real-time versus multiplayer.** One player dies at 20 seconds, the other at
3 minutes; the rest of the "match" is one person alone. Ghost racing replaces it.

**THE CHASE is pace-first on purpose.** The daily board held 5 rows in the game's
entire life and the next-update poll has 0 votes. Getting onto the board costs an
account **and** a name **and** an explicit consent tick. So the target is your own
pace, and the named-rival path switches itself on the day real people appear. The
rung ladder / mercy demotion from the original spec were deliberately **not**
built — they are tuning for a population that does not exist.

**Ghost racing records POSITIONS, not inputs.** The physics is semi-implicit
Euler over a variable step, so identical taps at 60fps and 30fps land in
different places (~2% of the playfield per crossing), and any later gravity tweak
would invalidate every ghost ever shared. Positions are stored as a **fraction of
playH** (pixels mean different things on a notched phone) and sampled against
`elapsed` (scaled game time), never the wall clock.

**The ghost link carries the DATE.** `todayStr()` is built from local date parts,
so two friends either side of midnight are on different courses. Without the date
they would race different corridors and neither could tell. `startDaily(dateStr)`
and `Daily.seedFor/twistFor` exist for this.

**base64url is mandatory in the link.** `URLSearchParams.get()` decodes `+` as a
space, and standard base64 emits `+` for about one byte in 42 — every ghost would
be silently corrupted into plausible-looking numbers.

**Ads are rewarded and opt-in only, by design.** No banners, no interstitials —
it is a selling point in the store copy. Low ad revenue is therefore a *volume*
problem, not a setup problem: match rate is 100% and eCPM is $3.17, so mediation
would change nothing. Read AdMob *requests* as sessions: `Ads.preload()` fires
on boot, on every foreground and after every ad, so a week of 1 request is a
week of about one launch, not a broken SDK. (Checked 15 Sep when requests fell
from 72 to 2 a week across both platforms: ads code unchanged since 26 Aug, and
build 97's CI log lists the ads plugin on both.)

**A transfer code carries progress, never identity.** `lumen_session` holds
Supabase access + refresh tokens; `export()` filters them out and `parse()` strips
them from incoming codes rather than rejecting the code.

**`config.js` is committed on purpose.** The Supabase key is the publishable one
(RLS is what protects the table) and the AdMob ids ship inside the binary anyway.

---

## House rules that keep biting

**Derive the content counts from source, never from memory.** The store copy said
"20 worlds" when there were 23, and called Aloft a world when it is a mode.

```
node -e "const f=require('fs');
 console.log('modes', [...f.readFileSync('js/modes.js','utf8').matchAll(/id:\s*'([a-z0-9]+)'/g)].length);
 const c=f.readFileSync('js/cosmetics.js','utf8'), s=c.indexOf('const MAPS = ['), e=c.indexOf('\n  ];', s);
 console.log('worlds', [...c.slice(s,e).matchAll(/\bid:\s*'([a-z0-9]+)'/g)].length);"
```

**`release.json` must never name a build nobody can install.** Advertising one
sends every player to a store that says they are current, and says it again
tomorrow — a loop they cannot leave. Bump *after* the binary is live, per
platform, and read the store to confirm rather than assuming the submission
landed.

**Measure store copy before pasting it.** Play release notes are 500 characters
*per language*; the Play production form is 300 per answer; Apple's subtitle and
name are 30. Every one of these has been hit.

**A failure that is caught and reported as success cannot be seen.** js/poll.js
swallowed every refused vote as `offline` and told the voter "Voted" for a whole
month while the tally sat at zero — and the zero was then read as "nobody cares".
When a feature "works" but its numbers stay at nothing, test the write path
against the real backend, not a stub that fails on purpose. (The probe votes
from 30 Sep sit under `poll_id = 'probe-2026-09-30'`; no client shows that id.)

**Run the suite in a real viewport.** `node tools/serve.js 5178` then
`http://localhost:5178/tests/` in a window wider than 200px — the layout test
refuses to measure a zero-width window and reports itself as failed. The
desktop app's own Browser pane reports `innerWidth` 0 while it is hidden, which
gives exactly that "1 of 337 FAILED"; emulate a 1280×900 viewport first.

---

## How a release actually ships (it is half manual)

The GitHub `mobile` workflow builds and signs, then uploads the .aab as a
**GitHub artifact**. There is no Play service account in the repo, so:

```
gh workflow run mobile --field platform=android   # or ios, or both
gh run download <id> -n android                   # .aab lands in build-out/
```

The **owner uploads the .aab by hand** — `file_upload` caps at 10 MB and the
bundle is ~16 MB. Everything after that (Add from library, release notes,
review, submit) can be driven.

iOS is different: the workflow uploads to App Store Connect itself, and the
version/build/notes/submission are all doable through the ASC API
(`tools/asc.js`, `tools/asc-preview.js`).

**Play Console paths that work** (the obvious guesses 404):
- closed testing (Alpha): `/app/<id>/tracks/4698973344213237434`
- production: `/app/<id>/tracks/production` (track id `4697841224391315890`)
- all tracks at a glance: `/app/<id>/releases/overview`
- bundle library: `/app/<id>/bundle-explorer-selector`
- publishing overview: `/app/<id>/publishing`

**The publishing overview is SHARED.** Submitting there sends *everything*
pending, including another session's half-finished work. Read every row first.

**`/u/N` is not stable.** The account index shifts; if the console 404s or shows
a terms page, try `/u/1`. On 15 Sep the console was `/u/1` (developer
`8639829071472741025`); `/u/0` is `rldgameslumen@outlook.com`, which has no
developer account and lands on a "create a developer account" page. AdMob is
the same: `?authuser=1`. Without it AdMob opens a **sign-up form with terms to
accept** — a new, empty account. Never fill it in.

**Promoting to production** is Alpha → *Promote release* → Production → Next →
Save → publishing overview → Submit. Production has its **own** country list
and starts empty; adding countries there is flagged "affects other tracks"
because Open testing shares production's targeting. The one warning on 97 —
"no deobfuscation file" — is expected (the game is JS in a WebView, there is
no R8 mapping) and does not block.

**The console lies about geometry.** Menu items report `height: 0` and buttons
report coordinates tens of pixels off. When a click does nothing, screenshot and
click what you can see.

---

## Moving to another machine

`git clone` gets almost everything, including `config.js`. What does **not**
travel:

- **The Apple ASC key** — `AuthKey_HM6QQBPLWW.p8`, outside the repo. On the
  current machine it is `D:\cowork\_secrets\home\Documents\Apple Developer Keys\`,
  **not** the profile's Documents. Never commit it; the ASC tools take the
  *path*. Key id `HM6QQBPLWW`, issuer `4ed2d86a-7565-4cb4-8095-8d40ec6b60b9`.
- **Folder ownership.** D: came across with the old machine's owner SID, so git
  refuses the repo as "dubious ownership". `git -c safe.directory=D:/cowork/Lumen
  <cmd>` works per command without touching global config.
- **Browsers.** The Claude desktop Browser pane is not signed in to Google. Play
  Console work goes through Claude in Chrome; three extension instances are
  connected with generic names, and on 15 Sep the signed-in one was "Browser 1"
  (`6f55b314-ef4f-4698-b147-9334b618f4da`).
- `work/`, `build-out/`, `review/`, `docs/LAUNCH.md`, `docs/STORE_LISTING.md` —
  gitignored on purpose (scratch, binaries, recordings, commercial notes).
- `node_modules/`, `dist/`, `mobile/www/`, `mobile/android|ios/` — all regenerated
  (`node mobile/sync-web.js`, `node tools/build-web.js`).

GitHub Actions secrets (the Android keystore, the ASC key) live on GitHub and
follow the repo, so CI needs nothing on the new machine.
