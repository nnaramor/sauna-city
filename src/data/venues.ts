import type { VenueDef, VenueId } from './types';
import { TUNING } from '../config/tuning';

/** Venues: looks here; heat rates, time scale, SE multiplier and hazard timing live in config/tuning.ts (TUNING.venues). */
export const VENUES: Record<VenueId, VenueDef> = {
  gym: {
    id: 'gym',
    roomTemp: 0.3,
    steamDensity: 0.7,
    ...TUNING.venues.gym,
  },
  biohack: {
    id: 'biohack',
    roomTemp: 0.4,
    steamDensity: 0.35,
    ...TUNING.venues.biohack,
  },
  barrel: {
    id: 'barrel',
    roomTemp: 0.5,
    steamDensity: 0.9,
    ...TUNING.venues.barrel,
  },
  banya: {
    id: 'banya',
    roomTemp: 0.6,
    steamDensity: 0.8,
    ...TUNING.venues.banya,
  },
  schvitz: {
    id: 'schvitz',
    roomTemp: 0.75,
    steamDensity: 0.75,
    ...TUNING.venues.schvitz,
  },
  sento: {
    id: 'sento',
    roomTemp: 0.7,
    steamDensity: 0.7,
    ...TUNING.venues.sento,
  },
  smoke: {
    id: 'smoke',
    roomTemp: 0.9,
    steamDensity: 1.0,
    ...TUNING.venues.smoke,
  },
  porch: {
    id: 'porch',
    roomTemp: 0.2,
    steamDensity: 0.2,
    ...TUNING.venues.porch,
  },
};
