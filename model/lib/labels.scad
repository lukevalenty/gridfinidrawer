// Slide-in drawer labels. Included textually by gridfinidrawer.scad, so every global from the main file is visible here.
//
// FACE FRAME: see lib/handles.scad. Origin at the centre of the face's front surface, +Y up, +Z toward the user,
// face occupies -face_t <= z <= 0. The label owns the band y in [label_band_y0, face_h/2].
//
// How it works
//   - A dovetail channel is cut into the top of the face, open at the top edge. The label is a plate with 45° bevelled
//     side edges that drops into it from above, so it can't come out toward the user.
//   - Why from the top: with the drawer closed the face above (or the top panel) sits 2.5 mm (1.25 mm) over the label,
//     so it is trapped no matter what; pull the drawer open a little and the label lifts straight out. The face prints
//     flat, outside face up, so the channel is a shallow pocket open to the top: its floor is a top surface, its
//     dovetail sides lean in at 45° (the most a wall may overhang), and nothing is bridged.
//   - Detent: two short 45° ridges on the channel floor near the bottom click into a groove across the label's back
//     in the last 3 mm of travel. The plate flexes over it, so it holds the label when the drawer is open (even upside
//     down) but lets go to a thumb push. A notch under the label gives the thumbnail something to push on.
//   - Lip: the back of the label's bottom edge slides under the face, so the bottom can't lift off the detent.
//   - The label prints flat, face up, no supports (the back groove is a short bridge). Raised text is label_text_depth
//     tall for a filament swap; "labels_plate" and "labels_text" export the two colours as separate bodies.
//
// PARAMS-BEGIN
/* [Labels] */
// Cut a label holder into each drawer face
label_holder = true;
// One per drawer, bottom drawer first. Missing entries print blank.
label_texts = ["Screws", "Nuts", "Washers"];
// raised: text stands proud (two colours via filament swap). engraved: text cut into the plate. blank: plain plate for a marker or label-maker tape.
label_style = "raised"; // [raised, engraved, blank]
label_font = "Liberation Sans:style=Bold";
// Text size (cap height, mm). 0 = fit each label's text to the plate.
label_font_size = 0; // [0:0.5:20]
// Label size (mm): the same on every drawer, whatever its height or width, so labels swap between drawers. Default
// 72 x 12: fits every drawer 2 or more grid units wide and every height (12 mm label-maker tape fits a blank label).
// 1-wide drawers are too narrow: they get the widest label that fits.
label_width = 72; // [30:1:120]
label_height = 12; // [8:0.5:20]
// Where the label sits on the face. auto: centred over the handle, unless the face is too short for the handle under
// it; then off to the left, and the (still centred) handle runs up beside it. Needs a wide enough face.
label_position = "auto"; // [auto, center, left, right]
label_thickness = 1.6; // [1.2:0.2:2.4]
// Height of raised text, or depth of engraved text
label_text_depth = 0.6; // [0.2:0.2:1.2]
// Height of the detent ridge in the holder. 0 = friction only.
label_detent = 0.5; // [0:0.1:0.8]
// PARAMS-END

// ---------------------------------------------------------------- derived
lbl_notch_h = 4;                                        // thumb notch below the label
lbl_top_gap = 0.2;                                      // label top sits this far below the face's top edge
function lbl_h() = ol_() ? 7.6 : label_height;
function lbl_fh() = ol_() ? ol_ph : face_h();
//   // the main file sizes every face's label band to fit it
// keep ~4 mm of wall between the channel and the side-clip sockets (inner edge at x = ±gw/2)
lbl_w_max = gw - 2 * fit - 8;
function lbl_w() = !is_undef($lbl_w) ? $lbl_w : ol_() ? ol_lblw() : th_() ? th_lblw() : min(lbl_w_max, label_width, lbl_flip() ? 2 * (fp_wi - fp_grip) : 1e9);      // (between a fold-out pull's arms: up to its hinge bores; $lbl_w: on a bin, lib/bins.scad)
function lbl_flip() = hs() == "flip_pull" && fp_ok();
// -1 left, 0 centre, 1 right (per drawer: short drawers may put it to the side)
function lbl_side() = !label_holder || ol_() ? 0 : th_() ? -1 : lbl_flip() ? 0 : hs() != "none" && lbl_w_max / 2 - lbl_w() - 6 < 18 ? 0 : label_position == "left" ? -1 : label_position == "right" ? 1 : label_position == "center" ? 0 :
    hd_zone_centre() >= 0 || hs() == "none" ? 0 : -1;   // (always centre when the side would leave the handle under 36 mm)
