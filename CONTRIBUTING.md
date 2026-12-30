# Contributing

Before you send a change:

1. Run `configurator/build.sh`. It bundles the model and runs the tests that your change can affect. To run only the tests again: `node configurator/tests/run.js`; everything, as before a release: `node configurator/tests/run.js full`; one of them: `node configurator/tests/run.js quick things`.
2. Run `node configurator/tests/open_page.js picture.jpg`. It opens the page in headless Chrome, waits for the first cabinet, and saves a picture. It needs Node 22.15 or later. Set `CHROME` if Chrome is somewhere unusual.
3. If you changed a joint, run the [geometry checks](checks/README.md) for a small cabinet, and compare the result with the one from before your change.

A few rules:

- **Share links open forever.** In `configurator/sharecode.js`, only add to the end of a table. Never edit or remove links in `configurator/tests/old_links.json`. After adding to a table, run `node configurator/tests/old_links.js --add`. Short links are written by `configurator/linkmodel.js` with `linkrefs.js` and `linkwords.js`; the top of the first file says what is frozen. The same rule holds for `configurator/tests/short_links.json` and `node configurator/tests/short_links.js --add`.
- **The photo skill:** after changes to `skills/organize-from-photos` or `tools/cabinet.js`, run `node configurator/tests/run.js quick skill`.
- **Say what is not test-printed.** A new choice starts as `experimental` in `configurator/experimental.js`. Change it to `tested` when a print of it came out well, and take it off the list in the README.
- **Joints must print without supports** at 0.2 mm layers, and still work when a printer is slightly off.
- **Every part prints straight off the bed:** nothing to cut, file, or glue.
- Say in the pull request what you test-printed, on which printer, and what you did not.
- `configurator/filaments.js` and `configurator/profiles/` are generated. To update them, install the current Bambu Studio and run `python3 tools/make_filaments.py`.

By contributing you agree that your work may be used under the licenses in the [README](README.md#licenses).
