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

`check_together.py` puts about 70 different cabinets and their drawers together the way the instructions say it and then pulls at every part. `check_wrong.py` holds parts on the wrong way, `check_errors.py` makes them as a printer does that is a little off, `check_strength.py` calculates what the joints carry (no print has been tested), `check_names.py` looks for names that are missing, `check_top_bar.py` takes every kind of top drawer past the bars that hold the top. Each has its own list of cabinets: `"$PYTHON" checks/check_together.py`, or with a name: `"$PYTHON" checks/check_together.py 4x4`.

`check_bins.py` checks the bins and holders by itself, on random ones: `"$PYTHON" checks/check_bins.py 60`.

Some lines say BAD for the current model and are known: narrow necks (`check_print.py`), overhanging corners (`check_overhang.py`) and thin walls (`check_voids.py`), and the label, which also goes in upside down (`check_small.py`). So compare before and after a change instead of expecting zero.
