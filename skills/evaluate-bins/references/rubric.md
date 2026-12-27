# Rubric

## Gates: one failure means "not ready"

| Gate | Failed when | Who checks |
|---|---|---|
| Prints | more than one loose piece, anything starting in the air, overhang over 45 degrees, bridge over 15 | computed |
| Closed | the saved files, read back, have open edges, edges that touch, triangles the wrong way round, or are not one solid. Tested twice: with identical points joined, and rounded to 0.0001 as the page writes them | computed |
| Standard foot | the foot is off by more than 0.05; screws, magnets, anything to buy | computed, judged |
| Stacks (only with an edge to stack on) | the same bin on top goes less than 0.30 or more than 0.40 down between the slopes, or does not rest on all four sides | computed |
| Fits | less than 0.3 of play in all, touches the bin or its neighbour, the biggest common maker's thing does not go in | computed, sizes judged |
| Comes out | blocked on its way (straight up, or lifted at one end and pulled where the bin is made for that), or fingers of 13 do not get around it and there is no other way (scoop, press, push). Things that are all alike: taken in turn, the easiest first, one step has less than 13, or one falls over by itself when the others are gone | computed; bowls and scoops judged |
| Stays in | leaves its place at a stop from 0.3 m/s | computed |
| Stays over its squares | sticks out by more than 0.3 where the next bin may stand | computed |
| No sharp edges | 20 mm or more of unbroken rims (or 5 % of all) | computed |
| Labels seen | a label hidden by more than 40 % both from above and from 30 degrees in front. Under its own thing it may be, if things differ clearly and the letters are 4 high | computed |
| Nothing dangerous | a hand that takes any thing, or feels for one, can meet an edge or a point of the bin; poles that can touch metal; words that promise safety | judged |

## Criteria

Score = sum of weight x level / 4. Levels: 4 as good as it can be, 3 good, 2 works, 1 poor, 0 fails.

| | Weight | 4 | 3 | 2 | 1 | 0 |
|---|---|---|---|---|---|---|
| **out**: take one out | 18 | each at the first go, natural grip, 20 of room or it comes up by itself; works for weak hands | 16 all, or 20 for all but one | 13 to 15 for some, or two moves | under 13 for some; nails, or neighbours come along | most cannot be gripped |
| **back**: put it back | 10 | eyes closed; wide mouth or free drop; no wrong way | a look is needed | must be aimed; mouth only broken by 0.5 | must be fiddled, sorted or stacked | does not stay as put |
| **see**: see and find | 14 | which, where and how big at a glance; an empty place says what is missing | labels all seen, order clear | labels seen but small, far away or for the whole bin only where things differ | must take it out to know | misleads |
| **still**: hold still | 10 | slides under 3, 0.5 m/s and more, leans under 3 degrees, also when half empty | one of these missed by a little | slides up to 20, or leans 5 | slides more, or falls over (FALLS OVER in `check.py`), full or half empty; the bin itself tips under 0.5 g | flies out |
| **safe**: protect and be safe | 12 | cannot hurt anybody or itself; delicate parts touch nothing | fine with normal care | things knock on each other | an edge or tip is free where a hand could go | gate |
| **fit**: many makers, any printer | 10 | the whole common spread works; wrong size is noticed | the usual makers | one maker's sizes, others need an answer changed | tight or wobbly for common ones | gate |
| **space**: use of space | 8 | as dense as a good shop's tray, low enough for a drawer of 4 units, no dead corner | little waste | a third is unused or it needs 5 to 8 units | half is unused, or 9 units and more | a plain box holds twice as much and works as well |
| **print**: easy to print | 8 | no more squares, height or blocks than the things need; no thin parts | a small needless block or a wall higher than it has to be, up to a tenth of the plastic over the floor | up to a third over the floor is needless, or a row of squares too many | more, or fragile parts | gate |
| **clean**: clean and empty | 4 | wipes in one go, no traps | not reached under 0.2 | 0.2 to 0.6 | more, or small parts vanish in it | cannot be cleaned and has to be (kitchen) |
| **grow**: grow and adapt | 3 | takes the next size and another set | one spare place, or easily made anew | fixed set, clearly said | one missing makes it useless | |
| **feel**: look and feel | 3 | one wants to show it to somebody | calm and in order | plain | clumsy, or cluttered | |

**The smooth flat floor is the standard** (the owner's choice: looks, touch and wiping go before grams). It never costs points, and there is no goal in grams per square. In *print* only needless plastic counts: more squares, higher, blocks nobody sees a use for. Name the place and the grams.

The weights are judgement: what happens at every use (out, back, see) is 42 of 100. For blades and children's things *safe* is a gate anyway.

## By kind: what else to look at

| Kind | Who, how often | Also check |
|---|---|---|
| plain | everyone, small parts | the last screw in the back corner; what the ledge hides; pouring out |
| parts | small hands, beads, screws | slope at the finger (60 to 75 degrees), terraces near the flat; needles; pouring |
| wrenches | daily in a workshop, greasy | heads against each other; thickest head; long makers; empty triangle |
| tools | daily | the hand under the handle; pliers that spring open; 100 g at a slam |
| knives | daily, wet hands, not looking | share of each blade that is covered, also with the neighbour missing; does the edge rest on plastic; the point; washing |
| lanes | several times a day | last one of the pile; crumbs; width at the handle; pile against drawer height |
| hexkeys | weekly | the three smallest; colored sleeves; order |
| drills | weekly, one hand, the other holds the machine | press the thin ones between their neighbours; the two on the pads; a longer maker's bit; put one back where its number is; cutting edges |
| pens | daily | press one of the middle ones out; clips; a short stub |
| trace | rarely, dear things | square corners; which side up; will the thing be replaced? |
| rounds | daily | tall ones: drawer height and falling over; bits: is the tip seen; 9 V poles |
| sizes | workshop | labels with all in, from the front; deep and impact ones; a missing one |
| upright | weekly | the last pack leaning over the next bin; half empty: do they fall flat |
| rolls | weekly | partly used rolls; widths; the loose end |

## judge.json

```json
{ "evaluator": "independent", "set": "8 to 19 mm", "use": "ten wrenches, workshop, daily, one hand",
  "levels": { "out": [2, "12 to 15 between the four smallest (check.json), 24 at the biggest"], "back": [3, "..."] },
  "danger": "",
  "findings": [ { "rank": 2, "what": "The four small ones cannot be taken by the shank", "who": "everyone, every time", "evidence": "fingers 12, picture 7", "cure": "let the ring end be pressed so that the other end rises" } ],
  "overrules": [ { "gate": "comes out", "why": "a bowl: it is scooped, picture 6 shows 65 degrees" } ],
  "good": "labels in front of everything", "not_checked": ["a real thing", "greasy hands"], "ask": ["Which one is the hardest to take?"] }
```

`evaluator` is "independent" or "its designer". `danger`: empty, or what fails the gate "nothing dangerous". `overrules`: only for a computed gate that measured the wrong thing, with the reason and a picture; it is printed in the report, never silent. All eleven levels need words of evidence.
