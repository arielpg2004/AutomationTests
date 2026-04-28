# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: billing\cp01-cp02-label.spec.js >> CP01 - CP02: Etiqueta "Billing Holder" >> CP02 - Consistencia de Billing Holder en toda la interfaz
- Location: tests\billing\cp01-cp02-label.spec.js:25:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForLoadState: Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - complementary [ref=e3]:
      - generic [ref=e5]:
        - img [ref=e7]
        - generic [ref=e12]:
          - heading "Little Buddy" [level=1] [ref=e13]
          - paragraph [ref=e14]: Care Platform
      - button [ref=e15]:
        - img [ref=e16]
      - generic [ref=e18]:
        - paragraph [ref=e19]: Your Role
        - paragraph [ref=e20]: School Administrator
        - paragraph [ref=e21]: Manage school operations
      - generic [ref=e23]:
        - img [ref=e24]
        - generic [ref=e29]:
          - generic [ref=e30]: Ariel
          - generic [ref=e31]: School Administrator
      - navigation [ref=e32]:
        - link "Dashboard" [ref=e34] [cursor=pointer]:
          - /url: /admin
          - generic [ref=e35]:
            - img [ref=e36]
            - generic [ref=e41]: Dashboard
        - link "Children" [ref=e43] [cursor=pointer]:
          - /url: /admin/children
          - generic [ref=e44]:
            - img [ref=e45]
            - generic [ref=e50]: Children
        - link "Families" [ref=e52] [cursor=pointer]:
          - /url: /admin/families
          - generic [ref=e53]:
            - img [ref=e54]
            - generic [ref=e57]: Families
        - link "Classrooms" [ref=e59] [cursor=pointer]:
          - /url: /admin/classrooms
          - generic [ref=e60]:
            - img [ref=e61]
            - generic [ref=e64]: Classrooms
        - link "Staff Ratios" [ref=e66] [cursor=pointer]:
          - /url: /admin/staff-ratios
          - generic [ref=e67]:
            - img [ref=e68]
            - generic [ref=e72]: Staff Ratios
        - link "Staff Management" [ref=e74] [cursor=pointer]:
          - /url: /admin/staff-management
          - generic [ref=e75]:
            - img [ref=e76]
            - generic [ref=e80]: Staff Management
        - link "Attendance" [ref=e82] [cursor=pointer]:
          - /url: /admin/attendance
          - generic [ref=e83]:
            - img [ref=e84]
            - generic [ref=e87]: Attendance
        - link "Incidents" [ref=e89] [cursor=pointer]:
          - /url: /admin/incidents
          - generic [ref=e90]:
            - img [ref=e91]
            - generic [ref=e93]: Incidents
        - link "Events" [ref=e95] [cursor=pointer]:
          - /url: /admin/events
          - generic [ref=e96]:
            - img [ref=e97]
            - generic [ref=e99]: Events
        - link "Activities" [ref=e101] [cursor=pointer]:
          - /url: /admin/activities
          - generic [ref=e102]:
            - img [ref=e103]
            - generic [ref=e107]: Activities
        - generic [ref=e108]:
          - link "Billing" [ref=e109] [cursor=pointer]:
            - /url: /admin/billing
            - generic [ref=e110]:
              - img [ref=e111]
              - generic [ref=e113]: Billing
            - img [ref=e114]
          - generic [ref=e116]:
            - link "Overview" [ref=e117] [cursor=pointer]:
              - /url: /admin/billing
              - img [ref=e118]
              - generic [ref=e123]: Overview
            - link "Invoices" [ref=e124] [cursor=pointer]:
              - /url: /admin/billing/invoices
              - img [ref=e125]
              - generic [ref=e128]: Invoices
            - link "Payments" [ref=e129] [cursor=pointer]:
              - /url: /admin/billing/payments
              - img [ref=e130]
              - generic [ref=e132]: Payments
            - link "Charges" [ref=e133] [cursor=pointer]:
              - /url: /admin/billing/charges
              - img [ref=e134]
              - generic [ref=e137]: Charges
            - link "Products & Services" [ref=e138] [cursor=pointer]:
              - /url: /admin/billing/products
              - img [ref=e139]
              - generic [ref=e143]: Products & Services
        - link "Reports" [ref=e145] [cursor=pointer]:
          - /url: /admin/reports
          - generic [ref=e146]:
            - img [ref=e147]
            - generic [ref=e149]: Reports
        - link "Calendar" [ref=e151] [cursor=pointer]:
          - /url: /admin/calendar
          - generic [ref=e152]:
            - img [ref=e153]
            - generic [ref=e155]: Calendar
        - link "Settings" [ref=e157] [cursor=pointer]:
          - /url: /admin/settings
          - generic [ref=e158]:
            - img [ref=e159]
            - generic [ref=e162]: Settings
      - generic [ref=e164]:
        - generic [ref=e165]: W
        - generic [ref=e166]:
          - paragraph [ref=e167]: Admin Perez
          - button "Sign out" [ref=e168]:
            - img [ref=e169]
            - generic [ref=e172]: Sign out
    - generic [ref=e173]:
      - banner [ref=e174]:
        - heading "Dashboard" [level=1] [ref=e176]
        - generic [ref=e177]:
          - button [ref=e178]:
            - img [ref=e179]
          - generic [ref=e183] [cursor=pointer]: W
      - main [ref=e184]:
        - generic [ref=e185]:
          - generic [ref=e186]:
            - generic [ref=e187]:
              - link [ref=e188] [cursor=pointer]:
                - /url: /admin/billing/invoices
                - img [ref=e189]
              - generic [ref=e191]:
                - heading "Create Invoice" [level=1] [ref=e192]
                - paragraph [ref=e193]: Generate a new invoice for a child and billing holder
            - generic [ref=e194]:
              - link "Cancel" [ref=e195] [cursor=pointer]:
                - /url: /admin/billing/invoices
                - img [ref=e196]
                - text: Cancel
              - button "Create Invoice" [disabled] [ref=e199]:
                - img [ref=e200]
                - text: Create Invoice
          - generic [ref=e204]:
            - generic [ref=e205]:
              - generic [ref=e206]:
                - heading "Basic Information" [level=2] [ref=e207]
                - generic [ref=e208]:
                  - generic [ref=e209]:
                    - generic [ref=e210]: Child *
                    - generic [ref=e212]:
                      - img [ref=e214]
                      - textbox "Search for a child..." [ref=e217]
                      - button [ref=e218]:
                        - img [ref=e219]
                  - generic [ref=e221]:
                    - generic [ref=e222]: Resolved Family *
                    - generic [ref=e223]: Select a child first to resolve the active family.
                  - generic [ref=e224]:
                    - generic [ref=e225]: Billing Holder *
                    - generic [ref=e226]: Select a child first to resolve the billing holder.
                  - generic [ref=e227]:
                    - generic [ref=e228]: Issue Date *
                    - textbox [ref=e229]: 2026-04-27
                  - generic [ref=e230]:
                    - generic [ref=e231]: Due Date *
                    - textbox [ref=e232]: 2026-05-12
                  - generic [ref=e233]:
                    - generic [ref=e234]: Notes
                    - textbox "Additional notes..." [ref=e235]
                    - paragraph [ref=e236]: Recurring details are automatically appended by the system upon creation.
              - generic [ref=e238]:
                - generic [ref=e239]:
                  - generic [ref=e240]:
                    - heading "Invoice Items" [level=3] [ref=e241]
                    - button "Sync Products" [ref=e242]:
                      - img [ref=e243]
                      - generic [ref=e248]: Sync Products
                  - button "Add Item" [ref=e249]:
                    - img [ref=e250]
                    - text: Add Item
                - generic [ref=e251]:
                  - img [ref=e252]
                  - paragraph [ref=e256]: No items added yet
                  - button "Add First Item" [ref=e257]:
                    - img [ref=e258]
                    - text: Add First Item
            - generic [ref=e261]:
              - generic [ref=e262]:
                - heading "Invoice Summary" [level=3] [ref=e263]
                - paragraph [ref=e264]: Calculated breakdown
              - generic [ref=e265]:
                - generic [ref=e267]:
                  - generic [ref=e268]: Total Amount Due
                  - generic [ref=e269]: $0.00
                - paragraph [ref=e271]:
                  - text: 💡
                  - strong [ref=e272]: "Tip:"
                  - text: Review all details before creating.
    - region "Notifications alt+T"
  - alert [ref=e273]
