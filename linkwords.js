// What the short links of epoch 1 know before the first one (linkrefs.js): 2100 typical cabinets and drawers with their labels, and how much to trust each guess.
// FROZEN from the release of epoch 1 on: one letter more or less here, and the links that are out open as something else. tests/short_links.js has its checksum. A later epoch gets a file of its own.
// labels: # begins a subject; then name:label;label;... , one cabinet a line. All of it is made up. weights: whole numbers, 1024 is 1; made by tests/learn_links.js.
// bins: for each kind of bin and each of its ready sets (|) the words on a drawer that most likely has it.
(function (root) {
'use strict';
const data = { weights: {"w":[123,224,244,292,272,232,108,-60,123,123,123,123,123,123,123,123,123,113,106,89,63,77,96,57,123,123,123,123,123,123,123,123,123,102,83,80,56,60,101,63,123,123,123,123,123,123,123,123,123,167,191,148,142,124,127,226,123,123,123,123,123,123,123,123,123,376,245,182,99,25,10,-142,123,123,123,123,123,123,123,123,123,243,180,137,63,-14,-115,-166,123,123,123,123,123,123,123,123,123,228,246,222,266,241,138,20,123,123,123,123,123,123,123,123,123,167,261,198,172,167,184,48,123,123,123,123,123,123,123,123,123,213,117,223,249,248,252,201,123,123,123,123,123,123,123,123,123,81,75,97,110,71,33,20,123,123,123,123,123,123,123,123,123,91,88,116,65,-31,-2,-31,123,123,123,123,123,123,123,123,123,70,109,94,118,80,23,-55,123,123,123,123,123,123,123,123,123,14,-4,-74,-32,101,73,92,123,123,123,123,123,123,123,123,123,113,67,95,77,26,98,171,123,123,123,123,123,123,123,123,123,56,56,60,41,29,51,112,123,123,123,123,123,123,123,123,123,89,127,84,105,113,29,38,123,123,123,123,123,123,123,123,123,94,58,50,-1,2,-7,132,123,123,123,123,123,123,123,123,123,144,124,100,96,71,105,125,123,123,123,123,123,123,123,123,205,177,68,253,102,280,206,300,295,219,227,-28,322,205,205,205,205,139,74,212,115,162,180,203,220,254,239,150,345,205,205,205,205,534,41,730,84,670,280,629,192,527,139,621,205,205,205,205,205,306,59,389,142,392,208,384,188,309,192,462,202,205,205,205,205,556,334,250,201,183,120,205,205,205,205,205,205,205,205,205,-91,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,304,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,-11,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,359,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,-30,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205,128,205,205,205,205,205,205,205,205,205,205,205,205,205,205,205],"a":[0,0,0,0,0,0,0,0,3,14,-3,-1,-1,-1,-1,0,-1,0,20,10,19,0,0,0,0,0,4,4,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,54,0,0,0,0,0,0,0,85,-31,-22,-18,-8,-18,-19,4,-25,34,12,8,69,8,0,28,28,28,16,19,22,-4,0,0,0,-20,-7,2,-2,11,-11,-8,-8,-4,4,-15,-9,-26,-5,-12,-3,-7,6,-5,-8,-17,-19,-16,-20,5,152,-43,0,0,0,0,-1,0,27,51,25,-65,-50,-69,-69,-33,-32,61,-78,-25,159,76,0,13,12,13,-1,16,51,68,57,0,0,-67,-16,3,7,-51,56,-66,-106,-162,6,-17,-8,-2,77,-17,-34,94,24,-17,79,-22,-31,12,0,16,172,26,49,0,0,0,3,2,37,44,35,104,65,14,12,-3,8,-62,-34,1,83,65,0,-61,-4,-3,5,29,36,13,-52,-87,0,43,-64,109,18,-114,-57,-68,-41,-125,13,3,-13,-13,25,-66,-45,51,61,119,43,1,-30,54,19,-29,-19,1,75,85,0,0,0,-1,106,47,27,49,60,3,-6,-7,10,-85,54,53,-7,-5,0,-11,-7,-7,19,-1,1,-15,-56,-55,-4,7,-86,48,29,-34,-61,-69,-20,-79,20,-35,-9,-56,-52,-48,-61,74,150,173,-136,153,-28,132,-76,-229,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,17,0,0,0,0,0,0,0,-3,3,-2,-2,-2,-2,1,0,-2,-12,-6,0,4,0,0,-2,-2,-2,-5,-4,-2,-22,0,0,0,-11,-12,-5,-12,-4,9,0,0,0,-3,1,-2,-2,0,-1,0,0,0,-12,-23,-11,-12,-22,-10,0,58,-28,0,0,0,0,0,0,-5,-12,-9,-4,-3,-4,-7,-9,-1,15,16,0,48,0,0,-7,-7,-8,-16,-15,5,13,48,0,0,-1,-24,-14,-2,-7,-19,-43,-47,-49,-55,-44,2,-74,-34,-33,0,34,0,-22,31,-12,-2,-9,2,1,50,1,20,0,0,0,0,-2,101,8,44,19,5,5,5,0,5,-59,-4,0,15,0,0,-7,-3,-4,-5,0,15,39,-15,-78,0,25,-39,27,100,-86,-59,-76,3,-12,-29,3,-3,13,-38,5,0,42,0,-53,-46,-49,73,-47,-26,-3,-5,-19,27,26,0,0,0,0,90,-16,1,-2,5,0,0,0,0,-22,17,0,-14,0,0,19,-17,-17,20,-16,-10,-44,-112,-115,-80,68,-16,-84,-2,145,-35,-23,-61,-34,-21,-57,-109,-27,-94,10,0,326,-3,23,37,20,10,-30,-41,1,-303,58,5,103,-78,-4,162,32,18,-120,-26,-12,50,30,18,60,-42,202,146,13,104,6,0,-97,-15,-69,-35,3,82,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"b":[18,18,18,18,-107,24,-98,-105,14,-10,-10,-10,-10,-101,-10,-62,0,-25,-142,-48,30,49,44,22,52,85,38,-103,126,105,28,28,28,-57,-29,-85,-4,-22,0,-30,-30,-30,-51,-1,22,-97,0,-36,3,-28,8,13,-57,52,55,-12,-15,-22,99,-37,28,31,-51,-11,8,178,69,-10,-16,-24,-24,-16,-30,32,-32,-21,-46,13,69,-31,107,-45,42,-16,27,5,-16,70,-1,6,58,181,-29,-107,10,19,6,20,32,-60,-49,-34,-126,-28,6,21,-1,-17,-34,33,-57,74,-144,192,-54,-109,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-20,-20,-20,-12,-42,79,1,-87,9,-21,-21,-21,-14,-15,-43,-26,24,1,-32,85,96,26,-15,2,10,4,11,0,32,15,-8,-7,-19,-33,52,73,73,5,-58,-22,-22,-10,-3,-2,-3,-7,-83,-53,2,5,57,4,-27,2,7,-17,-10,40,-3,-3,23,82,-32,51,-84,-46,75,13,-13,-91,-2,-31,-10,-22,17,-36,-9,109,7,13,12,14,-27,23,-29,-21,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-29,7,7,-49,7,116,26,22,-38,7,-41,-41,52,-13,-13,49,16,85,-38,118,93,-25,19,-11,-9,-48,0,-8,-4,-15,-30,34,25,-7,-2,-1,28,65,15,18,-2,25,13,32,53,19,-15,21,12,0,-5,13,-2,8,35,27,-11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,61,-22,-44,-91,-30,-20,151,-40,-2,-51,-72,5,-4,138,-25,92,-30,-36,82,49,155,190,7,51,-51,-42,-42,163,-58,-124,-124,-124,-124,13,-35,-266,-312,723,-14,-14,-14,-14,-25,-31,-117,-85,-125,35,0,89,-2,-3,-25,14,-300,-146,17,175,-19,0,0,0,-1,-56,101,171,-221,-23,-44,-44,-44,-73,-34,1,-41,-14,-35,0,-23,-1,2,-37,35,110,-38,6,-6,61,-16,-6,-5,-54,30,34,123,-55,-27,-3,-9,-9,-7,-11,4,-7,-79,-36,0,6,0,-4,15,24,74,15,-28,-35,171,21,35,72,108,4,-28,93,-61,-42,-12,-58,-27,-59,-52,-7,-22,-44,-37,0,-47,0,-50,59,-116,150,65,-128,-89,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-26,-22,-22,-22,-24,10,49,-18,-64,5,-2,-2,-2,10,-20,-4,-12,36,8,0,149,0,1,-35,-23,-27,-26,-22,-5,-14,-2,8,8,-1,-20,-5,9,-15,-23,-18,-6,-6,2,5,0,-2,-26,-12,0,2,0,-1,5,-8,6,5,-4,-5,14,10,7,47,24,-7,-2,20,2,34,-16,5,7,-24,-27,2,-10,-22,-20,0,4,-1,-2,25,4,37,30,7,-5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,-13,-8,-8,-9,9,3,7,-37,3,6,7,7,0,2,-7,4,38,30,0,51,0,5,-11,-5,-6,-14,-16,-3,4,-5,3,11,12,-7,9,6,-1,5,12,25,2,20,10,14,38,7,16,0,16,0,-8,9,0,9,11,4,-2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,38,28,-37,-31,12,-18,27,-19,-40,-39,-17,2,-4,47,62,-5,49,-17,53,0,207,0,-2,-3,-7,-14,-15,52,-18,-268,90,30,131,-50,0,179,66,53,-120,-24,-74,-29,0,-5,76,-109,178,88,10,67,4,0,-65,16,-22,-24,13,75,-25,-26,-20,-11,-12,-9,-9,-11,-24,-11,-16,16,30,2,-5,-20,19,4,26,-5,11,1,0,-17,-22,-21,-8,-12,4,-2,1,2,-10,-12,1,1,-11,-2,5,6,16,16,9,12,0,12,5,12,-2,9,0,0,-5,-6,-12,0,-1,1,-9,-8,-8,-7,-4,5,-10,-13,-9,5,7,30,33,20,17,4,35,14,20,10,18,1,0,-11,-3,-14,-3,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}, labels: String.raw`
#metric screws and bolts
Metric screws:M2;M2.5;M3;M4;M5;M6;M8
SCREWS:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;M3x30
Hardware A:M3 x 5;M3 x 10;M3 x 40;M4 x 8;M4 x 12;M4 x 16;M4 x 20
Bench left:M5x10 BHCS;M5x16 SHCS;M5x25 FHCS;M5x35;M5 set screws
Bolts metric:M6x20;M6x30;M6x45;M6x60;M8x25;M8x40;M8x80;M10x50
:M3 Socket Head;M3 Button Head;M3 Countersunk;M3 Grub Screws;M3 Low Profile
Cab 1:M1.2;M1.4 & M1.6;M2x4;M2x6;M2x8;M2 long;tiny laptop screws
Drawer unit 2:hex bolts M8;hex bolts M10;coach bolts M8;M12 stuff;M16+
stainless A2:M4 pan head;M5 pan head;M6 flange bolts;M8 hex SS;M10 threaded rod offcuts
Metric fasteners:Cap screws 12.9;Cap screws 8.8;Dome head;Flat head;Shoulder bolts;Thumb screws
:M2.5x6;M2.5x8;M2.5x12;M2.5x18;M2.5 standoffs
Schrauben:M3 DIN 912;M4 DIN 912;M5 DIN 7991;M6 ISO 7380;DIN 933 M8
T-slot hardware:M5 T-nuts;M6 T nuts;M5x8 for extrusion;2020 corner brackets;hammer nuts;end caps
Imbus:2-2.5 mm;M3 asst;M4 asst;M5 asst;M6 asst;long ones;odd lengths
Nylon hardware:nylon M2;nylon M3 screws;nylon M3 standoffs;nylon M4;plastic rivets
black oxide:M3 black;M4 black;M5 black;M6 black;M8 black bolts
Cab 3 metric:M4x6;M4x10;M4x25;M4x30;M4x35;M4x40;M4x50
:Torx M3;Torx M4;T10 machine;T20 machine;T25 machine;Security Torx
Machine screws (mm):M3 phillips;M4 phillips;M5 slotted;M6 slotted;cheese head;pozi M4
Grub screws:M3x3;M3x5;M4x4;M4x6;M5x5;M6x8;cup point;dog point
Bolts over 8:M8 x 20;M8 x 35;M8 x 100;M10 x 30;M10 x 70;M12 x 40;M14;carriage M10
Printer screws:M3x8 SHCS;M3x35;M3x45;M4x55;M5x40;self tapping M2;M3 leftovers
zinc:M5 zinc;M6 zinc;M8 zinc;furniture bolts;barrel nut bolts;JCBB;JCBC
Left column:m3 short;m3 medium;m3 long;m4 short;m4 long;m5 all;m6 all
VESA etc.:TV mount M8;Monitor M4x10;M4x14;Camera 1/4;rack screws M6;cage nuts
Fine pitch:M8x1;M10x1.25;M12x1.5;left hand thread;M10 fine nuts
:M3-M4;M5-M6;M8;M10 & up;misc metric
#inch screws, bolts, nuts and washers
Imperial:#4-40;#6-32;#8-32;#10-24;#10-32;1/4-20;5/16-18;3/8-16
INCH BOLTS:1/4-20 x 1/2;1/4-20 x 3/4;1/4-20 x 1;1/4-20 x 1-1/2;1/4-20 x 2;1/4-20 x 3
Hardware B:6-32 x 1/4;6-32 x 3/8;6-32 x 1/2;6-32 x 1";6-32 nuts;6-32 standoff
Cab 2:1/4 Hex Nuts;5/16 Hex Nuts;3/8 Hex Nuts;7/16 Nuts;1/2 Nuts;5/8 nuts
SAE:1/4" flat washers;5/16" flat washers;3/8" flat;1/2" flat;fender washers 1/4;3/16 washers
:8-32 x 3/8;8-32 x 5/8;8-32 x 3/4;8-32 x 1-1/4;8-32 wing nuts;8-32 acorn
Machine Screws:#2-56;#3-48;#4-40 x 1/4;#4-40 x 1/2;#5-40;#6-32 RH;#12-24
Carriage bolts:1/4 x 2;1/4 x 4;5/16 x 3;3/8 x 4;3/8 x 6;1/2 x 8;sq. neck washers
UNC:1/4 UNC;5/16 UNC;3/8 UNC;7/16 UNC;1/2-13;5/8-11;3/4-10
UNF:10-32 UNF;1/4-28;5/16-24;3/8-24;7/16-20;1/2-20
Bolts Grade 8:Gr 8 1/4;Gr 8 5/16;Gr 8 3/8;Gr 5 asst;Gr 2 junk
bin wall:toggle bolts;eye bolts 1/4;u-bolts;J hooks;hanger bolts;turnbuckles
Drawers 1-8:hex head 1/4;hex head 5/16;hex head 3/8;lag 1/4;lag 5/16;lag 3/8;all thread;couplers
10-32:10-32 x 3/8;10-32 x 1/2;10-32 x 3/4;10-32 x 1;10-32 rack screws;10-32 keps nuts
Garage inch:nylocks 1/4-20;nylocks 5/16;nylocks 3/8;jam nuts;tee nuts 1/4;coupling nut
Set screws:8-32 x 1/8;10-24 x 3/16;1/4-20 x 1/4;5/16 x 5/16;asst. set screws
Socket cap:#4 SHCS;#6 SHCS;#8 SHCS;#10 SHCS;1/4 SHCS;5/16 SHCS;Allen misc.
:1/4-20;1/4-20 nuts;1/4-20 washers;1/4-20 misc
stainless inch:18-8 SS 1/4;SS 10-24;SS lock washers;SS finish washers;316 marine
Inch hardware:Truss head;Oval head;Fillister;Pan head #8;Flat head #10;Round Head slotted
Washers inch:No. 6;No. 8;No. 10;1/4 split lock;5/16 star;3/8 USS;1/2 SAE
Whitworth & BA:2BA;4BA;6BA;1/4 BSW;3/8 BSW;BSF odds
Camera hardware:1/4-20 thumbscrews;3/8-16 studs;tripod adapters;cold shoe screws
Lawn mower bolts:shear pins;3/8 x 1-3/4;blade bolt 7/16;deck wheel bolts;E-clips 1/2
Elevator bolts:plow bolts;step bolts 1/4;ribbed neck;clevis bolts;stud anchors 3/8
Outlet screws:6-32 device;8-32 box;10-32 green ground;6-32 long 2";cover plate screws
#wood screws, nails and anchors
Wood screws:#6 x 3/4;#6 x 1;#6 x 1-1/4;#8 x 1-1/4";#8 x 2";#10 x 2-1/2";#12 x 3
Screws & nails:drywall 1-1/4;drywall 1-5/8;drywall 2-1/2;deck screws 3";finish nails;brads
Spax:3x16;3.5x25;4x30;4x40;4.5x50;5x60;5x80;6x100
NAILS:4d;6d;8d common;10d;16d sinkers;roofing nails;concrete nails;double headed
Wall plugs:Red plugs;Brown plugs;Yellow plugs;Blue plugs;Fischer 6;Fischer 8;Fischer 10;SX 5
Anchors:plastic anchors #8;E-Z Ancor;molly bolts;sleeve anchor;wedge anchor;Tapcon 3/16;Tapcon 1/4
Fixings:Raw plugs;Hammer fixings;Frame fixings;Spring toggles;GripIt;Masonry screws
:chipboard 3x12;chipboard 3x20;chipboard 4x16;chipboard 4x50;chipboard 5x70
Holzschrauben:3 x 30;3.5 x 35;4 x 45;4 x 60;5 x 40;5 x 100;6 x 120
Garage shelf 2:Pocket screws 1";Pocket hole 1-1/4 coarse;Pocket 1-1/4 fine;Pocket 2-1/2;Kreg plugs
Pins & tacks:panel pins;thumb tacks;upholstery tacks;carpet tacks;escutcheon pins;push pins
brad nailer:18ga 5/8;18ga 1";18ga 1-1/2;18ga 2;23ga pins;16ga 2-1/2;15 ga;crown staples
Staples:T50 1/4;T50 3/8;T50 1/2;Arrow JT21;cable staples;fence staples
Brass screws:brass #4;brass #6;brass slotted;brass cup washers;brass escutcheon;hinge screws brass
Decking:GRK 5/16 x 4;RSS;trex screws;hidden deck clips;joist hanger nails;composite plugs
Trim:trim head 1-5/8;trim head 2-1/4;finish nail 2";casing nails;nail sets;corner cleats
Cab B wood:Pan head 1/2;Pan head 5/8;Flat head 1;Euro screws;confirmat 7x50;5mm system screws
:small nails;medium nails;big nails;bent nails (reuse);masonry
Hanging:picture hooks;sawtooth hangers;D rings;picture wire;Command strips;monkey hooks;cup hooks
Hooks/eyes:screw eyes #14;screw eyes sm;cup hooks brass;L-hooks;bike hooks;ceiling hooks;shoulder hooks
Drywall:toggle anchors 1/4;WallDog;zip-its;strap toggle;drywall repair clips;6x1 coarse;laminate screws
Roof & fence:hex washer head;pole barn screws;neoprene washer;ring shank;T1-11 siding nails;hog rings
Torx wood:T10 3x25;T15 3.5x40;T20 4x35;T20 4.5x60;T25 5x90;T30 6x160
MISC SCREWS:short;medium;long;very long;mystery;reclaimed;stripped - toss?
Finishing:oval head brass;chrome cover caps;plastic caps white;plastic caps brown;mirror screws
Tek screws:self drilling #8;self drilling #10;sheet metal #6;sheet metal #8;zip screws;gutter screws
#nuts, washers, inserts, springs, pins
Nuts & Washers:M3 nuts;M4 nuts;M5 nuts;M6 nuts;M3 washers;M4 washers;M5 washers;M6 washers
Nuts:hex;nyloc;flange;wing;square;cap nuts;rivnuts;T-nuts;cage
Heat set inserts:M2 inserts;M2.5 inserts;M3x4;M3x5.7;M4 x 8.1;M5 inserts;1/4-20 insert
Springs:compression springs;extension springs;torsion springs;pen springs;spring steel;constant force
PINS:dowel 3mm;dowel 4mm;dowel 5x20;roll pins;cotter pins;R-clips;taper pins;clevis
washers:flat;split;star;fender;wave;nylon;rubber;copper;Belleville
Circlips:internal 10-20;external 10-20;E clips 3;E clips 5;snap rings;jesus clips
O-rings:AS568;3x1;5x1.5;10x2;20x2;viton;silicone;NBR 70
:rivets 1/8;rivets 5/32;rivets 3/16;washers for rivets;rivnut M5;rivnut M6;mandrels
Bearings:608;623;624ZZ;625;688;6001-2RS;6203;F695;thrust brg
Bushings etc.:oilite 1/4;bronze bushing 8mm;LM8UU;LM10UU;igus;flanged bush;spacers 5mm
Threaded inserts:brass wood inserts;E-Z LOK;helicoil M6;helicoil M8;Timesert;hammer-in tee nuts;keenserts
Cab 4 small parts:spring washers;shakeproof;penny washers;tab washers;cup washers;shims 0.1;shims 0.5
Magnets:6x2;6x3;8x3;10x2;10x5;20x3;bar magnets;countersunk magnets;weak ones
Standoffs:M2.5 brass;M3x6 M/F;M3x10 F/F;M3x15;M3x20;M3x30;nylon spacer;hex pillars
Locknuts:M3 nyloc;M4 nyloc;M5 nyloc;M6 nyloc;M8 nyloc;all metal lock;serrated flange
Spare hardware:grease nipples;ball plungers;detent balls;spring pins;thumb nuts;knurled nuts;quarter turn
:1/8 ball;3/16 ball;1/4 ball;5mm steel balls;airsoft bb;marbles
Woodruff / keys:3x3 keystock;4x4 key;woodruff #3;splined;hitch pins;lynch pins;bridge pins
Retainers:push nuts;speed nuts;J-nuts;U-nuts;starlock;Tinnerman;captive nut;pop fasteners
snaps:size 16;size 20;Dot fasteners;eyelets 3/16;grommets 1/4;grommets 3/8;setter + anvil
Rubber bits:grommets;bumpers;feet 10mm;feet 20 mm;bungs;blanking plugs;end caps;tubing slices
Hinges & latches:butt hinge;piano hinge;magnetic catch;roller catch;hasp;draw latch;barrel bolt;keepers
Cab 7:NUTS;WASHERS;SPRINGS;CLIPS;PINS;RINGS
wingnut drawer:M4 wing;M5 wing;M6 wing;1/4 wing;5/16 wing;star knobs;T-handles;clamping levers
bearing stuff:races;seals;needle rollers;skate brgs;pillow block 8;KFL08;shaft collars;rod ends M5
#hand tools
Hand tools:Screwdrivers;Pliers;Wrenches;Hammers;Hex keys;Files;Tape measures
Tool chest top:sockets 1/4 dr;sockets 3/8;sockets 1/2;ratchets;extensions;u-joints;breaker bar
PLIERS:needle nose;side cutters;linesman;slip joint;Knipex Cobra;circlip;end nippers;fencing
Bench drawer:Allen keys metric;Allen keys SAE;Torx keys;ball end;T-handle;nut drivers;bit holders
Wrenches:6-10 mm;11-15 mm;16-19 mm;20+;1/4-1/2;9/16-1;adjustable;stubby;flare nut
Screwdrivers:Phillips;Slotted;Pozidriv;JIS;precision;Wiha;stubby;impact driver;offset
Measuring:calipers;micrometers;feeler gauges;tape measure;steel rule;angle finder;laser;plumb bob
Cutting:Utility knives;Olfa blades;snips;tin snips;scissors;X-Acto;glass cutter;box cutter;razor blades
Striking:ball peen;dead blow;mallet;tack hammer;punches;cold chisel;nail set;pry bars;cat's paw
marking tools:Sharpies;carpenter pencils;scribe;centre punch;chalk line;combo square;silver pencils;Tracer
Files + rasps:needle files;flat bastard;half round;rat tail;mill file;rasps;file card;handles
Snap-on:10mm sockets (ha);swivels;crowfoot;torque adapters;spline bits;spark plug skt;magnetic trays
Precision:jewellers screwdriver;tweezers;iFixit kit;spudgers;loupe;dental picks;hemostats;pin vise
:Socket 4-9;Socket 10-14;Socket 15-19;Deep;Impact;Torx E;Bit sockets
Clamps small:C-clamps;spring clamps;F clamps;toggle clamp;hand screw;band clamp;Vise-Grip;welding magnets
electrician pouch:strippers;crimpers;Klein 11055;voltage tester;fish tape;cable knife;ferrule crimp;pinch meter
Riveting:Pop rivet gun;nose pieces;rivnut tool;snap setter;hole punch;hollow punches;leather awl
Red toolbox:Drawer 1 sockets;Drawer 2 spanners;Drawer 3 pliers;Drawer 4 hammers;Drawer 5 junk
Spanners:8/10;12/13;17/19;22/24;ring spanners;ratcheting;C spanner;pin spanner
VDE:VDE drivers;VDE pliers;insulated gloves;mains tester;terminal drivers 0.4x2.5;PlusMinus #1;PlusMinus #2
pullers:gear puller;bearing splitter;slide hammer;stud extractor;easy-outs;nut splitter;seal pick
Mechanic set:hex bit 1/4;T8-T40;Robertson #1;Robertson #2;Tri-wing;spanner bits;clutch bits;pentalobe
Household tools:small hammer;one good screwdriver;tape;level;picture kit;spare keys;torch;multi tool
Inspection:mirror;borescope;magnifier;pick-up tool;magnetic wand;headlamp;stethoscope;UV light
Painting:Brushes 1";Brushes 2";roller sleeves;scrapers;putty knives;caulk gun nozzles;pail hooks;edger
Masonry:pointing trowel;line blocks;jointer;float;bolster;brick chisel;tile spacers 2mm;tile spacers 3;levelling clips
#drill bits, taps, cutting tools
Drill bits:1-3 mm;3.5-5;5.5-8;8.5-10;11-13;masonry;brad point;spade
DRILLS:1/16;3/32;1/8;5/32;3/16;1/4;5/16;3/8;1/2
HSS:1.0;1.5;2.0;2.5;3.0;3.3;4.2;5.0;6.8
Taps & dies:M3 taps;M4 taps;M5 taps;M6 taps;M8 taps;dies;tap wrench;die stock;tapping fluid
Tap drawer:1/4-20 tap;10-24 tap;8-32 tap;6-32 tap;1/8 NPT;1/4 NPT;bottoming;spiral point
:Forstner 15;Forstner 20;Forstner 25;Forstner 35;hole saws;arbors;pilot bits
Hole making:step bits;countersinks;hole saw 19-32;hole saw 35-68;glass & tile;core bits;auger bits;annular cutters
SDS:SDS 5;SDS 6;SDS 8;SDS 10;SDS 12;SDS-Max;chisels SDS;point SDS;adapter
Number drills:#1-#20;#21-#40;#41-#60;#61-#80;letter A-M;letter N-Z;index empty
End mills:1/8 2FL;1/8 ball;1/4 4FL;3/8 rougher;1/2 carbide;downcut;compression;V-bits 60;V-bit 90
PCB bits:0.3 mm;0.5 mm;0.8 mm;1.0;1.2;3.175 shank;V engraving 30deg;corn bits;fishtail
Router bits:roundover 1/8;roundover 1/4;cove;chamfer 45;flush trim;rabbet;dovetail 14;ogee;straight 1/2
Reamers:3H7;4H7;5H7;6H7;8 H7;adjustable;taper pin reamer;chucking 1/4;.251 over
countersinks:82 deg;90 deg;zero flute;6 flute;Weldon;back spotface;stop collars
Lathe bits:HSS blanks;CCMT;DCMT;TNMG;parting blades;boring bars;threading 60;brazed;grooving
Cobalt/carbide:cobalt 135;carbide drills;TiN;stub drills;aircraft bits 6";left hand drills;spot drill
Bits hex shank:PH1;PH2;PH3;PZ1;PZ2;T15;T20;T25;SQ2
Saw stuff:hacksaw 18T;hacksaw 24T;coping saw;fret saw #5;junior hacksaw;jig blades wood;jig blades metal;bandsaw 1/4
Dull - sharpen:dull drills;dull end mills;chipped;resharpened;drill gauge;diamond wheels;tool grinder jig
Wood bits:spade 1/2;spade 3/4;spade 1";auger 18 mm;brad pt 5;brad pt 8;self feed;plug cutter 3/8;tapered drill
cab w/ taps:pilot drills;plug taps;taper taps;thread files;thread gauges;screw extractors;damaged taps;UNC set;UNF set
Glass/tile:diamond 6mm;diamond 8mm;spear pt;tile hole 35;cooling wax;suction guide
Burrs:carbide burr ball;tree shape;cylinder;flame;diamond burr 3mm;deburr blades;Noga;swivel
long bits:12" bits;18" flex bit;installer bit;bellhanger;extension 6";right angle;nut setters 1/4;nut setters 5/16
#power tool accessories and abrasives
Sandpaper:60;80;120;180;240;320;400;600;1000+
SANDING:5" discs 80;5" discs 120;5" discs 220;delta pads;belts 3x21;sponges;Mirka mesh;interface pad
Dremel:cutoff wheels;EZ-Lock;sanding drums;polishing;collets;engraving bits;grinding stones;brushes;mandrel 402
Festool:125 P80;125 P120;125 P180;Granat;Rotex pads;Domino 5;Domino 8;bags CT;plugs
Grinder:4.5" cut 1mm;4-1/2 grinding;flap disc 40;flap disc 80;wire cup;diamond blade;flange nut;spanner;guards
Multitool blades:plunge wood;plunge bimetal;segment;scraper;grout removal;carbide 34mm;sanding fingers;adapters
jigsaw:T101B;T144D;T118A;T127D;U shank;laminate;scroll;long 6"
Recip saw:demolition 9";pruning;metal 14T;metal 24T;carbide;plaster;bi-metal asst
Makita 18V:batteries;charger;bit set;drill chuck;belt clip;brushes CB-440;side handle;depth stop
Milwaukee:M12 bats;M18 bats;Shockwave bits;Hole Dozer;Packout feet;blades;collets
Polishing:buffing wheels;tripoli;white rouge;Dico;green compound;Scotch-Brite red;Scotchbrite grey;felt bobs
Circular blades:160x20;165 24T;190 40T;216 60T;7-1/4 framing;10" combo;dado stack;reducer rings;riving knife
:grit 40-80;grit 100-150;grit 180-240;grit 320-400;wet/dry 800-3000;micro mesh;Trizact;steel wool 0000
Shop vac:1-1/4 hose;2-1/2 adapters;crevice tool;filters HEPA;foam sleeve;bags;dust port 38;blast gate;reducers
Roloc:2" coarse;2" medium;2" fine;3" surface;backing pad;bristle disc yellow;cookies;wool pads
router acc.:collet 6;collet 8;collet 1/4;collet 1/2;guide bushings;template bearings;edge guide;base plates;allen + spanner
Impact stuff:impact bits;impact sockets;nut runners;torsion holder;1/4 to 1/2 adapt;60mm PH2;hex ext.
Sharpening:diamond 400;diamond 1000;water stone;strop;honing guide;slurry stone;ceramic rod;leather wheel;Tormek
Spindle/drum:sleeves 13;sleeves 26;sleeves 38 mm;drum clips;hook loop roll;PSA discs 9";graphite pad
compressor:blow gun;tyre inflator;couplers 1/4;Euro coupler;PCL;air hose fittings;regulator;oiler;water trap
Old grinder parts:carbon brushes;switches;cords;armature;gears;bearings 6200;grease;housing scr.
Wire brushes:brass;steel;nylon abrasive;cup knotted;end brush;tube brush;tooth brushes
drill press:chuck key;belts;quill stop;mortise bits;drum kit;fly cutter;table insert;vise jaws;MT2 drift
Bosch acc:Bosch blades;Bosch bits blue;X-Lock 125;Starlock;L-Boxx inserts;dust cap;Expert paper
Nail guns:o-ring kit;no-mar tips;air tool oil;driver blade;Paslode cells;gas fuel;hex key 4;goggles
#machining and metalwork
Machinist chest:Mikes 0-1;Mikes 1-2;DTI;Indicators;V blocks;1-2-3 blocks;Parallels;Gage pins;Edge finder
MILL:ER16;ER20;ER25;ER32;R8 collets;drawbar;T-nut set;step blocks;strap clamps
ER collets:1-3;4-6;7-10;11-13;14-20;nuts;spanners;stop screws
Lathe:3 jaw;4 jaw;soft jaws;live centre;dead centre;steady rest;change gears;tool holders QCTP;knurler
Carbide inserts:CNMG 432;WNMG;APKT 1604;SEKT;RPMT;MGMN 200;16ER AG60;TCMT 110204;Torx for inserts
Metal stock:brass rod;alu flat;alu round;mild steel bar;silver steel;sheet offcuts;copper;bronze;titanium bits
Welding:tips 0.6;tips 0.8;nozzles;diffuser;tungsten 1.6;tungsten 2.4;filler ER70S;filler 4043;gas lens
TIG drawer:Cups #5;Cups #7;Collets;Collet bodies;Back caps;2% lanth.;Ceriated;tungsten sharpener;stubs
MIG:contact tip .023;contact tip .030;contact tip .035;shroud;anti-spatter;liner;drive rolls;earth clamp;flux core
Layout:scribers;layout dye;hermaphrodite;dividers;surface gauge;sine bar;transfer punches;stamps A-Z;stamps 0-9
Sheet metal:Clecos;Cleco pliers;aviation snips;hand seamer;dimple dies;flaring;rivets solid;bucking bar;edge roller
Metrology:gauge blocks;ring gauge;bore gauge;telescopic gages;go/no-go;surface plate wipes;0.01 dial;test bars
Foundry:crucible;flux borax;graphite moulds;sprue;petrobond;plaster;slag;ingots AL;ingots Zn
Casting & forge:tongs;hot cut hardy;swage;anvil tools;coal;forge brick;kaowool
Bench vise:soft jaws alu;magnetic jaws;fibre jaws;vise stops;v-jaw;spare screwes;handle caps
Knife making:O1 blanks;1095;pin stock 1/8;mosaic pins;micarta;G10;kydex;plunge jig;belts 2x72
:6061;7075;1018;4140;303 SS;316L;delrin;PTFE;UHMW
Keyed/broach:broach 3;broach 4;bushings;shims;5/32 key;slotting;cutter arbor 22;slitting saws
CNC spares:drag chain;couplers 5x8;limit switch;spindle brushes;belts GT2;ball nut;wipers;coolant nozzles;endstops
Threading:threading dies M;dies UNC;dies BSP;die holder;chasers;thread wires;pitch gauge 55;pitch gauge 60
drill chucks:Jacobs 34;keyless;B16;MT1;MT2;MT3;sleeves;tang drift;key K3
jeweler:silver wire;bezel;jump rings;saw blades 4/0;pickle;flux;pumice;ring mandrel;gravers
Coolant & oils:cutting oil;Tap Magic;way oil;rust inhibitor;WD-40;kerosene;chalk;layout remover
CNC tooling cab:TTS holders;BT30;pull studs;probes;tool setter;facemill;shell mill;fly cutter;wax sticks
Tool steel:HSS 1/4 sq;HSS 3/8 sq;HSS 1/2;form tools;ground blanks;stellite;cut-off blade T;radius tool
#woodworking
Woodshop:Chisels;Planes;Saws;Clamps;Dowels;Biscuits;Glue;Pencils
Joinery:dowels 6mm;dowels 8mm;dowels 10mm;dowel centers;biscuits #0;biscuits #10;biscuits #20;dominos
Cabinet hardware:Hinges;Knobs;Pulls;Shelf pins 5mm;Shelf pins 1/4;Drawer slides;Bumpers;Catches
Blum:hinge 110;hinge 170;mounting plates 0;plates 3mm;Blumotion;Tandem clips;dowel inserts;cover caps
carving:gouges;V tool;skew;palm chisels;knives;hook knife;strops;gloves;blanks basswood
Turning:pen blanks;pen kits;bushings;mandrel;spur drive;bottle stoppers;friction polish;CA thin;pepper mill mechs
KNOBS & PULLS:brass knobs;black pulls 96;pulls 128;porcelain;back plates;knob screws 1";breakaway scr.
Finishing:shellac flakes;tung oil;Danish oil;wax;stain walnut;poly;tack cloth;foam brushes;rags
Planes:No. 4 iron;No. 5;block plane;chipbreakers;lever caps;totes;shoulder;router plane cutters;spokeshave
Shaker peg stuff:shaker pegs;toy wheels;axles;screw buttons;wood plugs 3/8;wood plugs 1/2;split balls;dowel rod
:walnut;maple;oak;cherry;padauk;ebony scraps;veneer;inlay strips
Jigs:Kreg jig;dowel jig;hinge jig;shelf pin jig;stop blocks;T-track;T-bolts;star knobs;hold downs
bench dogs:19mm dogs;20 mm dogs;3/4 dogs;holdfasts;planing stop;bench cookies;vise pads;pegs
Assembly:corner braces;angle brackets;mending plates;T plates;table clips;figure 8;Z clips;pocket plugs
IKEA leftovers:cam locks;cam bolts;wood dowel;allen key;118331;shelf supports;cover plugs;felt pads;spare feet
Marking gauge etc.:marking gauge;wheel gauge;bevel;dovetail marker;Incra rule;knife;awl;story sticks;winding stix
Scroll saw:#2;#5;#7;#9;spiral;puzzle blade;pinned;crown tooth;patterns
Boxes:box hinges;hasps;corners brass;quadrant hinge;ring pulls;jewelry box feet;felt;lid stay;locks + key
Furniture repair:casters;glides;tenon pegs;hide glue;clamps small;wood filler;touch up pens;webbing;coil springs
Japan tools:Kumiko;Ryoba blade;Dozuki;Kiri;sumitsubo ink;plane hammer;genno
router table:insert rings;featherboards;push sticks;fence knobs;dust shroud;shims;starter pin;lift crank
Bandsaw:1/8 x 14tpi;1/4 6tpi;3/8 4 tpi;1/2 3tpi;tires;guides;thrust bearing;tension gauge
wood glue & co:Titebond II;Titebond III;hot glue;epoxy 5min;CA gel;activator;syringes;glue brush;wax paper
Guitar building:fret wire;tuners;nuts bone;binding;pickups;pots 500k;string trees;ferrules;truss rod
Plywood edges:edge band white;edge band birch;edge band maple;trimmer;iron;T-molding;screw caps self adh.
#electronics passives
Resistors:1-10R;11-100R;120-1k;1k2-10k;12k-100k;120k-1M;1M+;power R;networks
RESISTORS 1/4W:10;100;220;330;470;1K;4.7K;10K;100K
Capacitors:10pF-100pF;100pF-1nF;1nF-10nF;10nF-100nF;100nF;1uF;10uF;100uF;1000uF
SMD:0402;0603;0805;1206;1210;2512;SOT-23;SMA;tantalum A
0603 R:0R;22R;100R;1k;2k2;4k7;10k;47k;100k
Caps ceramic:22pF;47pF;220pF;1n;4n7;22n;47n;100n X7R;1u X5R
Electrolytic:4.7uF 50V;22uF 25V;47uF;220uF 16V;330uF 35V;470uF;2200uF;4700uF 63V;snap-in
:1R;10R;47R;150R;560R;680R;1.5k;3.3k;6.8k
Passives cab:Resistors TH;Resistors SMD;Caps TH;Caps SMD;Inductors;Crystals;Pots;Fuses;Ferrites
Pots & trimmers:1k lin;10k lin;10k log;100k A;1M;trimmer 10k;3296W;knobs 6mm;sliders
Inductors:10uH;22uH;47uH;100uH;470uH;1mH;toroids;ferrite beads;CM chokes
crystals:32.768k;4 MHz;8MHz;11.0592;12 MHz;16MHz;20MHz;25 MHz;resonators
Film caps:10nF 100V;47n 250V;0.1uF 630V;0.22uF;0.47uF;1uF MKT;2.2uF MKP;X2 275VAC;Y caps
Wirewound:0.1R 5W;0.22R 5W;0.47R;1R 10W;4R7;8R dummy;50W alu;shunts;NTC 5D-9
E12 series:1.0-2.2;2.7-5.6;6.8-8.2;decades 1k;decades 10k;decades 100k
Metal film 1%:100R-910R;1K-9K1;10K-91K;100K-910K;1M-10M
Fuses electronics:5x20 1A;5x20 2A slow;5x20 5A;5x20 10A;PTC 500mA;PTC 1.1A;holders;clips;nano fuse
Tants & polymer:10u/16V;47u/10V;100u/6.3V;220u poly;330u;OS-CON;supercaps 1F;5.5V 0.33F
varistor etc.:MOV 14D471;MOV 7D;GDT;TVS SMBJ;NTC 10k;PTC;LDR;thermistor 100k;spark gap
SMD book overflow:0805 caps;0805 res;0603 caps;1206 res;MELF;arrays 4x10k;loose - unknown;cut tape
Old radio parts:mica caps;variable cap;tubes;tube sockets;IF cans;germanium;coils;output xfmr;knobs
Transformers:6V;9V;12V 1A;24V ct;audio 600:600;pulse;flyback;current xfmr;ferrite core E20
C 0805:10p;18p;33p;100p;470p;1n0;10n;2u2;4u7
:Resistor kit;Cap kit;Diode kit;LED kit;Transistor kit;misc kit
Audio xover:3.3uF bipolar;6.8uF;0.33 mH;L-pad 8 ohm;air core;terminal cups;damping;bananna plugs
#semiconductors and ICs
Transistors:2N2222;2N3904;2N3906;BC547;BC557;BC337;TIP120;TIP31C;BD139
DIODES:1N4148;1N4007;1N5819;1N5408;Zener 3V3;Zener 5V1;Zener 12V;bridge rect.;Schottky SMD
ICs:74HC;CD4000;Op amps;Regulators;Comparators;Timers;Drivers;ADC/DAC;EEPROM
Regulators:7805;7812;7905;7912;LM317;LM337;AMS1117-3.3;AMS1117-5.0;LD1117
MOSFETs:IRFZ44N;IRLZ44N;IRF520;IRF9540;2N7000;BS170;AO3400;AO3401;IRF3205
74 series:74HC00;74HC04;74HC14;74HC74;74HC138;74HC165;74HC595;74LS245;74HCT125
CMOS 4000:4001;4011;4013;4017;4051;4060;4066;4093;40106
Op-amps:LM358;LM324;TL072;TL074;NE5532;OPA2134;LM741;MCP6002;INA125
:NE555;LM393;LM339;LM386;ULN2003;L293D;PC817;MOC3021;MAX232
LEDs:3mm red;3mm green;5mm white;5 mm blue;yellow;RGB;IR 940nm;UV;SMD 0805 LEDs
opto:4N35;6N137;TCRT5000;photodiodes;IR receivers TSOP;fototransistor;laser diodes;7-seg;bargraph
Voltage refs + misc:TL431;LM336;LM4040;REF02;LM35;TMP36;DS18B20;AD590
Drivers:A4988;DRV8825;TMC2209;TB6612;L298N;ULN2803;TC4420;IR2110;MAX7219
Memory/logic:24C32;24LC256;W25Q64;27C256;6264;GAL16V8;ATtiny13;PCF8574;MCP23017
Power semis:IGBT;TRIAC BT136;SCR;BTA16;Darlingtons;TO-3 2N3055;heatsinks TO-220;mica pads;thermal paste
SOT-23 bin:MMBT3904;MMBT3906;BSS138;2N7002;BAT54;BAV99;SI2301;ESD array
buck/boost chips:LM2596;MT3608;XL6009;TPS5430;MP1584;TP4056;MC34063;LT3080;FP6291
Audio IC:TDA2030;TDA7297;LM3886;PAM8403;TPA3116;PT2399;CD4046;SSM2164;CEM3340
IC sockets:DIP-8;DIP-14;DIP-16;DIP-20;DIP-28;DIP-40;ZIF;PLCC;adapters SOIC
JFET/RF:J201;2N5457;MPF102;BF245;NE602;BFR93;varicaps;MMIC;SA612
Vintage chips:Z80;6502;8051;68000;SID 6581;AY-3-8910;EPROMs;DRAM 4164;ULA
Silicon misc:tested;untested;pulled;fakes?;new old stock;unknown TO-92;unknown TO-220;dead
SMD ICs:SOIC-8;TSSOP;QFN;QFP-32;SOT-223;SOT-89;DPAK;BGA scraps;reels
Germanium etc.:OC71;AC128;NKT275;1N34A;OA91;tunnel diode
display chips:HT1621;TM1637;ICL7107;4511;4026;LM3914;WS2811;SK6812;APA102
#connectors, cables, wire
Connectors:JST-XH;JST-PH;JST-SM;Dupont;Molex KK;XT60;XT30;Barrel jacks;Screw terminals
CABLES:USB-A;USB-C;Micro USB;Mini USB;Lightning;HDMI;DisplayPort;VGA;Aux
Wire:22 AWG solid;22 AWG strand;24 AWG;26 AWG;28AWG silicone;18 AWG;14 AWG;30 AWG wrap;bell wire
Crimps:ring red;ring blue;ring yellow;spades;butt splice;bullets;ferrules 0.5;ferrules 1.5;ferrules 2.5
JST XH 2.54:2 pin;3 pin;4 pin;5 pin;6 pin;crimp pins;male headers;prewired
Headers:male 1x40;female 1x40;2x20;right angle;stacking;1.27 mm;jumpers;IDC 10;pin strips round
Terminals:Wago 221-412;Wago 221-413;Wago 221-415;Wago 222;push-in;din rail;Euro strip 10A;gel splice
Coax/RF:SMA male;SMA fem;BNC;F-type;N conn.;PL-259;RG58;RG174;u.FL pigtails
Audio plugs:3.5 mm TRS;1/4" jacks;XLR male;XLR female;RCA;Speakon;DIN 5;banana plugs;2.5mm
Jumper wires:M-M;M-F;F-F;10cm;20 cm;30cm;breadboard U wires;croc leads;test hooks
Heat shrink:1.5mm;2 mm;3 mm;5mm;8 mm;12mm;20mm+;3:1 adhesive;clear
cable management:zip ties 100;zip ties 200;zip ties 300;velcro;spiral wrap;braided sleeve;P-clips;adhesive mounts;cable glands PG7
Hookup wire:red;black;blue;yellow;green;white;brown;orange;grey
D-sub:DB9 M;DB9 F;DB15;DB25;hoods;jackscrews;crimp contacts;VGA HD15;gender changer
Power plugs:IEC C13;IEC C7;IEC C14 inlet;5.5x2.1;5.5x2.5;Anderson SB50;Powerpole 30A;Neutrik;schuko
:USB C 1m;USB C 2m;USB C short;USB A-B;USB extension;OTG;magnetic tips
Data:Cat5e;Cat6;RJ45 plugs;RJ45 boots;RJ11;keystones;couplers;patch 0.5m;patch 2 m
Automotive conn.:Deutsch DT 2;Deutsch DT 4;Weatherpack;Superseal;MQS;spade 6.3;fuse taps;Posi-lock
Ribbon & flat:FFC 0.5;FFC 1.0;ribbon 10w;ribbon 16w;ribbon rainbow;FPC adaptor;ZIF 24p
AV cables:optical;component;SCART;S-video;HDMI micro;HDMI mini;DP-DVI;coax tv;speaker wire
Aviation / panel:GX12-3;GX12-4;GX16-5;M12 4p;M8 3p;panel USB;panel jack;bulkhead
Switches:toggle;rocker;tactile 6x6;slide SPDT;micro switch;push button 12 mm;DIP sw;rotary 12p;E-stop
magnet wire:0.1;0.2;0.3;0.5;0.8;1.0 mm;litz;nichrome;kanthal
Cable box attic:chargers;adapters;long ones;weird;duplicates;Apple;old Nokia;no idea
Molex etc.:Mini-Fit Jr;Micro-Fit 3.0;KK 254;Picoblade;SATA pwr;4p LP4;extraction tool;PCIe 6+2
#microcontrollers, modules, sensors
Arduino:Uno;Nano;Mega;Pro Mini;Leonardo;Shields;clones CH340;Proto shield;ISP
Dev boards:ESP32;ESP8266;ESP32-CAM;Pico;Pico W;STM32 Blue Pill;Teensy 4.0;micro:bit;ATtiny85
SENSORS:DHT22;BME280;HC-SR04;PIR;MPU6050;BH1750;DS18B20;Hall;Soil moisture
Raspberry Pi:Pi 3B+;Pi 4 4GB;Pi 5;Pi Zero 2 W;camera v2;SD cards;HATs;cases;PoE
Modules:Relays;Buck converters;Level shifters;OLED 0.96;LCD 1602;RTC DS3231;SD reader;Keypads;Joysticks
Radio modules:nRF24L01;HC-05;HC-12;LoRa SX1278;RFM69;433MHz;CC1101;Zigbee CC2652;antennas
Displays:OLED 1.3;TFT 1.8;TFT 2.4 touch;e-paper 2.9";Nokia 5110;MAX7219 matrix;Nextion;HDMI 5";ILI9341
ESP stuff:D1 mini;NodeMCU;ESP-01;ESP32-S3;ESP32-C3;WROOM bare;programmer;M5Stack;Atom Lite
Motion:accelerometers;gyro;compass HMC5883;GPS NEO-6M;encoders;tilt sw;vibration;load cells;HX711
gas & air:MQ-2;MQ-135;CCS811;SCD41;PMS5003;SGP30;barometer;wind;rain sensor
:VL53L0X;TCS34725;APDS9960;ADXL345;INA219;ACS712;MAX6675;ADS1115;PN532
LED strips:WS2812B 60/m;WS2812B 144;SK6812 RGBW;COB;5050;controllers;diffusers;clips;corner conn.
Smart home:Sonoff;Shelly 1;Shelly Plus;Tasmota;door sensors;Zigbee buttons;ESPHome projects;IR blaster;hub
Adafruit:Feather M0;Trinket;QT Py;STEMMA QT cables;NeoPixel ring;Circuit Playground;Featherwings
Grove kit:Grove LED;Grove button;Grove buzzer;Grove light;Grove cables;base shield
Relays + SSR:1 ch;2 ch;4ch;8 channel;SSR-25DA;SSR 40;latching;reed;12V auto
RFID/NFC:RC522;NTAG213;NTAG215;key fobs;cards;stickers;EM4100;antenna coil
motors small:servo SG90;MG996R;28BYJ-48;N20;TT motor;vibration mtr;pump 5V;solenoid 12V;fans 5V
Sound:piezo;buzzer active;DFPlayer;MAX98357;INMP441;electret mic;8ohm speakers;3W spk;transducers
Programmers:USBasp;ST-Link;J-Link;FTDI 3V3;CP2102;CH341A;SOIC clip;pogo pins;logic analyzer
Breadboarding:breadboards 400;breadboards 830;mini 170;jumpers;power module;perfboard;stripboard;proto PCBs;wire kit
FPGA/other:iCE40;Tang Nano;Arty;CPLD;BeagleBone;Jetson;Orange Pi;Particle;Launchpad MSP430
Dead or dodgy:fried;to test;no bootloader;missing pins;spare chips
Keyboard build:MX Brown;MX Red;Gateron;Kailh sockets;keycaps;stabilisers;Pro Micro;diodes;foam
Input:rotary enc.;pots;touch TTP223;capacitive;limit switches;key matrix;arcade buttons;foot pedal;joystick
#batteries, chargers, power
Batteries:AA;AAA;C;D;9V;CR2032;CR2025;LR44;18650
BATTERY:AA rechargeable;AAA rechargeable;AA alkaline;AAA alkaline;lithium AA;dead - recycle
Coin cells:CR1220;CR1616;CR1632;CR2016;CR2032;CR2430;CR2450;LR41;SR626SW
Li-ion:18650 new;18650 used;21700;14500;16340;26650;holders;BMS 3S;nickel strip
LiPo:1S;2S;3S 2200;4S 1500;6S;safe bags;balance leads;checkers;storage charged
Chargers:phone;laptop;camera;drill;Eneloop;watch;Qi pad;multi USB;car 12V
Power supplies:5V 2A;5V 3A;9V 1A;12V 1A;12V 2A;12V 5A;19V;24V 3A;misc bricks
Wall warts:3.3V;4.5V;6 V;7.5V;9V AC;15V;18V;unknown polarity;universal
Eneloop:charged AA;empty AA;charged AAA;empty AAA;spacers C;spacers D
Solar:MC4 male;MC4 fem.;charge controller;PWM 10A;panel clamps;10W panel;fuse 15A;busbar;crimper
:AA;AAA;9V;button;odd
Hearing aid:size 10;size 13;size 312;size 675;brushes;domes;wax guards
Power bits:holders AA x4;holders AAA;9V clips;DC jacks;step down;UPS boards;power banks;USB meter;load tester
Camera batteries:NP-FW50;NP-FZ100;LP-E6;LP-E17;EN-EL15;GoPro;chargers;terminal caps;CR123A
UPS + lead acid:12V 7Ah;12V 9Ah;6V 4.5Ah;faston tabs;trickle charger;12V 1.2Ah alarm;acid neutral.
Mains adapters:EU plug;UK plug;US plug;Aus plug;figure 8 leads;cloverleaf;timers;extension;surge
Meanwell:LRS-50-12;LRS-150-24;RS-15-5;HDR-30-24;IRM-03;brackets;terminal covers
Watch cells:364;371;377;379;395;399;case opener;gaskets;spring bars
battery tab stuff:spot weld nickel 0.15;copper strip;kapton;fish paper;shrink 18650;insulator rings;cell spacers;BMS 10S;BMS 13S
drill batteries:DeWalt 20V;Ryobi One+;Bosch 12V;Makita BL1850;Einhell;dead packs;adapters;parts from packs
Torch drawer:headlamps;mag light;keyring torch;bulbs krypton;18650 flashlight;diffusers;red filter
Generators:spark plug;fuel stabiliser;30A plug;L14-30;transfer cord;oil;funnel;CO alarm
toys & remotes batt:AAAA;A23 12V;A27;N;CR2;4LR44;AG3;AG13;little screwdriver
Inverter shelf:fuses ANL;Class T;lugs M8 35mm2;lugs 25mm2;shunt 500A;heatshrink big;cable 2/0;breaker 100A
Power tool chargers:10.8V;14.4V NiCd;18V;36V;40V max;fuse for charger;wall mounts
#soldering and lab supplies
Soldering:Solder 60/40;Lead free;Flux pen;Wick;Tips;Sponges;Brass wool;Desolder pump;Paste
TIPS:T12-K;T12-BC2;T12-ILS;T12-D24;900M-B;900M-I;TS100;C245;Weller ETA
Solder supplies:0.5 mm Sn63;0.8 mm;1.0 mm;silver solder;Chipquik;tip tinner;isopropyl;kimwipes;helping hands
Electronics bench:multimeter leads;scope probes;grabbers;alligator clips;tweezers ESD;wrist straps;PCB holder;fuses 10A HRC
Hot air:nozzles;stencils;paste Sn42Bi58;kapton 10mm;kapton 25;polyimide dots;heat pad;preheater
Test gear:probes x10;BNC cables;50R terminators;banana leads;SMD tweezers;LCR;thermocouple K;current clamp;fuse spares
LAB:Pipette tips 10uL;Tips 200;Tips 1000;Eppendorf 1.5;PCR tubes;Falcon 15;Falcon 50;Parafilm;Gloves
glassware:beakers 50;beakers 250;flasks;graduated cyl.;test tubes;stoppers;watch glass;funnels;condenser clips
Microscopy:slides;cover slips;immersion oil;lens paper;stains;petri dishes;Pasteur pipettes;bulbs;labels cryo
Chem consumables:pH strips;filter paper;weigh boats;spatulas;stir bars;syringes 10ml;needles blunt;septa;vials
Syringe fittings:Luer lock;Luer slip;3-way stopcock;0.22um filters;0.45 filter;caps;14G;18G;21G
PCB making:copper clad SS;copper clad DS;ferric chloride;toner paper;UV mask;drill 0.8;rivets 0.9;tin plating;etch tank clips
PCBs:my boards v1;my boards v2;rejects;JLC extras;adapters SOP;panels;stencil steel;test coupons
ESD safe:pink bags;black foam;shielding bags 4x6;shielding 8x10;heel straps;finger cots;IC tubes;desiccant
Coatings:conformal;flux remover;contact cleaner;UV glue;solder mask green;thermal epoxy;paste MX-4;pads 1mm
:magnifier;lamp bulb;tip cleaner;iron spare;heat gun;third hand clips
Safety lab:goggles;nitrile S;nitrile M;nitrile L;face shield;spill kit;eye wash;masks FFP2;ear plugs
Scope drawer:probe tips;ground springs;ext. attenuators;calibration;manuals;LA clips;USB stick;trimmer tool
Rework:BGA balls 0.5;BGA 0.6;flux NC-559;wire 0.1 enam.;jumper 30AWG;scalpel #11;fibre pen;low melt;braid 2mm
Physics class:lenses;prisms;magnets U;iron filings;weights 50g;pulleys;stopwatches;spring 25N/m;tuning forks
Bio room B:swabs;loops 1uL;loops 10 uL;agar;antibiotics;tape autoclave;forceps;scalpels;markers
Calibration:weights;buffer pH 4;buffer pH 7;buffer pH10;cond. std;thermometers;certs;ref. resistor
solder wire etc:Kester 44;MG Chem;Stannol;Loctite 0.38;bar;flux core AL;rosin;tip activator
Weller:tips XNT;tips LT;iron holder;sponge WSP;barrel nut;sleeve;heating element;sensor
Hakko spares:element A1321;nozzles FM;filters;pads;tip 2.4D;tip K;tip chisel lg;tip conical
#3D printing parts and spares
3D printer stuff:Nozzles;Belts;Bearings;Hotend;Fans;PTFE tube;Thermistors;Heaters;Bed springs
Nozzles:0.2;0.4 brass;0.4 hardened;0.6;0.8;1.0;CHT 0.4;ruby;clogged
Bambu:0.2 mm nozzle;0.4 mm nozzle;0.6 mm;0.8 HF;PTFE;Cutter blades;Wipers;AMS parts;Grease
Filament samples:PLA;PETG;ABS;ASA;TPU 95A;Nylon;PC;Silk;Wood fill
Printer spares:silicone socks;heatbreak;extruder gears;idler;couplers PC4-M6;PC4-M10;hotend screws;fan 4010;fan 5015
Prusa MK3:PINDA;textile;PEI sheets;heatbed cable;Einsy;Nozzle E3D V6;belts;zip ties;filament sensor
Ender 3:springs yellow;Capricorn;BLTouch;V-wheels;eccentric nuts;SKR mini;Z coupler;CR-10 fan;glass clips
Voron:linear rail grease;MGN9;MGN12;Gates 6mm;pulleys 20T;idlers F695;heatset M3;Stealthburner;Clockwork 2
RESIN:FEP film;nitrile gloves;filters;IPA;funnels;scrapers;paper towels;screen protector;cured bits
Post processing:flush cutters;deburr tool;needle files;sandpapper;filler primer;magnets;inserts;glue;airbrush tips
Motion bits:GT2 belt;pulley 16T;pulley 20T;leadscrew T8;brass nut;LM8UU;rods 8mm;NEMA17;dampers
Filament care:desiccant;humidity cards;clips;vac bags;spool adapters;dryer parts;end caps;swatches;silica beads
:test prints;failed prints;supports;prototypes;keep;recycle PLA;recycle PETG
Hotends:V6;Volcano;Dragon;Revo 0.4;Revo 0.6;Rapido;heater 24V 40W;heater 50W;thermistor 104NT
Boards & wires:TMC2209;mainboard;toolhead PCB;CAN;endstops;bed thermistor;SSR;LED bar;cable chain
Multi color:AMS lite;buffer;PTFE 2.5 ID;Y splitter;desiccant pods;first stage feeder;tube cutter;purge bucket;hub
gridfinity:bases 1x1;bases 2x2;bins 1x1x3;bins 2x1x6;lids;magnets 6x2;baseplates;labels blank;misc bins
Build plates:Textured PEI;Smooth PEI;Cool plate;Engineering;G10;glue stick;IPA wipes;alignment pins;stickers
Finished parts:knobs;brackets;hooks;feet;adapters;vase;benchies;gears;clips
Colors:white;black;grey;red;orange;yellow;green;blue;clear
Sparepart X1C:carbon filter;hotend fan;aux fan;belt tensioner;lead screw grease;lidar;door latch;chamber cam;unclog needles
Cleaning:cold pull nylon;needles 0.35;brass brush;cotton swabs;lube Super;608 oil;lint free;acetone;tack rag
Keychain orders:rings;blanks;packed;to ship;bags 5x7;cards;stickers;bubble mailers
TPU + flex:feet TPU 95A;gaskets;bumpers;belts printed;phone case;85A;vase wheel tyres
printer screws & co:M3x8;M3x12;M3 T-nut;M4 T-nut;washers M3;allen 2.0;allen 2.5;nozzle wrench;thread lock
#computer parts and networking
PC parts:RAM;SSD;CPU;GPU brackets;fans;standoffs;SATA cables;thermal paste;case screws
RAM:DDR2;DDR3 4GB;DDR3 8GB;DDR4 8GB;DDR4 16GB;DDR5;SO-DIMM;ECC;bad?
Storage:2.5" SSD;3.5" HDD;M.2 NVMe;M.2 SATA;IDE drives;enclosures;caddies;wiped;TO WIPE
USB sticks:4-8GB;16GB;32 GB;64GB;bootable;Ventoy;SD cards;micro SD;card readers
Network:Patch Cat6 1m;Patch 3m;Patch 5m;switches;SFP+;access points;PoE injectors;crimp tool;tester
SFP/fiber:SFP 1G SX;SFP+ 10G SR;LC-LC 1m;LC-LC 3m;SC-LC;OM3;DAC 1m;DAC 3 m;dust caps
IT room rack 2:cage nuts;M6 rack bolts;blanking 1U;PDU cords;rails;KVM;console cables;asset tags;velcro
Adapters:DP to HDMI;USB-C to HDMI;USB-C ethernet;VGA-HDMI;DVI;mini DP;USB hub;TB3 dock;SATA-USB
Laptop:Thinkpad chargers;Dell chargers;HP chargers;Macbook;keyboards;screens;hinges;webcams;batteries
Screws computer:6-32 case;M3 drive;M2 NVMe;fan screws;brass standoffs;thumbscrews;laptop M2.5;rubber mounts
Cooling:120mm fans;140 mm;92mm;40 mm;AM4 bracket;LGA1700 kit;pads 0.5mm;Noctua clips;fan splitters
mice & KB:mouse;mouse feet;dongles Logitech;receivers;keycaps;wrist rest;PS/2;Bluetooth dongle;KVM cable
Old tech:floppies;Zip disks;PCMCIA;ISA cards;IDE ribbon;Molex;serial cards;SCSI term.;Pentium
CPUs:LGA1151;LGA1155;AM4;AM3;Xeon;bent pins;coolers;delid stuff
PCIe cards:GPU;NIC;Wifi;HBA;USB 3.0;sound;capture;riser;low profile brkts
Home lab:NUC;mini PCs;Pi cluster;UPS cables;IPMI;spare PSU;SSD trays;labels;docs
WiFi & phone:antennas RP-SMA;pigtails;mesh node;old router;modem;DECT;SIM tools;SIM cards;VoIP
Gaming:PS5 pads;Xbox pads;Joy-Con sticks;Switch carts;HDMI 2.1;headset;thumb grips;batterys AA;dock
Power cords:C13 1.8m;C13 0.5m;C19;C5;C7;Y-split;24-pin ext;PCIe cables;modular Corsair
Printer (paper):toner BK;toner C;toner M;toner Y;ink 903;drum;labels;USB B;fuser
IT Helpdesk:loaner phones;Yubikeys;headsets;Webcams;Docks;HDMI dongles;Chargers 65W;RMA;E-waste
Mac things:MagSafe 2;MagSafe 3;Lightning;Thunderbolt 2;Pencil tips;AirPods tips;P5 pentalobe;old iPods;MiniDP
:ram;ssd;cables;fans;misc pc
CCTV:BNC balun;RJ45 couplers;12V DC tails;brackets;dome screws;PoE splitter;junction box;HDD purple;NVR mouse
Tools for IT:punch down;toner probe;RJ45 crimper;pass-thru plugs;stripper;label tape 12mm;POST card;ESD strap;compressed air
#car and motorcycle
Car stuff:Fuses;Bulbs;Wiper blades;Trim clips;Hose clamps;Oil filters;Spark plugs;Relays;Valve caps
FUSES AUTO:5A;7.5A;10A;15A;20A;25A;30A;40A maxi;fusible link
Bulbs:H1;H4;H7;H11;W5W;P21W;PY21W;T10 LED;festoon 36mm
Garage 1:brake pads;brake cleaner;caliper pins;rotor screws;bleeder nipples;copper washers;DOT 4;banjo bolts;grease
Moto:levers;grips;bar ends;foot pegs;clutch cable;throttle cable;chain links 520;sprocket nuts;mirrors
Motorcycle tools:tyre levers;chain breaker;valve shims;C-spanner;feeler;sync gauge;paddock hooks;torque T45;JIS bits
Carb parts:main jets;pilot jets;needles;float valves;o-rings carb;bowl gaskets;diaphragms;choke cable;air screws
Clips & trim:door panel clips;bumper clips;fender liner;push rivets;trim tools;badge tape;scrivets;hood pins
VW Golf:coil packs;injector seals;vacuum hose;triple square;VCDS;hose clip pliers;tdi parts;glow plugs;N75
Oil change:drain plugs;crush washers M14;filter wrench;filters;funnel;5W-30;rags;gloves;stickers
Tyres:plugs + rope;patches;valve stems;valve cores;TPMS;wheel weights;lug nuts;wheel locks;gauge
electrics car:ring terminals;Scotchloks;loom tape Tesa;relays 5 pin;fuse holders;butt connectors;bulb holders;dash cam cable;trailer plug 7
Trailer:13 pin plug;7 pin;light board;hitch pin;coupling lock;marker lights;reflectors;straps;ball cover
Body work:Bondo;spreaders;masking 3/4;clay bar;touch-up;polish pads;primer;seam sealer;rivets
Jeep parts:axle u-joint;skid bolts;soft top snaps;door pins;diff cover;winch shackle;ARB fitting;locknuts 1/2
Classic Mini:SU needles;points;condensers;rotor arms;dizzy caps;trunnion;grease gun;sill clips;Whitworth?
Scooter Vespa:variator rollers;belt;CDI;kick spring;bulbs 6V;cables;two stroke oil;NGK B7HS;mirror stems
detailing:microfiber;wax;tyre shine;glass cleaner;brushes;clay;ceramic coat;pads 5";vent sticks
Gaskets car:exhaust;intake;valve cover;thermostat;RTV black;RTV grey;copper spray;o-ring kit;manifold studs
Audio car:ISO harness;DIN keys;RCA;speaker adapters;amp fuse 60A;dash kit;antenna adaptor;mic;4 ga lugs
Dirt bike:spokes;rim lock;graphics;number plates;air filter oil;reeds;piston kit;clutch plates;kill switch
Lights & signals:brake bulbs 1157;1156 amber;194;9005;flasher relay;LED indicators;resistros 50W;H4 socket;gaskets
Car first aid etc.:tow eye;jump leads;triangle;vest;spare key;ice scraper;de-icer;warning lamp;blankets
Suspension:bushes;ball joint nuts;split pins;sway bar links;shock mounts;spring pads;castle nuts;cam bolts;dust boots
sensors etc:O2 sensor;ABS;MAF;crank sensor;coolant temp;IAC;knock;plugs only;OBD2 reader
#bicycle
Bike:Tubes;Tyre levers;Patch kits;Chain links;Brake pads;Cables;Spokes;Lights;Bearings
BIKE 1:tubes 700x25;tubes 700x32;tubes 26";tubes 29";tubes 20;valve ext.;Presta adapters;tubeless valves;sealant
Drivetrain:chain 8sp;chain 9 speed;chain 11s;quick links 10s;quick links 12;cassette lockring;chainring bolts;derailleur hanger;jockey wheels
Brakes:Shimano B01S;Avid BB7;V-brake pads;road pads;rotor bolts;olives & barbs;mineral oil;bleed kit;barrel adjusters
Cables bike:brake inner;shift inner;brake outer;shift outer;ferrules;crimp ends;cable donuts;noodles;housing cutter
Bike tools:cone wrenches;crank puller;BB tool;chain whip;pedal wrench;spoke key;chain breaker;5 Nm key;cassette tool
Cockpit:bar tape;bar plugs;grips;stem bolts;headset spacers;star nut;top cap;Garmin mount;bell
Wheels:spokes 260;spokes 264;spokes 292;nipples brass;nipples alu;rim tape 21mm;axle QR;thru axle 12;freehub pawls
Bearings bike:1/4" balls;3/16;5/32;6902;6802;headset 41.8;BB86;pedal brg;grease Park
Seat stuff:seatpost clamp;saddle clamp;dropper cable;shims 27.2;saddle bag;light bracket;reflector rear
MTB:tubeless plugs;Stan's;insert foam;axle spacers;fork seals;shock hardware;air can kit;pivot bolts;mudguard ties
e-bike:display;torque sensor;Bosch cover;charger port;magnet spoke;fuse 30A;controller;hall connectors;throttle
Cleats & shoes:SPD cleats;SPD-SL;Look Keo;cleat bolts;shims;toe spikes;Boa dial;pedal pins
Race day:CO2 16g;inflator;gels;number pins;tape;spare hanger;AXS battery;CR2032;chamois cream
Kids bikes:training wheels;tubes 16";tubes 12";tassels;bell;coaster arm clip;valve caps funny;stickers
Vintage bike:cotters 9.5;Campy bits;downtube shifters;toe clips;toe straps;Weinmann;French thread;freewheels;quill bolts
Cargo bike:panniers hooks;rack bolts M5;kickstand;belt cog;straps;rain cover snaps;child seat
Di2/AXS:Di2 wires;junction A;grommets;charger;coin cells;blip;e-tube tool
:patches;glue;levers;pump parts;multitool
Commuter:front light;rear light;USB leads;lock keys;frame pump hose;hi-viz;trouser clip;fender bolts;P clips
Bottom brackets:BSA;T47;PF30;square taper 110;Hollowtech;GXP;cups;wave washers;spacers 2.5
Suspension bike:tokens;lockout cable;volume spacer;fork oil 5wt;shock pump;rebound knob;bushings 22x8;crush washers
Lube shelf:wet lube;dry lube;chain wax;degreaser;carbon paste;anti-seize;brushes;rags;suspension fluid
gravel bike:Tubeless tape;Tyre boot;Bacon strips;valve cores;GRX pads;bar ends;cage bolts;bottle cages;bag straps
Shop drawer B:M5x12 bottle bolts;M6x18 stem;M8 crank bolts;self extracting;chainguard screws;rack stays;wingnuts axle;wahsers 10mm;axle nuts 3/8
#plumbing and hoses
Plumbing:Teflon tape;Washers;O-rings;Elbows 1/2;Tees 1/2;Couplings;Ball valves;Hose clamps;Shutoffs
COPPER:1/2 elbows;1/2 tees;1/2 caps;3/4 elbow;3/4 tee;3/4-1/2 reducer;unions;45s;street 90
15mm:15mm elbow;15mm tee;15 mm stop end;15mm coupler;22mm elbow;22-15 reducer;olives;inserts;isolation valve
PEX:crimp rings 1/2;crimp rings 3/4;pinch clamps;SharkBite;elbows PEX;manifold;plugs;cutters;go-no-go
Faucet repair:cartridges;aerators;stems;seats;packing;hex wrench;set screws;cone washers;escutcheons
Toilet:flapper;fill valve;wax ring;closet bolts;tank bolts;supply line;handle;shims;bolt caps
PVC:1/2 PVC elbow;3/4 PVC tee;caps;male adapter;female adapter;primer;cement;cross;1" slip
Drain:P-trap washers;slip nuts 1-1/2;tailpiece;strainer;stoppers;pop-up;putty;drain snake;hair catcher
Garden hose:Gardena;quick connect;hose washers;brass nozzle;splitters;hose mender;Y valve;tap adapter 3/4;end cap
Irrigation:drippers 2 L/h;drippers 4L/h;barbs 1/4;stakes;micro sprayers;punch;goof plugs;timer;solenoid valves
Pneumatics:4mm push fit;6mm push fit;8 mm push fit;tee 6mm;reducers 8-6;silencers;1/8 BSP;check valve;flow control
Hose clamps:8-12;10-16;12-22;16-27;20-32;25-40;50-70;ear clamps;spring clamps
Brass fittings:nipple 1/4;nipple 1/2;bushing 1/2x3/8;plug 1/4;hex coupling;compression 3/8;flare 3/8;flare nuts;ferrules
Gas:regulator;yellow teflon;flex line;leak spray;propane POL;BBQ hose;o-ring POL;orifice;jets
Rubber/gaskets:flat washers 1/2";flat 3/4";fibre washers;tap washers;dome;sheet rubber;cork;gasket paper;graphite rope
Aquarium:airline;check valves;air stones;suction cups;bulkhead;Y connector;ball valve 16/22;impeller;net clips
Pool:o-ring pump;test strips;plug winter;pressure gauge;skimmer screws;lube silicone;unions 1.5;salt cell;DPD tabs
Homebrew:airlocks;bungs;keg posts;ball lock;poppets;tri clamp 1.5;barbs 5/16;picnic tap;duotight
Heating:radiator key;bleed valve;TRV caps;thermostat;pump washers;expansion vessel;inhibitor;pipe clips 15;pipe clips 22
RV water:city inlet;pump strainer;winterize;anode rod;pex 1/2 sw.;vacuum breaker;dump valve seal;elbow drain;water filter
silicone tube:2x4;3x5;4x6;6x9;8x12;vinyl 1/4;vinyl 3/8;Tygon;zip ties
Sink & bath:sink clips;overflow;plug & chain;bath seal;shower hose washers;shower head;diverter;restrictor;silicone gun tip
RO filter:1/4 elbow;1/4 tee;quick clips;membranes;carbon;TDS meter;flow restrictor;faucet;needle valve
plumbers bag:PTFE;jointing comp.;Boss White;hemp;pipe slice 15;basin wrench;solder;flux;mat
Pipe thread 1/8-1:1/8 NPT;1/4 NPT;3/8 NPT;1/2 NPT;3/4 NPT;1 NPT;BSP odd;adapters NPT/BSP
#household electrics and lighting
Electrical:Wire nuts;Outlets;Switches;Cover plates;Electrical tape;Staples;Breakers;Romex clamps;Pigtails
WIRE NUTS:orange;yellow;red;blue;tan;green ground;waterproof;push-in 2;push-in 4
Switches & sockets:single pole;3-way;4 way;dimmers;GFCI;Decora;USB outlet;blank plates;box extenders
Fuses home:3A plug;5A plug;13A plug;10A D01;16A Diazed;25A;cartridge;Neozed caps;fuse wire
Light bulbs:E27;E14;GU10;G9;G4;MR16;B22;E12;GU5.3
LEDs home:warm white;cool white;dimmable;filament;strips 24V;drivers;profile clips;2700K;4000K
Junction:junction boxes;WAGO;glands M16;glands M20;blanks;din clips;terminals;earth sleeving;heatshrink
Lamp parts:lamp sockets;harps;finials;switches inline;cord brown;pull chains;shade rings;nipples 1/8 IP;candle covers
Elektro:Luster terminals;Dosenklemmen;Hohlwanddose;cable clips 7mm;cable clips 10;screws 3.2x25;blind cover;frame 2x
EU wiring:NYM clips;1.5 mm2;2.5 mm2;H07V-K;light switches;Schuko;RCD;MCB B16;phase tester
Doorbell:transformer 8V;bell wire;push buttons;chime;batteries A23;mounting tape;wedge
Smart lights:Hue bulbs;Hue remote;Ikea Tradfri;dimmer CR2032;strip connectors;bridge;motion;smart plugs
Ceiling:canopy screws;crossbars;hooks;fan pulls;fan capacitors;fan balance kit;glass knobs;swag hook;chain links
Alarm:door contacts;EOL resistors;PIR;siren;smoke 9V;CO;tamper;keypad;4-core
Extension leads:plugs;trailing sockets;flex 3 core;cord grips;timers;adaptors travel;reel;RCD plug
Low voltage:landscape conn.;12V transformer;lamp T5 wedge;photocell;keystone jack;speaker plate;coax F;Cat plates;bushing
Christmas lights:spare bulbs;fuses mini;clips gutter;clips shingle;controllers;adapters;stakes;C7;C9
Panel:breakers 15A;breakers 20A;tandem;AFCI;ground bar screws;knockout seals;labels;handle tie;240V 30A
Conduit:EMT connectors;EMT couplings;1/2 straps;LB cover;set screw;locknuts 3/4;bushings;flex 1/2;pull string
:bulbs;fuses;switches;cords;misc elec.
Track & recessed:track heads;can clips;trim rings;GU24 adapter;ballasts;starters S10;tube end caps;sockets G13
Fan/heater bits:thermal fuse;capacitors 5uF;thermostat;bimetal;knobs;blower wheel;elements;mica;cordset
appliance repair:oven bulb;dryer fuse;belt;igniter;water valve;door switch;lint seal;shelf clips;feet
Vintage light:Edison bulbs;cloth cord;bakelite plug;toggles brass;ceramic E27;ceiling rose;cleats;fuse porcelain
Outdoor elec:IP68 joints;IP44 plug;UF cable;floodlight;PIR sensor;ground stake;solar spikes;lamp gaskets;in-use cover
#adhesives, tapes, lubricants, chemicals
Glues:Super glue;Epoxy;Wood glue;Hot glue;UHU;Gorilla;Contact cement;Spray adhesive;Silicone
TAPE:masking;duct;electrical;double sided;packing;painters blue;kapton;copper;foil
Tapes 2:VHB 5952;gaffer black;gaffer white;Teflon;cloth 19mm;self-fusing;Scotch;anti slip;washi
Lubes:WD-40;Silicone spray;White lithium;3-in-One;PTFE dry;Super Lube;Graphite;Moly;Bike oil
Loctite:222;243;270;290;406;480;638;7063;7649
Threadlock etc.:blue 242;red 271;purple 222;retaining 609;pipe 567;anti-seize copper;anti-seize nickel;activator
Epoxies:JB Weld;JB Kwik;Milliput;Araldite;5 min;24 hr;mixing cups;stirrers;static mixers
Solvents:acetone;IPA 99%;mineral spirits;toluene;naphtha;brake clean;denatured alcohol;goo gone;paint thinner
SPRAY:primer grey;matte black;clear coat;galvanize;contact clean;plasti dip;rust converter;gloss white;cutting foam
Sealants:silicone clear;silicone white;Sikaflex 221;MS polymer;acrylic caulk;butyl;fire seal;nozzles;caps
Greases:red n tacky;bearing grease;dielectric;brake grease;marine;NLGI 2;grease gun cartridge;o-ring grease;krytox
CA glue:CA thin;CA medium;CA thick;kicker;debonder;tips;rubber CA;applicator
Paints:acrylics;enamels;Testors;Vallejo;Tamiya;spray caps;thinner;brushes 000;jars
Resin casting:part A;part B;pigments;mica;silicone mold;release;pipettes;UV resin;pressure pot seal
Dye & stain:Rit dye;leather dye;wood stain;ink;bluing;patina;gun blue;aniline
cleaners:glass;oven;simple green;bleach tabs;citric acid;vinegar;descaler;washing soda;oxalic
Raw chem.:borax;baking soda;copper sulfate;lye;salt;sulphur;alum;potash;KEEP LOCKED
Sticky stuff:glue dots;glue sticks 7mm;glue sticks 11;blu tack;mounting putty;magnets tape;velcro dots;foam tape 3 mm;stick feet
Bench 2 bottles:flux;IPA;oil;water;soap;loctite;paint pens;empty bottles;needle tips
Oils:10W-40;hydraulic;ATF;chain bar;2-stroke;gear 80W90;sewing machine;clock oil;compressor
Fillers:spackle;plaster of paris;wood putty oak;Bondo glazing;grout;crack filler;Polyfilla;sawdust;hardener
:glue;tape;lube;paint;cleaner
Fiberglass:cloth 4oz;mat;carbon 3k;peel ply;rollers;gelcoat;MEKP;west system pumps;microballoons
Electr. chem:contact cleaner;freeze spray;conformal;flux;ferric;dag graphite;antistatic;tuner spray;thermal
Tape rolls:6mm;12 mm;19mm;25mm;38mm;50 mm;reflective;hazard yellow;barricade
#RC models, drones, robotics
RC car:pinions;spurs;body clips;shock oil;shocks;diff gears;arms;wheels;tires
FPV:Props 5";Props 3";Motors 2207;ESC;FC F7;VTX;Antennas;XT60;Straps
DRONE PARTS:Mini 3 props;prop screws;gimbal;ND filters;landing gear;batteries;charger hub;arms;shells
Heli:main blades;tail blades;feather shaft;swash;links;ball links;tail boom;gears;servo horns
RC plane:servos 9g;horns;pushrods;hinges CA;clevises;control horns;prop adapters;wheels foam;covering
Servos:9g;MG90S;DS3218;mini;Dynamixel;horns;extension 15cm;extension 30 cm;tester
RC spares TRX4:links;axle parts;portal gears;bead locks;winch;light kit;hex 12mm;m3 kit;bumper
Receivers:ELRS 2.4;Crossfire;FrSky;Spektrum;Flysky;Futaba;binding plugs;tx sticks;TX battery
Pinions 48P:15T;17T;19T;21T;23T;25T;5mm bore;grub
Robot arm:brackets;servo discs;bearings F;grippers;base;springs;cable;M2 kit;spare teeth
Robotics club:motors;wheels;chassis;line sensors;ball casters;battery boxes;chain;hubs;omni wheels
FTC/FRC:REV hubs;HD hex;axles hex 1/2;sprockets #25;chain #25;Anderson;zip ties;VersaPlanetary;bumper nuts
VEX IQ:beams;pins 1x1;pins 2x2;axles;gears 36T;standoffs;conectors;rubber belts
Lego Technic:beams;pins black;axles;gears;liftarms;pulleys;motors;cables;panels
Slot cars:braids;guides;pinion 9T;crown gear;tyres F;tyres R;magnets;bulbs;axles 3/32
Model trains HO:rail joiners;track nails;couplers Kadee;wheelsets;decoders;DC motors;turnout;feeders;ballast
N scale:Peco;Kato unijoiner;couplers MT;figures;trees;signals;LEDs 0402;wheels
Tamiya:bevel gears;manual;decals;A parts;B parts;C parts;damper;motor 540;motor 380
Brushless:1103;1404;2204;2306;2806;bells;shafts;bullets 3.5;bullets 4mm
RC boat:props 2-blade;rudder;flex shaft;stuffing tube;dog drive;grease;water cooling;tape hatch;seals
Rocketry:igniters;motors A8;motors C6;chutes;shock cord;nose cones;launch lugs;wadding;centering rings
Whoop:65mm props;75 mm;canopies;1S batt;BT2.0;PH2.0;frames;0802 motors;grommets M2
Gimbal/video:action cam mounts;1/4 screws;dampers;HDMI flex;goggles foam;SD cards;lens caps;DVR;patch antenna
Rc misc.:bullets;deans;EC3;EC5;servo tape;antenna tubes;body reamer;prop balancer;glow plugs
Warhammer bench:bits;bases 25mm;bases 32mm;magnets 3x1;flock;static grass;heads;weapons;sprue goo
#general workshop, garage, misc drawers, numbers and rooms
:1;2;3;4;5;6;7;8;9
:A1;A2;A3;B1;B2;B3;C1;C2;C3
Boxes:1-10;11-20;21-30;31-40;41-50;51-60;61-70;71-80;81-99
:S;M;L;XL;XXL
Misc:misc;misc 2;misc small;misc big;junk;sort me;???;TODO;empty
JUNK DRAWER:keys;rubber bands;pens;batteries;tape;string;screws;receipts;who knows
Garage 2:Garden;Bike;Car;Paint;Electrical;Plumbing;Camping;Sports;Xmas
Basement:Box 1;Box 2;Box 3;Box 4;Box 5;Box 6
Workshop north:screws;nuts;bolts;washers;nails;anchors;hooks;springs;misc
Bench right:pens & markers;rulers;labels;notebooks;stapler;glue sticks;scissors;stamps;tacks
Cab 5:tools;bits;blades;sandpaper;glue;tape;oil;rags;gloves
Label maker:6mm tape;9mm;12mm white;12mm yellow;24mm;Brother TZe;Dymo;batteries;blank inserts
PPE:safety glasses;ear defenders;dust masks;respirator P100;gloves L;gloves XL;knee pads;plasters;sunscreen
Shed:twine;plant ties;secateurs;seeds;hose bits;mower blade;trimmer line 2.4;slug tape;bird feeder
Rope & rigging:paracord;carabiners;shackles;S-hooks;thimbles;wire clamps 1/8;bungee;ratchet straps;pulleys
Keys/locks:padlocks;spare keys;key rings;key tags;cylinders;lock picks;combo locks;strike plates;latch screws
Storage unit C:inbox;outbox;repair;parts wanted;returns;donate;sell on ebay;keep;scrap
Shop 3 wall:AA;AB;AC;BA;BB;BC;CA;CB;CC
Hardware wall:01;02;03;04;05;06;07;08;09
Row A:A-01;A-02;A-03;A-04;A-05;A-06;A-07;A-08
Left / right:top left;top right;mid left;mid right;bottom L;bottom R;spare;not used
Projects:Clock;Synth;Weather station;Lamp;Robot;CNC;Kitchen reno;Gifts;Unfinished
Maintenance room:filters;belts A32;belts A40;light tubes;door closers;caster wheels;signs;lockout tags;keys bldg 2
Dad's workshop:good screws;ok screws;dads bits;DO NOT TOUCH;string too short;old hinges;brass;tobacco tins;radio parts
Makerspace:Laser lenses;Vinyl cutter;Sewing;Lost & found;Member A-F;Member G-M;Member N-Z;Consumables;Broken
Machine shop office:job tickets;drawings;inserts new;inserts used;ISO docs;stamps;visitors badges;petty cash;coffee
Van stock:Bin 1 fixings;Bin 2 clips;Bin 3 sealant;Bin 4 cable;Bin 5 bits;tests;spare fuse;customer keys;rubbish
fasteners assorted:asst nuts;asst washers;asst bolts;galv. stuff;SS assy;hardware misc.;plastic bits;brackets;feet
Small Parts #4:clips;springs;washers;o-rings;pins;caps;knobs;feet;wheels
year boxes:2021;2022;2023;2024;2025;2026;older
Mon-Fri:Mon;Tue;Wed;Thu;Fri;Weekend
#office and stationery
Office:Printer paper A4;Envelopes;Staples & stapler;Paper clips;Pens;Sticky notes
Desk left:chargers;notebooks;post-its;pens + pencils;gum
Desk right:Taxes 2023;Receipts;Stamps & envelopes;Business cards;Misc
:rubber bands;binder clips;thumbtacks;paperclips;push pins
Stationery:Card stock;Labels;Correction tape;Glue sticks;Highlighters;Erasers
OFFICE SUPPLIES:TONER;LABEL MAKER;STAPLES 26/6;SCISSORS;TAPE;PENS
Under desk:laminating pouches;hole punch;ring binders;index cards 3x5;dividers A-Z
Home office:Passwords (ha ha);Printer ink;USB sticks;Letter opener;Paperclips small;Paperclips BIG
Reception:Visitor badges;Lanyards;Sign-in sheets;Keys;Mints
Mail station:bubble mailers;packing tape;shipping labels;return address stamps;postage
Bills:Payed;To pay;Overdue!!;Ask Dad
Inbox:Archive;Waiting for reply;This week;Today;Urgent
Study:Legal pads;Graph paper;Carbon paper;Tracing paper;Ruler, compass, protractor
HR:Contracts;Onboarding;Time sheets;Expense forms;Blank forms
Drawer unit 1:DYMO tapes;Batteries AA/AAA;Calculator;Magnets;Whiteboard markers;Dry erase
Marketing:Flyers;Stickers;Tote bags;Name tags;Roll-up spares
Printer stand:Photo paper 4x6;Glossy A3;Black XL;Cyan, Magenta, Yellow;Cleaning sheets
Work from home:headset;webcam;hdmi cables;mouse + mousepad;snacks
Accounting:2019-2021;2022;2023;2024;2025
Meeting room:Remote & clicker;Extension cords;Markers;Magnets;Adapters (Mac)
Supplies:Hanging folders;Manila folders;Tabs;Sheet protectors;Reinforcement rings
My desk:secret candy;planner stickers;washi;fineliners;to do
Letters:wax seals;fancy paper;plain envelopes C6;window envelopes DL;airmail
Stamps:Paid stamp;Date stamp;Ink pads;Custom logo;Refill ink
My desk:DO NOT TOUCH;Stapler (mine!);Tea bags;Nail file;Spare tie
Small stuff:brads;bulldog clips;treasury tags;drawing pins;blu tack;elastic bands
Filing:S-Z;M-R;G-L;A-F
:Notepads;memo cubes;pen refills;sharpies;tippex;pencil leads
#pens, pencils and drawing
Pens:Fountain pens;Gel pens;Ballpoints;Fineliners;Rollerball;Refills
Pencils:6B-9B;2B-5B;HB, F, H;2H-6H;Sharpeners
Ink:Bottled ink blue;Bottled ink black;Shimmer inks;Cartridges;Converters;Syringes
Markers:Warm grey;Cool grey;Skin tones;Blues;Greens;Reds
Copics:E;YR;Y-YG;G-BG;B-BV;V-RV;C / W / N
Drawing:Charcoal;Blending stumps;Kneaded erasers;Graphite sticks;Fixative;Sketchbooks A5
Colored pencils:Browns;Purples;Blues;Greens;Yellows;Oranges;Reds
Calligraphy:Nibs;Nib holders;Brush pens;Gouache;Practice pads;Gum arabic
Fountain pens:Lamy;Pilot;TWSBI;Vintage Parker;Needs repair;Ink samples
Prismacolor:900-929;930-989;990-1099;blender pencils;doubles
Comic:Micron 005-01;Micron 02-05;Micron 08 / Brush;White gel;Blue lead;T-square
sketch stuff:pastel pencils;water brush;woodless graphite;mechanical 0.5;mechancial 0.7;leads
Mechanical pencils:0.3;0.5;0.7;0.9;2 mm clutch;Erasers
Lefty:smudge guard glove;fast dry pens;left hand scissors;ruler lefty
Felt tips:working;almost dead;dead (why keep these)
Art desk:Stencils;French curves;Lightbox;Tracing pads;Masking fluid;Tortillons
:chalk;oil pastels;soft pastels;crayons;chalk markers
Lettering:Tombow pastel;Tombow bright;Chisel tip;Bullet tip;Guard sheets
Highlighters:pink;yellow;mint;orange;stabilo swing cool
POSCA:PC-1M;PC-3M;PC-5M;PC-8K;PC-17K;Spare tips
Pencil cabinet:Faber-Castell 9000;Caran d'Ache;Derwent Inktense;Polychromos;Stubs
Drafting:Rapidograph 0.18;Rapidograph 0.25;Rapidograph 0.35-0.50;Set squares;Scale ruler;Compass leads
Pen drawer:good pens;bad pens;hotel pens;pens that skip
Manga:Screentone;G-pen;Maru nib;Bokuju ink;White-out;Bristol board
Life drawing:sanguine;conte black;conte white;vine charcoal;chamois;clips
#school and classroom
Classroom:Glue sticks;Scissors;Crayons;Pencils;Erasers;Rulers
Room 12:Monday;Tuesday;Wednesday;Thursday;Friday
Teacher:Stickers & rewards;Late notes;Hall passes;Red pens;Chalk;Confiscated
Math corner:Fraction tiles;Base ten blocks;Counters;Dice;Number lines;Pattern blocks
ABC:U-Z;P-T;K-O;F-J;A-E
Phonics:Vowels;Consonants;Blends;Digraphs;Sight words;Silent e
Homework:Math;English;Science;Geography;History;Done
Reading:Level 1;Level 2;Level 3;Bookmarks;Magnetic letters
Science kit:Magnets;Lenses;Thermometers;Litmus paper;Petri dishes;Wires + bulbs
Copies:Extra worksheets;To grade;Graded;To copy;Sub plans
Kindergarten:play dough tools;pom poms;pipe cleaners;googly eyes;safety scissors;bandaids
Table groups:Red team;Blue team;Green team;Yellow team
MONTESSORI:Pink tower cards;Sandpaper letters;Movable alphabet;Golden beads;Spindles;Buttons & laces
Geography:Flags;Map pins;Compasses;Atlases mini;Globe parts
Art class:Period 1;Period 2;Period 4;Period 6;Unclaimed
School stuff:lunch cards;calculator;report cards;school photos;diplomas
Exam prep:Flashcards French;Flashcards bio;Formulas;Past papers;Highlighters
Homeschool:Cuisenaire rods;Handwriting;Nature journal;Geoboards + bands;Clock & money;Prizes
Lost & found:mittens;hair ties;water bottle lids;mystery key;teeth?!
Special ed:Fidgets;Visual cards;Timers;Noise ear plugs;Chewies;Tokens
Backpack station:Folders;Lunch cards;Grandpa's glasses;permission slips;bus pass
Spanish:Verbos;Sustantivos;Colores;Numeros 1-100;Comida
Chemistry teacher:Molecule kit C;Molecule kit H;Bonds;Goggles straps;Safety labels
Year 5:Spelling Set A;Spelling Set B;Times tables;Whiteboard pens;Protractors;Pritt Stick
Music room:Mallets;Egg shakers;Recorders;Triangle beaters;Kazoo;Rhythm cards
University:Thesis notes;Lab book;Student ID;Old exams;Coffee money
#kids and toys
LEGO:Plates;Bricks 2x4;Bricks 2x2;Slopes;Minifigs;Wheels
LEGO Technic:Beams;Pins black;Pins blue;Axles;Gears;Panels;Motors
Lego small:1x1 round;1x1 tiles;cheese slopes;clips + bars;transparent;flowers & plants
Minifig parts:Heads;Hair + hats;Torsos;Legs;Weapons;Capes;Accessories
Bricks by color:Black;Grey;White;Red;Yellow;Green;Blue;Tan
:hinges;brackets;SNOT bricks;jumpers;turntables;doors and windows;fences
Doll stuff:Barbie shoes;Barbie dresses;Hair clips;Slime;Stickers;Secret!!
Toy cars:Hot Wheels;Matchbox;Tow truck + police;Monster trucks;Track pieces;Launchers
Playroom:Duplo;Playmobil knights;Play food;Puzzles;Marbles;Finger puppets
Dollhouse:Living room;Kitchen;Bathroom;Bedroom;Family;Tiny food
Dinosaurs:T-Rex;Triceratops;Raptors;Flying ones;Eggs;Broken legs
Schleich:Horses;Cows, pigs, sheep;Wild animals;Fences;Riders;Hay
Sylvanian Families:Rabbits;Bears;Cats;Babies;Furniture;Clothes
Action figures:Star Wars;Marvel;TMNT;Weapons;Stands;Loose arms
Baby:pacifiers;bibs;socks 0-3 M;teethers;thermometer;nail scissors
My Little Pony:ponies;brushes;crowns;wings;cutie mark stickers
Nerf:Elite darts;Mega darts;Rival balls;Magazines;Springs
Brio:Curved track;Straight track;Switches;Bridges;Magnet trains;Little people
Fidget box:Pop its;Spinners;Squishys;Tangle;Kinetic sand;Slime (DRY!)
American Girl:shoes;glasses;tops;skirts + pants;hair brushes;pets
Bath toys:Ducks;Boats;Squirters;Foam letters;Bath crayons
LEGO sets:City;Ninjago;Friends;Harry Potter;Instructions A-M;Instructions N-Z
Kids craft:beads;stamps;glitter;foam stickers;washable paint
Princess drawer:tiaras;wands;rings;necklaces;nail stickers;fairy dust
Party favors:Bouncy balls;Whistles;Temporary tattoos;Yo-yos;Mini erasers;Balloons
Beyblades:Launchers;Tops;Discs;Drivers;Broken ones
K'nex:Rods white;Rods blue;Rods yellow;Connectors;Wheels + tires;Chain links
Tonie box:Songs;Fairy tales;Bedtime;Charger;English ones
Kids treasures:baby teeth;shells;Pokemon coins;pocket money;walkie talkies
#board games, cards, miniatures and wargaming paint
Board games:Dice;Meeples;Coins;Wooden cubes;Sand timers;Spare pawns
MTG:White;Blue;Black;Red;Green;Colorless;Lands;Tokens
Magic commons:Artifacts;Multicolor;Rares;Foils;To sell;Trade binder extras
Pokemon:Grass;Fire;Water;Lightning;Psychic;Energy;Trainers
Dice:d4;d6;d8;d10 / d%;d12;d20;Metal sets
Citadel:Base;Layer;Shade;Contrast;Technical;Dry
Vallejo:Model Color 001-070;Model Color 071-140;Game Color;Metal Color;Washes;Primers
Warhammer bits:Space Marine arms;Heads;Bolters;Backpacks;Shoulder pads;Purity seals;Bases 32mm
Hobby desk:green stuff;pin vise;super glue;sprue cutters;files;static grass
Bases:25 mm;28.5 mm;32 mm;40 mm;60 mm +;Square 20mm;Ovals
D&D:Goblins;Undead;Dragons (small);Heroes;Townsfolk;Condition rings;Initiative cards
Orks:Boyz;Nobz;Gretchin;Choppas;Shootas;Dakka!!!
Terrain:Flock;Tufts;Cork;Snow;Skulls;Barrels & crates
Catan:Roads;Settlements;Cities;Resource cards;Number chips;5-6 player exp.
Card sleeves:Standard;Mini Euro;Tarot;Dragon Shield matte;Inner sleeves;Deck boxes
Yu-Gi-Oh:Monsters;Spells;Traps;Extra Deck;Staples;Bulk
Poker:Chips 5;Chips 25;Chips 100;Chips 500;Dealer button;Card decks
Gloomhaven:Monster standees A-F;Standees G-Z;Map tiles;Item cards;Damage tokens;Locked classes
Puzzles:Edges;Sky;Faces;Missing pieces?;Glue
Chess club:Clocks;Extra queens;Score sheets;Travel set;Checkers
Wingspan:eggs;food tokens;bird cards;goal tiles;swift start
Paint rack 2:Reds & pinks;Oranges/yellows;Bone + leather;Flesh;Metallics;Inks
Scale models:1/72 planes;1/35 tanks;Decals;Clear parts;PE brass;Tamiya acrylics;Sprue leftovers
Airbrush:Needles 0.2;Needles 0.4;Nozzles;Thinner;Flow improver;Cleaner
Game night:Uno;Dominoes;Mahjong tiles;Cribbage pegs;Rook;Score pads;Pencils
Blood Bowl:Orcs;Humans;Skaven;Blockers;Balls;Turn markers
Arkham Horror:Guardian;Seeker;Rogue;Mystic;Survivor;Neutral;Weaknesses
X-Wing:Rebels;Imperials;Scum;Maneuver dials;Flight stands;Templates
Pile of shame:unbuilt;unpainted;primed;wip;DONE (empty)
#painting and art supplies
Watercolor:Half pans;Full pans;Tubes warm;Tubes cool;Masking tape;Salt + sponge
Acrylics:Titanium White;Mars Black;Earth tones;Cadmiums;Phthalo blue/green;Mediums;Gesso
Oils:Whites;Umbers & siennas;Alizarin;Ultramarine, Cobalt;Linseed oil;Palette knives
Brushes:Flat 1/2";Flat 1";Round 0-4;Round 6-12;Fan;Liner;Filbert
Paint:craft paint red;craft paint blue;craft paint neutrals;glitter paint;puffy paint;fabric paint
Studio:Rags;Gloves;Canvas pliers;Tacks;Hanging wire;D-rings;Varnish
Art room:Tempera;Finger paint;Roller sponges;Smocks;Palette cups;Color wheel
Printmaking:Lino cutters;Lino blocks;Brayers;Barens;Speedball ink;Registration pins
Gouache:Primary;Secondary;Neutrals;Opera pink;White x 5;empty tubes
Pouring:Silicone oil;Floetrol;Cups;Sticks;Pigment powder;Torch
Brush cleaning:soap;turpentine (no flame);jars;brush guards;mink oil
Paint By Numbers:1-10;11-20;21-30;31+;Frames
Gold leaf:Loose leaf;Size/adhesive;Copper leaf;Burnisher;Soft mop brush
Rock painting:dotting tools;paint pens;sealer;smooth pebbles;ladybugs WIP
Pigments:Ochre;Lapis;Malachite;Vermilion;Bone black;Binder
Diamond painting:150-420;422-720;721-977;3000s;wax;pens + trays
Spray cans:caps skinny;caps fat;gloves;respirator filters;adapters
Diamond drills AB:DMC 310;DMC 321;DMC 666;B5200;unlabeled
Encaustic:beeswax medium;damar resin;tinted wax;heat gun tips;scrapers
Mixed media:Modeling paste;Crackle;Gel plates;Collage bits;Mod Podge;Old book pages
Face paint:white + black;brights;metallic;sponges;stencils butterflies;bling
:sepia ink;india ink;dip pens;brush rest;paper stumps
Tole painting:patterns;transfer paper;base coat brushes;antiquing;roosters
#sewing, fabric and embroidery
Sewing:Pins;Needles;Bobbins;Thread;Zippers;Buttons;Elastic
Sewing room:bias tape;interfacing;snaps;hook & eye;velcro;seam rippers
Thread:Black + white;Reds;Blues;Greens;Browns;Neon;Serger cones
Buttons:2 hole;4 hole;Shank;Wood;Pearl;Coat buttons;Baby ducks
Embroidery floss:1-300;301-500;501-799;800-999;3000-3866;Metallic;Variegated
Machine:Presser feet;Walking foot;Bobbins class 15;Oil & brush;Manual;Light bulb
Needles:Universal 80/12;Universal 90/14;Jeans 100/16;Stretch 75/11;Leather;Twin;Hand
Quilting:Fat quarters;Jelly rolls;2.5" squares;Templates;Rotary blades 45mm;Basting pins;Binding clips
Mum's sewing box:darning wool;press studs;hem tape;tailor's chalk;tape measure;thimbles
Zippers:4";7" - 9";12-14 in;22" invisible;Separating;Zipper pulls
Cross stitch:Aida 14;Aida 16/18;Evenweave;Hoops 4-6";Kits;Finished;Someday
Ribbons:Satin 1/4";Satin 1";Grosgrain;Velvet;Lace;Ric rac;Christmas
fabric scraps:cotton prints;solids;felt;fleece;denim;silk (hands off)
Bag making:Magnetic snaps;D rings 1";Swivel clips;Purse feet;Webbing;Rivets
Bra making:underwires;sliders + rings;powermesh;picot elastic;hooks 3 row
Elastic:1/4 inch;3/8 inch;1 inch black;Round cord;Fold-over;Swim
Notions:Hem gauge;Fray check;Beeswax;Point turner;Bodkin;Loop turner;Awl
Mending:iron-on patches;knee patches;sashiko thread;darning egg;shirt buttons;missing buttons
Cosplay:worbla scraps;grommets;EVA foam bits;wig caps;con badges;LEDs
Patterns:Tops;Dresses;Skirts/Pants;Kids 2-8;Men;Vintage 50s
Singer:Shuttle;Belts;Buttonholer;Low shank feet;Bobbin case;??
Ruler drawer:curved ruler;yardstick;seam gauge;cutting mats;fabric shears NOT FOR PAPER
Hand embroidery:Perle cotton 5;Perle 8;Crewel wool;Goldwork;Stabilizer;Transfer pens
Upholstery:curved needles;tacks;piping cord;button kits;webbing stretcher;burlap
Doll clothes:tiny snaps;tiny buttons 6mm;mini zippers;doll patterns;doll hats
#knitting, crochet and yarn
Knitting:DPNs;Circulars;Straights;Stitch markers;Row counters;Cable needles
Yarn:Lace;Fingering;Sport / DK;Worsted;Aran;Bulky;Leftovers
Crochet hooks:0.75-1.75;2 mm - 3 mm;3.5 - 4.5;5.0 - 6.5;8, 9, 10;Tunisian
Circular needles:US 1-3;US 4-6;US 7-9;US 10-11;16" cables;24-32" cables;40"
yarn stash:sock yarn;mohair;cotton;acrylic;alpaca;WIPs;UFOs
Amigurumi:safety eyes 6mm;safety eyes 8-10 mm;noses;poly pellets;rattles;whiskers
Granny's wool:brown;oatmeal;moss green;mustard;scratchy
Sock drawer (yarn):singles waiting for a mate;heel reinforcement;blockers;toe up;self striping
Spinning:Roving;Drop spindles;Bobbins;Niddy noddy;Hand carders;Orifice hook
Weaving:Warp;Weft;Shuttles;Heddles;Fringe twister;Tapestry bobbins
Macrame:Cord 3mm;Cord 5mm;Wood beads;Rings;Driftwood;Fringe comb
Knit kit:tapestry needles;scissors;pom pom makers;T-pins;blocking wires;swatches
Sheep to shawl:Merino;Shetland;BFL;Corriedale;Silk hankies;Dye pots notes
Crochet:Doilies;Granny squares;Thread size 10;Thread size 20-40;Edging;Tangled mess
Dyeing:Acid dyes;Citric acid;Vinegar;Madder;Indigo;Gloves + masks
Loom knitting:Peg loom small;Hook tools;Rainbow loom bands;I-cord maker;Hats to finish
Needle felting:Needles 36;Needles 38 star;Needles 40-42;Foam pads;Finger guards;Core wool;Animals
Interchangeables:ChiaoGoo tips S;ChiaoGoo tips L;Addi Click;Cables red;End caps;Tightening keys
Machine knit:latch needles;claw weights;transfer tools;ravel cord;sponge bar
Yarn by color:naturals;pinks;purples;teal & turquoise;gray, charcoal;rainbow
#beads and jewelry making
Bead cabinet:11/0 seed;8/0 seed;6/0 seed;Delicas;Bugles;Tila;Superduo
Beads:glass;wood;bone & horn;crystal;pony beads;letters
Findings:Jump rings 4 mm;Jump rings 6mm;Lobster clasps;Toggle clasps;Crimps;Ear wires;Headpins
Jewelry:Rings;Earrings;Bracelets;Necklaces;Brooches;Broken / fix
Charms:hearts;stars;animals;letters A-M;letters N-Z;sea stuff
Wire:18 ga;20 ga;22 ga;24-26 ga;28 ga;Memory wire;Tigertail
Stones:Turquoise;Amethyst;Rose quartz;Lapis lazuli;Tiger eye;Onyx;Chips
Seed beads:matte;opaque;silver lined;AB / rainbow;Czech mix;spilled + swept up
Silversmith:Solder easy;Solder medium;Solder hard;Bezel wire;Flux;Sheet 24g;Scrap silver
Swarovski:3 mm bicone;4 mm bicone;6mm;Flatbacks ss16;Flatbacks ss20;Rivoli;Drops
Chains:Rolo;Figaro;Ball chain;Curb;Extenders;Gold plated;Stainless
Pearls:Freshwater;Glass pearls 4mm;6 mm ivory;8 mm;Baroque;Knotting cord
Bracelets:stretch cord 0.7;stretch cord 1.0;bead stoppers;elephant charms;finished S;finished M/L
Clay earrings:cutters;posts;ear nuts;acetone;blanks round;blanks arch;packaging
Jewellery box:everyday;gold;silver;Grandma's;studs without backs;watches
Tools:flush cutters;round nose;chain nose;crimpers;mandrel;tweezers;bead reamer
Craft fair:earring cards;price tags;velvet bags;gift boxes;Square reader;float
Cabochons:10 mm;12 mm;18x25;Oval;Glass domes;Bezel trays;Goldstone
Hama beads:white;black;red/pink;blue/green;neon;ironing paper;pegboards
Lampwork:Effetre rods;Frit;Mandrels;Bead release;Didymium glasses;Murrini;Cracked
Viking knit:allen key;draw plate;copper 26g;silver filled;end cones
Prayer beads:rudraksha;mala 108;tassels;rosary crosses;centerpieces;olive wood
Friendship bracelets:Floss brights;Floss pastels;Clips;Alphabet white;Alphabet neon;Smiley beads
Bead mix:random;more random;tiny;huge ones;do not mix!
#paper craft, stamps, scrapbooking
Craft room:Cardstock white;Cardstock kraft;Glitter paper;Vellum;Envelopes A2;Envelopes A7;Scraps
Scrapbooking:Die cuts;Brads & eyelets;Photo corners;Chipboard letters;Washi tape;Journaling cards;Foam squares
Stamps:Birthday;Thank you;Sympathy;Baby;Christmas;Florals;Alphabet sets
Ink pads:Distress Oxide;Memento;VersaMark;StazOn;Archival Black;Re-inkers
Cardmaking:blank cards;envelopes;ribbon bits;rhinestones;sentiments;embossing powder;finished cards
Cricut:Blades;Mats 12x12;Vinyl permanent;Vinyl removable;HTV;Weeding tools;Transfer tape;Pens
Silhouette:Cameo blades;test cuts;sticker paper;iron on;holographic;spatula + scraper
Paper punches:circles 1" - 2";scallop;corner rounder;butterflies;snowflake;border punches;tag punch
Origami:7.5 cm;15 cm;24 cm;Foil;Washi/Chiyogami;Cranes (412 so far);Bone folder
Washi tape:solid;floral;gold foil;holiday;skinny 5mm;wide;Japanese ones
Quilling:Strips 3mm;Strips 5 mm;Slotted tools;Combs;Coils;Earring hooks;Fringe
Dies:Alphabet;Nested circles;Nested rectangles;Leaves;Edges;Shadow box;Magnetic sheets
Bookbinding:Waxed linen thread;Awls;Book cloth;Headbands;PVA;Signatures (folded);End papers
Bullet journal:Stencils;Mildliners;Sticker sheets;Washi samples;Dotted inserts;Page flags;Monthly covers
Stickers:Planner;Letters + numbers;Kawaii;Vinyl laptop;Vintage;Puffy;Kids can use these
Memory album:2008-2012;2013-2015;2016-2018;2019+;Tickets & maps;Negatives;Doubles
Junk journal:lace scraps;old postcards;book pages;tea dyed;postage;keys & charms;tags;ephemera
Card making stuff:A2 bases;layering panels;sequins;enamel dots;twine;acetat;dbl sided tape
Stamping blocks:block A-D;block E-H;wood mounted;cling;MISTI;stamp cleaner;practice paper
Embellishments:buttons;bows;pearls;wood veneer;puffy hearts;sequin mixes;charms;brads
Glitter:chunky;fine;iridescent;red/green;silver, gold;glitter glue;vacuum after use!
Paper cabinet:6x6 pads;8.5 x 11;12x12;tissue;crepe;mulberry;handmade;felt sheets
Wrapping station:gift tags;ribbon curling;bows;tissue paper;twine;scotch tape;gift bags small
Adhesives:glue dots;tape runner;foam tape;liquid glue;spray;ATG refills;magnets
Pop-ups:templates;tabs;acetate;hinges;scoring board;test folds
Invitation supplies:belly bands;wax beads;monogram stamps;envelopes navy;liners;RSVP cards;samples
#leather, candles, soap, resin and other crafts
Leather:Snaps;Rivets;Buckles;Edge paint;Beveler;Stitching chisels;Waxed thread;Scraps
Leatherwork:Veg tan offcuts;Chrome tan;Belt blanks;Conchos;Neatsfoot oil;Dye brown;Dye black;Stamps
Candle making:Wicks CD-10;Wicks ECO;Tins 4oz;Fragrance oils;Dye chips;Wick stickers;Warning labels
Wax melts:clamshells;soy flakes;vanilla;pine;citrus;scent strips;pouring jugs
Soap:Lye (DANGER);Coconut oil;Shea butter;Molds;Micas;Essential oils;Soap stamps;Curing
Bath bombs:Citric acid;Baking soda;Epsom salt;Molds 2.5";Shrink wrap;Dried petals
Resin:Part A;Part B;Cups + sticks;Silicone molds;Pigments;Glitter/flakes;Sanding;Failed pours
UV resin:lamp;bezels;dried flowers;keychain rings;bubbles tool;nail foils;tack cloth
Polymer clay:Sculpey white;Fimo colors;Pasta machine;Cutters;Canes;Texture sheets;Armature wire;Glaze
Pottery:Underglaze;Loop tools;Sponges;Ribs;Wire cutter;Cones 05/06;Cones 5-6;Kiln wash;Handles
Mosaic:tesserae blue;tesserae red;smalti;grout;nippers;mesh;broken plates
Stained glass:Copper foil;Lead came;Solder 60/40;Flux;Grozing pliers;Jump rings;Patina;Glass nuggets
Shrink art:Shrinky Dinks;Keyrings;Pin backs;Magnets;Punches;Parchment
Floral:Floral tape;Stem wire;Oasis;Corsage pins;Berries;Preserved moss;Ribbon;Pearl pins
Wreaths:pine cones;bells;pipe cleaners;burlap bows;picks;zip ties;hot glue sticks
Basket weaving:round reed;flat reed;spokes;dye;clothespins;handles;raffia
Dollhouse 1/12 scale:Lamps;Books;Food;Hinges;Wallpaper;Flooring;Tiny tools;Plants
Terrarium:moss;gravel;charcoal;figures;long tweezers;mister;corks;air plants
Wood burning:Pyrography tips;Blanks;Coasters;Transfer;Sandpaper;Oil;Test pieces
Keychains:split rings;swivel hooks;tassels;acrylic blanks;paracord;wrist straps;cards
Glue:Hot glue mini;Hot glue big;E6000;Mod Podge;Tacky;Superglue;Wood glue;Fabric glue
Crafts misc.:googly eyes;feathers;pom-poms;popsicle sticks;felt balls;corks;shells;bells
Scale basketry & caning:cane medium;cane fine;pegs;spline;caning tools;old seat
Paracord:550 black;550 camo;Neon;Buckles 5/8";Shackles;Fids;Lighter;Beads skulls
Model boats:planking pins;rigging thread;deadeyes;brass nails;sails;cannons;paint
Whittling:strops;blocks basswood;finger guards;stains;eyes;gnomes;band-aids
#kitchen, spices, baking, tea and coffee
Kitchen:Forks;Knives;Spoons;Gadgets;Dish towels;Foil & wrap;Junk
Spices:Paprika;Cumin;Turmeric;Oregano;Basil;Thyme;Cinnamon;Nutmeg
Spice rack:Allspice;Bay leaves;Cardamom;Cayenne;Cloves;Coriander;Curry;Dill;Fennel
More spices:Garlic powder;Ginger;Marjoram;Mustard seed;Onion powder;Pepper;Rosemary;Saffron;Sage
Indian:Garam masala;Mustard seeds;Fenugreek;Asafoetida;Chilli powder;Amchur;Curry leaves
Asian cooking:Star anise;Szechuan pepper;Nori;Sesame;Dashi;Chopsticks;Five spice;Rice paper
Baking:Cookie cutters;Piping tips;Sprinkles;Cupcake liners;Food coloring;Birthday candles;Vanilla
Cake decorating:Fondant tools;Tips 1-12;Tips 1M, 2D;Gel colors;Edible glitter;Couplers;Dowels;Toppers
Cookie cutters:Christmas;Easter;Halloween;Animals;Hearts;Numbers;Letters;Round
Tea:Earl Grey;English Breakfast;Green;Chamomile;Peppermint;Rooibos;Oolong;Tea balls
TEA!:black;white;herbal;fruity;sleepy time;matcha;gifted, never opened;expired 2017
Coffee:Espresso pods;Decaf;Filters #4;Beans;Sugar;Creamer;Stir sticks;Descaler
Coffee bar:Nespresso Lungo;Nespresso Ristretto;Vanilla;Syrup pumps;AeroPress filters;V60 filters;Scales;Tamper
Coffee station (office):sweeteners;brown sugar;stirrers;oat milk;mugs of shame;cookies
Utensils:Whisks;Spatulas;Ladles;Tongs;Peelers;Measuring spoons;Measuring cups;Can openers
Kitchen junk:Twist ties;Bag clips;Rubber bands;Soy sauce packets;Takeout menus;Corn holders;Birthday candles
Knives:Paring;Bread;Steak;Santoku;Sharpening steel;Blade guards
Pantry drawer:Yeast;Gelatin;Baking powder;Cornstarch;Bouillon cubes;Dried mushrooms;Jell-O
Bar:Corkscrew;Bottle stoppers;Bitters;Cocktail picks;Coasters;Jigger;Umbrellas;Straws
Lids:Tupperware small;Tupperware LARGE;Mason jar rings;Mason jar seals;No match;Pot lids
Sous vide & BBQ:Skewers;Meat thermometer;Injector;Rubs;Wood chips;Butcher twine;Grill brushes
Canning:Bands;Lids regular;Lids wide mouth;Pectin;Pickling salt;Labels;Jar lifter;Funnel
Bread:lames;proofing cloth;dough scraper;diastatic malt;seeds;parchment;sourdough starter
Snacks:Granola bars;Chips;Nuts;Dark chocolate;Gum + mints;Mom's hidden chocolate
Salt:Kosher;Maldon;Pink Himalayan;Smoked;Celery salt;Fleur de sel
Kids snacks:Fruit leather;Raisins;Crackers;Cheese sticks;Goldfish;Lunchbox notes;Straws
Cutlery:teaspoons;tablespoons;salad forks;dinner knives;serving;good silver;plastic
Vitamins & tea:Vit C;Honey sticks;Ginger tea;Lemon;Cough drops;Echinacea
Sweet:chocolate chips;coconut;marshmallows;candy melts;powdered sugar;sprinkles xmas;nonpareils
Pasta tools:cutters;ravioli stamp;gnocchi board;drying rack pegs;garlic press;zester;egg slicer
Appliance parts:Blender gasket;Mixer hooks;Food processor discs;Instant Pot rings;Manuals;Dishwasher clips;???
#bathroom, makeup, hair, nails
Bathroom:Toothpaste;Floss;Cotton balls;Q-tips;Razors;Travel size;Extra soap
Makeup:Lipstick;Mascara;Eyeshadow;Foundation;Blush;Brushes;Sponges
Vanity:Primer & concealer;Powder;Bronzer/highlighter;Brow;Eyeliner;False lashes;Lip gloss;Setting spray
Hair:Bobby pins;Hair ties;Clips;Headbands;Scrunchies;Combs;Curlers
Nail polish:Nudes;Pinks;Reds;Purples;Blues;Glitter;Top coat / base coat
Nails:Files;Buffers;Gel tips S;Gel tips M;Gel tips L;Acetone;Cuticle oil;Nail art brushes;Decals
Nail salon:Dip powder 1-30;Dip powder 31-60;Drill bits;Forms;Rhinestones;Lint free wipes;Toe separators
Medicine cabinet:Shaving;Teeth;Skin;Eyes / contacts;First aid;Nail clippers
His:beard oil;razor blades;cufflinks;hair wax;aftershave;nose trimmer
Hers:hair pins;tampons;pads;perfume minis;tweezers;body lotion
Hair stylist:Foils;Perm rods pink;Perm rods grey;Shears;Clipper guards 1-4;Clipper guards 5-8;Neck strips;Color swatches
Barber:Guards 0.5 - 3;Straight razor blades;Clipper oil;Talc;Combs;Capes clips;Tips $$
Skincare:Serums;Sunscreen SPF 30;SPF 50;Eye cream;Sheet masks;Samples;Acne patches;Retinol PM
Lashes:0.03 C;0.05 D;0.07 CC;8-10mm;11-13 mm;Glue;Tape;Under eye pads
Braiding:gold cuffs;beads clear;elastics tiny;edge control;crochet hooks;satin bonnets;wig pins
Bath:Bath salts;Loofahs;Candles;Face cloths;Bath bombs;Rubber ducks
Guest bathroom:New toothbrushes;Mini shampoo;Hair dryer;Sewing kit;Air freshener;Plunger is below
Under the sink:drain snake;spare plugs;cleaning gloves;magic erasers;toilet tabs;shower hooks;aerators
Kids bath:detangler;bows;kid toothpaste;lice comb (pray);bath crayons;little nail clipper
Perfume:samples floral;samples woody;atomizers;travel;discontinued!;old Chanel
Stage makeup:Greasepaint;Spirit gum;Crepe hair;Fake blood;Scars & wax;Noses;Tooth black;Remover
Contacts:Left -2.75;Right -3.25;Cases;Solution;Eye drops;Old glasses
Teeth:Oral-B heads;Interdental 0.4;Interdental 0.6;Retainer;Night guard;Whitening strips;Tongue scraper
Eyeshadow:matte;shimmer;neutral;smokey;brights;singles;palettes too big for here
Barrettes & bows:school colors;Christmas;everyday;dance recital;hair nets;flowers;claw clips
#medicine and first aid
First Aid:Band-Aids;Gauze;Antiseptic wipes;Medical tape;Tweezers;Burn gel;Elastic bandage
Medicine:Pain relief;Allergy;Cold & flu;Stomach;Vitamins;Prescriptions;Expired - return to pharmacy
Pills:Mon;Tue;Wed;Thu;Fri;Sat;Sun
Meds AM/PM:Morning;Noon;Evening;Bedtime;As needed
Medicine:blood pressure;metformin;statins;insulin needles;test strips;lancets;hearing aid batteries
Kids medicine:Tylenol infant;Children's Advil;Thermometer;Syringes 5 ml;Pedialyte;Fun bandaids;Vicks
Medicine box:ibuprofen 200mg;aspirin;paracetamol;antihistamine;Imodium;Tums;melatonin;eye drops
FIRST AID (school):PLASTERS;ICE PACKS;SLINGS;EPIPEN;INHALER SPACERS;ACCIDENT BOOK;GLOVES
Vitamins:A;B12;C;D3 + K2;E;Magnesium;Zinc;Iron;Fish oil
Diabetes:Pen needles 4mm;Sensors;Alcohol swabs;Glucose tabs;Lancets;Pump sets;Sharps (full)
Trauma kit:Tourniquets;Israeli bandage;Chest seals;Shears;Nitrile gloves M;Nitrile gloves L;Emergency blankets
Physio:Kinesio tape;Resistance bands;Massage balls;Heat patches;Knee brace;TENS pads;Splints
Remedies:arnica;tiger balm;aloe;calamine;witch hazel;cough drops;tick remover;wart stuff
Wound care:Steri-strips;Butterfly closures;Hydrocolloid;Saline;Gauze 2x2;Gauze 4x4;Sutures;Scissors
Covid:masks FFP2;tests;hand gel;oximeter;kids masks;vaccination cards
Homeopathy:Arnica 30C;Belladonna;Nux vomica;Pulsatilla;Rescue Remedy;Sulphur;Who knows
Herbal apothecary:Yarrow;Calendula;Elderberry;Valerian;Nettle;Mullein;Tincture bottles;Droppers;Salve tins
Supplements:creatine;ashwagandha;probiotics;electrolytes;collagen;turmeric caps;pill cutter
Gran:pills am;pills pm;glasses;hearing aids;blood sugar;tissues;peppermints
Travel meds:Malaria tabs;Motion sickness;Rehydration salts;Antibiotic;Sunburn;Insect bites;Ear plugs
Vet box:horse wormer;hoof picks;vet wrap;iodine;syringes;thermometer (NOT for people)
Old splints + braces:wrist left;ankle;finger;crutch tips;sling;cast cover
Ears, Eyes, Nose:ear drops;wax softener;saline spray;allergy drops;eye patch;nose strips
Lab results:Mom;Dad;Kids;Vaccines;Insurance cards;X-rays CD;Doctor bills
#garden and seeds
Seeds:Tomatoes;Peppers;Beans;Peas;Lettuce;Carrots;Squash;Herbs
Seed box:A-C;D-H;K-M;N-R;S-Z;Saved 2023;Saved 2024
Flower seeds:Zinnia;Cosmos;Sunflower;Marigold;Sweet pea;Nasturtium;Foxglove;Poppies
Sowing:January;February;March;April;May;June;July/August;Fall
Garden:Gloves;Plant labels;Twine;Pruners;Hose fittings;Sprinkler heads;Slug pellets;Fertilizer sticks
Vegetables:Kale;Chard;Radish;Beets;Spinach;Leeks;Cucumbers;Pumpkin;Corn
Irrigation:Drippers 1 GPH;Drippers 2 GPH;Tees 1/4";Elbows 1/2";Goof plugs;Stakes;End caps;Timer batteries
Herb seeds:basil;cilantro;parsley;dill;chives;mint (careful);lemon balm;borage
Greenhouse:Plant ties;Clips;pH test;Rooting hormone;Thermometer;Sticky traps;Peat pellets;Shade cloth clips
Seeds + bulbs:tulip;daffodil;crocus;allium;garlic;dahlia tubers;mystery bulbs
Tomatoes:San Marzano;Brandywine;Cherokee Purple;Sungold;Roma;Green Zebra;Black Krim;Mix from neighbor
CHILLI SEEDS:MILD;JALAPENO;HABANERO;SCOTCH BONNET;GHOST;REAPER;DO NOT TOUCH EYES
Potting bench:crocks;mesh squares;dibber;perlite;worm castings;labels;wax pencil;string
Bonsai:wire 1 mm;wire 2 mm;wire 4 mm;cut paste;shears;root hook;akadama;moss
Orchids:clips;spikes;bark;fertilizer;ties;keikis;sphagnum
Houseplants:neem oil;plant food;moisture meter;hangers;drip trays;cuttings;saucers
Lawn:Sprinkler nozzles;Mower blades;Spark plug;Trimmer line;Pull cord;Grass seed;Soil samples
Wildflowers:Native mix;Yarrow;Echinacea;Milkweed;Bluebells;Columbine;Clover;Bee mix
Allotment:Shed keys;Bean netting pegs;Copper tape;Bird scarers;Onion sets;Broad beans;Kneeling pad
Hydroponics:Net pots 2";Net pots 3";Clay pebbles;Rockwool;pH Up;pH Down;Air stones;Tubing 1/4
Pond:pump parts;test kit;fish food;net clips;liner patch;barley;algae stuff
Seed library:annuals;perennials;veg;herbs;trees;please return some!;no name
Mushroom log:plugs shiitake;plugs oyster;wax;drill bit;tags;spore syringes
#pets, aquarium, beekeeping
Dog:Leashes;Collars;Poop bags;Treats;Tick remover;Nail clippers;Tennis balls;Tags
Cat:catnip;brush;laser pointer;flea drops;toy mice;collars w/ bells;treats;vet papers
Rex + Bella:chew sticks;harness;dog booties;vaccination book;ball launcher;shampoo;ear cleaner
Aquarium:Food flakes;Frozen food list;Test kits;Air stones;Airline tubing;Filters;Suction cups;Net
Fish room:Heater spares;Sponge filters;Plant tabs;CO2 parts;Root tabs;Medication;Magnet cleaner;Snail trap
Reef tank:Frag plugs;Coral glue;Salt test;Refractometer;Pump impellers;Turkey baster;Carbon;Iodine
Horse:Hoof picks;Braiding bands;Mane comb;Fly spray;Bit guards;Stirrup leathers;Clipper blades;Sugar cubes
Tack room:Bits 5";Bits 5 1/2";Curb chains;Spurs;Girth extenders;Saddle soap;Buckles;Show ribbons
Beekeeping:Queen cages;Queen marking pens;Frame nails;Foundation;Hive tools;Smoker fuel;Varroa strips;Entrance reducers
Bees:feeder lids;grafting tool;propolis;wax blocks;honey labels;gloves;oxalic acid;refractometer
Bird:seed mix;cuttlebone;perches;bells;swings;leg rings 4mm;millet
Chickens:Leg bands red;Leg bands blue;Oyster shell;Grit;Waterer cups;Egg stamps;Mite powder;Door motor
Reptiles:UVB bulbs;Calcium;Tongs;Feeding dishes;Thermostats;Heat mat;Shed skins;Crickets (escaped)
Hamster:hay;chew toys;wheel parts;bedding;tiny hats;bottle;tunnels
Guinea pigs:Fleece liners;Veggie clips;Nail clipper;Brush;Hidey;Vitamin C;Pepper & Salt
Grooming:Blades #10;Blades #7F;Blades #30;Combs;Bows;Shears curved;Dematting;Styptic powder
Dog training:Clickers;Whistle Acme 210.5;Long line;Target sticks;Bait bags;Agility tape;Rally signs
Cat show:Grooming chalk;Cage curtains clips;Rosettes;Nail caps;Pedigrees;Carriers tags
Pet sitter:House keys A-L;House keys M-Z;Treats dogs;Treats cats;Towels;Lint rollers;Emergency numbers
Planted tank:scissors;tweezers;ferts N;ferts P;ferts K;micro;drop checker;o-rings
Shrimp:mineral;moss balls;botanicals;TDS pen;bee pollen;berried notes
Falconry:jesses;bells;hoods;swivels;aylmeri;lure;tail mounts
Rabbit stuff:brushes;critical care;apple sticks;harness;litter scoop;water bottle balls
#fishing and hunting
Tackle:Hooks;Sinkers;Swivels;Bobbers;Jigs;Spoons;Spinners;Leaders
Hooks:Size 2/0;Size 1/0;Size 2;Size 4;Size 6;Size 8;Size 10-12;Treble
Fishing:Soft plastics;Crankbaits;Topwater;Jerkbaits;Jig heads 1/4 oz;Jig heads 3/8 oz;Split shot;Line 10 lb
Fly tying:Hooks dry;Hooks nymph;Hooks streamer;Dubbing;Hackle;Marabou;Bead heads;Thread 8/0
Flies:Woolly Bugger;Adams #14;Elk Hair Caddis;Pheasant Tail;Hare's Ear;Zebra Midge;Hoppers;Ants & beetles
Fly bench:peacock herl;deer hair;CDC;tinsel;flash;foam;lead wire;UV resin;head cement
Carp fishing:Boilies;Hair rigs;Bite alarms;PVA bags;Leads 2oz;Leads 3 oz;Baiting needles;Bait stops
Sea fishing:Mackerel feathers;Leads 4oz;Leads 6 oz;Booms;Beads;Shock leader;Bait elastic;Squid jigs
Ice fishing:Tip-ups;Tungsten jigs;Wax worms;Spring bobbers;Hand warmers;Ice picks;Skimmer;Flasher cable
Bass:Senkos;Worm hooks 3/0;Bullet weights;Chatterbaits;Trailers;Frogs;Drop shot;Swimbaits;Scent
Trout:Mepps;Panther Martin;Rooster Tail;Kastmaster;PowerBait;Salmon eggs;Floats;Licenses
Reel repair:Bearings;Drag washers;Bail springs;Grease;Handles;Spools;Line guides;Tip tops
Hunting:Shotgun chokes;Broadheads;Calls duck;Calls turkey;Scent killer;Game bags;Tags & license;Headlamp
Reloading:Primers small rifle;Primers large rifle;.223 brass;.308 brass;9mm;.45 ACP;Dies;Shell holders;Calipers
Archery:Nocks;Vanes;Field points 100gr;Field points 125 gr;Bow wax;Release aids;Arrow rests;Serving;Allen keys
Dad's fishing box:rusty lures;lucky lure;bobbers red/white;plyers;stringer;old reels;sinkers;tangled line
Muskie:bucktails;bulldawgs;big rubber;leaders 130 lb;split rings;hook cutter;pike gags
Boat:Drain plugs;Fuses;Prop nut;Dock line clips;Flares;Registration;Whistle;Fish ruler
Crabbing + clamming:gauge;bait bags;float line;crab harness;clam rake pins;license holder
Decoys:weights;cord;keel repair;paint;eyes;motion;bungee
#camping, travel, sports
Camping:Tent pegs;Guy lines;Headlamps;Lighters;Mess kit;Water tablets;Carabiners;Mosquito coils
Hiking:Compass;Maps;Whistle;Blister plasters;Moleskin;Trail mix;Gaiters;Pole tips
Travel:Passports;Adapters UK;Adapters EU;Luggage tags;Eye mask;Earplugs;Foreign coins;Neck pillow
Trips:Italy;Japan;Norway;Mexico;Someday;Loyalty cards;Boarding passes
Foreign money:Euros;Pounds;Swiss francs;Yen;Canadian;Pesos;Coins mixed
RV:Fuses;Water hose washers;Levelers;Sewer gloves;Awning clips;Propane fittings;Toll tags;Bug spray
Cycling:Tubes 700c;Tubes 26";Tire levers;Patch kit;CO2;Lights;Brake pads;Chain links;Gels
Climbing:Chalk;Nuts 1-6;Nuts 7-13;Cams small;Cams big;Slings;Belay devices;Finger tape
Golf:Tees;Balls new;Balls found;Ball markers;Gloves;Divot tools;Score cards;Spikes
Tennis:Overgrips;Dampeners;Strings;Balls;Wristbands;Sweat towels;Lead tape
Ski:Wax cold;Wax warm;Edge files;Goggle lenses;Buff;Hand warmers;Ski passes;Mittens
Swim team:Goggles;Caps;Nose clips;Ear plugs;Stopwatches;Heat sheets;Safety pins;Lost goggles
Soccer:Studs;Pump needles;Shin guards;Captain's armband;Whistles;Red/yellow cards;Tape;Laces
Martial arts:White belts;Yellow;Orange;Green;Blue;Brown;Black;Mouth guards;Patches
Running:Bibs + pins;Gels;Anti chafe;Gloves;Watch charger;Medals;Orthotics;Laces lock
Diving:O-rings;Mask strap;Defog;Fin straps;Reg mouthpiece;Dive logs;Reels;Bolt snaps
Darts:Flights;Shafts short;Shafts medium;Points;Barrels 22g;Barrels 24 g;Chalk;Wax
Hockey:Tape black;Tape clear;Laces 108";Pucks;Skate steel;Helmet screws;Wax;Mouthguards
Kayak:drain plugs;spray skirt;dry bags;paddle leash;whistle;river maps;nose plug
Backpacking:stove parts;ti spork;ultralight junk;repair tape;bear bag;trowel;lighter x3;firestarter
Horse show:numbers;pins;hair nets;gloves white;gloves brown;stock tie;safety pins;ribbons 1st!!
Bug out bag:Water filter;Knife;Fire;Cash;Radio;Ponchos;Rope;Food bars
Suitcase corner:packing cubes;toiletries 100 ml;laundry bag;locks;scale;travel iron;plug converter
Scouts:Neckerchief slides;Merit badges;Patches;Knots rope;First aid;Cooking;Dues;Flag
Table tennis + pool:balls 3 star;rubbers;glue;cue tips 12 mm;chalk;net clamp;bats edge tape
Beach:Sunscreen;Goggles;Sand toys;Beach clips;Frisbee;Shell collection;Wet stuff
Ski boots etc:Kids 5-7;Kids 8-10;Adults S;Adults M;Adults L/XL;Single gloves
#music and instruments
Guitar:Picks;Strings 9-42;Strings 10-46;Capos;Slides;Strap locks;Tuners;Cables
Guitar picks:0.46 mm;.60 thin;0.73 mm;0.88;1.0 heavy;1.5 - 2.0;Thumb picks;Weird shapes
Music:Cables XLR;Cables 1/4";Adapters;Batteries 9V;Mic clips;Set lists;Earplugs;Gaffer tape
Luthier:Nuts;Saddles;Frets medium;Frets jumbo;Bridge pins;Truss rod keys;Pots 250k;Pots 500k;Inlay
Violin:E strings;A strings;D strings;G strings;Rosin;Mutes;Shoulder rest feet;Bridges;Pegs
Drums:Drum keys;Felts;Wing nuts;Sticks 5A;Sticks 7A;Brushes;Moongel;Snare wires;Cymbal sleeves
Reeds:Clarinet 2;Clarinet 2.5;Clarinet 3;Alto 2.5;Alto 3;Tenor;Bass clarinet;Ligatures;Reed cases
Brass:Valve oil;Slide grease;Mouthpieces 7C;Mouthpieces 3C;Mutes;Spit rag;Lyres;Water key corks
Woodwind repair:Pads flute;Pads clarinet;Pads sax;Springs;Cork sheets;Shellac;Key oil;Screws tiny
Band room:Flutes;Clarinets;Trumpets;Trombones;Percussion;Sheet music;Chair chart;Uniform buttons
Choir:Soprano;Alto;Tenor;Bass;Descants;Folders;Pitch pipe;Throat lozenges
Pedals:Overdrive;Fuzz;Delay;Reverb;Patch cables;Power supply;Velcro;Knobs
Modular synth:patch cables 15cm;patch cables 30 cm;patch 60 cm;M3 screws;blank panels;power ribbons;dust caps
Piano:tuning lever;mutes felt;hammers;bridle straps;key tops;metronome;pedal rods;hymns
Ukulele:strings soprano;strings concert;strings tenor;chord charts;felt picks;stickers;capo
Harmonicas:A;Bb;C;D;E;F;G;Low F;Dead reeds
Bagpipes:Chanter reeds;Drone reeds;Hemp;Bag seasoning;Kilt pins;Sporran;Tenor cords
Records:Cleaning brush;Stylus;Cartridges;Inner sleeves;45 adapters;Outer sleeves;Belts;Want list
Cassettes:Mix tapes;Rock;Jazz;Blank;Audiobooks;Untitled;Head cleaner
DJ:Needles;Slipmats;USB blue;USB red;RCA;Headphone adapter;Business cards;Ear plugs
Accordion:reeds treble;reeds bass;wax;valves;bellows tape;straps;buttons;polkas A-M;polkas N-Z
Studio tools:shock mounts;pop filters;TRS;TS;MIDI;48V stuff;iLok;hum eliminators
Singer/songwriter:lyrics;demos;merch pins;merch stickers;CDs;picks w/ logo;cash box
#photo, video and audio
Camera:Batteries;SD cards;Lens caps;Filters 52mm;Filters 67 mm;Filters 77mm;Straps;Lens cloths
Film:35mm color;35mm B&W;120;Polaroid;Expired;Exposed - develop!;Canisters;Reels
Darkroom:Developer;Stop bath;Fixer;Paper grade 2;Paper Grade 3;Tongs;Clips;Test strips;Safelight bulbs
Photo studio:Color gels;Triggers;Clamps;Gaffer;Modeling bulbs;Sandbags hooks;Tripod plates;Sync cords
Lens stuff:caps front;caps rear;hoods;adapters M42;adapters EF-RF;extension tubes;step up rings
Vintage cameras:Leica;Rollei;Kodak;Argus C3;Flash cubes;Light meters;Leather cases;Parts only
GoPro:Mounts sticky;Mounts bar;Thumb screws;Batteries;Dive housing;Chest strap;ND filters;Floaty
Drone:Props CW;Props CCW;Motors;Landing pads;Charger hub;ND;Antennas;Crash parts
Video:HDMI;SDI;Lav mics;Wind muffs;Clapper;Lens wipes;Mini DV tapes;Tally lights
Audio:RCA;XLR male;XLR female;TRS 3.5mm;Optical;Speaker wire;Banana plugs;Ear pads
Old photos:1950s;1960s;1970s;Wedding;Baby pictures;Slides;Negatives;Who are these people?
Slides:Yosemite 1968;Family 1970-75;Family 76-80;Europe trip;Kodachrome;Blurry;Projector bulbs
Memory cards:CF;SD 32GB;SD 64GB;SD 128GB;microSD;XQD;Full!!;Corrupt
Cables:USB-C;Lightning;Micro USB;Mini USB;HDMI;DisplayPort;Ethernet;Power bricks;Mystery
Electronics misc:Remotes;Earbuds;Old phones;SIM tools;Chargers;Dongles;Kindle;Smart plugs
Phones:cases;screen protectors;old iphones;pop sockets;car chargers;airpods tips S/M/L;stylus
Gaming:Switch cartridges;Joy-Cons;PS5 cables;Xbox batteries;Thumb grips;GameCube memory;Amiibo;Dust plugs
Game cartridges:NES;SNES;N64;Game Boy;GBA;DS;3DS;Genesis;Loose manuals
Podcast:pop filter;desk arm clamp;SM7B;foam;recorder;sd card;script;water & lozenges
Home theater:3D glasses;Bulbs;Harmony remote;IR blaster;Wall plates;Zip ties;Manuals;Sub cable
Ham radio:PL-259;SO-239;BNC;SMA;Crystals;Morse keys;QSL cards sent;QSL cards received;Logbooks
Instax:mini film;wide film;frames;magnets;album corners;batteries CR2;best ones;duds
VHS etc:Betamax;VHS-C adapter;Hi8;camcorder charger;8mm splices;to digitize;digitized
#collections (coins, stamps, minerals, watches, model trains)
Coins:Pennies;Nickels;Dimes;Quarters;Half dollars;Silver dollars;Foreign;Proof sets
Coin cabinet:Rome;Greece;Byzantium;Medieval;Thalers;Tokens;Medals;Fakes
State quarters:1999-2001;2002-2004;2005-2007;2008-2009;Parks;Doubles;2x2 flips;Loupes
Stamp collection:USA;Canada;Great Britain;Germany;France;Colonies;Hinges;Tongs;Duplicates
Philately:Mint;Used;First day covers;Glassines;Perf gauge;Watermark fluid;Catalog 2011;Swaps
Minerals:Quartz;Calcite;Fluorite;Pyrite;Garnet;Malachite;Tourmaline;Agate;Unidentified
Rocks:igneous;sedimentary;metamorphic;fossils;geodes;beach glass;just pretty;from the moon (not)
Fossils:Trilobites;Ammonites;Shark teeth;Crinoids;Fish;Ferns;Amber;Coprolite :)
Watches:Automatics;Quartz;Pocket watches;Straps 18 mm;Straps 20mm;Straps 22mm;Spring bars;Boxes
Watchmaker:Crowns;Crystals;Mainsprings;Balance staffs;Hands;Dials;Stems;Movements ETA;Case back gaskets
Model trains:Couplers;Wheel sets;Rail joiners;Track nails;Figures HO;Trees;Decals;Motors;Smoke fluid
N scale:Locomotives;Boxcars;Tankers;Cabooses;Hoppers;Passenger;Turnouts;Signals;Bridges
Railway:Steam;Diesel;Electric;Wagons;Coaches;Points motors;Dapol bits;Ballast;Peco track pins
HO buildings:Windows;Doors;Chimneys;Roofs;Street lamps;People sitting;People standing;Cars;Signs
Pins:Disney;Hard Rock;Olympics;Military;Lapel;Trade;Backs rubber;Backs metal
Butterflies:Papilionidae;Pieridae;Nymphalidae;Lycaenidae;Moths;Insect pins 0;Pins 2;Labels;Naphthalene
Shells:cowries;cones;whelks;scallops;sand dollars;sea urchins;Florida 1998;broken but nice
Militaria:Badges;Buttons;Ribbons;Dog tags;Insignia;Patches;Letters;Grandpa's medals
Baseball cards:1970s;1980s;1990s;Rookies;Yankees;Red Sox;Top loaders;Penny sleeves;Commons
Hot Wheels collection:Redlines;Treasure hunts;Mustangs;Porsche;Trucks;Movie cars;Loose;To trade
Keychains & magnets:cities;beer;cartoon;metal;broken;souvenirs
Thimbles:Porcelain;Silver;Royal family;Cities;Advertising;Wood;Doubles for swap
Lighters:Zippo;Dupont;Table;Flints;Wicks;Fluid;Ronson parts
Knives:folding;slipjoint;fixed small;Opinel No 6-8;SAK;stones;oil;do not lend
Spoons:Europe;US states A-M;US states N-W;Canada;Christmas;polish
Matchbooks:hotels;bars;airlines;restaurants;foreign;empty covers
Postcards:Beaches;Cities;Trains;Holiday;Unsent;Written;Linen;Real photo
Pocket things:marbles;arrowheads;tokens;skeleton keys;sheriff badge;jacks;bottle caps
#laboratory, dental, medical practice, pharmacy
Lab:Pipette tips 10 ul;Pipette tips 200 ul;Tips 1000 uL;Tubes 1.5 mL;Tubes 2 mL;PCR strips;Parafilm;Kimwipes
Lab bench 3:stir bars;spatulas;septa;needles 18G;needles 21G;syringe filters 0.22;pH paper;thermometers
Glassware:Stoppers 14/20;Stoppers 24/40;Keck clips;Joints;Stopcocks;Grease;Beakers 50;Cuvettes
Microscopy:Slides;Coverslips #1.5;Immersion oil;Lens paper;Mounting medium;Hydrophobic pen;Forceps;Stains
Histology:Cassettes blue;Cassettes pink;Microtome blades;Molds;Eosin;Hematoxylin;Slide labels
Chemistry:Acids;Bases;Indicators;Salts;Solvents (small);Boiling chips;Filter paper;Litmus;Weigh boats
HPLC:Ferrules;Fittings PEEK;Vials 2ml;Caps + septa;Inserts;Columns C18;Columns HILIC;Frits;Seals
Dental:Burs FG;Burs RA;Diamonds;Polishing cups;Wedges;Matrix bands;Endo files 15-40;Paper points;Gutta percha
Operatory 2:Composite A1;Composite A2;Composite A3;Bond;Etch;Cotton rolls;Bite blocks;Topical;Mirrors
Ortho:Brackets upper;Brackets lower;Bands;O-ties;NiTi .014;NiTi .016;SS 16x22;Power chain;Wax
Dental lab:Articulating paper;Shade guides;Pins;Attachments;Acrylic teeth A2;Clasps wire;Pumice;Crown forms
Exam room 1:Tongue depressors;Otoscope tips;Gloves S;Gloves M;Gloves L;Gauze;Tape;Speculums
Phlebotomy:Butterfly 23G;Butterfly 25G;Red top;Lavender top;Green top;Blue top;Tourniquets;Alcohol preps;Cotton
Nurse station:IV starts 20G;IV starts 22G;Flushes;Extension sets;Heparin locks;Dressings;Suture kits;ID bands
Crash cart:Airway;Laryngoscope blades;ET tubes 6.0-7.0;ET tubes 7.5-8.5;Epi;Atropine;ECG dots;Suction
Ambulance:BVM;OPA;NPA;Pulse ox;Glucometer;C-collars;Splints;Triage tags;Burn sheets
Pharmacy:A-B;C-D;E-H;I-L;M-N;O-P;Q-S;T-Z;Fridge items
Apothecary:Rx blanks;Caps + vials;Oral syringes;Ointment jars;Mortar + pestle;Capsules 00;Capsules 0;Capsules 1
Vet clinic:E-collars;Sutures 3-0;Sutures 4-0;Microchips;Rabies tags;Fecal kits;Syringes 3cc;Catheters;Clipper blades
Optician:Nose pads;Temple screws;Hinges;Lens cloths;PD ruler;Demo lenses;Cases;Repair - waiting
Audiology:Domes small;Domes medium;Domes power;Wax guards;Batteries 10;13;312;675;Tubing
Podiatry:scalpels #10;scalpels #15;felt pads;toe props;nail nippers;silicone;orthotic blanks;curettes
Acupuncture:0.16 x 15;0.20 x 25;0.25x40;Moxa;Ear seeds;Cups;Sharps;Table paper clips
Biology:Dissection kits;Swabs;Agar plates;Loops;Inoculating needles;Bunsen parts;Eppendorf;Samples 1-50;Samples 51-100
Tattoo:3RL;5RL;7RL;9 RL;7M1;9 Mag;Ink caps;Stencil paper;Second skin
Physics lab:Lenses;Prisms;Diodes;Laser pointers;Masses;Springs;Pulleys;Wire;Diffraction gratings
Path lab forms:requests;labels;biohazard bags;urgent;to courier;spare pens;stamp
#shop, restaurant, church, club, theatre
Shop:Price tags;Tagging gun;Receipt rolls;Gift cards;Shopping bags;Security tags;Hang tabs;Change
Counter:Returns;Repairs;Pickup;Lost items;Loyalty stamps;Tape + scissors
Cash office:Quarters;Dimes;Nickels;Pennies;Ones + fives;Deposit slips;Counterfeit pen;Safe keys
Restaurant:Order pads;Pens;Corkscrews;Lighters;Straws;Toothpicks;Kids crayons;Table numbers;Bill folders
Bar station:Coasters;Garnish picks;Napkins;Pour spouts;Bottle openers;Matches;Tabs open;Tabs closed
Cafe:loyalty cards;tamper mats;chalk pens;menu clips;allergy signs;sugar packets;stamp
Chef:Piping tips;Tasting spoons;Tweezers;Day dots Mon-Wed;Day dots Thu-Sun;Sharpies;Bandages blue;Probe wipes
Church:Candles;Offering envelopes;Communion cups;Hymn numbers;Name badges;Altar linen;Matches;Baptism
Sacristy:Hosts;Incense;Charcoal;Purificators;Corporals;Wicks;Advent;Lent;Easter
Sunday school:Felt board;Bible stickers;Craft sticks;Attendance;Songs;Lost teeth;Snacks
Theatre:Mic belts;Mic tape;AA batteries;Gels;Gobos;Spike tape;Glow tape;Safety pins;Prompt book
Costume shop:Hooks and eyes;Snaps black;Snaps white;Boning;Collar stays;Suspender clips;Gloves;Spats;Bow ties
Props:letters + scrolls;fake money;rings;pocket watches;daggers;cigars;eyeglasses
Club house:Darts;Raffle tickets;Trophies plates;Membership cards;Keys;First aid;Bar towels;Minutes 2018-22
Hair & Bridal:veils pins;garters;lingerie tape;tiara combs;bustle ribbon;buttons ivory;white chalk
Bike shop:Spoke nipples;Cables & ends;Housing caps;Presta adapters;Bearings 1/4";Cone nuts;Bells;Valve cores
Bakery:Price flags;Bread tags;Cake boards 6";Cake picks;Ribbon gold;Order slips;Stickers logo;Gloves
Flower shop:Card envelopes;Card picks;Pearl pins;Ribbon;Food sachets;Boutonniere;Delivery map;Raffia
Bookshop:Bookmarks;Special orders;Signed stickers;Staff picks cards;Book lights;Reading glasses +1.5;+2.0;+2.5
Library:Date due slips;Barcodes;Spine labels;Laminate;Book pockets;Fines;Summer reading;Lost & paid
Hotel desk:Room keys 101-110;Keys 201-210;Do not disturb;Sewing kits;Shower caps;Maps;Taxi cards;Adapters
Museum:Acid-free tags;Object labels;Cotton gloves;Loupes;Silica gel;Photo scales;Key box;Volunteers
Escape room:Clues A;Clues B;Padlocks 3 digit;Padlocks 4 digit;UV pens;Fake keys;Real keys;Reset list
Market stall:float;carrier bags;pegs;price cards;samples;card reader;pen that works
Wedding planner:place cards;favors;ring pillow;safety pins;sparklers;stain remover;timeline;seating chart
Magic show:Thumb tips;Silks;Sponge balls;Coins gimmick;Bicycle red;Bicycle blue;Force decks;Flash paper;Secret
Puppet theatre:Eyes;Noses;Hands;Strings;Control bars;Wigs;Voices script;Kasper;Crocodile
#household odds and ends, junk drawers
Junk drawer:Batteries;Tape;Scissors;Rubber bands;Flashlight;Matches;Random screws
JUNK:junk;more junk;good junk;junk I need;sentimental junk
Misc:misc 1;misc 2;misc 3;really misc;what is this
Hallway:Keys;Wallets;Sunglasses;Dog stuff;Umbrella;Hats & gloves;Mail
Entryway:Car keys;Spare keys;Masks;Lip balm;Coins;Shoe polish;Lint roller
Odds & ends:Candles;Lighters;Light bulbs;Fuses;Picture hooks;Felt pads;Super glue;String
Household:Light bulbs E14;Light bulbs E27;GU10;Night lights;Extension cord;Timers;Fridge bulb;Smoke alarm batteries
Batteries:AAA;AA;C;D;9V;CR2032;LR44;Rechargeable;Dead (recycle)
Batterys:new;maybe;charging;watch batterys;hearing aid;big ones
Laundry:Stain stick;Clothes pins;Dryer balls;Mesh bags;Lost socks;Pocket money found;Lint brush;Iron cleaner
Cleaning:Sponges;Microfiber;Gloves;Vacuum bags;Vacuum belts;Descaler;Swiffer pads;Trash bags
Utility room:Fuses;Radiator key;Meter readings;Shut-off tags;Filters 16x20;Torch;Candles for blackout
Drawer tower 2:do not open;I said do not open;ok fine;snacks
Moving:Box labels;Tape;Markers;Bed bolts!!;Ikea hex keys;TV screws;Cable bags;Esentials
Things to fix:glasses;toys;jewelry;lamps;zippers;heart (joke);returned
Things without a home:small;medium;weird;from the car;from grandma's house;charging cables???
Lost + Found:single earrings;keys;gloves;toys;glasses;lids;whose is this?
Emergency:Candles;Matches;Radio;Whistle;Water pills;Cash;Documents;Flashlites
Under the stairs:shoelaces;shoe trees;insoles;ice cleats;polish black;polish brown;dog towel
Bits & bobs:bits;bobs;hooks;magnets;cords;corks;curtain rings
Curtains etc.:Hooks;Rings;Gliders;Tiebacks;Rod ends;Blind clips;Hem weights;Spare slats
Spare parts house:Cabinet knobs;Drawer pulls;Hinge caps;Shelf pins;Door stops;Outlet covers;Touch up paint;Washers
Smart home:Sensors;Buttons;Zigbee;Hue bulbs;Alexa plug;Door contact;Reset pins;QR codes
Bedside:Books;Glasses;Charger;Earplugs;Hand cream;Tissues;Melatonin;Private
Nightstand his/hers:watch;cufflinks;lip balm;hair ties;journal;phone cables
Accessories:Belts;Scarves;Ties;Bow ties;Sunglasses;Hats;Tie clips;Handkerchiefs;Collar stays
Garage sale:25 cents;50 cents;$1;$5;Free!;price stickers;change
New Drawer:Left;Right;empty;empty;full
#papers, keys and documents
Papers:Birth certificates;Passports;Insurance;Mortgage;Car title;Wills;Taxes;School;Medical
Documents:House;Car;Health;Bank;Work;Kids;Pets;Warranty;Shred
Manuals:Kitchen;TV + stereo;Furnace;Washer/dryer;Tools;Toys;Things we no longer own
Receipts:Jan-Mar;Apr-Jun;Jul-Sep;Oct-Dec;Big purchases;Returns
Receipts 2024:Jan;Feb;Mar;Apr;May;Jun;Jul;Aug;Sep
Taxes:W-2;1099;Donations;Medical;Business;Property tax;2020 or older;Refund :)
Keys:Front door;Back door;Garage;Shed;Mailbox;Bikes;Neighbors;Padlocks;Unknown
Key cabinet:House;Office;Parents' house;Cabin;Boat;Suitcase;Old car;Mystery keys
Gift cards & coupons:Groceries;Coffee;Restaurants;Clothes;Target / Walmart;Expired;Punch cards
Letters + cards:From Mom;From Dad;Love letters;Christmas cards;Birthday cards;Postcards;To answer
Mail:Junk mail;Magazines;Bills;Bank;School;Work;Outgoing;Stamps
Family papers:Marriage;Citizenship;Military;Diplomas;Genealogy;Obituaries;Recipes from Nana
Recipes:Soups;Mains;Sides;Desserts;Bread;Holiday;Try this!;Never again
Money:Piggy bank;Vacation fund;Rainy day;Tips;Foreign;Tooth fairy;Allowance;IOU
Library cards:Adults;Kids;Museum pass;Zoo pass;Gym;Pool;Costco;Old IDs
Files 1:Accounts;Benefits;Contracts;Donations;Electricity;Fines;Gas;House;Insurance
Files 2:Loans;Medical;Pension;Rent;Subscriptions;Tax;Utilities;Vet;Water
#seasons and holidays
Holidays:New Year;Valentine's;St. Patrick's;Easter;4th of July;Halloween;Thanksgiving;Christmas
Christmas:Ornaments;Hooks;Lights;Fuses;Ribbon;Gift tags;Candles;Stockings;Tree topper
Xmas:tinsel;bows;candy canes;elf stuff (hide!);advent calendar;nativity;spare bulbs;santa hats
Advent:1-3;4-6;7-9;10-12;13-15;16-18;19-21;22-23;24
Advent calendar:1;2;3;4;5;6;7;8;9
Advent 2:10;11;12;13;14;15;16;17;18
Halloween:Fake blood;Spider webs;Vampire teeth;Carving tools;Tea lights;Face paint;Candy;Bats
Easter:Egg dye;Plastic eggs;Bunny ears;Grass;Stickers;Chocolate;Baskets;Chicks
Party:Balloons;Candles;Streamers;Confetti;Banners;Straws;Party hats;Number candles 0-9;Pinata
Birthday:cake toppers;candles;cards;gift bags;wrapping ribbon;balloons pink;balloons blue;helium valve
Hanukkah:Candles;Dreidels;Gelt;Menorah polish;Napkins;Cookie cutters star;Gifts 1-8
Seasons:Spring;Summer;Autumn;Winter
Four seasons decor:Shells & coral;Eggs + feathers;Acorns, leaves;Snowflakes;Fairy lights;Pumpkins
Winter:Gloves;Scarves;Hats;Hand warmers;Ice scraper;Chapstick;Ski socks
Summer:Sun cream;Sunglasses;Bug spray;Water guns;Fans;Popsicle sticks;Swim goggles
Wedding:Invitations;Place cards;Garter;Vows;Guest book pens;Confetti;Favors;Thank you notes;Rings!!
Gifts:Under $10;For kids;For her;For him;Teachers;Hostess;Re-gift (check tag);Hidden, go away
Diwali + Eid:Diyas;Rangoli powder;Henna cones;Lanterns;Sweets boxes;Bangles;Money envelopes
Baby shower:Pins;Ribbon;Games;Prizes;Tiny clothespins;It's a girl;It's a boy;Thank yous
Lunar New Year:Red envelopes;Paper cuttings;Firecrackers fake;Lanterns;Oranges (real);Couplets
#family members, rooms and names of cabinets
Family:Mom;Dad;Big kids;Little kids;Baby;Dog
Everyone:Papa;Mama;Kid 1;Kid 2;Kid 3;Everyone
Family drawers:Mum;Dad;Kids;Nan;Guests
Kids:Red;Blue;Green;Yellow;Shared;Confiscated till Friday
Grandkids:Crayons;Stickers;Puzzles;Cars;Treats from Grandma
Roomies:Room 1;Room 2;Room 3;Room 4;House money;Not yours
House:Kitchen;Bathroom;Living room;Bedroom;Garage;Attic;Basement;Garden
Rooms:Upstairs;Downstairs;Guest room;Laundry;Nursery;Hall;Balcony;Den
Cabinet 1:Left top;Left bottom;Middle;Right top;Right bottom
Cabinet A:A1;A2;A3;A4;A5;A6
Cabinet B:B1;B2;B3;B4;B5;B6
Tower:1;2;3;4;5;6
Numbers:One;Two;Three;Four;Five;Six;Seven
Small Cabinet:Top;Middle;Bottom
My cabinet:my stuff;more stuff;other stuff;secret stuff;stuff stuff
Rainbow:violet;indigo;blue;green;yellow;orange;red
Colours:Black;Brown;Red;Orange;Yellow;Green;Blue;Purple;White
Sizes:XXL;XL;L;M;S;XS
To do:Someday;Next week;Tomorrow;Today;Done!
Week:Sunday;Saturday;Friday;Thursday;Wednesday;Tuesday;Monday
Months:January;February;March;April;May;June;July;August;September
Rest of the year:October;November;December;Next year
Test cabinet:test;test 2;hello;asdf;Drawer 5
Living room:Remotes;Candles;Coasters;Cards;Chargers;Photos;Board game bits;Incense
Bedroom:Underwear;Socks;T-shirts;Pajamas;Jewelry;Belts;Love letters;Spare blanket covers
Socks:Work;Sport;Wool;Funny;Singles;Holes;Kids size 9-12
Guest room:Towels small;Wifi password;Slippers;Toothbrushes;Maps;Books;Water glasses
Car:Fuses;Ice scraper;Wipes;Parking coins;Registration;Phone mount;Air freshener;Tire gauge
Grandpa's cabinet:Pipe cleaners;Pocket knives;Old watches;War medals;Peppermints;Stamps;Buttons;Foreign money
Grandma:Hankies;Buttons;Recipes;Rosary;Photos;Hard candy;Crossword pens;Glasses
Man cave:Bottle caps;Poker chips;Cigars;Cutters;Darts;Remote #1 - #4;Emergency jerky
She shed:seeds;candles;journals;good scissors;wine corks;matches;peace & quiet
Teen room:chargers;hair ties;gum;concert tickets;keep out;polaroids;vape (kidding mom)
Tiny house:Kitchen bits;Tools;Paper;Meds;Sewing;Electronics;Emergency
Witchy things:Crystals;Tarot;Sage;Candles black;Candles white;Runes;Herbs;Moon water;Bones
Dorm:Ramen;Coffee;Laundry quarters;Cables;Meds;Command strips;Cutlery (1 fork)
Apartment 4B:lease;keys;tools;bulbs;picture hanging;takeout menus;earplugs for upstairs guy
Memory box:Hospital bracelets;First tooth;Curls;Tickets;Dried flowers;Letters;Report cards
Coat rack drawers:Mittens left;Mittens right;Scarves;Beanies;Dog leash;Bus tickets
Sauna + pool:Test strips;Chlorine tabs;Birch oil;O-rings;Goggles;Hair ties;Skimmer clips
Cabin:Cards;Matches;Bug spray;Fuses;Mousetraps;Fishing license;Guest book;Candles
Boat cabinet:Charts;Flares;Shackles;Cotter pins;Fuses;Sail tape;Rum
Cabinet of curiosities:Teeth;Bones;Glass eyes;Beetles;Keys;Meteorite;Dice;Dust
#more crafts and hobbies, everyday mix
Hobby room:Beads;Yarn;Paint;Glue;Paper;Ribbon;Tools;Misc
Hobbies I quit:guitar;juggling;calligraphy;sourdough;crochet;running
Maker cart:paint brushes;foam brushes;sandpaper;glue gun;pliers;wood shapes;stencils
Kids desk:markers;crayons;stickers;paper;scissors;glue;erasers;treasures
Craft Cabinet 1:Felt;Foam sheets;Pipe cleaners;Buttons;Googly eyes;Glitter (ugh)
Craft Cabinet 2:Ribbon;Lace;Thread;Needles;Patches;Zippers;Snaps
Craft Cabinet 3:Stamps;Ink;Punches;Dies;Vinyl;Card blanks;Envelopes
Small parts:tiny;small;medium;large;XL;too big
Magnets and flags:neodymium 6x3;neodymium 10x3 mm;bar magnets;mini flags;toothpick flags;pins
Astronomy:Eyepieces 1.25";Eyepieces 2";Barlow;Filters moon;Red flashlight;Star charts;Dew strips;Collimator
Geocaching:Swag;Log sheets;Bison tubes;Trackables;Stamps;Tweezers;Pens that write in rain
Kites:Line 80 lb;Spars;Connectors;Winders;Tails;Ripstop tape;Swivels
RC cars:Body clips;Pinions 13-17T;Shocks;Wheel nuts;Servo horns;Diff oil 5k;Bearings 5x11;Tires
Rockets:Engines A8-3;Engines B6-4;Engines C6-5;Igniters;Parachutes;Shock cord;Nose cones;Wadding
Homebrew:Airlocks;Bungs #6;Bottle caps;Hops;Yeast;Campden tablets;Hydrometer;Siphon parts;Labels
Wine + cheese:rennet;cultures;cheese cloth;ph strips;corks #9;capsules;wax red;wax black
Cigar & pipe:cutters;tampers;pipe cleaners;filters 9mm;flints;humidity packs;matches
Tarot & incense:decks;cones;sticks;charcoal discs;resins;holders;altar cloths
Dance bag:Hair nets;Bun pins;Toe pads;Ribbons;Elastic pink;Tights;Rosin;Rhinestone glue;Heel caps
Cheer / gymnastics:Grips;Bows;Pre-wrap;Chalk;Leotard clips;Medals;Glitter gel
Baby scrapbook:0-3 months;3-6 months;6-9 months;9-12 months;First birthday
Baby clothes:Newborn;3 M;6 M;9 M;12 M;18 M;2T;3T
Nursery:Diaper cream;Wipes;Swaddles;Bottles nipples size 1;Nipples size 2;Pump parts;Milk bags;Burp cloths
Puzzle & escape:Rubik's cubes;Cube lube;Wire puzzles;Sudoku;Pencils;Hint cards;Solutions (no peeking)
Perler / melty beads:blacks;whites;skin tones;greens;blues;oranges;pegboards;iron paper;patterns
Sticker shop:Die cut;Sheets;Mailers 4x6;Thank you cards;Freebies;Oops stickers;Washi samples;Tape
Etsy orders:To make;To pack;To ship;Shipped;Problems;Labels;Tissue paper;Business cards
Wig room:T-pins;Lace glue;Wefts;Ventilating needles 1-1;Caps;Combs;Adhesive tape;Ponytails
Sculpting:armature;loop tools;Super Sculpey;Apoxie;ball styluses;silicone tips;eyes;teeth
Perfume making:Top notes;Heart notes;Base notes;Pipettes;Blotters;Vials 2 ml;Ethanol;Formulas
Aromatherapy:Lavender;Eucalyptus;Tea tree;Peppermint;Sweet orange;Frankincense;Carrier oils;Roller bottles
Genealogy:Mother's side;Father's side;Photos;Census;Letters;DNA;Unproven
Writing room:Drafts;Chapter 1-5;Chapter 6-10;Index cards;Typewriter ribbon;Rejections;Good ideas;Bad ideas
Journalling:ink;nibs;stickers;washi;stamps;old journals (private!)
Language cards:French;German;Italian;Japanese kana;Kanji N5;Kanji N4;Korean;Latin
#German
Werkstatt links:Schrauben M3;Schrauben M4;Schrauben M5;Muttern;Unterlegscheiben;Federringe
Schrauben:Spax 3x16;Spax 3,5x35;Spax 4x40;Spax 5x60;Spax 6x80;Reste
Garage:Schlauchschellen;Ventilkappen;Zündkerzen;Sicherungen Kfz;Glühbirnen H7;Kabelbinder
Elektronik:Widerstände;Kondensatoren;Dioden;Transistoren;ICs;LEDs;Potis;Taster;Lüsterklemmen
Bastelzimmer:Perlen;Knöpfe;Pailletten;Wackelaugen;Pfeifenputzer;Heißkleber
Küche:Teelöffel;Gummis;Clips;Kerzen;Streichhölzer;Korken;Krimskrams
Nähkasten:Nähgarn;Stecknadeln;Sicherheitsnadeln;Reißverschlüsse;Druckknöpfe;Gummiband;Maßband;Schrägband
Büro:Büroklammern;Heftklammern;Reißzwecken;Radiergummis;Bleistifte;Textmarker;Klebezettel
Keller Regal 2:Dübel S6;Dübel S8;Dübel S10;Hohlraumdübel;Haken + Ösen;Bilderhaken;Nägel
Fahrrad:Flickzeug;Speichennippel;Bremsbeläge;Kettenschlösser;Ventile;Kugellager;Schaltzüge
3D-Druck:Düsen 0,4;Düsen 0,6;Heatbreaks;PTFE-Schlauch;Einschmelzmuttern M3;Magnete 6x2;Filamentproben;Schaber
Muttern:M2;M2,5;M3;M4;M5;M6;M8;M10
Tabletten:Mo;Di;Mi;Do;Fr;Sa;So
Bad:Haargummis;Haarklammern;Nagelschere;Pinzette;Wattestäbchen;Pflaster;Zahnseide
Hausapotheke:Schmerzmittel;Pflaster;Verbandszeug;Fieberthermometer;Nasenspray;Augentropfen;Hustenbonbons
Kabel:USB-C;Micro-USB;Lightning;HDMI;Netzwerk;Klinke;Adapter;Netzteile
Batterien:AAA;AA;9V Block;CR2032;Akkus;LEER
Modellbahn:Schienenverbinder;Weichenantriebe;Kupplungen;Figuren H0;Lämpchen;Haftreifen;Bäume;Kleinteile
Gewindeschneider:Bohrer 1-3;Bohrer 4-6;Bohrer 7-10;Forstnerbohrer;Senker;Gewindebohrer
Sanitär:Dichtungen 1/2";Dichtungen 3/4";O-Ringe;Perlatoren;Hanf + Paste;Siphonringe;Teflonband
Garten:Samen Tomaten;Samen Salat;Kresse;Radieschen;Pflanzschilder;Bindedraht;Blumenzwiebeln
Kinderzimmer:Lego Räder;Lego Fenster;Männchen;Platten;Technic;Sonderteile
Lego:Steine 2x4;Steine 2x2;Fliesen;Schrägsteine;Scharniere;Pins & Achsen;Köpfe;Haare/Hüte;Waffen
:Schrauben;Nägel;Dübel;Sonstiges
Flur:Schlüssel;Briefmarken;Kleingeld;Masken;Hundeleine;Einkaufschips
Angelkiste:Haken Gr. 8;Haken Gr. 10;Wirbel;Bleie;Posen;Blinker;Gummifische;Vorfächer;Stopperperlen
Werkbank:Inbus;Torx-Bits;Schlitz-Bits;PH2;PZ2;Bithalter;Stecknüsse 1/4"
Holzwerkstatt:Holzdübel 6 mm;Holzdübel 8 mm;Lamellos;Topfbänder;Regalbodenträger;Möbelgriffe;Schleifpapier K80;Schleifpapier K120;K240
Atelier:Pinsel;Aquarell;Acryl;Kohle;Pastellkreiden;Spachtel;Federn & Tusche
Schreibtisch Papa:Stifte;Kleinkram;Kopfhörer;SD-Karten;USB-Sticks;Visitenkarten;Quittungen 2025
Gewürze:Paprika;Kümmel;Zimt;Muskat;Lorbeer;Nelken;Curry;Majoran;Pfeffer
Tee:Kamille;Pfefferminz;Früchtetee;Earl Grey;Rooibos;Fenchel-Anis;Zucker
Zylinderkopf DIN 912:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;M3x30
Senkkopf:M4x10;M4x16;M4x20;M4x30;M4x40;Linsenkopf
E-Werkstatt:Aderendhülsen;Kabelschuhe;Schrumpfschlauch;Wago 221;Isolierband;Sicherungen 5x20;Steckdosen
Aderendhülsen:0,5 mm²;0,75 mm²;1,0 mm²;1,5 mm²;2,5 mm²;4 mm²
Wago:2er;3er;5er;Steckklemmen;Dosenklemmen;Hutschiene
Arduino Kiste:Nano;ESP32;Sensoren;Relais;Displays;Jumperkabel;Steckbrett;Servos;Stiftleisten
Löten:Lötzinn;Flussmittel;Entlötlitze;Lötspitzen;Dritte Hand;Schwämme
Schmuck:Ohrringe;Ringe;Ketten;Armbänder;Broschen;Uhren;einzelne Ohrringe
Schmuck basteln:Verschlüsse;Biegeringe;Kettelstifte;Rocailles;Glasperlen;Lederband;Quetschperlen
Münzen:1 Cent;2 Cent;5 Cent;10 Cent;Pfennige;Schilling;Ausland;Gedenkmünzen
Briefmarken:Bund;Berlin;DDR;Österreich;Schweiz;Übersee;Doppelte
Klassenzimmer 3b:Magnete;Kreide;Würfel;Spielgeld;Wendeplättchen;Stempel;Aufkleber;Scheren
Mathe:Würfel;Rechenstäbchen;Geodreiecke;Zirkel;Uhrenstempel;Zahlenkarten
Kita Bärengruppe:Muscheln;Kastanien;Federn;Filz;Glitzer;Kleber;Bänder;Steine zum Bemalen
Spielesammlung:Würfel;Spielfiguren;Skatkarten;Dominosteine;Mühlesteine;Sanduhr;Ersatzteile
Tabletop:Orks;Space Marines;Bases 25 mm;Bases 32 mm;Bits;Magnete;Streugras;Farben
Brettspiel-Kram:Meeple;Holz;Lehm;Erz;Schafe;Weizen;Siedlungen + Städte;Ritter
Friseur:Clips;Lockenwickler;Haarnadeln;Rasierklingen;Kämme;Färbepinsel;Handschuhe
Nagelstudio:Tips;Feilen;Strass;Nagelfolie;UV-Gel;Top Coat;Nagelhautstäbchen
Näherei Omi:Knöpfe weiß;Knöpfe bunt;Haken & Augen;Nähmaschinennadeln;Spulen;Fingerhüte;Borte;Einfädler
Stricken:Rundstricknadeln;Nadelspiel;Häkelnadeln;Maschenmarkierer;Wollreste;Zopfnadeln;Pompons
Uhrmacher:Federstege;Zifferblätter;Kronen;Batterien 377;Armbandteile;Gläser;Schräubchen;Zeiger;Unruh
Auto:Kennzeichenhalter;Karosserieklammern;Unterlegsch. Kupfer;Ablassschrauben;Radkappen;Birnen T10;Flachsicherungen
Motorrad:Vergaserdüsen;Dichtringe;Kerzenstecker;Simmerringe;Kettenglieder;Bowdenzug;Blinker
Moped-Ecke:Simson;Schwalbe;Zündspule;Kolbenringe;Unterbrecher;Zündkerzenstecker
Wohnmobil:Heringe;Spannleinen;Gasdichtungen;CEE-Adapter;Mückenstecker;Taschenlampe;Ersatzbirnen
Boot:Schäkel;Kauschen;Karabiner;Bändsel;Segelnadeln;Tape;Nirosta-Schrauben
Schrauben Edelstahl:A2 M6x20;A2 M6x30;A2 M8x40;Karosseriescheiben;Hutmuttern;Stoppmuttern;Flügelmuttern;Schlossschrauben
Regal oben:Holzschrauben klein;Holzschrauben groß;Blechschrauben;Maschinenschrauben;Rigipsschrauben;Terrassenschrauben;Stockschrauben
Unterlegsch.:M3;M4;M5;M6;M8;gem.;Zahnscheiben;Sprengringe
Nägel & Co:Stahlnägel;Drahtstifte;Dachpappnägel;Polsternägel;Krampen;Tackerklammern Typ 53
versch. Kleinteile:Federn;Splinte;Nieten;Gummifüße;Filzgleiter;Rollen;Scharniere klein
Haushalt:Glühbirnen E27;Glühbirnen E14;Feuerzeuge;Teelichter;Klebeband;Schnur;Bedienungsanleitungen
Halogen/LED:GU10;G4;G9;MR16;E14;Starter;Trafos
Netzwerk-Schrank:RJ45-Stecker;Knickschutz;Patchkabel 0,5 m;Patchkabel 2m;Keystone;SFP;LSA-Leisten;Käfigmuttern
PC-Teile:RAM;M.2 SSD;Lüfterschrauben;Wärmeleitpaste;Slotbleche;Jumper;WLAN-Sticks;CPU-Kühler;Mainboard-Abstandhalter
Handy:Hüllen;Schutzfolien;SIM-Nadel;Ladekabel;alte Handys;Kopfhörer;Powerbank
Fotoecke:Filter 52 mm;Objektivdeckel;Speicherkarten;Akkus Canon;Blitzfüße;Dias;Negative;Stativplatten;Kleinbildfilme
Musikzimmer:Plektren;Saiten E-Gitarre;Saiten Bass;Kapodaster;Stimmgerät;Klinkenstecker;Blättchen Sax 2,5;Mundharmonikas;Kolophonium
Schlagzeug:Filze;Stimmschlüssel;Flügelschrauben;Snareteppich;Beckenhülsen;Ohrstöpsel
Hund & Katze:Leckerli;Zeckenzange;Krallenschere;Kotbeutel;Katzenminze;Wurmkur;Halsbänder;Impfpass
Aquarium:Futtertabletten;Saugnäpfe;Luftsteine;Schlauch 4/6;Wassertests;Filterwatte;Flockenfutter
Terrarium:Pinzetten;Calcium;Heimchen;Thermometer;UV-Lampe;Wasserschale
Samenkiste:Möhren;Bohnen;Kürbis;Zucchini;Basilikum;Petersilie;Schnittlauch;Sonnenblumen;Kapuzinerkresse
Balkon:Blumendraht;Tropfer;Blähton;Dünger;Handschuhe;Clips Tomaten;Schneckenkorn
Bewässerung:T-Stücke;Winkel 13 mm;Endstopfen;Tropfer 2 l/h;Schlauchkupplungen;Erdspieße
Backen:Ausstecher;Spritztüllen;Backpulver;Vanillezucker;Streusel;Lebensmittelfarbe;Kuchenkerzen;Zahnstocher;Muffinförmchen
Kaffee-Ecke:Espresso;Lungo;Entkoffeiniert;Filtertüten;Entkalker;Zuckerwürfel;Kaffeelöffel
Weihnachten:Aufhänger;Lametta;Christbaumkugeln klein;Strohsterne;Krippenfiguren;Ersatzlämpchen;Räucherkerzen
Adventskalender:1;2;3;4;5;6;7;8
Turm A:9;10;11;12;13;14;15;16
Familie:Mama;Papa;Kinder;Oma;Katze;Allgemein
Post & Papiere:Rechnungen;Garantie;Kassenbons;Versicherung;Verträge;Steuer;offen;erledigt
Schlüsselschrank:Haus;Keller;Garage;Auto;Briefkasten;Nachbarn;Fahrradschloss;???
Ablage:A-F;G-K;L-R;S-Z
Vesperkasse:50 ct;1 €;2 €;Scheine;Belege;Gutscheine
Schleifmittel:P60;P80;P120;P180;P240;P400;Vlies;Stahlwolle
Dremel:Trennscheiben;Fräser;Schleifbänder;Polierfilz;Spannzangen;Diamantstifte;Gravieren
Bohrer HSS:1,0;1,5;2,0;2,5;3,0;3,3;4,2;5,0;6,8
Steinbohrer:Ø 5;Ø 6;Ø 8;Ø 10;Ø 12;SDS-Plus;Glasbohrer
CNC:Schaftfräser;V-Nuten-Fräser;Kugelfräser;ER11 Spannzangen;T-Nutensteine;Spannpratzen;Opferplatte
Drehbank:Wendeplatten;Zentrierbohrer;Rändel;Messuhr;Reitstock;Abstechstahl;Kühlmittel
Schweißen:Elektroden 2,5;Stromdüsen 0,8;Gasdüsen;Wolframnadeln;Magnetwinkel;Schutzgläser
Heizung/Wasser:Fittings Kupfer;Pressringe;Heizkörperventile;Entlüfterschlüssel;Eckventile;Reduzierungen;Kugelhahn 3/8";Rohrschellen
Bügelperlen:rot;orange;gelb;grün;blau;lila;schwarz;weiß;Stiftplatten
Farben:Titanweiß;Ocker;Ultramarin;Karminrot;Umbra;Elfenbeinschwarz;Gold/Silber
Garnrollen:Hellblau;Dunkelblau;Rosa;Beige;Braun;Grau;Türkis;Stickgarn
Kaufladen:Obst;Gemüse;Brötchen;Eier;Geld;Einkaufszettel;Waage
Puppenhaus:Möbel;Geschirr;Püppchen;Teppiche;Lampen;Tiere;Deko
Playmobil:Ritter;Piraten;Pferde;Bauernhof;Polizei;Zubehör;Kopfbedeckungen
Mineralien:Quarz;Amethyst;Pyrit;Achat;Fossilien;Haifischzähne;Bernstein;unbestimmt
Labor:Pipettenspitzen;Eppis 1,5 ml;Rührfische;Objektträger;Deckgläschen;Parafilm;Septen;Spritzenfilter 0,45 µm
Praxis EG:Kanülen gelb;Kanülen grün;Spritzen 5 ml;Tupfer;Lanzetten;Alkoholpads;Mundspatel
Verbandschrank:Mullbinden;Kompressen;Leukoplast;Wundsalbe;Desinfektion;Rettungsdecke;Dreieckstuch
Werkzeug klein:Pinzetten;Cutterklingen;Feilen;Anreißnadel;Körner;Lineal;Zangen;Seitenschneider
Kleben & Dichten:Sekundenkleber;2K-Epoxid;Heißklebesticks;Silikonspitzen;Doppelseitiges;Kreppband;Holzleim
Ersatzteile:Staubsauger;Spülmaschine;Kaffeemaschine;Rasierer;Zahnbürste;Mixer;Rollläden
Rollladen:Gurtwickler;Aufhängefedern;Gleitschienen;Endkappen;Motor;Sicherungsfedern
Möbel:IKEA-Schrauben;Exzenter;Inbusschlüssel;Bodenträger;Stuhlgleiter;Türdämpfer;Magnetschnäpper;Eckverbinder
Drohne:Propeller 5";Motoren;ESCs;Antennen;LiPo-Straps;XT60;Gimbal-Gummis
Modellbau:Decals;Spachtelmasse;Airbrush-Nadeln;Balsa;Klarsichtteile;Seitenleitwerk;Ruderhörner;Servoarme
RC-Car:Karosserieklammern;Ritzel;Hauptzahnrad;Querlenker;Dämpferöl;Radmuttern 12mm;Motorritzel;Regler
Papeterie:Umschläge;Siegelwachs;Washi Tape;Stanzer;Musterbeutelklammern;Geschenkanhänger;Locher
Kreativecke:Pompons;Moosgummi;Stempelkissen;Fimo;Makramee;Serviettentechnik;Holzperlen;Fädeldraht
Fasnacht:Schminke;Orden;Konfetti;Glöckchen;Federboa;Clownsnasen
Wanderzeug:Blasenpflaster;Kompass;Stirnlampe;Karabinerhaken;Gaskartusche;Taschenmesser;Trillerpfeife;Sonnencreme
Hobbyraum rechts:Gemischtes;Unbekannt;Zu reparieren;Kann weg?;Finger weg!;Schnäppchen
Wühlschublade:Dies & Das;Kruscht;Zeug;Ladegeräte;Gummibärchen;Taschentücher
Laden:Etiketten;Preisschilder;Kassenrollen;Tüten klein;Schleifen;Sicherheitstags;Wechselgeld
Bienen:Königinnenkäfige;Opalithplättchen;Rähmchennägel;Smokerpatronen;Honigetiketten;Zeichenstift
Bogensport:Nocken;Spitzen 100 gr;Naturfedern;Inserts;Sehnenwachs;Fingertab
Dart:Flights;Shafts;Steeltips;Softtips;Schleifstein
Schützenverein:Scheiben;Pflasterl;Diabolos 4,5;Putzschnur;Ohrenschützer
schrauben metrisch:m3 kurz;m3 lang;m4 kurz;m4 lang;m5;m6;gewindestangen;madenschrauben
werkzeugwand:bits;bohrer;klingen;schleifpapier;dübel;winkel;kram
SMD 0603:10R;100R;1k;4k7;10k;47k;100k;1M
Stecker:JST-XH;Dupont;Bananenstecker;Cinch;Hohlstecker;Krokodilklemmen;D-Sub;Platinen
Smart Home:Zigbee-Sensoren;Knopfzellen;Fensterkontakte;Shelly;NFC-Tags;Unterputzdosen;Thermostate
Gästezimmer:Nähzeug;Ohropax;Zahnbürsten;Seifen;WLAN-Passwort;Lesebrille;Schuhputzzeug
Wäschekeller:Klammern;Einzelsocken;Fleckenmittel;Wäschenetze;Bügelflicken;Ersatzknöpfe;Fusselrolle
10er Pack:M6x12 (10 Stk);M6x16 (10 Stk);M6x20;M6x25;Langmuttern;Rampamuffen;Einschlagmuttern
Dichtungssortiment:Gummi;Fiber;Kupfer;Teflon;Flachdichtung 1";Kappen;Hahnkegel
Schrauben & Muttern:Schrauben;Muttern;Scheiben;Bolzen;Gewindestifte;Ringschrauben
Kabelkram:Kabelbinder kurz;Kabelbinder lang;Klettband;Kabelschellen;Spiralschlauch;Tüllen;Nagelschellen
Dachboden:Dias Urlaub;Orden Opa;Postkarten;Murmeln;Schlittschuhriemen;Liebesbriefe;Milchzähne
Töpfern:Modellierschlingen;Glasurproben;Kegel;Henkeldraht;Schwämmchen;Stempel Ton
Sattelkammer:Mähnengummis;Stollen;Hufkratzer;Führstrick;Karabiner;Bandagenklettis;Möhrchen
Wichtig:Pässe;Impfbücher;Ersatzschlüssel;Bargeld;Fotos;Sparbuch;TAN-Gerät
#French
Atelier:Vis à bois;Vis métaux;Écrous;Rondelles;Chevilles;Clous;Crochets
Garage gauche:vis;écrous;boulons;rondelles;joints;ressorts;divers
Vis M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Inserts laiton
Vis à bois:3x20;3,5x30;4x40;4x50;5x60;5x80;6x100
Quincaillerie:Charnières;Équerres;Loquets;Poignées;Pitons;Taquets étagère;Goupilles;Rivets pop
Chevilles:Ø 5;Ø 6;Ø 8;Ø 10;Molly;Placo;Béton
Électricité:Dominos;Wago;Fusibles;Interrupteurs;Prises;Gaines;Douilles E27;Cosses
Électronique:Résistances;Condensateurs;Diodes;Transistors;LEDs;Potentiomètres;Circuits intégrés;Quartz;Relais
Câbles:USB-C;Micro USB;HDMI;RJ45;Jack 3,5;Chargeurs;Rallonges;Adaptateurs
Piles:AA (LR6);AAA (LR03);9V;CR2032;Accus;À recycler
Cuisine:Bouchons;Élastiques;Bougies;Allumettes;Cure-dents;Sacs congel;Tire-bouchon;Bazar
Épices:Cumin;Curcuma;Paprika;Cannelle;Muscade;Thym;Laurier;Piment d'Espelette;Safran
Thés et tisanes:Verveine;Tilleul;Camomille;Menthe;Thé vert;Earl Grey;Infusion nuit
Pâtisserie:Douilles;Emporte-pièces;Levure;Sucre vanillé;Colorants;Vermicelles;Bougies anniv;Caissettes
Mercerie:Boutons;Fermetures éclair;Aiguilles;Épingles;Fil;Biais;Élastique;Pressions;Dé à coudre
Couture mamie:Canettes;Craie tailleur;Mètre ruban;Agrafes;Galons;Boutons nacre;Dentelle;Épaulettes
Tricot:Aiguilles circulaires;Crochets;Anneaux marqueurs;Restes de laine;Compte-rangs;Mohair;Jacquard
Perles:Rocailles;Swarovski;Fermoirs;Apprêts;Fil nylon;Anneaux;Bois;Nacre;Breloques
Bijoux:Bagues;Boucles d'oreilles;Colliers;Bracelets;Montres;Broches;À réparer
Bureau:Trombones;Agrafes;Punaises;Stylos;Crayons;Gommes;Post-it;Timbres
Bureau maman:Factures;Tickets;Garanties;Chéquiers;Cartes de visite;Clés USB;Lunettes
Salle de classe CP:Craies;Aimants;Gommettes;Jetons;Dés;Ciseaux;Ardoises;Bons points
Maternelle:Pompons;Yeux mobiles;Plumes;Paillettes;Cure-pipes;Pâte à modeler;Bâtonnets;Laine
Chambre de Léo:Billes;Voitures;Playmobil;Cartes Pokémon;Légo roues;Figurines;Trésors
Lego:Briques 2x4;Plaques;Roues;Fenêtres;Technic;Minifigs;Pièces rares;Vrac
Jeux de société:Dés;Pions;Sabliers;Cartes;Jetons;Règles du jeu;Pièces perdues
Figurines:Socles;Orques;Elfes;Peinture;Flocage;Pinceaux fins;Aimants 3 mm;Décalcos
Vélo:Rustines;Démonte-pneus;Patins de frein;Câbles;Rayons;Maillons rapides;Valves;Chambres à air;Plaquettes
Auto:Bougies;Ampoules H4;Fusibles plats;Colliers;Agrafes carrosserie;Joints cuivre;Balais;Écrous de roue
Mob:Gicleurs;Segments;Vis platinées;Joint culasse;Clapets;Galets vario
Plomberie:Joints 12/17;Joints 15/21;Joints 20/27;Téflon;Raccords;Filasse;Mousseurs;Robinets;Clapet
Bricolage divers:Scotch;Colle;Ficelle;Fil de fer;Papier de verre;Lames cutter;Patins feutre;Cales
Forets:Forets bois;Forets métal;Forets béton;Mèches plates;Fraises;Tarauds;Scie cloche
Perçage:2 mm;3 mm;4 mm;5 mm;6 mm;8 mm;10 mm;Embouts PZ2
Embouts:Torx;Cruciforme;Plat;Allen;Douilles 1/4;Porte-embouts;Rallonge
Abrasifs:Grain 80;Grain 120;Grain 180;Grain 240;Grain 400;Laine d'acier;Disques Velcro
Impression 3D:Buses 0.4;Buses 0.6;Tubes PTFE;Plateau PEI;Courroies GT2;Roulements 608;Ventilos;Thermistances;Échantillons filament
Salle de bain:Cotons-tiges;Pinces à cheveux;Limes;Chouchous;Lentilles;Rasoirs;Échantillons;Coupe-ongles
Pharmacie:Doliprane;Pansements;Thermomètre;Sparadrap;Collyre;Sérum phy;Compresses;Homéopathie;Antiseptique
Pilulier:Lun;Mar;Mer;Jeu;Ven;Sam;Dim
Jardin:Graines tomates;Graines radis;Haricots;Étiquettes;Tuteurs;Raphia;Goutteurs;Bulbes;Anti-limaces
Semences:Carottes;Courgettes;Potiron;Épinards;Basilic;Persil;Ciboulette;Capucines;Cosmos
Arrosage:Raccords Gardena;Tés;Coudes;Bouchons;Piquets;Joints;Programmateur
Pêche:Hameçons n°8;Hameçons n°12;Émerillons;Plombs;Bouchons;Cuillères;Leurres souples;Bas de ligne;Mouches
Animaux:Croquettes;Laisse;Tire-tique;Vermifuge;Herbe à chat;Grelots;Carnet de santé
Timbres:France;Colonies;Europe;Asie;Doubles;À trier;Pinces
Monnaies:Francs;Centimes;Euros;Étrangères;Commémoratives;Billets;Romaines
Minéraux:Quartz;Améthyste;Fossiles;Pyrite;Agates;Coquillages;Sable du monde
Train HO:Rails;Éclisses;Aiguillages;Attelages;Personnages;Arbres;Signaux;Bogies
Maquettes:Colle;Mastic;Décals;Pièces grises;Hélices;Peinture Humbrol;Verrières;Mâts
Photo:Filtres;Cartes SD;Batteries;Bouchons d'objectif;Diapos;Négatifs;Pellicules;Déclencheur souple
Musique:Médiators;Cordes mi;Cordes la;Capodastre;Anches 2½;Accordeur;Colophane;Sourdines
Sono:Jack 6,35;XLR;RCA;Bonnettes;Piles micro;Fusibles;Gaffer
Aquarelle:Godets;Pinceaux;Gomme à masquer;Fusains;Pastels;Encres;Couteaux;Fixatif
Peinture:Blanc;Jaune;Ocre;Rouge;Bleu;Vert;Terre de Sienne;Noir
Scrapbooking:Washi;Tampons;Encreurs;Rubans;Perforatrices;Stickers;Embellissements;Oeillets
Entrée:Clés;Monnaie;Masques;Gants;Courrier;Jetons caddie;Parapluie pliant
Clés:Maison;Cave;Voiture;Boîte aux lettres;Grenier;Voisins;Vélo;Inconnues
Famille:Papa;Maman;Enfants;Mamie;Le chat;Tout le monde
Tiroir fourre-tout:Bidules;Trucs;Machins;Restes;Je sais pas;À jeter?;Notices
Ampoules:E27;E14;GU10;G9;B22;Halogène;LED;Veilleuses
Boulonnerie inox:M4;M5;M6;M8;Écrous frein;Écrous borgnes;Papillons;Rond. larges;Rond. Grower
Tetes fraisees:3x12;3x16;3x25;4x30;pcs neuves;en vrac
Rondelles:Ø 3;Ø 4;Ø 5;Ø 6;Ø 8;éventail;plates;caoutchouc
visserie:vis placo;vis agglo;vis parker;tirefonds;ecrous cage;tiges filetees;goujons
Clous et pointes:Pointes 30 mm;Pointes 50 mm;Semences;Cavaliers;Clous tapissier;Tête d'homme;Clous acier
Menuiserie:Tourillons 8;Lamelles;Colle bois;Vis de lit;Ferme-porte;Paumelles;Cache-vis;Pinces
Soudure:Étain;Flux;Tresse;Pannes;Troisième main;Éponge;Gaine thermo
Arduino:Uno;Nano;ESP8266;Capteurs;Afficheurs;Moteurs pas à pas;Fils Dupont;Shields;Boutons poussoirs
Informatique:Barrettes RAM;Disques SSD;Vis PC;Pâte thermique;Souris;Clés Wi-Fi;Nappes;Webcams
Téléphone:Coques;Écouteurs;Trombone SIM;Vieux portables;Verre trempé;Batterie externe
Noël:Crochets sapin;Santons;Guirlande;Étoiles;Boules mini;Ruban cadeau;Étiquettes cadeaux
Calendrier de l'Avent:1;2;3;4;5;6;7;8;9
Camping:Sardines;Mousquetons;Lampe frontale;Cartouche gaz;Couteau;Anti-moustique;Boussole;Briquet
Bateau:Manilles;Poulies;Goupilles;Garcettes;Aiguille à voile;Fusées;Anodes
Boutique:Étiquettes;Rouleaux caisse;Sachets;Noeuds;Rendu monnaie;Bons cadeaux;Antivols
Papiers:Impôts;Banque;EDF;Assurances;Mutuelle;École;À payer;Classé
Classement:A-E;F-J;K-O;P-T;U-Z
Horlogerie:Aiguilles;Verres;Barrettes;Couronnes;Ressorts de barillet;Piles 364;Cadrans;Mouvements
Coiffure:Bigoudis;Épingles;Pinces croco;Peignes;Lames;Filets;Barrettes
Ongles:Vernis;Limes 180;Capsules;Strass;Dissolvant;Repousse-cuticules
Infirmerie:Aiguilles 23G;Seringues;Lancettes;Bandes;Gants S;Gants M;Stéri-strip
Labo:Cônes jaunes;Cônes bleus;Tubes 2 ml;Lames;Lamelles;Barreaux aimantés;Papier pH
Café:Expresso;Ristretto;Déca;Lungo;Sucre;Touillettes;Filtres
Cave à vin:Bouchons;Capsules;Étiquettes;Densimètre;Soufre;Becs verseurs
Pièces détachées:Lave-vaisselle;Aspirateur;Cocotte;Volets;Chaudière;Machine à coudre;Tondeuse
Poterie:Mirettes;Estèques;Émaux;Éponges;Cônes;Tampons terre
Modelisme RC:Pignons;Rotules;Clips carro;Amortos;Servos;Lipo;Prises XT60
Cuir:Rivets;Oeillets;Boucles;Fil lin;Emporte-pièce;Alènes;Boutons Chicago;Cire
Drone:Hélices;Moteurs;Antennes;Vis M2;Straps;Amortisseurs
Ruches:Cadres;Pointes;Marqueur reine;Grilles;Allume-fumoir;Étiquettes miel
Loisirs créatifs:Fimo;Résine;Moules;Colle à paillettes;Origami;Mosaïque;Ruban satin
Buanderie:Chaussettes seules;Pinces à linge;Détachant;Boutons de rechange;Thermocollants;Filet linge
Placard entrée:Ampoules;Piles;Lampe torche;Scotch d'emballage;Cirage;Lacets;Tournevis
Pétanque & co:Cochonnets;Mètre;Chiffon;Score;Sifflet
Grenier:Cartes postales;Dents de lait;Lettres;Médailles;Photos d'identité;Porte-clés;Pin's;Capsules champagne
:vis;clous;piles;ficelle
Tiroirs atelier 2:Mèches;Lames scie sauteuse;Serre-joints mini;Gonds;Verrous;Aimants;Roulettes;Pieds réglables
Bricoles enfants:Autocollants;Élastiques loom;Feutres;Taille-crayons;Craies grasses;Toupies;Bracelets
#Spanish
Taller:Tornillos;Tuercas;Arandelas;Tacos;Clavos;Alcayatas;Varios
Taller 2:tornillos madera;tornillos chapa;tornillos métrica;tuercas;arandelas;remaches;muelles
Tornillos M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;Insertos
Rosca chapa:2,9x13;3,5x16;3,5x25;4,2x19;4,8x32;Pladur;Autotaladrantes
Tornillería inox:M4;M5;M6;M8;Autoblocantes;Ciegas;Mariposas;Grower;Allen
Ferretería:Bisagras;Escuadras;Pestillos;Tiradores;Cáncamos;Ganchos;Candados;Cadenas;Topes
Tacos:Taco 5;Taco 6;Taco 8;Taco 10;Pladur;Metálicos;Químico
Clavos:Puntas 20 mm;Puntas 40 mm;Tachuelas;Grapas;Clavos acero;Chinchetas;Escarpias
Electricidad:Regletas;Fusibles;Interruptores;Enchufes;Portalámparas;Cinta aislante;Terminales;Bridas
Electrónica:Resistencias;Condensadores;Diodos;Transistores;LEDs;Integrados;Potenciómetros;Zócalos;Pulsadores
Resistencias:220 Ω;330 Ω;1K;4K7;10K;47K;100K;1M
Cables:USB-C;Micro USB;HDMI;Red;Audio;Cargadores;Adaptadores;Alargadores
Pilas:AA;AAA;9V;Botón;Recargables;Gastadas;Linternas
Bombillas:E27;E14;GU10;G9;LED;Halógenas;Cebadores
Cocina:Corchos;Velas;Cerillas;Palillos;Gomas;Pinzas;Abrelatas;Pajitas;Imanes nevera
Especias:Pimentón;Comino;Canela;Orégano;Clavo;Laurel;Azafrán;Nuez moscada;Cúrcuma
Infusiones:Manzanilla;Poleo;Tila;Té verde;Té negro;Hierba luisa;Azúcar;Sacarina
Repostería:Boquillas;Moldes;Levadura;Colorantes;Fideos de colores;Velas cumple;Cortapastas;Anís
Costura:Hilos;Agujas;Botones;Cremalleras;Alfileres;Corchetes;Elástico;Dedales;Imperdibles
Costurero abuela:Botones blancos;Botones negros;Canillas;Bies;Encaje;Automáticos;Cinta métrica;Jaboncillo
Punto y ganchillo:Agujas circulares;Ganchillos;Marcadores;Restos lana;Contador;Pompones
Abalorios:Mostacilla;Cierres;Anillas;Hilo nylon;Cuentas madera;Chafas;Dijes;Cordón cuero
Joyero:Anillos;Pendientes;Collares;Pulseras;Relojes;Gemelos;Plata;Bisutería
Oficina:Clips;Grapas;Bolis;Lápices;Gomas de borrar;Post-it;Subrayadores;Sellos;Celo
Escritorio:plumas;marcadores;tijeras;pegamento;notas;memorias usb;calculadora;tarjetas
Aula 2ºB:Tizas;Imanes;Dados;Regletas;Pegatinas;Punzones;Gomets;Sacapuntas;Fichas
Infantil:Plastilina;Ojos móviles;Purpurina;Limpiapipas;Plumas;Botones grandes;Palitos;Papel seda
Cuarto niños:Canicas;Cochecitos;Muñecos;Cromos;Peonzas;Dinosaurios;Lego ruedas;Puzzle
Lego:Ladrillos;Placas;Ruedas;Ventanas;Muñequitos;Technic;Bisagras;Transparentes
Juegos de mesa:Dados;Fichas;Naipes;Relojes de arena;Dominó;Parchís;Instrucciones
Miniaturas:Peanas;Orcos;Enanos;Pinturas;Césped;Imanes;Brocas 1 mm;Masilla verde
Bici:Parches;Cámaras;Pastillas;Radios;Eslabones;Cables freno;Fundas;Válvulas;Desmontables
Coche:Bujías;Bombillas H7;Fusibles;Abrazaderas;Grapas plástico;Tapacubos;Escobillas;Ambientador
Moto:Chiclés;Juntas;Segmentos;Rodillos;Retenes;Manetas;Tornillos carenado;Intermitentes
Fontanería:Juntas 1/2";Juntas 3/4";Teflón;Racores;Latiguillos;Aireadores;Codos;Tapones;Estopa
Plomería:Llaves de paso;Empaques;Niples;Coples;Tee 1/2;Cinta teflon;Herrajes WC
Brocas:Madera;Metal;Pared;Widia 6;Widia 8;Pala;Coronas;Avellanador;Cristal
Brocas HSS:1 mm;1,5 mm;2 mm;2,5 mm;3 mm;3,5 mm;4 mm;5 mm
Puntas:PH1;PH2;PZ2;Torx 20;Torx 25;Allen;Planas;Vasos;Adaptador
Lijas:Grano 60;Grano 100;Grano 150;Grano 220;Grano 400;Lana acero;Discos;Esponjas
Impresora 3D:Boquillas 0,4;Boquillas 0,8;Teflon;Correas;Rodamientos;Ventiladores;Termistores;Muestras;Espátula
Baño:Horquillas;Coleteros;Bastoncillos;Limas;Cortaúñas;Pinzas;Lentillas;Muestras;Hilo dental
Botiquín:Tiritas;Ibuprofeno;Paracetamol;Gasas;Termómetro;Betadine;Esparadrapo;Colirio;Jarabe
Pastillas:L;M;X;J;V;S;D
Semana:Lunes;Martes;Miércoles;Jueves;Viernes;Sábado;Domingo
Jardín:Semillas tomate;Semillas lechuga;Rábanos;Bulbos;Etiquetas;Alambre;Abono;Guantes;Goteros
Semillas:Zanahoria;Pepino;Calabaza;Pimiento;Albahaca;Perejil;Cilantro;Girasol;Habas
Riego:Codos 16 mm;Tes;Tapones;Goteros 4 l/h;Microtubo;Piquetas;Electroválvula
Pesca:Anzuelos nº 6;Anzuelos nº 10;Plomos;Emerillones;Boyas;Cucharillas;Vinilos;Bajos de línea;Señuelos
Mascotas:Premios;Correa;Quitapulgas;Cepillo;Cascabeles;Cartilla;Bolsitas;Pienso
Acuario:Ventosas;Difusores;Comida escamas;Test pH;Perlón;Macarrón;Plantas
Monedas:Pesetas;Duros;Céntimos;Extranjeras;Conmemorativas;Billetes;Plata;Repes
Sellos:España;América;Europa;Usados;Nuevos;Por clasificar;Charnelas
Minerales:Cuarzo;Pirita;Fósiles;Geodas;Conchas;Malaquita;Aragonito;Arena playas
Trenes N:Vías;Desvíos;Enganches;Figuras;Árboles;Luces;Bridas de vía;Decoders
Maquetas:Calcas;Masilla;Pinceles;Hélices;Cristales;Cadenas;Fotograbado;Palillos;Mástiles
Fotografía:Filtros;Tarjetas SD;Baterías;Tapas;Carretes;Diapositivas;Negativos;Zapata trípode
Música:Púas;Cuerdas;Cejilla;Cañas;Afinador;Jacks;Baquetas;Resina;Boquilla trompeta
Manualidades:Fieltro;Cintas;Goma eva;Silicona;Pegatinas;Troqueles;Sellos;Washi tape;Resina
Pinturas:Blanco;Amarillo;Naranja;Rojo;Azul;Verde;Marrón;Negro;Dorado
Acuarelas:Godets;Pinceles finos;Pinceles gruesos;Carboncillos;Sanguina;Esponja;Tinta china
Entrada:Llaves;Monedas;Mascarillas;Cartas;Gafas;Pañuelos;Tarjeta bus
Llaves:Casa;Trastero;Coche;Buzón;Playa;Pueblo;Vecinos;No sé
Familia:Papá;Mamá;Niños;Abuelos;Perro;Todos
Cajón de sastre:Cosas;Chismes;Trastos;Cachivaches;Por arreglar;Tirar?;Manuales
Papeleo:Facturas;Recibos;Garantías;Seguro;Banco;Hacienda;Colegio;Pendiente;Pagado
Archivo:A-C;D-H;I-M;N-R;S-Z
Cajonera gris:Tornillos largos;Tornillos cortos;Tuercas 1/4;Tuercas 5/16;Rondanas;Pijas;Taquetes;Chilillos
Carpintería:Espigas 6;Espigas 8;Galletas;Cola blanca;Bisagras cazoleta;Soportes balda;Tapatornillos;Guías;Lápiz carpintero
Soldadura:Estaño;Flux;Malla;Puntas soldador;Termorretráctil;Electrodos;Boquillas 0.8;Difusores
Robótica:Servos;Sensores;Motores DC;Ruedas;Arduino;Jumpers;Protoboard;Pantallas;Portapilas
Informática:Memorias RAM;Discos;Tornillos PC;Pasta térmica;Ratones;Conectores RJ45;Latiguillos red;Antenas wifi
Móviles:Fundas;Auriculares;Pincho SIM;Móviles viejos;Protectores;Power bank
Navidad:Figuras belén;Espumillón;Bolas pequeñas;Luces;Lazos;Ganchitos;Estrella
Camping:Piquetas;Mosquetones;Frontal;Navaja;Repelente;Brújula;Cuerda;Mecheros;Silbato
Barco:Grilletes;Poleas;Pasadores;Cabos finos;Ánodos;Bengalas;Impulsor
Tienda:Etiquetas;Rollos caja;Bolsitas;Lazos;Cambio;Vales;Alarmas
Relojería:Pasadores;Coronas;Cristales;Manecillas;Pilas 377;Correas;Juntas tóricas;Volantes
Peluquería:Rulos;Horquillas;Pinzas;Peines;Cuchillas;Tintes;Redecillas
Uñas:Esmaltes;Limas;Tips;Brillantes;Quitaesmalte;Palitos naranjo;Gel
Enfermería:Agujas;Jeringas 2 ml;Jeringas 5 ml;Lancetas;Vendas;Guantes M;Guantes L;Apósitos
Laboratorio:Puntas 200 µl;Puntas 1000 µl;Tubos;Portas;Cubres;Imanes agitador;Parafilm
Café:Espresso;Descafeinado;Cápsulas;Filtros;Cucharillas;Azucarillos;Leche en polvo
Repuestos:Lavadora;Persianas;Aspiradora;Cafetera;Olla rápida;Ventilador;Nevera
Persianas:Topes;Cinta 22 mm;Tapones;Poleas;Tirantes;Discos
Cuero:Remaches;Ojales;Hebillas;Hilo encerado;Sacabocados;Leznas;Tintes
Garage abuelo:bulones;tuercas;arandelas;tarugos;clavos;mechas;fusibles;lamparitas
Cocina chica:Fósforos;Repasadores;Bombillas mate;Yerba;Sorbetes;Banditas;Broches
Sueltos:Tornillitos;Gafas;Relojes;Lupa;Tornillos gafas;Destornilladores
Lavandería:Calcetines sueltos;Pinzas ropa;Quitamanchas;Parches;Botones repuesto;Quitapelusas
Cosas raras:Imanes;Bolas acero;Lentes;Engranajes;Poleas;Ejes;Ventosas;Muelles pequeños
Recuerdos:Dientes leche;Entradas;Fotos carnet;Postales;Pulseras hospital;Cartas;Medallas
Tornillos:3x20;3x30;4x40;4x50;5x60;5x70;sin clasificar
Uniones:Tuercas M6;Tuercas M8;Contratuercas;Varilla roscada;Prisioneros;Tirafondos;Pernos;Chavetas;Pasadores
:tornillos;pilas;cables;otros
Cajones pasillo:Destornilladores;Cinta americana;Cordones;Betún;Metro;Bombillas;Alicates;Super glue
Taller costura:Hombreras;Entretela;Velcro;Ribetes;Lentejuelas;Hilo bordar;Tizas;Patrones
Clase música:Boquillas;Lengüetas 2;Lengüetas 3;Aceite pistones;Paños;Partituras;Diapasón
Despensa:Sobres sopa;Gelatina;Caldo;Frutos secos;Semillas chía;Chicles;Caramelos;Galletas
Colección:Chapas;Llaveros;Pins;Mecheros;Dedales;Canicas;Cajas de cerillas;Abanicos
Zona láser:Lentes;Boquillas;Acrílico 3 mm;Contrachapado;Espejos;Correas;Pines panal
#Italian
Officina:Viti;Dadi;Rondelle;Tasselli;Chiodi;Bulloni;Ganci
Garage:viti legno;viti ferro;dadi;rondelle;rivetti;molle;fascette;varie
Viti M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Inserti ottone
Viti truciolare:3x16;3,5x30;4x40;4,5x50;5x70;6x100;autoforanti
Bulloneria:Dadi M4;Dadi M5;Dadi M6;Dadi M8;Autobloccanti;Dadi ciechi;Galletti;Grani;Barre filettate
Tasselli:Fischer 5;Fischer 6;Fischer 8;Fischer 10;Cartongesso;Chimico;Occhioli
Chiodi:Chiodi 20 mm;Chiodi 40 mm;Groppini;Semenze;Chiodi acciaio;Puntine;Attaccaglie
Ferramenta:Cerniere;Squadrette;Pomelli;Chiavistelli;Reggimensola;Lucchetti;Copiglie;Moschettoni
Punte trapano:Legno;Ferro;Muro;Ø 3;Ø 5;Ø 6;Ø 8;Svasatore;Frese
Inserti:PH2;PZ2;Torx;Brugola;Taglio;Bussole 1/4;Portainserti
Elettricista:Mammut;Fusibili;Interruttori;Frutti Vimar;Nastro isolante;Capicorda;Puntalini;Portalampada;Forbox
Elettronica:Resistenze;Condensatori;Diodi;Transistor;LED;Potenziometri;Integrati;Pulsanti;Relè
Cavi:USB-C;Micro USB;HDMI;Rete;Jack;Caricabatterie;Prolunghe;Adattatori
Pile:Stilo AA;Ministilo AAA;9V;Bottone;Ricaricabili;Scariche
Lampadine:E27;E14;GU10;G9;R7s;Alogene;LED
Idraulica:Guarnizioni 1/2";Guarnizioni 3/4";O-ring;Teflon;Canapa;Raccordi;Rompigetto;Sifoni;Flessibili
Stampa 3D:Ugelli 0.4;Ugelli 0.6;Tubo PTFE;Cinghie;Cuscinetti 608;Ventole;Termistori;Magnetini;Campioni filamento
Bicicletta:Toppe;Camere d'aria;Pattini freno;Raggi;Nippli;Guaine;Falsamaglia;Valvole
Vespa:Getti;Fasce;Candele;Puntine platinate;Cavi frizione;Guarnizioni carter;Paraolio
Auto:Lampadine H7;Fusibili;Clip paraurti;Candele;Spazzole;Bulloni ruota;Copri valvole
Cucina:Tappi;Elastici;Candeline;Fiammiferi;Stuzzicadenti;Mollette;Cavatappi;Cannucce;Spago
Spezie:Origano;Peperoncino;Curcuma;Cannella;Noce moscata;Alloro;Rosmarino;Zafferano;Chiodi garofano
Tisane:Camomilla;Finocchio;Menta;Tè verde;Tè nero;Zenzero;Zucchero;Miele bustine
Dolci:Beccucci;Tagliabiscotti;Lievito;Vanillina;Coloranti;Codette;Pirottini
Caffè:Cialde;Capsule;Decaffeinato;Orzo;Filtri moka;Guarnizioni moka;Cucchiaini
Cucito:Bottoni;Cerniere lampo;Aghi;Spilli;Filo;Elastico;Automatici;Ditali;Spille da balia
Cassetto nonna:Bottoni madreperla;Pizzi;Sbieco;Gessetti;Spoline;Metro;Uncinetti;Passamaneria
Maglia:Ferri circolari;Uncinetti 3-5;Segnapunti;Avanzi lana;Contagiri;Fettuccia
Perline:Conterie;Chiusure;Anellini;Filo nylon;Legno;Ciondoli;Schiaccini;Murrine
Gioielli:Anelli;Orecchini;Collane;Bracciali;Orologi;Spille;Gemelli
Ufficio:Graffette;Punti metallici;Penne;Matite;Gomme;Evidenziatori;Post-it;Francobolli;Timbri
Scuola:Gessetti;Colla stick;Temperini;Righelli;Compasso;Regoli;Pennarelli;Adesivi;Quadretti
Cameretta:Biglie;Macchinine;Figurine;Dinosauri;Lego ruote;Bambole;Trottole;Sorpresine Kinder
Giochi da tavolo:Dadi;Pedine;Carte;Clessidre;Segnalini;Miniature;Regolamenti
Bagno:Forcine;Elastici capelli;Cotton fioc;Limette;Pinzette;Lenti a contatto;Campioncini;Rasoi
Medicine:Cerotti;Tachipirina;Garze;Termometro;Collirio;Disinfettante;Fermenti;Aerosol
Pastiglie:Lun;Mar;Mer;Gio;Ven;Sab;Dom
Orto:Semi pomodoro;Semi zucchine;Rucola;Basilico;Prezzemolo;Cartellini;Legacci;Bulbi;Gocciolatori
Pesca:Ami 8;Ami 12;Piombini;Girelle;Galleggianti;Cucchiaini;Finali;Mosche;Silicone
Animali:Crocchette;Guinzaglio;Antipulci;Spazzola;Sonaglini;Libretto;Sacchetti
Monete:Lire;Centesimi;Euro;Estere;Argento;Banconote;Doppioni;Da pulire
Francobolli:Italia;Vaticano;San Marino;Europa;Usati;Linguelle
Trenini:Binari;Scambi;Ganci;Omini;Alberelli;Lampioni;Decoder;Pantografi
Modellismo:Decal;Stucco;Pennellini;Eliche;Balsa;Catene;Fotoincisioni;Bozzelli
Foto:Filtri;Schede SD;Rullini;Diapositive;Tappi;Batterie;Negativi
Musica:Plettri;Corde Mi;Corde La;Capotasto;Ance;Accordatore;Pece;Spinotti
Colori:Bianco;Giallo;Arancio;Rosso;Blu;Verde;Terra d'ombra;Nero avorio;Oro
Belle arti:Pennini;Sanguigna;Carboncini;Acquerelli;Spatole;Gomma pane;China;Tempere
Ingresso:Chiavi;Monetine;Mascherine;Occhiali;Posta;Gettoni carrello;Fazzoletti
Chiavi:Casa;Cantina;Macchina;Cancello;Mare;Zia;Boh
Famiglia:Papà;Mamma;Giulia;Marco;Nonni;Gatto;Tutti
Documenti:Bollette;Scontrini;Garanzie;Banca;Assicurazione;Condominio;Da pagare;Pagate;730
Cianfrusaglie:Cose;Robe varie;Avanzi;Da riparare;Istruzioni;Non si sa;Buttare?
Falegnameria:Spine 6;Spine 8;Colla vinilica;Lamelli;Cerniere tazza;Reggipiani;Carta vetro 80;Carta vetro 120;Tappini
Saldatura:Stagno;Flussante;Trecciola;Punte;Termorestringente;Elettrodi;Ugelli MIG
Presepe:Pastori;Pecore;Muschio;Lucine;Casette;Sassolini;Re Magi
Campeggio:Picchetti;Tiranti;Torcia;Coltellino;Bussola;Zampironi;Accendini
Barca:Grilli;Moschettoni;Coppiglie;Zinchi;Ago da vela;Girante
Ricambi:Lavatrice;Tapparelle;Aspirapolvere;Caldaia;Forno;Pentola a pressione
Minuteria:rondelle grower;seeger;dadi gabbia;spine elastiche;linguette;ingrassatori;piedini
Laboratorio orologi:Vetri;Corone;Lancette;Anse;Pile 364;Bilancieri;Cinturini
:viti;dadi;pile;altro
#Dutch
Werkplaats:Schroeven;Moeren;Ringen;Pluggen;Spijkers;Bouten;Haken
Schuur links:schroeven;moeren;bouten;ringen;veren;popnagels;diversen
Schroeven M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Inserts
Spaanplaatschroeven:3x16;3,5x30;4x40;4,5x50;5x60;5x80;Gipsplaat;Vlonder
Moeren:M3;M4;M5;M6;M8;Borgmoeren;Dopmoeren;Vleugelmoeren;Slagmoeren
Pluggen:Plug 5 mm;Plug 6 mm;Plug 8 mm;Plug 10 mm;Hollewand;Keilbouten;Gasbeton
Spijkers:Draadnagels 30;Draadnagels 50;Kopspijkers;Asfaltnagels;Nietjes;Krammen;Punaises;Schilderijhaken
IJzerwaren:Scharnieren;Hoekjes;Grendels;Knoppen;Plankdragers;Hangslotjes;Splitpennen;Magneetsnappers;Kabelogen
Boortjes:Hout;Metaal;Steen;Speedboor;Ø 4;Ø 6;Ø 8;Gatzaag;Verzinkboor
Bitjes:PZ2;PH2;Torx 20;Torx 25;Inbus;Sleuf;Doppen;Bithouder
Elektra:Lasdoppen;Wago's;Kroonsteentjes;Zekeringen;Schakelaars;Stekkers;Inbouwdozen;Isolatietape;Krimpkous
Elektronica:Weerstanden;Condensatoren;Diodes;Transistors;LEDjes;Potmeters;IC's;Knopjes;Printjes
Kabels:USB-C;Micro-USB;HDMI;Netwerk;Audio;Opladers;Verloopjes;Verlengsnoer
Batterijen:AA penlite;AAA;9V;Knoopcellen;Oplaadbaar;Leeg
Lampjes:E27;E14;GU10;G4;Halogeen;LED;Kerstlampjes;Starters
Loodgieter:Rubbertjes 1/2";Rubbertjes 3/4";Teflontape;Knelkoppelingen;Kraanleertjes;Perlators;Sifonringen;Beugels 15 mm
3D-printer:Nozzles 0.4;Nozzles 0.6;PTFE;Riemen;Lagers;Fans;Magneetjes;Teststukjes;Spatel
Fiets:Bandenplak;Ventielen;Remblokjes;Spaken;Kettingschakels;Fietslampjes;Bel;Ventieldopjes;Binnenbanden
Auto:Zekeringen;Lampjes H4;Bougies;Slangklemmen;Bekledingsclips;Wielmoeren;Ruitenwissers
Brommer:Sproeiers;Zuigerveren;Pakkingen;Koppelingsveren;Bougiedop;Knipperlichten
Keuken:Kurken;Elastiekjes;Kaarsjes;Lucifers;Prikkers;Clipjes;Flesopener;Theelichtjes;Rommel
Kruiden:Kaneel;Nootmuskaat;Paprikapoeder;Kerrie;Laurier;Tijm;Komijn;Kruidnagel;Ketoembar
Thee:Kamille;Munt;Rooibos;Groene thee;Zoethout;Earl Grey;Suikerzakjes
Bakspullen:Spuitmondjes;Uitstekers;Bakpoeder;Vanillesuiker;Hagelslag;Kleurstof;Cakevormpjes;Marsepein
Naaidoos:Knopen;Ritsen;Naalden;Spelden;Garen;Elastiek;Drukkers;Vingerhoed;Veiligheidsspelden
Naaikamer:Spoeltjes;Biaisband;Kant;Krijtjes;Centimeter;Tornmesje;Klittenband;Lint;Stofjes
Breien & haken:Rondbreinaalden;Haaknaalden;Stekenmarkeerders;Restjes wol;Toerenteller;Pompons
Kralen:Rocailles;Slotjes;Ringetjes;Nylondraad;Houten kralen;Bedels;Knijpkralen;Leer
Sieraden:Ringen;Oorbellen;Kettingen;Armbanden;Horloges;Broches;Kapot
Kantoor:Paperclips;Nietjes;Pennen;Potloden;Gummen;Post-its;Postzegels;Plakband;Markeerstiften
Klaslokaal:Krijt;Magneten;Dobbelstenen;Stickers;Scharen;Lijmstiften;Rekenblokjes;Fiches;Puntenslijpers
Knutselkast:Wiebeloogjes;Chenilledraad;Glitters;Veertjes;Vilt;Klei;Foam;IJslollystokjes;Stempels
Kinderkamer:Knikkers;Autootjes;Poppetjes;Dino's;Playmobil;Strijkkralen;Tollen;Pokémonkaarten
LEGO:Stenen 2x4;Plaatjes;Wielen;Raampjes;Technic;Poppetjes;Doorzichtig;Restjes
Spelletjes:Dobbelstenen;Pionnen;Zandlopers;Kaarten;Damstenen;Spelregels
Badkamer:Haarspeldjes;Elastieken;Wattenstaafjes;Nagelvijl;Pincet;Lenzen;Monsters;Scheermesjes;Floss
Medicijnen:Pleisters;Paracetamol;Verband;Thermometer;Neusspray;Oogdruppels;Jodium;Hoestdrank
Pillen:ma;di;wo;do;vr;za;zo
Tuin:Tomatenzaad;Slazaad;Radijsjes;Bloembollen;Bindtouw;Plantlabels;Druppelaars;Handschoenen
Zaden:Wortel;Boontjes;Pompoen;Komkommer;Peterselie;Bieslook;Zonnebloem;Oost-Indische kers
Visspullen:Haakjes 10;Haakjes 14;Loodjes;Wartels;Dobbers;Spinners;Onderlijnen;Boilies
Huisdieren:Snoepjes;Riem;Vlooienband;Tekentang;Poepzakjes;Kattenkruid;Paspoort
Munten:Guldens;Kwartjes;Dubbeltjes;Stuivers;Euro's;Buitenland;Zilver
Treinen:Rails;Wissels;Koppelingen;Poppetjes;Boompjes;Seinen;Bovenleiding
Foto:Filters;SD-kaartjes;Accu's;Lensdoppen;Dia's;Negatieven;Rolletjes
Muziek:Plectrums;Snaren;Capo;Rietjes;Stemapparaat;Hars;Stokken
Halkast:Sleutels;Kleingeld;Mondkapjes;Zonnebrillen;Post;OV-kaarten;Winkelwagenmuntjes
Sleutels:Voordeur;Achterdeur;Schuur;Auto;Buren;Fietsen;Onbekend
Gezin:Papa;Mama;Sanne;Daan;Opa & oma;Hond;Iedereen
Papieren:Rekeningen;Bonnetjes;Garantie;Verzekering;Belasting;School;Nog doen;Klaar
Rommella:Prullen;Dingetjes;Losse eindjes;Kan weg?;Van alles;Handleidingen
Schilderen:Kwasten;Rollertjes;Schuurpapier 80;Schuurpapier 120;Schuurpapier 240;Afplaktape;Plamuur;Kitspuitjes
Houtbewerking:Deuvels 6;Deuvels 8;Lamellen;Houtlijm;Potscharnieren;Frezen;Lijmklemmetjes;Beitels
Solderen:Tin;Flux;Zuiglitze;Stiften;Draadjes;Derde hand
Caravan:Haringen;Scheerlijnen;Mepal;Zaklamp;Gasslang;Muggenstekkers;Waterpomp
Boot:Harpjes;Blokjes;Musketons;Takelgaren;Zeilnaald;Anode
Kerst:Haakjes;Ballen;Slingers;Piek;Kaartjes;Kribbetje
Sinterklaas:Pepernoten;Cadeaulint;Chocoladeletters;Gedichten;Mijters
:schroeven;spijkers;lampen;tape
Reserveonderdelen:Vaatwasser;Stofzuiger;Senseo;Scheerapparaat;Rolgordijn;Wasmachine
#Polish
Warsztat:Śruby;Nakrętki;Podkładki;Wkręty;Kołki;Gwoździe;Różne
Garaż lewa:śruby;nakrętki;podkładki;wkręty;nity;sprężyny;zawleczki;opaski
Śruby M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Wkładki gwintowane
Wkręty:3x16;3,5x25;3,5x35;4x40;4x50;5x70;GK;Farmerskie;Do blachy
Nakrętki:M3;M4;M5;M6;M8;Samohamowne;Kołpakowe;Motylkowe;Klatkowe
Śruby imbusowe:M4x10;M4x16;M5x20;M5x30;M6x25;M6x40;Dociskowe;Pręty gwint.
Kołki:Fi 6;Fi 8;Fi 10;Do gipsu;Molly;Szybki montaż;Kotwy
Gwoździe:20 mm;40 mm;60 mm;Papiaki;Tapicerskie;Zszywki;Skoble;Pinezki;Haczyki
Okucia:Zawiasy;Kątowniki;Gałki;Zasuwki;Podpórki półek;Kłódki;Karabińczyki;Uchwyty;Zatrzaski
Wiertła:Do drewna;Do metalu;Do betonu;Fi 3;Fi 4;Fi 5;SDS;Otwornice;Pogłębiacz
Bity:PH2;PZ2;Torx;Imbus;Płaskie;Nasadki;Przedłużka
Elektryka:Kostki;Wago;Bezpieczniki;Włączniki;Gniazdka;Wtyczki;Taśma izolacyjna;Koszulki;Tulejki
Elektronika:Rezystory;Kondensatory;Diody;Tranzystory;LEDy;Potencjometry;Układy scalone;Przekaźniki;Kwarce
Kable:USB-C;Micro USB;HDMI;Sieciowe;Audio;Ładowarki;Przejściówki;Zasilacze
Baterie:Paluszki AA;Małe AAA;9V;Pastylki CR2032;Akumulatorki;Zużyte
Żarówki:E27;E14;GU10;G9;Halogeny;LED;Samochodowe
Hydraulika:Uszczelki 1/2";Uszczelki 3/4";Pakuły;Teflon;Kolanka;Nyple;Mufy;Zawory;Perlatory
Druk 3D:Dysze 0.4;Dysze 0.6;Rurki PTFE;Paski GT2;Łożyska;Wentylatory;Magnesy 6x3;Próbki filamentu
Rower:Łatki;Dętki;Klocki;Szprychy;Spinki łańcucha;Linki;Pancerze;Wentyle;Dzwonek
Auto:Świece;Bezpieczniki;Spinki tapicerki;Opaski zaciskowe;Żarówki H7;Korek oleju;Wycieraczki
WSK i Komarek:Dysze gaźnika;Pierścienie;Platynki;Uszczelniacze;Klin;Cewka
Kuchnia:Korki;Gumki;Świeczki;Zapałki;Wykałaczki;Klipsy;Otwieracz;Słomki;Klamerki
Przyprawy:Pieprz;Papryka;Kminek;Majeranek;Cynamon;Goździki;Liść laurowy;Ziele angielskie;Kurkuma
Herbaty:Mięta;Rumianek;Melisa;Zielona;Owocowa;Czarna;Cukier;Lipa
Pieczenie:Foremki;Tylki;Proszek do pieczenia;Cukier waniliowy;Posypka;Barwniki;Papilotki;Drożdże
Szycie:Guziki;Zamki;Igły;Szpilki;Nici;Gumka;Zatrzaski;Naparstki;Agrafki
Pracownia:Bębenki;Koronka;Lamówka;Kreda;Rzepy;Haftki;Cekiny;Wstążki;Mulina
Druty i szydełko:Druty na żyłce;Szydełka;Znaczniki;Resztki włóczki;Licznik rzędów;Pompony
Koraliki:Toho;Zapięcia;Kółeczka;Żyłka;Drewniane;Zawieszki;Rzemyki;Bigle
Biżuteria:Pierścionki;Kolczyki;Łańcuszki;Bransoletki;Zegarki;Broszki;Bursztyny
Biurko:Spinacze;Zszywki;Długopisy;Ołówki;Gumki;Karteczki;Zakreślacze;Znaczki;Pendrive'y
Klasa 2a:Kreda;Magnesy;Kostki;Liczmany;Naklejki;Nożyczki;Kleje;Temperówki;Cyrkle
Pokój dzieci:Resoraki;Kulki;Ludziki;Dinozaury;Karty;Skarby;Klocki;Kredki
Lego:Klocki 2x4;Płytki;Koła;Okna;Technic;Figurki;Przezroczyste
Gry:Kostki;Pionki;Klepsydry;Żetony;Karty;Znaczniki HP;Instrukcje
Łazienka:Wsuwki;Gumki do włosów;Patyczki;Pilniki;Pęseta;Próbki;Maszynki;Soczewki
Apteczka:Plastry;Bandaże;Apap;Termometr;Krople do oczu;Gaza;Syrop;Woda utleniona;Maści
Leki:Pn;Wt;Śr;Czw;Pt;Sob;Nd
Ogród:Nasiona pomidorów;Rzodkiewka;Sałata;Cebulki;Etykietki;Sznurek;Rękawiczki;Kroplowniki
Nasiona:Marchew;Ogórek;Dynia;Koperek;Pietruszka;Szczypiorek;Nagietek;Groszek;Słonecznik
Wędkarstwo:Haczyki nr 8;Haczyki nr 12;Ciężarki;Krętliki;Spławiki;Błystki;Gumy;Przypony;Woblery
Zwierzaki:Smaczki;Smycz;Na kleszcze;Kocimiętka;Woreczki;Książeczka zdrowia
Monety:PRL;Grosze;Zagraniczne;Srebrne;Banknoty;Dublety;2 zł GN
Kolejka TT:Złączki;Zwrotnice;Sprzęgi;Ludziki;Drzewka;Semafory;Szutr
Modelarnia:Kalkomanie;Szpachla;Pędzelki;Śmigła;Blaszki;Aerograf;Humbrole
Foto:Filtry;Karty SD;Klisze;Dekielki;Slajdy;Akumulatory;Statyw
Muzyka:Kostki;Struny;Kapodaster;Stroiki;Stroik elektr.;Kalafonia;Jacki;Pałki
Przedpokój:Klucze;Drobne;Maseczki;Okulary;Listy;Żetony;Sznurówki
Klucze:Dom;Piwnica;Garaż;Działka;Sąsiedzi;Skrzynka;Nie wiem
Rodzina:Mama;Tata;Zosia;Antek;Babcia;Pies;Wspólne
Papiery:Rachunki;Paragony;Gwarancje;Umowy;ZUS;Szkoła;Do zapłaty;Zapłacone
Przydasie:Duperele;Pierdółki;Do naprawy;Resztki;Nie ruszać;Wyrzucić?
Stolarnia:Kołki drewniane 8;Lamelki;Papier 80;Papier 120;Papier 240;Klej do drewna;Zawiasy puszkowe;Frezy;Konfirmaty
Lutowanie:Cyna;Topnik;Plecionka;Groty;Kalafonia;Trzecia ręka
Święta:Haczyki;Bombki;Lampki;Łańcuch;Opłatek;Wstążki do prezentów
Pasieka:Matki;Klateczki;Gwoździki do ramek;Etykiety miód;Pisak opalitki
Części zamienne:Pralka;Odkurzacz;Zmywarka;Rolety;Mikser;Kosiarka
:wkręty;kołki;baterie;reszta
Kosmetyczka:Lakiery;Cążki;Tipsy;Cyrkonie;Rzęsy;Pędzle
#Portuguese
Oficina:Parafusos;Porcas;Anilhas;Buchas;Pregos;Ganchos;Diversos
Oficina 2:parafusos madeira;parafusos chapa;porcas;arruelas;rebites;molas;abraçadeiras
Parafusos M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Insertos
Parafusos:3x16;3,5x25;3,5x40;4x50;5x60;6x80;Sextavado;Allen;Pladur
Porcas:M4;M5;M6;M8;Autotravante;Borboleta;Cega;Garra;1/4"
Buchas:Bucha 5;Bucha 6;Bucha 8;Bucha 10;Drywall;Gesso;Chumbador
Pregos:10x10;12x12;15x15;17x27;Taxinhas;Grampos;Percevejos;Escápulas
Ferragens:Dobradiças;Cantoneiras;Puxadores;Trincos;Suportes prateleira;Cadeados;Pitões;Rodízios;Fechos
Brocas:Madeira;Metal;Concreto;Vídea 6;Vídea 8;3 mm;5 mm;Serra copo;Escareador
Pontas:Phillips;Fenda;Torx;Pozidriv;Soquetes;Bits longos;Encaixe
Elétrica:Tomadas;Interruptores;Fusíveis;Fita isolante;Conectores;Terminais;Bocais;Disjuntores;Plugues
Eletrônica:Resistores;Capacitores;Diodos;Transistores;LEDs;Potenciômetros;CIs;Relés;Chaves
Cabos:USB-C;Micro USB;HDMI;Rede;P2;Carregadores;Fontes;Adaptadores
Pilhas:AA;AAA;9V;Moeda;Recarregáveis;Usadas;Comandos
Lâmpadas:E27;E14;GU10;LED;Halogéneo;Casquilhos;Pisca-pisca
Hidráulica:Vedantes;Joelho 20 mm;Luva 25;Veda rosca;Torneira;Registro;Anel O-ring;Sifão;Redução 3/4
Canalização:Juntas 1/2;Juntas 3/4;Teflon;Bichas;Filtros torneira;Estopa;Uniões
Impressora 3D:Bicos 0.4;Bicos 0.6;Tubo PTFE;Correias;Rolamentos;Ventoinhas;Ímãs;Amostras;Espátula
Bicicleta:Remendos;Câmaras de ar;Pastilhas;Raios;Elos;Cabos;Válvulas;Selim
Carro:Velas;Fusíveis;Grampos forro;Lâmpadas H7;Braçadeiras;Palhetas;Porcas de roda
Cozinha:Rolhas;Elásticos;Velas;Fósforos;Palitos;Molas;Abre-latas;Saca-rolhas;Tralha
Temperos:Orégano;Colorau;Cominho;Canela;Louro;Noz-moscada;Açafrão;Cravinho;Pimenta do reino
Chás:Camomila;Cidreira;Hortelã;Erva-doce;Chá preto;Boldo;Açúcar;Adoçante
Confeitaria:Bicos de confeitar;Cortadores;Fermento;Corantes;Granulado;Forminhas;Velinhas;Topo de bolo
Costura:Botões;Zíper;Agulhas;Alfinetes;Linhas;Elástico;Colchetes;Dedal;Alfinetes de ama
Costura avó:Fechos éclair;Carrinhos de linhas;Rendas;Viés;Giz;Fita métrica;Molas de pressão;Bobines
Crochê e tricô:Agulhas circulares;Agulhas de crochê;Marcadores;Restos de lã;Barbante;Pompons
Missangas:Miçangas;Fechos;Argolas;Fio nylon;Pérolas;Pingentes;Entremeios;Canutilhos
Bijuterias:Anéis;Brincos;Colares;Pulseiras;Relógios;Tarraxas;Broches
Escritório:Clipes;Agrafos;Canetas;Lápis;Borrachas;Post-it;Selos;Grampeador;Marca-texto
Sala de aula:Giz;Ímanes;Dados;Autocolantes;Tesouras;Colas;Afias;Réguas;Carimbos
Quarto das crianças:Carrinhos;Berlindes;Bonecos;Dinossauros;Figurinhas;Lego rodas;Massinha;Pião
Artesanato:Feltro;EVA;Fitas;Olhinhos;Lantejoulas;Cola quente;Biscuit;Guardanapos;Penas
WC:Ganchos cabelo;Cotonetes;Limas;Corta-unhas;Pinças;Amostras;Fio dental;Lentes
Remédios:Dipirona;Pensos;Band-aid;Termómetro;Gaze;Colírio;Soro;Pomadas;Vitaminas
Semana:Seg;Ter;Qua;Qui;Sex;Sáb;Dom
Horta:Sementes tomate;Alface;Coentros;Salsa;Couve;Etiquetas;Arame;Adubo;Gotejadores
Sementes:Cenoura;Abóbora;Pepino;Feijão;Manjericão;Cebolinha;Girassol;Rúcula;Quiabo
Pesca:Anzóis nº 4;Anzóis nº 8;Chumbadas;Destorcedores;Boias;Amostras;Estralhos;Iscas;Girador
Bichos:Petiscos;Trela;Coleira;Antipulgas;Saquinhos;Vacinas;Escova
Moedas:Escudos;Cruzeiros;Centavos;Cêntimos;Estrangeiras;Prata;Repetidas
Música:Palhetas;Cordas nylon;Cordas aço;Capotraste;Afinador;Baquetas;Cavaquinho;Breu
Fotografia:Filtros;Cartões SD;Tampas;Rolos;Negativos;Baterias;Slides
Pinturas:Pincéis;Aguarelas;Guache;Carvão;Lixa 80;Lixa 120;Lixa 220;Massa corrida;Rolinhos
Entrada:Chaves;Trocos;Máscaras;Óculos;Correio;Guarda-chuva;Passe
Chaves:Casa;Garagem;Portão;Carro;Praia;Sogra;Sei lá
Família:Pai;Mãe;Beatriz;Tiago;Avós;Cão;Todos
Papelada:Faturas;Recibos;Garantias;Banco;IRS;Condomínio;Escola;A pagar;Pago
Gaveta da bagunça:Coisas;Bugigangas;Consertar;Sobras;Manuais;Deitar fora?
Marcenaria:Cavilhas 6;Cavilhas 8;Cola branca;Tapa-furos;Corrediças;Minifix;Dobradiça caneco;Fresas;Formões
Solda:Estanho;Fluxo;Malha;Ponteiras;Termorretrátil;Eletrodos;Suporte
Natal:Bolas;Presépio;Laços;Fitas;Estrela;Ganchinhos
Salão:Grampos;Bobes;Esmaltes;Lixas;Cílios;Pentes;Toucas;Alicates
Barco:Manilhas;Moitões;Mosquetões;Ânodos;Cabinhos;Rotor
Modelismo:Decalques;Betume;Hélices;Pincéis 00;Figuras;Carris;Engates;Árvores
:parafusos;pilhas;cabos;outros
#Swedish
Verkstan:Skruvar;Muttrar;Brickor;Plugg;Spik;Bultar;Krokar
Garaget:träskruv;plåtskruv;muttrar;brickor;popnitar;fjädrar;slangklämmor;blandat
Skruv M3:M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;Gänginsatser
Träskruv:3x20;3,5x35;4x40;4,5x50;5x70;Gipsskruv;Trallskruv;Fransk skruv
Muttrar:M4;M5;M6;M8;Låsmutter;Vingmutter;Kupolmutter
Beslag:Gångjärn;Vinklar;Knoppar;Hasp;Hyllbärare;Hänglås;Saxsprintar;Karbinhakar
Borr:Trä;Metall;Betong;Ø 3;Ø 4;Ø 6;Hålsåg;Försänkare
Bits:Torx;PH2;PZ2;Insex;Spår;Hylsor;Bitshållare
El:Sockerbitar;Säkringar;Strömbrytare;Stickproppar;Eltejp;Krympslang;Kabelskor;Buntband
Elektronik:Motstånd;Kondensatorer;Dioder;Transistorer;Lysdioder;Potentiometrar;Kretsar;Sensorer
Sladdar:USB-C;Micro-USB;HDMI;Nätverk;Laddare;Adaptrar;Hörlurar
Batterier:AA;AAA;9V;Knappceller;Laddningsbara;Urladdade
VVS:Packningar 1/2";Packningar 3/4";Gängtejp;Lin;Kopplingar;O-ringar;Strålsamlare
3D-skrivare:Munstycken 0,4;Munstycken 0,6;Remmar;Lager;Fläktar;Magneter;Provbitar
Cykel:Lagningslappar;Ventiler;Bromsklossar;Ekrar;Kedjelås;Vajrar;Reflexer;Pakethållare
Bilen:Tändstift;Lampor H7;Säkringar;Klips;Hjulbultar;Torkarblad;P-skiva
Kök:Korkar;Gummisnoddar;Tårtljus;Tändstickor;Tandpetare;Påsklämmor;Värmeljus;Ostbågar
Kryddor:Kanel;Kardemumma;Saffran;Kummin;Timjan;Lagerblad;Vitpeppar;Dill;Kryddnejlika
Bakning:Pepparkaksformar;Bakpulver;Vaniljsocker;Pärlsocker;Strössel;Spritstyllar;Muffinsformar
Sylådan:Knappar;Blixtlås;Nålar;Knappnålar;Sytråd;Resår;Tryckknappar;Fingerborg;Säkerhetsnålar
Stickning:Rundstickor;Virknålar;Maskmarkörer;Garnrester;Varvräknare;Strumpstickor
Pysselhörnan:Pärlor;Piprensare;Paljetter;Klistermärken;Filt;Lim;Glitter;Glasspinnar;Hobbyögon
Smycken:Ringar;Örhängen;Halsband;Armband;Klockor;Broscher
Kontoret:Gem;Häftklamrar;Pennor;Suddgummin;Frimärken;Häftstift;Tejp;Notisar
Barnrummet:Kulor;Bilar;Gubbar;Dinosaurier;Lego hjul;Pokémonkort;Hårspännen
Badrum:Bomullspinnar;Nagelsax;Pincett;Hårsnoddar;Linser;Tandtråd;Prover
Medicin:Plåster;Alvedon;Ipren;Termometer;Gasbinda;Nässpray;Allergi;Sårtvätt
Dosett:mån;tis;ons;tors;fre;lör;sön
Trädgård:Tomatfrön;Sallad;Rädisor;Lökar;Etiketter;Ståltråd;Morötter;Solrosor
Fiske:Krokar;Sänken;Flöten;Lekande;Skeddrag;Jiggar;Tafsar;Pimplar;Flugor
Hallen:Nycklar;Mynt;Solglasögon;Post;Vantar;Hundkoppel;Skokräm
Nycklar:Huset;Stugan;Båten;Bilen;Förrådet;Grannen;Okända
Papper:Kvitton;Räkningar;Garantier;Försäkring;Skatten;Skolan;Att göra
Skräplådan:Prylar;Smått & gott;Bra att ha;Trasigt;Bruksanvisningar;Vet ej
Musik:Plektrum;Strängar;Capo;Stämapparat;Rörblad;Trumpinnar
#Danish
Værksted:Skruer;Møtrikker;Skiver;Rawlplugs;Søm;Bolte;Kroge
Skuret:skruer;møtrikker;spændeskiver;popnitter;fjedre;spændebånd;diverse
Skruer:3,5x25;4x40;5x60;Gipsskruer;Spånskruer;Terrasseskruer;M3;M4
Elektronik:Modstande;Kondensatorer;Dioder;Lysdioder;Knapper;Relæer;Ledninger
El:Sikringer;Stikpropper;Kronemuffer;Afbrydere;Pærer E27;Pærer E14;Krympeflex;Isolerbånd
Cykelværksted:Lappegrej;Ventiler;Bremseklodser;Eger;Kædeled;Slanger;Kabler
Køkken:Propper;Elastikker;Fødselsdagslys;Tændstikker;Tandstikker;Fyrfadslys;Poseklemmer
Krydderier:Kanel;Kommen;Karry;Laurbær;Timian;Muskatnød;Nelliker
Syskrin:Knapper;Lynlåse;Nåle;Knappenåle;Tråd;Elastik;Trykknapper;Fingerbøl
Perler & hobby:Hama-perler;Piberensere;Rulleøjne;Limstifter;Karton;Garn;Låse;Ørekroge
Kontor:Clips;Hæfteklammer;Kuglepenne;Blyanter;Viskelædere;Frimærker;Tegnestifter
Badeværelse:Vatpinde;Neglesaks;Hårelastikker;Pincet;Plaster;Panodil;Kontaktlinser
Entré:Nøgler;Mønter;Solbriller;Handsker;Kvitteringer;Hundeposer
Rodeskuffe:Dimser;Småting;Rester;Skal ordnes;Manualer;Ved ikke
Piller:man;tir;ons;tor;fre;lør;søn
#Norwegian
Verksted:Skruer;Muttere;Skiver;Plugger;Spiker;Bolter;Kroker;Diverse
Boden:treskruer;gipsskruer;maskinskruer;muttere;låsemuttere;skiver;splinter;strips
Bor:Tre;Metall;Mur;3 mm;5 mm;8 mm;Bits;Hullsag
Elektrisk:Sikringer;Sukkerbiter;Støpsler;Lyspærer;Koblingsbokser;Krympestrømpe;Batterier;Ladere
Sykkel:Lappesaker;Bremseklosser;Eiker;Ventiler;Kjedelås;Lykter;Slanger
Hytta:Fyrstikker;Stearinlys;Spillkort;Terninger;Skismurning;Nøkler;Lommelykt;Myggspray
Fisketur:Kroker;Søkker;Dupper;Svivler;Sluker;Fluer;Fortom;Pilker
Sysaker:Knapper;Glidelås;Nåler;Tråd;Strikk;Strikkepinner;Heklenåler;Garnrester
Kjøkkenskuff:Korker;Kakelys;Tannpirkere;Gummistrikk;Kakepynt;Ostehøvel;Tekluter
Barna:Klinkerkuler;Legohjul;Klistremerker;Fargeblyanter;Biler;Dyr;Skatter
Bad:Bomullspinner;Neglesaks;Hårstrikk;Paracet;Tannbørster;Linser
Rotskuff:Småplukk;Rusk og rask;Må fikses;Kvitteringer;Bruksanvisninger;???
#Czech
Dílna:Šrouby;Matice;Podložky;Vruty;Hmoždinky;Hřebíky;Různé
Garáž:šrouby;matky;podložky;nýty;pružiny;závlačky;hadicové spony
Šrouby:M3x10;M3x16;M4x20;M5x25;M6x30;M8x40;Imbus;Závitové tyče
Vruty:3x20;3,5x35;4x40;5x60;Sádrokarton;Do plechu;Terasové
Vrtáky:Do dřeva;Do kovu;Do betonu;Bity;Závitníky;Frézky;Pilové listy
Elektro:Pojistky;Svorky;Vypínače;Zásuvky;Dutinky;Bužírky;Izolačka;Stahovací pásky
Elektronika:Odpory;Kondenzátory;Diody;Tranzistory;LEDky;Trimry;Integráče;Konektory
Kabely a baterie:USB-C;HDMI;Nabíječky;Tužkové AA;Mikrotužkové;Knoflíkové;Žárovky
Voda:Těsnění 1/2";Těsnění 3/4";Teflon;Koudel;Fitinky;Perlátory;Kolínka
Kolo:Lepení;Duše;Špalky;Dráty;Bowdeny;Ventilky;Blikačky
Kuchyň:Zátky;Gumičky;Svíčky;Sirky;Párátka;Vykrajovátka;Kypřicí prášek;Kolíčky
Koření:Kmín;Paprika;Majoránka;Skořice;Hřebíček;Bobkový list;Nové koření
Šití:Knoflíky;Zipy;Jehly;Špendlíky;Nitě;Guma;Patentky;Náprstek
Tvoření:Korálky;Flitry;Stužky;Lepidla;Razítka;Fimo;Bavlnky;Ketlovací jehly
Kancelář:Sponky;Propisky;Tužky;Gumy;Lepíky;Známky;Připínáčky;Účtenky
Lékárnička:Náplasti;Paralen;Obvazy;Teploměr;Kapky;Mastičky;Klíšťata
Léky:Po;Út;St;Čt;Pá;So;Ne
Rybářské:Háčky;Olůvka;Splávky;Obratlíky;Třpytky;Návazce
Zahrada:Semínka rajčat;Ředkvičky;Mrkev;Hrášek;Kopr;Cibulky;Jmenovky;Provázek
Šuplík:Krámy;Drobnosti;Klíče;Na opravu;Zbytky;Návody;Mince
#Slovak
Dielňa:Skrutky;Matice;Podložky;Príchytky;Klince;Hmoždinky;Rôzne
Pivnica:skrutky do dreva;samorezky;nity;pružiny;vrtáky;brúsny papier;sťahovacie pásky
Kuchyňa:Zápalky;Sviečky;Špáradlá;Gumičky;Škorica;Klinčeky;Rasca;Bobkový list
Krajčírka:Gombíky;Ihly;Nite;Zipsy;Špendlíky;Čipky;Háčiky;Vlna
Chodba:Kľúče;Drobné;Baterky;Žiarovky;Známky;Účty;Okuliare
#Russian
Гараж:Болты;Гайки;Шайбы;Саморезы;Дюбели;Гвозди;Разное
Мастерская:болты М6;болты М8;гайки М6;гровер;шпильки;заклёпки;хомуты;пружины
Саморезы:3,5х25;3,5х35;4,2х16;4х50;по дереву;по металлу;клопы;конфирмат
Свёрла:3 мм;4 мм;5 мм;буры;коронки;биты;метчики
Электрика:Клеммы Ваго;Розетки;Предохранители;Изолента;Термоусадка;Лампочки;Батарейки
Радиодетали:Резисторы;Конденсаторы;Диоды;Транзисторы;Светодиоды;Микросхемы;Кнопки;Разъёмы
Сантехника:Прокладки 1/2;Прокладки 3/4;Фум-лента;Лён;Аэраторы;Фитинги
Рукоделие:Пуговицы;Молнии;Иголки;Булавки;Нитки;Бисер;Крючки;Ленты;Мулине
Кухня:Корица;Перец;Лавровый лист;Гвоздика;Спички;Свечи;Резинки
Рыбалка:Крючки №6;Грузила;Поплавки;Блёсны;Вертлюги;Поводки;Мормышки
Аптечка:Пластырь;Бинты;Градусник;Капли;Йод;От головы;Витамины
Прихожая:Ключи;Мелочь;Квитанции;Зарядки;Очки;Всякая всячина
#Ukrainian
Майстерня:Гвинти;Гайки;Шайби;Саморізи;Дюбелі;Цвяхи;Різне
Гараж:болти;свердла;біти;хомути;запобіжники;ізолента;пружинки
Шухляда:Батарейки;Лампочки;Ключі;Скріпки;Олівці;Гумки;Дрібнички
Швейне:Ґудзики;Голки;Нитки;Блискавки;Шпильки;Намистини;Стрічки
Кухня:Кориця;Перець;Сірники;Свічки;Насіння;Чай;Лавровий лист
Город:Огірки;Помідори;Морква;Кріп;Квасоля;Соняшник
#Finnish
Verstas:Ruuvit;Mutterit;Aluslevyt;Tulpat;Naulat;Pultit;Koukut;Sekalaiset
Autotalli:puuruuvit;kipsiruuvit;popniitit;jouset;letkunkiristimet;nippusiteet;poranterät;sulakkeet
Sähkö:Vastukset;Kondensaattorit;Ledit;Johdot;Laturit;Paristot;Lamput;Kutistesukka
Keittiö:Kaneli;Kardemumma;Kynttilät;Tulitikut;Kumilenkit;Hammastikut;Pullonkorkit
Käsityöt:Napit;Vetoketjut;Neulat;Langat;Helmet;Puikot;Virkkuukoukut;Kuminauha
Mökki:Avaimet;Uistimet;Kohot;Painot;Laastarit;Hyttyskarkote;Pelikortit;Siemenet
Romulaatikko:Kuitit;Kynät;Klemmarit;Kolikot;Muut;Korjattavat
#Hungarian
Műhely:Csavarok;Anyák;Alátétek;Tiplik;Szögek;Kampók;Vegyes
Garázs:facsavar;lemezcsavar;önzáró anya;popszegecs;rugók;bilincsek;fúrószárak;biztosítékok
Elektronika:Ellenállások;Kondenzátorok;Diódák;LED-ek;Kapcsolók;Elemek;Töltők;Izzók
Konyha:Fahéj;Pirospaprika;Bors;Gyertyák;Gyufa;Fogpiszkáló;Befőttesgumi
Varrás:Gombok;Cipzárak;Tűk;Cérna;Gyöngyök;Csipke;Horgolótű;Patentok
Előszoba:Kulcsok;Aprópénz;Szemüveg;Bélyegek;Számlák;Ragtapasz;Tollak
#Turkish
Atölye:Vidalar;Somunlar;Pullar;Dübeller;Çiviler;Cıvatalar;Kancalar;Muhtelif
Garaj:ağaç vidası;sac vidası;perçin;yaylar;kelepçe;matkap uçları;sigortalar;zımpara
Elektronik:Dirençler;Kondansatörler;Diyotlar;LED'ler;Kablolar;Piller;Şarj aletleri;Ampuller
Mutfak:Tarçın;Kimyon;Karabiber;Nane;Mumlar;Kibrit;Kürdan;Lastikler
Dikiş kutusu:Düğmeler;Fermuarlar;İğneler;İplikler;Boncuklar;Çıtçıt;Tığlar;Yüksük
Çekmece:Anahtarlar;Bozuk para;Faturalar;Kalemler;Ataşlar;Yara bandı;Ivır zıvır
#Romanian
Atelier:Șuruburi;Piulițe;Șaibe;Dibluri;Cuie;Nituri;Cârlige;Diverse
Garaj:holsuruburi;autoforante;burghie;arcuri;coliere;sigurante;becuri;garnituri 1/2
Electronice:Rezistențe;Condensatoare;Diode;LED-uri;Cabluri;Baterii;Încărcătoare;Mufe
Bucătărie:Scorțișoară;Boia;Piper;Lumânări;Chibrituri;Scobitori;Elastice;Dopuri
Croitorie:Nasturi;Fermoare;Ace;Ață;Mărgele;Andrele;Capse;Dantelă
Hol:Chei;Mărunțiș;Chitanțe;Ochelari;Plasturi;Pixuri;Agrafe;Semințe
#Japanese
作業台:ネジ;ナット;ワッシャー;釘;アンカー;フック;その他
ガレージ:M3 ネジ;M4 ネジ;M5 ボルト;木ネジ;タッピング;バネ;結束バンド;ドリル刃
電子部品:抵抗;コンデンサ;ダイオード;LED;トランジスタ;スイッチ;ケーブル;はんだ
引き出し:電池;電球;鍵;切手;ハサミ;ペン;クリップ;輪ゴム;説明書
裁縫箱:ボタン;ファスナー;針;糸;まち針;ビーズ;ゴムひも;毛糸
キッチン:七味;シナモン;ごま;爪楊枝;ろうそく;マッチ;お茶
薬箱:絆創膏;風邪薬;体温計;目薬;綿棒;湿布;ビタミン
子供部屋:レゴ;ミニカー;ビー玉;シール;色鉛筆;折り紙;ポケモンカード
釣り道具:釣り針;おもり;ウキ;ルアー;サルカン;糸
#bins in drawers
Batteries:AA;AAA;C;D;9V;CR2032;CR2025;LR44;18650;empty;charge
Batteries:AA;AAA;9V;coin cells;dead ones;charger
Batterien:AA;AAA;Knopfzellen;9V Block;leer;voll;Akkus
Piles:AA;AAA;9V;piles bouton;vides;chargeur
Pilas:AA;AAA;9V;de botón;gastadas;cargador
Batterijen:AA;AAA;knoopcellen;leeg;opladers
Batterier:AA;AAA;knappceller;tomma;laddare
Baterie:AA;AAA;9V;CR2032;zużyte
Cutlery:Knives;Forks;Spoons;Teaspoons;Tea;Cake;Dessert;Steak;Kids;Serving;Chopsticks;Straws
Cutlery:Forks;Spoons;Knives;Small spoons;Small forks;Soup spoons;Butter knives
Besteck:Messer;Gabeln;Löffel;Teelöffel;Kuchengabeln;Kaffeelöffel;Steakmesser;Kinder;Vorlegebesteck
Couverts:Couteaux;Fourchettes;Cuillères;Petites cuillères;Cuillères à café;Couteaux à steak;Enfants
Cubiertos:Cuchillos;Tenedores;Cucharas;Cucharillas;Postre;Niños;Palillos
Posate:Coltelli;Forchette;Cucchiai;Cucchiaini;Dolce;Bambini
Bestek:Messen;Vorken;Lepels;Theelepels;Gebakvorkjes;Kinderbestek
Bestick:Knivar;Gafflar;Skedar;Teskedar;Kakgafflar;Smörknivar
Bestik:Knive;Gafler;Skeer;Teskeer;Kagegafler
Talheres:Facas;Garfos;Colheres;Colheres de chá;Sobremesa;Crianças
Sztućce:Noże;Widelce;Łyżki;Łyżeczki;Deser;Dzieci
Příbory:Nože;Vidličky;Lžíce;Lžičky;Dezertní
Aterimet:Veitset;Haarukat;Lusikat;Teelusikat;Lapset
Приборы:Ножи;Вилки;Ложки;Чайные;Десерт;Детские
Kitchen:Peeler;Whisk;Tongs;Spatula;Ladle;Corkscrew;Can opener;Bag clips;Matches;Thermometer;Garlic press;Zester;Pizza cutter;Measuring spoons;Scissors;Lids;Straws;Toothpicks;Candles;Rubber bands;Twist ties;Sharp!
Küche:Sparschäler;Schneebesen;Zange;Pfannenwender;Kelle;Korkenzieher;Dosenöffner;Clips;Streichhölzer;Thermometer;Reibe;Schere;Deckel;Zahnstocher;Kerzen;Gummibänder;Scharf!
Cuisine:Éplucheur;Fouet;Pince;Spatule;Louche;Tire-bouchon;Ouvre-boîte;Pinces à sac;Allumettes;Râpe;Ciseaux;Bougies;Élastiques
Cocina:Pelador;Batidor;Pinzas;Espátula;Cucharón;Sacacorchos;Abrelatas;Clips;Cerillas;Rallador;Tijeras;Velas;Gomas
Cucina:Pelapatate;Frusta;Pinze;Spatola;Mestolo;Cavatappi;Apriscatole;Mollette;Fiammiferi;Grattugia;Forbici;Tappi
Keuken:Dunschiller;Garde;Tang;Spatel;Kurkentrekker;Blikopener;Clips;Lucifers;Rasp;Schaar;Elastiekjes
Kök:Skalare;Visp;Tång;Stekspade;Slev;Osthyvel;Korkskruv;Konservöppnare;Påsklämmor;Tändstickor;Sax;Ljus
Кухня:Ножи;Вилки;Ложки;Пакеты;Крышки;Спички;Щипцы;Лопатки;Открывалка
Junk drawer:Keys;Tape;Scissors;Batteries;Pens;Coins;Stamps;Glue;Lighter;Candles;Tape measure;Rubber bands;Cables;Chargers;Buttons;Mystery;Receipts;Sunglasses;Matches;Take out menus
Krimskrams:Schlüssel;Kleber;Schere;Batterien;Stifte;Münzen;Briefmarken;Feuerzeug;Teelichter;Maßband;Gummibänder;Kabel;Ladekabel;Knöpfe;Sonstiges
Fourre-tout:Clés;Scotch;Ciseaux;Piles;Stylos;Monnaie;Timbres;Colle;Briquet;Bougies;Mètre;Élastiques;Câbles;Divers
Desk:Pens;Pencils;Markers;Highlighters;Scissors;Tape;Clips;Pins;Sticky notes;Stamps;Erasers;Ruler;Stapler;Staples;USB;SD;Cards;Rubber bands;Sharpener;Glue;Binder clips;Paper clips;Lead 0.5;Ink
Schreibtisch:Stifte;Bleistifte;Marker;Textmarker;Schere;Tesa;Klammern;Pins;Haftnotizen;Briefmarken;Radierer;Lineal;Locher;USB;Büroklammern;Spitzer
Bureau:Stylos;Crayons;Feutres;Surligneurs;Ciseaux;Scotch;Trombones;Punaises;Post-it;Timbres;Gommes;Règle;Agrafes;Clés USB
Escritorio:Bolis;Lápices;Rotuladores;Tijeras;Celo;Clips;Chinchetas;Notas;Sellos;Gomas;Regla;Grapas;USB
Drills:1 - 5 mm;5 - 10 mm;Wood;Metal;Masonry;Spade;Countersink;Hole saws;Center punch;Forstner;Step drill;Deburr
Drills:metric;inch;HSS;cobalt;carbide;masonry;SDS;glass;spares;broken
Bohrer:Holz;Metall;Stein;Forstner;Senker;Stufenbohrer;Lochsäge;HSS
Bits:PH1;PH2;PH3;PZ1;PZ2;PZ3;T10;T15;T20;T25;T27;T30;T40;Hex;Hex 3;Hex 4;Hex 5;Hex 6;SL;Square;Long;Holder;Nut drivers;Impact
Sockets:1/4";3/8";1/2";Deep;Shallow;Metric;SAE;Impact;Ratchet;Extensions;Adapters;Swivel;Spark plug
Wrenches:Metric;SAE;Adjustable;Stubby;Ratcheting;Flare nut;8 - 19;6 - 22;Hex keys;Torque
Schlüssel:Metrisch;Zoll;Inbus;Torx;Maul;Ring;Nüsse;Ratsche;Verlängerung
Screwdrivers:Phillips;Flat;Torx;Precision;Hex;Nut drivers;Insulated;Small;Pozi;Picks
Pliers:Needle nose;Cutters;Combination;Channel locks;Strippers;Crimper;Snap ring;Locking
Hex keys:Metric;Inch;Ball end;T-handle;Torx;Long;Short
Mill tooling:ER11;ER16;ER20;ER32;End mills;3 mm;4 mm;6 mm;6 mm 2FL;8 mm;10 mm;12 mm;16 mm;Ball nose;Chamfer;Collets;Nuts;Keys;Taps;Reamers;Edge finder;Parallels;Inserts
Lathe:Inserts;Boring bars;Turning;Parting;Threading;Centers;Drills;Collets;Keys;Indicators
Taps & dies:M3;M4;M5;M6;M8;M10;M12;Handles;Dies;Bottoming;Plug;1/4-20;10-32
M3:5;6;8;10;12;16;20;25;30;Nuts;Washers;Nylocs;Inserts
M4:6;8;10;12;16;20;25;30;40;Nuts;Washers;Lock nuts
M5:8;10;12;16;20;25;30;40;50;Nuts;Washers;Spring washers
M3:M3x5;M3x6;M3x8;M3x10;M3x12;M3x16;M3x20;M3x25;M3x30;nuts;washers
M4:M4x6;M4x8;M4x10;M4x12;M4x16;M4x20;M4x25;M4x30;nuts;washers
M6:M6x10;M6x12;M6x16;M6x20;M6x25;M6x30;M6x40;M6x50;nuts;washers
M8:16;20;25;30;35;40;50;60;80;Nuts;Washers
Holzschrauben:3x16;3x20;3,5x25;3,5x35;4x30;4x40;4x50;5x50;5x60;5x80;6x100
Wood screws:#6 x 1";#6 x 1-1/4";#8 x 1";#8 x 1-1/4";#8 x 1-1/2";#8 x 2";#10 x 2";#10 x 3"
Resistors:10;22;47;100;220;330;470;1k;2k2;4k7;10k;22k;47k;100k;220k;470k;1M
Resistors:10 ohm;47 ohm;100 ohm;220 ohm;330 ohm;470 ohm;1 k;2.2 k;4.7 k;10 k;22 k;47 k;100 k;1 M
Capacitors:10 pF;22 pF;100 pF;1 nF;10 nF;100 nF;1 uF;4.7 uF;10 uF;47 uF;100 uF;220 uF;470 uF;1000 uF
Semiconductors:1N4148;1N4007;1N5819;2N2222;2N3904;2N3906;BC547;BC557;TIP120;IRFZ44N;LM7805;AMS1117;NE555;LM358;LED;LEDs red;LEDs green;Zener
Modules:ESP32;ESP8266;Arduino Nano;Uno;Pi Pico;Relays;Sensors;Displays;OLED;Buck;Drivers;Servos;Motors;Buttons;Encoders
SMD:0402;0603;0805;1206;SOT-23;SOIC;Tweezers;Paste
Cables:USB-C;Micro USB;Lightning;HDMI;Ethernet;Audio;Chargers;Adapters;SD;Dongles;Earbuds;Watch;Power banks
Kabel:USB-C;Micro-USB;HDMI;LAN;Netzteile;Adapter;SD;Audio;Lader
Sewing:Thread;Bobbins;Needles;Pins;Scissors;Zippers;Buttons;Snaps;Chalk;Elastic;Bias tape;Seam ripper;Presser feet;Clips;Velcro;Hooks
Nähen:Garn;Spulen;Nadeln;Scheren;Reißverschlüsse;Knöpfe;Gummiband;Kreide;Stecknadeln;Füßchen
Couture:Fil;Canettes;Aiguilles;Épingles;Ciseaux;Fermetures;Boutons;Élastique;Craie;Pressions
Costura:Hilo;Canillas;Agujas;Alfileres;Tijeras;Cremalleras;Botones;Elástico;Tiza
Craft:Glue sticks;Washi;Brushes;Beads;Stickers;Punches;Ribbon;Glitter;Scissors;Paint;Markers;Pom poms;Googly eyes;Stamps;Ink
Paint:Base;Shade;Layer;Dry;Contrast;Washes;Metallics;Primer;Brushes;Red;Blue;Green;Yellow;Black;White;Brown;Flesh;Varnish;Medium
Makeup:Lipstick;Mascara;Brushes;Blush;Eyeshadow;Nail polish;Foundation;Concealer;Liner;Sponges;Tweezers;Hair ties;Samples;Lashes;Powder
Schminke:Lippenstift;Mascara;Pinsel;Rouge;Nagellack;Haargummis;Proben;Pinzette
Maquillage:Rouges;Mascara;Pinceaux;Fards;Vernis;Élastiques;Échantillons;Pinces
Bathroom:Toothbrush;Floss;Razors;Blades;Cotton;Q-tips;Hair ties;Clips;Nail clippers;Creams;Contacts;Plasters;Deodorant;Combs
First aid:Plasters;Bandages;Gauze;Tape;Pain;Fever;Allergy;Thermometer;Tweezers;Gloves;Wipes;Cream;Scissors;Kids
Erste Hilfe:Pflaster;Verband;Kompressen;Schmerz;Fieber;Allergie;Thermometer;Pinzette;Salbe;Kinder
EHBO:Pleisters;Verband;Kompres;Koorts;Pijn;Paracetamol;Ibuprofen;Thermometer;Schaar;Windels
Games:Dice;Cards;Meeples;Tokens;Coins;Markers;d4;d6;d8;d10;d12;d20;d100;Wounds;Gold;Pawns;Spare;Timer
Spiele:Würfel;Karten;Figuren;Marker;Münzen;W4;W6;W8;W10;W12;W20;Reserve
Cards:Pokemon;Trades;Energy;Holo;Sleeves;Magic;Lands;Uno;Skip-Bo;Poker;Tarot;Decks;Bulk
Fishing:Hooks 6;Hooks 8;Hooks 10;Sinkers;Swivels;Floats;Lures;Spinners;Jigs;Line;Leaders;Snaps;Soft baits;Beads
Bike:Tubes;Patches;Levers;Chain links;Cables;Pads;Valves;Lights;Tire boots;CO2;Hex keys;Pedal wrench;Grease;Zip ties
Camera:SD;CF;Batteries;Filters;Lens caps;Cleaning;Straps;Remote;Adapters;52 mm;58 mm;67 mm;77 mm
Guitar:Picks;Strings;Capo;Tuner;0.60;0.73;0.88;1.0;1.14;Nuts;Saddles;Frets;Files;Pins;Cables
Printer:Nozzles;0.2;0.4;0.6;0.8;Hotends;PTFE;Belts;Springs;Fans;Glue;Scraper;Bearings;Inserts;Cutters;Desiccant
Jewelry:Rings;Earrings;Necklaces;Bracelets;Watches;Silver;Gold;Pins;Clasps;Jump rings;Studs;Hoops;Chains
Coffee:Capsules;Lungo;Ristretto;Espresso;Decaf;Tamper;Filters;Spoons;Sugar;Tea;Cocoa;Stirrers
Tea:Green;Black;Mint;Chamomile;Earl Grey;Fruit;Rooibos;Ginger;Honey;Sugar;Lemon
Spices:Salt;Pepper;Paprika;Cumin;Curry;Oregano;Basil;Thyme;Cinnamon;Chili;Garlic;Turmeric;Ginger;Nutmeg;Rosemary;Bay leaves;Vanilla
Gewürze:Salz;Pfeffer;Paprika;Kümmel;Curry;Oregano;Basilikum;Thymian;Zimt;Chili;Knoblauch;Muskat;Rosmarin;Vanille
Épices:Sel;Poivre;Paprika;Cumin;Curry;Origan;Basilic;Thym;Cannelle;Piment;Ail;Muscade;Romarin
Kids:Crayons;Glue;Scissors;Stickers;Markers;Pencils;Erasers;Chalk;Stamps;Play dough;Blocks;Cars;Reading;Math;Art;Snacks;Table 1;Table 2;Table 3;Table 4
Office:Clips;Pins;Tape;Staples;Labels;Stamps;Envelopes;Keys;Cards;Toner;Batteries;Pens;Receipts;Punch
Baking:Cutters;Tips;Piping;Cupcake liners;Sprinkles;Colors;Candles;Toothpicks;Molds;Brushes;Yeast;Baking powder;Vanilla
Garden:Seeds;Labels;Ties;Gloves;Pruner;Tomatoes;Peppers;Beans;Herbs;Flowers;Twine;Clips;Hose washers
Wood shop:Router bits;Forstner;Pencils;Marking;Blades;Glue;Biscuits;Dowels 6;Dowels 8;Dowels 10;Plugs;Sandpaper;Chisels;Squares;Japan saw
Leather:Needles;Thread;Awls;Punches;Rivets;Snaps;Dye;Edge tools;Stamps;Buckles;Wax;Bevelers
Locksmith:Pins;Springs;Cylinders;Picks;Blanks;Keys;Cams;Screws;Tweezers;Followers
Dental:Burs;Mirrors;Probes;Files;Gutta percha;Cotton rolls;Tips;Polishers;Matrix
Plumbing:Washers;O-rings;PTFE tape;1/2";3/4";15 mm;22 mm;Olives;Elbows;Valves;Hose clamps;Caps
Electrical:Wago;Wago 2;Wago 3;Wago 5;Fuses;Ferrules;Heat shrink;Terminals;Zip ties;Switches;Sockets;Breakers;Tape;Marettes;Wire nuts
`, bins: `
lanes:cutlery,silverware,flatware,forks,spoons,besteck,couverts,cubiertos,posate,bestek,talheres,bestick,bestik,aterimet,sztućce,příbory,evőeszköz,приборы|cutlery,silverware,flatware,besteck,couverts,cubiertos,posate,bestek|cooking,utensils,spatulas,kochen,küchenhelfer,ustensiles,utensilios,utensili,keukengerei,kitchen tools|scissors,scheren,schere,ciseaux,tijeras,forbici,scharen,saxar,tesouras,nożyczki
tools:screwdrivers,screwdriver,schraubendreher,schraubenzieher,tournevis,destornilladores,cacciaviti,schroevendraaiers,skruvmejslar,wkrętaki,отвертки,hand tools|precision,small screwdrivers,electronics,elektronik,electronique,watch,feinmechanik,phone,repair|pliers,cutters,zangen,pinces,alicates,pinze,tangen,tänger,szczypce,kombinerki
wrenches:wrenches,wrench,spanners,schlüssel,schraubenschlüssel,clés,llaves,chiavi,sleutels,nycklar,klucze,metric,ключи|wrenches,spanners,schlüssel,clés,llaves|imperial,sae,inch,wrenches sae|adjustable,crescent
knives:knives,knife,messer,couteaux,cuchillos,coltelli,messen,knivar,facas,noże,ножи|paring,small knives,messer,couteaux|steak
hexkeys:allen,hex keys,hex,inbus,innensechskant,allenkeys,imbus,brugole,insex,imbusy|allen,hex keys,inbus|allen,inbus
grooves:drills,drill,bohrer,forets,brocas,punte,boren,borr,wiertła,mèches,сверла|drills,bohrer,forets,brocas|pens,pencils,stifte,stylos,crayons,bolígrafos,lápices,penne,pennen,pennor,canetas,długopisy,ручки|markers,marker,filzstifte,feutres,rotuladores,pennarelli,stiften,tuschpennor,sharpies|brushes,brush,pinsel,pinceaux,pinceles,pennelli,kwasten,penslar,makeup,pędzle
sizes:sockets,ratchet,nüsse,stecknüsse,douilles,vasos,bussole,doppen,hylsor,nasadki|sockets,ratchet,nüsse,douilles,vasos|sockets,ratchet,nüsse,douilles
rounds:batteries,battery,batterien,akkus,piles,pilas,batterie,batterijen,batterier,pilhas,baterie,power,strom,батарейки,aa|aaa,batteries,batterien,akkus,piles,pilas,batterijen,batterier,power|bits,bit,embouts,puntas,inserti,торx|spices,spice,gewürze,épices,especias,spezie,kruiden,kryddor,temperos,przyprawy,специи|paint,paints,farben,peinture,pinturas,colori,verf,färg,farby,acrylics,acryl|nail,polish,nagellack,vernis,esmaltes,smalti,nagellak|oils,essential,bottles,serums,öle,huiles,aceites,perfume|lipstick,lipsticks,makeup,lippenstift,maquillage,maquillaje|thread,sewing,garn,nähen,fil,couture,hilo,costura,filo,cucito,garen,naaien,tråd,sy|glue,kleber,colle,pegamento,colla,lijm,lim,klej
upright:cards,playing,games,spiele,karten,cartes,jeux,juegos,carte,giochi,kaarten,kort,spel,gry|bank,gift,business,visitenkarten|sd,memory,camera,foto,photo,cámara,kamera|coin,cr2032,button cells,knopfzellen,piles bouton|tea,tee,thé,té,tè,thee,te,herbata|sticky,notes,post,memo,notizen,haftnotizen
rolls:tape,tapes,klebeband,scotch,ruban,cinta,cintas,nastro,plakband,tejp,taśma|washi,masking,craft|electrical,isolierband,insulating,insulation
` };
if (typeof module !== 'undefined' && module.exports) module.exports = data; else root.LinkWords = data;
})(typeof self !== 'undefined' ? self : this);
