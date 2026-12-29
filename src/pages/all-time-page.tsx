import { useState } from 'react';
import { OwnerLink } from '@/components/owner-link';
import { PageHeader } from '@/components/page-header';
import { ScopeToggle } from '@/components/scope-toggle';
import { SortableHead } from '@/components/sortable-head';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { champions } from '@/data/league';
import { seasons } from '@/data/seasons';
import { toiletBowls } from '@/data/toilet-bowls';
import { formatPct, formatPoints, formatRecord } from '@/lib/format';
import { getCareers, type Career, type Scope } from '@/lib/stats';

type SortKey = Exclude<keyof Career, 'ownerId'>;

const columns: {
  key: SortKey;
  label: string;
  title: string;
  format?: (value: number, career: Career) => string;
}[] = [
  {
    key: 'wins',
    label: 'Record',
    title: 'Wins',
    format: (_, career) => formatRecord(career),
  },
  { key: 'winPct', label: 'Pct', title: 'Win percentage', format: formatPct },
  { key: 'titles', label: '🏆', title: 'Titles since 2013' },
  { key: 'toiletBowls', label: '🚽', title: 'Toilet bowl losses' },
  {
    key: 'playoffAppearances',
    label: 'Playoffs',
    title: 'Playoff appearances',
  },
  {
    key: 'pointsPerGame',
    label: 'PPG',
    title: 'Points per game',
    format: (value) => formatPoints(value),
  },
  {
    key: 'pointsFor',
    label: 'PF',
    title: 'Points for',
    format: (value) => formatPoints(value, 0),
  },
  {
    key: 'pointsAgainst',
    label: 'PA',
    title: 'Points against',
    format: (value) => formatPoints(value, 0),
  },
];

export function AllTimePage() {
  const [scope, setScope] = useState<Scope>('regular');
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({
    key: 'wins',
    descending: true,
  });

  const careers = getCareers(seasons, champions, toiletBowls, scope).sort(
    (a, b) =>
      (a[sort.key] - b[sort.key]) * (sort.descending ? -1 : 1) ||
      b.winPct - a.winPct
  );

  function handleSort(key: SortKey) {
    setSort((current) => ({
      key,
      descending: current.key === key ? !current.descending : true,
    }));
  }

  return (
    <>
      <PageHeader title="All-time" description="2018 on, titles from 2013">
        <ScopeToggle value={scope} onChange={setScope} />
      </PageHeader>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-10 bg-card">
                  Owner
                </TableHead>
                {columns.map(({ key, label, title }) => (
                  <SortableHead
                    key={key}
                    label={label}
                    title={title}
                    className="text-right"
                    direction={
                      sort.key !== key
                        ? undefined
                        : sort.descending
                          ? 'descending'
                          : 'ascending'
                    }
                    onSort={() => handleSort(key)}
                  />
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {careers.map((career) => (
                <TableRow key={career.ownerId}>
                  <TableCell className="sticky left-0 z-10 bg-card font-medium">
                    <OwnerLink ownerId={career.ownerId} />
                  </TableCell>
                  {columns.map(({ key, format }) => (
                    <TableCell key={key} className="text-right tabular-nums">
                      {format ? format(career[key], career) : career[key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
