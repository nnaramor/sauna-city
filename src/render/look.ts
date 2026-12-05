import type { Rig } from './rig/Rig';
import type { Appearance } from '../save/schema';

/**
 * Dress the player rig from the creator's choices.
 * Skin and hair are tints on neutral art; hair style and towel are frames / toggles.
 */
export function applyLook(rig: Rig, look: Appearance) {
  rig.setTint('skin', look.skin);
  rig.setTint('hair', look.hairColor);
  const bald = look.hair === 'bald';
  rig.setVisible('hair', !bald);
  if (!bald) rig.setFrame('hair', look.hair);
  rig.setVisible('shine', bald);
  // the wrap's top edge shows across your back
  rig.setVisible('wrap', look.body === 'f');
}
