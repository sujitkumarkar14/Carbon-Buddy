import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LandingPage } from '@/features/landing/LandingPage';
import {
  LazyAIFootprintPage,
  LazyAQIPage,
  LazyCommutePlannerPage,
  LazyDashboardPage,
  LazyOnboardingPage,
  LazyTodayActionsPage,
  LazyTravelPlannerPage,
  LazyWeatherPage,
  LazyWeeklyReportPage,
  LazyProfilePage,
  LazyPrivacyPage,
  LazyTermsPage,
  LazyDataPrivacyPage,
} from '@/app/lazyPages';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'onboarding', element: <LazyOnboardingPage /> },
      { path: 'dashboard', element: <LazyDashboardPage /> },
      { path: 'today', element: <LazyTodayActionsPage /> },
      { path: 'commute', element: <LazyCommutePlannerPage /> },
      { path: 'travel', element: <LazyTravelPlannerPage /> },
      { path: 'weather', element: <LazyWeatherPage /> },
      { path: 'aqi', element: <LazyAQIPage /> },
      { path: 'ai-footprint', element: <LazyAIFootprintPage /> },
      { path: 'report', element: <LazyWeeklyReportPage /> },
      { path: 'profile', element: <LazyProfilePage /> },
      { path: 'privacy', element: <LazyPrivacyPage /> },
      { path: 'terms', element: <LazyTermsPage /> },
      { path: 'data-privacy', element: <LazyDataPrivacyPage /> },
    ],
  },
]);
