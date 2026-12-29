import { lazy } from 'react';

// Recharts is most of the app's weight, so it only loads with a chart.

export const LazyOwnerLinesChart = lazy(() =>
  import('@/components/charts/owner-lines-chart').then((module) => ({
    default: module.OwnerLinesChart,
  }))
);

export const LazyFinishChart = lazy(() =>
  import('@/components/charts/finish-chart').then((module) => ({
    default: module.FinishChart,
  }))
);

export const LazyMarginsChart = lazy(() =>
  import('@/components/charts/margins-chart').then((module) => ({
    default: module.MarginsChart,
  }))
);

export const LazyScoreSpreadChart = lazy(() =>
  import('@/components/charts/score-spread-chart').then((module) => ({
    default: module.ScoreSpreadChart,
  }))
);
