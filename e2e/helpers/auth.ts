import { Page } from '@playwright/test';

export const TEST_USERS = {
  admin:     { email: process.env.E2E_ADMIN_EMAIL    || 'admin@testfirm.com',    password: process.env.E2E_ADMIN_PASS    || 'TestPass123!' },
  lawyer:    { email: process.env.E2E_LAWYER_EMAIL   || 'lawyer@testfirm.com',   password: process.env.E2E_LAWYER_PASS   || 'TestPass123!' },
  paralegal: { email: process.env.E2E_PARA_EMAIL     || 'para@testfirm.com',     password: process.env.E2E_PARA_PASS     || 'TestPass123!' },
  tenantB:   { email: process.env.E2E_TENANT_B_EMAIL || 'user@otherfirm.com',    password: process.env.E2E_TENANT_B_PASS || 'TestPass123!' },
};

export async function login(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByPlaceholder('you@lawfirm.com').fill(email);
  await page.getByPlaceholder('••••••••').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('**/dashboard', { timeout: 10000 });
}

export async function logout(page: Page) {
  // Navigate to settings and sign out (or clear cookies)
  await page.context().clearCookies();
  await page.goto('/login');
}

export function uniqueName(prefix: string) {
  return `${prefix}-${Date.now()}`;
}
