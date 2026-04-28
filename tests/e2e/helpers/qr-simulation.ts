import { Page } from '@playwright/test';

export async function simulateQRScan(page: Page, token: string) {
  await page.evaluate((t) => {
       if (window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('qr-scanned', { detail: t }));
    }

  }, token);
}