# Retrolución: Borikén Libre

Open `index.html` through GitHub Pages (or any web server). Progress saves in the player's browser.
`retrolucion-preview.html` is the same game in one file, for previewing anywhere; it doesn't save progress.

## Folders
- `index.html`: the page itself, its screens and styles, and the list of scripts to load.
- `engine/engine.js`: shared game code (rendering, controls, combat, music, screens, saving).
- `engine/songs.js`: the music library. One token per 16th note; see the notes at the top.
- `stages/chapters.js`: every chapter in order, with its place, year, and map position.
- `stages/<chapter-id>/stage.js`: one stage's content: town grid, art, enemies, objectives, intro, victory, and history text.

## Adding a stage
1. Make a folder in `stages/` named after the chapter id in `chapters.js` (for example `1511-taino`).
2. Copy `stages/1950-jayuya/stage.js` into it, change the first line's id, and edit the content.
3. Add a `<script src="stages/1511-taino/stage.js"></script>` line in `index.html` next to the Jayuya one.
4. Run `python3 build.py` to refresh the single-file preview.

The chapter unlocks automatically once its stage file exists. Chapters unlock in order:
a chapter opens when every built chapter before it is complete.

## Two languages
Any text in a stage or in `chapters.js` can be a plain string (the same in both languages) or
`{ en: '...', es: '...' }`. Engine labels (buttons, statuses, messages) are in the `UI` list near the top of `engine/engine.js`.
The game starts in the player's browser language and remembers their choice.

## People to talk to
Add an `npcs` list to a stage (see `stages/1511-taino/stage.js`). Each person has a position, a name,
a few lines of dialogue, a sprite, and a fact card with its source. Keep them composite characters based
on real roles, and have them say only what the historical record supports.

## Testing chapters out of order
Add `?unlock=1` to the address (for example `index.html?unlock=1`) to open every built chapter.
Players without it still unlock chapters in historical order.

## Architecture tools
- `map.heights`: how tall each kind of building is, for example `{ H: 1.05, C: 1.6 }`. Taller buildings show their upper walls above lower neighbors.
- `map.hidden`: building tiles that block movement but draw no walls, because the stage builds them in 3D (round bohíos, standing stones).
- In a stage's `setup(api)`, `api.P3` builds 3D pieces: `box`, `cyl` (round walls, posts, tanks), `cone` (conical and pyramid roofs),
  `gable` (pitched roofs over a rectangle of tiles), and `wire` / `sag` (overhead lines). See the Jayuya, Taíno, and María stages for examples.

## Memoria
`stages/memoria/memoria.js` holds the Memoria interludes: remembrances, not stages. Each has a symbolic portrait,
a still, and a history card with sources, in both languages. To add a photo to one, set `portrait` to the name of a
window variable holding the image (see `stages/1950-jayuya/portrait.js` for how photos are embedded).

## Finale: recordings and the slideshow

`stages/libre/stage.js` is the finale, Borikén Libre.

**Recordings.** Any chapter can play a real recording instead of a synthesized song. Put the file in an
`assets/` folder and list it by song name in the chapter's `audio` field:

    audio: { danza: 'assets/felices-dias-1910.mp3', borinquena: 'assets/la-borinqueena.mp3' },

In the finale, `danza` plays at the summit as everyone arrives (meant for Morel Campos's "Felices días"),
and `borinquena` plays as the flag reaches the top. Use only recordings that are in the public domain
(in the U.S., recordings made before 1923) or that you have a license for, such as "Verde Luz".
Recordings work in the GitHub Pages folder; the single-file preview does not include them.

**Slideshow.** After the final still, photographs can play one by one before the closing card. Add them to
`victory.slides` in the finale:

    slides: [{ src: 'assets/slides/el-yunque.jpg', caption: { en: 'El Yunque', es: 'El Yunque' }, seconds: 5 }],
