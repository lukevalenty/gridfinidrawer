# What stays from one day to the next

Everything is on disk. `storage.mjs status FOLDER` says how things stand: places, what is printed, what is not and what it costs. `status FOLDER "Tape"` says where one thing goes, and what must be printed before it can lie there. The commands here work alone and in any order. None of them says what to do first: that is up to you and the person.

## Without any plan

    room my-storage "Kitchen"
    place my-storage/kitchen "Left drawer" "drawer"
    put my-storage/kitchen "Batteries" "Left drawer" --stays
    note my-storage/kitchen "Left drawer: 65 mm free height"
    status my-storage/kitchen "Batteries"

The last one says: "Batteries: stays at Left drawer." `note ... --gone 1` takes a note out again.

## Rooms

`room HOME "Office"` makes a folder for one room, with a plan of its own. `room HOME` lists the rooms. A folder without rooms works the same way.

The person decides what belongs in a room. If something clearly does not (toy bricks in an office), ask one short question, then `aside FOLDER "Toy brick" "Kids' room"`. It leaves this plan and waits in `rooms.json`. When that room is started, it is in its list already.

`plan` says under TO DECIDE if a drawer holds things nobody would keep together. It knows only toys, from English names. For everything else, look yourself.

## Places that are not drawers

`place FOLDER "Hall cupboard, top" "cabinet shelf"`, then `put FOLDER "Webcam" "Hall cupboard, top"` for where it is now, with `--stays` if that is a good home. What stays is not planned, but the page and `status` find it. `put` takes things that are not in the list, too. Their size is not needed. After `--stays` for a thing that had a place in the plan, run `plan`.

## Printed

`printed FOLDER drawer 3 frame 1 bin 12`. A drawer counts with its bins (`--no-bins`: without them; `--not` takes it back). Then:

- A printed **frame** fixes its size and the number, order and heights of its drawers, for the grooves are in its sides. What goes into each drawer stays open.
- A printed **drawer** keeps its height and its place. Its bins can change.
- A printed **bin** keeps its shape, its drawer and its things. If the things leave, it is free, and the next plan uses it again where one of the same shape is needed.

`plan`, `add` and even `plan --fresh` keep to that. If a change is not possible without touching a printed part, the tool stops and writes nothing. Labels that no longer say what is inside are listed. Bins stood loose in an old drawer count too: `printed FOLDER bin 12`.

## More, fewer, new, gone

`add FOLDER "Marker | +6" "Old cable | gone" "Tape | -2" "Glue gun | 1 | 180x150x40 | Glue | rarely"`. For something new: name, number, length x width x height, group, words (`round loose soft often rarely battery heavy`; `round` also for rolls and discs lying flat). Many lines: `--file new.txt`. It only shows what would happen; `--yes` does it.

It looks for a free compartment or lane, a bigger bin in the same drawer, room in the drawer of the group, a free drawer, and only then for a new drawer or cabinet. A cabinet for a few things is seldom worth it. Ask whether a shelf or a box will do.

## Print files

`levels FOLDER` shows the stops with what is still to print. `print FOLDER first` makes the files of the first step, `print FOLDER level 2` of a whole stop. The order is bins, the drawer for them, the cabinet, the next drawer. A drawer printed before its cabinet comes without sliders; `print FOLDER frame 1` brings them for all drawers that are marked as printed by then. Single parts: `print FOLDER drawer 3` (a file with its bins, one with the drawer), `print FOLDER frame 1`, `print FOLDER bin 5 6`, `print FOLDER new`. Files are in `print/`. Frames and drawers need a copy of the whole project. For a printer that is not from Bambu Lab, check in the slicer that the right printer is chosen.

Costs before a file is made are estimates for a P1S and PLA, usually within 10 %; heavy drawers need about 14 % more. An H2D takes about as long. Say "about".
