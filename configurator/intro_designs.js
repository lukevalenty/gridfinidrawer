// The designs that the introduction shows, in the words of a link (llms.txt): its pictures are made of them (intro_build.mjs), and "Open this one" opens exactly them (intro.js).
(function (root) {
'use strict';
const D = {
  pencils: 'name=Pencils&width=4&depth=5&colors=cabinet:Jade+White,text:Black&one_layer_pull=folding&drawers=' + [['Pinks', 'Hot+Pink'], ['Purples', 'Purple'], ['Blues', 'Cobalt+Blue'], ['Teals', 'Turquoise'], ['Greens', 'Bambu+Green'], ['Limes', 'Bright+Green'], ['Yellows', 'Yellow'], ['Golds', 'Sunflower+Yellow'], ['Oranges', 'Orange'], ['Reds', 'Red']].map(([w, c]) => `thin:${w}:color=${c}`).join(),
  first: 'name=Workbench&bin_label_style=color&width=4&depth=4&drawers=6:Batteries:8+AA+batteries:8+AAA+batteries,6:Tools:small+screwdrivers,6:Desk:6+markers+3x4:SD+cards+1x2:4+flat+things+22x40x11mm=Erasers',
  shelf: 'name=Shelf&width=6&depth=5&drawers=8:Cables,6:Batteries,6:Tools,6:Desk',
  bottoms: 'name=Four+bottoms&bin_label_style=color&width=4&depth=4&colors=cabinet:PLA+Matte+Charcoal,drawers:PLA+Matte+Bone+White&drawers=6:Notes:flat,6:Markers:thin+markers,6:Buttons:4x3,6:Mix:4+round+things+38x15mm=Tape:SD+cards+1x2:4+flat+things+22x40x11mm=Erasers:fill',
  shop: 'name=Workshop&bin_label_style=color&width=5&depth=4&weight=heavy&colors=cabinet:PLA+Matte+Charcoal,drawers:PLA+Matte+Mandarin+Orange,bins:Light+Gray&drawers=8:Power:24+AA+batteries:16+AAA+batteries:bin+2x2=Chargers:bin+2x2=Cables,6:Screws:' + ['M3', 'M4', 'M6', 'Wood', 'Drywall'].map(w => `bin+1x4=${w}`).join(':') + ',6:Tools:1/4+inch+sockets:screwdriver+bits:nuts+and+washers',
  craft: 'name=Craft+box&bin_label_style=color&width=4&depth=3&colors=cabinet:Jade+White,drawers:PLA+Matte+Sakura+Pink,bins:White&drawers=8:Tape:washi+tape+4x3,low+3:Buttons:3x2,low+2:Beads:4x3',
  kitchen: 'name=Kitchen+drawer&bin_label_style=color&own_drawer=262x262x80mm&bins=cutlery+5x6,bin+1x3=Corks,bin+1x3=Clips',
  // (as a code: the color of a cover cannot be said in plain words yet)
  cover: 'd-IaS9bt3cc9B5zhXQjMJaJQVRtv5W1bxVRxZs5BdpClfchfA9IWNKtXVhUTYT1NoejaA7zSvv4xAEX7VosKvGmfsyvt0UfPKJIjr6R4Jm',
  carry: 'name=Carry+case&width=4&depth=4&colors=cabinet:PLA+Matte+Bone+White,drawers:PLA+Matte+Dark+Blue,labels:PLA+Matte+Ivory+White,sliders:PLA+Matte+Charcoal,carry+handle:Orange,lock+bar:Orange&carry_handle=yes&lock=yes&drawers=6:Batteries,6:Tools,6:Desk',
  wall: 'name=Wall&width=4&depth=4&' + [['Low', '6,6,6', 'Dark+Blue'], ['Middle', '6,6', 'Marine+Blue'], ['Top', '5,5', 'Sky+Blue']].map(([n, d, c]) => `cabinet=${n}&drawers=${d}&colors=cabinet:PLA+Matte+Bone+White,drawers:PLA+Matte+${c}`).join('&') + '&stacks=Low,Middle,Top;Low,Middle,Top;Low,Middle,Top',
};
if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.IntroDesigns = D;
})(typeof self !== 'undefined' ? self : this);
