# Taking the pictures

Only for the long way, or when somebody wants a list. For a first answer one picture of the place as it is will do.

More than about 30 things? Use the floor and markers: [floor.md](floor.md). For a table, give the person this, in their language:

> 1. Clear a table with **one plain color** that differs from most of your things. A bed sheet or a big sheet of paper works.
> 2. Lay the things out in **one layer, with a finger of space** between them. Nothing on top of something else. Small equal things (screws): a flat heap with a note of how many, or photograph the packet.
> 3. Put **one thing of known size** beside them: a bank card (turn the number down), a coin, a sheet of letter or A4 paper, a Gridfinity baseplate, or the printed [scale sheet](../assets/scale-sheet.html). Do not move it while you photograph this table.
> 4. Hold the phone **flat, straight above**, about 50 cm (20 in) up. Good light, no flash, not your own shadow.
> 5. Big table: take **several photos that overlap by half**, each with the known thing in it, moving the phone sideways. What is on two photos gets its height measured too. Next load of things: new photos.
> 6. **Turn labels up.** Photograph packets and printing on tools close up, too.
> 7. For thick things, one more photo **from the side**, at table height, with something of known size right beside them.
>
> Nothing is uploaded by the tool. It works on your computer. (The assistant itself sees the pictures you show it.)

Things that stay in a packet or a box of their own are one thing: the box. Open a set for one more photo, so that it shows what is there and what is missing, and take the side with the model number or the barcode too.

## What can give the scale

| Write | For | Good for |
|---|---|---|
| `scale card` | bank card, ID card, many loyalty cards (85.6 x 54 mm) | size and tilt |
| `scale a4`, `a5`, `letter` | a flat sheet of paper | size and tilt, best for big tables |
| `scale grid 3x2` | Gridfinity baseplate, squares across x deep, 42 mm each | size and tilt |
| `scale bin 2x1x3` | Gridfinity bin: squares x squares x height | size and tilt |
| `scale sheet` | the printed scale sheet: a box through the middles of its four dots | size and tilt |
| `scale rect 150x100 mm` or `6x4 in` | anything with four right corners that was measured | size and tilt |
| `scale coin 1 euro`, `scale round 60 mm` | a coin, a lid | size only, the photo must be from straight above |
| `scale line 100 mm` | two points, for example marks of a ruler (the four numbers are x y x y) | size only |

Coins: `25 cents us`, `10 cents us`, `1 euro`, `2 euro`, `50 cent`, `1 pound uk`, `2 pence uk`, `1 franc ch`, `1 dollar ca`, `1 dollar au`, `100 yen` and more; a wrong name prints the whole list.

A box round the known thing is enough if its edges are clear against the table. Else give its four corners, in turn round it: `p1 | scale card | x y x y x y x y`.

The scale sheet: open `assets/scale-sheet.html`, print it at 100 %, and measure its line. If the 100 mm line is 98.5 mm long, write `scale sheet 98.5%`.

## Photos of one table

If the known thing lies still and is in every photo, the tool finds out by itself that the photos show one table, and counts each thing once. Only if it is in just one of two overlapping photos: name four points that both show (corners or middles of things, far apart):

`p1 p3 | together | 900 210 = 120 1800; 1500 260 = 700 1840; 940 900 = 150 2490; 1490 930 = 690 2520`

The left numbers are in the first photo, the right ones in the second.

## How exact is it?

In rendered test pictures: with the height known, half of all lengths are within 1 mm and nine out of ten within 3 mm; without it, within 2 and 6 mm, mostly too big. About one thing in six was further off than its ± said. Heights worked out from two photos are rough: up to 10 mm off for thick things. Real photos have not been tried yet; expect worse. Shadows, tall things and a tilted phone add to it, so the tool gives a ± with each size and plans with the bigger one. For a pocket in the exact shape of a thing, measure it by hand.
