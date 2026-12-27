# The whole plan

For everything from here on, a list with sizes is needed. Two ways to it; let the person choose:
- **From the places, as they are:** one picture of each, opened, nothing taken out. The assistant names what it sees, sizes are rough, hidden things are missing. Good for a first plan and for choosing cabinets.
- **Laid out on a table or the floor:** every thing found and measured. More exact, and work: things lie around for hours or days. Do it one place at a time, and put each load back before the next.

The plan is drawn place by place. It says first which places need nothing, then hours and grams for each. The person can move things around as long as they like. Then one small piece to check the fit, then plates in an order where each is of use, one place finished before the next.

## 1. Start

Run `node <skill>/scripts/storage.mjs doctor`. It says what works here. If `cabinet.js` is missing, get the same copy of the project. No code, no pictures or no internet: read [references/without-tools.md](without-tools.md).

Make a folder outside any repository, for example `my-storage`, with the photos in `my-storage/photos`. The usual plan is for one room, or a part of it. If more rooms may follow, make the folder with `storage.mjs room my-storage "Office"`: every room is a plan of its own. Is there a `state.json` or a `rooms.json` already, or do you take over from somebody? Run `storage.mjs status FOLDER` first. No photos yet: ask how much it is. Up to about 30 things: a table, a bank card and the short guide in [references/photos.md](photos.md). More (a drawer, a box, a workshop, 500 things): the floor with numbered markers, photos or a video, [references/floor.md](floor.md).

Ask only this, in one message; guess what is obvious and say so:
1. Which printer? The usual name is enough (`"P1S"`, `"Ender 3"`, `"Prusa MK4S"`): the page knows over 170. Only if it does not know it: how big is its bed, and how high can it print, in mm? (Write `"250x210x200"` as the printer.)
2. New cabinets, drawers you already have, both, or nothing new, only boxes and shelves you have? For cabinets: where will they stand, and how much space is there (width x depth x height)? For your own drawers: how many, and what is each one for? Then send how to measure them (`storage.mjs measure`): print the cards, lay them in, one photo per drawer, and read the free height on the paper ramp. Numbers they know already are fine too.
3. Anything you use every day, or that must stay exactly as it is?

Existing drawers: read [own-drawers.md](own-drawers.md) now. For a full plan with exact counts, everything comes out once, one drawer at a time.

## 2. Find every thing

**Photos with markers on the floor** go another, quicker way: read [references/floor.md](floor.md), then go on here with step 3. `look` says which photos these are. The rest of this step is for photos of a table.

`storage.mjs look FOLDER` numbers the photos and cuts them into pieces with a ruler in photo pixels.

**First pass.** Look at *every* piece at full size, one by one: `work/p1-A1.png`, `p1-A2.png` ... Also at the whole photo `p1-all.png`. Write one line per thing into `FOLDER/marks.txt`:

```
p1 | scale card | 1410 560 1720 760
p1 | 120 340 260 400 | AA battery
p1 | 900 610 1240 880 | M3 x 8 screw | ~40
p1 | 300 90 380 140 | unknown: black clip with a brass pin
```

- The four numbers are left, top, right, bottom, read from the rulers. A tight box, a few pixels outside the thing. `work/p1.spots.json` has a tight `box` for most things already, found by the program without knowing what they are: look first, then take the box from there if it goes round the *whole* thing. White things on a white table are often found only in part: then write the whole box yourself, and the tool will not measure it.
- One line per piece, also for twelve equal batteries. Only a heap gets one box with a number; `~` means guessed.
- The same kind of thing has the same name in every photo. Different sizes are different names ("Hex key 3 mm", "Hex key 5 mm").
- Mark a thing in every photo that shows it whole. The tool counts it once, if the photos share a scale that did not move. A thing cut off by the edge of a photo and whole in another can be left out there.
- Give every photo a scale if anything of known size is in it: `scale card`, `scale letter`, `scale a4`, `scale coin 1 euro`, `scale coin 25 cents us`, `scale grid 3x2`, `scale bin 2x1x3`, `scale rect 6x4 in`, `scale line 100 mm`, `scale sheet`. A ruler lying there is good too: `scale line 300 mm` with its two end marks. More in [references/photos.md](photos.md).

**Second pass: only what was missed.** Run `storage.mjs check FOLDER`. It draws the marks. Then:
1. Fix everything under NOT MARKED and LOOK AGAIN. A shadow or stain: `p1 | nothing | 10 10 60 90 | shadow`. Wood grain and cloth can give a few false finds.
2. Look at `work/p1-all-check.png` and, where things lie close together, at its pieces `work/p1-A1-check.png` ... Ask one question: what has *no* frame? Small, dark, see-through, white, half hidden, on top of or under something else, at the edges. If you can start a helper agent, give this pass to one that has not seen your list.
3. Repeat until a full round finds nothing new.

If `check` says a table is not plain, it cannot search that photo: do one more round there yourself.

**Third: the person.** Give them `my-storage.html` with the numbered photos: "Is anything without a frame or with a wrong name?" It takes a minute. If they are not there, go on and say that this check is still open.

## 3. What it is, how big it is

Write `FOLDER/items.json`. All fields: [references/files.md](files.md).

```json
{ "about": { "name": "Workbench", "printer": "P1S", "space": "800 x 300 x 600 mm", "units": "mm" },
  "items": {
    "AA battery": { "size": [50.5, 14.5, 14.5], "from": "standard", "source": "IEC LR6", "round": true, "group": "Batteries", "hint": ["battery"] },
    "Pliers": { "size": [null, null, 14], "from": "told", "group": "Tools", "use": "often" } } }
```

`size` is length, width, height in mm as the thing lies. Inches work as text: `"1 1/4 in"`. In this order:
1. **Standard things**: look in [references/sizes.md](sizes.md). `"from": "standard"`.
2. **A product with a readable brand or model**, above all a set or a box: look it up once, its size and what is inside, and write it into `products.json`. `lookup FOLDER` says what to search. How, and the traps (packaging, other versions): [references/products.md](products.md). `"from": "published"` for the maker's data, `"shop"` for a shop's, with the source.
3. **Else the photo**: leave the number `null`; `check` fills in what it measured, with ±. Round things lying on their side: `"round": true`, then the height is the width. A height comes out by itself only for things marked whole in two photos taken from different places. It is rough. A size the photo cannot give stays `?`.

`check` compares book sizes with the photo. If they disagree, look again: often it is another thing.

Write down everything you know first (above all `"round": true`), and run `check` again. Then ask the person for the sizes under ASK, **in one list, only the first eight**. Those matter most. Say that a few mm more or less do not matter. Things without a height wait: `plan` leaves them out and says so. If that is more than a few, tell the person first of all that the plan is not finished, and that no cabinet should be printed yet. Do not fill in a guess.

**Boxes and sets.** A set can stay in its own box or be taken out into bins. `check` says what each costs in a drawer. Choose for the small ones, ask one simple question for the big ones, and write `"store": "box"` or `"contents"`. With `contents` the pieces get their places by themselves, with room for a full box and more.
