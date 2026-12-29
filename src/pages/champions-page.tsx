import { OwnerLink } from '@/components/owner-link';
import { PageHeader } from '@/components/page-header';
import { TitlesList } from '@/components/titles-list';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { champions, getTeamName } from '@/data/league';
import { getOwnerName } from '@/data/owners';
import { seasons } from '@/data/seasons';
import {
  getFinalsRecords,
  getPointsLeaderTitles,
  getTitleRuns,
} from '@/lib/title-history';

function getSeed(year: number, ownerId: string) {
  return seasons
    .find((season) => season.year === year)
    ?.teams.find((team) => team.ownerId === ownerId)?.seed;
}

export function ChampionsPage() {
  const titleRuns = getTitleRuns(champions);
  const pointsLeaders = getPointsLeaderTitles(seasons);

  const highlights = [
    {
      label: 'Back-to-back titles',
      value: titleRuns.length,
      detail: titleRuns
        .map(
          ({ ownerId, start, end }) =>
            `${getOwnerName(ownerId)}, ${start}–${end}`
        )
        .join(' · '),
    },
    {
      label: 'Points leaders who won it all',
      value: `${pointsLeaders.winners.length} of ${pointsLeaders.seasons}`,
      detail: pointsLeaders.winners
        .map(({ ownerId, year }) => `${getOwnerName(ownerId)}, ${year}`)
        .join(' · '),
    },
  ];

  return (
    <>
      <PageHeader title="Champions" description="Every winner since 2013" />
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Titles by owner</CardTitle>
            </CardHeader>
            <CardContent>
              <TitlesList />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4">
                {highlights.map(({ label, value, detail }) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd>
                      <div className="text-2xl font-semibold tabular-nums">
                        {value}
                      </div>
                      <div className="text-xs text-muted-foreground tabular-nums">
                        {detail}
                      </div>
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Championship game records</CardTitle>
              <CardDescription>Since 2018</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="divide-y">
                {getFinalsRecords(seasons).map(({ ownerId, wins, losses }) => (
                  <li key={ownerId} className="flex justify-between gap-4 py-2">
                    <span className="font-medium">
                      <OwnerLink ownerId={ownerId} />
                    </span>
                    <span className="tabular-nums">
                      {wins}-{losses}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>By year</CardTitle>
            <CardDescription>Playoff seeds start in 2018</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="divide-y">
              {champions.map(({ year, ownerId }) => {
                const seed = getSeed(year, ownerId);
                return (
                  <li key={year} className="flex items-center gap-4 py-2">
                    <span className="text-muted-foreground tabular-nums">
                      {year}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">
                        <OwnerLink ownerId={ownerId} />
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {getTeamName(ownerId)}
                      </div>
                    </div>
                    {seed && (
                      <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                        No. {seed} seed
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
