import { expect, test } from '@playwright/test';

/**
 * Happy-path smoke test — runs only against the mock-provider build
 * (VITE_USE_MOCK_PROVIDERS=true), so there are no live Google API calls and no
 * real auth popups. The sample-profile path uses local/guest state only; Google
 * sign-in is never exercised here.
 *
 * Flow: landing -> "Sample Bengaluru profile" -> dashboard weekly CO2 figure ->
 * /today -> at least one ranked action card.
 */
test('guest loads the sample profile and reaches ranked daily actions', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Sample Bengaluru profile' }).click();

  // Sample loader resolves rankings before redirecting to the dashboard.
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });

  const weeklyMetrics = page.getByRole('region', { name: 'Weekly metrics' });
  await expect(weeklyMetrics.getByText('Weekly CO₂')).toBeVisible();
  // A real computed footprint renders as a number followed by the kg unit.
  await expect(weeklyMetrics).toContainText(/\d+\s*kg/);

  await page.getByRole('link', { name: "View today's actions" }).click();

  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole('heading', { name: "Today's Autopilot Actions" })).toBeVisible();

  const actionCards = page.getByRole('region', { name: /^Action recommendation:/ });
  await expect(actionCards.first()).toBeVisible();
  expect(await actionCards.count()).toBeGreaterThan(0);
});
