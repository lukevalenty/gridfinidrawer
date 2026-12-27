# case.json: what check.py needs

`scripts/case.mjs` writes it for bins that are in the project. For a new bin, or a rough concept, write it yourself. All sizes in mm; origin at the front left corner of the bin's squares, on the bed; x to the right, y to the back, z up. The bin's file has the same origin.

```json
{ "name": "Bits, tilted rows", "kind": "new", "squares": [2, 1], "floor": 5.8,
  "bin": "bin.stl", "words": "words.stl", "sharp": false, "label_per_thing": true,
  "things": [
    { "name": "PH2", "density": 7, "out": [0, 0, 1],
      "parts": [["cyl", 12, 14, 6, 7.2, 25, 6]] } ],
  "labels": [ { "text": "PH2", "at": [12, 5, 15], "room": [10, 5] } ] }
```

- `bin`, `words`: `.off` or `.stl`. `words`: only raised or colored text; leave it out if there is none.
- `floor`: the height where the things' floor is (5.8 over the bed in this project).
- `things`: every one, in its place, as it rests. 0.1 mm of air under it, or it counts as touching.
  - `parts` make one solid thing out of simple solids: `["box", [x0, y0, x1, y1], z, height, lean]` (leans to the back, degrees), `["cyl", x, y, z, d, height, sides]` (sides 0 round, 4 square, 6 hexagon; d flat to flat; an eighth number: the hole through it), `["ycyl", x, y0, y1, z of the axis, d]`, `["xcyl", x0, x1, y, z of the axis, d]` (a seventh number: the hole; rings and rolls), `["rod", x, y0, z0, y1, z1, d]` (round, at any slant), `["lkey", x, y at the bend, z, thickness, size, long arm, short arm, lean, side]` (hex keys), `["tilt", x, y0, y1, z, width, height, leaning to the right, how far up]`. `["poly", [[x, y], ...], z, height]`. Or `"file": "thing.stl"`.
  - Give the shape that matters for the hand: a fork is a narrow handle and a wide end, not one block.
  - `out`: the direction it leaves in, `[0, 0, 1]` straight up. `density`: g per cm3 of the simple solids.
  - `under`: `[x, y, z]`, a place under a head where a fingertip lifts: how far it gets in is measured.
  - `pull`: `[0, -1]`, for a thing whose far end lies under something (scissors under a roof): if it cannot go straight up, a way is looked for on which its near end is lifted and it is pulled this way, step by step without touching.
  - `sample: true`: only to be seen, not to be taken every day. It must fit, the grip is no gate.
  - `used_up: true`: a pack that gets thinner (tea bags, notes): it is also tried half and a quarter as thick. Its first part must be a box.
  - `loose: true`: poured in, not in a place of its own (screws). Only the grip is measured.
  - `fixed: true`: only in the way (the pile under the top fork).
  - `tip`: for a thing that is pressed at one end so that the other end comes up: `{"about": [x, y, z], "axis": "x", "angle": -18, "press": [x, y]}`. The check turns it in five steps, looks for collisions, tests whether a finger reaches `press`, and measures the pinch in the tipped position.
- `labels`: the words that belong to things or to the whole bin; `room` is the width and depth of the place the text has.
  - `under`: number of the thing that lies on the word on purpose. `turn`: how far the word is turned, in degrees.
- `files`: files that are read back and tested for being closed (`case.mjs`: `bin.stl`, `words.stl`).
- `stacks_at`: how high over this bin the next one stands (multiples of 7); only for bins with an edge to stack on.
- `stacking_room` (true), `cover_gap` (1): how the cabinet is set, for the lowest covered drawer.
- `label_per_thing`: true if every place has its own label.
