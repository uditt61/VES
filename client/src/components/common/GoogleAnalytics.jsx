import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initAnalytics, isExcludedRoute, trackPageView } from '../../utils/analytics.js';

/**
 * Initializes GA4 and emits page_view events on public SPA route changes.
 * Admin routes (/admin/*) are automatically excluded.
 */
export const GoogleAnalytics = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (isExcludedRoute(pathname)) {
      return undefined;
    }

    // Wait briefly so react-helmet-async updates document.title before recording
    const timerId = window.setTimeout(() => {
      trackPageView(`${pathname}${search}`, document.title);
    }, 50);

    return () => window.clearTimeout(timerId);
  }, [pathname, search]);

  return null;
};

export default GoogleAnalytics;
