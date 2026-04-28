const { expect } = require('@playwright/test');

class InvoiceHelper {
  constructor(page) {
    this.page = page;
  }

  async navigateToNewInvoice() {
    await this.page.goto('/admin/billing/invoices/new');
    await this.page.waitForLoadState('networkidle');
    
    // Esperar que aparezca el input de búsqueda de niño
    await this.page.waitForSelector('input[placeholder="Search for a child..."]', {
      state: 'visible',
      timeout: 20000
    });
  }

  async selectChild(childName = 'John Doe') {
    // Input exacto según tu DOM
    const searchInput = this.page.locator('input[placeholder="Search for a child..."]');
    await searchInput.fill(childName);
    
    // Esperar que aparezcan las sugerencias (dropdown)
    await this.page.waitForTimeout(1500);
    
    // Seleccionar el primer match del dropdown
    // Según tu DOM, las opciones aparecen como texto plano en un contenedor
    const option = this.page.locator('div, li, span', {
      hasText: childName
    }).first();
    
    if (await option.isVisible().catch(() => false)) {
      await option.click();
    } else {
      // Fallback: presionar Enter si es un autocomplete
      await searchInput.press('Enter');
    }
    
    // Esperar que se resuelva el Billing Holder
    await this.page.waitForFunction(() => {
      const billingText = document.body.innerText;
      return billingText.includes('Billing Holder') && 
             !billingText.includes('Select a child first to resolve the billing holder');
    }, { timeout: 10000 });
  }

  async addItem({ quantity = '1', unitPrice, description = 'Test item' }) {
    // Buscar el botón correcto según si ya hay items o no
    const addItemBtn = this.page.getByRole('button', { name: /Add Item/i }).first();
    const addFirstItemBtn = this.page.getByRole('button', { name: /Add First Item/i }).first();
    
    let btn;
    if (await addItemBtn.isVisible().catch(() => false)) {
      btn = addItemBtn;
    } else if (await addFirstItemBtn.isVisible().catch(() => false)) {
      btn = addFirstItemBtn;
    } else {
      throw new Error('No se encontró botón para agregar item');
    }
    
    await btn.click();
    
    // Esperar que aparezcan los inputs del item
    await this.page.waitForTimeout(1000);
    
    // Buscar inputs de precio y cantidad (ajusta según tu DOM real)
    const priceInput = this.page.locator('input[type="number"], input[placeholder*="price" i], input[name*="price"]').first();
    const qtyInput = this.page.locator('input[type="number"]').nth(1); // Segundo input number
    
    await priceInput.fill(unitPrice);
    await priceInput.blur();
    
    await qtyInput.fill(quantity);
    await qtyInput.blur();
    
    await this.page.waitForTimeout(500);
  }

  async getTotalAmount() {
    // Buscar el total en el resumen
    const totalLocator = this.page.locator('text=/Total\\s*Amount/i').locator('xpath=..').or(
      this.page.locator('.text-2xl.font-black')
    ).first();
    
    return await totalLocator.textContent();
  }

  async saveInvoice() {
    await this.page.getByRole('button', { name: /Create Invoice/i }).click();
    await this.page.waitForURL(/\/admin\/billing\/invoices\/[a-f0-9-]+/, { timeout: 10000 });
    
    const url = this.page.url();
    const match = url.match(/\/admin\/billing\/invoices\/([a-f0-9-]+)/);
    return match ? match[1] : null;
  }
}

module.exports = { InvoiceHelper };