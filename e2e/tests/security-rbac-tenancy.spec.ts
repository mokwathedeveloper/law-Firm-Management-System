import { test, expect } from '@playwright/test';
import { login, logout, TEST_USERS } from '../helpers/auth';

/**
 * CRITICAL: Multi-tenant isolation E2E tests.
 * Tenant A user must NEVER see Tenant B data.
 */
test.describe('Multi-Tenant Isolation', () => {
  test('Tenant A user cannot access Tenant B dashboard data', async ({ browser }) => {
    // Open two separate browser contexts (isolated sessions)
    const ctxA = await browser.newContext();
    const ctxB = await browser.newContext();
    const pageA = await ctxA.newPage();
    const pageB = await ctxB.newPage();

    await login(pageA, TEST_USERS.lawyer.email, TEST_USERS.lawyer.password);
    await login(pageB, TEST_USERS.tenantB.email, TEST_USERS.tenantB.password);

    // Both reach their own dashboards
    await expect(pageA).toHaveURL(/dashboard/);
    await expect(pageB).toHaveURL(/dashboard/);

    // Get case list for Tenant A
    await pageA.goto('/cases');
    const tenantACaseNumbers = await pageA.locator('table tbody tr td:first-child').allTextContents();

    // Get case list for Tenant B
    await pageB.goto('/cases');
    const tenantBCaseNumbers = await pageB.locator('table tbody tr td:first-child').allTextContents();

    // No overlap — Tenant B should not see Tenant A case numbers
    const overlap = tenantACaseNumbers.filter(c => tenantBCaseNumbers.includes(c));
    expect(overlap).toHaveLength(0);

    await ctxA.close();
    await ctxB.close();
  });

  test('Tenant B user cannot directly access Tenant A case URL', async ({ browser }) => {
    const ctxA = await browser.newContext();
    const ctxB = await browser.newContext();
    const pageA = await ctxA.newPage();
    const pageB = await ctxB.newPage();

    await login(pageA, TEST_USERS.lawyer.email, TEST_USERS.lawyer.password);
    await pageA.goto('/cases');

    // Get first case ID from Tenant A
    const firstRow = pageA.locator('table tbody tr').first();
    if (await firstRow.count() > 0) {
      await firstRow.click();
      const tenantACaseUrl = pageA.url(); // e.g. /cases/case-uuid-001

      // Tenant B tries to access Tenant A's case URL directly
      await login(pageB, TEST_USERS.tenantB.email, TEST_USERS.tenantB.password);
      await pageB.goto(tenantACaseUrl);

      // Should either redirect or show empty/error state — NOT show Tenant A data
      const caseTitle = await pageA.locator('h1').first().textContent();
      const pageBContent = await pageB.content();
      if (caseTitle) {
        expect(pageBContent).not.toContain(caseTitle);
      }
    }

    await ctxA.close();
    await ctxB.close();
  });
});

/**
 * RBAC E2E tests
 */
test.describe('Role-Based Access Control', () => {
  test('paralegal cannot see archive action', async ({ page }) => {
    await login(page, TEST_USERS.paralegal.email, TEST_USERS.paralegal.password);
    await page.goto('/cases');
    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      await rows.first().click();
      // Archive button should not be visible for paralegal
      await expect(page.getByRole('button', { name: /Archive/i })).not.toBeVisible();
    }
  });

  test('lawyer can see case workspace fully', async ({ page }) => {
    await login(page, TEST_USERS.lawyer.email, TEST_USERS.lawyer.password);
    await page.goto('/cases');
    const rows = page.locator('table tbody tr');
    if (await rows.count() > 0) {
      await rows.first().click();
      await expect(page.getByRole('button', { name: 'Overview' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Tasks' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Documents' })).toBeVisible();
    }
  });

  test('unauthenticated user is redirected to login', async ({ page }) => {
    // Clear all cookies to simulate unauthenticated state
    await page.context().clearCookies();
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/login/, { timeout: 5000 });
  });

  test('login page redirects authenticated user to dashboard', async ({ page }) => {
    await login(page, TEST_USERS.lawyer.email, TEST_USERS.lawyer.password);
    await page.goto('/login');
    await expect(page).toHaveURL(/dashboard/, { timeout: 5000 });
  });
});

/**
 * Command Palette E2E
 */
test.describe('Command Palette (⌘K)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_USERS.lawyer.email, TEST_USERS.lawyer.password);
  });

  test('opens with Ctrl+K', async ({ page }) => {
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder('Search cases, clients, documents…')).toBeVisible();
  });

  test('closes with Escape', async ({ page }) => {
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder('Search cases, clients, documents…')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByPlaceholder('Search cases, clients, documents…')).not.toBeVisible();
  });

  test('navigates to cases via command palette', async ({ page }) => {
    await page.keyboard.press('Control+k');
    await page.getByPlaceholder('Search cases, clients, documents…').fill('Cases');
    await page.getByText('Cases').first().click();
    await expect(page).toHaveURL(/cases/);
  });
});
