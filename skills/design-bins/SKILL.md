---
name: design-bins
description: Designs the best possible 3D-printed Gridfinity bin or holder for a given use (tools, cutlery, knives, batteries, sockets, drills, pens, cards, jars, tape, small parts, or anything else) - requirements from how the thing is picked up and put back, real size tables, finger room, features only 3D printing allows, at least three different concepts, a printable OpenSCAD model and a small test print. Use it when somebody wants a new kind of bin, a better version of a bin that is there, a holder for a special thing, or asks how a pocket, slot, scoop, label or clearance of a bin should be made.
license: GPL-3.0-or-later
---

# Designing the best bin for one use

A good bin is judged by the hand, not by the picture: the thing comes out at the first grip, goes back without a thought, stays where it is when the drawer is slammed, and its place says what belongs there. We print it, so every pocket may have exactly the shape its use wants. "It fits" is where the work starts.

You need OpenSCAD for the model; Node and Python for the checks. All numbers are mm. In the references every number says what it is: **S** a source, **P** proven in this project's own prints, **C** computed, **J** judgement. Treat J as a good start and test it.

## Fixed rules

These are not for trade-offs. A concept that breaks one is dropped.

- **The Gridfinity shape stays**: 42 mm squares, the foot (0.8 at 45 degrees, 1.8 straight, 2.15 at 45 degrees), 41.5 outside per square, heights counted in 7 mm units.
- **No screws and no magnets**, not even as an option. Nothing to buy, glue or assemble; one part straight off the bed is best, a loose insert has to earn its place.
- **Prints as it stands, without supports**: 0.4 nozzle, 0.2 layers, PLA. Nothing starts in the air. Overhangs at most 45 degrees. Bridges short (10 good, 15 the most), held at both ends. Heights and steps that matter are whole layers. Springs bend within a layer (standing walls moving sideways are layers peeling: never).
- **Every fit works across the printer's error**: each surface may come out 0.10 to 0.15 fatter or thinner, corners up to 0.7 round, the first layer spread by 0.2.
- **Nothing sharp to a finger.** 1 mm round or more where fingers go in; at least a broken edge everywhere else. Calm, rounded shapes; no slivers, no filigree.
- **No wasted space or plastic.** Low walls are fine where they are enough.
- **What people put in is their business.** No refusals, no warnings, no advice about it. Design the best place for the thing.
- **One to three questions**, in plain words. All else is a good default; the finer settings stay reachable under "More".
- **Works loose in any Gridfinity drawer and grown into a drawer's floor.** So nothing may depend on the foot, on the underside, or on lifting the bin out.
- **Labels**: raised, engraved, in a second color, or the project's click-in label (its fit is frozen; use the library's).
- **Every word and every marking** (outlines, scales, signs where to press, rings) can be in the second color: a flush body of its own, two layers deep, never only cut or raised (`bn_signs` in `lib/bins.scad`). What is shape (scoops, ridges, dishes) stays in the color of the bin. The gate `second color` of evaluate-bins looks for it.
- **Not printed means experimental**, and it is said to the user in those words.
- **Plain English** in everything a person reads. No codes, no arrows, no invented terms.
- Do not copy other people's models. Learn from what people praise and complain about.

## 1. Start from the job

Answer these in writing before drawing anything. Skip none; "does not matter, because ..." is an answer. Look up sizes and habits; ask the person only what nobody can look up.

