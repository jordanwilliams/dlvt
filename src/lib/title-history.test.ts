import { describe, expect, it } from 'vitest';
import { champions } from '@/data/league';
import { seasons } from '@/data/seasons';
import {
  getFinalsRecords,
  getPointsLeaderTitles,
  getTitleRuns,
} from '@/lib/title-history';

const past = seasons.filter(({ year }) => year <= 2025);

describe('title history', () => {
  it('counts championship games', () => {
    const records = getFinalsRecords(past);
    expect(records).toContainEqual({ ownerId: 'chase', wins: 3, losses: 0 });
    expect(records).toContainEqual({ ownerId: 'aaron', wins: 0, losses: 3 });
  });

  it('finds back-to-back titles', () => {
    expect(getTitleRuns(champions.filter(({ year }) => year <= 2025))).toEqual([
      { ownerId: 'kenny', start: 2015, end: 2016 },
    ]);
  });

  it('extends a run past two titles', () => {
    const run = [2020, 2021, 2022].map((year) => ({ year, ownerId: 'a' }));
    expect(getTitleRuns(run)).toEqual([
      { ownerId: 'a', start: 2020, end: 2022 },
    ]);
  });

  it('checks whether points leaders won the title', () => {
    expect(getPointsLeaderTitles(past)).toEqual({
      seasons: 8,
      winners: [{ year: 2023, ownerId: 'chase' }],
    });
  });
});
