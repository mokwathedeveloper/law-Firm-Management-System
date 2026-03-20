import { test, expect } from '@playwright/test';
import { login, logout, TEST_USERS, uniqueName } from '../helpers/auth';

/**
 * E2E Flow 1: Login → Create Client → Create Case
 */
test.describe('Flow 1: Login → Create Client → Create Case', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_USERS.lawyer.email, TEST_USERS.lawyer.password);
  });

  test('lawyer can log in and reach dashboard', async ({ page }) => {
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByText('Dashboard')).toBeVisible();
    await expect(page.getByText('Active Cases')).toBeVisible();
  });

  test('dashboard shows stat cards', async ({ page }) => {
    await expect(page.getByText('Active Cases')).toBeVisible();
    await expect(page.getByText('Upcoming Hearings')).toBeVisible();
    await expect(page.getByText('Pending Tasks')).toBeVisible();
  });

  test('create a new client', async ({ page }) => {
    const clientName = uniqueName('Client');
    await page.goto('/clients');
    await page.getByRole('button', { name: 'New Client' }).click();
    await page.getByPlaceholder('Full Name *').fill(clientName);
    await page.getByPlaceholder('Email').fill(`${clientName.toLowerCase()}@test.com`);
    await page.getByPlaceholder('Phone').fill('+254700000000');
    await page.getByRole('button', { name: 'Save Client' }).click();
    await expect(page.getByText(clientName)).toBeVisible({ timeout: 5000 });
  });

  test('create a new case', async ({ page }) => {
    const caseTitle = uniqueName('Case');
    await page.goto('/cases');
    await page.getByRole('button', { name: 'New Case' }).click();

    // Fill case form (assumes modal/dialog)
    await page.getByLabel('Title').fill(caseTitle);
    await page.getByLabel('Case Number').fill(`CASE-${Date.now()}`);
    await page.getByLabel('Court').fill('High Court Nairobi');
    await page.getByRole('button', { name: 'Create Case' }).click();

    await expect(page.getByText(caseTitle)).toBeVisible({ timeout: 5000 });
  });
});
