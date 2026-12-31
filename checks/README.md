# Geometry checks

These scripts build the parts with OpenSCAD and measure them: is every part one body, do parts overlap, does every hook have room to move, in which orders can the cabinet be put together, can a part click on the wrong way? They calculate; they do not replace a test print.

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

`check_top_bar.py` is for `joint_style = "solid"`: do the two bars that hold the top pass every kind of top drawer, and is enough of the wall left? `"$PYTHON" checks/check_top_bar.py`.

`check_bins.py` checks the bins and holders by itself, on random ones: `"$PYTHON" checks/check_bins.py 60`.

Some lines say BAD for the current model and are known: narrow necks (`check_print.py`) and overhanging corners (`check_overhang.py`) in the cabinet panels; slits that close around cabinet hooks when parts are printed 0.15 mm too fat (`check_hooks.py`); thin walls (`check_voids.py`); one low drawer under a side load (`check_load.py`); and the label, which also goes in upside down (`check_small.py`). So compare before and after a change instead of expecting zero.
