// The shortest code for a design or an arrangement: version 2 of the links (sharecode.js keeps version 1, which opens forever).
//
// HOW IT WORKS. walk() goes through a design from the general to the particular: use, printer, size, drawers, settings, labels, colors. At every step it says how likely each
// answer is, given all it knows by then, and the coder spends log2(1/chance) bits: what is usual costs next to nothing. The same walk() writes and reads, so the two cannot differ.
// All of it is whole numbers below 2^53 and BigInt, so it is the same in every browser.
//
// EPOCHS. Every link begins with the number of the rules it was written by. Epoch 0 is all in here. From epoch 1 on linkrefs.js has the rules, with linkwords.js: there anything can start from
//   something like it further up in the link. A page loads those two when it first needs them. Until then links are written by epoch 0. put() takes the shortest, so new rules never make a link longer.
// FROZEN (links must open forever): every table of an epoch that is out, guess(), walk() and walkSet() with their numbers, the text functions, the coder and the checksums; linkrefs.js and
//   linkwords.js. tests/short_links.js fails if one changes. Never delete or change a line of short_links.json.
// TO ADD SOMETHING
//   A setting, option, printer, place, filament: only at the end of its table in sharecode.js. Nothing to do here; it takes about one character more than with an epoch.
//   A new kind of value (second column of SETTINGS): also a line in value(). Without it such designs get the longer version 1.
//   A word, or better chances for what is new: an epoch at the end of EPOCHS that lists only what it adds or changes, for example { settings: 203, set: { new_setting: 60 }, words: { tools: 'awls' } }.
//   settings, places, filaments and defaults say how much of the tables it knows. One epoch for many new things is enough. New rules: in linkrefs.js, only behind M.epoch >= n. (There the words of an
//   epoch change nothing; for more words it needs a file of its own beside linkwords.js: tests/learn_links.js.) Then run tests/short_links.js --add.
//   The number of the epoch is the first thing in a link. A page that does not know it says 'newer'.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, S = node ? require('./sharecode.js') : root.ShareCode;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sum = l => { let n = 0; for (let i = 0; i < l.length; i++) n += l[i]; return n; };
const bad = () => { throw new Error('damaged'); }, late = () => { throw new Error('newer'); }, noRoom = () => { throw new Error('no room'); };
const ONE = 'one layer', SLIM = 'slim';

