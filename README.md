# Analogue Intelligence

The website of the Analogue Intelligence Lab, in two forms that share one
visual language:

- **the page**: a single scrolling page with the work, the research, the
  teaching, the people, the sponsors and how to get in touch;
- **the building**: the same lab as a small pixel-art world you walk around.
  Six rooms over two storeys: a coffee lobby, a classroom, a hall of projects,
  a research lab, a partners and sponsors room, and a library up the stairs.

No build step. No bundler. It is a folder of ES modules, two stylesheets, three
font files and a directory of tiny PNG textures.

## The look

Everything comes from the logo: a board of tiles, each a coloured ground with a
circle, a square or a code glyph on it.

| | |
|---|---|
| Colours | ink `#0d0d11`, mint `#b9e3b0`, violet `#9e6fd8`, royal `#2b4fd1`, cyan `#3fc8d8`, plus the PCD poster's cream `#f2ecdc` and yellow `#f4d23c` |
| Headings | Bitcount Prop Single, a pixel face whose dots morph between circles and squares |
| Text | Host Grotesk |
| Signs, code, addresses | Sometype Mono |

The fonts are self-hosted in `assets/fonts` (all SIL Open Font Licence, see
`assets/fonts/LICENSES.md`). Nothing is loaded from a font service.

Where each part of the look lives:

| File | What it decides |
|---|---|
| `src/brand.js` | the palette, the logo layout, and how one tile is drawn. The page mosaic, the floor tiles, the rugs and the sponsor wall all call it |
| `src/styles/tokens.css` | the same colours and the three typefaces, as CSS variables |
| `src/ui/mosaic.js` | the tile burst behind the headings (the PCD poster idea, live) |
| `src/core/Postprocess.js` | the pixel-art pass for the building: `PIXEL` is the size of one art pixel, `PALETTE_HEX` is the list of colours every pixel is snapped to |
| `tools/bake_pixel_textures.py` | the 64 px floor, wall and rug tiles |
| `tools/recolor.py` | the one-off script that moved the building from its old ochre palette onto this one, kept for the record |

Each research area owns a colour, on the page and in the building: software
engineering is royal, artificial intelligence violet, robotics cyan, creative
technology mint.

## Sponsors

One list, `src/data/sponsors.js`, feeds both the Sponsors section of the page
and the sponsor wall in the Partners + Sponsors room. Add an entry and it
appears in both; open places are filled with "Your name here" tiles. Give an
entry a `logo` path (put the file in `assets/sponsors/`) and the page shows the
logo instead of the name.

Current sponsors: Vrije Universiteit Amsterdam (host institution), the Network
Institute, and UUNA TEK, who supply the pen plotters.

## People

`src/data/people.js` holds everyone you can talk to in the building, and the
People section of the page is built from the same list (name and `role`). Each
person has a `room` and a `patrol` loop inside it. Anyone who has not written
their own lines yet uses the shared Lorem Ipsum from `lorem()` at the top of
the file.

## Publications

`src/data/publications.js` feeds the Publications section of the page. Each
entry needs only a `title`; authors, venue, year, status and links are printed
when they are present. The two entries there now are placeholders built from
what the site already says about ZEPHYR and DAEDALUS, so give them their real
titles and authors before this goes live.

## The lab dashboard

`?mode=todos` opens the unlisted project and todo board (`src/todos/`,
`src/styles/todos.css`), backed by the database in `db/`. It is never offered
on the front door and is never remembered as a visitor's choice.

## Writing for it

All visible text, on the page and in the building, follows one rule: say the
thing literally. No metaphors or flourishes where a plain phrase exists, no
dashes, short sentences. A chip over an object describes the object.

---

## Running it

Because it uses ES modules and an import map, it has to be served over HTTP —
opening `index.html` from the filesystem will fail on CORS.

```bash
python3 -m http.server 5173
# then open http://localhost:5173
```

Any static server works: `npx serve`, `php -S localhost:5173`, GitHub Pages.
For Pages, push the whole folder to a repo and point Pages at the branch root.

Three.js is loaded from jsDelivr via the import map in `index.html`. To vendor
it instead, drop `three.module.js` into `vendor/` and change the map to point at
`./vendor/three.module.js`.

## Controls

The standard third-person scheme.

| | |
|---|---|
| `W A S D` | move, relative to the camera |
| `Shift` | run |
| drag with the mouse | look around (sideways turns, up and down tilts) |
| `←` `→` | turn the camera from the keyboard |
| wheel / pinch | zoom |
| `E`, or click an object or person | read it, or talk to them |
| `C` | change your character |
| `M` | toggle the map (click a visited room to go there) |
| `Q` | cycle quality: low / medium / high |
| `P` | toggle the pixel-art pass |
| `N` | mute |
| `Esc` | close a panel |
| phone | left thumb is a stick that appears where you touch, right thumb looks |
| gamepad | left stick moves, right stick looks, A interacts, B or a trigger runs |

The figure turns to face wherever it walks. The camera only turns when you turn
it, except that it drifts round behind you on a long sideways walk, so the
keyboard alone is enough to get anywhere. All of it is in `src/core/Input.js`
(what was asked for) and `src/character/Player.js` (what the figure does about
it); the tuning constants are at the top of `Player.js`.

---

## How it fits together

