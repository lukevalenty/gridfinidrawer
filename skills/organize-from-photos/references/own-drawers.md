# Drawers that are there already

A kitchen, a desk, a dresser, a tool chest, a workbench. Everything here is **experimental: no grid and no tray is test-printed yet.** Say that.

## Ask and measure

For the first loose bins only number 4, the free height, is needed. Width and depth come when the whole drawer is planned.

Ask for every drawer: what it is called, what it is for, whether it is easy to reach. Then width, depth and free height inside. Nobody needs a tape measure for that. `storage.mjs measure` prints this for the person:

1. **Print** [measure-a-drawer-a4.pdf](../assets/measure-a-drawer-a4.pdf) or [-letter.pdf](../assets/measure-a-drawer-letter.pdf). Cut page 1 along its two lines: four cards. The cut need not be exact, and a printer that makes the page smaller is found out from the photo and counted in.
2. **Lay the cards** into the corners of the empty drawer: 1 front left, 2 front right, 3 back left, 4 back right, against both walls, flat.
3. **One photo** from above, the phone held flat, all four cards in it. The same cards then go into the next drawer: one photo each, into `FOLDER/drawers/`, named after the drawer. A second picture of a wide drawer: `Kitchen top 2.jpg`.
4. **Free height**: fold the ramp of page 2, push it under the furniture until its slope touches the lowest edge, read the number.

`storage.mjs drawer FOLDER` gives width and depth, rounded down, and a picture with a green line. **Look at that picture**: the line must follow the walls. It says in one sentence what to do again if a photo is not good enough. For the height it says what to take off the number.

With a 3D printer: `storage.mjs pieces FOLDER P1S` makes four flat pieces and a wedge instead (about 40 g, one plate, `--one-color` for one filament). Any piece goes into any corner. They are also good as markers on a table or a small piece of floor (numbers 57 to 60).

People on their phone can do all of it on the page, `https://lukevalenty.github.io/gridfinidrawer/?measure`, and tell you the three numbers. The picture stays on the phone.

**Typed numbers** are just as welcome:

- **Width inside**: at the front, in the middle, at the back; at the floor and at the top edge. The smallest counts.
- **Depth inside**: behind a lip or lock at the front, up to anything that sticks out at the back.
- **Free height**: from the drawer's floor to the lowest thing that passes over it when it shuts. It is usually less than the drawer's own wall.

The cards see the floor of the drawer. If its walls lean inward, or a rail or lip sticks in above the floor, the bins need that room too: push the cards only as far as the narrowest place, or take the smaller number. If unsure, the smaller number: 2 mm too small costs nothing, 2 mm too big does not go in. Sizes from a shop page are outside sizes. Never plan with a guess, and never read the size from a photo without the cards.

This is **experimental**: it was tested with computer-made photos (at most about 2 mm too small, never too big), not yet with real ones. So try one bin, or one grid piece, in the drawer before the rest is printed.

A picture of the full drawer is good for ideas (what belongs here, what is used). For a full plan everything comes out once, one drawer at a time, and goes on a table or the floor between the markers ([floor.md](floor.md)).

## What the plan does

- The drawers that are there are filled first. Everyday things go where `reach` is `"easy"`, heavy ones not up high, dangerous ones only into drawers with `"safe": true` if small children live there. High things go into high drawers.
- Bins are the same as for cabinets. A long tool that no bin on this printer can hold, or that would waste a big bin, gets a place between the bins and nothing is printed for it ("no bin" in the output).
- A drawer in which everything just lies well gets nothing at all. Say so: "This one needs no printing."
- If not everything fits, the output says what share fits and what one or more new cabinets would take. Ask before you change to `"storage": "both"`.
- `STAYS OUTSIDE` lists what has no place, with the reason. Read it to the person.

## Height

Highest bin = (free height - 2 mm air - mat) / 7, rounded down. 62 mm gives height 8, 48 mm height 6, 140 mm height 19. A thing may stand a little out of its bin, but never higher than the drawer lets through. Bins never stand on bins: with the drawer open, everything is seen and reached at once. In a deep drawer put high things, or flat ones that stand like files (freezer bags, folders, sandpaper, cutting boards), in one layer. The plan says how much height stays free.

## The edges

42 mm squares seldom fill a drawer. The rest is seen on the page and in the link:
- **Under 20 mm**: shared by both sides. The grid closes it.
- **20 mm or more**: all of it on one side, with loose trays for pens, chopsticks, a ruler. Right and front, or `"spare": "left back"`.
There are no half squares: the project has none, and every bin keeps fitting everywhere.

## What keeps the bins from sliding

| `hold` | Height it costs | Plastic and time | Good for |
|---|---|---|---|
| `"mat"` (the usual) | about 2 mm | none; a non-slip mat from the shop, cut to size | from the first bins on |
| `"grid"` | none | about 1 g for each square, 4 to 8 hours for a drawer | when the whole drawer is fitted, no mat is to be had, or the drawer is pulled hard |
| `"none"` | none | none | only a drawer full from wall to wall |

A usual Gridfinity baseplate is not used: it costs about 5 mm of height, and that is often one step of bins in a flat drawer. Our grid is only the frame of it. It has no floor; the bins stand through it on the drawer itself. So it is 2.4 mm high and takes nothing away.

The grid comes in pieces that fit the printer. They hook into each other from above, without screws, magnets or glue; the walls of the drawer hold it all. Each piece says where it goes ("DESK: FRONT LEFT"), and the words read right when it lies right. Front left first, then the next to the right, then the row behind.

The front left piece of the grid can be printed with the first bins; the others hook into it later. Try it in the drawer. A grid is made for one drawer: if that piece is tight or loose, measure again before you print all of it.

## Links

Each own drawer has its own link. It opens on the page with the true size, the space at the edges and the free height, and bins that are too high are marked. The page makes the bins; holders with holes for single things are plain bins there. The grid and the trays come from `bins FOLDER` or `bins FOLDER --drawer A`.
