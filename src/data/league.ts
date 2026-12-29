import { earlyChampions } from '@/data/early-champions';
import { seasons } from '@/data/seasons';
import { getChampions } from '@/lib/stats';

export const champions = getChampions(seasons, earlyChampions);
export const latestSeason = seasons[0];

/** The owner's most recent team name. */
export function getTeamName(ownerId: string): string | undefined {
  for (const season of seasons) {
    const team = season.teams.find((t) => t.ownerId === ownerId);
    if (team) return team.name;
  }
}
