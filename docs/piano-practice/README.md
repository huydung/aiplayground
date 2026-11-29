# Piano Practice Room

A practice tool for lead sheets and simple piano scores. You can hear a song, loop one section, slow it down, move it to another key, and see any chord on a keyboard. You can also fix notes and chords by hand, and add new songs from a photo, a PDF, MusicXML or song JSON.

- Live: https://hdi.fly.dev/projects/piano-practice/
- Frontend: `projects/piano-practice/index.html` (one file, no build step)
- Backend: `tools/piano.js` (mounted at `/api/piano`)
- Starter song: `piano-songs/deck-the-halls.json`
- Song library: the private repo https://github.com/huydung/piano-songs (`songs/` folder)

---

## Part 1. Using the app

### The screen

From top to bottom:

1. **Song bar.** Pick a song, remove it, or add a new one.
2. **Title and details.** Composer, key, time signature, number of bars.
3. **Tool row.**
   - **View.** *Lead sheet* shows the melody with chord names. *Piano score* adds a bass staff with the chords written as block chords.
   - **Key.** Use − and + to move the song down or up one semitone. You can go 5 down or 6 up. The dropdown jumps straight to a key.
   - **Hear.** Turn the melody, the chords and the count-in on or off.
   - **Edit.** Opens the editor. You need the app password for this.
4. **Section chips.** *Whole song*, then one chip for each practice section. Tap a chip to loop only those bars.
5. **The score.**
6. **The dock** (always at the bottom): play/stop, Loop, Click (metronome), the beat dots, Keys, and the tempo slider.

### Practising

- **Play the song.** Press the red play button, or the Space bar on a computer.
- **Loop a section.** Tap a section chip, then play. *Loop* is on by default. Turn it off to play the section once.
- **Start from a bar.** Tap any bar in the score. Playback now starts there. Tap the same bar again to go back to the start.
- **Make your own section.** Tap *+ Mark bars*, tap the first bar, then tap the last bar. Give it a name and tap *Save*. Saving a section changes the song for everyone, so it asks for the password.
- **Slow down.** Drag the tempo slider or use − and + (2 bpm per tap). You can change the tempo while the song plays.
- **Count-in.** Plays one bar of clicks before the music starts.
- **Metronome only.** Tap *Click* while nothing is playing.

### Chords on the keyboard

- Tap a red chord name in the score. The keyboard opens and shows the chord. You also hear it.
- Pick *Root*, *1st inv* or *2nd inv* to see the other inversions. Tap *Hear* to play it again.
- Tap *Keys* to show or hide the keyboard. When the keyboard is open during playback, the melody note lights up in red and the left-hand chord in grey.
- You can tap any key on the keyboard to hear it.

### What is saved, and where

| What | Where | Who sees it |
|---|---|---|
| Songs, their notes, chords and sections | On the server (and in GitHub, once sync is set up) | Everyone who opens the app |
| Your key, tempo, view, Loop, Count-in and Keys settings | Your browser only | Only you, on that browser |

So if you transpose a song to G on your phone, it stays in G on your phone. It is still in its original key for everyone else.

### Adding a song

Tap **Add song**. You need the password. Then do one of these:

- **Photos of sheet music.** Choose one or more photos. They are read as pages, in the order you pick them. Up to 8 images.
- **A PDF.** Only the first 6 pages are read.
- **MusicXML** (`.musicxml` or `.xml`). This loads straight away and does not need Claude. Compressed `.mxl` does not work; export uncompressed MusicXML instead.
- **Song JSON** (see Part 3). Loads straight away without Claude.
- **Text.** Paste ABC notation, ChordPro, or chords over lyrics. You can also type the title of a traditional song (published before 1929), and Claude writes it out from memory.

Claude reads the music, fills in missing chords, and splits the song into practice sections. Always check the result against your sheet. Claude gets some notes wrong, especially in busy bars or blurry photos.

Photos, PDFs and text only work when the server has an Anthropic API key. MusicXML and song JSON always work.

### Fixing notes and chords

Tap **Edit** and enter the password. Then tap the thing you want to change:

- **A note.** Change the pitch (semitone or octave steps, or tap a piano key), the length, dotted, tie to the next note, rest, or the lyric syllable. Use ◀ and ▶ to step through notes. *+ Note after* copies the note. *Delete note* removes it.
- **A chord name.** Type a new symbol (for example `Am7`, `F/C`, `Gsus4`) and the beat it starts on, then tap *Apply*.
- **An empty part of a bar.** Edit all chords in that bar, add a chord, add an empty bar after, duplicate the bar, or delete it.
- **Song** (in the edit bar). Change the title, composer, key signature, time signature and default tempo. You can also re-split the sections automatically, or copy the song JSON.

