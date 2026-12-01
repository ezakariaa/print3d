/**
 * The visitor's cookie choice, kept in localStorage. Audience measurement (Google Analytics) loads
 * only after "Tout accepter", and only when VITE_GA_MEASUREMENT_ID is set at build time.
 */
export type Consent = 'accepted' | 'refused';

const STORAGE_KEY = 'printma3d-cookie-consent';
const CHANGE_EVENT = 'printma3d:consent-change';
const OPEN_EVENT = 'printma3d:consent-open';

export const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || '';

export function getConsent(): Consent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'accepted' || value === 'refused' ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(consent: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, consent);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: consent }));
}

/** Shows the banner again, e.g. from "Gérer les cookies" in the footer. */
export function openConsentBanner() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onConsentOpen(listener: () => void) {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}

let analyticsLoaded = false;

type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

function loadAnalytics() {
  if (analyticsLoaded || !GA_MEASUREMENT_ID || getConsent() !== 'accepted') return;
  analyticsLoaded = true;
  const w = window as GtagWindow;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag('js', new Date());
  w.gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

/** Loads analytics now if already accepted, and later as soon as the visitor accepts. */
export function installAnalytics() {
  loadAnalytics();
  window.addEventListener(CHANGE_EVENT, () => {
    if (getConsent() === 'accepted') loadAnalytics();
    // Refusing after accepting: GA cookies stay until the next visit, where nothing loads.
  });
}