// ---- what is likely. Numbers are weights: twice the number, twice as likely. A later epoch lists only what it adds or changes.
// words: by subject, the usual ones first. A word in capitals stays so. Letters of words that are not here are guessed from the words that are.
const EPOCHS = [{
  defaults: 9, settings: 200, places: 118, filaments: 273,           // how much of the tables in sharecode.js there was
  uses: { workshop: 84, carry: 14 }, loads: { medium: 44, heavy: 26, light: 24, very_heavy: 5 },
  beds: { p1s: 15, a1: 13, x1: 12, a1mini: 8, p2s: 8, h2d: 7, h2s: 5, h3c: 4, h2c: 4, x2d: 3, p1p: 3, a2l: 3, x1e: 1, h2dp: 1, p3c: 1 }, noBed: 14,
  set: { handle_style: 160, covered_drawers: 200, safe_edges: 120, drawer_lock: 160, carry_handle: 60, feet: 40, label_holder: 60, joint_marks: 120, bin_stacking_lip: 50, bin_headroom: 16, wall_thickness: 20, fit: 30,
    assembly_marks: 60, label_style: 50, label_font: 16, label_font_size: 16, label_width: 24, label_height: 16, label_position: 24, handle_width: 16, handle_projection: 10, feet_style: 110, foot_shape: 60, grid_extra_thickness: 24,
    open_pockets: 20, panel_overhang: 10, lighten_panels: 20, lock_marks: 40, lock_marks_style: 16, lock_marks_place: 16, lever_marks: 80, sbs_enable: 16, sbs_tall: 24, low_drawers: 10, closed_floor: 10, stack_any: 70,
    bottom_edge_closed: 30, front_side_gap: 20, firm_corners: 40, simple_drawer_build: 24, one_layer_pull: 24, one_layer_stop: 24, one_layer_keys: 16, one_layer_groove: 12, simple_stop: 10, wall_takes_both: 8, divider_height: 8, divider_scoops: 10 },
  place: { 'body.cabinet': 60, 'body.drawer': 80, 'body.slider': 40, 'body.label': 40, 'body.handles': 24, 'body.carry_handle': 12, 'body.lock_bar': 12, 'body.feet': 20, 'text.all': 30, 'text.label': 20, 'text.cabinet': 10, 'text.drawer': 10, 'use.all': 8 },
  filament: { 10100: 44, 10101: 44, 10103: 16, 10102: 10, 10104: 12, 10105: 12, 10200: 22, 10601: 18, 10604: 14, 10603: 8, 10501: 16, 10502: 9, 10400: 16, 10300: 18, 10700: 9, 10203: 9, 10605: 9, 11101: 12, 11100: 9 },
  themes: [[60], [8, { 'body.cabinet': '10100', 'body.drawer': '10204', 'body.carry_handle': '10605', 'body.lock_bar': '10605', 'body.lock_portal': '10400', 'body.slider': '10203', 'body.label': '10100' }, '10100', '10101', 'bbbbb'],
    [8, { 'body.cabinet': '10601', 'body.drawer': '10605', 'body.carry_handle': '10402', 'body.lock_bar': '10402', 'body.lock_portal': '10100', 'body.slider': '10104', 'body.label': '10100' }, '10100', '10101', 'wbbbb'],
    [8, { 'body.cabinet': '10802', 'body.drawer': '10502', 'body.carry_handle': '10402', 'body.lock_bar': '10402', 'body.lock_portal': '10800', 'body.slider': '10201', 'body.label': '10201' }, '10100', '10101', 'wbbbb'],
    [8, { 'body.cabinet': '10101', 'body.drawer': '10200', 'body.carry_handle': '10300', 'body.lock_bar': '10300', 'body.lock_portal': '10402', 'body.slider': '10104', 'body.label': '10400' }, '10100', '10101', 'wwbbb'],
    [8, { 'body.cabinet': '11601', 'body.drawer': '11201', 'body.carry_handle': '11700', 'body.lock_bar': '11700', 'body.lock_portal': '11400', 'body.slider': '11100', 'body.label': '11100', 'body.ch_dowel': '11102', 'body.joining': '11401' }, '11100', '11101', 'bbbbb'],
    [3, { 'body.cabinet': '10100', 'body.drawer': '10400', 'body.carry_handle': '10604', 'body.lock_bar': '10604', 'body.lock_portal': '10104', 'body.slider': '10100', 'body.label': '10100', 'piece.drawer_face_1.body': '10604', 'piece.drawer_face_2.body': '10502', 'piece.drawer_face_3.body': '10200' }, '10100', '10101', 'bbbbw']],      // (the example with pencils)
  words: {
    fasteners: 'screws,nuts,bolts,washers,wood screws,machine screws,nails,anchors,wall anchors,springs,M3 screws,M4 screws,M5 screws,M3,M4,M5,M6,M8,M2,M2.5,M10,hooks,pins,rivets,lock nuts,inserts,heat inserts,standoffs,spacers,threaded inserts,hex bolts,set screws,drywall screws,fasteners,brackets,hinges,small screws,large screws,long screws,short screws,threaded rods,cotter pins,misc screws,magnets,metal screws,deck screws,concrete screws,pan head,countersunk,socket head,button head,self tapping,eye bolts,carriage bolts,wing nuts,T-nuts,plastic anchors,dowels,staples,brads,tacks,cup hooks,clamps,clips,circlips,retaining rings,shims,bushings,chains,cable clips,corner brackets,latches,handles,knobs,casters,feet,hardware,screws M3,screws M4,SHCS,BHCS',
    tools: 'tools,bits,drill bits,drills,screwdrivers,pliers,wrenches,sockets,hex keys,allen keys,files,blades,knives,clamps,rulers,calipers,tweezers,hammers,saws,chisels,sandpaper,hand tools,power tools,measuring,measuring tools,router bits,saw blades,tape measure,cutters,punches,taps,dies,reamers,torx,ratchets,utility knives,screwdriver bits,scrapers,small tools,gauges,grinding,sanding,safety,gloves,glasses,masks,ear plugs,flashlights,oil,grease,lubricants,glue,epoxy,tape,socket set,torx bits,hex bits,hole saws,forstner bits,step bits,spade bits,masonry bits,countersinks,nail punches,squares,levels,pencils,chalk line,rasps,planes,carving,lathe,milling,end mills,collets,inserts,dremel,rotary tool,sanding discs,cutting discs,wire brushes,awls,mallets,pry bars,snips,strippers,wire strippers,crimpers,soldering iron,tips,flux,spanners,impact,adjustable,extensions,pullers,vise,jigs,threadlocker,WD-40,super glue,wood glue,silicone,sealant,caulk,masking tape,duct tape,electrical tape,double sided tape',
    electronics: 'wires,cables,resistors,capacitors,LEDs,sensors,connectors,fuses,batteries,switches,transistors,diodes,ICs,USB cables,USB,chargers,adapters,terminals,relays,motors,servos,boards,modules,arduino,ESP32,raspberry pi,solder,heat shrink,zip ties,cable ties,crimps,jumpers,headers,breadboards,displays,potentiometers,buttons,inductors,regulators,microcontrollers,power supplies,JST,dupont,buzzers,crystals,SMD,electronics,soldering,multimeter,probes,memory cards,SD cards,HDMI,ethernet,audio,camera,lenses,headphones,remotes,phone,voltage regulators,op amps,MOSFETs,logic,555,ATtiny,ATmega,STM32,RP2040,pico,nano,uno,shields,antennas,radio,LoRa,wifi,GPS,RFID,OLED,LCD,strips,LED strips,lamps,toggle switches,push buttons,encoders,joysticks,speakers,microphones,oscillators,trimmers,ferrites,coils,transformers,heatsinks,thermal paste,standoff,cases,PCBs,protoboard,perfboard,test leads,banana plugs,alligator clips,ribbon cable,wire,hookup wire,ground,barrel jacks,XT60,screw terminals,wago,lugs,RJ45,cat6,keystones,network,power,chargers USB,USB-C,micro USB,lightning,18650,coin cells,AA,AAA,9V,sticks,dongles,keyboards,mouse,keycaps,laptop',
    office: 'pens,pencils,markers,scissors,paper,paper clips,rubber bands,staples,erasers,rulers,sticky notes,tape,stamps,envelopes,notebooks,highlighters,keys,coins,cards,labels,stationery,chalk,binder clips,push pins,sharpeners,documents,receipts,notes,office,ink,toner,clips,pads,folders,index cards,post-its,tacks,calculators,laminating,whiteboard,dry erase,hole punch,staplers,stapler,correction tape,business cards,passports,tax,bills,letters,post,stamps & envelopes,planner,mail',
    craft: 'paint,paints,brushes,crayons,stickers,beads,glitter,ribbon,clay,colored pencils,watercolors,glue sticks,pom poms,pipe cleaners,googly eyes,sequins,feathers,gems,craft,crafts,art,art supplies,string,foam,felt,colors,reds,blues,greens,yellows,white,black,primer,varnish,palettes,minis,miniatures,bases,basing,flock,resin,molds,acrylics,oils,oil paint,gouache,inks,ink pads,dies,washi tape,paper craft,origami,cardstock,sketching,drawing,charcoal,pastels,erasers,palette knives,sponges,rollers,canvas,varnishes,washes,contrast paints,metallics,browns,purples,oranges,greys,skin tones,pinks,neutrals,technical,texture,static grass,tufts,terrain,army,heads,arms,weapons,sprues,decals,airbrush,putty,milliput,wood burning,leather,dyes,punch tools,jump rings,clasps,chains,wire wrapping,seed beads,charms,pendants,findings,hot glue,mod podge,stencils,embossing,quilling,candle making,soap',
    sewing: 'thread,needles,fabric,buttons,zippers,bobbins,yarn,elastic,lace,velcro,snaps,thimbles,patterns,safety pins,sewing,embroidery,knitting,crochet hooks,measuring tape,patches,spools,thread spools,needles & pins,pins,hooks and eyes,bias tape,interfacing,rotary cutter,seam ripper,chalk,trim,ribbons,tassels,quilting,darning,wool,knitting needles,stitch markers,embroidery floss,hoops,machine feet,scraps,sewing machine,elastics,cords,eyelets,rivets,appliques',
    kids: 'LEGO,toys,cars,bricks,games,dice,dolls,puzzles,animals,dinosaurs,figures,treasure,treasures,rocks,shells,trains,trucks,plates,wheels,playing cards,secret stuff,my stuff,play dough,blocks,slime,marbles,pokemon,crayons & markers,math,reading,counters,letters,numbers,flash cards,blocks and cubes,cubes,minifigs,mini figures,technic,duplo,wheels & axles,bricks 2x4,weapons & tools,fidget toys,bouncy balls,balloons,costumes,tokens,meeples,board games,MTG,yugioh,magic cards,sticker books,hot wheels,barbie,playmobil,unicorns,princess,robots,space,sea animals,horses,dragons,secret,top secret,do not open,keep out,whistles,bubbles,art stuff,puppets',
    home: 'tea,coffee,spices,snacks,candy,sugar,salt,cutlery,forks,spoons,herbs,baking,lids,foil,makeup,hair,hair clips,hair ties,brushes,jewelry,rings,earrings,necklaces,bracelets,watches,medicine,bandages,first aid,vitamins,pills,creams,cotton,nail polish,candles,lighters,matches,light bulbs,cleaning,cloths,seeds,garden,plant labels,sunglasses,wallet,plasters,painkillers,allergy,cold and flu,cough,thermometer,ointment,syringes,gauze,prescription,morning,evening,pets,dog,cat,treats,leashes,batteries & bulbs,remote controls,corks,bottle openers,openers,gadgets,utensils,measuring spoons,cookie cutters,icing,sprinkles,food coloring,straws,napkins,bag clips,zip bags,rubber gloves,sponges & cloths,tea lights,incense,perfume,lipstick,mascara,eye shadow,foundation,nails,razors,shaving,toothbrushes,soap,towels,socks,ties,belts,cufflinks,scarves,herbs & spices,pepper,salt & pepper,flower seeds,vegetable seeds,herb seeds,fertilizer,twine,tags,spring,summer,autumn,fall,winter,christmas,easter,halloween,birthday,gift wrap,bows,party,camping,tent pegs,travel stuff',
    hobby: 'lures,hooks,weights,line,sinkers,swivels,floats,bait,flies,fishing,bike,tubes,patches,tire levers,chain,brake pads,cables,valves,bearings,belts,pulleys,gears,nozzles,filament,hotends,extruders,PTFE,fans,thermistors,couplers,O-rings,rods,hoses,fittings,seals,track,locomotives,wagons,scenery,signals,ammo,climbing,guitar,strings,picks,drone,propellers,dries,nymphs,streamers,leaders,tippet,jigs,spinners,spoons,crankbaits,soft plastics,soft baits,split shot,bobbers,braid,reels,pliers & scissors,spokes,nipples,cassettes,derailleurs,cleats,bottom brackets,headset,bar tape,shocks,servo horns,pinions,spurs,bodies,tires,batteries lipo,lipos,ESCs,receivers,transmitters,turnouts,couplings,rail joiners,buildings,trees,figures HO,n scale,h0,plugs,plumbing,electric,electrical,car fuses,bulbs car,spark plugs,filters,gaskets,brakes,smoker,frames,queen cages,hive,coins silver,world,silver,gold,stamps old,minerals,fossils,watch parts,movements,crowns,straps,hands,dials,reeds,capos,drum keys,mics,filaments,build plates,springs & screws,hotend parts,nozzles 0.4,heaters,silicone socks,desiccant,PEI,belts & pulleys,lube,darts,flights,shafts,tips & flights,golf tees,ball markers',
    general: 'misc,miscellaneous,other,small,medium,large,spare parts,parts,spares,stuff,junk,empty,small parts,big,long,short,random,various,extra,old,new,supplies,accessories,hardware,to sort,left,right,top,bottom,box,set,kit,metal,wood,plastic,metric,imperial,inch,mm,size,assorted,steel,brass,and,for,the,of,with,bags,boxes,pieces,bits & bobs,odds and ends,bits and bobs,assortment,mixed,broken,repair,to fix,to do,used,good,bad,rare,common,heavy,light,thin,thick,round,flat,square,male,female,open,closed,free,todo,unsorted,sorted,first,second,third,one,two,three,more,mini,micro,super,standard,special,extra parts,leftovers,rest,etc,with holes,no,not,in,to,my,your,only,please,kits,sets,holders,stands,covers,caps,cap,rubber,glass,paper,foam,cork,aluminium,aluminum,copper,stainless,black,red,blue,green,yellow,orange,purple,pink,brown,grey,gray,clear,gold,silver',
    titles: 'my cabinet,cabinet,workshop,toolbox,my drawers,drawers,garage,workbench,desk,kitchen,bathroom,bedroom,studio,classroom,lab,hobby,cabinet for,small cabinet,big cabinet,tool cabinet,parts cabinet,screw cabinet,storage,organizer,bench,shop,3D printing,3D printer,printer,travel,portable,case,tool box,carry case,school,home,room,test,van,shed,station,kids,mom,dad,project,maker,main,electronics lab,supplies,stuff,room,art,sewing stuff,sewing room,sewing box,craft room,craft box,art cart,parts,parts bin,spare parts,screws,hardware,service kit,field kit,tool chest,toolkit,tools,wall,overflow,office,living room,laundry,basement,attic,studio desk,hobby room,music,fly box,tackle box,fishing box,pit box,medicine,medicine cabinet,first aid kit,first aid box,class,grade,science,library,church,club,boat,camper,car,truck,big,small,little,old,new,number,no.,unit,tower,stack,row,section,left,right,top,bottom,upper,lower,nr,v2,final,test 2',
    people: 'alex,max,emma,tom,anna,ben,sarah,paul,lisa,mike,chris,john,david,peter,laura,julia,daniel,mark,sam,leo,lena,jan,james,maria,martin,michael,kate,nick,luke,oliver,noah,mia,lucas,felix,jonas,andreas,stefan,thomas,robert,steve,matt,dave,dan,jack,henry,sophie,lily,ella,emily,marie,pierre,carlos,luis,ana,marco,erik,lars,mr,mrs,ms,adam,amy,andy,angela,anne,bob,bill,brian,carl,cathy,charlie,claire,craig,dad,daisy,diana,dennis,ed,eric,eva,finn,frank,fred,gary,george,grandpa,greg,hannah,harry,heidi,helen,henrik,ian,ida,ines,isabel,jason,javier,jeff,jen,jenny,jim,joe,jon,jose,josh,juan,karen,karl,katie,kelly,ken,kevin,kim,kyle,larry,laurent,leon,linda,lucy,marc,maria,marta,mary,matthew,mateo,megan,nathan,nina,olga,pat,patrick,paula,pete,phil,rachel,ray,rick,rob,ron,rosa,ruth,ryan,sandra,scott,sean,simon,sofia,stephen,sue,susan,tim,tina,todd,tony,ursula,uwe,vera,walter,wendy,will,yuki,kenji,hana,zoe,jürgen,björn,jörg,günter,hans,klaus,wolfgang,sabine,claudia,monika,petra,camille,françois,jean,louis,antoine,lucía,sofía,pablo,diego,miguel,elena,pawel,piotr,tomasz,agnieszka,giulia,luca,sven,joris,daan,sanne,miss,dr,smith,the',
    german: 'schrauben,muttern,unterlegscheiben,nägel,dübel,werkzeug,bohrer,kabel,stifte,scheren,kleber,batterien,federn,holzschrauben,bits,schlüssel,zangen,klebeband,stecker,sicherungen,widerstände,kondensatoren,kleinteile,sonstiges,nadeln,knöpfe,garn,farben,pinsel,papier,gewürze,besteck,tee,werkstatt,küche,büro,schrank,maschinenschrauben,magnete,haken,büroklammern,ladekabel,batterie,spax,holzdübel,gewindestangen,stiftschlüssel,inbus,sechskant,blechschrauben,beilagscheiben,winkel,ringe,ösen,klammern,gummibänder,kleben,pflaster,medikamente,schere,lineal,radiergummi,spitzer,buntstifte,filzstifte,perlen,wolle,stoff,reißverschlüsse,elektronik,elektro,löten,leds,sensoren,lampen,messer,feilen,sägeblätter,schleifpapier,handschuhe,klein,groß,mittel,und,mit,für,keller,garage,hobbyraum,bastelzeug,basteln,nähzeug,nähen,spielzeug,autos,tiere,steine,süßigkeiten,kaffee,salz',
    spanish: 'tornillos,tuercas,arandelas,clavos,tacos,herramientas,brocas,cables,pilas,muelles,llaves,alicates,pegamento,cinta,tijeras,lápices,botones,hilo,agujas,pinceles,pinturas,papel,varios,resistencias,condensadores,taller,cocina,cajón,pernos,remaches,destornilladores,sierras,lijas,llaves allen,cuentas,abalorios,cierres,hilos,telas,cremalleras,elástico,bolígrafos,rotuladores,clips,gomas,grapas,sellos,sobres,medicinas,tiritas,especias,té,café,juguetes,coches,muñecas,pequeñas,grandes,y,de,herramienta,costura,oficina,garaje,electrónica,sensores,conectores,baterías,cargadores',
    french: 'vis,écrous,rondelles,clous,chevilles,boulons,outils,forets,câbles,piles,ressorts,clés,pinces,colle,ruban,ciseaux,crayons,stylos,boutons,fil,aiguilles,pinceaux,peinture,papier,divers,résistances,condensateurs,atelier,cuisine,bureau,agrafes,trombones,élastiques,timbres,enveloppes,feutres,gommes,règles,perles,laine,tissu,fermetures,boutons pression,épingles,vis à bois,vis à métaux,tournevis,marteaux,lames,papier de verre,joints,colliers,fusibles,ampoules,interrupteurs,connecteurs,capteurs,médicaments,pansements,épices,thé,café,jouets,voitures,et,de,petites,grandes,couture,garage,électronique,bricolage,quincaillerie',
    others: 'schroeven,moeren,ringen,spijkers,pluggen,gereedschap,boren,kabels,viti,dadi,rondelle,chiodi,punte,cavi,attrezzi,śruby,nakrętki,podkładki,gwoździe,wiertła,kable,narzędzia,parafusos,porcas,arruelas,skruvar,muttrar,brickor,houtschroeven,slotbouten,bouten,ringen en moeren,schroevendraaiers,lijm,batterijen,kleuren,potloden,stiften,naalden,knopen,garen,verf,kwasten,en,met,werkplaats,ijzerwaren,elektronica,snoeren,viti legno,bulloni,molle,colla,pile,forbici,matite,officina,cucina,cacciaviti,śrubki,wkręty,sprężyny,łożyska,kołki,bezpieczniki,baterie,klej,taśma,nici,igły,guziki,farby,pędzle,i,warsztat,elektronika,porcas e parafusos,pregos,buchas,brocas,ferramentas,pilhas,spik,plugg,verktyg,kablar,skruer,søm,ruuvit,mutterit,ネジ,ナット,ペン,はさみ,のり,シール,マスキングテープ,電池,工具,部品,文房具,おもちゃ,クリップ,付箋,はんこ,画材,糸,針,ボタン',
  },
  // how things that are spelled out look; only for guessing letters
  spelled: 'M3x8 M3x10 M3x12 M3x16 M4x10 M4x20 M5x16 M6x20 M8x30 M2x6 M3 M4 10mm 12mm 20mm 25mm 1/4 1/2 3/8 5/16 3/4 1/4" 1/8 0603 0805 1206 10k 100k 1k 100nF 10uF #8 #10 1 2 3 4 5 6 7 8 9 10 20 100 1.5 2.5 5V 12V AAA AA 9V',
}, {
  // 1, December 2026: the rules of linkrefs.js, and what had come to the tables by then
  settings: 207, places: 122, defaults: 11, set: { back_code: 40 },
}];
const TEXTS = ['cabinet', 'drawer', 'slider', 'label', 'lock_bar'];

