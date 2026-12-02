# Sauna Survivor — Phase 1 plan

Status: **awaiting approval**. Nothing below is built yet.

## 0. Four things to settle before Phase 2

These change the build, so they're up front.

1. **Dodge vs. balance both want the tilt.** The spec uses tilt for balance *and* "lean the phone" for dodging. A sharp lean to dodge throws your head off-center, so every dodge would cost balance, and the game can't reliably tell a deliberate dodge-lean from a balance correction. **Recommendation:** tilt is balance only; dodge is a horizontal swipe on the scene (left/right picks the side). If you want lean-dodge later, it can be an option that detects a fast jerk (high-pass on gamma) and deliberately costs some balance — a trade-off rather than a bug.
2. **iOS Safari has no Vibration API.** `navigator.vibrate` doesn't exist on iPhone, in Safari or from the home screen. The only route I know of is a workaround on iOS 18+: toggling a hidden `<input type="checkbox" switch>` produces one light system tick, and only inside a user gesture. So on your phone, haptics = a light tick on your own taps and swipes (towel hit, perfect counter, ladle throw), not rumbles when *he* hits *you*. I'll verify the workaround on-device in Phase 2 via the deployed build; if it doesn't fire in standalone mode, haptics become Android-only and the setting says so.
3. **Deploy in Phase 2, not Phase 5.** Tilt needs HTTPS and a real phone; you can't judge "feels good to play" from screenshots. I'll set up hosting with the first playable bout so every phase ends with a URL you open on your iPhone.
4. **Hosting: GitHub Pages via GitHub Actions.** The repo is public, so Pages is free, and it keeps everything in one place. Two one-time clicks on your side (walkthrough in Phase 2): Settings → Pages → Source: *GitHub Actions*, and allow the deploy branch in the `github-pages` environment (or merge to `main` each phase). The app lives at `https://nnaramor.github.io/sauna-survivor/`, so Vite `base`, the manifest `scope`/`start_url` and the service worker scope all use `/sauna-survivor/`.

Side note: the repo is public, so the Rob passcode is readable by anyone browsing the source. I'll store only a hash of it, which hides it from a casual skim but not from anyone determined. Tell me if that matters more than that.

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Language/build | TypeScript (strict) + Vite | as specified |
| Bout renderer | **PixiJS v8** (WebGL) | Batched sprites for hundreds of steam particles, a filter pipeline for heat shimmer (displacement), blur and custom vignette/tunnel shaders, and cheap texture generation from SVG. Canvas2D can't do per-pixel shimmer at 60fps; Three.js is 3D overhead for a 2D scene. |
| Menus | Plain DOM + CSS (no framework) | Small screen count, keeps the bundle small |
| PWA | `vite-plugin-pwa` (Workbox `generateSW`, precache everything) | Correct offline caching and update handling without hand-writing a SW |
| Storage | IndexedDB via `idb` (≈1 KB wrapper) | as specified |
| Tests | Vitest (sim + save logic), Playwright with iPhone emulation for smoke tests and screenshots | Chromium is available in my container; real iOS behaviour is verified by you on-device |

Performance budget for 60fps: render resolution capped at `min(devicePixelRatio, 2)`, full-screen filters run at half resolution, particle count capped per venue (≤400), one texture atlas per character.

## 2. File structure

