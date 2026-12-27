# The files in a storage folder

| File | Who writes it |
|---|---|
| `photos/` | the person. Videos of a floor with markers too. JPEG, PNG, HEIC (HEIC only where the computer can open it) |
| `marks.txt` | you: what is seen where (photos of a table) |
| `floor/A1.txt` ... | you: what the numbered things on a floor with markers are, one file for each part. See [floor.md](floor.md) |
| `items.json` | you: what the things are |
| `products.json` | you: what you found out about products, nothing private. Can be copied into the next folder. See [products.md](products.md) |
| `models/` | the person, or you after asking: 3D models of things, only for measuring |
| `plan.json` | the tool: every bin, drawer and cabinet. Keep it, it is what makes "later" work |
| `state.json` | the tool: what is printed. Never by hand; `printed` and `printed --not` write it. See [state.md](state.md) |
| `print/` | the tool: one print file for each frame, drawer, or lot of new bins |
| `history/` | the tool: older plans, once something is printed |
| `my-storage.html`, `inventory.csv` | the tool: for the person |
| `bins/` | the tool: files to print |
| `work/` | the tool: pictures to look at. Can be deleted, then run `look` again after deleting `work/` as a whole |

## items.json: about

| Field | Meaning | If left out |
|---|---|---|
| `name` | title of the page and the design | My storage |
| `printer` | `"P1S"`, `"A1 mini"`, `"H2D"` ... or a bed size `"220x220"` | needed |
| `space` | room for all of it, width x depth x height: `"800 x 300 x 600 mm"`, `"30 x 12 x 24 in"` | no limit, stacks up to half a metre |
| `own_drawers` | drawers that are there already, see below | none |
| `storage` | with `own_drawers`: `"own"` (only these) or `"both"` (new cabinets take the rest) | own |
| `walls` | instead of `space`, for more than one place: `["2000 x 400 x 1800 mm", "900 x 300 x 2000 mm"]` | one place |
| `marker` | how wide the black square of the paper markers really is, mm | 84 |
| `units` | `"mm"` or `"in"` on the page | mm |
| `children` | `true`: small children live there | false |
| `width`, `depth` | size of all cabinets in 42 mm squares | the tool chooses |
| `room` | % of each drawer that stays free | 0: bins may fill it |
| `grow` | % more of everything that comes in fours or more, where that takes no more than a square | 25 |
| `spare` | number of free drawers to print now | 0: they can be printed when they are needed |
| `columns` | at least this many stacks side by side | as few as the height allows |
| `weight` | `"light"`, `"medium"`, `"heavy"`, `"very heavy"`: how strong the drawers are | from the things |
| `labels` | `{ "3": "Screws" }` own names for drawers, by number | the group |
| `fixed` | groups that get walls in the drawer instead of bins: `["Batteries"]` (experimental) | none |
| `together` | groups that are used together and may share a drawer: `[{ "name": "Desk things", "groups": ["Tape", "Glue", "Scissors"] }]`, or just `[["Tape", "Glue"]]`. It saves the most plastic of all. `name` is for a drawer with too many groups for its label | every group has drawers of its own |
| `stands_on` | `"floor"`, `"table"` or `"shelf"`, for all cabinets or by name: `{ "Cabinet 1": "floor" }`. Only written down so far | not known |
| `flat` | `false`: no drawers with a flat bottom | allowed (experimental) |
| `cabinet` | more settings for the cabinets, handed on as they are: `{ "lock": true, "handle": "fold-out" }`. The project's `configurator/llms-full.txt` lists them | the usual ones |

## items.json: own_drawers

A list. `[{ "name": "Desk, top drawer", "inside": "330 x 420 x 48 mm" }]`. How to measure (cards and a photo) and what to choose: [own-drawers.md](own-drawers.md).

| Field | Meaning | If left out |
|---|---|---|
| `name` | how the person calls it. It is on the page and on the grid | needed |
| `inside` | width x depth x free height, measured: `"412 x 471 x 62 mm"`, `"16 1/4 x 13 7/8 x 3 1/2 in"` | needed |
| `at` | the room or piece of furniture: `"Kitchen"`. A thing with the same `"at"` goes only there | anywhere |
| `for` | groups that belong here: `["Cutlery"]` | any |
| `reach` | `"easy"`, `"low"` or `"high"` | not known |
| `safe` | `true`: small children cannot get to it | false |
| `hold` | `"mat"` (non-slip mat), `"grid"` (printed) or `"none"` | mat |
| `mat` | how thick the mat is, mm | 2 |
| `spare` | where a wide space beside the squares goes: `"left back"` | right front |
| `kg` | how much it carries | 10 |

