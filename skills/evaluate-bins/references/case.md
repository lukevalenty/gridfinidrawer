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
  - `parts` make one solid thing out of simple solids: `["box", [x0, y0, x1, y1], z, height, lean]` (leans to the back, degrees), `["cyl", x, y, z, d, height, sides]` (sides 0 round, 4 square, 6 hexagon; d flat to flat; one more number: a hole of that size through it, also for `xcyl`), `["ycyl", x, y0, y1, z of the axis, d]`, `["xcyl", x0, x1, y, z of the axis, d]`, `["tilt", x, y0, y1, z, width, height, leaning to the right, how far up]`. `["poly", [[x, y], ...], z, height]`. Or `"file": "thing.stl"`.
  - Give the shape that matters for the hand: a fork is a narrow handle and a wide end, not one block.
  - `out`: the direction it leaves in, `[0, 0, 1]` straight up. `density`: g per cm3 of the simple solids.
  - `loose: true`: poured in, not in a place of its own (screws). Only the grip is measured.
  - `fixed: true`: only in the way (the pile under the top fork).
  - `tip`: for a thing that is pressed at one end so that the other end comes up: `{"about": [x, y, z], "axis": "x", "angle": -18, "press": [x, y]}`. The check turns it in five steps, looks for collisions, tests whether a finger reaches `press`, and measures the pinch in the tipped position.
  - `under`: `[x, y, z]`, the front edge of a head that sticks out over its rest: it is taken with the thumb on top and a fingertip from the front under it. The check measures how far under it the finger gets; 1.5 is the least.
- `labels`: the words that belong to things or to the whole bin; `room` is the width and depth of the place the text has.
  - `under`: the number of the thing it lies under, for a name that is read when its thing is gone. It passes if the thing itself lies open, 60 % of the name is seen with that thing out and all others in, letters are 4 or higher with lines of 0.8, and no other thing in the bin has the same size (within 3). `turn`: 90 if it reads along the thing. Test: `scripts/names_under_test.py`.
- `label_per_thing`: true if every place has its own label.
