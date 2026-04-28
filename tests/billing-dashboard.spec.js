import { test, expect } from '@playwright/test';
import { BillingDashboardPage } from '../pages/billing-dashboard-page.js';
import { fetchRealBillingData } from '../helpers/api-helper.js';

test.describe('Dashboard Facturación - Validación de consistencia', () => {
  let dashboardPage;

  test.beforeEach(async ({ page, request }) => {
    dashboardPage = new BillingDashboardPage(page);
    await dashboardPage.goto();
  });

  test('CP01 - Validar valores de Total Invoiced, Total Collected, Pending Amount, Overdue Amount', async ({ request }) => {
    const realData = await fetchRealBillingData(request, 'month');
    const uiTotalInvoiced = await dashboardPage.getFormattedAmount(await dashboardPage.totalInvoiced.textContent());
    const uiTotalCollected = await dashboardPage.getFormattedAmount(await dashboardPage.totalCollected.textContent());
    const uiPending = await dashboardPage.getFormattedAmount(await dashboardPage.pendingAmount.textContent());
    const uiOverdue = await dashboardPage.getFormattedAmount(await dashboardPage.overdueAmount.textContent());

    expect(uiTotalInvoiced).toBeCloseTo(realData.totalInvoiced, 2);
    expect(uiTotalCollected).toBeCloseTo(realData.totalCollected, 2);
    expect(uiPending).toBeCloseTo(realData.pendingAmount, 2);
    expect(uiOverdue).toBeCloseTo(realData.overdueAmount, 2);
  });

  test('CP02 - Verificar número de facturas y subtotal de pagos', async ({ request }) => {
    const realData = await fetchRealBillingData(request, 'month');
    const invoicesCountText = await dashboardPage.invoicesCount.textContent();
    const paymentsSubtotalText = await dashboardPage.paymentsSubtotal.textContent();
    const uiInvoicesCount = await dashboardPage.getIntegerCount(invoicesCountText);
    const uiPaymentsSubtotal = await dashboardPage.getFormattedAmount(paymentsSubtotalText);

    expect(uiInvoicesCount).toBe(realData.invoicesCount);
    expect(uiPaymentsSubtotal).toBeCloseTo(realData.paymentsTotalAmount, 2);
  });

  test('CP03 - Validar Collection Rate y barra de progreso', async ({ request }) => {
    const realData = await fetchRealBillingData(request, 'month');
    const percentText = await dashboardPage.collectionRatePercent.textContent();
    const uiPercent = parseFloat(percentText.replace('%', ''));
    const expectedPercent = (realData.totalCollected / realData.totalInvoiced) * 100;
    expect(uiPercent).toBeCloseTo(expectedPercent, 1);

    const barStyle = await dashboardPage.collectionRateBar.getAttribute('style');
    const widthMatch = barStyle?.match(/width:\s*([\d.]+)%/);
    if (widthMatch) {
      const barWidth = parseFloat(widthMatch[1]);
      expect(barWidth).toBeCloseTo(expectedPercent, 1);
    }
  });

  test('CP04 - Montos y porcentajes por método de pago', async ({ request }) => {
    const realData = await fetchRealBillingData(request, 'month');
    const cashAmount = await dashboardPage.getFormattedAmount(await dashboardPage.paymentMethodCashAmount.textContent());
    const onlineAmount = await dashboardPage.getFormattedAmount(await dashboardPage.paymentMethodOnlineAmount.textContent());
    const checkAmount = await dashboardPage.getFormattedAmount(await dashboardPage.paymentMethodCheckAmount.textContent());

    expect(cashAmount).toBeCloseTo(realData.cashAmount, 2);
    expect(onlineAmount).toBeCloseTo(realData.onlineAmount, 2);
    expect(checkAmount).toBeCloseTo(realData.checkAmount, 2);
  });

  test('CP05 - Cambio de período (Semana, Mes, Trimestre, Año)', async ({ request }) => {
    const periods = ['week', 'month', 'quarter', 'year'];
    for (const period of periods) {
      await dashboardPage.selectPeriod(period);
      const realData = await fetchRealBillingData(request, period);
      const uiTotalInvoiced = await dashboardPage.getFormattedAmount(await dashboardPage.totalInvoiced.textContent());
      expect(uiTotalInvoiced).toBeCloseTo(realData.totalInvoiced, 2);
    }
  });

  test('CP06 - Mostrar ceros o mensajes cuando no hay datos', async ({ page }) => {
    // Mockear la API para devolver datos vacíos
    await page.route('**/api/admin/billing/real-data*', route => route.fulfill({
      status: 200,
      body: JSON.stringify({
        totalInvoiced: 0, totalCollected: 0, pendingAmount: 0, overdueAmount: 0,
        invoicesCount: 0, paymentsTotalAmount: 0, collectionRate: 0,
        cashAmount: 0, onlineAmount: 0, checkAmount: 0,
        chargesTotal: 0, chargesPending: 0, chargesDisputed: 0,
        productsActive: 0, productsRecurring: 0, productsAvgPrice: 0
      })
    }));
    await page.reload();
    await expect(dashboardPage.totalInvoiced).toHaveText(/\$0/);
    await expect(dashboardPage.totalCollected).toHaveText(/\$0/);
    // Agrega más validaciones según necesidad
  });

  test('CP07 - No hay facturas/pagos duplicados en listas recientes', async () => {
    const invoices = await dashboardPage.recentInvoicesList.all();
    const invoiceHrefs = await Promise.all(invoices.map(inv => inv.getAttribute('href')));
    const uniqueHrefs = new Set(invoiceHrefs);
    expect(invoiceHrefs.length).toBe(uniqueHrefs.size);

    const payments = await dashboardPage.recentPaymentsList.all();
    const paymentHrefs = await Promise.all(payments.map(pay => pay.getAttribute('href')));
    const uniquePaymentHrefs = new Set(paymentHrefs);
    expect(paymentHrefs.length).toBe(uniquePaymentHrefs.size);
  });

  test('CP08 - Navegación a lista/detalle de facturas', async ({ page }) => {
    await dashboardPage.viewAllInvoicesButton.click();
    await expect(page).toHaveURL(/\/admin\/billing\/invoices$/);
    await page.goBack();

    const firstInvoice = dashboardPage.recentInvoicesList.first();
    const invoiceHref = await firstInvoice.getAttribute('href');
    await firstInvoice.click();
    await expect(page).toHaveURL(new RegExp(invoiceHref));
    // Opcional: verificar que el detalle contiene datos
    const detailAmount = page.locator('.text-sm.font-semibold.text-gray-900').first();
    await expect(detailAmount).toBeVisible();
  });

  test('CP09 - Validar valores de Charges (Total, Pending, Disputed)', async ({ request }) => {
    const realData = await fetchRealBillingData(request, 'month');
    const uiTotal = await dashboardPage.getFormattedAmount(await dashboardPage.chargesTotal.textContent());
    const uiPending = await dashboardPage.getFormattedAmount(await dashboardPage.chargesPending.textContent());
    const uiDisputed = await dashboardPage.getFormattedAmount(await dashboardPage.chargesDisputed.textContent());
    expect(uiTotal).toBeCloseTo(realData.chargesTotal, 2);
    expect(uiPending).toBeCloseTo(realData.chargesPending, 2);
    expect(uiDisputed).toBeCloseTo(realData.chargesDisputed, 2);
  });

  test('CP10 - Verificar Active, Recurring, Avg Price de productos', async ({ request }) => {
    const realData = await fetchRealBillingData(request, 'month');
    const uiActive = await dashboardPage.getIntegerCount(await dashboardPage.productsActive.textContent());
    const uiRecurring = await dashboardPage.getIntegerCount(await dashboardPage.productsRecurring.textContent());
    const avgPriceText = await dashboardPage.productsAvgPrice.textContent();
    const uiAvgPrice = await dashboardPage.getFormattedAmount(avgPriceText);
    expect(uiActive).toBe(realData.productsActive);
    expect(uiRecurring).toBe(realData.productsRecurring);
    expect(uiAvgPrice).toBeCloseTo(realData.productsAvgPrice, 2);
  });

  test('CP11 - Navegación a lista/detalle de pagos', async ({ page }) => {
    await dashboardPage.viewAllPaymentsButton.click();
    await expect(page).toHaveURL(/\/admin\/billing\/payments$/);
    await page.goBack();

    const firstPayment = dashboardPage.recentPaymentsList.first();
    const paymentHref = await firstPayment.getAttribute('href');
    await firstPayment.click();
    await expect(page).toHaveURL(new RegExp(paymentHref));
  });
});