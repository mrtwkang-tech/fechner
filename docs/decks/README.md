# Fechner decks (English)

Four slide decks as plain HTML — open them in any browser, edit, present, or export to PDF.

| File | What it is | Slides |
|---|---|---|
| `2026-10-05_fechner-yc-application_v1.html` | Application deck — idea, problem, solution, technology, team | 39 |
| `2026-10-05_fechner-business-model_v1.html` | Business-model deck — customers, solution, revenue, market, roadmap | 21 |
| `2026-10-05_fechner-pitch-7_v1.html` | 5-minute investor pitch — problem, insight, solution, technology, business, competition, team & ask | 7 |
| `2026-10-05_fechner-pitch-nerd_v1.html` | 5-minute version for builders (engineers, CTOs, founders) — engine constants, gotchas, the agent, rooms | 7 |

The first two were translated from the Korean originals. The two pitch decks carry a speaker script on every slide; the playbook that goes with them is `docs/pitch/2026-10-05_pitch-playbook_v1.md` (one-liners, both scripts, phrases to avoid, hard questions, how to size the ask). The former program logo and name were replaced with Y Combinator (`assets/yc-logo.svg`).

## Editing

- **In the browser:** open the file, press **E** (or click **Edit**), click any text and type. **Ctrl/⌘ + S** (or **Save**) downloads the edited file — put it back in this folder over the old one, so the `assets/` paths still work.
- **In a text editor:** each slide is one `<section class="slide">`, in order, with a banner comment (`<!-- ═══ 07 · Problem 1 · Scale ═══ -->`). Colors and fonts are tokens on `:root` at the top of each file's `<style>`.
- **Charts:** elements with `data-chart` are drawn by a small script from the numbers in the `CHART DATA` block at the end of the file. Change the numbers there, not the drawing. (They are emptied on Save and redrawn when the file opens.)
- **Logo:** replace `assets/yc-logo.svg` to change it everywhere.

## Presenting and exporting

- **P** (or **Present**) — full-screen, one slide at a time. Arrow keys / space to move, **Esc** to leave.
- **N** (or **Notes**) — the speaker script under each slide; editable in Edit mode and saved with the file. The script lives in `<aside class="notes" data-time="0:40">` inside each slide.
- **S** (or **Speaker**) — a speaker window with the script, the next slide and a timer that turns red when you fall behind the plan. Allow pop-ups for the file.
- **PDF** button (or Print → Save as PDF) — one slide per page at 1920 × 1080. Turn on "Background graphics" if your browser asks.
- `deck.html#12` opens slide 12.

## Folder

```
docs/decks/
  2026-10-05_fechner-yc-application_v1.html
  2026-10-05_fechner-business-model_v1.html
  2026-10-05_fechner-pitch-7_v1.html
  2026-10-05_fechner-pitch-nerd_v1.html
  assets/
    deck.css, deck.js      shared slide shell (scaling, present, edit/save, notes, speaker timer, print)
    yc-logo.svg            Y Combinator logo
    fetch-*.svg            the Fetch mascot (calm, cheer, worry, sleepy)
    app-en/*.png           English screenshots of the prototype (index.html?lang=en)
  pdf/                     PDF exports of all four decks
docs/pitch/
  2026-10-05_pitch-playbook_v1.md   how to give the 5-minute pitch
```

## Change log

2026-10-05 · v1.1
- Added the 7-slide investor pitch and the 7-slide builders' version, each timed to 5:00, plus PDFs.
- Deck shell: speaker notes (N) and a speaker window with a timer (S).
- Reason: 5-minute pitches at SF Tech Week and to deeptech VCs ahead of the seed round.

2026-10-05 · v1
- Rebuilt both Korean PDF decks as editable English HTML, keeping slide order and numbering.
- Replaced the former program logo and name with Y Combinator.
- Business-model deck screenshots re-captured from the English view of the prototype.
- Reason: English versions for a Y Combinator application, editable without slide software.
