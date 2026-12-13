type Choice = 'allow' | 'decline';

type AnalyticsWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: (...command: unknown[]) => void;
};

const preferenceKey = 'circumscope.analytics.v1';

function parseChoice(value: string | null): Choice | null {
  return value === 'allow' || value === 'decline' ? value : null;
}

function readChoice(fallback: Choice | null): Choice | null {
  try {
    return parseChoice(localStorage.getItem(preferenceKey));
  } catch {
    return fallback;
  }
}

function referrerOrigin(): string {
  if (!document.referrer) return '';
  const referrer = new URL(document.referrer);
  return ['https:', 'http:'].includes(referrer.protocol) ? referrer.origin : '';
}

function initializePreferences() {
  const panel = document.querySelector<HTMLElement>('#analytics-preferences');
  const settings = document.querySelector<HTMLButtonElement>(
    '.analytics-settings',
  );
  const footer = settings?.closest('footer');
  const title = panel?.querySelector<HTMLElement>('h2');
  const currentChoice = panel?.querySelector<HTMLElement>(
    '[data-current-choice]',
  );
  const bannerAnchor = panel?.previousElementSibling;
  const measurementId = panel?.dataset.measurementId;
  if (
    !panel ||
    !settings ||
    !footer ||
    !title ||
    !currentChoice ||
    !bannerAnchor ||
    !measurementId ||
    !/^G-[A-Z0-9]+$/.test(measurementId)
  ) {
    return;
  }

  const pageLocation = panel.dataset.pageLocation;
  const analyticsWindow = window as AnalyticsWindow;
  const disabledKey = `ga-disable-${measurementId}` as const;
  let choice: Choice | null = null;
  let settingsOpen = false;
  let script: HTMLScriptElement | undefined;
  let tagReady = false;
  let pageViewSent = false;

  const gtag: NonNullable<AnalyticsWindow['gtag']> = function () {
    (analyticsWindow.dataLayer ??= []).push(arguments);
  };

  function sendPageView() {
    if (choice !== 'allow' || !tagReady || pageViewSent) return;
    const page = {
      page_location: pageLocation,
      page_referrer: referrerOrigin(),
      page_title: document.title,
    };
    gtag('config', measurementId, {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
    });
    Reflect.set(analyticsWindow, disabledKey, false);
    gtag('event', 'page_view', { ...page, send_to: measurementId });
    pageViewSent = true;
  }

  function enableAnalytics() {
    if (!pageLocation) return;
    if (pageViewSent) {
      Reflect.set(analyticsWindow, disabledKey, false);
      return;
    }
    if (!script) {
      // Keep collection disabled until the tag can send our sanitized page view.
      Reflect.set(analyticsWindow, disabledKey, true);
      analyticsWindow.gtag = gtag;
      gtag('consent', 'default', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      gtag('js', new Date());
      script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      script.addEventListener('load', () => {
        // Let the tag finish its startup task while collection is disabled.
        window.setTimeout(() => {
          tagReady = true;
          sendPageView();
        }, 0);
      });
      document.head.append(script);
    }
    sendPageView();
  }

  const render = () => {
    panel.hidden = !settingsOpen && choice !== null;
    currentChoice.hidden = !settingsOpen;
    currentChoice.textContent =
      choice === 'allow' ? 'Analytics is on.' : 'Analytics is off.';
    if (settingsOpen || panel.hidden) {
      settings.setAttribute('aria-expanded', String(settingsOpen));
    } else {
      settings.removeAttribute('aria-expanded');
    }
  };

  const updateChoice = (nextChoice: Choice | null) => {
    if (nextChoice === choice) return;
    choice = nextChoice;
    const restoreMainFocus =
      !settingsOpen &&
      choice !== null &&
      panel.contains(document.activeElement);
    if (choice === 'allow') {
      enableAnalytics();
    } else {
      Reflect.set(analyticsWindow, disabledKey, true);
      for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
        const expired = `${name}=; Max-Age=0; Path=/`;
        document.cookie = expired;
        document.cookie = `${expired}; Domain=${window.location.hostname}`;
      }
    }
    render();
    if (restoreMainFocus) document.getElementById('main')?.focus();
  };

  const showSettings = (open: boolean) => {
    settingsOpen = open;
    panel.toggleAttribute('data-settings-open', open);
    if (open) {
      footer.append(panel);
    } else {
      bannerAnchor.after(panel);
    }
    render();
    (open ? title : settings).focus();
  };

  settings.hidden = false;
  settings.setAttribute('aria-controls', panel.id);
  settings.addEventListener('click', () => showSettings(!settingsOpen));
  panel.addEventListener('keydown', (event) => {
    if (settingsOpen && event.key === 'Escape') showSettings(false);
  });
  for (const button of panel.querySelectorAll<HTMLButtonElement>(
    '[data-choice]',
  )) {
    button.addEventListener('click', () => {
      const selected = parseChoice(button.dataset.choice ?? null);
      if (!selected) return;
      try {
        localStorage.setItem(preferenceKey, selected);
      } catch {
        // Keep the choice for this page if storage is unavailable.
      }
      updateChoice(selected);
      if (settingsOpen) showSettings(false);
    });
  }
  window.addEventListener('storage', (event) => {
    if (event.key === preferenceKey || event.key === null) {
      updateChoice(readChoice(choice));
    }
  });
  window.addEventListener('pageshow', () => updateChoice(readChoice(choice)));

  updateChoice(readChoice(choice));
  render();
}

initializePreferences();