1. **What** is stored? Real sizes, with the spread between makers, the biggest and the smallest that must work ([references/fit.md](references/fit.md)). How heavy? Where is its balance point?
2. **Which grip** takes it, and which grip is it *used* in? A chef's knife is taken by the handle in the working grip, a drill by the shank, a battery by the end that sticks out. One hand, with the other one full? Wet, greasy, gloved, old, five years old?
3. **What must the fingers get around**, with every neighbour in place? ([references/numbers.md](references/numbers.md), "Hands")
4. **How does it go back** in the dark, in a hurry? Which way round? Can it go in wrong, and does that matter?
5. **What is seen from above** in an open drawer: the thing's most telling side, its size, its label? Which things look alike?
6. **What must not touch**: edges, lenses, terminals, tips, painted faces, wet and dry?
7. **What can hurt the hand or the thing**: blades, points, contacts that touch?
8. **What rolls, rattles, slides, tangles, falls over** when the drawer is slammed or the cabinet is carried?
9. **How does a missing one show?** An empty place that calls out is half of a good tool drawer.
10. **How is a size found?** Order, step, label, color, shape.
11. **How does it grow** when a size is bought or lost? Which other set should also fit?
12. **How is it cleaned and emptied?** Crumbs, swarf, glitter, spilled oil. Can small parts be poured out at a corner?
13. **How high is the drawer?** Height decides lying, leaning or standing more than anything else. The page knows the drawer's height: use it, do not ask.
14. **What do people do today**, and what annoys them about it?

Then write the requirements, in three groups:

- **Must** (pass or fail, with a number): "any one of 10 wrenches is taken with a 20 mm wide finger while the others are in".
- **Should** (more is better, with a target number).
- **Nice**.

And one sentence that says what "wow" is for this bin: *press the end of any wrench and it stands up into your hand.* If you cannot write that sentence, you are about to design a box with holes.

## 2. The qualities every bin needs

| Quality | Target | |
|---|---|---|
| Out in one move | Every thing by its natural grip, neighbours in place: room for a 20 wide finger on both sides, 16 for things in long rows, never under 13. Or a second way that works for all: scoop, press-to-tip, push up from below | C, from S |
| Back without thinking | Mouths open 1.5 to 3 wider than the seat (45 degrees); the last 1/3 guides; symmetric things go in both ways | J |
| Seen from above | Every label at least 90 % visible with all things in, from straight above and from 30 degrees in front | J |
| Read at arm's length | Capitals 5 high, 3.5 the least; lines 0.8 wide or more | S / P |
| Quiet and still | A thing slides 3 or less front to back, and has a wall in front and behind of 6 or more | C |
| Safe | No edge or point where a hand lands without looking | J |
| Works with real sizes | The biggest maker's thing goes in on a fat printer (+0.15), the smallest does not fall over on a thin one | C |
| Missing one shows | One place for each thing, the place has its shape or its label | J |
| Compact | As low and small as the grip allows. The grip wins over the last square | J |
| Prints first time | No supports, no hair-thin walls, nothing that needs a knife afterwards | P |
| Cleans | A finger in a cloth (16 wide) reaches the floor, or dirt falls through to a flat floor. Inside corners round by 3 or more | J |
| Feels made | One idea, carried through: same radii, same rhythm, words in line | J |

