// Gridfinity bins for common household things, made to measure. Part of GridfiniDrawer: the same bins can also be part of a drawer (drawer_things in gridfinidrawer.scad).
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
// Gridfinity is by Zack Freedman (MIT). No holes for screws or magnets. Prints as it stands, without supports: 0.4 mm nozzle, 0.2 mm layers. NOT TEST-PRINTED YET.
//
// Pick a kind, answer the questions in its section, leave the size at 0 to get the smallest bin that fits. What does not fit is reported in the console.

/* [Bin] */
kind = "plain"; // [plain:Plain bin, parts:Bowls for small parts, lanes:Lanes for cutlery and long things, tools:Screwdrivers and pliers, wrenches:Wrenches, knives:Kitchen knives, hexkeys:Hex keys, grooves:Pens and other round things, sizes:Sockets, rounds:Batteries or jars or bits, upright:Cards and flat things, rolls:Tape rolls, trace:Pockets in simple shapes, drills:Drill bits]
// Squares of 42 mm, left to right and front to back. 0: as few as possible
squares_wide = 0; // [0:1:8]
squares_deep = 0; // [0:1:8]
// Height in steps of 7 mm. 0: as low as the things allow
height_units = 0; // [0:1:20]
// A lip on top, so that another bin can stand on it (4.4 mm more). Not needed in a drawer
stacking_lip = false;
// Words on the ledge, for each compartment or lane. A symbol in front: "screw|Screws"
labels = ["Label"];
// click: a holder for the drawers' click-in labels
words = "raised"; // [raised:Raised, engraved:Engraved, color:Flush in a second color, click:Click-in label, none:None]
label_ledge = true;
// Words engraved into the front, for a bin that stands on a shelf
front_text = "";
// More room around everything, for a printer that prints narrow holes
extra_play = 0; // [0:0.1:1]
// Hollow feet: a third less plastic, but the floor has pockets. For plain bins and lanes; the racks always have them
light_floor = false;
part = "all"; // [all, body, words, labels]
// Show the things in it
show_things = false;

/* [Plain bin and bowls] */
across = 1; // [1:1:12]
deep = 1; // [1:1:12]
// Radius of the curve in front, to slide small things up on. 0: none
front_curve = 14; // [0:1:30]

/* [Lanes] */
// [name, how many, length, width, height of one, more for each one on top]
lanes = [["knife|Knives", 6, 230, 22, 10, 4], ["fork|Forks", 6, 205, 28, 18, 5], ["spoon|Spoons", 6, 205, 45, 22, 5]];

/* [Screwdrivers and pliers] */
tool_count = 5; // [1:1:16]
// Thickest handle; pliers: thickness
tool_handle = 34; // [6:0.5:60]
tool_longest = 220; // [60:1:330]
tool_shortest = 180; // [60:1:330]
// Pliers stand on edge
tool_way = "round"; // [round:Round handles lying, edge:Standing on edge]
// Standing on edge: how wide they are
tool_width = 52; // [20:1:100]

/* [Wrenches] */
wrench_sizes = [19, 17, 15, 14, 13, 12, 11, 10, 9, 8];
wrench_way = "edge"; // [edge:Standing on edge, flat:Lying flat]
// Length of the longest one. 0: the usual length
wrench_longest = 0; // [0:1:330]

/* [Kitchen knives] */
knife_count = 5; // [1:1:12]
knife_longest = 310; // [100:1:330]
knife_shortest = 190; // [100:1:330]
knife_handle = 21; // [8:1:40]
knife_blade = 50; // [15:1:90]
// Lean them over in a low drawer (degrees)
knife_lean = 0; // [0:1:40]

/* [Hex keys] */
key_sizes = [8, 6, 5, 4, 3, 2.5, 2, 1.5];
key_length = 0; // [0:Usual, 1:Long, 2:Extra long]

/* [Drill bits] */
// Their sizes in mm. Or ["1/4", thick, long] for one of your own
drill_sizes = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
drill_for = 0; // [0:Metal, 1:Wood, 2:Masonry, 3:Hexagon shank, 4:Hammer drill, 5:Flat wood bits]
// Length of the longest one. 0: the usual length
drill_longest = 0; // [0:1:300]
// A slot that gets wider: a loose drill slides along it, shank down, and stops at its size
drill_finder = false;

