# Piano Practice Room: audit, 29 Nov 2026

Scope: commits `feee6e2` (Add Piano Practice Room) and `21a1558` (secrets wiring). I read `tools/piano.js` and `projects/piano-practice/index.html` in full. Then I ran the app locally with an empty data folder and used it as a first-time visitor, on desktop (800×600) and phone (375×812). I also checked the live server's status endpoint and the last deploy log.

**Status update, same day:** fixed B1, B2 and S5. B4 is half fixed: the editor accepts triplet bars, but triplets are still drawn as dotted notes. Also fixed a problem I found while setting up sync: on a new songs repo with no `songs/` folder, the server stopped its first sync before uploading anything. Added per-bar time signatures (`"time":[2,4]` on a measure), needed for Sounds of Silence.

Overall: the practice side works well. Playback, the moving cursor, section loops, transpose, the piano-score view and the chord keyboard all did what they should. Saving and editing work. Song titles are escaped properly (I tried a title with HTML in it). The problems are an unfinished live setup, two small bugs that every visitor hits, and a phone layout that hides the music.

---

## 1. Live setup is not finished

`https://hdi.fly.dev/api/piano/status` returns:

```json
{"authSet": true, "ai": false, "github": false}
```

- The deploy log for `21a1558` says `no app secrets to sync`. The `aiplayground` repo has only one Actions secret, `FLY_API_TOKEN`. `PIANO_GITHUB_TOKEN` and `ANTHROPIC_API_KEY` were never added.
- The repo `huydung/piano-songs` does not exist.

What this means today:

- **Add song can't read photos, PDFs or text** on the live site. Only MusicXML and song JSON work.
- **Songs live only on the Fly volume.** There is no backup and no history.
- The password is already set, which is good. Nobody else can claim it.

Fix: follow "Turning on GitHub sync" and "Turning on photo reading" in `README.md`. About 15 minutes.

---

## 2. Bugs

### B1. The edit bar and the Remove button always show (every visitor sees this)

**Seen in testing.** On first load, *Undo / Song / Discard / Save* sit in the dock, and *Remove* sits in the song bar, even with one song and edit mode off.

- Cause: `.edbar{display:flex}` (`index.html:116`) and `.btn{display:inline-flex}` (`index.html:27`) override the `hidden` attribute.
- *Song* throws `TypeError: Cannot set properties of null (setting 'sel')` at `select()` (`index.html:1115`). *Save* fails the same way in `saveEdit()` (`index.html:1110`).
- *Remove* on the last song (from the code, not clicked): it deletes the song on the server, then calls `loadSong(S.songs[0].id)` on an empty list (`index.html:1002`) and crashes.
- It also takes 50px of dock height, which matters on phones (see U1).

Fix, one line in the `<style>` block:

```css
[hidden]{display:none!important}
```

### B2. A removed starter song comes back after every restart

**Seen in testing.** I removed *Deck the Halls*, restarted the server, and it was back.

- Cause: `boot()` copies each bundled file from `piano-songs/` whenever it's missing from the volume and has no `sync.json` entry (`tools/piano.js:108`). Removing a song deletes both, so the next boot copies it again.
- Fly stops the machine when idle, so this happens after almost every quiet period. Once GitHub sync is on, boot also commits it back to the songs repo (`tools/piano.js:121`).

Fix: copy the starter songs only once per volume. For example, write a `ROOT/seeded` marker file after the first copy and skip the copy when it exists.

### B3. Wrong note spelling in flat-side minor keys

**Seen in testing.** In a D minor song, the chord `C#dim` displays as **D♭dim**.

- Cause: `keyCtx()` (`index.html:228`) builds its spelling table from the relative major. For F major, every black key outside the scale is spelled flat. So the raised 7th of D minor (C♯) becomes D♭, and in G minor F♯ becomes G♭. This affects chord names and melody notes, even with no transposition.
- Sharp-side minor keys (A minor, E minor) are fine.

Fix: for minor keys, add the raised 6th and 7th degrees to the table using the scale letters. The 7th is `t[(tonic+11)%12] = [7th letter, +1 from the key signature]`, and the 6th works the same way.

### B4. Triplets look wrong and the editor flags them as errors

**Seen in testing.** A bar with three triplet eighths (0.3333 each) and a half note:

- The triplets render as three dotted 16ths with no "3" bracket. `pieces()` rounds durations to 1/8 beats (`index.html:709`).
- The editor shows "Bar 2: 3 of 3 beats" in red and offers *Fix bar length*. `barOk()` needs the sum to be within 0.000001 of the bar length (`index.html:1075`), and 3 × 0.3333 = 0.9999. *Fix bar length* would add a 0.0001-beat rest.
- Playback timing is correct.

The import prompt tells Claude to use 0.3333 for triplets, so any imported song with triplets will hit this.

Fix: use a tolerance of 0.01 in `barOk()` and in the rest padding in `fromCompact()` (`index.html:294`). Draw tuplets with `VF.Tuplet` when a group of durations adds up to a whole beat in thirds.

### B5. HEIC photos fail with an API error on desktop browsers (from the code)

`shrink()` converts each photo to JPEG through `createImageBitmap`. Chrome and Firefox on desktop can't decode HEIC, so `shrink()` sends the original file (`index.html:1308`). The server labels every image `image/jpeg` (`tools/piano.js:154`), and the Claude API refuses it. The user sees "Claude API error 400: …".

iPhone Safari converts HEIC to JPEG when you pick a photo, so phones are mostly fine.

Fix: when `createImageBitmap` fails, stop and say "This photo format can't be read in this browser. Save it as JPEG or PNG and try again."

### B6. Pages are dropped without saying so (from the code)

