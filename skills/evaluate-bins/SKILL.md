---
name: evaluate-bins
description: Evaluates a 3D-printed Gridfinity bin or holder thoroughly and repeatably - computed checks (fit with printer error and size spread, finger room with the neighbours in, how hard a slam throws things out, labels seen, edges, overhangs, plastic), judged checks from renders, awkward cases, a score out of 100 with must-pass gates, and a short print test for a person. Use it before a new or changed bin is shown or released, to compare concepts, or when somebody asks whether a bin is good, why it feels bad, or what to improve first.
license: GPL-3.0-or-later
---

# Evaluating a bin

The question is never "is it a good model?" but: *a person wants this one thing out of a drawer, with one hand, thinking about something else. What happens?*

**The designer is not the evaluator.** If you drew this bin, or helped to choose its concept, hand it to another agent with the files, the use, and nothing of your reasoning. If that is not possible, write "judged by its designer" at the top of the report. Do not soften findings, do not praise effort, and do not repair the bin: say what is wrong and what it does to the user.

**Calculations and renders do not replace a print.** They find what is certainly wrong. Whether it feels good, clicks, drags or rattles is only known in the hand. Until a print was used, the bin is *experimental*, whatever its score.

Needs: Python 3 with the packages in `scripts/requirements.txt`, Node, OpenSCAD (set `OPENSCAD` if it is not found). All sizes in mm.

## 1. Know the job first

Before you look at the bin, write down in five lines: what is stored (real sizes, the smallest and the biggest maker), who takes it (also a child?), with which grip, how often, in what drawer. For the kinds that are there: the row in [references/rubric.md](references/rubric.md), "By kind". If the designer handed over requirements, check them too, but do not let them replace your own.

## 2. Compute

```
node scripts/case.mjs --list                          # all kinds and ready sets
node scripts/case.mjs wrenches "8 to 19 mm" OUT       # bin, words and things of a ready set
python3 scripts/check.py OUT                          # about 2 to 20 seconds; writes OUT/check.json
python3 scripts/look.py OUT                           # writes OUT/sheet.png, eight pictures
python3 tests/run.py                                  # tests the instruments with shapes whose answers are known; under a minute
```

- **Another copy of the project** is judged with these same scripts, never with its own: `--repo FOLDER` after `case.mjs`, or the environment variable `BINS_REPO=FOLDER`. Nothing is written into that folder. Only so can results of different designers be compared. Its `configurator/bins_layout.js` has to be there and newer than `model/lib/bins_layout.scad` (`node configurator/scad2js.mjs` in that folder); `case.mjs` warns.
- More options of `case.mjs`: `--units 5` for a drawer of 5 units, `--squares 3x6`, `--answers '{...}'`, `--lip` with an edge to stack on (then `check.py` also puts the bin on itself).

- Run **all** ready sets of a kind, not the prettiest one, plus `--state last` (one thing left) and the awkward cases below. Run at most five at once on a shared computer.
- For a bin that is not in the project yet, write `case.json` by hand: [references/case.md](references/case.md). Things must have their real shape where the hand goes.
- `check.py` prints NOT CHECKED, NOT JUDGED or `None` for what it could not do. That is not a pass: with no label "labels seen" has nothing to see, and of loose things "comes out" says nothing.

What the numbers mean:

