# The files in a storage folder

| File | Who writes it |
|---|---|
| `photos/` | the person. Videos of a floor with markers too. JPEG, PNG, HEIC (HEIC only where the computer can open it) |
| `marks.txt` | you: what is seen where (photos of a table) |
| `floor/A1.txt` ... | you: what the numbered things on a floor with markers are, one file for each part. See [floor.md](floor.md) |
| `items.json` | you: what the things are |
| `plan.json` | the tool: every bin, drawer and cabinet. Keep it, it is what makes "later" work |
| `my-storage.html`, `inventory.csv` | the tool: for the person |
| `bins/` | the tool: files to print |
| `work/` | the tool: pictures to look at. Can be deleted, then run `look` again after deleting `work/` as a whole |

## items.json: about

| Field | Meaning | If left out |
|---|---|---|
| `name` | title of the page and the design | My storage |
| `printer` | `"P1S"`, `"A1 mini"`, `"H2D"` ... or a bed size `"220x220"` | needed |
| `space` | room for all of it, width x depth x height: `"800 x 300 x 600 mm"`, `"30 x 12 x 24 in"` | no limit, stacks up to half a metre |
| `walls` | instead of `space`, for more than one place: `["2000 x 400 x 1800 mm", "900 x 300 x 2000 mm"]` | one place |
| `marker` | how wide the black square of the paper markers really is, mm | 84 |
| `units` | `"mm"` or `"in"` on the page | mm |
| `children` | `true`: small children live there | false |
| `width`, `depth` | size of all cabinets in 42 mm squares | the tool chooses |
| `room` | % of each drawer that stays free | 15 |
| `grow` | % more of everything that comes in fours or more | 25 |
| `spare` | number of free drawers | one in eight |
| `columns` | at least this many stacks side by side | as few as the height allows |
| `weight` | `"light"`, `"medium"`, `"heavy"`, `"very heavy"`: how strong the drawers are | from the things |
| `labels` | `{ "3": "Screws" }` own names for drawers, by number | the group |
| `fixed` | groups that get walls in the drawer instead of bins: `["Batteries"]` (experimental) | none |
| `flat` | `false`: no drawers with a flat bottom | allowed (experimental) |
| `rim` | `true`: bins with a stacking rim, to stack them outside a drawer | false |
| `cabinet` | more settings for the cabinets, handed on as they are: `{ "lock": true, "handle": "fold-out" }`. The project's `configurator/llms-full.txt` lists them | the usual ones |

## items.json: items

The name must be the same as in `marks.txt` (capitals do not matter).

| Field | Meaning |
|---|---|
| `size` | `[length, width, height]` as it lies; mm, or text like `"2 1/2 in"`. `null` for what is not known |
| `from` | `standard`, `published`, or `told` (the person measured it). Different for each number: `["photo", "standard", "standard"]`. Photo sizes need no entry |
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
| `bin` | `"2x1x6"`: exactly this bin (squares x squares x height) |

## The bins

Open bins: 1.2 mm walls, floor 6 mm over the table, inside width = squares x 42 - 2.9 mm. The height counts in steps of 7 mm; a bin may be as high as its drawer's height or lower. `bin.scad` makes them; each file made from it can be opened in OpenSCAD and changed there (Customizer).
