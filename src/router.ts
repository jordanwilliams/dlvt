import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import { AppLayout } from '@/components/app-layout';
import { latestSeason } from '@/data/league';
import { owners } from '@/data/owners';
import { AllTimePage } from '@/pages/all-time-page';
import { ChampionsPage } from '@/pages/champions-page';
import { HeadToHeadPage } from '@/pages/head-to-head-page';
import { HomePage } from '@/pages/home-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { OwnerPage } from '@/pages/owner-page';
import { RecordsPage } from '@/pages/records-page';
import { SeasonPage } from '@/pages/season-page';

const rootRoute = createRootRoute({
  component: AppLayout,
  notFoundComponent: NotFoundPage,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const seasonsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seasons',
  beforeLoad: () => {
    throw redirect({
      to: '/seasons/$year',
      params: { year: String(latestSeason.year) },
      replace: true,
    });
  },
});

const seasonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/seasons/$year',
  component: SeasonPage,
});

const championsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/champions',
  component: ChampionsPage,
});

const ownerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/owners/$ownerId',
  component: OwnerPage,
});

const allTimeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/all-time',
  component: AllTimePage,
});

const headToHeadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/head-to-head',
  component: HeadToHeadPage,
  validateSearch: (
    search: Record<string, unknown>
  ): { a: string; b: string } => {
    const isOwner = (id: unknown): id is string =>
      owners.some((owner) => owner.id === id);
    const a = isOwner(search.a) ? search.a : 'max';
    if (isOwner(search.b) && search.b !== a) return { a, b: search.b };
    return { a, b: a === 'kenny' ? 'max' : 'kenny' };
  },
});

const recordsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/records',
  component: RecordsPage,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    homeRoute,
    seasonsRoute,
    seasonRoute,
    championsRoute,
    ownerRoute,
    allTimeRoute,
    headToHeadRoute,
    recordsRoute,
  ]),
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  // Module augmentation requires an interface.
  interface Register {
    router: typeof router;
  }
}
