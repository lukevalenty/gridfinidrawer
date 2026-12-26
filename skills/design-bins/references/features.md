# What 3D printing makes possible

Each one: what it is for, when to use it and when not, its geometry, how it prints. Numbers marked as in [numbers.md](numbers.md): S, P, C, J. Modules for those with **(start.scad)** are in [../assets/start.scad](../assets/start.scad).

## Getting things into the hand

**Press one end, the other stands up (rocker seat)** (start.scad). *For*: long things lying close together: pens, drills, wrenches, hex keys, files, brushes. It takes the hand room out of the plan: the thing brings itself up. *Not for*: loose piles, blades (the edge would come up), things whose middle is weak.
- The thing lies on a ridge and on its far end. Between the ridge and the near end the floor drops away (the well).
- Ridge at `a` from the near end; the balance point must be behind the ridge, by 10 % of the length or more, or it stands up by itself. For an even rod: `a` = 0.25 to 0.33 x length.
- The far end rises by `press x (L - a) / a`. With a = 0.28 L and 6 pressed: 15. Aim at 12 or more, so that a finger gets under it. (C)
- Well: deep enough for thing + press + 0.5, open to the side by a finger (16 or more long), so that the pressing finger goes down with it.
- Pressing finger 20 wide against neighbours: places at least 10.5 + half the thing apart, 13.6 for a 6 mm drill, 15 for a 9 mm pen. Closer, two come up. (C: the finger's round end dips between them)
- The far end needs an end wall 4 or higher, or a pocket: it swings up along an arc, `1.0` of room behind it.
- Bent things (hex keys): lie them in their L. A pit under the **bend**, 19 to 24 across and only 3 to 4 deep; each arm rests outside the pit. Pressing the bend lifts both ends (the ridge is the slanted line between the two edges of the pit). Bends 13 to 15 apart along the slanted line. In the trial it worked down to 2 mm keys. (C, not printed)
- Under 2.5 thick or 55 long a finger covers too much of the thing: stand those in holes or give them a small bowl.
- Seat at least 4.6 deep, thin things too, or they jump out when the drawer is slammed; a little more side play for bent things (0.13 x thickness + 1.3), they turn as they rise.
- Prints: everything is a hole from above. The ridge needs no more than a broken edge.

**Two ends offset (zigzag)**: every other thing starts 20 to 30 further back, or lies the other way round (handle, tip, handle). Neighbours at the grip are then two places away. *For*: screwdrivers, brushes, spatulas, wrenches. Two in the width of one handle and one shaft: handles of 34 and shafts of 10 need 24 instead of 37 each. *Not for*: things that must all point the same way (knives; anything taken in the dark).

**Shared finger channel**: one round trough across all places at the grip. Cheap and calm; tool foam makers offer it instead of single notches (S3). It works only if a finger fits *between* the neighbours, so: things 16 or more apart at the channel, or the channel at the ends. Under close things it is a decoration. 40 wide (two fingers side by side, along the thing), floor 10 or more below the thing's middle, ends run out round.

**Finger notches**: rounds on **both** sides at the balance point, 25 to 36 across, reaching out from the thing by 13 at the least (S3, tool foam) and better 16 to 18; as deep as 0.7 of the thing; floor rounded by 4. A notch must not be wider than about 0.75 of the thing's own length there, or nothing holds the thing any more: for a small round thing use two rounds of 22, set further out. One notch is only enough where the thing tips. A notch that reaches out 6 is for a picture, not for a finger.

**Push up from below**: a low spot under one end or corner of a flat thing; press there and it tips like a coin on a finger. *For*: flat things in pockets (rulers, cards lying, phones, gauges). Low spot 20 x 20, 5 or more deep, over 0.35 of the length at most.

**Scoop**: the front wall runs into the floor in a curve; small things are drawn up along it with one finger. Radius 12 to 20, at least 0.6 of the wall's height, the last piece never steeper than 75 degrees at the finger's reach. Slopes flatter than 20 degrees show terraces that hold up washers and needles (C): a round section is better than a long flat ramp.

**Curved on all sides (bowl)**: beads, screws, pins. Floor flat in the middle only as big as a fingertip (10 to 14). Inside depth 20 at most in a one-square bin.

**Pour corner**: one top corner drawn out to a round spout 12 to 15 wide, edge broken: beads, screws, seeds go back into their bag. The lowest edge of the bin must be there when it is tilted 45 degrees.

**Lean**: things standing 10 to 25 degrees back show their face and their label, and rest against something. Leaning needs length: height x sin(angle) sticks out behind. **Count it, it must stay over the bin's own squares.** 15 degrees for cards and bags, 20 to 30 for jars so that labels face the eye (J), 45 the most for round holes printed without supports.

**Steps**: rows behind stand 8 to 15 higher, so that labels and fingers of the row behind are free. In a drawer they cost height: use them in high drawers only.

**Thumb cut**: a round bay, 20 to 24 wide, in the wall in front of a stack or pack; the thumb goes in, the finger behind. *For*: cards, notes, bags, discs. The bottom of the bay reaches 1/3 of the thing's height above the floor or lower.

**Different heights**: long and short taking turns, so that each top stands free of its neighbours. Often comes for nothing with sizes in order.

## Keeping them still

**Cradle**: a round seat 0.35 to 0.55 of the thickness deep. Holds rolling things with no fit at all. The seat 0.5 wider than the thing in all; more, and it wobbles.

**End walls**: the best brake. In front and behind, 13 or higher for heavy things, 6 for light ones; the thing touches after 1 to 3.

**Graded seats**: each place has the length, width and depth of its own thing. The next bigger does not go in: a missing one, a wrong one and the right size are all seen at once. Give up on it only if the set changes often.

**Taper**: the seat gets narrower towards the floor by 1 to 1.5 over its depth. Drops in easily, ends snug; swallows the difference between makers. 2 to 4 degrees, no overhang, no fit to be missed. The best answer to "every brand is different".

**Three ribs instead of a round wall**: soft fits for round things. Three (never four) low ribs 0.8 wide, standing 0.4 into the hole, touch at three lines; a tight one shaves them instead of jamming. *Not for* things pulled out every day.

**Printed spring**: a tongue in the floor plane, 1.2 thick, 25 or longer, that bends *within the layer* and presses the thing with a bump. *For*: travel cases, wall bins, bits. *Not for*: drawers, where gravity does it for nothing. It must be relaxed when the thing is in (PLA creeps, S9) and strained 1.5 % or less when passing. Never a thin wall that stands up and bends sideways.

**Sloping floor**: a floor that falls 5 to 8 degrees towards an end wall keeps rolling things in one known spot, against that wall. Let it fall towards the person: that is where the hand arrives. Not in bins that are meant for sorting by looking.

**Two layers of depth**: thing sunk to 0.5 of its height, its heavy end to 0.7. Deep holds better, shallow gives better. Half is the usual start.

## Telling what belongs where

**Label ledge**: 11 deep in front, 13.6 with the click-in label; its underside runs down to the wall at 45 degrees, no support. In front of the things, never behind standing ones. In plain bins at the back edge, where the finger does not scoop.

**Label at each place**: in front of it and in line with it, letters 5 high. Under 11 of pitch two-digit sizes with a dot ("5.5") get smaller than 3.5: use two lines of labels, or name every second one.

**Sloped label**: the ledge tilted 20 to 30 degrees to the eye. Steps of the layers go through the letters: only with a second color or a click-in label.

**Shape on the floor**: the thing's outline or a symbol engraved in its place, 0.4 deep, says what is missing better than words. Good for children who do not read yet.

**Second color under the top**: a floor in another color makes an empty place shout. Change of color at a layer costs one change, not one for each letter. The same trick as two-color tool foam (S21).

**Size steps as an image**: sizes in order make a slanted line of ends; a gap or a wrong one breaks the line. Free, and works without reading.

**Touch marks**: one, two, three raised dots 1.6 wide, 0.8 high, 2.6 apart, for three things that look alike.

## Changing and growing

**Dividers that move**: grooves every 6 to 10 in two walls, loose plates with 0.3 of play at each side (P for printed gaps). A plate needs a foot or a groove 6 or more high, or it falls over. An extra part to print and lose: only where the content really changes.

**Loose insert**: the block with seats lies in a plain bin. *For*: sets that change, sharing one design for several sets, washing. 0.4 of play all round, a finger hole 20 wide to lift it. Costs two floors.

**Spare places**: one or two blank seats, or a small open tray for the odd bit that belongs to the set (a chuck key, a spare nut). If it is under 24 wide it is a dirt trap: leave it closed.

**Seats that take a family**: AA and AAA by a stepped hole (14.5 above, 10.5 below); metric and inch by taper. Say so in the name.

**Split at a square**: a long bin in two parts that stand side by side in the grid. Better than a bin that no printer can make.

## Kind to the printer and the hand

- **Mouths**: 45 degrees, 1.5 to 3 wide, then a round of 0.5. A 0.3 bevel is only "not sharp", it does not guide anything.
- **Hollow feet** save a third of the plastic, but leave a waffle floor that small parts and swarf fall into and no cloth cleans. Fine under racks nobody looks into. Better: solid flat floor, or feet that are hollow inside and closed above. A closed roof over 35 is too long a bridge, so it needs ribs 10 to 12 apart (J).
- **Solid blocks** are mostly infill, and slow. A block higher than 15 around few holes: sink the space between them, or stand rings and walls instead.
- **Openings downwards** let crumbs fall into the drawer. In a kitchen: no.
- **Flat calm top**: everything that is not a seat is one plane at one height, with one radius at all openings.
