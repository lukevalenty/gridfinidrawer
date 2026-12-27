# Deciding where things go

**First: does it need a drawer at all?** What works stays. Large, soft or few things go into a box or stay on the shelf (`put --stays`). An order somebody likes stays in every detail. What nobody has used for long can stay in its box: the person decides, and nobody needs to print for it.

**Things used together share a drawer.** A drawer costs nearly the same for one thing as for thirty (about 400 g and 11 hours with its share of the cabinet). So write the groups first, then say in `about` which of them are used together:

`"together": [{ "name": "Desk things", "groups": ["Office", "Tape", "Glue", "Scissors", "Pens"] }, { "name": "Tech", "groups": ["Cables", "Computer", "Batteries"] }]`

The tool puts these into common drawers where that saves plastic, up to four in one, each in its own corner. The drawer says "Tape + Glue", or the name you give if there are more. Groups you do not name there are never mixed. Test: would the person, looking for one of them, open this drawer? The name must say what is in it.

For each group:
- The name says what is in it, exactly ("Tape measures", not "Tape"; "Screws + Hooks" if hooks are in it; not "Desk", where everything is). It is what a person would write on the drawer: "Screws", "Batteries", "Screwdrivers", "Baking". One or two words, a child understands them. No "Things 2", no "Misc".
- Everything in it belongs under that name. The test: somebody who has never seen the drawers looks for the tweezers. Which name do they open first?
- Families stay together: all screwdrivers, screws with their nuts and washers, pens with pens.
- What nobody can name goes into a group "To sort" of its own, not into the nearest drawer.
- One single kind of thing is seldom a drawer. Find what it is used with, or leave it on a shelf. `levels` names the drawers that hold only one kind.
- A group too big for one drawer: split it by what people look for ("Screws", "Drill bits"), not by number. The tool says TO DECIDE when that is needed.

**One layer.** Bins never stand on each other, and nothing lies under something else. Everything is seen and reached when the drawer is open. `plan` reports it as a problem if not. The one exception is what is alike: flat things lie in a pile that one grip takes (about four, sheets up to ten), and thin ones stand on edge like files if the bin is high enough and they fill half of it. The tool does both by itself. Different things that share a place (`"with"`) lie side by side.

**Names.** A second drawer of a group is called after the one or two kinds in it, or "Cables 2". `plan` lists those under TO DECIDE: a word of its own is better. The person's page shows only the names, not these notes.

**Heights.** Each drawer gets the lowest height that takes its group with the least room in all. One tall thing makes its whole drawer tall: if a drawer stands out, look whether that thing belongs elsewhere, or lies instead of stands.

**Which kind of place** (`"how"`; leave it out and the tool chooses):

| | For | Cost |
|---|---|---|
| `lie` | most things: side by side in a bin | cheap, easy to change |
| `loose` | many small equal pieces: screws, buttons, beads | cheap |
| `soft` | rubber bands, cloth, coiled cables: they give way | cheap |
| `lanes` | pencils, pens, markers and slim brushes side by side in a slim drawer, 24 mm high. From three pieces of a group on the tool does it by itself; `"lanes"` says it for things it does not recognize (chopsticks, knitting needles). Up to 18.3 mm thick | the lowest drawer there is |
| `stand` | pieces standing in holes: batteries, bits, glue sticks. Good if you want to see how many are left | more plastic, fits only this size |
| `shape` | a pocket cut to the shape of one tool. Only for something used often that must not go missing | most plastic, fits only this thing |
| `outside` | too big, or better on a hook. Say why in `"note"` | |

Start with plain bins. A holder has to earn its place.

**Pens and what goes with them.** The lanes hold only pens and the like. Eraser, sharpener and glue go into "Office" or "Glue + Scissors", or `"how": "lie"` on the pens puts all of it into one drawer with bins.

**Drawers without bins.** Things too long for a bin, or a bin as big as the whole drawer: the tool gives that drawer a flat bottom. `"fixed": ["Batteries"]` in `about` gives a group walls printed into the drawer instead of bins: less plastic and more room, but the walls stay as they are. Both are experimental: built into the project, not test-printed yet. `"flat": false` keeps to bins.

**How far to go.** `plan` and `levels` show up to three stops, cut from the same plan: with what they have, the busy part, everything fitted. Each holds the one before, so nothing is printed twice and nothing moves. Any drawer can also be printed alone, or never.

**No leftovers.** A name that joins two things only because both were left ("Chopsticks + Brush", "Baking + Timer") is a sign of a wrong group. Ask where the person would look: the brush with the baking things, the chopsticks with the spoons, the timer with the tools used every day. Then look at the plan again: if that group now needs two drawers or one more cabinet, the old way may be the better one.

**Families.** Things of one kind in many sizes that nobody needs apart (hex keys, drill bits, USB sticks): give them all the same `"with": "Hex keys"`. They share one compartment. Only for things of about the same width: the plan reckons with their average, so the "room for more" is wrong for unlike things (peeler and can opener).

**Thread first.** Screws, nuts, washers and inserts belong together by thread, not by kind: all M3 (screws from short to long, one length by its head type, then nuts, washers, inserts), then all M4. Not all nuts here and all washers there. Put them into one group ("Screws"), or one group for each thread if there are many ("M3"), and name them in full: "M3 x 8 screw", "M3 nut", "M4 x 12 button head screw". The tool reads the thread from the name, keeps each thread together in one drawer in this order, and gives every length a place of its own: a bin or a compartment, whichever needs less room. To keep a thread in one drawer it gives up the room for more, if it must; a thread that is still too big is named in the notes. Several threads share a bin only if each has a single kind of thing. No `"with"` for these. A bin that is carried to the work, or a big stock of one size: ask for a separate bin with `"bin": "1x1x6"`. Such a bin is placed on its own, so check that it stands near its thread.

The same for everything with a main size and a second one: sockets by drive, then size; drill bits by type, then diameter. Say it with `"beside": "1/4 inch drive"` and `"order": 8` (the second size as a number).

**Weight.** Heavy drawers go low; the tool does that. Give `"grams"` for heavy things (or `"metal": true`) so that it knows. A drawer holds 6 kg at most in these plans.

**Often used.** Fill in `"use"` for everything: `"often"` or `"rarely"`, nothing for in between. This decides more than any other field. A group too big for one drawer is parted by it, the drawers with daily things come into one cabinet and to the top, and that cabinet is the first step. Heavy ones stay below. They should not be the lowest drawer. If one is, say so and try other groups.

**Wishes.** What goes where is for the person to decide. "Keep the scissors up high": `"at": "top"` on that thing, and its drawer comes as high as it can. Give such things a group of their own, or a whole drawer moves up because of one thing. An own drawer that is meant for them gets `"at": "top"` too.

**Hints.** `"hint": ["battery"]`: round batteries stand in a holder from four pieces on. `"hint": ["heavy"]`: heavier than its size says.

**Room to grow.** Already in the plan: a quarter more of everything that comes in fours or more (`"grow"` in %), but never a bin or a drawer only for what may come. Free squares (`"room"`: 15) and free drawers (`"spare"`: 2) only if somebody wants them now: another drawer or cabinet can be printed any time, and all bins move into it as they are. For a hobby that grows, set `"grow": 100` on those things.

What comes out of a box gets room for a full one, also if some are missing today.

**Cabinets side by side.** The tool makes the drawer fronts 0.5 mm narrower at each end, so that neighbors do not rub. Experimental: not test-printed yet.

**Labels.** Short words: `"label": "AA"`. The drawer gets the name of its group. Other names: `"labels": { "3": "Screws" }` in `about`, by drawer number. They are in the link, so nothing private.
