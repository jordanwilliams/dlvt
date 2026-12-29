import { OwnerLink } from '@/components/owner-link';
import { PageHeader } from '@/components/page-header';
import { TitlesList } from '@/components/titles-list';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { champions, getTeamName } from '@/data/league';

export function ChampionsPage() {
  return (
    <>
      <PageHeader title="Champions" description="Every winner since 2013" />
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Titles by owner</CardTitle>
          </CardHeader>
          <CardContent>
            <TitlesList />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By year</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="divide-y">
              {champions.map(({ year, ownerId }) => (
                <li key={year} className="flex items-baseline gap-4 py-2">
                  <span className="text-muted-foreground tabular-nums">
                    {year}
                  </span>
                  <span className="font-medium whitespace-nowrap">
                    <OwnerLink ownerId={ownerId} />
                  </span>
                  <span className="ml-auto truncate text-xs text-muted-foreground">
                    {getTeamName(ownerId)}
                  </span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