**One layer of bins in a drawer, always** (the owner's hard rule): no stacking rim, no tray above other bins, and inside a bin different things never lie over each other, so that everything is seen at a glance and reached with one hand, with nothing moved first.

**The drawer above is the lid.** In cabinets with covered drawers (`covered_drawers`) the flat bottom of the next drawer, or the cabinet's top, closes a shut drawer 1 mm (`cover_gap`) above a bin of the drawer's full height: units x 7 + 4.4 mm (the cabinet keeps that room for people's own Gridfinity bins). So a bin that reaches up there needs no lid of its own: nothing mixes, jumps out or falls out while the drawer is shut, also when the cabinet is carried or tipped. That holds only for bins as high as the drawer: over a 19 mm bowl in a drawer of 4 units (32.4 mm) 14 mm stay open. Loose small things (beads, screws, washers) therefore get the choice "up to the cover": the same shallow, easy bowl, only lifted, hollow below. It does not help while the drawer is open or in cabinets without covered drawers, so say which case a claim is about.

Two that are always forgotten: **the half empty bin** (three of ten wrenches left: do they fall over, does it still make sense?) and **the wrong thing** (a 12 put into the 13's place: is it seen?).

What each kind of bin needs, its ideal behaviour, target numbers and typical mistakes: [references/kinds.md](references/kinds.md). It covers the 13 kinds that are there and the obvious next ones.

## 3. At least three really different concepts

First **map all the ways** people keep these things: ten or more, also outside drawers and without a printer (shops, workshops, professionals' cases, racks, rolls, the makers' own boxes). For each: what it does better than all others, why people give it up, and the one idea worth taking. Magnets and screws count too: get by shape what makes them good. At least one of the concepts below joins the best three or four of these ideas.

Different means a different answer to *how does the thing lie, and how does it get into the hand*, not another spacing. Go through these axes on purpose:

- **Stance**: flat, on edge, leaning (15 to 45 degrees), standing, hanging by its head.
- **Hand-over**: side grip, scoop, press one end and the other rises, push up from below, tilt forward, slide out, pour.
- **Order**: rows, fan, steps, nested, two rows with the ends offset, grouped by use.
- **Room for the hand**: beside each thing, one shared channel across all, at the ends, above (things at different heights).
- **Hold**: gravity in a cradle, a wall at each end, shape (it has to be lifted over an edge), a printed spring.

One concept should be the bold one. [references/features.md](references/features.md) is the catalogue of what printing makes possible, each with its geometry, when to use it and when not.

Draw each one roughly (a cross-section in OpenSCAD with the thing in it is enough), and put the numbers that decide under it: squares, height, finger room, how far it slides, plastic.

**Choose** in a small table: the must-haves (a no drops it), then the should-haves by weight. Say in one sentence why the winner wins, and which idea of the losers it takes over. If all concepts lose on the same point, that point is the design problem: make a fourth.

## 4. Model

- Look first at what is there: `model/lib/bins_layout.scad` (where things go, only functions, translated to JavaScript, so only the language its header lists), `model/lib/bins.scad` (geometry), `configurator/bins.js` (questions and ready sets). New kinds are only added at the end of `bn_kinds`; old links must keep opening.
- Rough model or a new idea: [assets/start.scad](assets/start.scad) has the foot, a body, and tested modules for the main features. It is self-contained.
- Model **the things too**, at their real shape where the hand goes (a fork is a narrow handle and a wide end), as separate solids in their places. Every check needs them.
- Drive everything from the thing's sizes plus named clearances (`play`, `finger`, `wall`). No magic numbers in the middle of a formula.
- Round first, cut later: decide the radii of mouths, rims and scoops as part of the shape.
- Choose stance and height from the drawer's height when it is known.
- Look at your own renders: from the user's eye (35 degrees from above, in front), with one thing half out, with only one thing left, and cut through the middle. Fix what looks odd before you measure.

## 5. Evaluate, improve, repeat

Use the skill `evaluate-bins`. Its scripts are quick: run them on rough concepts, not only at the end. **You do not evaluate your own final design**: hand the bin, the requirements and nothing of your reasoning to another agent, or, if there is none, say openly that it was not judged independently.

Then fix the findings in the order of their effect on the user and evaluate again. Expect two or three rounds. Stop when all gates pass, the score is 80 or more, and the last round found nothing a user would notice. If a round makes it more complicated without making it easier to use, go back.

## 6. A small test print

A bin is finished when somebody has printed and used it. Give them a **coupon**: the smallest piece that answers the open questions.

- Only what is uncertain: one seat with its hand room, not the whole bin. Under 45 minutes and 15 g if possible.
- The real pose on the bed, the real wall thickness, the real layer heights.
- Three steps of the uncertain number at most, marked with one, two, three dots. The middle one is your proposal.
- Write what to try and what to say back, in five lines: "Put in your thickest AA. Turn it upside down: does it fall out? Take it out with one hand. Which one feels best: 1, 2 or 3 dots?"
- Say what is not tested by it.

What comes back changes the number and is written down as **P** in the references.

## What you hand over

1. The requirements (must, should, nice) and the wow sentence.
2. The concepts with a picture and numbers each, and why one won.
3. The model, its questions (one to three, exact words, defaults, ranges) and ready sets with real sizes.
4. The evaluation by someone else, with what you did about each finding.
5. The coupon and its five lines.
6. What is still uncertain, and the word *experimental* until it was printed.
