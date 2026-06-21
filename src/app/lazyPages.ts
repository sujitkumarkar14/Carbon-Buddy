import { lazy } from 'react';

export const LazyOnboardingPage = lazy(() =>
  import('@/features/onboarding/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
export const LazyDashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
export const LazyTodayActionsPage = lazy(() =>
  import('@/features/recommendations/TodayActionsPage').then((m) => ({
    default: m.TodayActionsPage,
  })),
);
export const LazyCommutePlannerPage = lazy(() =>
  import('@/features/commute/CommutePlannerPage').then((m) => ({ default: m.CommutePlannerPage })),
);
export const LazyTravelPlannerPage = lazy(() =>
  import('@/features/travel/TravelPlannerPage').then((m) => ({ default: m.TravelPlannerPage })),
);
export const LazyWeatherPage = lazy(() =>
  import('@/features/weather/WeatherPage').then((m) => ({ default: m.WeatherPage })),
);
export const LazyAQIPage = lazy(() =>
  import('@/features/aqi/AQIPage').then((m) => ({ default: m.AQIPage })),
);
export const LazyAIFootprintPage = lazy(() =>
  import('@/features/ai-footprint/AIFootprintPage').then((m) => ({ default: m.AIFootprintPage })),
);
export const LazyWeeklyReportPage = lazy(() =>
  import('@/features/reports/WeeklyReportPage').then((m) => ({ default: m.WeeklyReportPage })),
);
export const LazyProfilePage = lazy(() =>
  import('@/features/profile/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
export const LazyPrivacyPage = lazy(() =>
  import('@/features/legal/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
export const LazyTermsPage = lazy(() =>
  import('@/features/legal/TermsPage').then((m) => ({ default: m.TermsPage })),
);
export const LazyDataPrivacyPage = lazy(() =>
  import('@/features/legal/DataPrivacyPage').then((m) => ({ default: m.DataPrivacyPage })),
);
