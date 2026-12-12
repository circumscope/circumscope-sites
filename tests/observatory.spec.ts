import { test, expect } from '@playwright/test';
test('satellite motion and unresolved flash follow historical time', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:4322/?event=satellite');
  const satellite = page.locator('#satellite-point');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect
    .poll(async () =>
      page
        .locator('[data-marker-target]')
        .first()
        .evaluate((target) => target.getBoundingClientRect().width),
    )
    .toBeGreaterThanOrEqual(43.9);
  await expect(satellite).toHaveAttribute('opacity', '1');
  const before = await satellite.getAttribute('cx');
  await page.getByRole('slider', { name: 'Session time' }).fill('1620');
  await expect(satellite).not.toHaveAttribute('cx', before!);
  await page.getByRole('slider', { name: 'Session time' }).fill('3180');
  await expect(page.locator('#unresolved-flash')).toHaveAttribute(
    'opacity',
    '1',
  );
  await expect(satellite).toHaveAttribute('opacity', '0');
  await page.getByRole('slider', { name: 'Session time' }).fill('3200');
  await expect(page.locator('#unresolved-flash')).toHaveAttribute(
    'opacity',
    '0',
  );
});
test('events, overlays and Wonder share selection', async ({ page }) => {
  await page.goto('http://127.0.0.1:4322/?event=unknown');
  await expect(page.locator('#insight-title')).toHaveText(
    'A question still open',
  );
  await page
    .getByRole('button', { name: 'How certain are you?', exact: true })
    .click();
  await expect(page.locator('#conversation')).toContainText('cannot identify');
  await page
    .getByRole('button', { name: 'Select Meteor example', exact: true })
    .press('Enter');
  await expect(page.locator('#insight-title')).toHaveText(
    'A brief streak of light',
  );
  await expect(page.locator('#time-slider')).toHaveValue('720');
  await page.getByLabel('Coordinate grid', { exact: true }).check();
  await expect(page.locator('#layer-grid')).toHaveAttribute(
    'display',
    'inline',
  );
  await page.getByLabel('Coordinate grid', { exact: true }).uncheck();
  await expect(page.locator('#layer-grid')).toHaveAttribute('display', 'none');
  await page.getByRole('button', { name: 'Ask Wonder', exact: true }).click();
  await expect(page.locator('#wonder-error')).toContainText('enter a question');
  await page
    .getByLabel('Ask about the selected example')
    .fill('<img src=x onerror=alert(1)>');
  await page.getByRole('button', { name: 'Ask Wonder', exact: true }).click();
  await expect(page.locator('#conversation')).toContainText('scripted demo');
  await expect(page.locator('#conversation img')).toHaveCount(0);
});
test('unknown deep link recovers and playback ends', async ({ page }) => {
  await page.goto('http://127.0.0.1:4322/?event=bogus');
  await expect(page.locator('#event-notice')).toContainText('not found');
  await page.locator('#time-slider').fill('3599');
  await page
    .getByRole('combobox', { name: 'Playback speed' })
    .selectOption('20');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.locator('#playback-status')).toHaveText('Session ended');
  await expect(page.locator('#time-slider')).toHaveValue('3600');
  await expect(
    page.getByRole('button', { name: 'Play', exact: true }),
  ).toBeVisible();
});
