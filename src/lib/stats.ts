import { getSeasonLuck } from '@/lib/luck';
import type { GameType, Matchup, Season, SeasonTeam } from '@/lib/types';

/** Consolation games never count toward stats. */
export type Scope = 'regular' | 'playoff';

export type Game = Matchup & { year: number };

export type WinLoss = { wins: number; losses: number; ties: number };

export type Career = WinLoss & {
  ownerId: string;
  winPct: number;
  pointsFor: number;
  pointsAgainst: number;
  pointsPerGame: number;
  titles: number;
  toiletBowls: number;
  playoffAppearances: number;
  /** Wins above expected. Regular season, whatever the scope. */
  luck: number;
  /** Weeks with the top score. Regular season, whatever the scope. */
  weeklyHighs: number;
};

export type YearlyResult = { year: number; ownerId: string };

export function getGames(seasons: Season[], types: GameType[]): Game[] {
  return seasons
    .flatMap((season) =>
      season.matchups.map((matchup) => ({ ...matchup, year: season.year }))
    )
    .filter((game) => game.winner !== null && types.includes(game.type))
    .sort((a, b) => a.year - b.year || a.week - b.week);
}

export function winPct({ wins, losses, ties }: WinLoss): number {
  const games = wins + losses + ties;
  return games === 0 ? 0 : (wins + ties / 2) / games;
}

function addResult(record: WinLoss, ownerId: string, winner: string | null) {
  if (winner === 'tie') record.ties += 1;
  else if (winner === ownerId) record.wins += 1;
  else record.losses += 1;
}

/** Champions, newest first, including seasons without ESPN data. */
export function getChampions(
  seasons: Season[],
  earlyChampions: YearlyResult[]
): YearlyResult[] {
  const synced = seasons.flatMap((season) => {
    const winner = season.teams.find((team) => team.finalRank === 1);
    return winner ? [{ year: season.year, ownerId: winner.ownerId }] : [];
  });
  return [...synced, ...earlyChampions].sort((a, b) => b.year - a.year);
}

/** Final placement once the season ends, playoff seed until then. */
export function getStandings(season: Season): SeasonTeam[] {
  return [...season.teams].sort(
    (a, b) => (a.finalRank ?? a.seed) - (b.finalRank ?? b.seed)
  );
}

export function isRegularSeasonOver(season: Season): boolean {
  return season.matchups.every(
    (matchup) => matchup.type !== 'regular' || matchup.winner !== null
  );
}

export function getCareers(
  seasons: Season[],
  champions: YearlyResult[],
  toiletBowls: YearlyResult[],
  scope: Scope
): Career[] {
  const careers = new Map<string, Career>();

  for (const season of seasons) {
    const playoffsSet = isRegularSeasonOver(season);
    for (const team of season.teams) {
      const career = careers.get(team.ownerId) ?? {
        ownerId: team.ownerId,
        wins: 0,
        losses: 0,
        ties: 0,
        winPct: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        pointsPerGame: 0,
        titles: champions.filter((c) => c.ownerId === team.ownerId).length,
        toiletBowls: toiletBowls.filter((t) => t.ownerId === team.ownerId)
          .length,
        playoffAppearances: 0,
        luck: 0,
        weeklyHighs: 0,
      };
      if (playoffsSet && team.seed <= season.playoffTeams) {
        career.playoffAppearances += 1;
      }
      careers.set(team.ownerId, career);
    }
  }

  for (const { ownerId, luck, weeklyHighs } of seasons.flatMap(getSeasonLuck)) {
    const career = careers.get(ownerId);
    if (!career) continue;
    career.luck += luck;
    career.weeklyHighs += weeklyHighs;
  }

  for (const game of getGames(seasons, [scope])) {
    for (const [side, opponent] of [
      [game.home, game.away],
      [game.away, game.home],
    ]) {
      const career = careers.get(side.ownerId);
      if (!career) continue;
      addResult(career, side.ownerId, game.winner);
      career.pointsFor += side.points;
      career.pointsAgainst += opponent.points;
    }
  }

  return [...careers.values()].map((career) => {
    const games = career.wins + career.losses + career.ties;
    return {
      ...career,
      winPct: winPct(career),
      pointsPerGame: games === 0 ? 0 : career.pointsFor / games,
    };
  });
}

export function getGamesBetween(games: Game[], a: string, b: string): Game[] {
  return games.filter(
    ({ home, away }) =>
      (home.ownerId === a && away.ownerId === b) ||
      (home.ownerId === b && away.ownerId === a)
  );
}

/** Record of `a` against `b`. */
export function getHeadToHead(games: Game[], a: string, b: string): WinLoss {
  const record: WinLoss = { wins: 0, losses: 0, ties: 0 };
  for (const game of getGamesBetween(games, a, b)) {
    addResult(record, a, game.winner);
  }
  return record;
}

export type Score = {
  ownerId: string;
  opponentId: string;
  points: number;
  year: number;
  week: number;
};

export function getScores(games: Game[]): Score[] {
  return games.flatMap(({ home, away, year, week }) => [
    { ...home, opponentId: away.ownerId, year, week },
    { ...away, opponentId: home.ownerId, year, week },
  ]);
}

export type Margin = {
  winnerId: string;
  loserId: string;
  margin: number;
  year: number;
  week: number;
};

export function getMargins(games: Game[]): Margin[] {
  return games
    .filter((game) => game.winner !== 'tie')
    .map(({ home, away, winner, year, week }) => ({
      winnerId: winner === home.ownerId ? home.ownerId : away.ownerId,
      loserId: winner === home.ownerId ? away.ownerId : home.ownerId,
      margin: Math.abs(home.points - away.points),
      year,
      week,
    }));
}

export type Streak = {
  ownerId: string;
  length: number;
  start: { year: number; week: number };
  end: { year: number; week: number };
};

/** Each owner's runs of straight wins or losses. Expects games in order. */
export function getStreaks(games: Game[], result: 'win' | 'loss'): Streak[] {
  const streaks: Streak[] = [];
  const active = new Map<string, Streak>();

  for (const { home, away, winner, year, week } of games) {
    for (const { ownerId } of [home, away]) {
      const matches =
        winner !== 'tie' && (winner === ownerId) === (result === 'win');
      if (!matches) {
        active.delete(ownerId);
        continue;
      }
      const streak = active.get(ownerId);
      if (streak) {
        streak.length += 1;
        streak.end = { year, week };
      } else {
        const started: Streak = {
          ownerId,
          length: 1,
          start: { year, week },
          end: { year, week },
        };
        active.set(ownerId, started);
        streaks.push(started);
      }
    }
  }

  return streaks;
}

export function top<T>(
  items: T[],
  value: (item: T) => number,
  direction: 'highest' | 'lowest' = 'highest',
  count = 5
): T[] {
  const sign = direction === 'highest' ? -1 : 1;
  return [...items]
    .sort((a, b) => sign * (value(a) - value(b)))
    .slice(0, count);
}

export type TitleCount = { ownerId: string; years: number[] };

/** Owners with titles, most first; ties go to the most recent champion. */
export function getTitleCounts(champions: YearlyResult[]): TitleCount[] {
  const years = new Map<string, number[]>();
  for (const { ownerId, year } of champions) {
    years.set(ownerId, [...(years.get(ownerId) ?? []), year]);
  }
  return [...years]
    .map(([ownerId, won]) => ({ ownerId, years: won.sort((a, b) => a - b) }))
    .sort(
      (a, b) =>
        b.years.length - a.years.length || b.years.at(-1)! - a.years.at(-1)!
    );
}
