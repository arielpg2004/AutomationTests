import { test, expect } from '@playwright/test';
import { loginAsStaff, loginAsSupervisor } from './helpers/auth';
import { simulateQRScan } from './helpers/qr-simulation';

test('CP16: Estado del usuario se actualiza en tiempo real (dashboard)', async ({ browser }) => {
  // Crear dos contextos para simular dos sesiones
  const staffContext = await browser.newContext();
  const supervisorContext = await browser.newContext();

  const staffPage = await staffContext.newPage();
  const supervisorPage = await supervisorContext.newPage();

  // Supervisor abre dashboard y observa estado inicial
  await loginAsSupervisor(supervisorPage);
  // Localizar el estado de un staff específico (por ejemplo, "Juan Pérez")
  const staffStatusSelector = 'text=Juan Pérez >> ..'; // ajustar

  // Staff realiza check-in
  await loginAsStaff(staffPage);
  await staffPage.click('button:has-text("Registrar actividad")');
  await simulateQRScan(staffPage, 'valid-token');
  await staffPage.click('button:has-text("Check-in")');
  await staffPage.click('button:has-text("Confirmar")');

  // Esperar a que el supervisor vea el cambio (usamos toPass para esperar actualización)
  await expect(async () => {
    const status = await supervisorPage.locator(staffStatusSelector).textContent();
    expect(status).toContain('Presente');
  }).toPass({ timeout: 10000 });

  await staffContext.close();
  await supervisorContext.close();
});

test('CP17: Ratios y asistencia se reflejan en dashboards', async ({ browser }) => {
  const staffContext = await browser.newContext();
  const supervisorContext = await browser.newContext();

  const staffPage = await staffContext.newPage();
  const supervisorPage = await supervisorContext.newPage();

  await loginAsSupervisor(supervisorPage);
  // Tomar ratio inicial del aula A (ejemplo)
  const ratioSelector = '[data-testid="ratio-aula-A"]';
  const initialRatio = await supervisorPage.locator(ratioSelector).textContent();

  await loginAsStaff(staffPage);
  await staffPage.click('button:has-text("Registrar actividad")');
  await simulateQRScan(staffPage, 'valid-token');
  // Suponiendo que el staff actualmente no está en el aula, al hacer check-in se asignará a un aula
  await staffPage.click('button:has-text("Check-in")');
  await staffPage.click('button:has-text("Confirmar")');

  // Esperar que el ratio cambie
  await expect(async () => {
    const newRatio = await supervisorPage.locator(ratioSelector).textContent();
    expect(newRatio).not.toBe(initialRatio);
  }).toPass({ timeout: 10000 });

  await staffContext.close();
  await supervisorContext.close();
});