function lbl_cx() = lbl_side() * (lbl_w_max - lbl_w()) / 2;
function lbl_inner_x() = abs(lbl_cx()) - lbl_w() / 2;          // the label's end nearest the centre
if (label_holder && lbl_w() < label_width) echo(str("labels: this cabinet is too narrow for ", label_width, " mm labels; its labels are ", lbl_w(), " mm"));
lbl_t = label_thickness;
lbl_d = lbl_t + fit;                                    // channel depth: label front ends up flush
function lbl_y0() = lbl_fh() / 2 - lbl_top_gap - lbl_h(); // bottom of the seated label (= channel floor)
lbl_detent_y = 3;                                       // detent centre above the label's bottom edge
function lbl_ridge_len() = min(8, lbl_w() / 4);
function lbl_ridge_x() = lbl_w() / 2 - 12;                           // two ridges, near the ends: there the holder keeps the label down, so they
                                                        // grip well and don't bend its middle outward
lbl_play = 0.1;                                         // the label is this much narrower at each side, on top of fit: a tight one bows out
lbl_foot = 0.3;                                         // its back edges are blunted by this: the first layer spreads
// Lip: the back of the bottom edge reaches under the face, below a 45° ceiling (no bridge). It ends blunt, lbl_lip_v high.
lbl_lip_v = 0.4;
lbl_lip = lbl_t - lbl_lip_v;                            // its reach
lbl_lip_g = 0.25;                                       // gap over it
lbl_lip_n = 9;                                          // no lip this far each side of the middle: the thumb notch
lbl_margin = 2;                                         // text margin inside the label's front face

assert(!label_holder || face_t - lbl_d >= 2, "labels: face too thin for the label holder (need 2 mm behind the channel)");
assert(!label_holder || ol_() || lbl_h() >= 8, "labels: label band too small");

function lbl_text(i) = i < len(label_texts) ? label_texts[i] : "";

// ---------------------------------------------------------------- helpers
// Dovetail prism along Y from y0 to y1: back width w at z = z0, sides lean in at 45° up to z0 + d.
module lbl_dovetail(w, d, y0, y1, z0) hull() {
    translate([-w / 2, y0, z0]) cube([w, y1 - y0, eps]);
    translate([-w / 2 + d, y0, z0 + d - eps]) cube([w - 2 * d, y1 - y0, eps]);
}

// 45° ridge along X, base on z = 0, centred on y = yc, h tall with a 0.3 mm flat on top.
module lbl_ridge(len, h, yc) hull() {
    translate([-len / 2, yc - h - 0.15, 0]) cube([len, 2 * h + 0.3, eps]);
    translate([-len / 2, yc - 0.15, h - eps]) cube([len, 0.3, eps]);
}

