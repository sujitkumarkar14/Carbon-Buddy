import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { AQIPage } from '@/features/aqi/AQIPage';
import { CommutePlannerPage } from '@/features/commute/CommutePlannerPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { AIFootprintPage } from '@/features/ai-footprint/AIFootprintPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { WeeklyReportPage } from '@/features/reports/WeeklyReportPage';
import { TodayActionsPage } from '@/features/recommendations/TodayActionsPage';
import { TravelPlannerPage } from '@/features/travel/TravelPlannerPage';
import { WeatherPage } from '@/features/weather/WeatherPage';
import { PrivacyPage } from '@/features/legal/PrivacyPage';

const withDark = (ui: ReactElement) => {
  document.documentElement.classList.add('dark');
  return render(ui);
};

const screens: Array<{ name: string; element: ReactElement }> = [
  {
    name: 'landing',
    element: (
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'onboarding',
    element: (
      <MemoryRouter>
        <OnboardingPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'dashboard',
    element: (
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'today',
    element: (
      <MemoryRouter>
        <TodayActionsPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'commute',
    element: (
      <MemoryRouter>
        <CommutePlannerPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'travel',
    element: (
      <MemoryRouter>
        <TravelPlannerPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'weather',
    element: (
      <MemoryRouter>
        <WeatherPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'aqi',
    element: (
      <MemoryRouter>
        <AQIPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'ai-footprint',
    element: (
      <MemoryRouter>
        <AIFootprintPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'report',
    element: (
      <MemoryRouter>
        <WeeklyReportPage />
      </MemoryRouter>
    ),
  },
  {
    name: 'profile',
    element: (
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    ),
  },
  {
    name: 'privacy',
    element: (
      <MemoryRouter>
        <PrivacyPage />
      </MemoryRouter>
    ),
  },
];

describe('accessibility smoke screens', () => {
  it.each(screens)('$name page has no axe violations (light)', async ({ element }) => {
    document.documentElement.classList.remove('dark');
    const { container } = render(element);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it.each(screens)('$name page has no axe violations (dark)', async ({ element }) => {
    document.documentElement.classList.add('dark');
    const { container } = render(element);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});

describe('accessibility smoke screens (legacy single dark wrapper)', () => {
  it('landing in dark mode via helper', async () => {
    const { container } = withDark(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
    document.documentElement.classList.remove('dark');
  });
});
