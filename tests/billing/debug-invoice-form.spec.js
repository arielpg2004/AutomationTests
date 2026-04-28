const { test } = require('@playwright/test');
const { AuthHelper } = require('../fixtures/auth.helper');

test('debug current invoice page', async ({ page }) => {
  const auth = new AuthHelper(page);
  await auth.loginAsAdmin();
  
  await page.goto('/admin/billing/invoices/new');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  
  // Screenshot
  await page.screenshot({ path: 'debug-invoice-current.png', fullPage: true });
  
  console.log('URL:', page.url());
  console.log('Title:', await page.title());
  
  // Buscar "Create Invoice" button
  const createInvoiceBtn = page.getByRole('button', { name: /Create Invoice/i });
  console.log('Create Invoice button visible:', await createInvoiceBtn.isVisible().catch(() => false));
  
  // Body text
  const bodyText = await page.locator('body').textContent();
  console.log('Body text (500 chars):', bodyText?.substring(0, 500));
  
  // Todos los inputs
  const inputs = page.locator('input');
  console.log(`\nTotal inputs: ${await inputs.count()}`);
  for (let i = 0; i < await inputs.count(); i++) {
    const el = inputs.nth(i);
    const visible = await el.isVisible();
    const ph = await el.getAttribute('placeholder');
    const type = await el.getAttribute('type');
    console.log(`  [${i}] visible=${visible} type=${type} placeholder="${ph}"`);
  }
  
  // Todos los botones
  const buttons = page.locator('button:visible');
  console.log(`\nVisible buttons: ${await buttons.count()}`);
  for (let i = 0; i < await buttons.count(); i++) {
    const text = await buttons.nth(i).textContent();
    console.log(`  [${i}] "${text?.trim()}"`);
  }
});