// Everything behind the lip's slope: 45° through (y = 0, z = lbl_t) of the label frame, moved out by g.
module lbl_lip_clip(g = 0) translate([-lbl_w(), 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * lbl_w())
    polygon([[-lbl_lip, -1], [-lbl_lip, lbl_lip_v + g], [10 - lbl_lip, 10 + lbl_lip_v + g], [200, 10 + lbl_lip_v + g], [200, -1]]);
// Groove for the detent: as wide as the ridge plus 0.15 each side, but deeper and steeper, so that a sagging roof can't
// rest on the ridge and push the label's middle out.
function lbl_groove_d() = min(lbl_t - 0.8, ceil((label_detent + 0.25) / 0.2 - 0.01) * 0.2);
// the ridge in the holder: always 0.1 lower than that. A thin label has a shallow groove, and a ridge as high as usual would push its middle out
function lbl_ridge_h() = min(label_detent, lbl_groove_d() - 0.1 + 1e-6);
module lbl_groove(len) let (a = label_detent + 0.3) hull() {
    translate([-len / 2, lbl_detent_y - a, 0]) cube([len, 2 * a, eps]);
    translate([-len / 2, lbl_detent_y - 0.4, lbl_groove_d() - eps]) cube([len, 0.8, eps]);
}

// Text size: cap height ~ 0.55 × label height, shrunk to fit the width of the label's front face. One that is set by hand is shrunk too where the words would hang over the label's edges.
function lbl_font_size(txt) =
    let (box_w = lbl_w() - 2 * lbl_t - 2 * lbl_margin,
         m = textmetrics(txt, size = 10, font = label_font), wide = 10 * box_w / max(m.size.x, eps))
    label_font_size > 0 ? min(label_font_size, wide, 10 * (lbl_h() - 1) / max(m.size.y, eps)) : min((ol_() ? 0.62 : 0.55) * lbl_h(), wide);

module lbl_text_2d(txt) text(txt, size = lbl_font_size(txt), font = label_font, halign = "center", valign = "center");

// The face's front edge treatment, carried onto the label: the face's 45° top chamfer is a plane through the
// face's top edge, face_chamfer behind the front; the seated label keeps to the same plane, so its top front edge
// continues the chamfer instead of standing proud of it. Label frame (below). Keeps y + z <= lbl_chamfer_yz.
function lbl_chamfer_yz() = lbl_h() + lbl_top_gap - (ol_() ? 1 : face_chamfer) + lbl_d;
module lbl_face_clip() let (k = lbl_chamfer_yz())
    translate([-lbl_w(), 0, 0]) rotate([90, 0, 90]) linear_extrude(2 * lbl_w())
        polygon([[-20, -20], [k + 20, -20], [k - 40, 40], [-20, 40]]);

// ---------------------------------------------------------------- label insert
// Label frame: back on z = 0 (print bed), front at z = lbl_t, bottom edge on y = 0, centred on x = 0.
module label_plate(txt = "") {
    difference() {
        intersection() {
            lbl_dovetail(lbl_w() - 2 * lbl_play, lbl_t, -lbl_lip, lbl_h(), 0);
            translate([-lbl_w() / 2 + lbl_play + lbl_foot, -lbl_lip, -1]) linear_extrude(lbl_t + 2) rounded_square([lbl_w() - 2 * lbl_play - 2 * lbl_foot, lbl_h() + lbl_lip], 1);
            lbl_lip_clip();
            lbl_face_clip();
        }
        // V-groove across the back for the detent ridge
        if (label_detent > 0) translate([0, 0, -eps]) lbl_groove(lbl_w() + 2);
        // the lip makes room for the thumb
        translate([-lbl_lip_n, -lbl_lip - 1, -1]) cube([2 * lbl_lip_n, lbl_lip + 1, lbl_t + 2]);
        if (label_style == "engraved" && txt != "")
            translate([0, lbl_h() / 2, lbl_t - label_text_depth]) linear_extrude(label_text_depth + 1) lbl_text_2d(txt);
    }
}
module label_text_body(txt = "") {
    if (label_style == "raised" && txt != "") intersection() {
        translate([0, lbl_h() / 2, lbl_t - eps]) linear_extrude(label_text_depth + eps) lbl_text_2d(txt);
        lbl_face_clip();
    }
}
module label_insert(txt = "") { label_plate(txt); label_text_body(txt); }

// ---------------------------------------------------------------- face interface
// Geometry cut from the face to make the label holder.
module label_slot_cut() if (label_holder && !lbl_none()) translate([lbl_cx(), 0, 0]) {
    top = lbl_fh() / 2;
    w = lbl_w() + 2 * fit;                    // channel width at the floor
    // the channel, running out through the top edge (taper continues 1 mm above the surface so it cuts cleanly)
    lbl_dovetail(w, lbl_d + 1, lbl_y0(), top + 1, -lbl_d);
    // ... and under the face along the bottom, for the label's lip
    translate([0, lbl_y0(), -lbl_d]) intersection() { lbl_dovetail(w, lbl_d + 1, -lbl_lip, 1, 0); lbl_lip_clip(lbl_lip_g); }
    // lead-in: the mouth widens by 1 mm each side at 45°
    hull() {
        lbl_dovetail(w, lbl_d + 1, top - 1.5, top - 1.5 + eps, -lbl_d);
        lbl_dovetail(w + 2.6, lbl_d + 1, top + 1, top + 1 + eps, -lbl_d);
    }
    // thumb notch under the label, as deep as the channel
    translate([0, 0, -lbl_d]) linear_extrude(lbl_d + 1) hull() {
        for (s = [-1, 1]) translate([s * 6, lbl_y0() - lbl_notch_h + 2]) circle(r = 2);
        translate([-8, lbl_y0() - 1]) square([16, 1 + eps]);
    }
}
// Positive geometry added to the face: the detent ridge on the channel floor.
module label_slot_add() if (label_holder && !lbl_none() && label_detent > 0)
    for (s = [-1, 1]) translate([lbl_cx() + s * lbl_ridge_x(), 0, -lbl_d - eps]) lbl_ridge(lbl_ridge_len(), lbl_ridge_h() + eps, lbl_y0() + lbl_detent_y);

// The label in its seated position, for the assembly view ($drawer_index picks the text).
module label_insert_in_place() if (label_holder && !lbl_none()) {
    txt = lbl_text(is_undef($drawer_index) ? 0 : $drawer_index);
    translate([lbl_cx(), lbl_y0(), -lbl_d]) {
        color(pc("labels")) label_plate(txt);
        translate([0, vl ? view_apart : 0, 0]) color(pt("labels")) label_text_body(txt);      // (this frame's y is the cabinet's z: view_apart)
    }
}

// ---------------------------------------------------------------- printable parts
// All labels laid out flat for printing, bottom drawer's first (front row).
// print-plate row of drawer i's label (labels differ in height when drawers do)
lbl_rows = 10;                       // so many in a column, then the next one beside it
lbl_col_x = max([for (i = [0 : num_drawers - 1]) let ($u = drawer_units(i)) lbl_w()]) + 5;
function lbl_row_y(i) = i % lbl_rows == 0 ? 0 : lbl_row_y(i - 1) + (let ($u = drawer_units(i - 1)) lbl_h()) + lbl_lip + 4;
function lbl_which() = only_drawer < 0 ? [for (i = [0 : num_drawers - 1]) i] : [only_drawer];
module lbl_there() if (!lbl_none()) children();       // (this drawer has a place for a label)
module labels_part(name) {
    if (!label_holder && (name == "labels" || name == "labels_plate" || name == "labels_text"))
        echo("labels: label_holder is off, so there are no labels to print");
    else if (name == "labels") for (i = lbl_which()) in_drawer(i) lbl_there() translate([floor(i / lbl_rows) * lbl_col_x, lbl_row_y(i) + lbl_lip, 0]) label_insert(lbl_text(i));
    else if (name == "labels_plate") for (i = lbl_which()) in_drawer(i) lbl_there() translate([floor(i / lbl_rows) * lbl_col_x, lbl_row_y(i) + lbl_lip, 0]) label_plate(lbl_text(i));
    else if (name == "labels_text") for (i = lbl_which()) in_drawer(i) lbl_there() translate([floor(i / lbl_rows) * lbl_col_x, lbl_row_y(i) + lbl_lip, 0]) label_text_body(lbl_text(i));
}
