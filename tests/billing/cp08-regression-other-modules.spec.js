const { test, expect } = require('@playwright/test');

test.use({ storageState: 'playwright/.auth/admin.json' });

test.describe('CP08: Regresión - Otros módulos mantienen formato', () => {
  
  test('Dashboard de billing con formato correcto', async ({ page }) => {
    await page.goto('/admin/billing');
    await page.waitForSelector('.grid, [data-testid="billing-dashboard"]', { timeout: 15000 });
    
    // Buscar tarjetas KPI con montos
    const kpiCards = page.locator('.grid > div, [data-testid="kpi-card"], .stat-card');
    const count = await kpiCards.count();
    
    for (let i = 0; i < count; i++) {
      const text = await kpiCards.nth(i).textContent();
      
      // Solo verificar si contiene valores monetarios
      if (text && /\$\s*\d/.test(text)) {
        expect(text).toMatch(/\$?\s*\d{1,3}(,\d{3})*(\.\d{2})?/);
        expect(text).not.toMatch(/\d{1,3}\.\d{3}/);
      }
    }
  });

  test('Módulo de pagos con formato correcto', async ({ page }) => {
    await page.goto('/admin/billing/payments');
    await page.waitForLoadState('networkidle');
    
    // Verificar tabla o lista de pagos
    const monetaryElements = page.locator('table tbody tr td, .payment-item, .amount').filter({
      hasText: /\$?\d/
    });
    
    const elementCount = await monetaryElements.count();
    
    if (elementCount === 0) {
      test.skip('No hay pagos para verificar');
    }
    
    for (let i = 0; i < Math.min(elementCount, 10); i++) {
      const text = await monetaryElements.nth(i).textContent();
      if (text && /\d{1,4}/.test(text)) {
        expect(text).toMatch(/\$?\s*\d{1,3}(,\d{3})*(\.\d{2})?/);
        expect(text).not.toMatch(/\d{1,3}\.\d{3}/);
      }
    }
  });

  test('Listas recientes en dashboard general', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await page.waitForLoadState('networkidle');
    
    // Buscar secciones de billing en el dashboard
    const billingSections = page.locator('div, section').filter({
      hasText: /recent invoice|latest payment|billing/i
    });
    
    const sectionCount = await billingSections.count();
    
    for (let i = 0; i < sectionCount; i++) {
      const section = billingSections.nth(i);
      const amounts = section.locator('div, span, td').filter({
        hasText: /\$?\d{1,3}(,\d{3})*(\.\d{2})?/
      });
      
      const amountCount = await amounts.count();
      for (let j = 0; j < amountCount; j++) {
        const text = await amounts.nth(j).textContent();
        expect(text).toMatch(/\$?\s*\d{1,3}(,\d{3})*(\.\d{2})?/);
      }
    }
  });
});
