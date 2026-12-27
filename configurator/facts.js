// Printer facts for the planner: spool places, spool weights, auto refill, how TPU is fed.
// Sources: BS = Bambu Studio 02.09.02.65 as installed (Resources/printers/*.json, profiles, hms texts) and its public
// source code (src/slic3r/GUI/DeviceCore); wiki = wiki.bambulab.com, read through a search engine's extracts, not page by page.
(function (root) {
'use strict';
// places: spools the usual kit (the "Combo") holds ready; a printer bought without an AMS has 1, the outside holder.
// most: places with every AMS that can be connected, without outside holders. sure: both numbers are documented.
// only: places that take nothing but the listed types (their hotend is for 2.85 mm filament).
const PLACES = {
  // wiki H3C FAQ, AMS connection guide: AMS 3H has 9 slots, one per hotend; Combo has eight 1.75 mm hotends and one 2.85 mm in position 8;
  // plus 4 outside AMS on one hotend: 8 + 16 = 24.
  h3c: { places: 9, most: 24, sure: true, only: { 8: ['GFU06'] }, note: 'The AMS 3H holds 9 spools. Place 8 has the hotend for 2.85 mm TPU.' },
  // wiki H2C packing list (Combo: one AMS 2 Pro) and FAQ (4 AMS 2 Pro + 8 AMS HT = 24). The same limit for H2D, H2D Pro (FAQs), H2S (FAQ), X2D (AMS guide).
  h2c: { places: 4, most: 24, sure: true, note: 'One AMS 2 Pro.' },
  h2d: { places: 4, most: 24, sure: true, note: 'One AMS 2 Pro.' },
  h2dp: { places: 4, most: 24, sure: false, note: 'What it is sold with was not found; 4 is assumed. The most, 24, is documented.' },
  h2s: { places: 4, most: 24, sure: true, note: 'One AMS 2 Pro.' },          // wiki H2S packing list
  // wiki A2L FAQ / packing list: AMS lite; 4 AMS + AMS lite (which then has 3 places) = 19
  a2l: { places: 4, most: 19, sure: true, note: 'One AMS lite.' },
  // wiki AMS guide: one AMS lite, or up to 4 AMS with a hub instead of it
  a1: { places: 4, most: 16, sure: true, note: 'One AMS lite.' },
  a1mini: { places: 4, most: 4, sure: true, note: 'One AMS lite.' },         // wiki A1 mini FAQ: one AMS lite, 4 colors
  p2s: { places: 4, most: 20, sure: true, note: 'One AMS 2 Pro.' },          // wiki AMS guide: 4 AMS 2 Pro + 4 AMS HT
  // wiki P3C FAQ: AMS 3P has 7 slots, the Combo has 5 hotends, so 5 places work; all 7 plus outside AMS = 22
  p3c: { places: 5, most: 22, sure: true, note: 'The AMS 3P has 7 places; 5 of them work with the 5 hotends that come with the printer.' },
  x2d: { places: 4, most: 24, sure: true, note: 'One AMS 2 Pro.' },          // wiki X2D packing list
  p1s: { places: 4, most: 16, sure: true, note: 'One AMS.' },                // wiki AMS guide: 4 units on P1 and X1
  p1p: { places: 4, most: 16, sure: true, note: 'One AMS. It was also sold without: then 1.' },
  x1: { places: 4, most: 16, sure: true, note: 'One AMS.' },
  x1e: { places: 4, most: 16, sure: false, note: 'Not found for the X1E; taken from the X1.' },
};

// Net grams, only types that differ from 1000: none found.
// 1 kg stated by Bambu (data sheet or store): GFA00, GFA06, GFA16, GFA20, GFC00, GFU03, GFU04; by shops: GFA19, GFU02, GFU06 (2.85 mm).
// Not confirmed, taken as 1000: the other types.
const SPOOL_GRAMS = {};

// Goes on by itself from another place with the same filament (brand, type, color) when a spool runs out, if "Auto Refill" is on.
// BS printers/*.json support_filament_backup (X1: from firmware 01.01.01.00).
const REFILL = { h3c: true, h2d: true, h2dp: true, h2c: true, h2s: true, a2l: true, a1: true, p2s: true, p3c: true, x2d: true, p1s: true, p1p: true, x1: true, x1e: true, a1mini: true };
// Two nozzles: only between places that feed the same nozzle (wiki H2C and X2D screen guides; BS DevFilaAutoRefillMgr: groups per extruder).
const REFILL_SAME_NOZZLE = { h2d: true, h2dp: true, h2c: true, x2d: true };
// The outside holder counts too (wiki AMS 3 auto refill); elsewhere not (X1 firmware notes; other models not confirmed).
const REFILL_OUTSIDE = { h3c: true, p3c: true };

// true: not through an AMS, so from the outside holder (or the TPU outlet of an AMS HT). BS filaments_blacklist.json: "TPU is not supported by AMS".
// H3C and P3C are different: see TPU_PLACES. GFU02 (TPU for AMS) has its own type, TPU-AMS, and is allowed.
const TPU_OUTSIDE = { GFU06: false, GFU04: true, GFU03: true, GFU02: false, GFU00: true, GFU01: true };
// H3C and P3C: TPU goes through the bypass opening of a place and uses up that place and its hotend (wiki H3C, P3C FAQs, TPU guide).
// H3C: openings at 1, 3, 5, 6, 7, 8, 9; Bambu advises against 6 with several TPUs; 8 is the 2.85 mm hotend. P3C: 1, 3, 4, 5, 7; its 2.85 mm hotend is sold separately.
const T175 = { h3c: [9, 7, 5, 3, 1], p3c: [5, 4, 3, 1, 7] };
const TPU_PLACES = {
  h3c: { GFU06: [8], GFU04: T175.h3c, GFU03: T175.h3c, GFU00: T175.h3c, GFU01: T175.h3c },
  p3c: { GFU06: T175.p3c, GFU04: T175.p3c, GFU03: T175.p3c, GFU00: T175.p3c, GFU01: T175.p3c },
};
// Where this filament can be fed on this printer: 'any' place, 'outside', or a list of place numbers (best first).
function feed(bed, type) {
  // other makers' TPU on Bambu Lab's printers like TPU 90A; other makers' printers: soft TPU does not go through a filament changer, but into any toolhead
  const soft = /^TPU:/.test(type), p = Printers.get(bed); if (p) return p.way === 'changer' && (soft || TPU_OUTSIDE[type] !== undefined) ? 'outside' : 'any'; if (soft) type = 'GFU04';
  if (TPU_PLACES[bed]) return TPU_PLACES[bed][type] || 'any';
  return TPU_OUTSIDE[type] ? 'outside' : 'any';
}

// ---- other makers' printers (printers.js)
const Printers = typeof module !== 'undefined' && module.exports ? require('./printers.js') : root.Printers;
for (const p of Printers.LIST) PLACES[p.k] = { ...Printers.places(p.k), sure: true, note: '' };
const placesFor = bed => PLACES[bed] || Printers.places(bed) || { places: 4, most: 4 };
const api = { placesFor, PLACES, SPOOL_GRAMS, REFILL, REFILL_SAME_NOZZLE, REFILL_OUTSIDE, TPU_OUTSIDE, TPU_PLACES, feed };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PrinterFacts = api;
})(typeof self !== 'undefined' ? self : this);