```
index.html
vite.config.ts                  base path, PWA plugin config
public/
  manifest.webmanifest
  icons/                        192, 512, maskable, apple-touch-icon 180
  splash/                       apple-touch-startup-image set (generated)
  assets/
    manifest.json               THE asset manifest (every slot → file, size, anchor, frames)
    characters/<id>/*.svg|png   layered parts per character
    player/*.svg                over-the-shoulder player parts
    venues/<id>/*.svg           background, bench, stove, props
    fx/*.svg                    steam puff, sweat bead, fungus, towel, etc.
src/
  main.ts                       boot: persist(), load save, router, SW registration
  config/
    tuning.ts                   ALL balance numbers (heat rates, windows, exit ranges, SE)
    names.ts                    display names incl. final boss (one place to rename)
  data/
    opponents/{brody,devin,ivan,kumoyama,pekka,rob}.ts   moves, tells, AI, taunts
    venues.ts  items.ts  taunts.ts
  sim/                          pure logic, no DOM/Pixi — unit-testable, headless
    BoutSim.ts                  fixed 60 Hz step, seeded RNG, emits events
    OpponentAI.ts  Hazards.ts  PlayerActions.ts  Balance.ts  Meters.ts  rng.ts
  render/
    BoutScene.ts                Pixi stage; reads sim state, consumes sim events
    rig/{Rig,Part,Clip,Animator}.ts
    AssetLoader.ts              loads public/assets/manifest.json
    fx/{Steam,Sweat,Fungus,HotWave}.ts
    filters/{Shimmer,Vignette,Tunnel,Blur}.ts
  input/
    Tilt.ts                     DeviceOrientation + iOS permission + calibration
    Gestures.ts                 swipe/tap/hold recognizer for the scene
    DragFallback.ts
  audio/
    AudioEngine.ts              context unlock on first tap, mute, master bus
    synth/{hiss,creak,drip,heartbeat,cues}.ts   procedural voices
  platform/
    haptics.ts  wakeLock.ts  install.ts
  save/
    schema.ts  db.ts  migrate.ts  exportImport.ts
  ui/
    router.ts                   screen state machine
    screens/{Title,VenueMap,LockerRoom,Shop,Entrance,Result,Records,Settings}.ts
    hud/{HeatBar,Clock,LoadoutTray,LoylyMeter,Bubble}.ts    DOM overlay on top of the canvas
    styles/*.css
tools/
  balance-bot.ts                headless bot that plays N bouts per opponent at set skill levels
  gen-splash.ts                 renders iOS splash/icon PNGs with Playwright
ASSETS.md                       (Phase 6)
```

## 3. Architecture

### Screen flow (DOM router)
`Title → VenueMap → LockerRoom (shop, loadout, intro card) → Entrance (Pixi, skippable) → Bout (Pixi + DOM HUD) → Result → LockerRoom`
Settings and Records open as overlays from Title and LockerRoom. Pass-out routes `Bout → white fade → LockerRoom` with the towel-on-face gag, then shows Result.

One Pixi `Application` is created once and kept; Entrance and Bout are scenes swapped on its stage. DOM screens sit above or replace the canvas container.

### Sim / render split
- `BoutSim` is deterministic: fixed 60 Hz step, seeded RNG, input arrives as timestamped commands (`towelSwipe`, `dodge(L|R)`, `useItem(id)`, `tilt(x,y)`…). It owns every meter, timer and AI decision.
- Each step emits **events** (`moveWindup`, `moveStrike`, `moveWhiff`, `hazardSpawn`, `hazardResolved{perfect}`, `playerHit`, `tellChanged`, `taunt`, `opponentExit`, `passOut`…). The scene, audio and haptics subscribe; none of them change game state.
- Payoff: the balance bot (`tools/balance-bot.ts`) runs thousands of bouts headless with a modelled player (reaction-time distribution, miss rate, loadout) to tune the "2–4 tries for a good player" curve. I can't playtest on a phone, so this is how I tune before you do, and your feel notes adjust from there.

### Character rig
- A character is a tree of **parts** (body, head, eyes, brows, mouth, arms L/R, forearms, sweat overlay, flush overlay, accessories). Each part has a texture slot, an anchor (pivot), a parent and a z-order.
- **Clips** are keyframed data: per-part tracks of `x, y, rot, scaleX, scaleY, alpha, tint`, plus **frame swaps** (mouth shapes, eye states) and easing. Standard clips per character: `idle` (breathing, rate driven by heat), `windup_<move>`, `attack_<move>`, `recover_<move>`, `hit`, `tell_<tell>`, `exit`, `win`, `intro`.
- Clips layer: a base loop (`idle`) plus additive overlays (breathing rate, sweat density, flush tint) driven by sim values, so tells are continuous rather than canned.
- Placeholder art: hand-written SVG per part, rasterized to textures at load (2× resolution). PNG replacements just change the file path in `manifest.json`.

### Screen effects (driven by state)
| Effect | Driver |
|---|---|
| Steam particles: density, speed, colour temperature | room heat (venue base + ladle/stove events) |
| Hot-air wave rolling toward camera | `ladle`/`bigLoyly`/`steamMaster` events |
| Heat shimmer (displacement filter) | room heat |
| Red vignette | player Heat > 50%, intensifies to 100% |
| Blur | missed sweat drip, for a few seconds |
| Tunnel-vision fade | player Heat > 85% |
| Jitter on HUD and input | foot-fungus itch |
| Reduced motion setting | disables shimmer, shake and tunnel animation; keeps static vignette |

