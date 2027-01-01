# Contributing

## Before you send a change

1. Run `configurator/build.sh`. It bundles the model and runs the tests that your change can affect. To run only the tests again: `node configurator/tests/run.js`; everything, as before a release: `node configurator/tests/run.js full`; one of them: `node configurator/tests/run.js quick things`.
2. Run `node configurator/tests/open_page.js picture.jpg`. It opens the page in headless Chrome, waits for the first cabinet, and saves a picture. It needs Node 22.15 or later. Set `CHROME` if Chrome is somewhere unusual.
3. If you changed a joint, run the [geometry checks](checks/README.md) for a small cabinet, and compare the result with the one from before your change. The joints are in `model/lib/joints_solid.scad`; its first lines say how they go together and what holds what.

## What happens to a pull request

Only what has passed all tests gets to `main`. GitHub tests every pull request ([the workflow](.github/workflows/ci.yml)): **Quick tests** answers after some minutes, everything after about 10. **CI passed** has to be green; the others say what went wrong. Open a red one to read the end of what the test said; at the bottom of the run's summary are the full texts, and pictures of the page at the moment something was wrong. A change of only text and pictures of the project skips the long tests.

- A test that is red for you only: `node configurator/tests/run.js full NAME` runs it alone, `node configurator/tests/run.js full part:page-1` runs a whole part. To see it as GitHub does, without a graphics chip, put `SOFTWARE=1` before it.
- A new test needs a line in `configurator/tests/run.js` and its name in one part of `configurator/tests/parts.json`.
- `cantilever` and `threads` look at the parts with Bambu Studio and do not run on GitHub: that is the check that is always shown as skipped. If you changed the model and have Bambu Studio, run them: `node configurator/tests/run.js full cantilever threads`.
- The maintainer takes your commits as they are, together with what is new on `main`, and tests the two once more. Your name and the address in your commits stay in them. To keep the address private, use the one GitHub gives you in [your settings](https://github.com/settings/emails).
- After that, the page is built from `main` and published.

## New joints

Parts of one design fit each other; parts of two designs do not. People scan the code on the back of a cabinet years later for a spare part, so the page knows every design that was ever published.

- **At a release**, when the newest design has no file yet: `configurator/build.sh`, then `node tools/freeze.mjs`. It packs the model and the scripts that know its parts into `configurator/released/`. That file never changes again, with one exception: a part that turned out to be faulty may get a better one of the same fit, never another shape where it meets its neighbors (`--better` in that tool). It builds all other parts before and after and writes only if they are the same to the last byte; that the new part fits its old neighbors has to be checked first. The file says which part is newer, and why.
- **Whoever changes a joint after that**, so that a new part does not fit a cabinet that was printed before, adds a table to `DEFAULTS` and a line to `DESIGNS` in `configurator/sharecode.js`. Nothing else: links, QR codes and saved projects say by their table which design they are from.
- `node configurator/tests/released_test.js` says when this is needed: it builds the parts of some cabinets as they were released and as they are now. If a part changed and still fits, it says what to write down.

## A few rules

- **Share links open forever.** In `configurator/sharecode.js`, only add to the end of a table. Never edit or remove links in `configurator/tests/old_links.json`. After adding to a table, run `node configurator/tests/old_links.js --add`. Short links are written by `configurator/linkmodel.js` with `linkrefs.js` and `linkwords.js`; the top of the first file says what is frozen. The same rule holds for `configurator/tests/short_links.json` and `node configurator/tests/short_links.js --add`.
- **The skills for assistants:** after changes to `skills/` or `tools/cabinet.js`, run `node configurator/tests/run.js quick skill`.
- **Say what is not test-printed.** A new choice starts as `experimental` in `configurator/experimental.js`. Change it to `tested` when a print of it came out well, and take it off the list in the README.
- **Joints are solid.** Plastic that does not bend carries every load; a part locks the one before it, and only the last step closes the box: a click at a drawer's front, two wedges that are pushed home at the cabinet's top. A spring bends 1 % at most, cannot be touched before solid parts have met, and lies free once closed: nothing in PLA stays under tension. One exception: the fronts of slim and low drawers with sliders (under 4 units) click on with older hooks and small ribs that are squashed. They are 26 to 33 mm high, too low for the solid hooks with their way down and a spring that stays under 1 %.
- **Parts find their way by themselves:** loose at the start, snug only in the last millimeters. They go on by hand at a table, also when somebody starts crooked, and still work when a printer is slightly off.
- **Parts print without supports** at 0.2 mm layers. The one exception is the bottom of drawers that serve as covers.
- **Every part prints straight off the bed:** nothing to cut, file, or glue.
- Say in the pull request what you test-printed, on which printer, and what you did not.
- `configurator/filaments.js` and `configurator/profiles/` are generated. To update them, install the current Bambu Studio and run `python3 tools/make_filaments.py`.

By contributing you agree that your work may be used under the licenses in the [README](README.md#licenses).
