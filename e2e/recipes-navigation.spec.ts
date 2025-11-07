import { expect, test } from '@playwright/test';

test.describe('Recipe navigation journeys', () => {
  test('missing recipe view highlights recovery actions', async ({
    page,
  }, testInfo) => {
    await page.goto('/recipes/non-existent');

    const backButton = page.getByRole('link', { name: 'Back to Recipes' });
    const browseLink = page.getByRole('link', { name: 'Browse All Recipes' });

    await expect(
      page.getByRole('heading', { name: 'Recipe Not Found' })
    ).toBeVisible();
    await expect(backButton).toBeVisible();
    await expect(browseLink).toBeVisible();

    await testInfo.attach('recipe-missing-actions', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });

  test('visitor can return to the recipe list from missing recipe view', async ({
    page,
  }, testInfo) => {
    await page.goto('/recipes/non-existent');

    await page.getByRole('link', { name: 'Back to Recipes' }).click();
    await expect(page).toHaveURL(/\/recipes$/);

    await page.waitForLoadState('networkidle');

    const headings = await page.locator('h1, h2').allTextContents();
    const hasExpectedHeading = headings.some((heading) =>
      /Recipes|Failed to Load Recipes|No Recipes Yet/.test(heading)
    );
    expect(hasExpectedHeading).toBe(true);

    await testInfo.attach('recipe-return-to-list', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });
  });
});
