import { getBracket } from '@/lib/bracket';
import type { YearlyResult } from '@/lib/stats';
import type { Season } from '@/lib/types';

export type FinalsRecord = { ownerId: string; wins: number; losses: number };

/** Championship game records, best first. */
export function getFinalsRecords(seasons: Season[]): FinalsRecord[] {
  const records = new Map<string, FinalsRecord>();
  for (const season of seasons) {
    const final = getBracket(season)?.final;
    if (!final?.winner) continue;
    for (const { ownerId } of [final.home, final.away]) {
      const record = records.get(ownerId) ?? { ownerId, wins: 0, losses: 0 };
      if (final.winner === ownerId) record.wins += 1;
      else record.losses += 1;
      records.set(ownerId, record);
    }
  }
  return [...records.values()].sort(
    (a, b) => b.wins - a.wins || a.losses - b.losses
  );
}

export type TitleRun = { ownerId: string; start: number; end: number };

/** Two or more titles in a row, oldest first. */
export function getTitleRuns(champions: YearlyResult[]): TitleRun[] {
  const runs: TitleRun[] = [];
  for (const { ownerId, year } of [...champions].sort(
    (a, b) => a.year - b.year
  )) {
    const last = runs.at(-1);
    if (last?.ownerId === ownerId && last.end === year - 1) last.end = year;
    else runs.push({ ownerId, start: year, end: year });
  }
  return runs.filter(({ start, end }) => end > start);
}

/** How often the regular season's top scorer went on to win the title. */
export function getPointsLeaderTitles(seasons: Season[]) {
  const leaders = seasons
    .filter((season) => season.teams.some((team) => team.finalRank === 1))
    .map((season) => ({
      year: season.year,
      team: season.teams.reduce((best, team) =>
        team.pointsFor > best.pointsFor ? team : best
      ),
    }));
  return {
    seasons: leaders.length,
    winners: leaders
      .filter(({ team }) => team.finalRank === 1)
      .map(({ year, team }) => ({ year, ownerId: team.ownerId })),
  };
}
