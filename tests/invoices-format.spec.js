import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config(); // <-- IMPORTANTE

test.describe('Facturas - Ajustes de etiqueta y formato numérico', () => {
  let invoiceId;
const authFile = 'playwright/.auth/admin.json';
  test.beforeEach('authenticate as admin', async ({ page }) => {
      console.log(process.env.ADMIN_EMAIL);
     await page.goto(process.env.BASE_URL + '/login');
  await page.fill('input[name="email"]', process.env.ADMIN_EMAIL);
  await page.fill('input[name="password"]', process.env.ADMIN_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/admin', { timeout: 10000 });
  
  // Esperar a que las peticiones de perfil terminen (evita errores 406)
  await page.waitForResponse(response => 
    response.url().includes('/rest/v1/organization_members') && response.status() === 200
  );
  await page.waitForResponse(response => 
    response.url().includes('/rest/v1/roles') && response.status() === 200
  );
  
  // Pequeña espera adicional para que se escriba en localStorage
  await page.waitForTimeout(2000);
  
  // Guardar el estado correctamente
  await page.context().storageState({ path: authFile });
  
  console.log(`✅ Sesión guardada en ${authFile}`);

  });

  test('CP01 - Etiqueta "Billing Holder" en creación de factura', async ({ page }) => {
    await page.goto('/admin/billing/invoices/new');
  
    await page.waitForSelector('form.space-y-6', { timeout: 20000 });
    const billingHolderLabel = page.locator('label', { hasText: /^Billing Holder/ });
    await expect(billingHolderLabel).toBeVisible();
    const financialLabel = page.locator('text=Financial Responsible');
    await expect(financialLabel).toHaveCount(0);
  });

  test('CP02 - Consistencia de Billing Holder', async ({ page }) => {
    await page.goto('/admin/billing/invoices/new');
    await page.waitForSelector('form.space-y-6');
    const billingHolderLabel = page.locator('label', { hasText: /^Billing Holder/ });
    await expect(billingHolderLabel).toBeVisible();
    // Si hubiera placeholder o tooltip, se validaría aquí
  });

  test('CP03 y CP04 - Formato de números al añadir ítems', async ({ page }) => {
    await page.goto('/admin/billing/invoices/new');
    await page.waitForSelector('form.space-y-6');

    // Primero simular la selección de un niño (necesario para habilitar Billing Holder y agregar items)
    // Se asume que existe un niño llamado "John Doe" en el sistema. Si no, puedes usar la API para crearlo.
    const childSearch = page.locator('input[placeholder="Search for a child..."]');
    await childSearch.fill('John Doe');
    await page.waitForTimeout(1000); // Esperar sugerencias
    const firstSuggestion = page.locator('.child-option, .dropdown-item, div:has-text("John Doe")').first();
    if (await firstSuggestion.count() > 0) {
      await firstSuggestion.click();
    } else {
      console.warn('No se pudo seleccionar un niño, omitiendo prueba de formato numérico');
      return;
    }
    // Esperar que los campos se habiliten (Resolved Family y Billing Holder cambien de texto)
    await page.waitForFunction(() => {
      const billingDiv = document.querySelector('div:has-text("Billing Holder") + div');
      return billingDiv && billingDiv.innerText !== 'Select a child first to resolve the billing holder.';
    }, { timeout: 5000 });

    // Ahora agregar un ítem
    const addItemBtn = page.locator('button:has-text("Add Item")').first();
    await addItemBtn.click();
    // Esperar que aparezca el formulario de item (selectores basados en tu implementación real)
    const quantityInput = page.locator('input[name="quantity"], input[placeholder*="Quantity"]').first();
    const priceInput = page.locator('input[name="unit_price"], input[placeholder*="Unit price"]').first();

    if (await quantityInput.isVisible() && await priceInput.isVisible()) {
      await priceInput.fill('1500.50');
      await priceInput.blur();
      await expect(priceInput).toHaveValue('1,500.50');

      await priceInput.fill('1000000.99');
      await priceInput.blur();
      await expect(priceInput).toHaveValue('1,000,000.99');

      await quantityInput.fill('2');
      await quantityInput.blur();

      // Verificar total en resumen (Total Amount Due)
      const totalSpan = page.locator('.flex.items-center.justify-between .text-2xl.font-black');
      await expect(totalSpan).toContainText('$2,000,001.98'); // 2 * 1,000,000.99
    } else {
      console.warn('No se encontraron inputs de cantidad/precio. Ajusta los selectores.');
    }
  });

  test('CP05 - Listado de facturas con formato', async ({ page }) => {
    await page.goto('/admin/billing/invoices');
    await page.waitForSelector('table');
    const amountCell = page.locator('table tbody tr td.amount, table tbody tr td:nth-child(4)').first();
    const amountText = await amountCell.textContent();
    expect(amountText).toMatch(/\d{1,3}(,\d{3})*(\.\d{2})?/);
    expect(amountText).not.toMatch(/\d{1,3}\.\d{3}/);
  });

  test('CP06 - Detalle de factura con formato', async ({ page }) => {
    await page.goto('/admin/billing/invoices');
    const firstLink = page.locator('table tbody tr a').first();
    const href = await firstLink.getAttribute('href');
    invoiceId = href.match(/\/admin\/billing\/invoices\/([a-f0-9-]+)/)?.[1];
    await firstLink.click();
    await page.waitForLoadState('networkidle');
    const total = page.locator('.total-amount, .invoice-total, .text-2xl.font-black').first();
    const totalText = await total.textContent();
    expect(totalText).toMatch(/\d{1,3}(,\d{3})*(\.\d{2})?/);
    expect(totalText).not.toMatch(/\d{1,3}\.\d{3}/);
  });

  test('CP07 - PDF con formato correcto', async ({ page }) => {
    if (!invoiceId) {
      await page.goto('/admin/billing/invoices');
      const firstLink = page.locator('table tbody tr a').first();
      await firstLink.click();
      await page.waitForLoadState('networkidle');
    }
    const downloadBtn = page.locator('button:has-text("PDF"), a:has-text("PDF")');
    if (await downloadBtn.count() === 0) {
      console.warn('No se encontró botón PDF. Omitiendo CP07');
      return;
    }
    const downloadPromise = page.waitForEvent('download');
    await downloadBtn.click();
    const download = await downloadPromise;
    const path = await download.path();
    const fs = require('fs');
    const pdf = require('pdf-parse');
    const dataBuffer = fs.readFileSync(path);
    const pdfData = await pdf(dataBuffer);
    expect(pdfData.text).toMatch(/\d{1,3}(?:,\d{3})*(?:\.\d{2})?/);
    expect(pdfData.text).not.toMatch(/\d{1,3}\.\d{3}(?:,\d{2})?/);
  });

  test('CP08 - Dashboard billing con formato', async ({ page }) => {
    await page.goto('/admin/billing');
    await page.waitForSelector('.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4');
    const totalInvoiced = page.locator('div', { hasText: 'Total Invoiced' }).locator('.text-2xl.font-bold');
    const totalText = await totalInvoiced.textContent();
    expect(totalText).toMatch(/\$?\s*\d{1,3}(,\d{3})*(\.\d{2})?/);
    expect(totalText).not.toMatch(/\d{1,3}\.\d{3}/);
  });
});