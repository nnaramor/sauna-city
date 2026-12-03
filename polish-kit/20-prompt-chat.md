# Prompt for a chat model (critique, writing, polish plan)

Attach: `00-game-bible.md`, `assets.csv`, the four `screenshots/00-contact-*.jpg` sheets, and if the model can read code, the repo (`src/data/opponents/*.ts` holds every move, taunt and line).

---

You're helping me take Sauna City from a working prototype to a polished release. The bible attached describes the game and its current state; the contact sheets are screenshots of every screen and every venue mid-bout. I want three things from you, separately.

**1. A ranked polish plan.** What would make the biggest difference to how finished this feels, per hour of work? Rank across art, animation, UI, audio, writing and game feel. For each: what exactly to change, why it matters to a player, and what it depends on. Be specific to these screenshots, not general game-dev advice. Tell me where you think my own diagnosis in the bible ("What looks unfinished") is wrong or misses something.

**2. Character sheets for an artist.** For each of the eight opponents, write a one-paragraph visual brief an illustrator could work from: silhouette and proportions (they currently all share one body; give each a distinct shape), signature pose at rest, the three or four expressions that matter most for their tells, what changes as they cook (cool → warming → cooking → breaking), props, palette notes, and one thing to avoid. Keep the cast affectionate: the joke is their obsession, never their body.

**3. A writing pass.** Every opponent has 3–5 taunts per heat state plus win/pass-out/walk-out lines. Read them (in the repo or ask me to paste one file at a time), and for each opponent: flag the weakest lines, propose replacements in the same voice (deadpan, specific, under 60 characters so they fit a phone speech bubble), and check that the lines escalate across heat states, since the change in what they talk about is itself a tell the player reads.

Constraints you need to respect: art must fit the cutout rig and the slot sizes in `assets.csv` (same aspect and pivot per slot); sweat and flush overlays must read at phone size; the game runs on iPhone Safari with a tight texture-memory budget; portrait only.
