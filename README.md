# GridfiniDrawer

A 3D-printed drawer cabinet for [Gridfinity](https://gridfinity.xyz/) bins. You choose the size, the drawer heights, the labels, and the colors; the parts snap together without screws or glue.

![The configurator with a three-drawer cabinet, its top drawer open](docs/images/configurator.jpg)

This repository holds the parametric model (OpenSCAD) and a configurator that runs in the browser and makes a ready-to-print file. The original design is on [MakerWorld](https://makerworld.com/en/models/2243182).

## Features

- Cabinets from 1 to 8 grid units wide and 2 to 8 deep, with up to 8 drawers. The drawers can differ in height. The printer's bed sets the practical limit.
- Snap joints on every edge. The cabinet panels go together in any order, and every main part carries its own name.
- Drawer slides with stops, and levers to take a drawer out.
- Optional: carry handle, sliding lock bar, covered drawers, rounded edges, fold-out drawer pulls, soft TPU feet that also let cabinets stack, and keys that join cabinets side by side.
- Labels with raised or engraved text.
- Assembly instructions in pictures for exactly your design: step by step on the screen, or as a PDF.
- A configurator with a live 3D view, filament colors, share links, and one 3MF file with all plates laid out for Bambu Lab printers.

![A carry case with a handle, a lock bar, and fold-out pulls](docs/images/carry-case.jpg)

## Printing

1. Open the configurator, choose your printer, and set up your cabinet.
2. Press **Get print file** and open the 3MF in Bambu Studio. If it asks, open it as a project.
3. Print the plates as they are placed.

The parts are made for PLA, a 0.4 mm nozzle, 0.2 mm layers, and the standard profile, without supports. The feet are TPU. The lock frame has to be solid (100 % infill); the 3MF sets that for you.

**Not test-printed yet:** the newest keys on the cabinet panels, which stop a panel from going on the wrong way, and the softer crush ribs in the drawers. Print a small cabinet first and wait with a large one.

## Running the configurator on your computer

You need Python 3 and Node.js. Nothing has to be installed from a package manager.

```sh
configurator/build.sh --fast
python3 -m http.server -d configurator 8000
```

Then open <http://localhost:8000>. The page needs the internet for three.js and its web fonts. The model itself is built in your browser by OpenSCAD.

`build.sh` bundles the model files into `configurator/scad.json` and checks the old share links. Without `--fast` it also renders the example cabinets with the desktop version of OpenSCAD, so that the first picture appears at once. Those files take about 33 MB and can always be made again, so they are not kept in git. Without them, the first picture appears when the engine has started, after a few seconds.

## Changing the model

`model/gridfinidrawer.scad` is the main file; the joints, slides, handles, feet, and so on are in `model/lib/`. You can open it in OpenSCAD by itself, with all settings in the Customizer. A recent development version with the Manifold backend is strongly recommended. To export one part:

```sh
openscad --backend=manifold -D 'part="drawer_face"' -o drawer_face.stl model/gridfinidrawer.scad
```

After a change, run `configurator/build.sh --fast` and reload the page. [CONTRIBUTING.md](CONTRIBUTING.md) has the tests, and [checks/](checks/README.md) has the geometry checks.

| Folder | What is in it |
|---|---|
| `model/` | The OpenSCAD model |
| `configurator/` | The web page, its build script, and its tests |
| `tools/` | Reads printer presets and filament colors from Bambu Studio |
| `checks/` | Geometry checks: overlaps, hooks, wrong ways to assemble, and more |
| `docs/` | Pictures |

## Share links

A share link holds the whole design as a short code after the `#`. Nothing is stored on a server. Links that people have sent must keep opening as the same design, so the tables in `configurator/sharecode.js` may only grow at the end. `configurator/tests/old_links.js` opens a set of older links on every build and stops the build if one has changed.

The first part of a link is the address the page was opened at. A host that hides its public address can set `ADDRESS` in `configurator/host.js`.

## Roadmap

- Printers from other brands
- A print planner that spreads the plates over several printers
- The configurator as a public web page

## Licenses

These licenses are a proposal. They become final with the first public version.

- **Code** (configurator, tools, checks): GNU General Public License, version 3 or later. See [LICENSE](LICENSE).
- **Pictures, printed parts, and the coming manual:** Creative Commons Attribution-ShareAlike 4.0. See [LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt).
- **Model files** (`model/`): either of the two, as you choose.
- **Work by others** keeps its own license. See [THIRD_PARTY.md](THIRD_PARTY.md).

## Credits

- Design: Luke Valenty
- [Gridfinity](https://gridfinity.xyz/) was created by Zack Freedman.
- [OpenSCAD](https://openscad.org/) builds the model, and [three.js](https://threejs.org/) shows it.

GridfiniDrawer is not connected with or endorsed by Bambu Lab.