// ---- the tables of an epoch, made ready
const ABC = '\u0000\u0001abcdefghijklmnopqrstuvwxyz0123456789äöüéèáíóúñçąęłśżźćåøêâîôß.\'-/&+()"%,:#!?=*_°@;', END = 0, ELSE = 1, FOREIGN = '\u0001';      // letters a word can have; its end; any other sign
const UPPER = 'ÄÖÜÉÈÁÍÓÚÑÇĄĘŁŚŻŹĆÅØÊÂÎÔ', LOWER = 'äöüéèáíóúñçąęłśżźćåøêâîô';                       // (not the browser's own tables: they grow)
const lower = t => t.replace(/[^\x00-\x7f]/g, c => { const i = UPPER.indexOf(c); return i < 0 ? c : LOWER[i]; }).replace(/[A-Z]/g, c => String.fromCharCode(c.charCodeAt(0) + 32));
const upper = t => t.replace(/[^\x00-\x7f]/g, c => { const i = LOWER.indexOf(c); return i < 0 ? c : UPPER[i]; }).replace(/[a-z]/g, c => String.fromCharCode(c.charCodeAt(0) - 32));
const first = t => { const a = [...t]; return a.length ? upper(a[0]) + a.slice(1).join('') : ''; };
// counts which letter follows the last one and the last two
function learn(counts, word, by) {
  let past = '^';
  for (const c of [...word, '\u0000']) {
    let i = c === '\u0000' ? END : ABC.indexOf(c); if (i < 0) i = ELSE;
    for (let n = 1; n <= Math.min(2, past.length); n++) { const k = past.slice(-n); let t = counts.get(k); if (!t) counts.set(k, t = { n: 0, of: new Map() }); t.n += by; t.of.set(i, (t.of.get(i) || 0) + by); }
    past = (past + (i === ELSE ? FOREIGN : c)).slice(-2);
  }
}
const ready = [];
function model(e) {
  if (ready[e]) return ready[e];
  const M = { epoch: e, words: [], topic: [], natural: [], index: new Map(), counts: new Map() }, topics = [], base = [];
  for (const x of EPOCHS.slice(0, e + 1)) for (const k in x) {
    if (k === 'words') for (const t in x.words) { if (!topics.includes(t)) topics.push(t); let r = 0; for (const w of x.words[t].split(',')) { r++; const l = lower(w); if (M.index.has(l)) continue; M.index.set(l, M.words.length); M.words.push(l); M.natural.push(w); M.topic.push(topics.indexOf(t)); base.push(Math.floor(1200 / (r + 5)) + 4); } }
    else if (k === 'themes') M.themes = [...(M.themes || []), ...x.themes];
    else if (k === 'spelled') M.spelled = `${M.spelled || ''} ${x.spelled}`.trim();
    else M[k] = typeof x[k] === 'object' ? { ...M[k], ...x[k] } : x[k];
  }
  const by = (l, more) => M.topic.map((t, i) => base[i] * (more[topics[t]] ?? l));
  M.topics = topics.length; M.word = { label: by(4, { fasteners: 10, titles: 1, people: 1, general: 6 }), name: by(3, { titles: 40, people: 8 }), who: by(1, { people: 100 }) };
  for (const w of M.words) for (const x of w.split(' ')) learn(M.counts, x, 1);
  for (const w of M.spelled.split(' ')) learn(M.counts, lower(w), 1);
  learn(M.counts, 'я'.repeat(8), 1);
  M.settingOdds = S.SETTINGS.slice(0, M.settings).map(([k]) => M.set[k] || 1);
  M.placeOdds = S.PLACES.slice(0, M.places).map(k => M.place[k] || (/^piece/.test(k) ? 1 : 5));
  M.solid = S.FILAMENTS[0].slice(0, M.filaments).map(c => (M.filament[c] || (/^10/.test(c) ? 6 : /^11/.test(c) ? 4 : /^5/.test(c) ? 0 : 1)) * 8 || 1);
  M.soft = S.FILAMENTS[0].slice(0, M.filaments).map(c => /^5/.test(c) ? 80 : 1);
  M.colors = M.themes.map(([, places, white, black, text]) => places ? { ...places, ...Object.fromEntries(TEXTS.map((g, i) => ['text.' + g, text[i] === 'w' ? white : black])) } : {});
  return (ready[e] = M);
}