```
index.html                 font preloads, import map, canvas
src/boot.js                the front door: choose the building or the page
src/brand.js               palette, logo and tile drawing, shared by everything
src/main.js                assembly and the tick loop — start reading here

src/core/
  Engine.js                renderer, chase camera, intro camera, clock
  Input.js                 keyboard, mouse look, touch stick, gamepad, key bus
  Postprocess.js           the pixel-art look: low-res render, palette snap, dither, outline

src/world/
  floorplan.js             ← THE BUILDING. rooms, walls, doors, platforms, stairs
  Building.js              reads the floorplan and raises the shell
  RoomManager.js           the dark-until-entered shrouds and the room signs
  Nav.js                   "if I stand here, how high am I, and is that allowed?"
  Cutaway.js               fades near walls so you can see in
  Door.js                  hinged doors that swing open as you approach
  Ctx.js                   the handle each room builder is given
  props.js                 tables, shelves, lamps, plants, floor-tile paths, signs
  materials.js             palette + textured material factories
  textures.js              cached texture loading
  rooms/*.js               one file per room: what is actually in it

src/character/
  appearance.js            the option set the creator offers + persistence
  figure.js                one parametric chibi, built to order
  Player.js                you
  Npc.js                   colleagues, their patrols, and the manager

src/interaction/           proximity reveal, glow, label chips
src/ui/                    hud, modal, dialogue, minimap, intro, creator, audio
src/data/
  content.js               ← every word an OBJECT says
  people.js                ← every word a PERSON says
  sponsors.js              ← the sponsor list, for the page and the wall
  publications.js          ← the papers listed on the page
src/plain/                 the page: PlainSite.js builds it, copy.js holds its words
src/todos/                 the lab dashboard at ?mode=todos
db/                        the dashboard's database schema
src/styles/                tokens.css (colour + type), ui.css (building), plain.css (page)
tools/bake_pixel_textures.py   regenerates assets/textures
```

The rule the whole thing is built on: **nothing in `rooms/` knows how a wall is
cut, and nothing in `Building.js` knows what a robot arm is.** 

---

## Editing it

### Change what something says

`src/data/content.js`. Each entry is `{ category, title, tag, subtitle, body[],
action }`. `tag` is the line on the little chip that floats over the object;
`body` is the paragraphs in the panel.

> **Check the links.** The GitHub URLs are built from `ORG` at the top of the
> file and guessed repo names (`${ORG}/zephyr`, `${ORG}/atlas`, …). !!!!Point them at
> the real repositories before this goes live.


### Move a wall or add a room

`src/world/floorplan.js` - walls, doorways,
platforms, ramps and stairs all come from there, and the minimap is drawn from
the same data so it can't drift out of step.

To add a sixth room: add a `ROOMS` entry, the `WALLS` that enclose it, a `DOORS`
spec, and a `PLATFORMS` rectangle so `Nav` knows there's a floor. Then write
`src/world/rooms/theroom.js` exporting `buildTheRoom(ctx)` and register it in
`ROOM_BUILDERS` at the top of `Building.js`.

Inside a room builder you have five verbs:

```js
ctx.add(obj, x, y, z, rotY)      // put it in the world
ctx.collide(x, z, w, d, y)       // make it solid
ctx.interact(id, mesh, anchor)   // make it readable, using a content.js id
ctx.lamp(color, x, y, z, opts)   // a practical light + its glow
ctx.tick((dt, playerPos) => {})  // make it move
```

Rooms are ceiling-less on purpose - it's a cutaway diorama, and a ceiling would
be a lid on the box.

### The grounds

The building stands on lawn: `assets/textures/grass.png`, baked with clumped
tone variation and fourteen thousand short blades, plus a darker mown verge
around the walls and ninety scattered shrubs along the approach. All of it is
merged into a handful of draw calls. The forecourt and steps are still stone, so
there is a path to the front door.

### Laying out a room

Rooms are laid out square to their walls. Furniture rotations are multiples of
90 degrees (45 where something is deliberately turned), chairs face what they
are for (a chair's back is on its -z side, so `Math.PI` faces north), and plants
go in corners. Doorways and the walk between them are kept clear.

To lead people to a door, lay a line of floor tiles in the destination room's
colour:

```js
tilePath(ctx, [3.2, 8], [14.4, 8], 'violet', 'mint');
```

### Re-bake the textures

```bash
pip install pillow
python3 tools/bake_pixel_textures.py
```

Every surface is a 64 px tile sampled without smoothing, so one texel is one
visible block. Most are near-white and tinted per material, which is how one
plank pattern serves every floor colour. `tools/bake_textures.py` is the older
painterly set and is no longer used; running it would overwrite the pixel
tiles.

### Daylight and mood

`src/world/sunlight.js` is where the daylight comes from. It
declares ten windows in `WINDOWS`; each one builds leaded coloured glass, a haze
in front of it, a plant growing in the light, and — the part that actually does
the work — a soft pool of colour thrown across the floor. 

The pools are textures, not lights, and deliberately so. Real projected light
through coloured glass means a spotlight with a cookie per window, and the whole
point of `LightPool` was getting the light count down. Painted on the floor they
cost one transparent quad each and can be exactly the shape you want.

To move the sun around, edit `WINDOWS`: `at` is the wall, `along` the position
on it, `inward` the direction the pool is thrown. `GLASS` at the top of the file
holds each room's palette. A window on a wall the cutaway can slice needs
`cut: true` or its glass will hang in mid-air once the wall dissolves.

The overall grade lives in three places: `Engine.js` (background, fog, exposure),
`main.js` (the hemisphere and key lights), and the uniforms at the bottom of
`Postprocess.js` (vignette, saturation, shadow and highlight tints).

### Adjust the look

`src/core/Postprocess.js` — `PIXEL` (screen pixels per art pixel), `PALETTE_HEX`
(the colours everything snaps to), and the uniforms `uDither`, `uInk` and `uAO`.
It is a single fullscreen pass with no addon dependencies, and it fails soft:
if depth textures aren't available it renders straight to the screen.

`src/world/floorplan.js` — each room's `floorTint` and `accent`.

`src/world/materials.js` — `PALETTE` is the colour vocabulary the props use.
