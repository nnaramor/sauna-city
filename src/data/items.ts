import type { ItemId } from './types';

/**
 * Shop items. Each has 2–3 tiers; tier 0 is the base item. Prices are in Sweat Equity (SE).
 * Mods are read by BoutSim; anything left out uses the defaults in config/tuning.ts.
 */
export interface ItemMods {
  /** Response window multiplier (towel, flip flops). */
  windowMul?: number;
  /** Fraction of the window that counts as perfect. */
  perfectFrac?: number;
  /** Heat removed on a successful wipe (linen towel). */
  coolOnWipe?: number;
  /** Ladle: pressure multiplier, cooldown, self-heat. */
  pressureMul?: number;
  cooldownS?: number;
  selfHeat?: number;
  /** Frond: heat removed fanning yourself; pressure when fanning him. */
  cool?: number;
  fanPressure?: number;
  /** Yoga: heat-gain multiplier while breathing in sync. */
  syncedMul?: number;
  /** Hourglass: his clock speed multiplier and duration. */
  rateMul?: number;
  durS?: number;
}

export interface ItemTier {
  name: string;
  cost: number;
  blurb: string;
  mods: ItemMods;
}

export interface ItemDef {
  id: ItemId;
  kind: 'response' | 'move';
  /** What you get without it. */
  without: string;
  tiers: ItemTier[];
}

export const ITEMS: Record<ItemId, ItemDef> = {
  towel: {
    id: 'towel',
    kind: 'response',
    without: 'Wipe with your bare hand: shorter window.',
    tiers: [
      { name: 'Hand Towel', cost: 0, blurb: 'Swipe up to wipe sweat. Full window.', mods: { windowMul: 1 } },
      { name: 'Turkish Towel', cost: 90, blurb: 'Wider swipe window.', mods: { windowMul: 1.25 } },
      { name: 'Linen Towel', cost: 220, blurb: 'Wider window, and each wipe cools you a little.', mods: { windowMul: 1.25, coolOnWipe: 2.5 } },
    ],
  },
  flipflops: {
    id: 'flipflops',
    kind: 'response',
    without: 'Lift bare feet: tighter window, and it wobbles your balance.',
    tiers: [
      { name: 'Foam Flip Flops', cost: 60, blurb: 'Tap FLIP FLOPS when fungus reaches you. Full window, no wobble.', mods: { windowMul: 1 } },
      { name: 'Rubber Slides', cost: 140, blurb: 'Wider window.', mods: { windowMul: 1.3 } },
      { name: 'Cedar Clogs', cost: 260, blurb: 'Wider window, bigger perfect zone.', mods: { windowMul: 1.3, perfectFrac: 0.55 } },
    ],
  },
  ladle: {
    id: 'ladle',
    kind: 'move',
    without: 'No way to throw water.',
    tiers: [
      { name: 'Tin Ladle', cost: 0, blurb: 'Water on the stones: heats you both. Best when he’s open.', mods: { pressureMul: 1 } },
      { name: 'Cedar Ladle', cost: 120, blurb: 'Bigger splash: pushes him harder.', mods: { pressureMul: 1.3 } },
      { name: 'Copper Ladle', cost: 280, blurb: 'Harder push, faster refill, less heat for you.', mods: { pressureMul: 1.3, cooldownS: 2.8, selfHeat: 2 } },
    ],
  },
  frond: {
    id: 'frond',
    kind: 'move',
    without: 'No fanning.',
    tiers: [
      { name: 'Palm Frond', cost: 100, blurb: 'Tap to fan yourself cool. Flick it upward to fan hot air at him.', mods: { cool: 3, fanPressure: 4, cooldownS: 14 } },
      { name: 'Big Frond', cost: 190, blurb: 'Cools you more.', mods: { cool: 4, fanPressure: 5, cooldownS: 13 } },
      { name: 'Royal Fan', cost: 320, blurb: 'Cools more, recharges faster, hits him harder.', mods: { cool: 4.5, fanPressure: 8, cooldownS: 11 } },
    ],
  },
  yoga: {
    id: 'yoga',
    kind: 'move',
    without: 'No pose.',
    tiers: [
      { name: 'Yoga Pose', cost: 140, blurb: 'Hold during IN, release during OUT: Heat gain drops sharply. You can’t react while posing.', mods: { syncedMul: 0.3 } },
      { name: 'Cork Mat', cost: 240, blurb: 'Even calmer breathing.', mods: { syncedMul: 0.18 } },
    ],
  },
  hourglass: {
    id: 'hourglass',
    kind: 'move',
    without: 'No mind games.',
    tiers: [
      { name: 'Sand Timer', cost: 150, blurb: 'Flip it: he thinks there’s longer to go and cooks faster for a while.', mods: { rateMul: 1.5, durS: 8, cooldownS: 28 } },
      { name: 'Brass Hourglass', cost: 250, blurb: 'Stronger and longer.', mods: { rateMul: 1.7, durS: 9, cooldownS: 26 } },
      { name: 'Antique Hourglass', cost: 380, blurb: 'Strongest, longest, quickest to reuse.', mods: { rateMul: 1.9, durS: 10, cooldownS: 22 } },
    ],
  },
};

/** Loadout slot prices: index = slot count you are buying up to. */
export const SLOT_COSTS: Record<3 | 4, number> = { 3: 150, 4: 400 };

export const ITEM_ORDER: ItemId[] = ['towel', 'flipflops', 'ladle', 'frond', 'yoga', 'hourglass'];

/** Mods for an owned tier (or null if not owned). */
export function itemMods(id: ItemId, tier: number | undefined): ItemMods | null {
  if (tier === undefined || tier < 0) return null;
  return ITEMS[id].tiers[Math.min(tier, ITEMS[id].tiers.length - 1)].mods;
}
