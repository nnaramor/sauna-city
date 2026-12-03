# Polish kit

Everything to take Sauna City to other tools. Built from build 5c73b3e.

| File | Use it for |
|---|---|
| `00-game-bible.md` | Paste first into any tool: the game, cast, art style, rig constraints, and what looks unfinished |
| `10-prompt-design.md` | Design tool: HUD, locker room, shop, title, result card (lists which screenshots to attach) |
| `20-prompt-chat.md` | Chat model: ranked polish plan, per-character visual briefs, writing pass |
| `30-lora-guide.md` | Local image generation: workflow, part rules, training settings, prompts per opponent and venue |
| `assets.csv` | Every art slot in the game (file, size, anchor, parent, z, tint, purpose, priority) + wishlist of missing assets |
| `screenshots/` | iPhone 390×844 @2×: every screen, every venue at bout start / mid / hot, clean plates (no HUD), `00-contact-*` overview sheets |
| `part-sheets/` | Every rig part and expression frame per character, venue and fx, with sizes and anchors |
| `lora-training-set/` | 68 images rendered from the game with `saunacity style` captions |

Regenerate the screenshots: `npx vite --port 5173`, then the Playwright scripts used for this kit (not committed; ask Claude to rerun).
