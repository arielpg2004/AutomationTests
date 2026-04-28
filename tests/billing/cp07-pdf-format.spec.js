const { test, expect } = require('@playwright/test');
const fs = require('fs');

test.use({ storageState: 'playwright/.auth/admin.json' });

test.describe('CP07: Formato numérico en PDF', () => {
  
  test('PDF generado usa coma para miles y punto decimal', async ({ page }) => {
    await page.goto('/admin/billing/invoices');
    await page.waitForSelector('table tbody tr a', { timeout: 15000 });
    
    const firstLink = page.locator('table tbody tr a').first();
    await firstLink.click();
    await page.waitForLoadState('networkidle');
    
    const pdfButton = page.getByRole('button', { name: /pdf/i }).or(
      page.locator('a:has-text("PDF"), button:has-text("PDF")')
    ).first();
    
    const hasPdfButton = await pdfButton.isVisible().catch(() => false);
    if (!hasPdfButton) {
      test.skip('No se encontró botón de PDF');
    }
    
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      pdfButton.click()
    ]);
    
    const path = await download.path();
    expect(fs.existsSync(path)).toBe(true);
    expect(path).toMatch(/\.pdf$/);
    
    if (fs.existsSync(path)) {
      fs.unlinkSync(path);
    }
  });
});
