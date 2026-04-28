const { test, expect } = require('@playwright/test');

// NOTA: Ajusta las URLs y selectores de login según tu entorno
const BASE_URL = 'https://devlbc.juvomos.com';

test.beforeEach(async ({ page }) => {
  await page.goto('https://devlbc.juvomos.com/login');
  await page.getByLabel('Email address').fill('aperez@juvomos.com');
  await page.getByLabel('Password').fill('Assafsapg411973*');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/admin', { timeout: 10000 });

  // Ir directamente a la lista de cargos (asumiendo sesión ya iniciada)

  await page.goto(`${BASE_URL}/admin/billing/charges`);
  await expect(page.locator('h1:has-text("Charges")')).toBeVisible();
});

test.describe('Gestión de Cargos - Playwright Tests', () => {

  // CP01: Verificar que el botón "Create Charge" muestra el formulario con todos los campos
 test('CP01 - Mostrar todos los campos al hacer clic en "Create Charge"', async ({ page }) => {
  await page.click('a:has-text("Create Charge")');
  await expect(page).toHaveURL(/\/admin\/billing\/charges\/new/);

  // Campos obligatorios
  await expect(page.locator('input[placeholder="Search for a child..."]')).toBeVisible();
  await expect(page.locator('button:has-text("Late Fee")')).toBeVisible();
  await expect(page.locator('input[placeholder*="E.g., Late pickup charge"]')).toBeVisible();
  await expect(page.locator('input[type="number"]').first()).toBeVisible();
  await expect(page.locator('input[type="date"]')).toBeVisible();
  // Campo opcional
  await expect(page.locator('textarea[placeholder*="Additional details"]')).toBeVisible();

  // Botón de envío del formulario (type="submit")
  const submitButton = page.locator('button[type="submit"]:has-text("Create Charge")');
  await expect(submitButton).toBeVisible();
  // Si el botón está deshabilitado por defecto, espera a que se habilite (opcional)
  // await expect(submitButton).toBeEnabled({ timeout: 5000 });
  
  // Hacer clic
  await submitButton.click();
});

  // CP02: Búsqueda de niño por nombre (asumiendo que el campo tiene autocompletado)
  test('CP02 - Buscar niño por nombre en el campo Child', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges/new`);
    const childInput = page.locator('input[placeholder="Search for a child..."]');
    await childInput.fill('Sofia');
    // Esperar a que aparezcan sugerencias (puede ser un dropdown dinámico)
    await expect(page.locator('[role="option"]:has-text("Sofia")')).toBeVisible({ timeout: 5000 });
    // Opcional: seleccionar la primera opción
    await page.locator('[role="option"]:has-text("Sofia")').first().click();
    // Verificar que el campo se llenó con el nombre seleccionado
    await expect(childInput).toHaveValue(/Sofia/);
  });

  // CP03: Validación de campos obligatorios (intentar guardar sin datos)
  test('CP03 - Intentar guardar sin llenar campos obligatorios muestra errores', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges/new`);
    await page.click('button:has-text("Create Charge")');
    // El sistema debe mostrar mensajes de error (validación HTML5 o mensajes personalizados)
    // Como los campos son required, el navegador mostrará tooltips; podemos verificar que el formulario no se envió
    await expect(page).toHaveURL(/\/admin\/billing\/charges\/new/);
    // También se puede verificar que aparece algún mensaje de error visible
    const errorMessages = page.locator('.text-red-500, .error-message');
    await expect(errorMessages).toHaveCount(5); // Ajustar según cantidad de campos obligatorios
  });

  // CP04: Crear un nuevo cargo correctamente y verificar estado "Pending"
  test('CP04 - Crear cargo correctamente y verificar estado Pendiente', async ({ page, request }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges/new`);
    // Seleccionar niño (asumiendo que existe "Sofi Rodri")
    const childInput = page.locator('input[placeholder="Search for a child..."]');
    await childInput.fill('Sofi Rodri');
    await page.locator('[role="option"]:has-text("Sofi Rodri")').first().click();
    // Seleccionar tipo de cargo "Penalty"
    await page.locator('button:has-text("Penalty")').click();
    // Descripción
    await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Rompió ventana');
    // Valor
    await page.fill('input[type="number"]', '50');
    // Fecha de vencimiento opcional
    await page.fill('input[type="date"]', '2026-05-30');
    // Notas
    await page.fill('textarea[placeholder*="Additional details"]', 'Test');
    await page.click('button:has-text("Create Charge")');
    // Esperar redirección a la lista
    await expect(page).toHaveURL(/\/admin\/billing\/charges$/);
    // Verificar mensaje de éxito (puede ser un toast)
    await expect(page.locator('.toast-success, .alert-success')).toBeVisible({ timeout: 5000 });
    // Verificar que el cargo aparece en la tabla con estado "Pending" (o "Disputed"? en la muestra hay "Disputed")
    const lastRow = page.locator('table tbody tr').last();
    await expect(lastRow.locator('td:nth-child(6) .text-sm')).toHaveText(/Pending|Disputed/); // Ajustar según el estado real
    // Opcional: verificar vía API
    // ...
  });

  // CP05: Editar un cargo Pendiente y modificar campos
  test('CP05 - Editar un cargo Pendiente y modificar descripción, valor, fecha, notas', async ({ page }) => {
    // Primero nos aseguramos de que exista un cargo Pendiente en la tabla
    // Buscar fila con estado "Pending" (o "Disputed" en la muestra, pero se puede crear uno nuevo)
    const pendingRow = page.locator('table tbody tr:has(td:has-text("Pending"))').first();
    if (await pendingRow.count() === 0) {
      // Si no hay, crear uno (reutilizar lógica de CP04)
      await test.step('Crear cargo pendiente de prueba', async () => {
        await page.goto(`${BASE_URL}/admin/billing/charges/new`);
        await page.locator('input[placeholder="Search for a child..."]').fill('Sofi Rodri');
        await page.locator('[role="option"]:has-text("Sofi Rodri")').first().click();
        await page.locator('button:has-text("Penalty")').click();
        await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Cargo para editar');
        await page.fill('input[type="number"]', '100');
        await page.fill('input[type="date"]', '2026-06-01');
        await page.click('button:has-text("Create Charge")');
        await page.waitForURL(/\/admin\/billing\/charges$/);
      });
    }
    // Hacer clic en el botón "Edit" (icono de lápiz) de esa fila
    const editButton = page.locator('table tbody tr:has(td:has-text("Pending")) button[title="Edit"]').first();
    await editButton.click();
    await expect(page).toHaveURL(/\/admin\/billing\/charges\/.+\/edit/);
    // Verificar que los campos editables están habilitados
    await expect(page.locator('input[placeholder*="E.g., Late pickup charge"]')).toBeEditable();
    await expect(page.locator('input[type="number"]')).toBeEditable();
    await expect(page.locator('input[type="date"]')).toBeEditable();
    await expect(page.locator('textarea[placeholder*="Additional details"]')).toBeEditable();
    // Los campos de niño y tipo deben estar deshabilitados (solo lectura)
    await expect(page.locator('input[placeholder="Search for a child..."]')).toBeDisabled();
    await expect(page.locator('button:has-text("Penalty")')).toBeDisabled(); // o tienen clase que indica deshabilitado
    // Modificar valores
    await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Rompio tres ventanas y una mesa');
    await page.fill('input[type="number"]', '75');
    await page.fill('input[type="date"]', '2026-04-17');
    await page.fill('textarea[placeholder*="Additional details"]', 'Actualizado');
    await page.click('button:has-text("Save Changes")'); // El texto puede variar: "Update Charge" o "Save"
    await expect(page.locator('.toast-success')).toBeVisible();
  });

  // CP06: Cambiar estado de cargo Pendiente a Aceptado (debe aparecer campo razón)
  test('CP06 - Cambiar estado de cargo Pendiente a Aceptado', async ({ page }) => {
    // Similar a CP05 pero en la edición debe haber un selector de estado
    // Nota: en el HTML de creación no aparece estado, pero en edición sí. Asumimos un <select> o radio buttons.
    await page.goto(`${BASE_URL}/admin/billing/charges`);
    const editButton = page.locator('table tbody tr:has(td:has-text("Pending")) button[title="Edit"]').first();
    await editButton.click();
    // Seleccionar estado "Accepted" (suponiendo un select con name="status")
    await page.selectOption('select[name="status"]', 'Accepted');
    // Debe aparecer un campo de texto para la razón
    await expect(page.locator('textarea[name="reason"]')).toBeVisible();
    await page.fill('textarea[name="reason"]', 'Aprobado por dirección');
    await page.click('button:has-text("Save")');
    await expect(page.locator('.toast-success')).toBeVisible();
    // Verificar que en la tabla el estado cambió
    await page.goto(`${BASE_URL}/admin/billing/charges`);
    await expect(page.locator('table tbody tr:has(td:has-text("Accepted"))')).toBeVisible();
  });

  // CP07: Intentar cambiar estado sin razón -> error
  test('CP07 - Intentar cambiar estado sin proporcionar razón muestra error', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges`);
    const editButton = page.locator('table tbody tr:has(td:has-text("Pending")) button[title="Edit"]').first();
    await editButton.click();
    await page.selectOption('select[name="status"]', 'Waived');
    // No llenar razón
    await page.click('button:has-text("Save")');
    await expect(page.locator('.error-message:has-text("Debe ingresar una razón")')).toBeVisible();
    // El estado no debe cambiar (seguir en Pendiente)
    await expect(page.locator('select[name="status"]')).toHaveValue('Pending');
  });

  // CP08: Probar cambios a Aceptado, Anulado y Disputa con razón válida
  test('CP08 - Probar cambio a Aceptado, Anulado y Disputa con razón válida', async ({ page, request }) => {
    const estados = ['Accepted', 'Waived', 'Disputed'];
    for (const estado of estados) {
      // Crear un cargo nuevo (similar a CP04) para no interferir
      await page.goto(`${BASE_URL}/admin/billing/charges/new`);
      await page.locator('input[placeholder="Search for a child..."]').fill('Test Niño');
      await page.locator('[role="option"]').first().click();
      await page.locator('button:has-text("Penalty")').click();
      await page.fill('input[placeholder*="E.g., Late pickup charge"]', `Cargo para ${estado}`);
      await page.fill('input[type="number"]', '10');
      await page.fill('input[type="date"]', '2026-12-31');
      await page.click('button:has-text("Create Charge")');
      await page.waitForURL(/\/admin\/billing\/charges$/);
      // Editar el nuevo cargo
      const editButton = page.locator('table tbody tr:first-child button[title="Edit"]').first();
      await editButton.click();
      await page.selectOption('select[name="status"]', estado);
      await page.fill('textarea[name="reason"]', `Cambio a ${estado}`);
      await page.click('button:has-text("Save")');
      await expect(page.locator('.toast-success')).toBeVisible();
      // Verificar log vía API (ajustar endpoint)
      const logResponse = await request.get(`${BASE_URL}/api/logs?entity=charge&newStatus=${estado}`);
      expect(logResponse.ok()).toBeTruthy();
    }
  });

  // CP09: No se puede editar un cargo con estado Aceptado
  test('CP09 - No se puede editar un cargo con estado Aceptado', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges`);
    const acceptedRow = page.locator('table tbody tr:has(td:has-text("Accepted"))').first();
    if (await acceptedRow.count() === 0) {
      // Crear uno con estado Accepted primero (usando CP08)
      await test.step('Crear cargo Accepted', async () => {
        // ...
      });
    }
    const editButton = acceptedRow.locator('button[title="Edit"]');
    await editButton.click();
    // La página de edición debe mostrar los campos deshabilitados o un mensaje de solo lectura
    await expect(page.locator('input[placeholder*="E.g., Late pickup charge"]')).toBeDisabled();
    await expect(page.locator('input[type="number"]')).toBeDisabled();
    await expect(page.locator('select[name="status"]')).toBeDisabled();
    // No debe haber botón de guardar
    await expect(page.locator('button:has-text("Save")')).not.toBeVisible();
  });

  // CP10: Al cambiar estado a Aceptado, se debe generar una factura
  test('CP10 - Al cambiar estado a Aceptado, se genera una factura pendiente', async ({ page }) => {
    // Crear cargo Pendiente
    await page.goto(`${BASE_URL}/admin/billing/charges/new`);
    await page.locator('input[placeholder="Search for a child..."]').fill('Niño Factura');
    await page.locator('[role="option"]').first().click();
    await page.locator('button:has-text("Penalty")').click();
    await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Cargo para factura');
    await page.fill('input[type="number"]', '200');
    await page.fill('input[type="date"]', '2026-06-01');
    await page.click('button:has-text("Create Charge")');
    await page.waitForURL(/\/admin\/billing\/charges$/);
    // Editar y cambiar a Aceptado
    const editButton = page.locator('table tbody tr:first-child button[title="Edit"]').first();
    await editButton.click();
    await page.selectOption('select[name="status"]', 'Accepted');
    await page.fill('textarea[name="reason"]', 'Generar factura');
    await page.click('button:has-text("Save")');
    // Aparecerá un modal preguntando si se desea generar factura
    await expect(page.locator('.modal:has-text("Se creará una factura")')).toBeVisible();
    await page.click('button:has-text("Continuar")');
    // Solicitar fecha de vencimiento de la factura
    await expect(page.locator('input[name="invoiceDueDate"]')).toBeVisible();
    await page.fill('input[name="invoiceDueDate"]', '2026-06-15');
    await page.click('button:has-text("Generar Factura")');
    await expect(page.locator('.toast-success:has-text("Factura generada")')).toBeVisible();
    // Verificar que la factura aparece en el módulo de facturas
    await page.goto(`${BASE_URL}/admin/billing/invoices`);
    await expect(page.locator('table tbody tr:has-text("Niño Factura")')).toBeVisible();
  });

  // CP11: Cancelar generación de factura -> no se crea factura
  test('CP11 - Al cancelar, no se genera factura', async ({ page }) => {
    // Similar a CP10 pero en el modal hacer clic en "No" o "Cancelar"
    await page.goto(`${BASE_URL}/admin/billing/charges/new`);
    await page.locator('input[placeholder="Search for a child..."]').fill('Niño Cancelado');
    await page.locator('[role="option"]').first().click();
    await page.locator('button:has-text("Penalty")').click();
    await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Cargo cancelado');
    await page.fill('input[type="number"]', '100');
    await page.fill('input[type="date"]', '2026-06-01');
    await page.click('button:has-text("Create Charge")');
    const editButton = page.locator('table tbody tr:first-child button[title="Edit"]').first();
    await editButton.click();
    await page.selectOption('select[name="status"]', 'Accepted');
    await page.fill('textarea[name="reason"]', 'Probar cancelación');
    await page.click('button:has-text("Save")');
    await expect(page.locator('.modal:has-text("Se creará una factura")')).toBeVisible();
    await page.click('button:has-text("No")');
    await expect(page.locator('.modal')).not.toBeVisible();
    // Ir a facturas y verificar que no existe
    await page.goto(`${BASE_URL}/admin/billing/invoices`);
    await expect(page.locator('table tbody tr:has-text("Niño Cancelado")')).toHaveCount(0);
  });

  // CP12: Visualizar cargo (solo lectura)
  test('CP12 - Visualizar cargo en modo solo lectura', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges`);
    const viewButton = page.locator('table tbody tr:first-child button[title="View"]').first();
    await viewButton.click();
    // La vista de detalle debe mostrar todos los campos como texto plano
    await expect(page.locator('.detail-view')).toBeVisible(); // Ajustar según clase real
    // Verificar que no hay inputs editables
    await expect(page.locator('input, select, textarea')).toHaveCount(0);
  });

  // CP13: Borrar cargo
  test('CP13 - Eliminar cargo físicamente de la BD', async ({ page, request }) => {
    await page.goto(`${BASE_URL}/admin/billing/charges`);
    const firstRow = page.locator('table tbody tr').first();
    const chargeId = await firstRow.locator('td:first-child').innerText(); // o algún atributo data-id
    const deleteButton = firstRow.locator('button[title="Delete"]');
    // Manejar diálogo de confirmación
    page.on('dialog', dialog => dialog.accept());
    await deleteButton.click();
    await expect(page.locator('.toast-success:has-text("Cargo eliminado")')).toBeVisible();
    // Verificar que ya no está en la tabla
    await expect(page.locator(`table tbody tr:has-text("${chargeId}")`)).toHaveCount(0);
    // Opcional: verificar vía API
    const response = await request.get(`${BASE_URL}/api/charges/${chargeId}`);
    expect(response.status()).toBe(404);
  });

  // CP14: Verificar logs de acciones
  test('CP14 - Todas las acciones quedan registradas en el log', async ({ page, request }) => {
    // Crear, editar y eliminar un cargo
    // Crear
    await page.goto(`${BASE_URL}/admin/billing/charges/new`);
    await page.locator('input[placeholder="Search for a child..."]').fill('Log Niño');
    await page.locator('[role="option"]').first().click();
    await page.locator('button:has-text("Penalty")').click();
    await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Para log');
    await page.fill('input[type="number"]', '1');
    await page.fill('input[type="date"]', '2026-12-31');
    await page.click('button:has-text("Create Charge")');
    await page.waitForURL(/\/admin\/billing\/charges$/);
    // Editar
    const editButton = page.locator('table tbody tr:first-child button[title="Edit"]').first();
    await editButton.click();
    await page.fill('input[placeholder*="E.g., Late pickup charge"]', 'Editado para log');
    await page.click('button:has-text("Save")');
    // Eliminar
    const deleteButton = page.locator('table tbody tr:first-child button[title="Delete"]');
    page.on('dialog', dialog => dialog.accept());
    await deleteButton.click();
    // Verificar logs mediante API
    const logsResponse = await request.get(`${BASE_URL}/api/audit-logs?entity=charge`);
    expect(logsResponse.ok()).toBeTruthy();
    const logs = await logsResponse.json();
    const actions = logs.map(log => log.action);
    expect(actions).toContain('create');
    expect(actions).toContain('update');
    expect(actions).toContain('delete');
  });

});