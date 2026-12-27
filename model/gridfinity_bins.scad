// Gridfinity bins for common household things, made to measure. Part of GridfiniDrawer: the same bins can also be part of a drawer (drawer_things in gridfinidrawer.scad).
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
// Gridfinity is by Zack Freedman (MIT). No holes for screws or magnets. Prints as it stands, without supports: 0.4 mm nozzle, 0.2 mm layers. NOT TEST-PRINTED YET.
//
// Pick a kind, answer the questions in its section, leave the size at 0 to get the smallest bin that fits. What does not fit is reported in the console.

/* [Bin] */
kind = "plain"; // [plain:Plain bin, parts:Bowls for small parts, lanes:Lanes for cutlery and long things, tools:Screwdrivers and pliers, wrenches:Wrenches, knives:Kitchen knives, hexkeys:Hex keys, sizes:Sockets, rounds:Batteries or jars or bits, upright:Cards and flat things, rolls:Tape rolls, trace:Pockets in simple shapes, scissors:Scissors, pens:Pens and markers and brushes, drills:Drill bits]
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
lanes = [["fork|Forks", 6, 212, 28, 18, 5], ["knife|Knives", 6, 235, 22, 8, 8], ["spoon|Spoons", 6, 212, 45, 22, 5]];
// So many of each. 0: as in the list
people = 0; // [0:1:24]
// How thick a knife is at its handle, mm: steel 5 to 9, plastic 12 to 13. 0: as in the list
knife_handle_thick = 0; // [0:0.5:25]
// Fewer on each other, for a drawer of so many units. 0: as few squares as it can
drawer_units = 7; // [0:1:12]

/* [Scissors] */
// [name, how many, length, width of the rings, height, 0]
scissors = [["Big", 1, 222, 95, 17, 0], ["Small", 1, 155, 58, 11, 0]];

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
// The 5 mm key is how long?
key_length = 0; // [0:Up to 85 mm, 1:Up to 120 mm, 2:Up to 165 mm]
// How high may the short arms stand up?
key_pick = 0; // [0:Low, 1:High, 2:Lowest]
// Colored sleeves make each key thicker by
key_sleeve = 0; // [0:0.5:4]
// Short arms closer together, for a smaller bin
key_close = false;

/* [Drill bits] */
// Their sizes in mm. Or ["1/4", thick, long] for one of your own
drill_sizes = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
drill_for = 0; // [0:Metal, 1:Wood, 2:Masonry, 3:Hexagon shank, 4:Hammer drill, 5:Flat wood bits]
// Length of the longest one. 0: the usual length
drill_longest = 0; // [0:1:300]

/* [Pens, markers, brushes] */
pen_count = 7; // [1:1:40]
// The thickest
pen_thick = 11.5; // [5:0.5:40]
// The longest
pen_long = 150; // [60:1:320]
// The widest hair of a brush. 0: no wider than the handle
pen_hair = 0; // [0:1:60]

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
    kind == "plain" ? [["nx", across], ["ny", deep], ["curve", front_curve]] : kind == "parts" ? [["nx", across], ["ny", deep]] : kind == "lanes" ? [["items", lanes], ["people", people], ["handle", knife_handle_thick], ["drawer", drawer_units]] : kind == "scissors" ? [["items", scissors]]
    : kind == "tools" ? [["count", tool_count], ["handle", tool_handle], ["length", tool_longest], ["shortest", tool_shortest], ["way", tool_way], ["high", tool_width]] : kind == "wrenches" ? [["sizes", wrench_sizes], ["way", wrench_way], ["longest", wrench_longest]]
    : kind == "knives" ? [["count", knife_count], ["length", knife_longest], ["shortest", knife_shortest], ["handle", knife_handle], ["blade", knife_blade], ["lean", knife_lean]] : kind == "hexkeys" ? [["sizes", key_sizes], ["arm", key_length], ["up", key_pick], ["sleeve", key_sleeve], ["close", key_close ? 1 : 0]]
    : kind == "drills" ? [["sizes", drill_sizes], ["what", drill_for], ["longest", drill_longest]] : kind == "pens" ? [["count", pen_count], ["d", pen_thick], ["length", pen_long], ["head", pen_hair]] : kind == "sizes" ? [["drive", socket_drive], ["sizes", socket_sizes], ["items", hole_list], ["post", len(hole_list) > 0 ? 0 : 2]]
    : kind == "rounds" ? [["d", round_thick], ["high", round_high], ["count", round_count], ["sides", round_shape], ["way", round_way]] : kind == "upright" ? [["wide", card_wide], ["high", card_high], ["thick", card_thick], ["count", card_count]]
    : kind == "rolls" ? [["d", roll_thick], ["wide", roll_wide], ["count", roll_count]] : [["shapes", shapes], ["fingers", finger_room ? 1 : 0]]);
least = bn_least(kind, bn_answers(kind, answers, words, stacking_lip), 200); bin_w = squares_wide > 0 ? squares_wide : max(1, least[0]); bin_d = squares_deep > 0 ? squares_deep : max(1, least[1]);
L = bn_bin_plan(kind, answers, bin_w, bin_d, height_units);
echo(str("Bin: ", bin_w, " x ", bin_d, " squares, ", L[0] + bn_floor, " mm high, with the things in it ", L[5] + bn_floor, " mm. ", len(L[6]) == 0 ? "Everything fits." : str("DOES NOT FIT [what, needed, there]: ", L[6])));
if (part == "all") { color("#e9e5da") bn_bin(kind, answers, bin_w, bin_d, height_units, stacking_lip, words, "body", front_text); color("#2a5a8a") bn_bin(kind, answers, bin_w, bin_d, height_units, stacking_lip, words, "words", front_text); }
else bn_bin(kind, answers, bin_w, bin_d, height_units, stacking_lip, words, part, front_text);
if (show_things) color("#9aa3ad") translate([0, 0, bn_floor]) bn_things(L);