| Printed | Meaning | Good |
|---|---|---|
| room x, y | how far the thing can be moved about in its seat, all in all | 0.6 to 1.6; under 0.3 it jams on a bad printer |
| slides | free way from front to back, standing straight | 3 or less |
| fence f/b | how high it must rise to leave over the front or back | 13 for heavy things, 5 for light ones |
| gets out at | speed of a sudden stop that throws it out | over 0.5 m/s |
| leans | how crooked it can stand: by its slide, and by turning with its foot free to slide as long as its balance point does not rise | under 3 degrees |
| FALLS OVER | from what stop a standing thing tips by 30 degrees when nothing is beside it: how high its balance point has to rise on the easiest way, sliding foot included, without friction. Shown when under 0.3 m/s to the front or back, or when it falls sideways nearly by itself. Packs that get used up are tried half and a quarter as thick too. No gate, but take "still" down. Only of things that are all alike, one that falls by itself when the others are gone fails "comes out" | not there |
| fingers | the widest pair of fingertips that can take it with all neighbours in; "alone": with none | 20; 16 is fine; 13 the gate |
| tip | things that rise when one end is pressed: hits, rise, how far a finger gets | no hits, 12 or more, `press_goes_down` over `press_needs` |
| labels | share seen from above, 30 and 50 degrees. A name under its thing counts as seen when the thing alone hides it, no other thing looks like that one, and letters are 4 high with lines of 0.8 | 1.0 |
| under its head | how deep a fingertip 14 or 10 wide gets under a head | 3 |
| second color (gate) | the bin is made once more in two colors: every word has a body in the second color, all marks are flush, none hangs in the air, and no narrow line is only cut in or raised (`marks.py`) | ok |
| covered drawer of n | lowest drawer with another one above it: the bin ends at 7 n + 4.4 at the most, things at 7 n + 4.5 (`over()` in `check.py`, from the room for stacking and the gap of the cabinet) | as few as the thing allows |
| not reached | share of the floor a cloth on a finger does not reach | under 0.2 |
| next bigger one also goes in | the place does not show a wrong size | none, or a label that is always seen |
| tips over at | the full bin falls over its front at so many g | over 1 |

**What the numbers cannot tell**, look yourself:

- *Bowls and scoops*: things are pushed up along the side, not pinched. The finger number is meaningless; use the cut picture and the slopes.
- *Piles* (cutlery): only the top one is measured. Judge the last one with `--state last`.
- *Fingers are modelled as round posts, 20 wide.* Real ones are flatter and bend. 13 to 15 works but feels tight; 12 and less does not.
- *Fingers go round a thing through its middle, on its body, its cap or its post*, not inside a hole narrower than a finger. A thing is held across up to 90; from 90 to 100 a NOTE is printed (small hands reach about 85), over 100 it is not taken so.
- *An arm that leans* (a hex key in a fir tree) is taken across its lean, never along it: there fingers slip.
- *Scissors under a roof*: `lifted at one end by 5 degrees and pulled 33 it comes out` is a way that was found step by step without touching. What is not looked at: the front wall of the drawer.
- *Things to be seen* (`sample`: a screw glued or laid beside a name) must fit; that fingers cannot take them is printed, but is no gate.
- *A fingertip* may press up to 15 degrees off square, each: two fingers hold a round thing from one side a little that way. Nothing is called too tight before every place was tried so.
- *Things that are all alike* (one name with a count) are taken in turn as one does it: the easiest one from the full bin, then the next, down to the last. The line `taken in turn` gives the narrowest step, and the gate asks for 13 there. Nobody takes a battery from the middle, so its own low number is no fault. Room round every single one is only asked for where things differ.
- *Pliers* that lie flat are drawn open by `case.mjs`: a head and two arms with a gap (an assumed shape), so a finger may go into the gap and take one arm. Pliers whose handles lie close together are one block: check them so too if the set is meant for such (one `poly`).
- *Things are smooth simple shapes.* Clips, pocket ends, springs, soft packs, heads of wrenches are not in it.
- *A blade* counts as a thing like any other. Danger is judged by you.
- *Plastic and hours* are rough, good for comparing only. A smooth flat floor is the standard and never a fault: look at the grams *over the floor*, and only for what nobody needs. Sizes come from tables, not from the person's own things.
- A finding that surprises you is checked in a picture before it goes into the report. In the trial of this skill several first surprises (sliding out, no room in a cradle) were mistakes of the instrument, and one that looked like a mistake (raw edges at the ends of grooves) was real.