PDFs stop at 6 pages (`index.html:1294`). Images stop at 8 (`index.html:1352`, and again on the server at `tools/piano.js:153`). A 10-page score imports as a shorter song with no warning.

Fix: show "Only the first 6 pages were read." in the import message.

---

## 3. New-user experience

### U1. On a phone, the first screen has no music

At 375×812, the song bar, title and tool rows take about 490px. The dock (edit bar, keyboard, play row, tempo row) takes about 310px. Nothing of the score is visible until you scroll. In piano-score view you then see about two bars at a time.

Suggestions, in order of effort:

1. Fix B1 (frees 50px).
2. On narrow screens, put View, Key and Hear into one *Options* button that opens a sheet.
3. Put the tempo slider on the same row as play, or behind a tap on the bpm number.
4. Let the header scroll away and keep only the dock fixed.

On an 800×600 laptop window with the keyboard open, the score gets about 150px. A shorter keyboard (for example 70px) when the window is under 700px tall would help.

### U2. Guests don't know they don't need a password

Anyone can open the app and practise. But if a guest taps *Add song* or *Edit*, they get "Enter the app password" with no hint whose password it is or that they can practise without it.

Suggestion: show a small line near the song bar for visitors who aren't unlocked: "You can play and practise. Changes need the owner's password." Or move *Add song*, *Remove* and *Edit* behind a small *Owner* button.

### U3. Add song doesn't say up front what will work

The dialog invites photos, PDFs and text, but on a server without an API key, the user only finds out after picking files and pressing *Convert*. The error says "Photo reading isn't set up on this server yet (it needs ANTHROPIC_API_KEY)", even when the user pasted text. The variable name means nothing to a visitor.

Suggestion: the page already knows (`API.ai`). When it's off, show "On this server, only MusicXML and song JSON can be added." in the dialog, and remove the variable name from the message.

### U4. The tappable parts are hard to discover

A first-time user doesn't know they can tap a bar to start there, or tap a chord name to see it. The only hint ("Tap a chord name in the score…") is inside the keyboard panel, which is hidden by default.

Suggestion: on the first visit, show one line under the section chips: "Tap a chord to see it on the keys. Tap a bar to start playback there."

### U5. Keyboard and screen-reader gaps

- The × that deletes a section is a `<span>` inside the chip's `<button>` (`index.html:949`). It can't be reached with the keyboard, and it's a nested control.
- Bars are `<div>`s, so you can't set a start bar or mark a section without a mouse or touch.
- The password dialog doesn't close on Escape, and focus isn't kept inside the dialogs.

### U6. Name

The home page says "Piano Practice Room", the app header says "Practice room", and you called it "Piano Station". Pick one.

---

## 4. Security and operations

| # | Issue | Risk | Suggestion |
|---|---|---|---|
| S1 | **Whoever saves first sets the password** (`tools/piano.js:46`). Live is already set. But after `auth.json` is deleted, or on a new environment, any visitor who saves first owns the app. | Low today, real after a reset | Let the server read an optional `PIANO_PASSWORD_HASH` secret, or require a one-time setup code from an env var. |
| S2 | **Every song is public.** `GET /api/piano/songs` needs no password, while the songs repo is meant to be private. Songs imported from photos of published sheet music can be downloaded by anyone with the URL. | Depends on what you import | If that's not what you want, add a view password, or keep imported songs unlisted. |
| S3 | **Login lockout is shared by everyone** (`tools/piano.js:45`). Five wrong tries from anyone lock everyone out for a minute. A script could keep you locked out. | Low | Count failures per IP (`app.set('trust proxy', true)` on Fly, then `req.ip`). |
| S4 | **`/transcribe` forwards any prompt to Claude with your key.** The page builds the prompt and the server only relays it. If the password leaks, the endpoint is a general Claude proxy at Opus prices, with no daily limit. | Low, cost risk | Build the prompt on the server and take only the text and images from the page. Add a simple daily request count. |
| S5 | **GitHub calls have no timeout** (`tools/piano.js:70`). `GET /songs` waits for boot, so a slow GitHub can stall the first page load for minutes. | Medium once sync is on | Pass `signal: AbortSignal.timeout(10000)` to `fetch`. |
| S6 | Deleting a song file on GitHub doesn't remove it from the app. | Low | Documented in `README.md`. Fine as is. |

---

## 5. Suggested improvements

### Do now (under an hour, no design decisions)

1. Add the two secrets and create the songs repo (section 1).
2. Fix B1 (one CSS line) and B2 (a marker file).
3. Add a 10-second timeout to the GitHub calls (S5).
4. Show the "first 6 pages only" and HEIC messages (B5, B6).

### Next (a few hours each)

5. Phone layout (U1).
6. Guest hint and clearer Add song dialog (U2, U3).
7. Minor-key spelling and triplets (B3, B4).
8. A small test file for the music functions. `keyCtx`, `parseChord`, `transposeChord`, `pieces` and `fromCompact` are pure functions. Moving them to a `music.js` file next to `index.html` would let one `node --test` file cover them. B3 and B4 are exactly the kind of bug those tests would catch.

### Practice features worth considering

- **Tempo ramp.** Start a loop at 70% speed and go up 5% each time through, up to the target tempo. This is the most common way teachers tell students to practise a hard bar.
- **Left hand or right hand only.** In piano-score view, let the user mute either staff, so they can play the other hand along with the app.
- **Wait mode with a MIDI keyboard.** Chrome on desktop and Android supports Web MIDI. The app could wait until the right note is played before moving on. Safari doesn't support Web MIDI, so this would not work on iPhone.
- **Practice log.** Record which sections were looped, how many times, and at what tempo, per browser. It shows progress over a week.
- **Count-in on every loop**, or a one-bar gap between loops, so the player has time to reset their hands.
