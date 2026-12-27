# If something is missing

**The short way in [SKILL.md](../SKILL.md) needs no tools at all:** a picture, an answer, a link written by hand.

**No Node, but you can see pictures.** Do the same steps by hand:
1. Ask for photos of small areas, 15 to 20 things each. Go through each photo in a fixed grid: top left, top middle ... bottom right. For each part write down every thing, with where it lies ("top left, beside the red box").
2. Go through it a second time from the bottom right to the top left, looking only for what is not on the list. Count again.
3. Send the list, numbered by photo and place, and ask what is missing.
4. Sizes: [sizes.md](sizes.md) and what is printed on the things. Do not measure photos by eye. Ask the person for the rest, longest things and highest things first.
5. Bins: inside width in mm = squares x 42 - 2.9. Inside height = 7 x height - 6 (things may stand 3 mm out). Put things in bins from the longest to the shortest, leave a fifth of each drawer free. Ordinary drawers have height 4 to 20.
6. The cabinet: write a link by hand and ask the person to open it. After the `#` come settings, for example
   `https://lukevalenty.github.io/gridfinidrawer/#printer=P1S&width=4&depth=4&drawers=6:Screws,4:Batteries,4`
   (drawers bottom first, height:label). Say that you could not check it; the page says if something does not fit.
   A drawer that is there already: ask for width, depth and free height inside, where they are tightest. Without a tape measure: `https://lukevalenty.github.io/gridfinidrawer/?measure` gives the three numbers, from printed cards and a photo. Squares = width / 42 and depth / 42, rounded down; what is left over goes to the edges. Highest bin = (free height - 2 mm) / 7, rounded down. Never use a guessed size. The link: `#printer=P1S&own_drawer=412x471x62mm&bins=cutlery,wrenches+8-19,fill`. It shows the drawer at its true size, with the space at the edges.
   Against sliding, a piece of non-slip mat under the bins (it takes about 2 mm), or a printed Gridfinity baseplate (about 5 mm). The light grid that takes no height needs this skill's tool.
   For bins, any Gridfinity bin of the right size works, for example from a free generator.

**No `cabinet.js`** (no copy of the project and no internet): `look`, `check` and `bins --test` work. `plan` needs it. The person can download the project as a ZIP from https://github.com/lukevalenty/gridfinidrawer (green button "Code") and give you the folder; set `GRIDFINIDRAWER` to it.

**No program that opens JPEG** (`doctor` says so): ask for PNG files, or for the person's permission to install Pillow.

**No web search**: use sizes.md and the photo; write no model that you did not read; ask the person to read sizes from packets.

**Pictures only in small resolution**: ask for closer photos of smaller areas. Less than about 3 pixels per mm is not enough for small screws.

**No OpenSCAD**: with a copy of the project the tool uses the one inside it. Without: it writes `.scad` files. The person opens each in OpenSCAD (free), presses F6, then F7 to save the STL.

**No AMS, no TPU, one color**: nothing to do. Bins are one color, and the cabinet starts with feet of its own plastic where the printer cannot mix.

**A printer that is not from Bambu Lab**: give the bed size as the printer, `"220x220"`. All parts are planned to lie on that bed. The link names a Bambu Lab printer as a stand-in, because the page knows no others. Its print file (3MF) opens in PrusaSlicer, OrcaSlicer or Cura, but without the settings: let the slicer arrange the parts again, and use your own printer and PLA settings, 0.2 mm layers, no supports. That way is not tried yet. The bins come as one STL each and work everywhere.
