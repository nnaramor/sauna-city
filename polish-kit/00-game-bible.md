# Sauna City: game bible (paste this into any tool first)

## What it is
A portrait-only iPhone PWA (also runs on desktop). A cartoon endurance duel: you and one opponent sit across from each other in a sauna, and whoever leaves first loses. You can't see how long he'll last; you read his tells (sweat, flush, breathing, what he talks about) and answer his attacks while managing your own Heat. At 100% Heat you pass out and wake up in the locker room with a towel on your face.

Tone: affectionate comedy about sauna people. Every opponent is a recognisable type who takes sauna very seriously in their own way. Nobody is mean-spirited; the jokes are about obsession, not about bodies.

Tagline on the title screen: *First one out loses.* The main button names your next opponent ("CHALLENGE BRODY").

## Structure
Title → locker room (opponent card, bag loadout, shop) → bout → result card → locker room. The spinning globe map (pick any unlocked venue) opens from the locker room or the title. The player creator is optional ("Your look" on the title, "Look" in the locker room); a default player is used until you change it.

**First run** (`screenshots/09*`): the title button reads CHALLENGE BRODY. Brody delivers two lines on a card ("Sauna rules, bro. First one out loses." / "Your limit's 100 Heat. Hit it and you're napping."), then you land in his locker room, where the two starting bag slots say what they do. The map stays hidden until after the first Brody bout, then appears with a "More saunas. Bigger sweaters." banner (`07-map-first-visit`).

**Brody is the tutorial.** Until you beat him once, his Heat meter is visible (HIS HEAT, purple) and the bout coaches you: it pauses on your Heat meter, then his ("When his hits 100%, he walks out and you win"), and the first sweat drop, towel snap, foot fungus and open-for-ladle moment each slow the action to a crawl under a yellow-bordered card with a ghost gesture, until you do the move (`09d`–`09f`). When his macros talk stops, his meter flashes: that's the tell lesson. After the first win, the meter is gone and you read tells.

- **US Circuit:** 1 Brody (Miami gym), 2 Devin (Austin biohack lab), 3 Sage (NorCal hot springs), 4 Estelle (NYC Lower East Side schvitz)
- **World Circuit:** 5 Ivan (Moscow banya), 6 Kumoyama (Tokyo sento), 7 Urho Usva, the champion (Finnish smoke sauna, three rounds with an ice-hole plunge between)
- **Secret:** Rob, unlocked after the champion with the passcode SAUNA CITY BABY. His invitation arrives as a text message with a photo. He's on a screened back porch in North Carolina, sitting zipped into a $49 quilted silver steam tent, a square box about as tall as it is wide, with only his bald head out. He's older, with grey stubble and a white goatee. His signature is sticking his tongue out.

Beaten venues can be replayed as Rematch or Title Defense (harder, +25% Sweat Equity). Currency is **Sweat Equity (SE)**, earned by time survived.

## The bout screen (the heart of the game)
Over-the-shoulder view, portrait 390×844 pt. Top to bottom:
1. HUD strip: HEAT bar (%), LÖYLY charge bar, red LED game clock ("MIN IN"; Pekka shows ROUND 1/3), OUT door button (walk out).
2. The room backdrop and props, opponent seated on the upper bench, centre.
3. Coaching: a one-line hint pill above the buttons, or, in Brody's tutorial, a larger card mid-screen with a ghost gesture (a pale dot that sweeps up or side to side) and the relevant meter or button pulsing gold. Speech bubbles above the opponent.
4. The player's back and head in the foreground, bottom centre, stove and rocks bottom right.
5. Round action buttons: LIE DOWN, FLIP FLOPS (left); FROND, LADLE, LÖYLY (right); a drag pad in the centre for balance when tilt is off.