// ---- the coder: pick(weights, i) is one step. Writing, it takes i; reading, it finds it. Both return it.
const SIZES = [24, 18, 14, 10, 7, 5, 4, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], STEPS = 30000;           // (a link can hold that many answers at most)
const shared = c => Object.assign(c, {
  flag: (v, p = 128) => p >= 128 ? c.pick([p, 256 - p], v ? 0 : 1) === 0 : c.pick([256 - p, p], v ? 1 : 0) === 1,        // p of 256: how likely it is
  num(v) { let k = 0; if (c.writes) { if (!Number.isInteger(v) || v < 0 || v > 1e6) noRoom(); while (2 ** (k + 1) <= v + 1) k++; } k = c.pick(SIZES, k); return 2 ** k - 1 + c.flat(2 ** k, v + 1 - 2 ** k); },
  // one of the names in odds; what is not there comes from the longer table of today
  one(odds, v, table) { const names = Object.keys(odds), i = names.indexOf(v), k = c.pick([...names.map(n => odds[n]), 1], i < 0 ? names.length : i); return k < names.length ? names[k] : c.row(table, v); },
  bit: (v, p) => c.pick([65536 - p, p], v ? 1 : 0),        // p of 65536: how likely a 1 is
  row(table, v) { const i = table.indexOf(v); if (c.writes && i < 0) noRoom(); const n = c.num(i); return n < table.length ? table[n] : late(); },
});
// Arithmetic coding: a design is a place on the line from 0 to 1. Every step cuts the piece it is in into parts as long as they are likely and goes on in one of them; the code is
// the shortest number inside the last piece. range: how long the piece is, always 2^36 to 2^52, so plain numbers do; low: where it starts, in units of 1/2^bits
const LEAST = 2 ** 36, TURN = 2 ** 16, EIGHT = 62n ** 8n;
function writer() {
  let more = 0, range = 2 ** 52, bits = 52;
  let most = STEPS; const low = [], steps = [], cut = (at, w, all) => {
    if (steps.push([at, w, all]) > most) noRoom(); const r = Math.floor(range / all); more += at * r; range = r * w;
    while (range < LEAST) { low.push(BigInt(more)); more = 0; range *= TURN; bits += 16; }
  };
  return shared({ writes: true, steps, allow: n => { most = n; },
    pick(w, i) { let at = 0; for (let k = 0; k < i; k++) at += w[k]; if (!(w[i] > 0)) noRoom(); let all = at; for (let k = i; k < w.length; k++) all += w[k]; cut(at, w[i], all); return i; },
    flat(n, v) { if (n > 1) cut(v, 1, n); return v; },
    done: () => shortest(joined([...low, BigInt(more)], 65536n), range, bits) });
}
// digits, the highest first -> the number. By pairs: long numbers would take long one digit at a time
function joined(l, base) { while (l.length > 1) { const o = []; if (l.length % 2) l.unshift(0n); for (let i = 0; i < l.length; i += 2) o.push(l[i] * base + l[i + 1]); l = o; base *= base; } return l[0] || 0n; }
// the fewest signs that lie in a piece: the number n of them says out of 60 * 62^(n - 1)
function shortest(low, range, bits) {
  const one = 1n << BigInt(bits), end = low + BigInt(range), all = n => 60n * 62n ** BigInt(n - 1), at = n => (low * all(n) + one - 1n) / one, there = n => at(n) * one < end * all(n);
  let n = Math.max(1, Math.floor((bits - 52) * 1000 / 5955)), s = ''; while (!there(n)) n++; while (n > 1 && there(n - 1)) n--;      // (if n signs do, more do too)
  let v = at(n); for (; n > 9; n -= 8) { let x = Number(v % EIGHT), t = ''; v /= EIGHT; for (let i = 0; i < 8; i++) { t = B62[x % 62] + t; x = Math.floor(x / 62); } s = t + s; }
  for (; n > 1; n--) { s = B62[Number(v % 62n)] + s; v /= 62n; } return B62[Number(v) + 2] + s;
}
function reader(v, all) {
  // the number as a fraction in hex, a little longer than a link of this length can need. x: how far it is from the start of the piece
  const most = 4 * Math.ceil(all.toString(16).length / 4 + 8), hex = ((v << BigInt(4 * most)) / all).toString(16).padStart(most, '0'); let range = 2 ** 52, steps = 0, bits = 52, x = parseInt(hex.slice(0, 13), 16), limit = STEPS;
  const cut = (at, w, r) => { x -= at * r; range = r * w; while (range < LEAST) { if (bits / 4 + 4 > most) bad(); x = x * TURN + parseInt(hex.slice(bits / 4, bits / 4 + 4), 16); range *= TURN; bits += 16; } if (++steps > limit) bad(); };
  return shared({ writes: false, allow: n => { limit = n; },
    pick(w) { const r = Math.floor(range / sum(w)), at = Math.floor(x / r); let i = 0, a = 0; while (i < w.length && at >= a + w[i]) a += w[i++]; if (i === w.length) bad(); cut(a, w[i], r); return i; },
    flat(n) { if (n <= 1) return 0; const r = Math.floor(range / n), i = Math.floor(x / r); if (i >= n) bad(); cut(i, 1, r); return i; },
    done: () => shortest((v << BigInt(bits)) / all - BigInt(x), range, bits) });          // (what the writer must have written: anything else is no link)
}

// ---- text. c: the coder, v: the text (writing), s: what this link has said so far
const HOW = { label: [22, 200], name: [80, 160], who: [130, 120] }, JOIN = ['', ' ', ', ', '/', '-', ' & ', ' + ', ' / ', ' - '], JOINS = [160, 70, 4, 4, 4, 9, 4, 3, 2];
const talk = () => ({ counts: new Map(), topics: [], far: 0x430, style: -1 });
const STYLES = [(t, i) => i ? t : first(t), t => t, upper, first];         // Screws and nuts | screws and nuts | SCREWS AND NUTS | Screws And Nuts
const cased = t => lower(t) !== upper(t);
// how a word is expected to be written; natural: as the table has it
const usual = (style, w, i, natural) => style === 2 ? upper(w) : natural && natural !== w ? natural : /^[a-z]\d/.test(w) ? first(w) : natural && style === 3 ? w.split(' ').map(first).join(' ') : STYLES[style](w, i);
function parse(M, t) {
  const parts = t.split(/( [&+\/-] |, | |[\/-](?=[a-z]{2}))/i), out = [];
  for (let i = 0; i < parts.length; i += 2) {
    let n = 0; for (const k of [4, 2, 0]) if (i + k < parts.length && (!k || parts[i + 1] === ' ') && (k < 4 || parts[i + 3] === ' ') && M.index.has(lower(parts.slice(i, i + k + 1).join('')))) { n = k; break; }
    out.push({ t: parts.slice(i, i + n + 1).join(''), then: parts[i + n + 1] || '' }); i += n;
  }
  return out;
}
function text(c, M, v, s, kind) {
  if (s.say) return s.say(v, kind);          // (from epoch 1 on: linkrefs.js)
  if (!c.pick(HOW[kind], v ? 1 : 0)) return '';
  const T = c.writes ? parse(M, v) : [], styles = [60, 22, 10, 12]; let style = 0, out = '';
  if (s.style >= 0) styles[s.style] += 900;
  const nat = w => M.index.has(w) ? M.natural[M.index.get(w)] : '';
  if (c.writes) { const miss = STYLES.map((_, k) => T.reduce((a, x, i) => a + (usual(k, lower(x.t), i, nat(lower(x.t))) !== x.t ? 1 : 0), 0)), least = Math.min(...miss); style = miss[s.style] === least ? s.style : miss.indexOf(least); }
  style = s.style = c.pick(styles, style);
  for (let i = 0; ; i++) {
    const x = T[i] || { t: '', then: '' }, w = token(c, M, lower(x.t), s, kind); if (i > 200) bad();
    let t = w; if (cased(w)) {
      const e = usual(style, w, i, nat(w)), ways = [e, w, first(w), upper(w)], k = c.pick([240, 4, 4, 4, 4], c.writes ? (ways.indexOf(x.t) + 5) % 5 : 0);
      t = k < 4 ? ways[k] : [...w].map((l, j) => !cased(l) ? l : c.flag([...x.t][j] !== l, 100) ? upper(l) : l).join('');
    }
    const j = c.pick(JOINS, JOIN.indexOf(x.then)); out += t + JOIN[j]; if (!j) return out;
  }
}
function token(c, M, w, s, kind) {
  const known = c.writes && M.index.has(w) ? M.index.get(w) : -1;
  if (c.flag(known >= 0, kind === 'label' ? 184 : 166)) {          // from the table: subjects this link has spoken about are much more likely
    const heat = new Array(M.topics).fill(1), base = M.word[kind], odds = new Array(base.length); for (const t of s.topics) heat[t] = Math.min(41, heat[t] + 10);
    for (let i = 0; i < odds.length; i++) odds[i] = base[i] * heat[M.topic[i]];
    const i = c.pick(odds, known); s.topics.push(M.topic[i]); if (s.topics.length > 8) s.topics.shift();
    return M.words[i];
  }
  const l = c.writes ? [...w] : []; let past = '^', out = '';
  for (let n = 0; ; n++) {
    if (n > 2000) bad();
    const odds = Array.from(ABC, (_, i) => i < 38 ? 8 : 2);
    for (let o = 1; o <= Math.min(2, past.length); o++) for (const [counts, add] of [[M.counts, 1], [s.counts, 1]]) { const t = counts.get(past.slice(-o)); if (t) for (const [i, k] of t.of) odds[i] += Math.floor([0, 500, 1500][o] * k / (t.n + add)); }
    let i = n < l.length ? ABC.indexOf(l[n]) : END; if (n < l.length && i < 2) i = ELSE;
    i = c.pick(odds, i); if (i === END) break;
    if (i === ELSE) { const p = c.writes ? l[n].codePointAt(0) : 0; const near = c.flag(Math.abs(p - s.far) < 64, 200); s.far = near ? s.far - 64 + c.flat(128, p - s.far + 64) : c.flag(p < 65536, 250) ? c.flat(65536, p) : c.flat(0x110000, p); if (s.far < 0 || s.far > 0x10ffff) bad(); }
    const x = i === ELSE ? String.fromCodePoint(s.far) : ABC[i]; out += x; past = (past + (i === ELSE ? FOREIGN : x)).slice(-2);
  }
  learn(s.counts, out, 2);
  return out;
}

