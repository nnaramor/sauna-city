# Local LoRA / image generation guide

## The constraint that decides the workflow
An image model makes whole pictures. The game needs **separate parts** (torso, upper arm, forearm, head, 7 eyes, 4 brows, 8 mouths, overlays) with transparent backgrounds, each at a fixed aspect ratio with its pivot in a fixed spot (`assets.csv`: w, h, anchor). Each opponent has his own skeleton (proportions, joints, rest pose) but the same part names, so animation clips are shared; limbs are drawn upright along the bone and posed by the rig (`assets.csv` `pivot`, `rest_rad`). So the generated image is never the deliverable; it's the **reference you cut parts from**. Plan for a cut-and-clean step after every generation.

Three ways to get from generations to game art, cheapest first:

1. **Generate → vectorise → hand-clean.** Generate the full seated character, run it through a tracer (vtracer or potrace, or Illustrator Image Trace), then split into part layers in Inkscape/Illustrator on top of the matching `part-sheets/character-*.png` as a template. Export each part as SVG (or PNG at 2×) at the exact manifest framing. Keeps the crisp outline style, keeps file sizes small, and stays sharp at any scale. This is what I'd do.
2. **Generate → PNG cut-out.** Background removal (BiRefNet / rembg), then slice parts as PNG at 2×. Faster, but joints need hand-painted overlap (see below) and expressions drift between generations.
3. **Change the face rig.** Faces are currently three independent layers (eyes × brows × mouth). Generating a coherent whole face per expression is much easier than generating matching eyes, brows and mouths separately. The rig already supports a single swapped `face` slot. Switching opponents to ~6–8 whole-face frames is a code change in the manifest and the clips; the cost is that lip-flap talking would need its own talk frames per expression.

## Rules for any part you produce
- **Same aspect ratio and pivot as the slot.** The game stretches the image to the manifest's w×h. A torso drawn at a different aspect will squash.
- **Overlap at joints.** Shoulders and elbows rotate. Paint a round end that extends past the pivot (look at how the placeholder upper arm ends in a rounded cap) so no gap opens when the arm swings.
- **Expression frames line up.** All 7 `eyes` frames share one canvas size and must sit in the same spot; same for brows and mouths. Generate one face, then inpaint only the eye/mouth region for each state with a fixed seed.
- **Sweat and flush are overlays**, not baked into the body. They fade in as the opponent heats up and are how the player reads him. Big, high-contrast drops; flush as soft red ovals.
- **Player skin and hair parts are painted white/grey** and coloured at runtime by multiply. Coloured art there will be tinted twice.
- **Outline:** warm black `#2b1a14`, thick (about 6 px at 1× on a 600-unit-wide character), round joins. Fills flat with one shadow tone and one highlight.
- **Memory:** 2× resolution is enough. iPhone Safari's canvas budget is tight.

