export class BillingDashboardPage {
  constructor(page) {
    this.page = page;

    // KPI cards
    this.totalInvoiced = page.locator('div.bg-white.rounded-lg.border.border-gray-200.p-6', { hasText: 'Total Invoiced' }).locator('.text-2xl.font-bold');
    this.totalCollected = page.locator('div.bg-white.rounded-lg.border.border-gray-200.p-6', { hasText: 'Total Collected' }).locator('.text-2xl.font-bold');
    this.pendingAmount = page.locator('div.bg-white.rounded-lg.border.border-gray-200.p-6', { hasText: 'Pending Amount' }).locator('.text-2xl.font-bold');
    this.overdueAmount = page.locator('div.bg-white.rounded-lg.border.border-gray-200.p-6', { hasText: 'Overdue Amount' }).locator('.text-2xl.font-bold');

    // Secondary texts
    this.invoicesCount = page.locator('div.bg-white.rounded-lg.border.border-gray-200.p-6', { hasText: 'Total Invoiced' }).locator('.text-xs.text-gray-500');
    this.paymentsSubtotal = page.locator('div.bg-white.rounded-lg.border.border-gray-200.p-6', { hasText: 'Total Collected' }).locator('.text-xs.text-gray-500');

    // Collection rate
    this.collectionRatePercent = page.locator('.grid-cols-1.lg\\:grid-cols-2 .bg-white.rounded-lg.border.border-gray-200.p-6').first().locator('.text-3xl.font-bold');
    this.collectionRateBar = page.locator('.w-full.bg-gray-200.rounded-full.h-3 .bg-green-600');

    // Payment methods
    const paymentMethodsSection = page.locator('.grid-cols-1.lg\\:grid-cols-2 .bg-white.rounded-lg.border.border-gray-200.p-6').nth(1);
    this.paymentMethodCashAmount = paymentMethodsSection.locator('.space-y-3 div:first-child .text-sm.font-semibold');
    this.paymentMethodOnlineAmount = paymentMethodsSection.locator('.space-y-3 div:nth-child(2) .text-sm.font-semibold');
    this.paymentMethodCheckAmount = paymentMethodsSection.locator('.space-y-3 div:nth-child(3) .text-sm.font-semibold');

    // Filters
    this.periodFilter = page.locator('select.px-4.py-2.border.border-gray-300.rounded-lg');

    // Lists
    this.recentInvoicesList = page.locator('.grid-cols-1.lg\\:grid-cols-2 .bg-white.rounded-lg.border.border-gray-200:first-child .divide-y.divide-gray-200 > a');
    this.recentPaymentsList = page.locator('.grid-cols-1.lg\\:grid-cols-2 .bg-white.rounded-lg.border.border-gray-200:last-child .divide-y.divide-gray-200 > a');
    this.viewAllInvoicesButton = page.locator('.grid-cols-1.lg\\:grid-cols-2 .bg-white.rounded-lg.border.border-gray-200:first-child a', { hasText: 'View All' });
    this.viewAllPaymentsButton = page.locator('.grid-cols-1.lg\\:grid-cols-2 .bg-white.rounded-lg.border.border-gray-200:last-child a', { hasText: 'View All' });

    // Charges section
    const chargesSection = page.locator('.grid-cols-1.md\\:grid-cols-3 .bg-white.rounded-lg.border.border-gray-200.p-6').first();
    this.chargesTotal = chargesSection.locator('.space-y-3 div:first-child .text-sm.font-semibold');
    this.chargesPending = chargesSection.locator('.space-y-3 div:nth-child(2) .text-sm.font-semibold');
    this.chargesDisputed = chargesSection.locator('.space-y-3 div:nth-child(3) .text-sm.font-semibold');

    // Products section
    const productsSection = page.locator('.grid-cols-1.md\\:grid-cols-3 .bg-white.rounded-lg.border.border-gray-200.p-6').nth(1);
    this.productsActive = productsSection.locator('.space-y-3 div:first-child .text-sm.font-semibold');
    this.productsRecurring = productsSection.locator('.space-y-3 div:nth-child(2) .text-sm.font-semibold');
    this.productsAvgPrice = productsSection.locator('.space-y-3 div:nth-child(3) .text-sm.font-semibold');
  }

  async goto() {
    await this.page.goto('/billing');
    await this.page.waitForLoadState('networkidle');
  }

  async selectPeriod(period) {
    await this.periodFilter.selectOption({ value: period });
    await this.page.waitForTimeout(1000); 
  }

  async getFormattedAmount(text) {
    const match = text.match(/[\d.,]+/);
    if (!match) return 0;
    return parseFloat(match[0].replace(/\./g, '').replace(',', '.'));
  }

  async getIntegerCount(text) {
    const match = text.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
  }
}