## 4. Data model

### Opponent
```ts
interface OpponentDef {
  id: 'brody' | 'devin' | 'ivan' | 'kumoyama' | 'pekka' | 'rob';
  venueId: string;
  exitRangeGameMin: [min: number, max: number];   // drawn per bout
  pressureToExit: number;      // game seconds removed from exit per point of opponent heat you add
  concealment: number;         // 0..1, how late tells appear (Brody 0.0 … Rob 0.85)
  aggression: number;          // base move frequency
  moves: MoveDef[];
  tells: TellDef[];
  specials?: SpecialDef[];     // e.g. Kumoyama 'totonou', Pekka 'silence'
  taunts: Record<'cool' | 'warming' | 'cooking' | 'breaking', string[]>;  // 3–6 each
  resultLines: { win: string[]; loss: string[]; walkout: string[] };
  titleDefense: Partial<DifficultyMods>;   // rematch tuning
}

interface MoveDef {
  id: string;                    // 'curls', 'aux', 'infraredMax', 'ringRead', 'venikFlurry', …
  windupMs: number;              // telegraph length (pose + sound cue)
  windowMs: number;              // response window after strike begins
  perfectFrac: number;           // first N% of window counts as a perfect counter
  recoverMs: number;             // whiff window: ladle here is a "punish"
  counters: Array<{ kind: 'dodge' | 'block' | 'tap'; item?: ItemId; side?: 'L' | 'R' | 'either' }>;
  onHit: Effect[];               // { heat: +8 } | { balanceKick: 0.6 } | { hazardRateMul: 1.5, ms: 8000 } | { morale: … }
  onSelf?: Effect[];             // Rob's jug: lowers own heat
  weights: Record<HeatState, number>;   // how often it appears per opponent heat state
  minDifficulty?: number;        // variations unlocked at higher difficulty
  variants?: MoveVariant[];      // feint, shortened windup, chained follow-up
  cue: { pose: string; sound: string; bubble?: string };
}

interface TellDef {
  channel: 'sweat' | 'flush' | 'breath' | 'fidget' | 'doorGlance' | 'voiceCrack' | 'custom';
  customId?: string;             // 'stopsTalkingMacros', 'ringCheckFrequency', 'hum', …
  onset: number;                 // revealed-heat fraction where it starts
  full: number;                  // where it maxes out
}
```
Hidden opponent heat `h ∈ [0,1]` = elapsed time against his current (pressure-shortened) exit time. Revealed heat = `max(0, (h − concealment) / (1 − concealment))`; tells read only the revealed value, so concealed opponents look cool for longer, then crack faster. Kumoyama's totonou forces revealed heat to 0 for its duration. Practice mode draws the true `h`.

### Player moves and hazards
Player moves (Ladle, Hourglass, Frond, Yoga, Löyly) and hazards (sweat drip, foot fungus) use the same timing shape: windup/telegraph, window, perfect fraction, cooldown, effects. Hazard spawn rate is per venue and scaled by effects like Brody's aux.

Input mapping (portrait, thumb-reachable):
- **Towel**: swipe up anywhere on the upper half.
- **Dodge**: swipe left/right (see §0.1).
- **Loadout tray**: up to 4 buttons along the bottom edge; Flip Flops is a tap, Frond is tap (self) / flick up (at him), Yoga is press-and-hold following a breath ring, Löyly appears when charged.
- **Bare-hand fallbacks**: no towel = wipe with your hand (narrower window, no cooling); no flip flops = "lift feet" tap with a tight window that costs a little balance. Ladle, Hourglass, Frond and Yoga simply aren't available unowned.

### Items
```ts
interface ItemDef {
  id: 'towel' | 'flipflops' | 'ladle' | 'frond' | 'yoga' | 'hourglass';
  kind: 'response' | 'move';
  tiers: Array<{ name: string; cost: number; mods: Partial<ItemMods> }>;  // 2–3 tiers
}
// e.g. towel: Hand Towel (window 450ms) → Turkish (600ms) → Linen (600ms, −2 Heat per wipe)
```
Loadout slots: start 2, buy up to 4. A slot holds one item; responses (Towel, Flip Flops) also occupy slots, which is what forces the real choice.

