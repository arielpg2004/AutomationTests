const { test, expect } = require('@playwright/test');
const { InvoiceHelper } = require('../fixtures/invoice.helper');
const { AuthHelper } = require('../fixtures/auth.helper');



test.describe('CP03 - CP04: Formato numérico en creación de factura', () => {
  
  test('CP03 - Formato de precios al perder foco', async ({ page }) => {
        const auth = new AuthHelper(page);
    await auth.loginAsAdmin();
    const helper = new InvoiceHelper(page);
    await helper.navigateToNewInvoice();
    await helper.selectChild('Andres Hernandez');
    
    await helper.addItem({ unitPrice: '1500.50', description = 'Matrícula' });
    
    const priceInput = page.locator('input[name*="price"], input[placeholder*="price" i]').first();
    await expect(priceInput).toHaveValue('1,500.50');
    
    // Probar con valor grande
    await priceInput.fill('1000000.99');
    await priceInput.blur();
    await expect(priceInput).toHaveValue('1,000,000.99');
  });

  test('CP04 - Totales calculados con formato correcto', async ({ page }) => {
    const helper = new InvoiceHelper(page);
    await helper.navigateToNewInvoice();
    await helper.selectChild('John Doe');
    
    // Agregar item: 2 x 1,000,000.99 = 2,000,001.98
    await helper.addItem({ quantity: '2', unitPrice: '1000000.99' });
    
    const totalText = await helper.getTotalAmount();
    
    // Validar formato con regex
    expect(totalText).toMatch(/\$?\s*2,000,001\.98/);
    expect(totalText).not.toMatch(/\d{1,3}\.\d{3}/); // No punto como separador de miles
  });
});