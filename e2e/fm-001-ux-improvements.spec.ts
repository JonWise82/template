import { test, expect } from '@playwright/test';

/**
 * E2E tests for FM-001 UX improvements
 *
 * Tests cover:
 * - Navigation header functionality
 * - Login page rendering and redirect
 * - Home page CTA routing
 */

test.describe('FM-001 UX Improvements', () => {
  test.describe('Navigation Header', () => {
    test('displays header with navigation links', async ({ page }) => {
      await page.goto('/');

      // Check header is visible
      const header = page.locator('header');
      await expect(header).toBeVisible();

      // Check logo/home link
      const homeLink = page.locator('header a[href="/"]');
      await expect(homeLink).toBeVisible();

      // Check navigation links are present (may be hidden on mobile)
      const recipesLink = page.locator('header a[href="/recipes"]');
      await expect(recipesLink).toHaveCount(2); // Desktop and mobile versions

      const dashboardLink = page.locator('header a[href="/dashboard"]');
      await expect(dashboardLink).toHaveCount(2);
    });

    test('shows sign in button when not authenticated', async ({ page }) => {
      await page.goto('/');

      // Check for sign in button
      const signInButton = page.locator('header a[href="/login"]');
      await expect(signInButton.first()).toBeVisible();
    });

    test('navigation links work correctly', async ({ page }) => {
      await page.goto('/');

      // Click recipes link
      await page.click('header a[href="/recipes"]');

      // Should redirect to login due to middleware
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Login Page', () => {
    test('renders login form correctly', async ({ page }) => {
      await page.goto('/login');

      // Check page title
      await expect(page.locator('h2', { hasText: 'Sign In' })).toBeVisible();

      // Check email input
      const emailInput = page.locator('input[type="email"]');
      await expect(emailInput).toBeVisible();
      await expect(emailInput).toHaveAttribute(
        'placeholder',
        'name@example.com'
      );

      // Check password input
      const passwordInput = page.locator('input[type="password"]');
      await expect(passwordInput).toBeVisible();

      // Check submit button
      const submitButton = page.locator('button[type="submit"]');
      await expect(submitButton).toBeVisible();
      await expect(submitButton).toHaveText(/Sign In with Email/);

      // Check Google sign in button
      const googleButton = page.locator('button', {
        hasText: 'Sign In with Google',
      });
      await expect(googleButton).toBeVisible();
    });

    test('validates email format', async ({ page }) => {
      await page.goto('/login');

      // Fill invalid email
      await page.fill('input[type="email"]', 'invalid-email');
      await page.fill('input[type="password"]', 'password123');
      await page.click('button[type="submit"]');

      // Check for validation error
      const errorMessage = page.locator('text=/valid email/i');
      await expect(errorMessage).toBeVisible();
    });

    test('validates password length', async ({ page }) => {
      await page.goto('/login');

      // Fill short password
      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', '12345');
      await page.click('button[type="submit"]');

      // Check for validation error
      const errorMessage = page.locator('text=/at least 6 characters/i');
      await expect(errorMessage).toBeVisible();
    });

    test('handles redirect parameter', async ({ page }) => {
      await page.goto('/login?redirect=/recipes');

      // URL should include redirect parameter
      await expect(page).toHaveURL(/redirect=%2Frecipes/);
    });
  });

  test.describe('Home Page Hero', () => {
    test('displays updated hero content', async ({ page }) => {
      await page.goto('/');

      // Check new headline
      const headline = page.locator('h1', {
        hasText: 'Plan a Week of Meals Together',
      });
      await expect(headline).toBeVisible();

      // Check description mentions family
      const description = page.locator('text=/family.*favourite.*recipes/i');
      await expect(description).toBeVisible();

      // Check CTA button
      const ctaButton = page.locator('a >> text=View Family Recipes');
      await expect(ctaButton).toBeVisible();
    });

    test('CTA button routes to login for unauthenticated users', async ({
      page,
    }) => {
      await page.goto('/');

      // Click CTA
      await page.click('text=View Family Recipes');

      // Should navigate to login
      await expect(page).toHaveURL(/\/login/);
    });

    test('displays feature highlights', async ({ page }) => {
      await page.goto('/');

      // Check for feature sections
      const familyCoordination = page.locator('text=Family Coordination');
      await expect(familyCoordination).toBeVisible();

      const sharedFavourites = page.locator('text=Shared Favourites');
      await expect(sharedFavourites).toBeVisible();

      const allergySafe = page.locator('text=Allergy-Safe Planning');
      await expect(allergySafe).toBeVisible();
    });
  });

  test.describe('Recipe Badge Accessibility', () => {
    test('recipe badges have improved contrast', async ({ page }) => {
      // This test would need actual recipes to be seeded
      // For now, it documents the expected behavior
      test.skip();

      await page.goto('/recipes');

      // Find a diet badge (e.g., vegetarian)
      const badge = page.locator('text=Vegetarian').first();

      // Check badge is visible and readable
      await expect(badge).toBeVisible();

      // Badge should have minimum font size (text-sm = 14px)
      const fontSize = await badge.evaluate((el) => {
        return window.getComputedStyle(el).fontSize;
      });
      expect(parseFloat(fontSize)).toBeGreaterThanOrEqual(14);
    });

    test('favourite toggle has adequate touch target', async ({ page }) => {
      // This test would need actual recipes to be seeded
      test.skip();

      await page.goto('/recipes');

      // Find favourite toggle button
      const favouriteButton = page
        .locator('button[aria-label*="favourite"]')
        .first();

      // Get button dimensions
      const box = await favouriteButton.boundingBox();

      if (box) {
        // Verify minimum 48px touch target
        expect(box.width).toBeGreaterThanOrEqual(48);
        expect(box.height).toBeGreaterThanOrEqual(48);
      }
    });
  });
});
