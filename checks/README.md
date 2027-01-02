# Geometry checks

These scripts build the parts with OpenSCAD and measure them: is every part one body, do parts overlap, do the parts go together and hold, can a part go on the wrong way? They calculate; they do not replace a test print.

You need OpenSCAD with the Manifold backend, Node.js, a C compiler (for `check_voids.py`), and Python packages:

```sh
python3 -m venv .venv && .venv/bin/pip install -r checks/requirements.txt
export PYTHON="$PWD/.venv/bin/python"
sh checks/check_all.sh min          # the smallest cabinet; takes a few minutes
"$PYTHON" checks/check_bodies.py two   # one check, one set-up
```

The set-ups (`min`, `two`, `std`, `carry`, ...) are listed in `bld.py`. Each script explains itself in its first lines. Built parts are kept in the system's temporary folder, or in `CACHE`. Results go to `checks/results/`.

| Setting | Meaning |
|---|---|
| `MODEL` | Another `gridfinidrawer.scad` to check |
| `REF` | An older `gridfinidrawer.scad` to compare with, in `check_bodies.py` and `check_voids.py` |
| `OPENSCAD`, `PYTHON` | The programs to use |

`check_finger.py` holds the drawer lock's finger to one shape: the same tip on every kind of drawer, and at least 1.9 mm² a side.

`check_later.py` checks that a drawer can be added later, past the ones that are in already: `"$PYTHON" checks/check_later.py 12 5 more`.

`check_together.py` puts about 70 different cabinets and their drawers together the way the instructions say it and then pulls at every part. `check_front_pins.py` puts the drawers' fronts on, their pins in, and says what holds them, `check_wrong.py` holds parts on the wrong way, `check_errors.py` makes them as a printer does that is a little off, `check_strength.py` calculates what the joints carry (no print has been tested), `check_load.py` measures on how much plastic the parts press on each other, `check_hang.py` hangs a cabinet from its top, tilts it every way and jolts it, and wants every part to meet solid plastic there, `check_play.py` calculates how far the closed cabinet can sway and twist (with the setting "snug" hardly at all), `check_names.py` looks for names that are missing, `check_top_drawer.py` moves every kind of top drawer in and out under the cabinet's top, `check_cover.py` moves the lock bar to and fro and looks whether the lock cover stays in its place, `check_bed.py` looks at the lowest layer of every part for narrow islands that come off before they are joined to the rest, `check_cover_latch.py` turns the two latches of the sliding cover through every angle and pulls at the shut cover, `check_stays.py` lets every part wander against the others after every step, in every direction and tilt, as if nobody held it, `check_hands.py` calculates how hard one has to push and whether a thumb gets there. Each has its own list of cabinets: `"$PYTHON" checks/check_together.py`, or with a name: `"$PYTHON" checks/check_together.py 4x4`.

`check_hollows.py` takes the ends of the settings (the thinnest fronts, the longest slopes, flat or thick feet, thin labels, ...) and looks what is left over the pockets of those parts: no roof too thin to print, no hole through a closed part, no wall that the slicer leaves out, every letter whole. It needs node and the page's built files (`sh configurator/build.sh`).

`check_steps.py` moves the real parts along every way that the instructions and "Something broke?" draw, together and apart (it needs Chrome, and takes some minutes): `"$PYTHON" checks/check_steps.py lock`.

`sh checks/check_all.sh -t` plants faults, one for each of these checks (a tongue missing, a foot cut off, a loose bar in a groove, a printer that is much too fat, ...). Every one has to be found; run it after you changed a check.

How far a printer may be off, calculated by `check_errors.py`: with `joint_fit` 0 the parts go together when every face prints between 0.15 mm too thin and 0.05 mm too fat. With -0.05 it is 0.075 mm, with -0.1 it is 0.1 mm too fat; the joints then have more play on a printer that prints true. Beyond that the parts do not go in, and the fit board has to be printed first. A printer that prints thin gives looser joints.

`check_bins.py` checks the bins and holders by itself, on random ones: `"$PYTHON" checks/check_bins.py 60`.

Some lines say BAD for the current model and are known: narrow necks (`check_print.py`), overhanging corners (`check_overhang.py`) and thin walls (`check_voids.py`), and the label, which also goes in upside down (`check_small.py`). So compare before and after a change instead of expecting zero.
