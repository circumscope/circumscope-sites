import { expect, test, type BrowserContext, type Page } from '@playwright/test';

const observatory = 'http://127.0.0.1:4322';
const measurementId = 'G-S3KV5MGBRX';
const disabledFlag = `ga-disable-${measurementId}`;

async function interceptAnalytics(
  context: BrowserContext,
  beforeTagLoad?: Promise<void>,
) {
  const requests: string[] = [];
  await context.route(
    (url) => url.hostname !== '127.0.0.1',
    async (route) => {
      const url = new URL(route.request().url());
      requests.push(url.href);
      if (
        url.origin !== 'https://www.googletagmanager.com' ||
        url.pathname !== '/gtag/js'
      ) {
        await route.abort();
        return;
      }
      await beforeTagLoad;
      const mockDisabledFlag = JSON.stringify(
        `ga-disable-${url.searchParams.get('id')}`,
      );
      await route.fulfill({
        contentType: 'text/javascript',
        body: `
          window.mockGoogleTagStartedDisabled = window[${mockDisabledFlag}] === true;
          window.mockGoogleTagLoaded = true;
          window.setTimeout(() => {
            window.mockGoogleTagStartupDisabled = window[${mockDisabledFlag}] === true;
          }, 0);
        `,
      });
    },
  );
  return requests;
}

function googleCommands(page: Page) {
  return page.evaluate(() => {
    const dataLayer: IArguments[] = Reflect.get(window, 'dataLayer') ?? [];
    return dataLayer.map((command) => Array.from(command));
  });
}

