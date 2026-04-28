const { test, expect } = require('@playwright/test');

test.use({ storageState: 'playwright/.auth/admin.json' });

test.describe('CP06: Formato en detalle de factura', () => {
  
  test('Todos los valores monetarios con formato correcto', async ({ page }) => {
    // Navegar al listado y entrar al primer detalle
    await page.goto('/admin/billing/invoices');
    await page.waitForSelector('table tbody tr a, [data-testid="invoice-link"]', { timeout: 15000 });
    
    const firstLink = page.locator('table tbody tr a, [data-testid="invoice-link"]').first();
    await firstLink.click();
    
    await page.waitForLoadState('networkidle');
    
    // Regex para formato correcto: $X,XXX.XX
    const correctFormat = /\$?\s*\d{1,3}(,\d{3})*(\.\d{2})?/;
    const wrongFormat = /\d{1,3}\.\d{3}(,\d{2})?/; // 1.234,56 formato europeo
    
    // Verificar secciones comunes
    const monetarySections = [
      'subtotal',
      'tax',
      'total',
      'balance',
      'amount paid',
      'discount'
    ];
    
    for (const section of monetarySections) {
      const locator = page.getByText(new RegExp(section, 'i')).locator('xpath=..');
      const text = await locator.textContent().catch(() => null);
      
      if (text && /\d/.test(text)) {
        expect(text).toMatch(correctFormat);
        expect(text).not.toMatch(wrongFormat);
      }
    }
    
    // Verificar items de línea
    const lineItems = page.locator('table tbody tr, .line-item');
    const itemCount = await lineItems.count();
    
    for (let i = 0; i < itemCount; i++) {
      const itemText = await lineItems.nth(i).textContent();
      if (itemText && /\d/.test(itemText)) {
        expect(itemText).toMatch(correctFormat);
        expect(itemText).not.toMatch(wrongFormat);
      }
    }
  });
});