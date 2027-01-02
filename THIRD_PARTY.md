# Work by others

## Included in this repository

| What | Where | License | Source |
|---|---|---|---|
| OpenSCAD 2026.12.19, WebAssembly build for the web | `configurator/wasm/` | GPL-2.0-or-later, with an exception for linking CGAL. [Text](LICENSES/GPL-2.0-or-later.txt) | [Official snapshot](https://files.openscad.org/snapshots/OpenSCAD-2026.12.19-WebAssembly-web.zip), [source code](https://github.com/openscad/openscad) |
| Liberation Sans, Regular and Bold | `configurator/fonts/` | SIL Open Font License 1.1. [Text](configurator/fonts/LICENSE-Liberation.txt) | Copyright Google Corporation and Red Hat, Inc. |
| Printer, process, and filament presets of Bambu Studio | `configurator/profiles/` | AGPL-3.0. [Text](LICENSES/AGPL-3.0.txt) | [Bambu Studio](https://github.com/bambulab/BambuStudio) |
| Filament names, colors, and product codes of Bambu Lab | `configurator/filaments.js` (the tables) | AGPL-3.0, as above | Bambu Studio, `filaments_color_codes.json` |
| Printer, process, and filament presets of OrcaSlicer 2.4.2 | `configurator/profiles/orca/`, speeds in `configurator/printers_data.js` | AGPL-3.0, as above | [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer) |
| Filament names and colors of other makers | `tools/filament_facts.json`, `configurator/filaments_data.js` | see below | see below |

**OpenSCAD.** The two files are used unchanged; `configurator/wasm/README.txt` has the checksum of the archive. The build contains further free libraries, each under its own license.

**Bambu Studio.** Its repository is licensed under the AGPL-3.0 and names no exception for the presets. The files here are changed: `tools/make_filaments.py` resolves the inheritance between presets, leaves out some fields, and stores filament presets as differences. They were made from Bambu Studio 02.09.02.65. The page copies the presets for your printer into the 3MF file it makes, just as Bambu Studio does when it saves a project. The presets include Bambu Lab's start and end G-code.

**OrcaSlicer.** The presets of other makers' printers are changed too: `tools/make_printers.py` resolves the inheritance, lets OrcaSlicer itself bring every setting to its present name, leaves out what is the same for all printers, and stores the rest as differences. The page writes them into the 3MF file for OrcaSlicer and Snapmaker Orca, as these programs do when they save a project.

**The sky.** `configurator/themes/sky_data.js`: places, brightness, colors and distances of stars, clusters, nebulae and galaxies come from [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) (CC0); seven stars and fifteen objects that it lacks were entered by hand. The lines of the constellations were drawn for this project. The formulas for Sun, Moon and planets were fitted to positions from [NASA/JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) (DE441). The picture of the Moon is made from data of NASA's Lunar Reconnaissance Orbiter (LOLA, LROC). `configurator/themes/sky_places.js`: cities from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), time zones from the [tz database](https://www.iana.org/time-zones), both public domain. `tools/sky_data/` has the scripts that made these files. Left out on purpose, because people sell prints: the Yale Bright Star Catalogue (rights not clear), and the Hipparcos, Tycho and Gaia catalogues of ESA (not for commercial use).

**Facts about printers.** Bed sizes, heights, nozzles, and filament changers were read on the makers' own pages. `tools/printer_facts.json` names the page for each printer.

**Filaments of other makers.** `tools/filament_facts.json` names the source of each line. Colors of Prusament, Polymaker, and Overture are the values their makers publish. Most others come from [SpoolmanDB](https://github.com/Donkie/SpoolmanDB) (MIT, Copyright (c) 2024 Donkie) and the [Open Filament Database](https://github.com/OpenFilamentCollective/open-filament-database) (MIT). Some of eSUN's are measured colors from [filamentcolors.xyz](https://filamentcolors.xyz) (CC BY 4.0). Colors on a screen are close, not exact.

**Heights of real places** (`configurator/themes/topo_places.js`, `configurator/themes/topo_globes/`; changed: cut out, made coarser, packed). Every packed place names its own sources, and the page shows them beside the map.

| What | License | From |
|---|---|---|
| SRTM, 3DEP (NED), GMTED2010 | Public domain | U.S. Geological Survey |
| ETOPO1 | Public domain | U.S. National Oceanic and Atmospheric Administration |
| EU-DEM | Free, full and open, [Regulation (EU) No 1159/2013](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32013R1159). Produced using Copernicus data and information funded by the European Union - EU-DEM layers | European Union |
| Moon (LRO, LOLA), Mars (MGS, MOLA), Mercury (MESSENGER), Venus (Magellan), Ceres and Vesta (Dawn, NASA/JPL-Caltech/UCLA/MPS/DLR/IDA), Pluto and Charon (New Horizons, Schenk et al. 2018, doi 10.1016/j.icarus.2018.06.008) | NASA and USGS data; please cite the authors | [USGS Astrogeology](https://astrogeology.usgs.gov/search), [PDS Geosciences](https://pds-geosciences.wustl.edu/) |
| Brightness of the Moon (LROC) | NASA | [Scientific Visualization Studio 4720](https://svs.gsfc.nasa.gov/4720) |

Names and positions on other worlds (`configurator/themes/topo_names.js`) are from the [Gazetteer of Planetary Nomenclature](https://planetarynames.wr.usgs.gov/).

## Loaded by the page, not included

| What | License | From |
|---|---|---|
| three.js 0.147.0, with OrbitControls and RoomEnvironment | MIT | cdn.jsdelivr.net |
| Archivo and Inter (web fonts) | SIL Open Font License 1.1 | fonts.googleapis.com |
| Heights of a place somebody chooses (only after a press on the button): [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | [Open data of many makers](https://github.com/tilezen/joerd/blob/master/docs/attribution.md); the page names those of each map | s3.amazonaws.com/elevation-tiles-prod |
| Rivers, roads, trails, names of a place (the same) | OpenStreetMap data, [ODbL](https://www.openstreetmap.org/copyright), in the scheme of [OpenMapTiles](https://openmaptiles.org/) (CC BY 4.0). Whoever passes on or sells a print with them says so: "Map data from OpenStreetMap, openstreetmap.org/copyright" | [OpenFreeMap](https://openfreemap.org/), tiles.openfreemap.org |
| Letters of the themes (themes/letters.js), and more with accents (themes/letters_more.js) | outlines of Liberation Sans Bold, SIL Open Font License 1.1 (configurator/fonts/LICENSE-Liberation.txt) |
| Small pictures of the looks (themes/looks/*.jpg) | drawn by this project, changed, from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/): San Francisco (wood), Mount Fuji (night) and Hawaii (bold): U.S. Geological Survey (SRTM, GMTED2010), and for San Francisco and Hawaii also NOAA (ETOPO1); Matterhorn (plaster) and Santorini (atlas): produced using Copernicus data and information funded by the European Union - EU-DEM layers; Geirangerfjord (detail): © Kartverket (CC BY 4.0); Grand Canyon (earth): U.S. Geological Survey (3DEP). The map in detail.jpg: © OpenMapTiles, data © OpenStreetMap contributors (ODbL). The layers of rock in earth.jpg: Macrostrat (CC BY 4.0) | on this page |
| Letters of the looks (themes/looks_letters.js) | outlines of Liberation Sans Regular and Liberation Serif Bold 2.00.1, SIL Open Font License 1.1 (configurator/fonts/LICENSE-Liberation.txt) |
| Names, ages and thickness of the rocks in the Grand Canyon (themes/block.js) | [Macrostrat](https://macrostrat.org), column 491, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), changed: thickness is the middle of the thinnest and the thickest, ages are rounded. Nothing is asked while the page runs |
| Heights of a place on another world (the same) | NASA and USGS data, as above | asc-pds-services.s3.us-west-2.amazonaws.com |

## Based on

**Gridfinity**, by Zack Freedman, released under the MIT license according to [gridfinity.xyz](https://gridfinity.xyz/). The model reproduces its grid and base dimensions; no Gridfinity files are included.

The names of makers, printers, filaments, and slicers are trademarks of their owners and are used only to say what the files work with.
