import type { Rig } from './rig/Rig';
import type { Appearance } from '../save/schema';

/**
 * Dress a player rig ('player' over-the-shoulder or 'playerFull') from the creator's choices.
 * Skin and hair are tints on neutral art; hair style and towel are frames / toggles.
 */
export function applyLook(rig: Rig, look: Appearance) {
  rig.setTint('skin', look.skin);
  rig.setTint('hair', look.hairColor);
  const bald = look.hair === 'bald';
  rig.setVisible('hair', !bald);
  if (!bald) rig.setFrame('hair', look.hair);
  rig.setVisible('shine', bald);
  // over-the-shoulder rig: the wrap's top edge shows across your back
  rig.setVisible('wrap', look.body === 'f');
  // full-body rig: body shape and towel style are frames
  if (rig.hasFrame('torso', look.body)) rig.setFrame('torso', look.body);
  if (rig.hasFrame('towel', 'wrap')) rig.setFrame('towel', look.body === 'f' ? 'wrap' : 'waist');
}
