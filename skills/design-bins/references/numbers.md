# Numbers for bins

**S** source (list in [sources.md](sources.md)), **P** proven in this project's prints, **C** computed from others, **J** judgement: test it.

## Hands

| | mm | |
|---|---|---|
| Index finger width at the middle joint, men 5 / 50 / 95 % | 19 / 21 / 23 | S1 |
| same, women 5 / 50 / 95 % | 16 / 18 / 21 | S1 |
| Fingertip (end joint), young adults, mean: men 15.4, women 13.8 (bone joint, less than the soft tip) | 14 to 15.5 | S2, from a search summary |
| Index finger length, women 5 % to men 95 % | 62 to 82 | S1 |
| Hand width without the thumb, women 5 % to men 95 % | 71 to 96 | S1 |
| Finger notches in tool foam: half circles of 25 (1 inch) on **both** sides of the tool | 12.7 out from the tool | S3 |
| Distance between tools in tool foam | 6 to 10 in thin foam, 10 to 13 in 25 mm foam | S3 |
| Room around a handle that the whole hand grips | 30 to 50 | S4 |

What follows from it for a bin:

| Room | Good | Least | |
|---|---|---|---|
| For one fingertip beside a thing, going down 6 to 15 | **20** | 16 | C |
| The absolute limit, for the pad of a finger pushed in flat against the thing: what tool foam and most socket trays give. Works, feels tight; the gate of `evaluate-bins` | | 13 | S3, C |
| For a child of about five | 12 | 10 | J |
| Going down more than 25 (past the end joint) | 24 | 21 | C |
| Pinch across a thing: thing + a finger on each side | thing + 40 | thing + 32 | C |
| Thumb and four fingers around a handle | 30 above and beside it | 25 | S4, C |
| Whole hand into an open bin | 100 wide | 85 | C |
| How deep fingers must go to hold: flat sides | 6 to 8 below the top | 4 | J |
| Round thing lying: fingers must touch below 0.28 x its thickness from the top, or it squeezes out | 0.5 x thickness | 0.28 x | C, skin friction about 0.5 |
| Widest thing taken with one hand from above | 75 | | J |
| same, a child | 50 | | J |
| How far a thing should stick out to be pulled up with two fingers | 15 to 25 | 10 | J |

**The neighbour rule.** A finger fits between two things if the gap is 16 or more, *or* if the neighbour is lower than the point where the finger ends, *or* if the thing comes up first (press-to-tip). Many bins fail because the gap was counted without the neighbour.

**The next bin is a neighbour too**, as high as yours. The outermost thing needs 20 of room inside your own squares, or it must be gripped front and back, stand higher than the rim, or come up by itself. (Found in the trial: the two outer screwdrivers of an otherwise good concept could not be taken.)

**The one-square trap.** Inside a 1-square bin there is 39 of width. A 5 mm screw between two 20 mm fingers needs 45. Narrow bins must be shallow (20 or less of inside depth), or have a curve to slide things up on. (C; the same complaint is found among users, S5.)

## Eyes

- A person stands in front of an open drawer: eyes 500 to 800 away, looking down at 0 to 40 degrees from the vertical. (J)
- Letter height: distance / 200 (3.5 at 700) is the FAA's guide, 0.007 x distance (4.9) an older quick rule, 10 per metre (7) a generous one. So 3.5 is the least, **5 the target**, 7 fine. (S6)
- Lines of letters: 0.8 or more prints cleanly; 0.42 (one line) is the least. Raised or engraved by 0.4 (two layers). (P for size and fit of labels; J for the limit)
- **Words in one color**: engraved 1.0 deep (five layers) is the standard. In flat light its strokes are about four times as different from the ground as raised text of 0.4 (0.19 at 0.8 deep against 0.05 in a light color, 0.32 against 0.08 in gray; computed with bounced light, not printed). Raised by 0.8 gives 0.12 and hits the drawer above. Letters 5.4 instead of 4.8 high, or bolder, change nothing in contrast, only in size. Leave 0.6 or more of solid under the cut. A second color is still the best label. Always look at a picture in ONE color with flat light. (C)
- A label in front of the thing is hidden by nothing. One behind a standing thing is hidden from the front as soon as the thing sticks out more than the distance times 1.7 (at 30 degrees). (C)

## Movement

- PLA on steel: static friction 0.30 at light load, 0.20 at heavier load (9 N at 30 N, 14 N at 70 N). S7. On smooth floors of a bin things slide easily.
- A thing left free when the drawer stops slides v2 / (2 x 0.25 x g): at 0.5 m/s 50 mm, at 0.8 m/s 130 mm. So **friction does not hold anything**; a wall does. (C) No measured speeds of drawers were found; 0.5 is a quick shut, 0.8 to 1 a slam. (J)
- To get over an edge a thing has to rise by the edge's height h: it needs v = sqrt(2 g h). 3 mm hold up to 0.24 m/s, 6 mm to 0.34, 13 mm to 0.5, 33 mm to 0.8. Rolling things climb with the same sum. (C)
  - Wall in front of and behind anything heavy: 13 or more, or a fit that leaves no room to gather speed (3 or less).
- Something that stands in a hole leans by atan(play / depth): 0.8 in 18 deep is 2.5 degrees (looks straight), 0.8 in 9 is 5 (looks careless). Keep it under 3. (C, J)
- Hole for a standing thing: a third of its height or more, at least 12, unless it is wide (width over half its height). (J, usual in shops' trays)
- The whole bin tips over its foot at (half its depth) / (height of the balance point) times g. Under 1 it can fall over in a slam. Tall bottles in a bin one square deep are about 0.45: make it two deep, or lower. (C)

## Printing (0.4 nozzle, 0.2 layers, PLA)

| | | |
|---|---|---|
| Error of a wall's surface | 0.10 to 0.15 either way | P |
| Rounding of sharp corners by the nozzle | 0.5 to 0.7 | P |
| Things that move past each other, side by side | 0.2 the least that is free, 0.3 feels best | P |
| Above a gap closed by a bridge | 0.6 more than drawn: bridges sag | P |
| Walls: free standing up to 42 high / 60 high / higher | 1.2 / 1.6 / 2.0 | P in drawers, J in bins |
| Thinnest wall anywhere (two lines) | 0.84 | P |
| Overhang | 45 degrees | P, usual rule |
| Bridge | 10 good, 15 the most, both ends held, the short way across | P, usual rule 10 to 20 (S8) |
| Round holes come out smaller | up to 0.2 in diameter | usual, J |
| Text | see "Eyes" | |
| Springs: bend within the layer; strain for something that clicks now and then | 1.5 % or less | P: 0.84 % printed and works, 1.35 to 1.9 % computed only |
| Springs that stay bent | none in PLA: it creeps and lets go within days or weeks | S9, S5 |
| Steps on gentle slopes | a slope under 20 degrees shows terraces 0.55 and wider; small parts catch on them. Use a curve that gets steeper, or 30 degrees and more | C |
| Heat | PLA goes soft at 55 to 60 degrees C: no dishwasher, no hot car, not on a radiator | S10 |
| Washing | soap and warm water by hand; the grooves between layers hold dirt | S10 |

Plastic: 3 to 5 g per square for the foot and floor layers, about 1.0 g per 100 mm of wall 1.2 x 7 high. An hour for about 45 g. A bin over 8 g per square has solid blocks in it: ask why. (C, rough)
