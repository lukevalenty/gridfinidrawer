# Bundle the .scad sources into configurator/scad.json: the model for the print files, and one small source for the live view (model/make_view.py).
import hashlib, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(os.path.dirname(HERE), 'model')

names = ['gridfinidrawer.scad', 'roll_cover.scad'] + ['lib/' + f for f in sorted(os.listdir(os.path.join(MODEL, 'lib'))) if f.endswith('.scad')]
files = {f: open(os.path.join(MODEL, f)).read() for f in names}
subprocess.run([sys.executable, os.path.join(MODEL, 'make_view.py')], check=True, stdout=subprocess.DEVNULL)
view = open(os.path.join(MODEL, 'view', 'view.scad')).read()
cover = open(os.path.join(MODEL, 'view', 'cover.scad')).read()      # what the drawers with a sliding cover add to it
# what the engine's answers depend on besides the model: partstore.js keeps finished parts under the hash of it
code = ['viewworker.js', 'worker.js', 'wasm/openscad.js', 'wasm/openscad.wasm', 'fonts/LiberationSans-Bold.ttf', 'fonts/LiberationSans-Regular.ttf']
engine = {f: hashlib.sha256(open(os.path.join(HERE, f), 'rb').read()).hexdigest() for f in code}
json.dump({'built': time.strftime('%Y-%m-%d %H:%M'), 'files': files, 'view': view, 'cover': cover, 'engine': engine}, open(os.path.join(HERE, 'scad.json'), 'w'))
print('scad.json:', len(files), 'files')
