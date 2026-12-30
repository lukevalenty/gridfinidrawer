# GridfiniDrawer

A storage system for your things that you design yourself and print at home. You choose the size, every drawer and what goes inside it, the labels, and the colors; the parts snap together without screws or glue. It is compatible with [Gridfinity](https://gridfinity.xyz/), so bins you already have fit too.

**[Open the configurator](https://lukevalenty.github.io/gridfinidrawer/)**

![The configurator with a three-drawer cabinet, its top drawer open](docs/images/configurator.jpg)

This repository holds the parametric model (OpenSCAD) and a configurator that runs in the browser and makes a ready-to-print file. The original design is on [MakerWorld](https://makerworld.com/en/models/2243182).

## Features

- Cabinets from 1 to 8 grid units wide and 2 to 8 deep, with up to 28 drawers. The drawers can differ in height. The printer's bed sets the practical limit.
- Snap joints on every edge. The cabinet panels go together in any order, and every main part carries its own name.
- Drawer slides with stops, and levers to take a drawer out.
- Or drawers without sliders, 4 units and higher, all in one piece or with a click-on front. Squeeze two pads to take one out.
- Thin drawers for one layer of pencils, about 11 mm each, with or without sliders, and slim ones, 24 mm high.
- Low drawers for Gridfinity bins of 2 and 3 units, 20 to 31 mm each, with or without sliders. The drawer above is their lid. Also with a flat bottom or with compartments.
- [Take a picture. Get it organized.](#take-a-picture-get-it-organized) An assistant looks at a messy place, helps today, and plans bins or a whole storage system around your things if you like (experimental).
- Choices for every single drawer: its height, how it slides, its bottom, and its handle.
- Bins and holders made to measure for tools, kitchen, desk, and craft things, loose or built into a drawer (experimental, see below).
- Optional: carry handle, lock for all drawers, covered drawers, and rounded edges.
- Drawer handles that fold out and lie flat otherwise; or standing ones, or none, for all drawers or for single ones.
- Feet that also let cabinets stack: soft TPU ones printed into the bottom in one go, solid ones without any TPU, or separate TPU ones to push in.
- A base for cabinets that stand on the floor, with room for your toes, under one cabinet or a whole row.
- Labels with raised or engraved text, and words and marks on bins in a second color that you choose.
- A QR code on the back of the cabinet, if you like: scan it to open exactly that design again, for a spare part or a second cabinet.
- Several cabinets on top of each other and side by side: place your own designs and shared ones, see what fits, get one-tap fixes, and share the whole arrangement with one short link.
- No need to print everything at once: "One drawer at a time" starts with a few bins, then their drawer, which already works as a tray on the table, then the cabinet, then the next drawer. Every step has its own print file and instructions, and the page remembers what is printed.
- A print planner for one cabinet or all of them on several printers: one file per printer, a timeline, and what an extra spool would save.
- Assembly instructions in pictures for exactly your design: step by step on the screen, or as a PDF.
- A configurator for phones, tablets, and computers, with a live 3D view, filament colors, share links, and a print file with all plates laid out.
- Over 170 printers of 30 makers: Bambu Lab, Prusa, Creality, Snapmaker, Anycubic, Elegoo, Qidi, Flashforge, Sovol, Voron, and more, with files for the slicer you use. If yours is missing, type in its bed size. Filament colors of 17 makers, or any other filament you have. (All printers but those of Bambu Lab are experimental, see below.)

![Two ordinary drawers and three pencil drawers in one cabinet, the top one open](docs/images/pencil-drawers.jpg)

### Experimental features

These are in the configurator, but no good test print is on record yet. They may need changes. The page marks them with an "Experimental" badge and lists the ones in your design before you print.

- A cover for a drawer: it slides shut over the bins, so you can carry the drawer like a case, and open it lies under the drawer. All its parts are printed, 4 wide and 4 deep; the newest cover and handle are not judged as a set yet. The cover needs TPU 75A and a printer that prints it together with PLA
- For thin drawers: a handle that swings out at the press of a button (a small grip in the middle on narrow cabinets), a handle that folds flat into the front (the handle is printed and works well, a whole drawer with it not yet), and flaps that lift the pencils (the stop that you squeeze to take the drawer out is printed and works well)
- The drawer lock on cabinets 4 to 7 wide: it has a new lock spring that snaps to both ends (test-printed 3 wide and good, wider ones not yet)
- The drawer lock on thin, slim or low drawers (on ordinary ones, with and without sliders, it is printed and works well)
- Bins for household things, loose or built into a drawer, and bins without a cabinet, for a drawer you already have
- Solid feet, and TPU feet that you push in (the ones printed into the bottom are printed and work well)
- Keys that join cabinets side by side
- A screw, a rod, or filament instead of the printed hinge pin in the carry handle

If you print one of them, please [tell us how it went](#reporting-a-problem). The list is kept in one table, `configurator/experimental.js`.

![A carry case with a handle, a lock bar, and fold-out pulls](docs/images/carry-case.jpg)

## Take a picture. Get it organized.

Send a picture of the drawer, shelf or corner that gets on your nerves, just as it is. You first get something that helps today, usually without printing. If printed bins would make it better, you get an offer: what, about how long, how much filament. Stop there, or go on place by place, up to a whole room with everything fitted. (Experimental.)

**On your phone:** open the configurator and tap [Take a picture. Get it organized.](https://lukevalenty.github.io/gridfinidrawer/#photo) It opens Claude or ChatGPT with a message that is already written. Add your picture, send it, and tap the link you get: your plan opens in the configurator. Any other assistant works too if it can see pictures. What it reads is one page, [organize.txt](configurator/organize.txt).

**With Claude Code**, or another assistant that can see pictures and run Node, there is more: sizes, lists of your things, whole rooms. Tell it:

> Read https://github.com/lukevalenty/gridfinidrawer/blob/main/skills/organize-from-photos/SKILL.md and look at this picture. What can I do about it today?

**Drawers you already have** work too: a kitchen, a desk, a tool chest. No tape measure needed: print a page, lay four cards into the corners, take a photo. Or type width, depth and free height in. The plan fills these drawers first. The bins stand on a non-slip mat, or on a light printed grid that takes no height, if you like. New cabinets come only for what does not fit, if you want them. This is experimental: the grid and the trays are not test-printed yet.

The tool uploads nothing: photos and lists stay on your computer. The assistant itself does see the pictures you give it. Any printer works: say its name, or its bed size.

Want an exact list of everything first? Spread your things on the floor, put a few printed [markers](skills/organize-from-photos/assets/markers-a4.pdf) ([US Letter](skills/organize-from-photos/assets/markers-letter.pdf)) between them, and walk around taking pictures, or film it. The [picture guide](skills/organize-from-photos/references/floor.md) shows how. The tool makes one map of the floor and counts each thing once.

So far it has only been tried with computer-made pictures, and the bins are not test-printed. Check the numbered photos it shows you, measure the heights it asks for, and print the small test first.

To keep the skill in Claude Code:

```sh
git clone --depth 1 https://github.com/lukevalenty/gridfinidrawer ~/gridfinidrawer
mkdir -p ~/.claude/skills
ln -s ~/gridfinidrawer/skills/organize-from-photos ~/.claude/skills/
```

## Printing

1. Open the configurator, choose your printer, and set up your cabinet.
2. Press **Get print file** and open the file in your slicer. The page says what to do there.
3. Print the plates as they are placed.

The parts are made for PLA, a 0.4 mm nozzle, 0.2 mm layers, and the standard profile, without supports. 

The feet start as TPU printed into the bottom panel where the printer can do that: on Bambu Lab's H3C, H2C, H2D, H2D Pro, X2D, and P3C, and on printers with several toolheads that take soft TPU, like the Snapmaker U1 and the Prusa XL. You need a spool of TPU for them. All other printers start with solid feet in the cabinet's own plastic, and so do cabinets too big for both nozzles of a printer with two. You can pick another kind under **Extras**. Every kind fits the same cabinet tops.

The lock frame has to be solid (100 % infill); the 3MF sets that for you.

### Which slicer

| Slicer | What you get | Tried |
|---|---|---|
| Bambu Studio | One project with plates, colors, and settings, for printers of Bambu Lab | Printed many times |
| OrcaSlicer | The same for the other printers, with OrcaSlicer's own presets. For 22 printers it has none that work: they get the plates and colors only | Sliced on a computer, not printed: whole cabinets for 16 printers of 10 makers, in two colors |
| Snapmaker Orca | The same for printers of Snapmaker | The settings match its own presets. Nobody has opened a file in it yet |
| Creality Print, Anycubic Slicer Next, ElegooSlicer, QIDI Studio, Orca-Flashforge | One project with plates and colors. You choose the printer and its 0.20 mm settings | Not yet |
| PrusaSlicer | One 3MF for each plate, with colors and infill. You choose the printer and its 0.20 mm settings | Not yet |
| Cura or any other | One 3MF for each plate, only the parts | Not yet |

**Printers of other makers than Bambu Lab are experimental.** Their sizes and settings come from the makers' pages and from OrcaSlicer, but the project has printed on Bambu Lab printers only. Print one drawer first: it shows whether the joints fit. Then please tell us how it went, good or bad: on the page, under **Print**, press **Tell us how it went**. The report opens on GitHub with your printer, your slicer and a link to your design already filled in; you add how it printed.

## Reporting a problem

In the configurator, press **Report a problem** at the bottom of the settings. It opens a new issue on GitHub with the steps to reproduce already filled in: a link to your design, what you pressed last, errors, and your browser and screen size. Add what happened, and send it. Nothing is sent before that. The link includes the words on your labels. The report does not include the name of your design, your saved designs, or your printers and spools.

You can also [open an issue yourself](https://github.com/lukevalenty/gridfinidrawer/issues/new/choose). For a part that does not fit, say which printer and filament you used; a photo helps a lot.

## Running the configurator on your computer

You need Python 3 and Node.js. Nothing has to be installed from a package manager.

```sh
configurator/build.sh
python3 -m http.server -d configurator 8000
```

Then open <http://localhost:8000>. The page needs the internet for three.js and its web fonts. The model itself is built in your browser by OpenSCAD. Your browser keeps finished parts for the next visit, on your device only; clearing the site's data removes them, and your saved projects with them.

`build.sh` bundles the model files, builds the pieces for the first pictures ahead (about half a minute), and checks the old share links. Its output can always be made again, so it is not kept in git.

## Changing the model

`model/gridfinidrawer.scad` is the main file; the joints, slides, handles, feet, and so on are in `model/lib/`. You can open it in OpenSCAD by itself, with all settings in the Customizer. A recent development version with the Manifold backend is strongly recommended. To export one part:

```sh
openscad --backend=manifold -D 'part="drawer_face"' -o drawer_face.stl model/gridfinidrawer.scad
```

After a change, run `configurator/build.sh` and reload the page. [CONTRIBUTING.md](CONTRIBUTING.md) has the tests, and [checks/](checks/README.md) has the geometry checks.

| Folder | What is in it |
|---|---|
| `model/` | The OpenSCAD model. `gridfinity_bins.scad` makes Gridfinity bins and holders alone (experimental, not test-printed) |
| `configurator/` | The web page, its build script, and its tests |
| `tools/` | Designs cabinets from the command line (`cabinet.js`); reads printer presets and filament colors from Bambu Studio and OrcaSlicer; holds the facts about printers and filaments of other makers and where each was read (`printer_facts.json`, `filament_facts.json`) |
| `skills/` | Skills for AI assistants: from photos of your things to a storage plan (`organize-from-photos`), designing the best bin for one use (`design-bins`), and judging a bin thoroughly (`evaluate-bins`) |
| `checks/` | Geometry checks: overlaps, hooks, wrong ways to assemble, and more |
| `docs/` | Pictures, and the sizes of household things the bins are made for |

## Let an assistant write the settings

An assistant can design a cabinet, or several that stand together, and answer with a link. Give it the [guide for AI assistants](https://lukevalenty.github.io/gridfinidrawer/llms.txt) and tell it which printer you have, what you want to keep, and how much room there is. The settings stand in the link in plain words:

```
https://lukevalenty.github.io/gridfinidrawer/#printer=P1S&width=4&depth=4&drawers=6:M3+screws,6:M4+screws,2*thin:Pencils
```

The page says what it could not use or had to change. `tools/cabinet.js` does the same without a browser, for scripts and assistants that can run Node:

```sh
node tools/cabinet.js check "printer=P1S&width=4&depth=4&drawers=6:M3+screws,2*thin:Pencils"
node tools/cabinet.js read LINK
node tools/cabinet.js sizes --printer P1S
```

`configurator/agents.mjs` writes the guide from the page's own tables. `build.sh` runs it, and a test fails if the guide is out of date or one of its examples does not work.

## Share links

A share link holds the whole design as a short code after the `#`. Nothing is stored on a server. Cabinets that are alike share what they have in common, so a link to a whole wall stays short. Links that people have sent must keep opening as the same design, so the tables in `configurator/sharecode.js` may only grow at the end. `configurator/tests/old_links.js` opens a set of older links on every build and stops the build if one has changed.

The first part of a link is the address the page was opened at. A host that hides its public address can set `ADDRESS` in `configurator/host.js`.

## Roadmap

- Test prints on printers of other makers

## Licenses

- **Code** (configurator, tools, checks): GNU General Public License, version 3 or later. See [LICENSE](LICENSE).
- **Pictures, printed parts, and the coming manual:** Creative Commons Attribution-ShareAlike 4.0. See [LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt).
- **Model files** (`model/`): either of the two, as you choose.
- **Work by others** keeps its own license. See [THIRD_PARTY.md](THIRD_PARTY.md).

## Credits

- Design: Luke Valenty
- [Gridfinity](https://gridfinity.xyz/) was created by Zack Freedman.
- [OpenSCAD](https://openscad.org/) builds the model, and [three.js](https://threejs.org/) shows it.

GridfiniDrawer is not connected with or endorsed by Bambu Lab or any other maker of printers, filaments, or slicers.
