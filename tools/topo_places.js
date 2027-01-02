// node tools/topo_places.js      fetches small cut-outs of famous places and packs them into configurator/themes/topo_places.js, so that they need no request (topo.js: place). Needs the net.
// Positions of places on other worlds: Gazetteer of Planetary Nomenclature (planetarynames.wr.usgs.gov), here as it writes them
const fs = require('fs'), path = require('path'), T = require('../configurator/themes/topo.js'), f = path.join(__dirname, '../configurator/themes/topo_places.js'), W = 216, H = 196;
// id, name, what it is, lat, lon, km across a cabinet 200 mm wide, palette, style and what else suits it
const E = `fuji|Mount Fuji|Volcano, Japan|35.3606|138.7274|34|0|lines
helens|Mount St. Helens|Volcano, USA|46.1950|-122.1850|19|4|landcolor
vesuvius|Vesuvius|Volcano, Italy|40.8210|14.4260|24|7|lines
crater_lake|Crater Lake|Lake in a volcano, USA|42.9420|-122.1070|19|4|lines
santorini|Santorini|Islands round a crater, Greece|36.4040|25.3960|24|5|lines
hawaii|Hawaii|Islands from the sea floor|20.6000|-157.0000|680|5|steps:depth
kilimanjaro|Kilimanjaro|Volcano, Tanzania|-3.0760|37.3530|42|4|steps
matterhorn|Matterhorn|Peak, Alps|45.9764|7.6586|15|1|lines
montblanc|Mont Blanc|Peak, Alps|45.8450|6.8900|24|5|land
everest|Mount Everest|Peak, Himalaya|27.9881|86.9250|26|3|lines
k2|K2|Peak, Karakoram|35.8600|76.5130|28|1|land
denali|Denali|Peak, Alaska|63.0690|-151.0070|44|3|landcolor
yosemite|Yosemite Valley|Valley, USA|37.7400|-119.5700|17|1|lines
grand_canyon|Grand Canyon|Canyon, USA|36.1300|-112.1000|30|6|landcolor
goosenecks|Goosenecks|River bends, USA|37.1730|-109.9250|7.5|6|steps
fish_river|Fish River Canyon|Canyon, Namibia|-27.6100|17.5900|26|6|lines
geiranger|Geirangerfjord|Fjord, Norway|62.1050|7.1000|30|3|lines
lofoten|Lofoten|Islands, Norway|68.0000|13.1500|56|3|lines
milford|Milford Sound|Fjord, New Zealand|-44.6400|167.8900|28|4|lines
como|Lake Como|Lake, Italy|45.9900|9.2600|46|0|lines
tahoe|Lake Tahoe|Lake, USA|39.0900|-120.0400|48|4|lines
loch_ness|Loch Ness|Lake, Scotland|57.2900|-4.4700|44|4|steps
titicaca|Lake Titicaca|Lake, Andes|-15.9000|-69.3500|185|0|steps
rio|Rio de Janeiro|Coast, Brazil|-22.9400|-43.2000|26|7|lines
cape_town|Cape Town|Coast, South Africa|-34.0600|18.4300|46|5|lines
san_francisco|San Francisco|Bay, USA|37.8300|-122.4200|44|2|lines
uluru|Uluru|Rock, Australia|-25.3450|131.0350|8|9|landcolor
sossusvlei|Sossusvlei|Star dunes, Namibia|-24.7300|15.3300|17|6|landcolor
meteor|Meteor Crater|Crater, USA|35.0270|-111.0225|4|6|lines
richat|Richat Structure|Ring in the Sahara|21.1240|-11.4000|54|6|lines
aletsch|Aletsch Glacier|Ice, Alps|46.4700|8.0500|24|3|lines
rainier|Mount Rainier|Volcano, USA|46.8530|-121.7600|22|1|lines`;
const O = `tycho|moon|Tycho|Crater, Moon|-43.30|-11.22|190|8|landcolor
copernicus|moon|Copernicus|Crater, Moon|9.62|-20.08|210|8|steps
apollo11|moon|Tranquility Base|Apollo 11, Moon|0.67|23.47|150|8|lines
hadley|moon|Hadley|Mountain and rille, Moon|26.10|3.65|90|8|land
orientale|moon|Mare Orientale|Rings 900 km wide, Moon|-19.87|-94.67|1050|8|lines
olympus|mars|Olympus Mons|Highest volcano, Mars|18.40|226.00|820|9|landcolor
marineris|mars|Valles Marineris|Canyon, Mars|-12.20|293.50|1150|9|landcolor
gale|mars|Gale|Crater of the rover Curiosity, Mars|-5.37|137.81|230|9|steps
jezero|mars|Jezero|Crater of the rover Perseverance, Mars|18.41|77.69|90|9|lines
caloris|mercury|Caloris Planitia|Basin, Mercury|30.50|189.80|1900|10|steps
rachmaninoff|mercury|Rachmaninoff|Crater, Mercury|27.60|302.40|460|10|landcolor
maxwell|venus|Maxwell Montes|Highest mountains, Venus|65.20|3.30|1500|11|landcolor
maat|venus|Maat Mons|Volcano, Venus|0.50|194.60|1200|11|lines
occator|ceres|Occator|Crater with bright spots, Ceres|19.82|239.33|150|8|landcolor
rheasilvia|vesta|Rheasilvia|South pole basin, Vesta|-71.95|86.30|420|10|landcolor
sputnik|pluto|Sputnik Planitia|Ice plain, Pluto|19.51|178.69|1250|12|steps
wright|pluto|Wright Mons|Ice volcano, Pluto|-21.36|173.24|260|12|landcolor`;
const rest = [...E.split('\n').map(l => { const a = l.split('|'); a.splice(1, 0, 'earth'); return a; }), ...O.split('\n').map(l => l.split('|'))], only = process.argv.slice(2), old = fs.existsSync(f) ? require(f).list : [];
(async () => {
  const out = []; for (const [id, world, name, line, lat, lon, km, pal, look] of rest) {
    const was = old.find(p => p.id === id); if (only.length && !only.includes(id) && was) { out.push(was); continue; }
    const km1 = +km, res = +(km1 * 1000 / 162).toPrecision(4), L = world === 'earth' ? +lon : T.turn180((T.WORLDS[world].west ? -lon : +lon) - (T.WORLDS[world].off || 0)), s = { world, lat: +lat, lon: +L.toFixed(5), scale: res / T.CELL, turn: 0, src: world === 'earth' ? 't' : 'w' }, r = { i: -W / 2 + 0.5, j: -H / 2 + 0.5, w: W, h: H };
    const P = await (world === 'earth' ? T.mosaic(s, r, {}) : T.rows(s, r, {})), q = T.sample(P, s, r), v = [...q.V].filter(x => x === x).sort((a, b) => a - b), sea = world === 'earth' && v[Math.floor(v.length * 0.01)] < -6, p = { id, world, name, line, lat: s.lat, lon: s.lon, km: km1, pal: +pal, style: look.split(':')[0], ...(look.includes(':') ? { water: look.split(':')[1] } : {}), w: W, h: H, res, lo: sea ? 0 : Math.floor(v[0]), hi: Math.ceil(v[v.length - 1]), deep: sea ? Math.floor(v[0]) : 0, from: [...new Set(P.from.map(x => x.split('/')[0]))] };
    const b = new Uint8Array(W * H), m = new Uint8Array(W * H); let last = 128; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (H - 1 - y) * W + x, k = y * W + x; if (q.V[a] === q.V[a]) b[k] = last = T.byte(q.V[a], p); else { b[k] = last; m[k] = 1; } if (q.m[a]) m[k] = 1; }
    p.d = T.toText(T.code({ w: W, h: H, v: b, m })); out.push(p); console.log(id, 'KB', (p.d.length / 1024).toFixed(1), 'm', p.deep, p.lo, p.hi, 'gaps', q.miss, 'water', (m.reduce((a, c) => a + c, 0) / m.length).toFixed(2), 'from', p.from.join(' '), P.tiles || (P.bytes / 1e6).toFixed(1) + ' MB');
  }
  fs.writeFileSync(f, `// Famous places, packed into the page: no request is needed for them. Made by tools/topo_places.js, read by topo.js. Where the heights are from stands in every entry (from: Topo.credits)\n(function (r) { r.TopoPlaces = { list: [\n${out.map(p => JSON.stringify(p)).join(',\n')}\n] }; if (typeof module !== 'undefined') module.exports = r.TopoPlaces; })(typeof self !== 'undefined' ? self : globalThis);\n`); console.log(out.length, 'places', Math.round(fs.statSync(f).size / 1024), 'KB');
})().catch(e => { console.error(e); process.exit(1); });
