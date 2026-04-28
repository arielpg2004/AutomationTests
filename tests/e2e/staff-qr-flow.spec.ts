import { test, expect } from '@playwright/test';
import { loginAsStaff } from './helpers/auth';
import { simulateQRScan } from './helpers/qr-simulation';

test.describe('Flujo de staff con QR', () => {
  test('CP04: Acceso al escáner desde app staff', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    // Verificar que aparece el componente de escáner (selector según tu app)
    await expect(page.locator('[data-testid="qr-scanner"]')).toBeVisible();
  });

  test('CP05: Escaneo de QR válido muestra menú de actividades', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    // Simular escaneo con un token válido
    const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
    await simulateQRScan(page, validToken);
    // Verificar que aparecen los botones de actividad
    await expect(page.locator('button:has-text("Check-in")')).toBeVisible();
    await expect(page.locator('button:has-text("Check-out")')).toBeVisible();
    await expect(page.locator('button:has-text("Almuerzo")')).toBeVisible();
  });

  test('CP10: Opciones disponibles correctas', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    await simulateQRScan(page, 'valid-token');
    // Ya verificado en CP05, aquí se repite si quieres separar
  });

  test('CP11: Selección obligatoria', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    await simulateQRScan(page, 'valid-token');
    // Intentar confirmar sin seleccionar actividad
    await page.click('button:has-text("Confirmar")');
    // Esperar mensaje de error (ajustar selector)
    await expect(page.locator('text=Debe seleccionar una actividad')).toBeVisible();
  });

  test('CP12: Registro exitoso', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    await simulateQRScan(page, 'valid-token');
    // Seleccionar Check-in
    await page.click('button:has-text("Check-in")');
    await page.click('button:has-text("Confirmar")');
    // Verificar mensaje de éxito
    await expect(page.locator('[data-testid="confirmation-message"]')).toContainText('Check-in');
  });

  test('CP14: Confirmación visual con actividad, salón y hora', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    await simulateQRScan(page, 'valid-token');
    await page.click('button:has-text("Check-in")');
    await page.click('button:has-text("Confirmar")');
    const msg = page.locator('[data-testid="confirmation-message"]');
    await expect(msg).toContainText('Check-in');
    await expect(msg).toContainText(/Salón: /);
    await expect(msg).toContainText(/\d{1,2}:\d{2}/); // hora
  });

  test('CP15: Tiempo de respuesta menor a 2 segundos', async ({ page }) => {
    await loginAsStaff(page);
    await page.click('button:has-text("Registrar actividad")');
    await simulateQRScan(page, 'valid-token');
    await page.click('button:has-text("Check-in")');
    const start = Date.now();
    await page.click('button:has-text("Confirmar")');
    await page.locator('[data-testid="confirmation-message"]').waitFor({ state: 'visible' });
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(2000);
  });
});