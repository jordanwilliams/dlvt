import { useNavigate, useSearch } from '@tanstack/react-router';
import { Suspense, useState } from 'react';
import { LazyMarginsChart } from '@/components/lazy-charts';
import { MatchupRow } from '@/components/matchup-row';
import { PageHeader } from '@/components/page-header';
import { ScopeToggle } from '@/components/scope-toggle';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFirstName, getOwnerName, owners } from '@/data/owners';
import { seasons } from '@/data/seasons';
import { formatRecord } from '@/lib/format';
import {
  getGames,
  getGamesBetween,
  getHeadToHead,
  winPct,
  type Scope,
} from '@/lib/stats';
import { cn } from '@/lib/utils';

export function HeadToHeadPage() {
  const { a, b } = useSearch({ from: '/head-to-head' });
  const navigate = useNavigate();
  const [scope, setScope] = useState<Scope>('regular');

  const games = getGames(seasons, [scope]);
  const record = getHeadToHead(games, a, b);
  const history = getGamesBetween(games, a, b).toReversed();

  function selectPair(nextA: string, nextB: string) {
    navigate({
      to: '/head-to-head',
      search: { a: nextA, b: nextB },
      replace: true,
      resetScroll: false,
    });
  }

  return (
    <>
      <PageHeader
        title="Head-to-head"
        description="2018 on, no consolation games"
      >
        <ScopeToggle value={scope} onChange={setScope} />
      </PageHeader>

      <Card>
        <CardContent>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
            <OwnerSelect
              label="First owner"
              value={a}
              exclude={b}
              onChange={(next) => selectPair(next, b)}
            />
            <span className="text-muted-foreground">vs</span>
            <OwnerSelect
              label="Second owner"
              value={b}
              exclude={a}
              onChange={(next) => selectPair(a, next)}
            />
          </div>
          <p className="py-2 text-center text-4xl font-bold tabular-nums">
            {formatRecord(record)}
          </p>
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground">
              These two haven't met{scope === 'playoff' && ' in the playoffs'}.
            </p>
          ) : (
            <>
              {history.length > 1 && (
                <Suspense fallback={<div className="h-54" />}>
                  <LazyMarginsChart games={history.toReversed()} a={a} b={b} />
                </Suspense>
              )}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {history.map((game) => (
                  <MatchupRow
                    key={`${game.year}-${game.week}`}
                    matchup={game}
                    label={`${game.year} · Week ${game.week}`}
                  />
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Everyone vs. everyone</CardTitle>
          <CardDescription>
            Row owner's record against each column. Tap one for the games.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-10 bg-card">
                  <span className="sr-only">Owner</span>
                </TableHead>
                {owners.map(({ id }) => (
                  <TableHead key={id} className="text-center">
                    {getFirstName(id)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {owners.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="sticky left-0 z-10 bg-card font-medium">
                    {getFirstName(row.id)}
                  </TableCell>
                  {owners.map((column) => {
                    const cell = getHeadToHead(games, row.id, column.id);
                    const played = cell.wins + cell.losses + cell.ties > 0;
                    const pct = winPct(cell);
                    return (
                      <TableCell key={column.id} className="p-1 text-center">
                        {row.id !== column.id && played ? (
                          <button
                            type="button"
                            aria-label={`${row.name} vs ${column.name}: ${formatRecord(cell)}`}
                            className={cn(
                              'w-full cursor-pointer rounded-md px-2 py-1.5 tabular-nums',
                              pct > 0.5 &&
                                'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
                              pct < 0.5 &&
                                'bg-rose-500/15 text-rose-800 dark:text-rose-300',
                              pct === 0.5 && 'bg-muted'
                            )}
                            onClick={() => {
                              selectPair(row.id, column.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            {formatRecord(cell)}
                          </button>
                        ) : (
                          <span className="text-muted-foreground">–</span>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

type OwnerSelectProps = {
  label: string;
  value: string;
  exclude: string;
  onChange: (ownerId: string) => void;
};

function OwnerSelect({ label, value, exclude, onChange }: OwnerSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full" aria-label={label}>
        <SelectValue>
          <span className="sm:hidden">{getFirstName(value)}</span>
          <span className="hidden sm:inline">{getOwnerName(value)}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {owners
          .filter(({ id }) => id !== exclude)
          .map(({ id, name }) => (
            <SelectItem key={id} value={id}>
              {name}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
}
