import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const [site, port, heading] of [
  ['inspire', 4321, 'Observe everything.'],
  ['observe', 4322, 'Your observatory.'],
  ['participate', 4323, 'A little more wonder.'],
  ['engineer', 4324, 'Build understanding.'],
] as const) {
  test(`${site}: accessible desktop and narrow layout`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}/`);
    await expect(page.locator('h1')).toContainText(heading);
    await expect(
      page.getByRole('navigation', {
        name: 'Circumscope websites',
        exact: true,
      }),
    ).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({
      path: `test-results/${site}-desktop.png`,
      fullPage: true,
    });
    await page.setViewportSize({ width: 320, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.locator('.mobile-menu summary').click();
    await expect(page.locator('.mobile-menu nav')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.mobile-menu')).not.toHaveAttribute('open', '');
    await page.screenshot({
      path: `test-results/${site}-mobile.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
  });
}
test('documentation search returns actual sections and explains no results', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:4324/');
  await page.getByLabel('Search the documentation').fill('projection');
  await expect(page.locator('#search-results a').first()).toBeVisible();
  await page.locator('#search-results a').first().click();
  await expect(page.locator('h1')).toContainText('picture');
  await page.getByLabel('Search the documentation').fill('no-such-topic-98765');
  await expect(page.locator('#search-status')).toContainText('No matching');
});
test('editorial pages remain readable without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4322/');
  await expect(page.locator('noscript p')).toBeVisible();
  await expect(page.locator('noscript p')).toHaveText(
    /available without JavaScript/,
  );
  await page
    .getByText('Read all sample observations and limitations', { exact: true })
    .click();
  await expect(page.locator('.all-evidence article')).toHaveCount(4);
  await context.close();
});
