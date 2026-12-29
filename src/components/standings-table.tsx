import { useState } from 'react';
import { OwnerLink } from '@/components/owner-link';
import { SortableHead } from '@/components/sortable-head';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toiletBowls } from '@/data/toilet-bowls';
import { formatPoints, formatRecord } from '@/lib/format';
import { getStandings, winPct } from '@/lib/stats';
import type { Season, SeasonTeam } from '@/lib/types';

type SortKey = 'rank' | 'record' | 'pointsFor' | 'pointsAgainst';

const columns: Record<
  SortKey,
  { label: string; title: string; value: (team: SeasonTeam) => number }
> = {
  rank: {
    label: '#',
    title: 'Placement',
    value: (team) => team.finalRank ?? team.seed,
  },
  record: { label: 'Record', title: 'Record', value: winPct },
  pointsFor: {
    label: 'PF',
    title: 'Points for',
    value: (team) => team.pointsFor,
  },
  pointsAgainst: {
    label: 'PA',
    title: 'Points against',
    value: (team) => team.pointsAgainst,
  },
};

export function StandingsTable({ season }: { season: Season }) {
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({
    key: 'rank',
    descending: false,
  });
  const toiletBowl = toiletBowls.find(({ year }) => year === season.year);

  const { value } = columns[sort.key];
  // Sorting is stable, so ties stay in standings order.
  const teams = getStandings(season).sort(
    (a, b) => (value(a) - value(b)) * (sort.descending ? -1 : 1)
  );

  function renderHead(key: SortKey, className: string) {
    const { label, title } = columns[key];
    return (
      <SortableHead
        label={label}
        title={title}
        className={className}
        direction={
          sort.key !== key
            ? undefined
            : sort.descending
              ? 'descending'
              : 'ascending'
        }
        onSort={() =>
          setSort((current) => ({
            key,
            // Placement reads best first from 1, everything else from the top.
            descending:
              current.key === key ? !current.descending : key !== 'rank',
          }))
        }
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {renderHead('rank', 'w-8 text-right')}
          <TableHead>Team</TableHead>
          {renderHead('record', 'text-right')}
          {renderHead('pointsFor', 'text-right')}
          {renderHead('pointsAgainst', 'hidden text-right sm:table-cell')}
        </TableRow>
      </TableHeader>
      <TableBody>
        {teams.map((team) => (
          <TableRow key={team.ownerId}>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {team.finalRank ?? team.seed}
            </TableCell>
            <TableCell className="w-full max-w-0">
              <div className="font-medium whitespace-normal">
                <OwnerLink ownerId={team.ownerId} />
                {team.finalRank === 1 && (
                  <span role="img" aria-label="Champion">
                    {' '}
                    🏆
                  </span>
                )}
                {toiletBowl?.ownerId === team.ownerId && (
                  <span role="img" aria-label="Toilet bowl loser">
                    {' '}
                    🚽
                  </span>
                )}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {team.name}
              </div>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatRecord(team)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatPoints(team.pointsFor)}
            </TableCell>
            <TableCell className="hidden text-right tabular-nums sm:table-cell">
              {formatPoints(team.pointsAgainst)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
