import { expect, test } from '@playwright/test';

test.describe('Dashboard access control', () => {
  test('redirects unauthenticated visitors to sign in guidance', async ({
    page,
  }, testInfo) => {
    await page.goto('/dashboard');

    await expect(
      page.getByRole('heading', { name: 'Access Denied' })
    ).toBeVisible();
    await expect(
      page.getByText('Please sign in to view this page')
    ).toBeVisible();
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/sign-in$/);

    await testInfo.attach('dashboard-redirect-sign-in', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });
});