/* [Pens and other round things] */
pen_count = 8; // [1:1:40]
pen_thick = 12; // [3:0.5:40]
pen_long = 150; // [20:1:320]

/* [Sockets] */
socket_drive = 0.25; // [0.25:1/4 inch, 0.375:3/8 inch, 0.5:1/2 inch]
socket_sizes = [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13];
// Or your own: [label, diameter, height]
hole_list = [];

/* [Batteries, jars, bits] */
round_thick = 14.5; // [3:0.1:100]
round_high = 50.5; // [5:0.5:200]
// 0: as many as fit
round_count = 0; // [0:1:100]
round_shape = 0; // [0:Round, 4:Square, 6:Hexagon]
round_way = "stand"; // [stand:Standing, lie:Lying]

/* [Cards and flat things] */
card_wide = 64; // [10:0.5:300]
card_high = 89; // [10:0.5:250]
card_thick = 18; // [0.5:0.1:80]
card_count = 4; // [1:1:40]

/* [Tape rolls] */
roll_thick = 53; // [15:1:160]
roll_wide = 19; // [5:1:80]
roll_count = 3; // [1:1:20]

/* [Pockets] */
// ["rect", width, length, deep, label], ["round", diameter, deep, label], ["profile", [[mm from the end, width], ...], deep, label]; ["at", x, y, turn, shape] puts one where you want
shapes = [["rect", 60, 40, 12], ["round", 30, 10]];
finger_room = true;

/* [Hidden] */
include <lib/labels_alone.scad>
include <lib/bins.scad>
answers = concat([["labels", labels], ["play", extra_play]], label_ledge ? [] : [["strip", 0]], light_floor ? [["light", 1]] : [],
    kind == "plain" ? [["nx", across], ["ny", deep], ["curve", front_curve]] : kind == "parts" ? [["nx", across], ["ny", deep]] : kind == "lanes" ? [["items", lanes]]
    : kind == "tools" ? [["count", tool_count], ["handle", tool_handle], ["length", tool_longest], ["shortest", tool_shortest], ["way", tool_way], ["high", tool_width]] : kind == "wrenches" ? [["sizes", wrench_sizes], ["way", wrench_way], ["longest", wrench_longest]]
    : kind == "knives" ? [["count", knife_count], ["length", knife_longest], ["shortest", knife_shortest], ["handle", knife_handle], ["blade", knife_blade], ["lean", knife_lean]] : kind == "hexkeys" ? [["sizes", key_sizes], ["arm", key_length]]
    : kind == "drills" ? [["sizes", drill_sizes], ["what", drill_for], ["longest", drill_longest], ["finder", drill_finder ? 1 : 0]] : kind == "grooves" ? [["count", pen_count], ["d", pen_thick], ["length", pen_long]] : kind == "sizes" ? [["drive", socket_drive], ["sizes", socket_sizes], ["items", hole_list]]
    : kind == "rounds" ? [["d", round_thick], ["high", round_high], ["count", round_count], ["sides", round_shape], ["way", round_way]] : kind == "upright" ? [["wide", card_wide], ["high", card_high], ["thick", card_thick], ["count", card_count]]
    : kind == "rolls" ? [["d", roll_thick], ["wide", roll_wide], ["count", roll_count]] : [["shapes", shapes], ["fingers", finger_room ? 1 : 0]]);
least = bn_least(kind, bn_answers(kind, answers, words, stacking_lip), 200); bin_w = squares_wide > 0 ? squares_wide : max(1, least[0]); bin_d = squares_deep > 0 ? squares_deep : max(1, least[1]);
L = bn_bin_plan(kind, answers, bin_w, bin_d, height_units);
echo(str("Bin: ", bin_w, " x ", bin_d, " squares, ", L[0] + bn_floor, " mm high, with the things in it ", L[5] + bn_floor, " mm. ", len(L[6]) == 0 ? "Everything fits." : str("DOES NOT FIT [what, needed, there]: ", L[6])));
if (part == "all") { color("#e9e5da") bn_bin(kind, answers, bin_w, bin_d, height_units, stacking_lip, words, "body", front_text); color("#2a5a8a") bn_bin(kind, answers, bin_w, bin_d, height_units, stacking_lip, words, "words", front_text); }
else bn_bin(kind, answers, bin_w, bin_d, height_units, stacking_lip, words, part, front_text);
if (show_things) color("#9aa3ad") translate([0, 0, bn_floor]) bn_things(L);
