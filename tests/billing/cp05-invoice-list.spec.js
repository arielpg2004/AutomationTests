const { test, expect } = require('@playwright/test');

test.use({ storageState: 'playwright/.auth/admin.json' });

test.describe('CP05: Formato en listado de facturas', () => {
  
  test('Montos con separador de miles y punto decimal', async ({ page }) => {
    await page.goto('/admin/billing/invoices');
    await page.waitForSelector('table, [data-testid="invoices-list"]', { timeout: 15000 });
    
    // Intentar encontrar tabla o lista
    const table = page.locator('table').first();
    const list = page.locator('[data-testid="invoices-list"], .invoice-list').first();
    
    let amountCells;
    if (await table.isVisible().catch(() => false)) {
      amountCells = table.locator('tbody tr td').filter({
        hasText: /^\$?\d{1,3}(,\d{3})*(\.\d{2})?$/
      });
    } else {
      amountCells = list.locator('div, span').filter({
        hasText: /^\$?\d{1,3}(,\d{3})*(\.\d{2})?$/
      });
    }
    
    // Verificar que hay al menos un monto formateado
    const count = await amountCells.count();
    expect(count).toBeGreaterThan(0);
    
    // Verificar que ninguno usa formato incorrecto
    const allCells = page.locator('table tbody tr td, .invoice-list div, .invoice-list span');
    const allCount = await allCells.count();
    
    for (let i = 0; i < allCount; i++) {
      const text = await allCells.nth(i).textContent();
      if (text && /\d/.test(text)) {
        // Si contiene números, no debe tener punto como separador de miles
        expect(text).not.toMatch(/\d{1,3}\.\d{3}(,\d{2})?/);
      }
    }
  });
});
