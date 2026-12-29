/**
 * Pulls ESPN data into src/data/seasons/<year>.json.
 *
 *   npm run sync            current season
 *   npm run sync -- 2024    specific season(s)
 *   npm run sync -- --all   every season since 2018
 *
 * Past seasons need ESPN_S2 (and optionally ESPN_SWID) in .env.local.
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { getOwnerId, getOwnerName } from '../src/data/owners.ts';
import type { GameType, Matchup, Season } from '../src/lib/types.ts';

const LEAGUE_ID = 1594305;
const FIRST_SEASON = 2018;
const OUTPUT_DIR = path.resolve(import.meta.dirname, '../src/data/seasons');

type EspnSide = { teamId: number; totalPoints: number };

type EspnLeague = {
  members: { id: string; lastName: string }[];
  settings: {
    scheduleSettings: { matchupPeriodCount: number; playoffTeamCount: number };
  };
  teams: {
    id: number;
    name: string;
    primaryOwner: string;
    playoffSeed: number;
    rankCalculatedFinal: number;
    record: {
      overall: {
        wins: number;
        losses: number;
        ties: number;
        pointsFor: number;
        pointsAgainst: number;
      };
    };
  }[];
  schedule: {
    matchupPeriodId: number;
    playoffTierType?: string;
    winner: string;
    home?: EspnSide;
    away?: EspnSide;
  }[];
};

const round = (value: number) => Math.round(value * 100) / 100;

function currentSeason(): number {
  const now = new Date();
  // A season runs into January, and ESPN opens the next one over the summer.
  return now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
}

function gameType(tier: string | undefined): GameType {
  if (!tier || tier === 'NONE') return 'regular';
  return tier === 'WINNERS_BRACKET' ? 'playoff' : 'consolation';
}

async function fetchLeague(year: number): Promise<EspnLeague> {
  const url = new URL(
    `https://lm-api-reads.fantasy.espn.com/apis/v3/games/ffl/seasons/${year}/segments/0/leagues/${LEAGUE_ID}`
  );
  for (const view of ['mTeam', 'mSettings', 'mMatchupScore']) {
    url.searchParams.append('view', view);
  }

  const { ESPN_S2, ESPN_SWID } = process.env;
  const cookies = [
    ESPN_S2 && `espn_s2=${ESPN_S2}`,
    ESPN_SWID && `SWID=${ESPN_SWID}`,
  ].filter(Boolean);

  const response = await fetch(url, {
    headers: cookies.length ? { Cookie: cookies.join('; ') } : {},
  });
  if (response.status === 401) {
    throw new Error(
      `ESPN denied access to ${year}. Refresh ESPN_S2 in .env.local.`
    );
  }
  if (!response.ok) throw new Error(`ESPN returned ${response.status}`);
  return response.json() as Promise<EspnLeague>;
}

/** Catches a team changing hands, which would credit stats to the wrong owner. */
function checkOwners(year: number, league: EspnLeague) {
  for (const team of league.teams) {
    const member = league.members.find(({ id }) => id === team.primaryOwner);
    const espnName = member?.lastName.trim().toLowerCase() ?? 'unknown';
    const expected = getOwnerName(getOwnerId(year, team.id));
    if (!expected.toLowerCase().endsWith(` ${espnName}`)) {
      throw new Error(
        `${year} team ${team.id} belongs to "${espnName}", expected "${expected}". Update src/data/owners.ts.`
      );
    }
  }
}

function toSeason(year: number, league: EspnLeague): Season {
  const { matchupPeriodCount, playoffTeamCount } =
    league.settings.scheduleSettings;

  const matchups = league.schedule.flatMap((game): Matchup[] => {
    if (!game.home || !game.away) return []; // bye
    const home = getOwnerId(year, game.home.teamId);
    const away = getOwnerId(year, game.away.teamId);
    const winners: Record<string, string> = {
      HOME: home,
      AWAY: away,
      TIE: 'tie',
    };
    return [
      {
        week: game.matchupPeriodId,
        type: gameType(game.playoffTierType),
        home: { ownerId: home, points: round(game.home.totalPoints) },
        away: { ownerId: away, points: round(game.away.totalPoints) },
        winner: winners[game.winner] ?? null,
      },
    ];
  });

  return {
    year,
    regularSeasonWeeks: matchupPeriodCount,
    playoffTeams: playoffTeamCount,
    teams: league.teams.map((team) => ({
      ownerId: getOwnerId(year, team.id),
      name: team.name.trim().replace(/\s+/g, ' '),
      wins: team.record.overall.wins,
      losses: team.record.overall.losses,
      ties: team.record.overall.ties,
      pointsFor: round(team.record.overall.pointsFor),
      pointsAgainst: round(team.record.overall.pointsAgainst),
      seed: team.playoffSeed,
      finalRank: team.rankCalculatedFinal || null,
    })),
    matchups,
  };
}

const envFile = path.resolve(import.meta.dirname, '../.env.local');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const args = process.argv.slice(2);
const latest = currentSeason();
let years = [latest];
if (args.includes('--all')) {
  years = Array.from(
    { length: latest - FIRST_SEASON + 1 },
    (_, index) => FIRST_SEASON + index
  );
} else if (args.length) {
  years = args.map(Number);
  if (years.some((year) => !Number.isInteger(year) || year < FIRST_SEASON)) {
    throw new Error(`Expected seasons from ${FIRST_SEASON} on, or --all`);
  }
}

await mkdir(OUTPUT_DIR, { recursive: true });
for (const year of years) {
  const league = await fetchLeague(year);
  checkOwners(year, league);
  const season = toSeason(year, league);
  await writeFile(
    path.join(OUTPUT_DIR, `${year}.json`),
    `${JSON.stringify(season, null, 2)}\n`
  );
  console.log(`${year}: ${season.matchups.length} matchups`);
}
