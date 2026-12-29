import { describe, expect, it } from 'vitest';
import { earlyChampions } from '@/data/early-champions';
import { seasons } from '@/data/seasons';
import { toiletBowls } from '@/data/toilet-bowls';
import {
  getCareers,
  getChampions,
  getGames,
  getHeadToHead,
  getMargins,
  getStreaks,
  type Game,
} from '@/lib/stats';

function game(
  week: number,
  home: [string, number],
  away: [string, number]
): Game {
  const [homeId, homePoints] = home;
  const [awayId, awayPoints] = away;
  return {
    year: 2024,
    week,
    type: 'regular',
    home: { ownerId: homeId, points: homePoints },
    away: { ownerId: awayId, points: awayPoints },
    winner:
      homePoints === awayPoints
        ? 'tie'
        : homePoints > awayPoints
          ? homeId
          : awayId,
  };
}

describe('stats', () => {
  const games = [
    game(1, ['a', 100], ['b', 90]),
    game(2, ['b', 80], ['a', 95]),
    game(3, ['a', 70], ['b', 70]),
    game(4, ['a', 60], ['b', 75]),
  ];

  it('computes head-to-head from either side', () => {
    expect(getHeadToHead(games, 'a', 'b')).toEqual({
      wins: 2,
      losses: 1,
      ties: 1,
    });
    expect(getHeadToHead(games, 'b', 'a')).toEqual({
      wins: 1,
      losses: 2,
      ties: 1,
    });
  });

  it('ends streaks on a tie', () => {
    expect(
      getStreaks(games, 'win').map(({ ownerId, length }) => [ownerId, length])
    ).toEqual([
      ['a', 2],
      ['b', 1],
    ]);
  });

  it('leaves ties out of margins', () => {
    expect(getMargins(games).map(({ margin }) => margin)).toEqual([10, 15, 15]);
  });
});

describe('league data', () => {
  const champions = getChampions(seasons, earlyChampions);

  it('has the right champions', () => {
    const byYear = Object.fromEntries(
      champions.map(({ year, ownerId }) => [year, ownerId])
    );
    expect(byYear).toMatchObject({
      2013: 'dan',
      2014: 'max',
      2015: 'kenny',
      2016: 'kenny',
      2017: 'max',
      2018: 'chase',
      2019: 'kenny',
      2020: 'alex',
      2021: 'chase',
      2022: 'max',
      2023: 'chase',
      2024: 'max',
      2025: 'jordan',
    });
  });

  it.each(seasons.map((season) => [season.year, season] as const))(
    '%i matchups add up to the ESPN standings',
    (_, season) => {
      const careers = getCareers([season], champions, toiletBowls, 'regular');
      for (const team of season.teams) {
        const career = careers.find((c) => c.ownerId === team.ownerId);
        expect(career).toMatchObject({
          wins: team.wins,
          losses: team.losses,
          ties: team.ties,
        });
        expect(career?.pointsFor).toBeCloseTo(team.pointsFor, 1);
      }
    }
  );

  it('has balanced wins and losses overall', () => {
    const careers = getCareers(seasons, champions, toiletBowls, 'regular');
    const sum = (key: 'wins' | 'losses') =>
      careers.reduce((total, career) => total + career[key], 0);
    expect(sum('wins')).toBe(sum('losses'));
    expect(getGames(seasons, ['regular']).length).toBeGreaterThan(600);
  });
});