## What to train
**Style LoRA first** (one LoRA, all subjects). `lora-training-set/` holds 68 images rendered straight from the game, each with a `.txt` caption using the trigger `saunacity style`:
- 8 opponents × 7 expressions/heat states (neutral, talking, warming, cooking, breaking, calm, angry), full body, isolated, 2×
- the player × 4: always seen from behind (that's the only way he appears: in the bout, the locker card and the result card), head-and-shoulders and wide, normal and overheated
- 8 empty venue backdrops

Two caveats about this set. It teaches the **current** look, which is the point if you want consistency with what's there, but it also teaches the stiffness of cutout vectors. The opponents now have distinct silhouettes (see the captions), so it no longer teaches one shared body. Down-weight it (LoRA strength 0.6–0.8) and push silhouettes in the prompt. And the character PNGs have transparent backgrounds; most trainers flatten alpha to black. Flatten to a light neutral before training:
`for f in *.png; do magick "$f" -background '#efe8dc' -flatten "flat/$f"; done` (skip `venue_*`, already opaque).

Starting settings for SDXL-class models (adjust for Flux or whatever you run): rank 16–32, ~1500–2500 steps at batch 1 for ~70 images, learning rate 1e-4 (UNet), captions as provided, flip augmentation **off** (left/right matters for the rig).

**Character LoRAs later**, only if the style LoRA can't hold an opponent's identity across expressions. Train each from your own cleaned final art, not the placeholders.

## Prompts
Base: `saunacity style, flat vector cartoon, flat colors with one shadow tone, thick dark brown outlines, clean shapes, full body, seated on a wooden sauna bench, front view, symmetrical pose, arms at sides, plain light background`
Negative: `photorealistic, 3d render, painterly, gradient shading, texture, thin lines, sketch, blurry, text, watermark, nsfw, extra fingers, cropped`

Per opponent (append to base; these push the silhouette away from the shared body):
- **Brody:** `very broad shoulders, V-shaped bodybuilder torso, small head, red headband, white towel with blue stripes, cocky smirk`
- **Devin:** `slim narrow shoulders, slightly hunched, rectangular glasses, smart ring, black towel with cyan stripes, smug half-smile`
- **Sage:** `lanky, relaxed slouch, long wavy brown hair, full beard, pink headband, purple towel with yellow stripes, serene closed-eye smile`
- **Estelle:** `tiny elderly woman, half the height of the others, sitting in a white plastic chair, white curly hair, huge magenta round glasses, gold earrings, pink towel wrap, paper cup, mid-sentence`
- **Ivan:** `barrel chest, hairy chest, thick brown beard, pointed white felt banya hat, birch venik in one hand, red-striped towel, grinning`
- **Kumoyama:** `enormous round sumo wrestler, twice as wide as the others, topknot, hands on knees, purple-striped towel, impassive calm face`
- **Urho Usva:** `stocky Finnish man, blond handlebar mustache, white felt sauna hat, blue-striped towel, wooden bucket, goofy toothy grin`
- **Rob:** `older bald man with grey stubble and a white goatee, head poking out of a square quilted silver steam tent zipped to the neck, sitting inside, one arm out holding a gallon water jug, huge grin or tongue sticking out`

Venues (base: `saunacity style, empty sauna interior, front view of the back wall, upper bench across the middle, no people, portrait 9:17`):
- **gym:** `strip-mall gym sauna, cheap pine panels, digital thermometer, hand-lettered NO DEADLIFTS IN THE SAUNA sign, bluetooth speaker, shaker bottle`
- **biohack:** `white clinical infrared studio, glowing red infrared panels, neon OPTIMIZE sign, cryo pod, tablet on the wall`
- **barrel:** `inside a cedar barrel sauna, curved ceiling, round window onto a creek, prayer flags, hand drum`
- **schvitz:** `old Lower East Side bathhouse, cracked white subway tile, blue tile stripe, radiator, white plastic chair, hand-lettered NO SPITTING sign`
- **banya:** `Russian banya, dark log walls, row of felt hats on pegs, bundles of birch veniks, small window`
- **sento:** `Japanese public bathhouse, wall-sized Mt Fuji mural above blue tile, yellow plastic buckets, paper lantern`
- **smoke:** `Finnish smoke sauna, soot-blackened log walls, smoky haze, tiny window onto a frozen lake, lantern`
- **porch:** `screened back porch in summer, string lights, ceiling fan, wind chime, rocking chair, white siding`

Keep the middle third of venue backdrops calm: the opponent sits there, and his sweat has to read against it.

## Wishlist art (doesn't exist yet; see the `new` rows at the end of `assets.csv`)
Title key art (player's back in the foreground, the cast through the steam, logo space in the top third), app icon, a portrait per opponent for the locker card and map, a venue establishing shot per venue, 14 item icons, result illustrations (win / walked out / passed out with the towel on your face). These are single images, so generation works directly with no rig constraints.