```

# Test source

```ts
  1  | const { expect } = require('@playwright/test');
  2  | 
  3  | class InvoiceHelper {
  4  |   constructor(page) {
  5  |     this.page = page;
  6  |   }
  7  | 
  8  |   async navigateToNewInvoice() {
  9  |     await this.page.goto('/admin/billing/invoices/new');
> 10 |     await this.page.waitForLoadState('networkidle');
     |                     ^ Error: page.waitForLoadState: Test timeout of 30000ms exceeded.
  11 |     
  12 |     // Esperar que aparezca el input de búsqueda de niño
  13 |     await this.page.waitForSelector('input[placeholder="Search for a child..."]', {
  14 |       state: 'visible',
  15 |       timeout: 20000
  16 |     });
  17 |   }
  18 | 
  19 |   async selectChild(childName = 'John Doe') {
  20 |     // Input exacto según tu DOM
  21 |     const searchInput = this.page.locator('input[placeholder="Search for a child..."]');
  22 |     await searchInput.fill(childName);
  23 |     
  24 |     // Esperar que aparezcan las sugerencias (dropdown)
  25 |     await this.page.waitForTimeout(1500);
  26 |     
  27 |     // Seleccionar el primer match del dropdown
  28 |     // Según tu DOM, las opciones aparecen como texto plano en un contenedor
  29 |     const option = this.page.locator('div, li, span', {
  30 |       hasText: childName
  31 |     }).first();
  32 |     
  33 |     if (await option.isVisible().catch(() => false)) {
  34 |       await option.click();
  35 |     } else {
  36 |       // Fallback: presionar Enter si es un autocomplete
  37 |       await searchInput.press('Enter');
  38 |     }
  39 |     
  40 |     // Esperar que se resuelva el Billing Holder
  41 |     await this.page.waitForFunction(() => {
  42 |       const billingText = document.body.innerText;
  43 |       return billingText.includes('Billing Holder') && 
  44 |              !billingText.includes('Select a child first to resolve the billing holder');
  45 |     }, { timeout: 10000 });
  46 |   }
  47 | 
  48 |   async addItem({ quantity = '1', unitPrice, description = 'Test item' }) {
  49 |     // Buscar el botón correcto según si ya hay items o no
  50 |     const addItemBtn = this.page.getByRole('button', { name: /Add Item/i }).first();
  51 |     const addFirstItemBtn = this.page.getByRole('button', { name: /Add First Item/i }).first();
  52 |     
  53 |     let btn;
  54 |     if (await addItemBtn.isVisible().catch(() => false)) {
  55 |       btn = addItemBtn;
  56 |     } else if (await addFirstItemBtn.isVisible().catch(() => false)) {
  57 |       btn = addFirstItemBtn;
  58 |     } else {
  59 |       throw new Error('No se encontró botón para agregar item');
  60 |     }
  61 |     
  62 |     await btn.click();
  63 |     
  64 |     // Esperar que aparezcan los inputs del item
  65 |     await this.page.waitForTimeout(1000);
  66 |     
  67 |     // Buscar inputs de precio y cantidad (ajusta según tu DOM real)
  68 |     const priceInput = this.page.locator('input[type="number"], input[placeholder*="price" i], input[name*="price"]').first();
  69 |     const qtyInput = this.page.locator('input[type="number"]').nth(1); // Segundo input number
  70 |     
  71 |     await priceInput.fill(unitPrice);
  72 |     await priceInput.blur();
  73 |     
  74 |     await qtyInput.fill(quantity);
  75 |     await qtyInput.blur();
  76 |     
  77 |     await this.page.waitForTimeout(500);
  78 |   }
  79 | 
  80 |   async getTotalAmount() {
  81 |     // Buscar el total en el resumen
  82 |     const totalLocator = this.page.locator('text=/Total\\s*Amount/i').locator('xpath=..').or(
  83 |       this.page.locator('.text-2xl.font-black')
  84 |     ).first();
  85 |     
  86 |     return await totalLocator.textContent();
  87 |   }
  88 | 
  89 |   async saveInvoice() {
  90 |     await this.page.getByRole('button', { name: /Create Invoice/i }).click();
  91 |     await this.page.waitForURL(/\/admin\/billing\/invoices\/[a-f0-9-]+/, { timeout: 10000 });
  92 |     
  93 |     const url = this.page.url();
  94 |     const match = url.match(/\/admin\/billing\/invoices\/([a-f0-9-]+)/);
  95 |     return match ? match[1] : null;
  96 |   }
  97 | }
  98 | 
  99 | module.exports = { InvoiceHelper };
```