### Tuning starting points (all in `config/tuning.ts`)
Game clock = real time × venue `timeScale`. Heat rates are % per real second at rest, before attacks and cooling.

| # | Opponent | Base Heat %/s | timeScale | Exit range (game min) | ≈ real time |
|---|---|---|---|---|---|
| 1 | Brody | 0.40 | 6× | 9–12 | 90–120 s |
| 2 | Devin | 0.50 | 6× | 12–15 | 120–150 s |
| 3 | Ivan | 0.60 | 7× | 15–19 | 130–165 s |
| 4 | Kumoyama | 0.65 | 7× | 18–22 | 155–190 s |
| 5 | Pekka | 0.75 | 8× | 25–30 | 190–225 s |
| — | Rob | 0.30 | 12× | 42–48 | 210–240 s |

SE = game minutes survived × venue multiplier (1.0 → 2.5; Rob 3.0) + early-exit bonus (he leaves ≥15% before his drawn exit) + 5 per perfect counter + no-hit-stretch bonus per 60 real s. Walk-out pays 50% of time SE, pass-out 35%, no bonuses. Shop prices get set by the balance bot so a winning player affords roughly one meaningful upgrade per opponent without grinding.

## 5. Save format

IndexedDB database `sauna-survivor`, store `save`, single key `slot0`:
```ts
interface SaveV1 {
  version: 1;
  createdAt: number; updatedAt: number;
  se: number;
  inventory: Partial<Record<ItemId, number>>;   // owned tier index
  slots: 2 | 3 | 4;
  loadout: ItemId[];
  progress: Record<OpponentId, { unlocked: boolean; beaten: boolean; defended: boolean; attempts: number }>;
  records: Record<OpponentId, { bestTimeGameS: number; wins: number; passOuts: number; walkOuts: number }>;
  totals: { seEarned: number; bouts: number };
  secrets: { robUnlocked: boolean };
  settings: { control: 'tilt' | 'drag'; tiltSensitivity: number; haptics: boolean; sound: boolean;
              reducedMotion: boolean; practice: boolean; tiltPermission: 'unknown' | 'granted' | 'denied' };
}
```
Versioned with a migration chain (`migrate.ts`) so later phases can add fields without wiping saves. Saved after every bout and shop purchase. **Export** produces a `.json` file through the iOS share sheet (`navigator.share` with a File, falling back to a download link); **Import** reads a file picker, validates the schema, shows a summary, and asks before overwriting. `navigator.storage.persist()` runs at boot, and Settings shows whether it was granted.

## 6. iOS/PWA specifics
- `apple-mobile-web-app-capable`, `black-translucent` status bar, `viewport-fit=cover` with safe-area padding for the notch and home indicator.
- `apple-touch-icon` 180 px plus a full `apple-touch-startup-image` set generated per device size (iOS ignores manifest splash).
- Portrait: manifest `orientation: portrait`; iOS doesn't honour it for home-screen apps, so landscape shows a "rotate your phone" card.
- Audio unlocks on first tap; Screen Wake Lock during bouts (supported in home-screen apps on recent iOS); `DeviceOrientationEvent.requestPermission()` on the first bout's "Take your seat" tap, with calibration of your neutral hold at that moment.
- Home-screen apps on iOS have storage separate from Safari, so a save made in a Safari tab won't appear in the installed app. Export/import is the bridge; the Title screen mentions it once.

## 7. Phase deliverables

| Phase | Ends with |
|---|---|
| 2 | Playable Brody bout at the live URL; tilt + drag fallback; sweat + fungus; ladle + towel; steam and screen effects; win/loss; Pages deploy pipeline; haptics verdict |
| 3 | Locker room, shop, SE, slots, saves, export/import, entrance and result screens |
| 4 | Devin, Ivan, Kumoyama, Pekka with venues, moves, tells; balance-bot report |
| 5 | Rob + passcode, sound pass, haptics, records, polish, iOS install checklist |
| 6 | `ASSETS.md`, manifest verified by swapping one character to a test PNG set |

Each phase: unit tests for the sim, Playwright screenshots at iPhone size, deploy, and a short list of what to try on your phone.
