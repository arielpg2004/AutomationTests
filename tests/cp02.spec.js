import { test, expect } from '@playwright/test';

test('CP02 - Acceso al módulo con usuario administrativo', async ({ page }) => {
  // 1. Login
  await page.goto('https://devlbc.juvomos.com/login');
  await page.getByLabel('Email address').fill('aperez@juvomos.com');
  await page.getByLabel('Password').fill('Assafsapg411973*');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/admin', { timeout: 10000 });

  // 2. Verificar que el enlace "Attendance" existe y es visible
  const attendanceLink = page.getByRole('link', { name: 'Attendance', exact: true });
  await expect(attendanceLink).toBeVisible({ timeout: 10000 });

  // 3. Escuchar posibles diálogos de alerta
  let dialogMessage = null;
  page.on('dialog', async dialog => {
    dialogMessage = dialog.message();
    await dialog.accept(); // o dismiss según el caso
  });

  // 4. Hacer clic y esperar a que el contenido deje de cargar
  await attendanceLink.click();
  await expect(page.getByText('Loading...')).toBeHidden({ timeout: 15000 });

  // 5. Si hubo un diálogo, mostrarlo y posiblemente fallar la prueba
  if (dialogMessage) {
    throw new Error(`Se mostró un diálogo: ${dialogMessage}`);
  }

  // 6. Verificar que aparece el botón "Students"
  await expect(page.getByRole('button', { name: 'Students' })).toBeVisible({ timeout: 10000 });

  // 7. Captura de pantalla
  await page.screenshot({ path: 'cp02-exito.png', fullPage: true });
});