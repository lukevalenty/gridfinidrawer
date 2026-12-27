// What this person has, kept on this device only: printers they use (also ones that are not in the list, with their names), whether a printer has its filament changer, the slicer they print with, and
// the filaments they picked last. Nothing of it is part of a design or a link.
'use strict';
{
const STORE = 'gfd-mine-v1', me = { printers: [], units: {}, slicers: {}, spools: [], names: {} };
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, text = s => String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
try {
  const o = obj(JSON.parse(localStorage.getItem(STORE) || 'null'));
  for (const [k, n] of Object.entries(obj(o.names))) if (Printers.parse(k) && text(n)) me.names[k] = Printers.names[k] = text(n);
  me.printers = (Array.isArray(o.printers) ? o.printers : []).filter(k => typeof k === 'string' && Fit.know(k)).slice(0, 12);
  for (const [k, v] of Object.entries(obj(o.units))) if (typeof v === 'boolean' && Fit.know(k)) me.units[k] = v;
  for (const [k, v] of Object.entries(obj(o.slicers))) if (Slicers.V[v] && Fit.know(k)) me.slicers[k] = v;
  me.spools = (Array.isArray(o.spools) ? o.spools : []).filter(c => Filaments.known(c)).slice(0, 24);
} catch (_) { /* nothing kept */ }
const keep = () => { try { localStorage.setItem(STORE, JSON.stringify(me)); } catch (_) { /* private window */ } };
window.MyPrinters = {
  get printers() { return me.printers; }, get spools() { return me.spools; },
  use(k) { if (!Fit.know(k)) return; me.printers = [k, ...me.printers.filter(x => x !== k)].slice(0, 12); keep(); },
  forget(k) { me.printers = me.printers.filter(x => x !== k); keep(); },
  name(k, n) { n = text(n); if (!Printers.parse(k)) return; if (n) me.names[k] = Printers.names[k] = n; else { delete me.names[k]; delete Printers.names[k]; } keep(); },
  // does it change filaments by itself?
  unit: k => { const p = Printers.get(k); return !p || p.way === 'heads' || p.way === 'changer' && (k in me.units ? me.units[k] : Printers.usual(k)); },
  told: k => k in me.units, setUnit(k, on) { me.units[k] = !!on; keep(); },
  slicer: k => { const l = Slicers.of(k); return l.includes(me.slicers[k]) ? me.slicers[k] : l[0]; }, setSlicer(k, s) { me.slicers[k] = s; keep(); },
  spool(c) { if (!Filaments.known(c)) return; me.spools = [c, ...me.spools.filter(x => x !== c)].slice(0, 24); keep(); }, dropSpool(c) { me.spools = me.spools.filter(x => x !== c); keep(); },
};
}