## 3. Look

Open every `sheet.png` at full size. In each picture answer the question, in words, before you go on:

1. *Drawer view*: Can I say within a second what goes where? What do I grab first, and is it the right part?
2. *Above*: Is there space that nobody uses? Is anything outside its squares?
3. *Empty*: Would a stranger know what belongs here? Does it look made on purpose, one idea, same radii?
4. *One half out / end pressed*: Where are my fingers now? What do they touch?
5. *Front edge*: Is every edge a hand meets broken or round? Do label, wall and thing keep apart?
6. *Cut*: Where does it touch? What carries the weight? Where, over the flat floor, is solid plastic for nothing? Where does dirt go?
7. *Fingers*: Is this really how one would take it? If not, the number is worth nothing.
8. *Below*: the standard foot and nothing else.

If one picture does not answer it, make another: `look.py` shows how.

## 4. Attack it

Go through these for every kind; note only what happens, not that you did it.

- **The biggest maker's thing on a fat printer, the smallest on a thin one.** Change the answers (`--answers '{"d": 15}'`) or the case's things by the spread in the design skill's size table.
- **One left. Three of ten left. The middle one missing.**
- **The wrong one in the wrong place. Upside down. Back to front.** Does it go in, does it hurt, is it noticed?
- **Covered or not**: judge shut drawers twice, with the drawer above as the lid (1 mm over a bin of the drawer's full height, more over a lower one) and without one. Things that stay under the cover cannot be thrown out by shutting the drawer.
- **Slam** at 0.8 m/s; **carry** the drawer tilted by 20 degrees; **knock** the bin over.
- **In the dark, with wet hands, with gloves, with the other hand full.**
- **An old hand** that cannot pinch hard: can it be pushed or tipped instead?
- **A year later**: crumbs, swarf, oil; two new sizes bought.
- **The neighbour bin** is as high as this one and pressed against it.
- **Drawer height**: the thing at its highest point and the drawer above. In how many of the usual drawers (2 to 8 units) does it fit?
- **The answers at their limits**: smallest and biggest allowed, with label and without, loose and as part of the drawer's floor, with a stacking lip.

## 5. Score

[references/rubric.md](references/rubric.md): eleven criteria with weights and described levels 0 to 4, and the gates. Rules:

- Take the level whose description fits. Between two, the lower one. No half levels.
- A score belongs to one set. A kind's score is that of its **worst ready set that people will really pick**; name it, and give the range.
- **One failed gate means "not ready", whatever the score.** Say it first.
- Give evidence for each level: a number from `check.json` or the picture and what is seen in it. "Seems fine" is not evidence.
- Compare with the best known way to store this thing (a shop's tray, a foam cut-out, a good free model, a plain box), not with nothing. If a plain box would be as good, say so.

80 and more, no gate failed: ready for a test print. 65 to 79: improve first. Under 65: the concept is wrong, more polish will not help.

## 6. Report

Write your judgement as `judge.json` (the format is in [references/rubric.md](references/rubric.md)), then

```
python3 scripts/report.py OUT                         # writes OUT/report.md, checks weights, gates and missing evidence
```

It has: verdict and score; gates; the findings, **ranked by what they do to the user**, each with who meets it, how often, evidence, and the direction of a cure (not a design); levels with evidence; what was not checked; the print test. Three findings that matter beat thirty that do not. Say what is good in one line, so that it is not lost in the next version.

Rank by *how bad* x *how often*: 1 hurts someone or breaks something; 2 the thing cannot be taken, does not fit; 3 annoys each time; 4 annoys sometimes; 5 looks.

## 7. The print test

For a person with a printer, ten minutes, no tools. Pick the lines that fit the bin, add its own open questions, and ask for answers in their own words. The full form: [references/print-test.md](references/print-test.md). Its result beats every number here: write it into the bin's notes, and correct the number that was wrong.
