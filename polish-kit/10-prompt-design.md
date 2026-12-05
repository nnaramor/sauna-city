# Prompt for a design tool (UI, HUD, key art direction)

Attach: `00-game-bible.md`, `screenshots/00-contact-menus.jpg`, `screenshots/00-contact-mid.jpg`, `screenshots/00-contact-lockers.jpg`, `screenshots/10-brody-bout-b-mid.jpg`, `screenshots/13-estelle-bout-b-mid.jpg`, `screenshots/08-shop.jpg`, `screenshots/00-contact-onboarding.jpg`.

---

You're redesigning the interface of Sauna City, a portrait iPhone game (390×844 pt, safe areas top and bottom). The game bible attached explains the game; the screenshots are the current build. Keep the existing palette and the chunky outlined, hard-shadow button language as the starting point: it's on-tone. I want the interface to feel like a finished, characterful commercial game, not a prototype.

Design, in this order:

1. **Bout HUD.** The screen where the game is played. It must leave the opponent's face and torso fully visible at all times (his sweat and flush are the information you play by). Elements: HEAT bar with %, LÖYLY charge bar, LED-style game clock with a sub-label (MIN IN or ROUND n/3), OUT door button, up to four round action buttons (thumb-reachable, bottom corners), a LÖYLY special button that appears when charged, a drag pad for balance, a coaching hint pill, the tutorial coaching card (with a ghost-gesture dot and a gold pulse on the meter or button it points at), opponent speech bubbles, and centre call-outs (STEADY, STAGGERED!, HOLD STILL). Fix what's broken in the screenshots: labels clip outside the round buttons; the coaching banner collides with centre call-outs; Estelle's chatter bubbles cover her face; the sweat-drop hazard sits on the HEAT bar. Show the HUD at three Heat levels (10%, 60%, 92%) so I can see how it escalates with the red vignette and tunnel vision.
2. **Locker room.** Opponent card (portrait, name, venue, quote, record, Rematch/Title Defense toggle), the bag (player full-body card + 2–4 item slots: currently overflows at 4 on a 390-pt screen), Shop and ENTER SAUNA. It should feel like an actual locker room: tile, benches, a locker door.
3. **Shop.** 14 items in three kinds (gear with tiers, talismans, counter items). Tier progress should be visible at a glance.
4. **Title screen.** Currently a logotype on a gradient. Leave room for key art (I'll generate it separately) and keep the challenge button (CHALLENGE BRODY, naming your next opponent) as the one obvious action, under the tagline *First one out loses.*
5. **Result card.** Three outcomes: he walked out (win), you walked out, you passed out. Time, SE breakdown, and after a loss the *What cooked you* panel (a stacked bar of Heat by cause, a legend, and up to two fixes with the item that helps), news strips (unlocks, gifts), his parting line. It's tall: make it scan in two seconds.
5b. **First run.** Brody's two-line challenge card and the tutorial coaching cards (`09a`–`09f`). They should feel like the opponent talking and a coach pointing, not system dialogs.
6. **Map venue card** over the globe, and the Rob text-message invite (it should look like an iOS message, not branded as any real app).

Constraints: system rounded font (SF Pro Rounded) unless you make a strong case for a free alternative; WCAG AA contrast for text; minimum 44-pt touch targets; reduced-motion variant for anything animated; every component as a reusable piece (button, pill, card, bar, bubble) with its states (default, pressed, disabled, cooldown, ready/glowing). Give me the tokens (colour, radius, stroke, shadow, type scale) so I can apply them in CSS.

Don't redesign the game's rules or add features. If a layout fix needs a mechanic change, list it separately as a suggestion.
