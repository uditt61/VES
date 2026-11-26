const DEFAULT_MEASUREMENT_ID = 'G-NPM75B0FV1';

export const GA_MEASUREMENT_ID =
  import.meta.env.VITE_GA_MEASUREMENT_ID ?? DEFAULT_MEASUREMENT_ID;

const EXCLUDED_PATH_PREFIXES = ['/admin'];

let initialized = false;

/**
 * Returns true when GA4 should actively load and send events.
 * Active in production builds by default, or in dev when VITE_GA_DEBUG=true.
 */
export const isAnalyticsEnabled = () => {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID) {
    return false;
  }
  return import.meta.env.PROD || import.meta.env.VITE_GA_DEBUG === 'true';
};

/**
 * Returns true for routes that should not be tracked (e.g. admin portal).
 */
export const isExcludedRoute = (pathname = '') =>
  EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

/**
 * Dynamically loads Google tag (gtag.js) and configures GA4 once.
 * Uses send_page_view: false so SPA route changes are tracked without duplicates.
 */
export const initAnalytics = () => {
  if (!isAnalyticsEnabled() || initialized) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };

  if (!document.querySelector(`script[data-ga-id="${GA_MEASUREMENT_ID}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      GA_MEASUREMENT_ID
    )}`;
    script.dataset.gaId = GA_MEASUREMENT_ID;
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
  });

  initialized = true;
};

/**
 * Sends a GA4 page_view event for public SPA routes.
 */
export const trackPageView = (path, title) => {
  if (!isAnalyticsEnabled() || isExcludedRoute(path)) {
    return;
  }

  initAnalytics();

  if (typeof window.gtag !== 'function') {
    return;
  }

  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
};

/**
 * Sends a custom GA4 event (never pass PII such as names, emails, or phones).
 */
export const trackEvent = (eventName, params = {}) => {
  if (!isAnalyticsEnabled() || isExcludedRoute(window.location.pathname)) {
    return;
  }

  initAnalytics();

  if (typeof window.gtag !== 'function') {
    return;
  }

  window.gtag('event', eventName, params);
};