// ---- what the page chooses by itself (fit.js), as it was when this was made: only a guess, a wrong one costs a few letters. get(k): a setting
// weight, 1 to 4: the floor each size needs (1 to 8 squares, the smaller side first), from Fit.floorFor (0 to 6: 3, 4, 5, 7, 9, 12 mm, solid) and Bottoms.plate
const FLOORS = '000000000000000000000000000100000112000000000100012000233000133300013344010011012300234002344002345500134555343343244413455034556033566602356666', PLATES = '000000000000000000000000000000000001000000000000001000012000012200001233000000001100122001233000234400023455000012012300245002456002467800246788';
const BIG = ['h3c', 'h2d', 'h2dp', 'h2c'], MIXES = [...BIG, 'p3c', 'x2d'];
function guess(o, get, H) {
  const P = o.params, w = get('grid_width'), d = get('grid_depth'), carry = o.use === 'carry', thin = H.includes(ONE), kg = Math.min(3, Math.max(0, S.LOADS.indexOf(o.load))), bins = H.filter(x => typeof x === 'number');
  // (defaults 16: the fold-out handle is what one gets. No link from before says so, so this changes none of them. 20: rounded edges, the same)
  const g = { handle_style: o.defaults >= 16 || carry && w >= 3 && Math.min(...bins, get('bin_units')) >= 5 ? 'flip_pull' : 'original', covered_drawers: carry || thin, safe_edges: carry || o.defaults >= 20, drawer_lock: carry && w >= 4 ? 'blade' : 'none', carry_handle: carry && w >= 4 && d >= 4, foot_shape: 'L', flat_floor_thickness: 0 };
  const now = k => own(P, k) ? P[k] : g[k], covered = now('covered_drawers'), lock = now('drawer_lock') !== 'none', least = lock ? 5 : 3, a = Math.min(w, d, 8), b = Math.min(8, Math.max(w, d)), at = kg * 36 + (b * (b - 1)) / 2 + a - 1;
  const f = +FLOORS[at], plate = +PLATES[at];
  Object.assign(g, f === 6 ? { grid_extra_thickness: 12, open_pockets: false, closed_floor: false } : { grid_extra_thickness: Math.max(least, covered ? [3, 3, 3, 4, 5, 7][f] : [3, 3, kg > 1 ? 4 : 3, 5, 7, 9][f]), open_pockets: true });
  if (f < 6) g.closed_floor = !covered && [3, 4, 5, 7, 9, 12][f] > g.grid_extra_thickness;
  g.low_drawers = !covered && !lock;
  const B = i => (P.drawer_bottoms || [])[i] || get('drawer_bottom');
  if (bins.length && H.every((x, i) => typeof x !== 'number' || B(i) !== 'gridfinity')) { const t = [38, 46, 56, 66, 76, 86, 96, 106, 126][plate]; g.flat_floor_thickness = plate ? t / 10 : 0; g.grid_extra_thickness = Math.max(least, Math.ceil((t - (covered ? 14 : 0) + 12 - 46.5) / 10)); }
  // sizes in 1/100 mm
  const big = BIG.includes(o.bed || 'h3c'), W = 4200 * w + 3310, D = 4200 * d + 3165, bw = (o.bed || 'h3c') === 'h3c' ? 32960 : big ? 29960 : o.bed === 'x2d' ? 23510 : 25560, bd = big ? 31960 : 25560;
  const high = H.reduce((s, x) => s + (typeof x === 'number' ? 700 * x + 440 + 100 * now('grid_extra_thickness') + (now('low_drawers') && !covered ? 110 : 250) + (covered ? 100 : 360) : x === ONE ? 1100 : 2420), covered ? 100 : 0) + 1500;
  const fits = (x, y) => (x <= bw && y <= bd) || (y <= bw && x <= bd), room = (x, y) => (x <= bw && y <= bd && (x + 6600 <= bw || y + 6600 <= bd)) || (y <= bw && x <= bd && (y + 6600 <= bw || x + 6600 <= bd));
  g.feet_style = MIXES.includes(o.bed || 'h3c') && fits(W, D) ? 'printed' : 'solid';
  const color = big && room(W, D) && room(W, high) && room(high - 60, D - 850);
  g.joint_marks = color ? 'color' : 'engraved'; g.lever_marks = big && !color && !own(P, 'joint_marks') && get('assembly_marks') !== false ? 'color' : 'follow';
  g.lock_marks = (now('lever_marks') === 'color' || (now('lever_marks') === 'follow' && now('joint_marks') === 'color')) && (!lock || room(W, D)) ? 'inlay' : 'engraved';
  return g;
}

