import type { Owner } from '../lib/types.ts';

export const owners: Owner[] = [
  { id: 'kenny', name: 'Kenny Copsey' },
  { id: 'alex', name: 'Alex Piering' },
  { id: 'cody', name: 'Cody Fields' },
  { id: 'dan', name: 'Dan Eckman' },
  { id: 'aaron', name: 'Aaron Mack' },
  { id: 'max', name: 'Max Houston' },
  { id: 'chase', name: 'Chase Pritchett' },
  { id: 'collin', name: 'Collin Barrett' },
  { id: 'jordan', name: 'Jordan Williams' },
  { id: 'ben', name: 'Ben Johnson' },
  { id: 'connor', name: 'Connor Ledbetter' },
];

const ownerByTeamId: Record<number, string> = {
  1: 'kenny',
  2: 'alex',
  3: 'cody',
  4: 'dan',
  5: 'aaron',
  6: 'max',
  7: 'chase',
  8: 'collin',
  9: 'jordan',
  10: 'ben',
};

/**
 * ESPN team slots outlive their owners, so stats are keyed by owner. When a
 * team changes hands, add the exception here.
 */
export function getOwnerId(year: number, teamId: number): string {
  if (year === 2018 && teamId === 2) return 'connor';
  const ownerId = ownerByTeamId[teamId];
  if (!ownerId) throw new Error(`No owner for team ${teamId} in ${year}`);
  return ownerId;
}

export function getOwnerName(ownerId: string): string {
  return owners.find((owner) => owner.id === ownerId)?.name ?? ownerId;
}

export function getFirstName(ownerId: string): string {
  return getOwnerName(ownerId).split(' ')[0];
}
