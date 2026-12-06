import { test, expect, type Page } from '@playwright/test';

// La temporada se decide en el navegador por fecha (src/lib/temporada.ts).
async function abrirEn(page: Page, fecha: string, path = '/') {
  await page.clock.setFixedTime(new Date(fecha));
  await page.goto(path);
}

test.describe('Navidad — se prende y se apaga sola por fecha', () => {
  test('en temporada: franja, deco del hero, saludo y badge festivo', async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));

    await abrirEn(page, '2026-12-20T12:00:00-03:00');
    await expect(page.locator('html')).toHaveClass(/(^|\s)navidad(\s|$)/);
    await expect(page.locator('[data-nv-franja]')).toBeVisible();
    await expect(page.locator('[data-nv-deco-hero]')).toBeVisible();
    await expect(page.getByText('Felices fiestas · turnos abiertos')).toBeVisible();
    await expect(page.getByText('Turnos abiertos esta semana')).toBeHidden();

    const saludo = page.locator('[data-nv-saludo]');
    await saludo.scrollIntoViewIfNeeded();
    await expect(saludo).toBeVisible();
    await expect(saludo.locator('img')).toHaveJSProperty('complete', true);
    expect(await saludo.locator('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect(errores).toEqual([]);
  });

  test('fuera de temporada no queda nada festivo', async ({ page }) => {
    await abrirEn(page, '2027-01-07T12:00:00-03:00');
    await expect(page.locator('html')).not.toHaveClass(/(^|\s)navidad(\s|$)/);
    await expect(page.locator('[data-nv-franja]')).toBeHidden();
    await expect(page.locator('[data-nv-deco-hero]')).toBeHidden();
    await expect(page.locator('[data-nv-saludo]')).toBeHidden();
    await expect(page.getByText('Turnos abiertos esta semana')).toBeVisible();
  });

  test('?navidad=1 la prende fuera de fecha y sigue al navegar (preview)', async ({ page }) => {
    await abrirEn(page, '2027-03-01T12:00:00-03:00', '/?navidad=1');
    await expect(page.locator('html')).toHaveClass(/navidad/);
    await page.goto('/contacto');
    await expect(page.locator('html')).toHaveClass(/navidad/);
    await expect(page.locator('[data-nv-franja]')).toBeVisible();
  });

  test('cerrar la franja la oculta y se recuerda al recargar', async ({ page }) => {
    await abrirEn(page, '2026-12-20T12:00:00-03:00');
    await page.locator('[data-nv-cerrar]').click();
    await expect(page.locator('[data-nv-franja]')).toBeHidden();
    await page.reload();
    await expect(page.locator('[data-nv-franja]')).toBeHidden();
    // El resto de la decoración sigue.
    await expect(page.locator('[data-nv-deco-hero]')).toBeVisible();
  });
});
