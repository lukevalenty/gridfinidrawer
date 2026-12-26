# Work by others

## Included in this repository

| What | Where | License | Source |
|---|---|---|---|
| OpenSCAD 2026.12.19, WebAssembly build for the web | `configurator/wasm/` | GPL-2.0-or-later, with an exception for linking CGAL. [Text](LICENSES/GPL-2.0-or-later.txt) | [Official snapshot](https://files.openscad.org/snapshots/OpenSCAD-2026.12.19-WebAssembly-web.zip), [source code](https://github.com/openscad/openscad) |
| Liberation Sans, Regular and Bold | `configurator/fonts/` | SIL Open Font License 1.1. [Text](configurator/fonts/LICENSE-Liberation.txt) | Copyright Google Corporation and Red Hat, Inc. |
| Printer, process, and filament presets of Bambu Studio | `configurator/profiles/` | AGPL-3.0. [Text](LICENSES/AGPL-3.0.txt) | [Bambu Studio](https://github.com/bambulab/BambuStudio) |
| Filament names, colors, and product codes | `configurator/filaments.js` (the tables) | AGPL-3.0, as above | Bambu Studio, `filaments_color_codes.json` |

**OpenSCAD.** The two files are used unchanged; `configurator/wasm/README.txt` has the checksum of the archive. The build contains further free libraries, each under its own license.

**Bambu Studio.** Its repository is licensed under the AGPL-3.0 and names no exception for the presets. The files here are changed: `tools/make_filaments.py` resolves the inheritance between presets, leaves out some fields, and stores filament presets as differences. They were made from Bambu Studio 02.09.02.65. The page copies the presets for your printer into the 3MF file it makes, just as Bambu Studio does when it saves a project. The presets include Bambu Lab's start and end G-code.

## Loaded by the page, not included

| What | License | From |
|---|---|---|
| three.js 0.147.0, with OrbitControls and RoomEnvironment | MIT | cdn.jsdelivr.net |
| Archivo and Inter (web fonts) | SIL Open Font License 1.1 | fonts.googleapis.com |

## Based on

**Gridfinity**, by Zack Freedman, released under the MIT license according to [gridfinity.xyz](https://gridfinity.xyz/). The model reproduces its grid and base dimensions; no Gridfinity files are included.

Bambu Lab, Bambu Studio, and the printer names are trademarks of their owners and are used only to say what the files work with.
