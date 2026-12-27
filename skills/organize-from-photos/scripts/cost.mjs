// What parts need, from designs worked out with the project's time model (P1S, PLA, medium weight; an H2D needs about the same hours). Checked against whole cabinets: within 3 %; heavy drawers need about 14 % more
export const costOf = { drawer: (w, d, u) => ({ g: -14 + 0.325 * w * d + 1.84 * (w + d) * u + 17.3 * (w + d), min: -18 - w * d + 2.09 * (w + d) * u + 41.8 * (w + d) }), frame: (w, d, H) => ({ g: 60 + 2.04 * w * d + 0.292 * (w + d) * H, min: 272 + 6.21 * w * d + 0.329 * (w + d) * H }), bin: b => { const m = 2 * (b.w + b.d) * 42 + ((b.nx || 1) - 1) * b.d * 42 + ((b.ny || 1) - 1) * b.w * 42, g = 5.5 * b.w * b.d + m * b.u * 0.0104; return { g, min: 1.35 * g }; } };
export const printable = b => !['flat', 'walls', 'space'].includes(b.kind);
export const sum = L => L.reduce((a, c) => ({ g: a.g + c.g, min: a.min + c.min }), { g: 0, min: 0 });
// one drawer with its share of a frame, and its bins, in grams: what the planner compares
export const drawerG = (W, D, u) => costOf.drawer(W, D, u).g + 0.292 * (W + D) * (7 * u + 12) + (60 + 2.04 * W * D) / 5;
export const binsG = L => L.filter(printable).reduce((a, b) => a + costOf.bin(b).g, 0);
