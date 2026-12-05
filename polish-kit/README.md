# Polish kit

Everything to take Sauna City to other tools. Regenerated in full from the current `main`: per-opponent skeletons, the player's back view, the first-run path, Brody's coaching cards and the *What cooked you* result card.

| File | Use it for |
|---|---|
| `00-game-bible.md` | Paste first into any tool: the game, cast, art style, rig constraints, and what looks unfinished |
| `10-prompt-design.md` | Design tool: HUD, locker room, shop, title, result card (lists which screenshots to attach) |
| `20-prompt-chat.md` | Chat model: ranked polish plan, per-character visual briefs, writing pass |
| `30-lora-guide.md` | Local image generation: workflow, part rules, training settings, prompts per opponent and venue |
| `assets.csv` | Every art slot in the game (file, size, anchor, parent, z, tint, purpose, priority) + wishlist of missing assets |
| `screenshots/` | iPhone 390×844 @2×: menus (`01`–`08`), first run and Brody's coaching (`09a`–`09f`), results, every venue at bout start / mid / hot, clean plates (no HUD), `00-contact-*` overview sheets |
| `part-sheets/` | Every rig part and expression frame per character, venue and fx, with sizes and anchors |
| `lora-training-set/` | 68 images rendered from the game with `saunacity style` captions |

Regenerate (each script starts its own Vite server; needs Playwright with Chromium):
- `node tools/shots/menus.mjs` — title, how to play, creator, map, shop, first run, coaching cards, result cards
- `node tools/shots/bouts.mjs` — bout a-start / b-mid / c-hot / clean plate per opponent
- `node tools/shots/lockers.mjs` — locker rooms (and Rob's text invite)
- `node tools/shots/contacts.mjs` — the `00-contact-menus/onboarding/mid/plates/lockers` overview sheets
- `node tools/shots/contact-sheet.mjs` — `00-contact-skeletons.png`: every opponent at rest, full heat and the extreme frame of each move, with an automatic joint-gap / floating-overlay check
- `node tools/shots/partsheets.mjs` — `part-sheets/`
- `node tools/shots/assets-csv.mjs` — `assets.csv` (purpose/priority columns are carried over)
- `node tools/shots/lora.mjs` — opponent images + captions in `lora-training-set/`

