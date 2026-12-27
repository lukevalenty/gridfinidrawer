# Many things at once: the floor with markers

Only for the long way, or when somebody wants a list. For a first answer one picture of the place as it is will do.

For a whole drawer, box or workshop: 30 to 500 things and more on the floor, a few numbered markers between them, and pictures taken while walking round. The tool finds out where each photo was taken, makes one map of the floor in mm, and counts each thing once, however many photos show it.

## For the person

Give them [../assets/photo-guide.html](../assets/photo-guide.html) (one page, prints well) and the markers: [markers-a4.pdf](../assets/markers-a4.pdf) or [markers-letter.pdf](../assets/markers-letter.pdf), printed at 100 %. People with a 3D printer can print them: `storage.mjs markers FOLDER P1S`. In short:

> 0. Take one drawer or box at a time. Put it back before the next one.
> 1. Lay everything on the floor, one layer, a finger of space between the things. A plain floor is best; wood, tiles and carpet work too.
> 2. **Markers: one in each corner of the field, then never more than one big step (1 m, 3 ft) from one to the next.** Flat, not covered. Do not move them, or the things, until you are done.
> 3. Hold the phone at chest height, looking down. **One step, one picture**, with two or more markers in each. Do not zoom.
> 4. Then once round the outside with the phone slanted. That gives the heights.
> 5. Small things (screws, bits): again from knee height, with a marker in view.
> 6. Next load of things: a new folder of pictures. The same markers can be used again.

2 x 1 m: 6 markers, about 8 pictures. 3 x 2 m: 12 and 18. 4 x 3 m: 20 and 30.

Put each load into a folder of its own: `my-storage/photos/kitchen/`, `my-storage/photos/garage/`. One load only: straight into `photos/`.

If they printed on paper, ask for one number: how wide is the black square, in mm? If it is not 84, write it down: `"about": { "marker": 81.5 }` in `items.json`. It can be corrected later too: nothing has to be looked at again. The 3D printed ones (25 to 36) are always right.

**A video** instead of steps 3 and 4 is fine: see [Video](#video).

## For you

1. `storage.mjs look FOLDER` finds the markers, makes the map, numbers the things and cuts the map into parts (A1, A2 ...). It takes 5 to 15 seconds per photo: with more than ten photos let it run in the background. It also says what to photograph again, by marker number. Tell the person right away, while the things still lie there. It says too how much work the looking will be: tell the person that before you start with a big floor.
2. `storage.mjs part FOLDER A1` prints the path of the picture of this part and a list: number, length x width x height. **Look at the picture**, then write `FOLDER/floor/A1.txt`:

```
12 14 15 31 | M8 nut
20-26 | Wood screw 4 x 40
18 + 19 | Hammer
40 | Mixed small screws | ~60
41 | Tin with paper clips
box 1080 260 1190 380 | Roll of packing tape
33 | unknown: black clip with a brass pin
rest nothing
```

- Several numbers in one line: that many equal things. The list puts numbers together that look alike to the program. It cannot tell a screw from a nail: check each on the picture.
- `18 + 19`: one thing that got two numbers.
- `40 | ... | ~60`: a heap, one entry with a guessed number. A box or tin with things in it is one thing. Ask later what is in it if it matters.
- `box`: a thing without a number, or one where only parts got numbers. Left, top, right, bottom from the ruler, in mm. High things lean outward on the map: box only the foot, where they touch the floor.
- `rest nothing` as the last line: what you did not write is a shadow, a joint, a stain. Write it only after you looked at every number, and at everything on the picture *without* a frame.
- Things outside the blue line belong to the next part. Do not write them down here.
- Cannot tell what it is, or which size? `storage.mjs close FOLDER 33 40 41` shows up to twelve things close up, from the best photo; `close FOLDER 33 --all` shows one from every side, to read a label. Use it for these only, not for all.
- The same thing has the same name everywhere. `part` prints the names in use.

3. Work through all parts. `storage.mjs part FOLDER` says what is still to do, so you can stop and go on at any time. **Helpers**: with more than about eight parts, give each helper agent its own parts; each part is its own file, so they do not disturb each other. Do the first two parts yourself, so that the names are there, and give the helpers the list of names. Tell them to read this page.
4. `storage.mjs check FOLDER` counts, compares and lists. Then go on with step 3 of [SKILL.md](../SKILL.md). Look once at `work/A-all.png`, the whole floor: is something big without a part round it?

Ask the person at most eight things for the whole floor. Not what each screw is, but: "These 40 screws (picture): from one packet? Which size does it say?" Point to things by the numbers in the page.

Numbers and names stay when more photos of the same load come into the same folder. A floor that was laid out again is a new folder.

## How exact, how small

In computer-made floors (180 to 500 things, wood, tiles, carpet, lens distortion, hard shadows, 14 to 25 photos at chest height), 96 to 99 of 100 things got a number by themselves; the rest must be seen by you and written as a `box`. Half of the sizes per kind of thing are within 1 to 2 mm, nine out of ten within 3 to 11 mm. The real size lies inside the +- in about three of four cases, so it is a hint and no promise. Worst are things with thin parts (scissors, open pliers), see-through or shiny things, and things in the color of the floor. **Real photos have not been tried yet; expect worse.** So: standard and published sizes first, the photo for the rest, and a ruler for the few that decide a bin.

| Photo from | Things you can name | A label you can read |
|---|---|---|
| chest height, 1.2 to 1.5 m | from about 10 mm | letters of 5 mm |
| knee height, 0.5 m | from about 4 mm | letters of 2 mm |

`look` prints the value for each floor. It tells also which places need another picture ("near marker 5 and 6"). M3 or M4? No photo from above tells that. Ask, or measure one.

## Video

One simple way for the person: **film the walk, then photograph the small things.**

> Same rows as with photos, then once round the outside with the phone slanted. Very slowly: one step in two seconds. 4K if the phone has it, normal lens, no zoom, extra stabilizing ("action mode") off, good light. One to three minutes. Then a few photos from knee height where the small things lie, each with a marker in it.

Put the video and the photos of one load into the same folder and run `look`. It reads the sharpest picture of every short stretch (150 at most), and uses only those that show new floor or a new side, usually 15 to 60. You only see these. It says how many were blurred, and which places are missing, by marker number: there the person takes a photo, nothing has to be filmed again.

- Reading needs ffmpeg, or a Mac with Apple's command line tools. Without them `look` says so: the person opens [../assets/video-frames.html](../assets/video-frames.html) in a browser, chooses the video, and gets a ZIP file with the pictures for the folder. It works without internet, the video stays on the computer.
- Keep the names `video-...`: the tool then knows that the lens differs from the photos, and that the phone shifts the picture a little to calm it.
- Fewer pixels than photos. In a computer-made test (180 things, 1080p, 39 seconds, slow walk) the video alone gave a number to 172 of 181 things, half of the sizes within 2 to 3 mm, and things from about 14 mm could be named; with 6 near photos added it was 177 and 6 mm. Filmed at almost three times that speed, on wood and without stabilizing, 32 things got no number and many sizes were wrong. **No real video has been tried yet.** Strong stabilizing can bend the picture in ways that the tool does not know: if `look` says that the markers do not fit well, take photos.