test('Analytics waits for consent and sends a sanitized page view', async ({
  context,
  page,
}) => {
  const requests = await interceptAnalytics(context);
  await page.goto(
    `${observatory}/?question=private+demo+text#private-fragment`,
    {
      referer: 'https://referrer.example/private-path?private-query',
    },
  );
  const banner = page.getByRole('region', { name: 'Analytics preferences' });
  await expect(banner).toBeVisible();
  expect(await page.evaluate(() => document.referrer)).toBe(
    'https://referrer.example/private-path?private-query',
  );
  expect(await googleCommands(page)).toEqual([]);
  expect(requests).toEqual([]);

  await banner.getByRole('button', { name: 'Allow', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(banner).toBeHidden();
  await expect(page.locator('main')).toBeFocused();
  const pageData = {
    page_location: 'https://circumscope.app/',
    page_referrer: 'https://referrer.example',
    page_title: await page.title(),
  };
  await expect
    .poll(async () => (await googleCommands(page)).slice(2))
    .toEqual([
      [
        'config',
        measurementId,
        {
          ...pageData,
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          cookie_domain: 'none',
        },
      ],
      ['event', 'page_view', { ...pageData, send_to: measurementId }],
    ]);
  expect(requests).toEqual([
    `https://www.googletagmanager.com/gtag/js?id=${measurementId}`,
  ]);
  expect(
    await page.evaluate(() =>
      Reflect.get(window, 'mockGoogleTagStartedDisabled'),
    ),
  ).toBe(true);
  expect(
    await page.evaluate((flag) => Reflect.get(window, flag), disabledFlag),
  ).toBe(false);

  await page.evaluate((id) => {
    document.cookie = '_ga=test; Path=/';
    document.cookie = `_ga_${id.slice(2)}=test; Path=/`;
    document.cookie = 'unrelated=test; Path=/';
  }, measurementId);

  const settings = page.getByRole('button', { name: 'Analytics preferences' });
  await settings.focus();
  await page.keyboard.press('Enter');
  await expect(banner.getByRole('heading')).toBeFocused();
  await expect(banner.getByText('Analytics is on.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(banner).toBeHidden();
  await expect(settings).toBeFocused();
  await page.keyboard.press('Enter');
  await banner.getByRole('button', { name: 'Decline', exact: true }).click();
  await expect(settings).toBeFocused();
  expect(
    await page.evaluate((flag) => Reflect.get(window, flag), disabledFlag),
  ).toBe(true);
  expect(await page.evaluate(() => document.cookie)).toBe('unrelated=test');

  const afterDecline = requests.length;
  await page.reload();
  await expect(banner).toBeHidden();
  await settings.click();
  await expect(banner.getByText('Analytics is off.')).toBeVisible();
  expect(await googleCommands(page)).toEqual([]);
  expect(requests).toHaveLength(afterDecline);

  for (const port of [4321, 4323, 4324]) {
    await page.goto(`http://127.0.0.1:${port}/`);
    await expect(banner).toBeVisible();
    await expect(settings).toBeVisible();
    await banner.getByRole('button', { name: 'Decline', exact: true }).click();
    await expect(banner).toBeHidden();
    expect(await googleCommands(page)).toEqual([]);
  }
  expect(requests).toHaveLength(afterDecline);
});

for (const [site, port] of [
  ['inspire', 4321],
  ['observe', 4322],
  ['participate', 4323],
  ['engineer', 4324],
] as const) {
  test(`${site}: consent syncs across tabs and re-allow tracks the next load`, async ({
    context,
    page,
  }) => {
    const requests = await interceptAnalytics(context);
    const peer = await context.newPage();
    const origin = `http://127.0.0.1:${port}`;
    await Promise.all([page.goto(origin), peer.goto(origin)]);

    const banner = page.getByRole('region', { name: 'Analytics preferences' });
    const allow = banner.getByRole('button', { name: 'Allow', exact: true });
    const decline = banner.getByRole('button', { name: 'Decline', exact: true });
    const settings = page.getByRole('button', { name: 'Analytics preferences' });
    await expect(
      peer.getByRole('button', { name: 'Allow', exact: true }),
    ).toBeVisible();

    const siteMeasurementId = await banner.getAttribute('data-measurement-id');
    const analyticsDisabled = (tab: Page) =>
      tab.evaluate(
        (flag) => Reflect.get(window, flag),
        `ga-disable-${siteMeasurementId}`,
      );
    const pageViews = async (tab: Page) =>
      (await googleCommands(tab)).filter(
        ([command, name]) => command === 'event' && name === 'page_view',
      ).length;
    const openTabPageViews = () => Promise.all([pageViews(page), pageViews(peer)]);

    await allow.click();
    await expect.poll(openTabPageViews).toEqual([1, 1]);
    expect(requests).toHaveLength(2);

    await settings.click();
    await decline.click();
    expect(await analyticsDisabled(page)).toBe(true);
    await expect.poll(() => analyticsDisabled(peer)).toBe(true);
    expect(await openTabPageViews()).toEqual([1, 1]);
    expect(requests).toHaveLength(2);

    await settings.click();
    await allow.click();
    expect(await analyticsDisabled(page)).toBe(false);
    await expect.poll(() => analyticsDisabled(peer)).toBe(false);
    expect(await openTabPageViews()).toEqual([1, 1]);
    expect(requests).toHaveLength(2);

    await peer.reload();
    await expect.poll(() => pageViews(peer)).toBe(1);
    expect(await analyticsDisabled(peer)).toBe(false);
    expect(requests).toHaveLength(3);
  });
}

test('revocation removes domain-scoped Analytics cookies', async ({
  context,
  page,
}) => {
  const origin = 'https://observatory.example';
  const requests = await interceptAnalytics(context);
  await page.route(`${origin}/**`, async (route) => {
    const { pathname, search } = new URL(route.request().url());
    const response = await route.fetch({
      url: `${observatory}${pathname}${search}`,
    });
    await route.fulfill({ response });
  });
  await page.goto(origin);

  const banner = page.getByRole('region', { name: 'Analytics preferences' });
  const settings = page.getByRole('button', { name: 'Analytics preferences' });
  await banner.getByRole('button', { name: 'Allow', exact: true }).click();
  await expect
    .poll(async () => (await googleCommands(page)).at(-1)?.slice(0, 2))
    .toEqual(['event', 'page_view']);

  const cookieNames = ['_ga', `_ga_${measurementId.slice(2)}`, 'unrelated'];
  await context.addCookies(
    cookieNames.map((name) => ({
      name,
      value: 'test',
      domain: '.observatory.example',
      path: '/',
    })),
  );
  expect(
    (await context.cookies(origin)).map(({ name }) => name).sort(),
  ).toEqual(cookieNames);

  await settings.click();
  await banner.getByRole('button', { name: 'Decline', exact: true }).click();
  expect((await context.cookies(origin)).map(({ name }) => name)).toEqual([
    'unrelated',
  ]);

  await page.reload();
  await settings.click();
  await expect(banner.getByText('Analytics is off.')).toBeVisible();
  expect(await googleCommands(page)).toEqual([]);
  expect(requests).toHaveLength(1);
});

test('revocation prevents a page view while the tag is loading', async ({
  context,
  page,
}) => {
  const pendingTag = Promise.withResolvers<void>();
  const requests = await interceptAnalytics(context, pendingTag.promise);
  await page.goto(observatory);

  const banner = page.getByRole('region', { name: 'Analytics preferences' });
  await banner.getByRole('button', { name: 'Allow', exact: true }).click();
  try {
    await expect.poll(() => requests.length).toBe(1);
    await page.getByRole('button', { name: 'Analytics preferences' }).click();
    await banner.getByRole('button', { name: 'Decline', exact: true }).click();
  } finally {
    pendingTag.resolve();
  }
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, 'mockGoogleTagLoaded')))
    .toBe(true);
  expect(await googleCommands(page)).toEqual([
    [
      'consent',
      'default',
      {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
    ],
    ['js', expect.any(Date)],
  ]);
  expect(requests).toHaveLength(1);

  await page.getByRole('button', { name: 'Analytics preferences' }).click();
  await banner.getByRole('button', { name: 'Allow', exact: true }).click();
  await expect
    .poll(async () => (await googleCommands(page)).at(-1)?.slice(0, 2))
    .toEqual(['event', 'page_view']);
  expect(requests).toHaveLength(1);

  await page.goto(`${observatory}/404.html?other-private-text`);
  await expect(
    page.getByRole('button', { name: 'Analytics preferences' }),
  ).toBeVisible();
  expect(await googleCommands(page)).toEqual([]);
  expect(requests).toHaveLength(1);
});
