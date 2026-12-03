import type { OpponentId } from './types';

/** Where each sauna sits on the globe, and which circuit it belongs to. */
export interface WorldStop {
  id: OpponentId;
  circuit: 'us' | 'world' | 'secret';
  place: string;
  /** [longitude, latitude] */
  at: [number, number];
}

export const WORLD: Record<OpponentId, WorldStop> = {
  brody: { id: 'brody', circuit: 'us', place: 'Miami, Florida', at: [-80.2, 25.8] },
  devin: { id: 'devin', circuit: 'us', place: 'Austin, Texas', at: [-97.7, 30.3] },
  sage: { id: 'sage', circuit: 'us', place: 'Northern California', at: [-122.6, 39.6] },
  estelle: { id: 'estelle', circuit: 'us', place: 'New York City', at: [-74.0, 40.7] },
  ivan: { id: 'ivan', circuit: 'world', place: 'Moscow, Russia', at: [37.6, 55.8] },
  kumoyama: { id: 'kumoyama', circuit: 'world', place: 'Tokyo, Japan', at: [139.7, 35.7] },
  pekka: { id: 'pekka', circuit: 'world', place: 'Finnish Lakeland', at: [25.6, 61.6] },
  rob: { id: 'rob', circuit: 'secret', place: 'North Carolina', at: [-79.0, 35.6] },
};

export const CIRCUITS = {
  us: { name: 'US Circuit', ids: ['brody', 'devin', 'sage', 'estelle'] as OpponentId[], view: [-95, 37] as [number, number] },
  world: { name: 'World Circuit', ids: ['ivan', 'kumoyama', 'pekka'] as OpponentId[], view: [70, 52] as [number, number] },
};
