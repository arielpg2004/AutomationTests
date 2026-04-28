import { Page } from '@playwright/test';

export async function loginAsStaff(page: Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'facokis630@duoley.com');
  await page.fill('input[name="password"]', 'Reception123');
  await page.click('button[type="submit"]');
  await page.waitForURL('/staff/dashboard');
}

export async function loginAsSupervisor(page: Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'wa9mm@deltajohnsons.com');
  await page.fill('input[name="password"]', 'Perez1234');
  await page.click('button[type="submit"]');
  await page.waitForURL('/admin/dashboard');
}