import type { Season } from '@/lib/types';

const files = import.meta.glob<Season>('./seasons/*.json', {
  eager: true,
  import: 'default',
});

/** All synced seasons, newest first. */
export const seasons: Season[] = Object.values(files).sort(
  (a, b) => b.year - a.year
);
