import { test, expect } from '@playwright/test';
import { AuthHelper } from '../fixtures/auth.helper';
import { InvoiceHelper } from '../fixtures/invoice.helper';

test.describe('CP01 - CP02: Etiqueta "Billing Holder"', () => {
  
  test('CP01 - Etiqueta "Billing Holder" en creación de factura', async ({ page }) => {

    const auth = new AuthHelper(page);
    await auth.loginAsAdmin();
    

    const helper = new InvoiceHelper(page);
    await helper.navigateToNewInvoice();
    

    const billingHolderLabel = page.locator('label:has-text("Billing Holder")');
    await expect(billingHolderLabel).toBeVisible();
    
    // NO existe "Financial Responsible" en ningún lugar
    const financialResponsible = page.locator('text=Financial Responsible');
    await expect(financialResponsible).toHaveCount(0);
  });

  test('CP02 - Consistencia de Billing Holder en toda la interfaz', async ({ page }) => {
    const auth = new AuthHelper(page);
    await auth.loginAsAdmin();
    
    const helper = new InvoiceHelper(page);
    await helper.navigateToNewInvoice();
    
    // label visible
    const label = page.locator('label:has-text("Billing Holder")');
    await expect(label).toBeVisible();
    
    // input asociado al label
    const labelFor = await label.getAttribute('for');
    if (labelFor) {
      const associatedInput = page.locator(`#${labelFor}, input[name="${labelFor}"]`);
      await expect(associatedInput).toBeVisible();
    }
    
    // placeholder si existe
    const container = page.locator('div:has(label:has-text("Billing Holder"))');
    const inputsInContainer = container.locator('input');
    const inputCount = await inputsInContainer.count();
    
    if (inputCount > 0) {
      for (let i = 0; i < inputCount; i++) {
        const placeholder = await inputsInContainer.nth(i).getAttribute('placeholder');
        if (placeholder) {
          expect(placeholder.toLowerCase()).not.toContain('financial');
        }
      }
    }
  });
});
