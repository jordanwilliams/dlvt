import { describe, expect, it } from 'vitest';
import { seasons } from '@/data/seasons';
import { getSeasonLuck } from '@/lib/luck';
import type { Matchup, Season } from '@/lib/types';

function matchup(
  week: number,
  [homeId, homePoints]: [string, number],
  [awayId, awayPoints]: [string, number],
  winner: string | null
): Matchup {
  return {
    week,
    type: 'regular',
    home: { ownerId: homeId, points: homePoints },
    away: { ownerId: awayId, points: awayPoints },
    winner,
  };
}

const season: Season = {
  year: 2024,
  regularSeasonWeeks: 2,
  playoffTeams: 2,
  teams: ['a', 'b', 'c', 'd'].map((ownerId, index) => ({
    ownerId,
    name: ownerId,
    wins: 0,
    losses: 0,
    ties: 0,
    pointsFor: 0,
    pointsAgainst: 0,
    seed: index + 1,
    finalRank: null,
  })),
  matchups: [
    matchup(1, ['a', 100], ['b', 90], 'a'),
    matchup(1, ['c', 80], ['d', 70], 'c'),
    matchup(2, ['a', 50], ['c', 0], null),
    matchup(2, ['b', 60], ['d', 40], 'b'),
  ],
};

describe('getSeasonLuck', () => {
  it('compares each score with the whole league, skipping open weeks', () => {
    const [a, b, c, d] = getSeasonLuck(season);
    expect(a).toMatchObject({ wins: 1, expectedWins: 1, luck: 0 });
    expect(b.luck).toBeCloseTo(-2 / 3); // beat two of three, still lost
    expect(c.luck).toBeCloseTo(2 / 3); // beat one of three, still won
    expect(d).toMatchObject({ wins: 0, expectedWins: 0, luck: 0 });
    expect([a, b, c, d].map((team) => team.weeklyHighs)).toEqual([1, 0, 0, 0]);
  });

  it.each(seasons.map((s) => [s.year, s] as const))(
    '%i luck cancels out across the league',
    (_, s) => {
      const total = getSeasonLuck(s).reduce((sum, { luck }) => sum + luck, 0);
      expect(total).toBeCloseTo(0);
    }
  );
});
