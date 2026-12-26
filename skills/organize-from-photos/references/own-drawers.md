# Drawers that are there already

A kitchen, a desk, a dresser, a tool chest, a workbench. Everything here is **experimental: no grid and no tray is test-printed yet.** Say that.

## Ask and measure

Ask for every drawer: what it is called, what it is for, whether it is easy to reach. Then the three numbers. `storage.mjs measure` prints this for the person:

1. **Width inside**: at the front, in the middle, at the back; at the floor and at the top edge. The smallest counts.
2. **Depth inside**: behind a lip or lock at the front, up to anything that sticks out at the back.
3. **Free height**: from the drawer's floor to the lowest thing that passes over it when it shuts. It is usually less than the drawer's own wall. Quick test: the highest book or block that still goes in without touching.

To the millimeter is good. If unsure, the smaller number: 2 mm too small costs nothing, 2 mm too big does not go in. Sizes from a shop page are outside sizes. Never plan with a guess, and never read the size from a photo: the program finds markers and things, not the walls of a drawer.

A picture of the full drawer is good for ideas (what belongs here, what is used). To count and measure, everything comes out and goes on the floor between the markers ([floor.md](floor.md)). While it is out: wipe the drawer, throw away what is broken.

## What the plan does

- The drawers that are there are filled first. Everyday things go where `reach` is `"easy"`, heavy ones not up high, dangerous ones only into drawers with `"safe": true` if small children live there. High things go into high drawers.
- Bins are the same as for cabinets. A long tool that no bin on this printer can hold, or that would waste a big bin, gets a place between the bins and nothing is printed for it ("no bin" in the output).
- A drawer in which everything just lies well gets nothing at all. Say so: "This one needs no printing."
- If not everything fits, the output says what share fits and what one or more new cabinets would take. Ask before you change to `"storage": "both"`.
- `STAYS OUTSIDE` lists what has no place, with the reason. Read it to the person.

## Height

Highest bin = (free height - 2 mm air - mat) / 7, rounded down. 62 mm gives height 8, 48 mm height 6, 140 mm height 19. A thing may stand a little out of its bin, but never higher than the drawer lets through. Bins on top of bins are not planned: for everything below you would have to lift one out first. In a high drawer, put high things, or things that stand.

## The edges

42 mm squares seldom fill a drawer. The rest is seen on the page and in the link:
- **Under 20 mm**: shared by both sides. The grid closes it.
- **20 mm or more**: all of it on one side, with loose trays for pens, chopsticks, a ruler. Right and front, or `"spare": "left back"`.
There are no half squares: the project has none, and every bin keeps fitting everywhere.

## What keeps the bins from sliding

| `hold` | Height it costs | Plastic and time | Good for |
|---|---|---|---|
| `"grid"` (first choice) | none | about 1 g for each square, 4 to 8 hours for a drawer | any drawer; bins stay where they are also when half of them are out |
| `"mat"` | about 2 mm | none; a non-slip mat from the shop, cut to size | few bins, heavy things, when printing is too much |
| `"none"` | none | none | a drawer full from wall to wall |

A usual Gridfinity baseplate is not used: it costs about 5 mm of height, and that is often one step of bins in a flat drawer. Our grid is only the frame of it. It has no floor; the bins stand through it on the drawer itself. So it is 2.4 mm high and takes nothing away.

The grid comes in pieces that fit the printer. They hook into each other from above, without screws, magnets or glue; the walls of the drawer hold it all. Each piece says where it goes ("DESK: FRONT LEFT"), and the words read right when it lies right. Front left first, then the next to the right, then the row behind.

**Print one piece and one bin first**, and try them in the drawer. A grid is made for one drawer: measure again before you print all of it.

## Links

Each own drawer has its own link. It opens on the page with the true size, the space at the edges and the free height, and bins that are too high are marked. The page makes the bins; holders with holes for single things are plain bins there. The grid and the trays come from `bins FOLDER` or `bins FOLDER --drawer A`.