If a bar's note lengths don't add up to the time signature, the editor shows the bar count in red. *Fix bar length* pads it with a rest or trims the last note.

*Undo* goes back one step (up to 80 steps). *Discard* throws away everything since you tapped Edit. *Save* (or *Done*) stores the song.

If you edit while the app shows a transposed key, you edit in that key. The app stores the song in its original key.

### The password

- Everyone can open the app, play songs and change their own practice settings without a password.
- Any change to a song needs the password: adding, removing, editing, and saving or deleting sections.
- Once you enter it, you stay unlocked until you have been idle for one hour.
- After 5 wrong tries, the app waits one minute before it accepts another try.

---

## Part 2. Running and maintaining it

### Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000/projects/piano-practice/.

Local data goes to `./data/piano/`. To test with a clean slate without touching that folder, start the server with another data folder:

```bash
DATA_DIR=/tmp/piano-test PORT=3100 node server.js
```

If you open `index.html` directly from disk (`file://`), the app has no server. It stores songs in the browser's localStorage instead.

### Files on the server

On Fly, `DATA_DIR` is `/data` (the `app_data` volume).

| Path | What it is |
|---|---|
| `/data/piano/songs/<id>.json` | One file per song, in the song JSON format |
| `/data/piano/auth.json` | bcrypt hash of the password and the token signing secret |
| `/data/piano/sync.json` | GitHub file SHA for each song, and which saves still need to reach GitHub |
| `/data/piano/seeded.json` | Starter songs from `piano-songs/` that were already copied once. A starter song you remove stays removed. |

Keep `piano-songs/` (in this public repo) for songs that are free to share, like traditional ones. Put everything else in the private songs repo.

### Settings and secrets

| Name | Where to set it | Needed for |
|---|---|---|
| `PIANO_SONGS_REPO` | `fly.toml` `[env]` (already `huydung/piano-songs`) | GitHub sync |
| `GITHUB_TOKEN` | GitHub Actions secret `PIANO_GITHUB_TOKEN` | GitHub sync |
| `ANTHROPIC_API_KEY` | GitHub Actions secret `ANTHROPIC_API_KEY` | Reading photos, PDFs and text |
| `PIANO_SONGS_BRANCH` | optional, default `main` | |
| `PIANO_SONGS_DIR` | optional, default `songs` | |
| `PIANO_MODEL` | optional, default `claude-opus-5-5` | |

The deploy workflow (`.github/workflows/deploy.yml`) copies the two GitHub secrets to Fly on every push to `main`. Empty secrets are skipped. After you add or change a secret, run the workflow by hand from the Actions tab (*Run workflow*).

`GET /api/piano/status` tells you what is switched on:

```json
{"authSet": true, "ai": false, "github": false}
```

### Turning on GitHub sync

1. The private repo `huydung/piano-songs` must exist with a `main` branch. (Created on 29 Nov 2026.)
2. Create a fine-grained token at https://github.com/settings/personal-access-tokens/new:
   - **Token name:** `hdi piano songs`
   - **Expiration:** the longest it offers. Note the date: sync stops when it expires.
   - **Repository access:** *Only select repositories* → `huydung/piano-songs`
   - **Permissions → Repository permissions → Contents:** *Read and write* (Metadata: Read-only is added by itself)
   - *Generate token*, then copy it.
3. Save it as an Actions secret in the `aiplayground` repo. In a terminal (it asks you to paste the token):
   ```bash
   gh secret set PIANO_GITHUB_TOKEN --repo huydung/aiplayground
   ```
   Or on the web: `aiplayground` → *Settings* → *Secrets and variables* → *Actions* → *New repository secret*.
4. Run the Deploy workflow, so the secret reaches Fly and the app restarts:
   ```bash
   gh workflow run deploy.yml --repo huydung/aiplayground --ref main
   ```
5. After about a minute, check that https://hdi.fly.dev/api/piano/status shows `"github": true`.

On start, the server downloads the songs in the repo's `songs/` folder, then uploads every song it has that GitHub doesn't have yet. After that, every save is a commit.

### Turning on photo reading

1. Create an API key at https://console.anthropic.com/settings/keys.
2. Save it as an Actions secret (it asks you to paste the key):
   ```bash
   gh secret set ANTHROPIC_API_KEY --repo huydung/aiplayground
   ```
