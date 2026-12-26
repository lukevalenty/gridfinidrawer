// Small symbols for the labels of bins, for everyone who does not read yet. Drawn for this project in a square of 10 x 10 around the origin; no line thinner than 1.1.
// SPDX-License-Identifier: GPL-3.0-or-later OR CC-BY-SA-4.0
bn_symbols = concat(["spoon", "fork", "knife", "scissors", "wrench", "screwdriver", "hexkey", "drill", "socket", "battery", "jar", "pen", "card", "tape", "screw", "nut", "cable", "brush", "star", "heart"]);      // only ever add at the end
module bn_symbol(name, h) scale(h / 10) bn_symbol_10(name, $fn = 40);
module bn_symbol_10(name) {
    module bar(x0, y0, x1, y1, t) hull() { translate([x0, y0]) circle(d = t); translate([x1, y1]) circle(d = t); }
    if (name == "spoon") { translate([0, 2.4]) scale([0.72, 1]) circle(d = 5.2); bar(0, 0, 0, -4.3, 1.4); }
    else if (name == "fork") { for (x = [-1.8, 0, 1.8]) bar(x, 1.6, x, 4.4, 1.1); hull() { bar(-1.8, 1.4, 1.8, 1.4, 1.1); bar(-0.4, -0.6, 0.4, -0.6, 1.1); } bar(0, 0, 0, -4.3, 1.4); }
    else if (name == "knife") { polygon([[-1.1, -0.4], [-1.1, 5], [0.2, 4.4], [1.1, 2.6], [1.1, -0.4]]); bar(0, -1.6, 0, -4.2, 1.8); translate([-0.7, -1.8]) square([1.4, 1.6]); }
    else if (name == "scissors") for (s = [-1, 1]) scale([s, 1]) { bar(-1.7, -1.4, 1.8, 4.3, 1.3); translate([-2.1, -3]) difference() { circle(d = 4); circle(d = 1.8); } }
    else if (name == "wrench") rotate(-45) { difference() { union() { translate([0, 3.4]) circle(d = 5); bar(0, 3, 0, -4.4, 2); } translate([-0.95, 3.2]) square([1.9, 4]); } }
    else if (name == "screwdriver") { hull() { bar(-0.9, 1.4, 0.9, 1.4, 1); bar(-0.9, 4.4, 0.9, 4.4, 1); } bar(0, 1.4, 0, -4, 1.2); polygon([[-1, -3.2], [1, -3.2], [0.8, -4.9], [-0.8, -4.9]]); }
    else if (name == "hexkey") { bar(-2.4, 4.2, -2.4, -4, 1.7); bar(-2.4, -4, 2.6, -4, 1.7); }
    else if (name == "drill") { for (y = [-2.6, -0.6, 1.4]) polygon([[-1.4, y], [1.4, y + 1.2], [1.4, y + 2.7], [-1.4, y + 1.5]]); polygon([[-1.4, -3], [1.4, -1.8], [0, -4.8]]); translate([-0.9, 3]) square([1.8, 2]); }
    else if (name == "socket") difference() { circle(d = 9); circle(d = 5.4, $fn = 6); }
    else if (name == "battery") { difference() { translate([-2.6, -4.8]) square([5.2, 8.4]); translate([-1.4, 0.6]) square([2.8, 1.8]); } translate([-1.1, 3.4]) square([2.2, 1.4]); }
    else if (name == "jar") { hull() for (x = [-2.4, 2.4], y = [-3.8, 0.6]) translate([x, y]) circle(d = 2); translate([-2.6, 2.4]) square([5.2, 2.2]); }
    else if (name == "pen") rotate(-45) { translate([-1.1, -2.6]) square([2.2, 7.4]); polygon([[-1.1, -3], [1.1, -3], [0, -5.2]]); }
    else if (name == "card") difference() { hull() for (x = [-3.8, 3.8], y = [-2.2, 2.2]) translate([x, y]) circle(d = 1.6); translate([-4.6, 0.4]) square([9.2, 1.3]); }
    else if (name == "tape") { difference() { circle(d = 9); circle(d = 4); } translate([0, -4.5]) square([4.8, 1.4]); }
    else if (name == "screw") { hull() { translate([-2.6, 3.6]) square([5.2, 1]); translate([-0.9, 1.8]) square([1.8, 1]); } translate([-0.6, -3.6]) square([1.2, 6]); polygon([[-0.6, -3.5], [0.6, -3.5], [0, -5]]); for (y = [-2.6, -0.7, 1.2]) translate([0, y]) rotate(12) square([3.4, 1.1], center = true); }
    else if (name == "nut") difference() { circle(d = 10, $fn = 6); circle(d = 5); }
    else if (name == "cable") { difference() { circle(d = 7.6); circle(d = 5); } bar(3.2, 0, 3.2, 3.6, 1.3); translate([2, 3]) square([2.4, 2]); }
    else if (name == "brush") { bar(0, -4.2, 0, 0, 1.4); translate([-1.4, -0.4]) square([2.8, 1.5]); polygon([[-1.4, 1.4], [1.4, 1.4], [1.6, 3.2], [0, 5], [-1.6, 3.2]]); }
    else if (name == "star") polygon([for (i = [0 : 9]) (i % 2 == 0 ? 5 : 2.2) * [cos(90 + 36 * i), sin(90 + 36 * i)]]);
    else if (name == "heart") translate([0, -0.4]) { for (s = [-1, 1]) translate([s * 1.95, 1.7]) circle(d = 4.9); polygon([[-4.2, 0.8], [4.2, 0.8], [0, -4.4]]); polygon([[-3, 0], [0, 2.4], [3, 0]]); } }