## items.json: places

`{ "Hall cupboard, top": { "kind": "cabinet shelf", "inside": "600x300x250" } }`. Places that are not drawers of the plan. Kinds: cabinet shelf, open shelf, box, bag, bin, drawer, hook, floor. The tool does not check whether something fits there.

## items.json: notes

A list of short sentences to remember, written by `note`. Nothing reads them but you.

## items.json: items

The name must be the same as in `marks.txt` (capitals do not matter).

| Field | Meaning |
|---|---|
| `size` | `[length, width, height]` as it lies; mm, or text like `"2 1/2 in"`. `null` for what is not known |
| `from` | `standard`, `published` (the maker), `shop`, or `told` (the person measured it). Different for each number: `["photo", "standard", "standard"]`. Photo sizes need no entry |
| `source` | where the size is from: `"IEC LR6"`, a web address |
| `plus_minus` | how far off it may be, mm |
| `checked` | `true`: the size is right although the photo says something else |
| `round` | `true`: a round thing lying on its side (battery, pen), or a disc or coin lying flat |
| `soft` things | use `"how": "soft"` |
| `count` | how many there are, if that is not what the marks say (from a packet, or told) |
| `what` | what it is, one line for the person |
| `unknown` | `true`: not identified |
| `label` | short text for the bin |
| `group`, `use`, `how`, `with`, `careful`, `grams`, `metal`, `grow`, `note` | see organizing.md. `use`: `often`, `sometimes`, `rarely` |
| `beside`, `order` | the family it stands with (`"1/4 inch drive"`) and its place there, a number. Threads (M3, #8-32, 1/4-20) are read from the name |
| `at` | the room or furniture it has to stay in (`"Kitchen"`), see `own_drawers` |
| `now` | the place where it is now, one of `places` |
| `stays` | `true`: it stays at `now`; the plan leaves it alone |
| `room` | it belongs in this other room; not planned here |
| `gone` | `true`: the person does not have it any more |
| `nest` | things that lie in each other (spoons, bowls): how many mm each more adds |
| `bin` | `"2x1x6"`: exactly this bin (squares x squares x height) |

For things with a brand (all optional; older lists work as before):

| Field | Meaning |
|---|---|
| `product` | the name of its entry in `products.json`. Everything there counts here too, unless this list says something else |
| `sure` | `"exact"`, `"line"` (the series, not the version) or `"kind"` |
| `read`, `guessed` | what was printed on it; what you concluded |
| `store` | `"box"` (it stays in its own box) or `"contents"` (taken out, the box is not stored) |
| `seen`, `there` | how many pieces the photo shows; how many the person says. A number, or `{ "Markers": 20 }` |
| `private` | `true`: never searched for |

## products.json

`{ "Name": { ... } }`. The same fields may stand in `items.json` directly, for a thing that will not come again.

| Field | Meaning |
|---|---|
| `maker`, `model`, `codes` | brand; model or part number; barcodes |
| `size`, `from`, `source`, `round`, `grams`, `metal`, `what`, `careful` | as above, for the whole thing in its box |
| `package` | size of the packaging it was sold in. Only noted |
| `pieces` | number of pieces the maker names. `check` compares |
| `contents` | list of `{ "name", "count", "size", "sizes", "from", "source" }`, and `round`, `grams`, `how`, `with`, `beside`, `order`, `group`, `label`, `grow`, `careful`, `metal`, `bin` where they differ from the set. `size` is one piece (the biggest), `sizes` the names of all: `["8 mm", "10 mm"]`; without `count` there is one of each |
| `others` | what other pages say: `{ "size", "source", "why" }` |
| `model_3d` | `{ "file": "models/x.stl", "source", "license" }`. Used after `model FOLDER` checked its scale |
| `looked_up`, `not_found` | the date; `true` if the search gave nothing |

In `plan.json` a piece of a set is called `"name of the set: name of the piece"`.

## The bins

Open bins: 1.2 mm walls, floor 6 mm over the table, inside width = squares x 42 - 2.9 mm. The height counts in steps of 7 mm; a bin may be as high as its drawer's height or lower. `bin.scad` makes them; each file made from it can be opened in OpenSCAD and changed there (Customizer).