// ---- the parts of a design
const HEIGHTS = [16, 12, 30, 6, 14, 4, 6, 1, 5, 1, 2, 1, 1, 1, 1, 1, 1], WIDTHS = { small: [10, 45, 40, 1, 1, 1, 1, 1], middle: [3, 8, 16, 45, 20, 2, 1, 1], large: [2, 6, 12, 38, 14, 12, 12, 2] }, COUNTS = [4, 12, 34, 22, 13, 9, 4, 5, 1, 2, 1, 1];
const LARGE = [...BIG, 'h2s', 'a2l'], BOTTOMS = ['gridfinity', 'flat', 'pencils', 'thin_markers', 'markers', 'pens', 'dividers'], PULLS = ['original', 'flip_pull', 'none'];
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, kindOf = h => h === ONE ? 1 : h === SLIM ? 2 : 0;
const DRAWERS = ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'drawer_bin_units', 'label_texts', 'drawer_slides', 'drawer_bottom', 'drawer_slides_each', 'drawer_bottoms', 'handle_style_each', 'divider_layouts'];
const EACH = [['drawer_slides_each', ['', 'sliders', 'simple'], [[230, 1, 12], [30, 4, 200], [250, 1, 1]]], ['drawer_bottoms', ['', ...BOTTOMS], [[200, 2, 14, 2, 1, 2, 2, 20], [10, 1, 1, 140, 12, 25, 30, 1], [10, 1, 1, 120, 20, 60, 1, 1]]], ['handle_style_each', ['', ...PULLS], [[230, 4, 5, 9], [250, 1, 1, 2], [250, 1, 1, 2]]]];
// are the drawers' settings the way the page writes them? If not, they go with the others, one by one
function neat(p, D) {
  const n = own(p, 'num_drawers') ? p.num_drawers : D.num_drawers, not = (k, ok) => own(p, k) && (same(p[k], D[k]) || !ok(p[k])), list = (l, ok) => Array.isArray(l) && l.length > 0 && l.length <= n && l.every(ok);
  return D.drawer_slides !== undefined && !not('grid_width', v => whole(v, 1, 8)) && !not('grid_depth', v => whole(v, 1, 8)) && !not('num_drawers', v => whole(v, 1, 28)) && !not('bin_units', v => whole(v, 4, 20)) && !not('drawer_bin_units', l => list(l, x => x === ONE || x === SLIM || whole(x, 4, 20)) && l.length === n)
    && !not('label_texts', l => Array.isArray(l) && l.length < 30 && l.every(x => typeof x === 'string' && x.length < 200)) && !not('drawer_slides', v => v === 'simple') && !not('drawer_bottom', v => BOTTOMS.includes(v))
    && EACH.every(([k, names]) => !not(k, l => list(l, x => names.includes(x)) && l[l.length - 1] !== '')) && !not('divider_layouts', l => S.fits('layouts', l) && l.length > 0 && l.length <= n && l[l.length - 1].length > 0);
}
function layout(c, L, w, d, before) {
  if (before && c.flag(same(L, before), 110)) return before;
  const axis = (q, usual) => {
    if (c.flag(typeof q === 'number', 215)) { const n = c.flag(q === usual, 130) ? usual : c.num(q - 1) + 1; return n; }
    const n = c.num(q && q.length), o = []; if (n > 60) bad(); for (let i = 0; i < n; i++) o.push((i ? o[i - 1] : 0) + 20 + c.num(c.writes ? q[i] - (i ? q[i - 1] : 0) - 20 : 0)); return o;
  };
  const x = axis(L && L[0], w), y = axis(L && L[1], Math.max(1, Math.round(d / 2))); if (c.flag(L && !L[2], 180)) return [x, y, ''];
  const n = c.num(L && L[2].length - 1); if (n > 500) bad(); let t = ''; for (let i = 0; i < n; i++) t += c.flag(L && L[2][i] === '1', 80) ? '1' : '0'; return [x, y, t + '1'];
}
// a value of any setting, the way its table in sharecode.js describes it; base: what it would be if nobody had set it
function value(c, M, how, v, base, s) {
  if (how === 'yesno') return typeof base === 'boolean' ? c.flag(v !== base, 252) !== base : c.flag(v);
  if (how === 'text') return text(c, M, v, s, 'label');
  if (how === 'layouts') return Array.from({ length: count(c, v) }, (_, i) => c.flag(v && !v[i].length) ? [] : layout(c, v && v[i], 4, 4));
  if (Array.isArray(how)) { const odds = [7, 7, 6, 5, 4, 3, 2], b = how.indexOf(base), i = c.pick([...odds.map((o, k) => k === b ? 1 : 8 * o), 8], c.writes ? Math.min(7, how.indexOf(v)) : 0); return i < 7 ? (i < how.length ? how[i] : late()) : c.row(how, v); }
  if (how === 'heights') return Array.from({ length: count(c, v) }, (_, i) => c.num(v && v[i] - 4) + 4);
  if (how === 'texts') return Array.from({ length: count(c, v) }, (_, i) => text(c, M, v && v[i], s, 'label'));
  if (how.each) return Array.from({ length: count(c, v) }, (_, i) => c.row(['', ...how.each], v && v[i]));
  if (how.units) return Array.from({ length: count(c, v) }, (_, i) => c.flag(v && typeof v[i] === 'number') ? c.num(v && v[i] - 4) + 4 : c.row(how.units, v && v[i]));
  const step = x => Math.round((x - how.from) / how.step), b = typeof base === 'number' ? Math.max(0, step(base)) : 0, k = v === undefined ? 0 : step(v), up = c.flag(k >= b, b ? 140 : 255), n = c.num(up ? k - b : b - k);
  return Math.round((how.from + (up ? b + n : b - n) * how.step) * 1e6) / 1e6;
}
const count = (c, v) => { const n = c.num(v && v.length); return n < 30 ? n : bad(); };
// the entries of a table that are there, in its order: one step for each, one for the end. odds(i): how likely; end: how likely no more comes. Entries later than the epoch come last
function entries(c, known, have, odds, end, f) {
  let i = -1, h = 0; const list = c.writes ? have : [];
  for (; ;) { const w = []; for (let k = 0; k < known; k++) w.push(k <= i ? 0 : odds(k)); w.push(end, 40); const at = list[h]; i = c.pick(w, h >= list.length ? known : at < known ? at : known + 1); if (i >= known) break; f(i); h++; }
  if (i === known) return;
  for (let n = c.num(list.length - h - 1) + 1, last = known; n > 0; n--) { last += c.num(list[h++] - last); f(last); last++; }
}
const NEEDS = [[/^one_layer/, 't'], [/^simple|^wall_takes/, 's'], [/^lock_marks/, 'l'], [/^carry_handle_/, 'c'], [/^divider/, 'd']];

// the name after this one: Shelf 1, Shelf 2, Shelf 3
const follow = t => /\d{1,6}$/.test(t) ? t.replace(/\d{1,6}$/, n => +n + 1) : `${t} 2`;

// '': not chosen. One that came after the epoch goes by its brand and its place there
function printer(c, M, v) {
  const odds = { '': M.noBed, ...M.beds }, names = Object.keys(odds), k = c.pick([...names.map(n => odds[n]), 1], v === undefined || !names.includes(v) ? names.length : names.indexOf(v));
  return k < names.length ? names[k] : c.row((S.BRANDS[c.num(S.BRANDS.findIndex(b => b[1].includes(v)))] || late())[1], v);
}

