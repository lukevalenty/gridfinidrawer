// Reads OpenSCAD Customizer comments out of .scad sources and returns grouped parameter definitions.
//
//   /* [Section] */                       starts a group ([Hidden] hides what follows)
//   // description                         comment lines just above a parameter
//   name = 12; // [4:1:20]                 range (min:step:max) or [min:max]
//   name = "d_pull"; // [none, d_pull]     dropdown (entries may be value:Label)
//   name = true;                           checkbox
//   name = [6, 4, 8];                      list
// Files with a "// PARAMS-BEGIN" ... "// PARAMS-END" block contribute only that block (the libraries);
// the main file contributes everything above its [Hidden] section.
const Customizer = (() => {
  const SECTION = /^\s*\/\*\s*\[([^\]]+)\]\s*\*\/\s*$/;
  const ASSIGN = /^([A-Za-z_$][\w$]*)\s*=\s*(.+?);\s*(?:\/\/\s*(.*))?$/;

  function literal(src) {
    try { return JSON.parse(src.trim()); } catch (e) { return undefined; }
  }

  function spec(comment, value) {
    const m = comment && comment.match(/^\[(.*)\]\s*$/);
    if (!m) return { note: comment || '' };
    const body = m[1].trim();
    if (typeof value === 'number' && /^-?[\d.]+\s*(:\s*-?[\d.]+\s*){1,2}$/.test(body)) {
      const n = body.split(':').map(Number);
      return n.length === 3 ? { min: n[0], step: n[1], max: n[2] } : { min: n[0], max: n[1] };
    }
    const opts = body.split(',').map(s => s.trim()).filter(Boolean).map(s => {
      const i = s.indexOf(':');
      const v = i > 0 ? s.slice(0, i).trim() : s;
      return { value: typeof value === 'number' ? Number(v) : v, label: i > 0 ? s.slice(i + 1).trim() : v };
    });
    return { options: opts };
  }

  function kind(p) {
    if (p.options) return 'select';
    if (typeof p.value === 'boolean') return 'bool';
    if (typeof p.value === 'number') return p.min !== undefined ? 'range' : 'number';
    if (typeof p.value === 'string') return 'text';
    if (Array.isArray(p.value)) return 'list';
    return null;
  }

  function parseFile(text, file) {
    let lines = text.split('\n');
    const b = lines.findIndex(l => /\/\/\s*PARAMS-BEGIN/.test(l));
    if (b >= 0) {
      const e = lines.findIndex((l, i) => i > b && /\/\/\s*PARAMS-END/.test(l));
      lines = lines.slice(b + 1, e < 0 ? undefined : e);
    }
    const out = [];
    let section = 'Parameters', hidden = false, notes = [];
    for (const raw of lines) {
      const line = raw.replace(/\s+$/, '');
      const s = line.match(SECTION);
      if (s) { section = s[1].trim(); hidden = /^hidden$/i.test(section); notes = []; if (hidden && b < 0) break; continue; }
      if (/^\/\//.test(line)) { notes.push(line.replace(/^\/\/\s?/, '')); continue; }
      const a = line.match(ASSIGN);
      if (a && !hidden) {
        const value = literal(a[2]);
        if (value !== undefined) {
          const p = { name: a[1], value, section, file, ...spec(a[3], value) };
          p.note = [notes.join(' '), p.note || ''].filter(Boolean).join(' ');
          p.kind = kind(p);
          if (p.kind) out.push(p);
        }
      }
      notes = [];
      if (/^(module|function)\s/.test(line) && b < 0) break;   // main file: parameters stop at the first definition
    }
    return out;
  }

  // files: {path: text}; main: the main file's path. Libraries are read in the order the main file includes them.
  function parse(files, main) {
    const order = [main];
    for (const m of files[main].matchAll(/^\s*(?:include|use)\s*<([^>]+)>/gm)) if (files[m[1]]) order.push(m[1]);
    for (const f of Object.keys(files)) if (!order.includes(f) && f !== 'roll_cover.scad') order.push(f);      // (the drawer with the sliding cover is made from the design's settings; it has none of its own: drawers.js, coverSet)
    const seen = new Set(), params = [];
    for (const f of order) for (const p of parseFile(files[f], f)) {
      if (seen.has(p.name)) continue;
      seen.add(p.name); params.push(p);
    }
    const groups = [];
    for (const p of params) {
      let g = groups.find(x => x.name === p.section);
      if (!g) groups.push(g = { name: p.section, params: [] });
      g.params.push(p);
    }
    // (no setting, so it is not among them: where the parts' names stand. units.js asks for it)
    const at = /^names_hidden\s*=\s*(true|false);/m.exec(files[main]); if (at) params.names_hidden = at[1] === 'true';
    return { params, groups };
  }

  // A JS value as an OpenSCAD literal, for -D.
  function toScad(v) {
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(toScad).join(', ') + ']';
    return String(v);
  }

  // The settings as text to copy: a Customizer file and a command line. Labels can come from someone else's link, and the text may be pasted
  // into a terminal, so nothing in it may mean anything to a shell: no way out of the '...' and no $( ) or ` ` in the "..." of the file.
  function copyText(set, values) {
    const json = JSON.stringify({ fileFormatVersion: '1', parameterSets: { configurator: set } }, null, 2)
      .replace(/[$`!'\u007f-\u009f\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    const quote = t => "'" + t.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/'/g, "'\\''") + "'";
    return { json, cli: 'openscad ' + Object.entries(values).map(([k, v]) => '-D ' + quote(`${k}=${toScad(v)}`)).join(' ') + ` -D 'part="assembly"' -o out.stl gridfinidrawer.scad` };
  }

  return { parse, toScad, copyText };
})();
if (typeof window !== 'undefined') window.Customizer = Customizer;
if (typeof module !== 'undefined' && module.exports) module.exports = Customizer;