3. Run the Deploy workflow: `gh workflow run deploy.yml --repo huydung/aiplayground --ref main`
4. Check that `/api/piano/status` shows `"ai": true`.

Each photo import is one Claude request with up to 8 images and up to 16,000 output tokens.

### How sync works

- **Every save** writes the song file on the volume first, then commits it to GitHub. The commit message ends in `[skip ci]`.
- If GitHub doesn't answer, the song is marked as pending. The server tries again on the next save of that song, and on the next start.
- **On start**, the server downloads any song whose file on GitHub is new or has changed since it last saw it. So you can add or edit a song JSON in the repo's `songs/` folder, and the app picks it up the next time the machine starts. Fly stops the machine a few minutes after the last visit, and the next visit starts it again.
- **Deleting a song in the app** deletes it on GitHub too.
- **Deleting a song file on GitHub** does *not* remove it from the app. Delete it in the app instead.

### Resetting the password

There is no "change password" button. To reset it, delete the password file. The next person who saves anything sets a new password, so open the app and save something right away.

```bash
fly ssh console --app hdi -C "rm /data/piano/auth.json"
```

Deleting the file also signs out everyone who is unlocked.

### Backups

With GitHub sync on, the `piano-songs` repo is the backup, with full history. Without it, the songs exist only on the Fly volume. To copy them all off in one file:

```bash
curl -s https://hdi.fly.dev/api/piano/songs > piano-songs-backup.json
```

That file is a JSON array of every song, each with its `id`.

---

## Part 3. Song JSON format

This is the format of the files in `/data/piano/songs/` and in the GitHub repo. *Add song* accepts it too, and *Edit → Song → Copy song JSON* exports it.

```json
{
  "title": "Deck the Halls",
  "composer": "Traditional Welsh",
  "key": "F",
  "bpm": 65,
  "time": [4, 4],
  "sections": [{"name": "A · Deck the halls", "start": 1, "end": 4}],
  "custom": [],
  "measures": [
    {
      "n": [["C5", 1.5, "Deck"], ["Bb4", 0.5, "the"], ["A4", 1, "halls"], ["G4", 1, "with"]],
      "c": [[0, "F"]],
      "t": []
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `key` | Key signature. Minor keys end in `m`, for example `Dm`. |
| `time` | Time signature as `[beats, beat type]`. |
| `sections` | Practice sections. Bar numbers start at 1. |
| `custom` | Sections people marked by hand in the app. |
| `measures[].n` | Melody notes: `[pitch, length, lyric]`. Pitch is like `C4` (middle C), `F#4` or `Bb3`, or `"r"` for a rest. Length is in quarter-note beats: 0.5 = eighth, 1 = quarter, 1.5 = dotted quarter, 2 = half, 4 = whole. |
| `measures[].c` | Chords: `[beat offset in the bar, symbol]`. 0 is the downbeat. |
| `measures[].t` | Indexes of notes in this bar that are tied to the next note. |
| `measures[].time` | Optional. This bar's time signature, only where it differs from the song's, for example `[2,4]` inside a 4/4 song. In the editor: tap an empty part of the bar, then *Time*. |

Limits: up to 300 bars are loaded (the server refuses more than 400). Titles are cut to 80 characters and lyrics to 24 characters per note.

If a song has no chords at all, the app picks simple chords from the melody. If it has no sections, the app makes them, in 2-bar groups for short songs and 4-bar groups otherwise.

### Chord symbols the app understands

Root `A`–`G`, optional `#` or `b`, then one of: (nothing), `m`, `7`, `maj7`, `m7`, `6`, `m6`, `9`, `maj9`, `m9`, `add9`, `madd9`, `11`, `13`, `dim`, `dim7`, `m7b5`, `aug`, `sus2`, `sus4`, `7sus4`, `5`, `mmaj7`. Then an optional slash bass, like `C/E`. `min`, `-`, `Δ`, `M7`, `°` and `ø` also work.

---

## Known limits

- One melody line only. For piano scores, the app keeps the top voice of the right hand and builds the left hand from the chord symbols.
- Triplets play at the right time but are drawn as dotted notes, without a "3" bracket.
- A bar's time signature can only be changed in the editor's bar panel or in the JSON. Import from photos asks Claude to mark changes, but check them.
- Ties are not drawn across a line break.
- Repeats and endings must be written out in full.
- The app does not record or listen to you playing.