// ---- a design; d: the design (writing) or undefined; ref: one like it that this link has already described. Returns it as it was read or written
function walk(c, M, d, ref, s) {
  const o = { v: 1, auto: {}, params: {}, paint: { body: {}, text: {}, use: {}, piece: {} } }, p = d ? d.params : {}, HEAD = ['use', 'load', 'bed', 'join', 'defaults', 'who'];
  if (ref && c.flag(d && HEAD.every(k => d[k] === ref[k]), 240)) for (const k of HEAD) o[k] = ref[k];
  else {
    o.use = c.one(M.uses, d && d.use, S.USES); o.load = c.one(M.loads, d && d.load, S.LOADS); o.bed = printer(c, M, d && (d.bed || '')) || null; o.join = c.flag(d && d.join, 20);
    o.defaults = c.flag(d && d.defaults >= M.defaults, 250) ? M.defaults + c.num(d && d.defaults - M.defaults) : c.num(d && d.defaults); o.who = text(c, M, d && d.who, { ...talk(), counts: s.counts }, 'who');
  }
  const D = (S.DEFAULTS[o.defaults] || late()).settings, get = k => own(o.params, k) ? o.params[k] : D[k], set = (k, v) => { if (!same(v, D[k])) o.params[k] = v; };
  const after = ref && s.name && follow(s.name); o.name = after && c.flag(d && d.name === after, 90) ? after : text(c, M, d && d.name, { ...s, style: -1 }, 'name'); if (o.name) s.name = o.name;
  // ---- the drawers
  const tidy = c.flag(d && neat(p, D), 253), was = ref && ref.params, val = k => own(p, k) ? p[k] : D[k]; let H = [];
  if (tidy) {
    const bed = o.bed === 'a1mini' ? 'small' : LARGE.includes(o.bed) ? 'large' : 'middle', R = k => own(was, k) ? was[k] : D[k];
    if (was && c.flag(d && val('grid_width') === R('grid_width') && val('grid_depth') === R('grid_depth'), 210)) { set('grid_width', R('grid_width')); set('grid_depth', R('grid_depth')); }
    else { const w = c.pick(WIDTHS[bed], val('grid_width') - 1) + 1; set('grid_width', w); set('grid_depth', c.pick(WIDTHS[bed].map((x, i) => x + (i + 1 === w ? 50 : i === w || i + 2 === w ? 20 : 2)), val('grid_depth') - 1) + 1); }
    const LIKE = ['num_drawers', 'bin_units', 'drawer_bin_units', 'drawer_slides', 'drawer_bottom', ...EACH.map(e => e[0]), 'divider_layouts'];
    if (was && c.flag(d && LIKE.every(k => same(p[k], was[k])), 130)) { for (const k of LIKE) if (own(was, k)) o.params[k] = was[k]; }
    else {
      const n = c.pick([...COUNTS, 1], Math.min(12, val('num_drawers') - 1)), N = n < 12 ? n + 1 : 13 + c.flat(16, val('num_drawers') - 13); set('num_drawers', N);
      const mixed = N > 1 ? c.flag(own(p, 'drawer_bin_units'), 120) : c.flag(own(p, 'drawer_bin_units'), 6), unit = (v, last, w) => { const odds = HEIGHTS.map((x, i) => x * (last === undefined || typeof last !== 'number' ? 2 : i + 4 === last ? 6 : i + 4 < last ? 3 : 1)); return c.pick([...odds, ...w], typeof v === 'number' ? v - 4 : v === ONE ? 17 : 18); };
      if (mixed) { const l = []; for (let i = 0; i < N; i++) { const last = l[i - 1], u = unit(c.writes ? p.drawer_bin_units[i] : 4, last, last === ONE ? [2500, 20] : last === SLIM ? [30, 400] : [24, 12]); l.push(u < 17 ? u + 4 : u === 17 ? ONE : SLIM); } o.params.drawer_bin_units = l; }
      set('bin_units', c.flag(val('bin_units') === 6, mixed ? 240 : 110) ? 6 : c.pick(HEIGHTS, val('bin_units') - 4) + 4);
      set('drawer_slides', c.flag(val('drawer_slides') === 'simple', 24) ? 'simple' : 'sliders'); set('drawer_bottom', c.flag(val('drawer_bottom') === 'gridfinity', 236) ? 'gridfinity' : BOTTOMS[c.pick([1, 10, 6, 2, 3, 4, 14], BOTTOMS.indexOf(val('drawer_bottom')))]);
      const kinds = Array.from({ length: N }, (_, i) => kindOf((get('drawer_bin_units') || [])[i]));
      for (const [k, names, odds] of EACH) {
        if (!kinds.some(Boolean) && !c.flag(own(p, k), k === 'drawer_bottoms' ? 36 : 12)) continue;
        const l = [], last = []; for (let i = 0; i < N; i++) { const t = kinds[i], w = odds[t].slice(); if (last[t] !== undefined) w[last[t]] *= 8; last[t] = c.pick(w, names.indexOf((p[k] || [])[i] || '')); l.push(names[last[t]]); }
        while (l.length && !l[l.length - 1]) l.pop(); if (l.length) o.params[k] = l;
      }
      const l = [], given = p.divider_layouts || [], div = i => ((o.params.drawer_bottoms || [])[i] || get('drawer_bottom')) === 'dividers';
      if (kinds.some((_, i) => div(i)) ? c.flag(given.length, 230) : c.flag(given.length, 2)) { let last; for (let i = 0; i < N; i++) if (c.flag((given[i] || []).length, div(i) ? 240 : 4)) l.push(last = layout(c, given[i], get('grid_width'), get('grid_depth'), last)); else l.push([]); while (l.length && !l[l.length - 1].length) l.pop(); if (l.length) o.params.divider_layouts = l; }
    }
    const N = get('num_drawers'); H = Array.from({ length: N }, (_, i) => (get('drawer_bin_units') || [])[i] || get('bin_units'));
    const said = own(p, 'label_texts'), m = c.pick([ref ? 4 : N === 3 ? 60 : 20, 220, 3], !said ? 0 : p.label_texts.length === N ? 1 : 2);
    if (m) { const n = m === 1 ? N : count(c, p.label_texts); o.params.label_texts = []; for (let i = 0; i < n; i++) o.params.label_texts.push(text(c, M, said ? p.label_texts[i] : undefined, s, 'label')); }
  } else H = [6];
  // ---- the other settings, in the order of the table
  const others = l => Object.keys(l).filter(k => !tidy || !DRAWERS.includes(k)).sort();
  if (ref && c.flag(d && same(others(p).map(k => [k, p[k]]), others(was).map(k => [k, was[k]])), 225)) for (const k of others(was)) o.params[k] = was[k];
  else {
    const place = k => S.SETTINGS.findIndex(x => x[0] === k && S.fits(x[1], p[k])), all = c.writes ? others(p) : [], have = all.map(place).filter(i => i >= 0).sort((a, b) => a - b), named = all.filter(k => place(k) < 0);
    const on = { t: H.includes(ONE), s: get('drawer_slides') === 'simple' || (o.params.drawer_slides_each || []).includes('simple'), d: get('drawer_bottom') === 'dividers' || (o.params.drawer_bottoms || []).includes('dividers') };
    let g = guess(o, get, H); const odds = i => { const k = S.SETTINGS[i][0], need = NEEDS.find(x => x[0].test(k)); return need && !on[need[1]] ? 1 : M.settingOdds[i] * (need ? 4 : 1); };
    on.l = g.drawer_lock !== 'none'; on.c = g.carry_handle;
    entries(c, M.settings, have, odds, 2600, i => { const [k, how] = S.SETTINGS[i] || late(); o.params[k] = value(c, M, how, p[k], own(g, k) ? g[k] : D[k], s); if (S.AUTO.includes(k)) { g = guess(o, get, H); on.l = get('drawer_lock') === 'blade' || (!own(o.params, 'drawer_lock') && g.drawer_lock !== 'none'); on.c = own(o.params, 'carry_handle') ? o.params.carry_handle : g.carry_handle; } });
    if (!c.flag(!named.length, 254)) for (let n = c.num(named.length - 1) + 1, i = 0; n > 0; n--, i++) { const k = text(c, M, named[i], s, 'label'), v = text(c, M, c.writes ? JSON.stringify(p[named[i]]) : '', s, 'label'); if (!/^[a-z][a-z0-9_]{0,60}$/i.test(k) || i > 300) bad(); try { o.params[k] = JSON.parse(v); } catch (_) { bad(); } }
  }
  // ---- what the page had chosen
  const g = guess(o, get, H), A = S.AUTO.slice(0, S.DEFAULTS[o.defaults].auto), a = d ? d.auto || {} : {};
  if (c.flag(d && A.every(k => !own(g, k) || a[k] === g[k]), 248)) for (const k of A) if (own(g, k)) o.auto[k] = g[k];
  for (const k of A) if (!own(o.auto, k)) { const how = S.SETTINGS.find(x => x[0] === k)[1], i = c.pick([200, 40, 2], a[k] === undefined ? 2 : a[k] === g[k] ? 0 : 1); if (c.writes && i === 1 && !S.fits(how, a[k])) noRoom(); if (i < 2) o.auto[k] = i ? value(c, M, how, a[k], g[k], s) : g[k]; }
  // ---- colors: a set, and what differs from it
  const flat = x => { const l = {}; for (const k of ['body', 'text', 'use']) for (const g in x[k]) l[`${k}.${g}`] = x[k][g]; for (const g in x.piece) for (const k in x.piece[g]) l[`piece.${g}.${k}`] = x.piece[g][k]; return l; };
  const F = d ? flat(d.paint) : {}, G = ref && flat(ref.paint), out = ref && c.flag(d && same(Object.entries(F).sort(), Object.entries(G).sort()), 235) ? G : colors(c, M, F, H.length, s);
  for (const k in out) { const [w, g, what] = k.split('.'); if (![g, what || 'x'].every(x => /^[a-z][a-z0-9_]{0,60}$/i.test(x || ''))) bad(); if (w === 'piece') (own(o.paint.piece, g) ? o.paint.piece[g] : (o.paint.piece[g] = {}))[what] = out[k]; else if (own(o.paint, w)) o.paint[w][g] = out[k]; else bad(); }
  return o;
}
function colors(c, M, F, n, s) {
  const differ = t => [...new Set([...Object.keys(t), ...Object.keys(F)])].filter(k => t[k] !== F[k]);
  let t = 0; if (c.writes) M.colors.forEach((x, i) => { if (differ(x).length < differ(M.colors[t]).length) t = i; });
  t = c.pick(M.themes.map(x => x[0]), t); const T = M.colors[t], out = { ...T }, have = c.writes ? differ(T) : [], named = have.filter(k => !S.PLACES.includes(k)), used = []; let last = -1;
  const color = (k, v) => {
    const feet = /\.feet/.test(k), odds = (feet ? M.soft : M.solid).slice(), i = S.FILAMENTS[0].indexOf(v); if (!feet) for (const u of used) odds[u] += 700;
    const j = c.pick([...odds, 2], i >= 0 && i < odds.length ? i : odds.length); if (j < odds.length) { if (!used.includes(j)) used.push(j); return S.FILAMENTS[0][j]; }
    const b = S.FILAMENTS.findIndex(x => x.includes(v)); if (c.flag(b >= 0, 240)) return c.row(S.FILAMENTS[c.num(b)] || late(), v); return text(c, M, v, s, 'label');
  };
  const one = k => { if (own(T, k) && c.flag(F[k] === undefined, 50)) delete out[k]; else out[k] = color(k, F[k]); };
  const face = i => { const m = /^piece\.drawer_face_(\d+)\.(body|text)/.exec(S.PLACES[i]); return m ? [+m[1], m[2] === 'body'] : null; };
  entries(c, M.places, have.map(k => S.PLACES.indexOf(k)).filter(i => i >= 0).sort((a, b) => a - b), i => { const f = face(i); if (!f) return M.placeOdds[i]; if (f[0] >= n) return 1; const l = last >= 0 && face(last); return (f[1] ? 14 : 5) * (l && l[0] === f[0] - 1 && l[1] === f[1] ? 40 : 1); }, t ? 2500 : 500, i => { one(S.PLACES[i] || late()); last = i; });
  if (!c.flag(!named.length, 254)) for (let m = c.num(named.length - 1) + 1, i = 0; m > 0; m--, i++) { if (i > 300) bad(); one(text(c, M, named[i], s, 'label')); }
  return out;
}

