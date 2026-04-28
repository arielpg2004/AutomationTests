const { test, expect } = require('@playwright/test');

test('debug login page', async ({ page }) => {
  const baseURL = process.env.BASE_URL || 'http://localhost:3000';
  await page.goto(`${baseURL}/login`);
  
  console.log('=== DEBUG LOGIN PAGE ===');
  console.log('URL:', page.url());
  console.log('Title:', await page.title());
  
  // Screenshot
  await page.screenshot({ path: 'debug-login.png', fullPage: true });
  
  // Listar todos los inputs
  const inputs = page.locator('input');
  const inputCount = await inputs.count();
  console.log(`\nFound ${inputCount} inputs:`);
  
  for (let i = 0; i < inputCount; i++) {
    const input = inputs.nth(i);
    console.log(`  [${i}] type="${await input.getAttribute('type')}" name="${await input.getAttribute('name')}" placeholder="${await input.getAttribute('placeholder')}" id="${await input.getAttribute('id')}"`);
  }
  
  // Listar todos los buttons
  const buttons = page.locator('button');
  const buttonCount = await buttons.count();
  console.log(`\nFound ${buttonCount} buttons:`);
  
  for (let i = 0; i < buttonCount; i++) {
    const btn = buttons.nth(i);
    console.log(`  [${i}] text="${await btn.textContent()}" type="${await btn.getAttribute('type')}"`);
  }
  
  // Listar todos los headings
  const headings = page.locator('h1, h2, h3, h4, h5, h6');
  const headingCount = await headings.count();
  console.log(`\nFound ${headingCount} headings:`);
  
  for (let i = 0; i < headingCount; i++) {
    console.log(`  [${i}] "${await headings.nth(i).textContent()}"`);
  }
});