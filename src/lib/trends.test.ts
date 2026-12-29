import { describe, expect, it } from 'vitest';
import { seasons } from '@/data/seasons';
import { getGames, getScores, isRegularSeasonOver } from '@/lib/stats';
import {
  getClimb,
  getScoreBuckets,
  getTrends,
  getWeeklyRanks,
} from '@/lib/trends';
import type { Season } from '@/lib/types';

function season(year: number, wins: Record<string, number>): Season {
  return {
    year,
    regularSeasonWeeks: 1,
    playoffTeams: 2,
    teams: Object.entries(wins).map(([ownerId, won], index) => ({
      ownerId,
      name: ownerId,
      wins: won,
      losses: 0,
      ties: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      seed: index + 1,
      finalRank: null,
    })),
    matchups: [],
  };
}

describe('getTrends', () => {
  it('compares recent seasons with the ones before', () => {
    const { trends, recentYears, previousYears } = getTrends(
      [
        season(2024, { a: 3, b: 9, c: 5 }),
        season(2023, { a: 4, b: 2, c: 5 }),
        season(2022, { a: 6, b: 1 }),
        season(2021, { a: 7, b: 3, c: 5 }),
      ],
      2
    );
    expect(previousYears).toEqual([2021, 2022]);
    expect(recentYears).toEqual([2023, 2024]);
    // c missed 2022, so it's left out.
    expect(trends).toEqual([
      { ownerId: 'b', recent: 11, previous: 4, change: 7, wins: [3, 1, 2, 9] },
      { ownerId: 'a', recent: 7, previous: 13, change: -6, wins: [7, 6, 4, 3] },
    ]);
  });
});

describe('getClimb', () => {
  it('ends on the career totals in the standings', () => {
    const wins = getClimb(seasons, 'regular', 'wins').at(-1)!.values;
    const net = getClimb(seasons, 'regular', 'net').at(-1)!.values;
    for (const ownerId of Object.keys(wins)) {
      const teams = seasons.flatMap((s) =>
        s.teams.filter((team) => team.ownerId === ownerId)
      );
      const won = teams.reduce((sum, team) => sum + team.wins, 0);
      const lost = teams.reduce((sum, team) => sum + team.losses, 0);
      expect(wins[ownerId]).toBe(won);
      expect(net[ownerId]).toBe(won - lost);
    }
  });

  it('leaves owners out until they join, and drops the ones who left', () => {
    const [first, second] = getClimb(seasons, 'regular', 'wins');
    expect(first.values).not.toHaveProperty('alex');
    expect(second.values).toHaveProperty('alex');
    expect(first.values).not.toHaveProperty('connor');
  });
});

describe('getWeeklyRanks', () => {
  it.each(seasons.filter(isRegularSeasonOver).map((s) => [s.year, s] as const))(
    '%i ranks every team every week and ends on the seeds',
    (_, s) => {
      const weeks = getWeeklyRanks(s);
      expect(weeks).toHaveLength(s.regularSeasonWeeks);
      for (const { values } of weeks) {
        expect(Object.values(values).sort((a, b) => a - b)).toEqual(
          s.teams.map((_team, index) => index + 1)
        );
      }
      for (const { ownerId, seed } of s.teams) {
        expect(weeks.at(-1)!.values[ownerId]).toBe(seed);
      }
    }
  );
});

describe('getScoreBuckets', () => {
  it('counts every score once', () => {
    const scores = getScores(getGames(seasons, ['regular', 'playoff']));
    const total = getScoreBuckets(scores).reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(scores.length);
  });

  it('puts a round number in the bucket it starts and keeps gaps', () => {
    const score = { ownerId: 'a', opponentId: 'b', year: 2024, week: 1 };
    expect(
      getScoreBuckets([
        { ...score, points: 100 },
        { ...score, points: 89.99 },
        { ...score, points: 121 },
      ])
    ).toEqual([
      { from: 80, count: 1 },
      { from: 90, count: 0 },
      { from: 100, count: 1 },
      { from: 110, count: 0 },
      { from: 120, count: 1 },
    ]);
  });
});