**Player verbs:** tilt the phone (or drag the pad) to keep your head centred; swipe UP to wipe sweat before it drips in your eye; swipe LEFT/RIGHT to dodge thrown things; tap FLIP FLOPS when foot fungus creeps up; tap LADLE to throw water on the stones (heats you both, so do it when he's "open" after a move); perfect counters charge LÖYLY, a steam blast that only hits him. Items add frond fanning, a yoga breath-sync hold, an hourglass mind game, lying down.

**Screen effects (state-driven):** steam particle density and colour by room heat; a hot-air wave rolling at the camera; heat shimmer; red vignette from 50% Heat; blur after a missed drip; tunnel vision past 85%; HUD jitter during fungus itch. A reduced-motion setting turns off shimmer, shake and tunnel.

**Room hazards:** sweat drip, foot fungus, mosquitoes and the neighbour's BBQ smoke (porch only), someone's fart cloud, lights going out, the door opening.

## The cast
Each opponent: venue, personality, signature moves, the tell you read. Moves and lines are in `src/data/opponents/*.ts`.

| # | Who | Where | Read | Moves | Tell |
|---|---|---|---|---|---|
| 1 | **Brody** | Iron Temple Fitness, strip-mall gym sauna, Miami | Gym bro, red headband, striped towel. The tutorial. | Curls (bench shake), rat-tail towel snap, takes the aux (music speeds up hazards) | Talks macros nonstop when comfortable; when the macros talk stops, he's cooking |
| 2 | **Devin** | OptiMind Recovery Lab, infrared suite, Austin | Tech bro, glasses, smart ring | Infrared blast from an app, reads your "recovery score" aloud (sit still), electrolyte spritz | Checks his sleep ring more and more often |
| 3 | **Sage** | Moonwater Hot Springs, a barrel sauna by the creek | Barefoot, long hair, beard, prayer flags, incense | Incense haze (your inputs lag), a long monologue about vibes, the drum circle outside | Stops smiling serenely and starts fanning himself with his dreamcatcher |
| 4 | **Estelle** | Rivington Street Baths, Lower East Side | Tiny, ancient, unkillable; pink towel, big glasses, in the plastic chair she's sat in since 1974 | Chatter (speech bubbles pile over your view; tap them away), a joke whose punchline you must not groan at, bangs the oven door open | Pauses mid-sentence, which never happens |
| 5 | **Ivan** | Birch & Stone Banya, back room, Moscow | Banya master, felt hat, birch venik, beard | Venik flurry (short and long), wafts steam down at you | Chatty when comfortable, hums when it hurts, then goes quiet |
| 6 | **Kumoyama** | Kumo-no-Yu bathhouse, Tokyo | Sumo wrestler, topknot | Stomp (bench shake), tsuppari palm flurry, an enormous exhale across the room, **totonou** (blissful calm: no tells at all) | Very subtle sweat |
| 7 | **Urho Usva** (the champion; internal id `pekka`) | Lakeside Smoke Sauna, by the ice hole | Goofy, relentless Finn, felt hat, mustache | Big löyly from a whole bucket, stokes the stove, a long Finnish silence (don't fidget), vihta flurry, stomp. Three rounds with a cold plunge between; how long he stays in the ice tells you how long he'll last next round | Tells come late |
| S | **Rob** | The Back Porch, North Carolina | Older, bald, grey stubble, enormous grin, square quilted silver steam tent, gallon jug | Turns the fan off, "SAUNA CITY, BABY!" hype (tongue out), drinks from the jug (cools himself), steamer hose comes loose, a long porch story | Tells barely move. He never wants to leave. |

Sample voice (keep this register: deadpan, specific, short):
- Brody: "Two hundred grams of protein before noon." / breaking: "Is the door… always that far?"
- Estelle: "That's my chair. Everything else, you can have."
- Urho Usva: "Welcome to my sauna. You will leave when the lake freezes."
- Rob: "My wife says I've been in here since Tuesday." / "I'm not sweating. I'm marinating."

## The player
Customisable: body (waist towel / towel wrap), seven hairstyles, ten hair colours, nine skin tones. Seen from behind in the bout; full body in the creator, bag card and result screen.

## Result card
After every bout, over the locker room: your player (back view; flushed and sweating after a pass-out), outcome badge, game and real time, Sweat Equity breakdown. After a loss, **What cooked you**: a stacked bar of where your Heat came from (the room, leaning off-centre, your own ladle steam, his attacks, sweat, fungus, …) and fixes for the two biggest avoidable causes, with the item that helps and its price (`10-brody-result-passout`). Passing out on Brody without flip flops gets you his spares. News strips below (new best, unlocks, gifts), then his parting line.

## Items (the shop)
Gear with 2–3 tiers: Towel (Hand → Turkish → Linen), Flip Flops (Foam → Rubber Slides → Cedar Clogs), Ladle (Tin → Cedar → Copper), Frond (Palm → Big → Royal Fan), Yoga (Pose → Cork Mat), Hourglass (Sand Timer → Brass → Antique). Talismans that only multiply SE: Lucky Rock, Sauna Crystal, Damp Paperback, Live Lizard (scurries off when it gets dangerously hot). Counter items, one per opponent: Sunglasses (Devin), Nose Clip (Sage), Earplugs (Estelle), Bench Cushion (Kumoyama). Bag starts with 2 slots, buy up to 4.

## Current art style (what exists)
- All visuals are **hand-written vector placeholders** generated by `tools/placeholder-art/*.mjs` into SVG: flat fills, one soft shadow tone, one highlight, and a thick warm-black outline (`#2b1a14`, 6 units; 3.5 for detail lines), round joins. Cheerful, clean, slightly stiff, "corporate Memphis meets Saturday-morning cartoon."
- UI palette (CSS vars): ink `#2b1a14`, cream `#fff4e2`, wood `#c98b52` / `#7a4c2c`, ember `#ff7a1f`, hot `#ff2d1f`, gold `#ffc531`, cool `#5fb0ff`. Rounded system font (SF Pro Rounded), chunky outlined buttons with a hard drop shadow, cream cards with a dark border.
- Title screen and loading are CSS only: a brown gradient with a two-colour logotype. No key art.
- Audio is 100% procedural Web Audio synthesis (hiss, creak, drip, heartbeat, grunts, a synthesized aux track). There are no sound or music files.

## How art is built (hard constraints for any replacement art)
- Every character is a **cutout rig**: a tree of parts (legs, torso, upper/fore arms, head, eyes, brows, mouth, overlays, props), each with a pivot, parent and z-order, animated by keyframed clips. Faces are swapped frames: 7 eye states, 4 brows, 8 mouths. Sweat and flush are separate overlays whose opacity rises with heat; **they are the tells**, so they must read clearly at phone size.
- Each opponent has **his own skeleton** (`tools/placeholder-art/skeletons/<id>.json`): joint positions, part proportions, rest rotations (posture: Kumoyama's hands on his knees, Sage's slouch) and a travel scale for animation. All of them keep the **same part names**, so a move's clip, written once, plays on everyone; where a move doesn't read on a body it is re-aimed or patched for him (`src/render/clips/moves.ts`). Character space 600×820, seat at (300, 600). Pivots, rests and sockets in the manifest are generated from the skeletons. Limbs are drawn hanging straight along the bone; the rest pose is applied by the rig, so part art is upright (see `assets.csv` `pivot` and `rest_rad`).
- `public/assets/manifest.json` maps every slot to a file, a design size (w×h) and an anchor (0–1 pivot inside the image). Replacing art = drop a PNG at the same framing and change the `src`. The sprite is drawn at the manifest's w×h whatever the PNG's pixel size, so deliver at 2× or 3× with the **same aspect ratio and the same pivot point**.
- Player skin and hair parts are **tinted at runtime** (multiply). Paint them in white/light-grey with grey shading and dark outlines; colour comes from the creator.
- Room backdrops are 920×1720 design units and are cropped to the phone's width, so keep important content in the middle.
- iOS Safari has a hard canvas-memory budget; SVGs are rasterised at 1.5×. Keep a full bout (one opponent + player + one venue + fx) to roughly 40 MB of decoded textures. Prefer PNG/WebP at 2×, not 4×.

The full slot list is `assets.csv` (418 rows: every frame with file, size, anchor, parent, z, tint, purpose, priority, plus a wishlist of assets that don't exist yet). Visual references for every slot are in `part-sheets/`.

## What looks unfinished (from the screenshots in `screenshots/`)
Established (visible in the captures):
1. ~~**Every opponent has the same body and pose.**~~ Addressed: each opponent now has his own skeleton and silhouette (Kumoyama twice as wide with his hands on his knees, Estelle half-height in her plastic chair, and so on). See `screenshots/00-contact-skeletons.png`. The bodies are still placeholder vectors; the faces are still the shared eyes × brows × mouth rig.
2. **Every room has the same layout:** door left, thermometer top left, bench rails across, stove bottom right. Venues differ mostly by wall colour and one or two props. Kumoyama's sento mural reads as a small window rather than the wall-sized Mt Fuji painting a sento is known for, and there's no tile; the smoke sauna isn't sooty or dark enough.
3. **The player's head is a large flat blob** covering the lower-centre of the screen; the curly hairstyle reads as a brown mass.
4. **HUD collisions:** the "LIE DOWN" label still touches the edge of its circle; Estelle's chatter bubbles cover her face and the opponent bubble; the sweat drop hazard sits on top of the HEAT bar. (The hint pill no longer overlaps the HOLD STILL meter: see 11-devin-bout-b-mid.)
5. ~~**Locker room bag grid overflows** at 4 slots.~~ Fixed: the bag is a 2×2 grid beside the player card. On a 320-pt phone (iPhone SE) the locker header's settings button is still cut off.
6. **Title screen has no art.** Logotype on a gradient.
7. Item icons are small line drawings; the shop is a plain list.

My read (less certain): the vector style is consistent and legible, which is worth keeping; the step up is character acting (silhouette, pose, squash-and-stretch on attacks) and venue identity, more than rendering detail. Heavy painterly rendering would fight the tells, which need to read at a glance.

## Tech
TypeScript + Vite, PixiJS v8 (WebGL) for the bout, plain DOM + CSS for menus, IndexedDB saves, vite-plugin-pwa, Vitest. Deployed to GitHub Pages: https://nnaramor.github.io/sauna-city/