// ---- an arrangement: { name, plugs, cols: [[number in cabs, bottom first]], cabs: [designs] }. The cabinets are numbered as they first come up
function walkSet(c, M, a) {
  const s = talk(), o = { name: text(c, M, a && a.name, s, 'name'), plugs: c.flag(a && a.plugs, 40), cols: [], cabs: [] }; let seen = 0;
  const n = c.num(a && a.cols.length - 1) + 1; if (n > 60) bad();
  for (let i = 0; i < n; i++) {
    const col = [], last = o.cols[i - 1], k = c.pick([20, 40, 34, 20, 10, 6, 3, 2, 1, 1, 1, 1, 1].map((x, k) => last && k < 12 && k + 1 === last.length ? x + 250 : x), a && Math.min(12, a.cols[i].length - 1)), h = k < 12 ? k + 1 : 13 + c.num(a && a.cols[i].length - 13); if (h > 100) bad();
    for (let r = 0; r < h; r++) { const odds = Array.from({ length: seen }, (_, k) => k === seen - 1 ? 12 : last && last[r] === k ? 12 : 3); col.push(c.pick([...odds, 30], a && Math.min(seen, a.cols[i][r]))); if (col[r] === seen) seen++; }
    o.cols.push(col);
  }
  for (let i = 0; i < seen; i++) {
    let j = 0; if (i && c.writes) { const like = k => ['params', 'paint', 'bed', 'load', 'use', 'who'].reduce((x, f) => x + (same(o.cabs[k][f], a.cabs[i][f]) ? 1 : 0), 0) + Object.keys(a.cabs[i].params).filter(f => same(a.cabs[i].params[f], o.cabs[k].params[f])).length; for (let k = 0; k < i; k++) if (like(i - 1 - k) > like(i - 1 - j)) j = k; }
    if (i > 1) j = c.pick(Array.from({ length: i }, (_, k) => k ? Math.floor(12 / k) + 1 : 40), j);
    o.cabs.push(walk(c, M, a && a.cabs[i], i ? o.cabs[i - 1 - j] : undefined, s));
  }
  return o;
}

// ---- the number as text. The first sign is one of 2 to z (1 is version 1; 0 stays free), so it needs no version sign. Then three signs of checksum: one of its own,
// and the two of version 1 over all before them. So a page that knows only version 1 finds the link in order and says 'newer'. One wrong sign or two swapped are always noticed
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', AGES = [64, 32, 24, 16, 14, 12, 10, 8, 8, 8, 8, 8, 8, 8, 8, 20], MOST = 24000;
const check = s => { let h = 7; for (const c of s) h = (h * 131 + c.charCodeAt(0)) % 3844; return B62[Math.floor(h / 62)] + B62[h % 62]; };
const third = s => { let h = 11; for (const c of s) h = (h * 7919 + c.charCodeAt(0)) % 1000003; return B62[h % 62]; }, sealed = s => { s += third(s); return s + check(s); }, intact = t => t.length > 3 && sealed(t.slice(0, -3)) === t;
// ---- the rules from epoch 1 on: linkrefs.js with linkwords.js. A page gets them when it first needs them; until then, and without them, links are written by epoch 0 (longer, but as good)
const at = node ? '' : (root.document && root.document.currentScript || {}).src || '', rules = () => node ? require('./linkrefs.js') : root.LinkRefs && root.LinkWords ? root.LinkRefs : null; let wait = null;
const fetched = f => new Promise((ok, no) => { const x = root.document.createElement('script'); x.src = at ? at.replace(/[^/?]+(?=\?|$)/, f) : f; x.onload = ok; x.onerror = no; setTimeout(no, 20000); root.document.head.append(x); });
// true once they are there, false if they cannot be had now (asking again tries again)
function load() {
  if (!node && !rules() && !wait) wait = Promise.all(['linkwords.js', 'linkrefs.js'].map(fetched)).then(() => { setTimeout(() => rules().knowledge(), 100); }, () => {}).then(() => { wait = null; return !!rules(); });
  return wait || Promise.resolve(!!rules());
}
// f() reads links; if it needs the rules for that, they are loaded first
async function open(f) { try { return f(); } catch (e) { if (e.message !== 'rules' || !await load()) throw e; return f(); } }
const TOLD = { damaged: 'This link is damaged or not complete. Ask for it to be sent again.', newer: 'This was made with a newer version. Reload the page.', rules: 'A part of the page that this link needs did not load. Check your connection, then open the link again.' };
// { code, steps, epoch } by each epoch that can say it, or only by one; the shortest first
function put(x, isSet, only) {
  const l = [];
  for (let e = 0; e < EPOCHS.length; e++) if ((only === undefined || only === e) && (!e || rules())) try {
    const M = model(e), c = writer(); c.pick(AGES, e); c.flag(!isSet, 236); if (e) rules().all(c, M, x, isSet); else if (isSet) walkSet(c, M, x); else walk(c, M, x, undefined, talk());
    const s = c.done(); if (s.length <= MOST - 3) l.push({ code: sealed(s), steps: c.steps, epoch: e });
  } catch (err) { if (!e && err.message !== 'no room') throw err; }          // (what these rules cannot say, the first ones can)
  return l.sort((a, b) => a.code.length - b.code.length);
}
// a link -> [its number, how many there are of its length]
function number(t) {
  if (typeof t !== 'string' || t.length > MOST || !/^[2-9A-Za-z][0-9A-Za-z]+$/.test(t) || !intact(t)) bad();
  return [joined([B62.indexOf(t[0]) - 2, ...[...t.slice(1, -3)].map(x => B62.indexOf(x))].map(BigInt), 62n), 60n * 62n ** BigInt(t.length - 4)];
}
// { design } or { set: an arrangement }; throws 'damaged', 'newer' or 'rules': they are not there yet, see load()
function take(t) {
  const c = reader(...number(t)), e = c.pick(AGES); if (e >= EPOCHS.length) late(); if (e && !rules()) throw new Error('rules');
  let o; const M = model(e); try { const one = c.flag(undefined, 236), x = e ? rules().all(c, M, undefined, !one) : one ? walk(c, M, undefined, undefined, talk()) : walkSet(c, M); o = one ? { design: x } : { set: x }; } catch (x) { return x.message === 'newer' ? late() : bad(); }
  return c.done() === t.slice(0, -3) ? o : bad();
}
// (every epoch begins with these two steps)
const holdsSet = t => { try { const c = reader(...number(t)); c.pick(AGES); return !c.flag(undefined, 236); } catch (_) { return false; } };
const complete = d => ({ ...d, defaults: d.defaults === undefined ? S.DEFAULTS.length - 1 : d.defaults, name: d.name || '', who: d.who || '', join: !!d.join, bed: S.BRANDS.some(b => b[1].includes(d.bed)) ? d.bed : null, params: d.params || {}, paint: { body: {}, text: {}, use: {}, piece: {}, ...d.paint } });
// Both read back what they wrote and compare (version 1 writes equal designs alike): a link that does not open as it should never leaves the page. Throw if there is none
const twin = S.alike, sound = (l, f) => { for (const { code } of l) try { if (f(take(code))) return code; } catch (_) { /* the next one */ } return noRoom(); };
function encode(d, only) { const o = complete(d); return sound(put(o, false, only), x => twin(x.design, o)); }
// a: { name, plugs, cols, cabs }: the cabinets get the numbers in which they first come up
function encodeSet(a, only) {
  const order = [...new Set(a.cols.flat())], o = { name: a.name || '', plugs: !!a.plugs, cols: a.cols.map(l => l.map(i => order.indexOf(i))), cabs: order.map(i => complete(a.cabs[i])) };
  return sound(put(o, true, only), ({ set }) => set.name === o.name && set.plugs === o.plugs && same(set.cols, o.cols) && set.cabs.every((x, i) => twin(x, o.cabs[i])));
}
// the arrangement in whatever was pasted (#s-...), also if a mail program has broken the link into lines. null: there is none
function findSet(t) {
  let err = null;
  for (const m of fromDigits(t).matchAll(/#?\bs-(?=[2-9A-Za-z])/g)) {
    let c = '', n = 0;
    for (const part of m.input.slice(m.index + m[0].length).split(/\s+/)) { const x = /^[0-9A-Za-z]*/.exec(part)[0]; c += x; if (intact(c)) try { const { set } = take(c); if (set) return set; } catch (e) { if (!err || e.message !== 'damaged') err = e; } if (x.length < part.length || ++n > 400) break; }
    if (!err) err = new Error('damaged');
  }
  if (err) throw err; return null;
}
// ---- a link for a QR code: #123... (a QR code packs three digits into 10 bits, but every letter takes 8). The same code as one decimal number; #i123... goes to the steps
const toDigits = code => String(joined([...code].map(c => BigInt(B62.indexOf(c))), 62n));
// any text with such a link in it, as the link with letters: #d-..., #s-..., #d-...-steps (a number that is no link stays, unless it is all there is)
const fromDigits = t => String(t).slice(0, 60000).replace(/#(i?)(\d{6,43000})(?![\dA-Za-z])/g, (all, i, l, at) => {
  let n = BigInt(l), s = ''; for (; n >= EIGHT; n /= EIGHT) { let x = Number(n % EIGHT); for (let j = 0; j < 8; j++) { s = B62[x % 62] + s; x = Math.floor(x / 62); } } for (; n > 0n; n /= 62n) s = B62[Number(n % 62n)] + s;
  if (at && !(s[0] === '1' ? check(s.slice(0, -2)) === s.slice(-2) : intact(s))) return all; return `#${s[0] !== '1' && holdsSet(s) ? 's' : 'd'}-${s}${i && '-steps'}`;
});
const parts = { value, layout, neat, guess, entries, printer, count, EACH, HEIGHTS, WIDTHS, COUNTS, LARGE, BOTTOMS, DRAWERS, NEEDS, ONE, SLIM, kindOf };
const api = { parts, writer, reader, load, open, TOLD, encode, encodeSet, take, findSet, toDigits, fromDigits, put, sealed, complete, model, EPOCHS, FLOORS, PLATES, guess };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LinkModel = api;
})(typeof self !== 'undefined' ? self : this);
