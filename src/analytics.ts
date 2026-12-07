/**
 * Consent-gated Google Analytics 4.
 *
 * - Dormant unless a measurement ID (G-XXXXXXX) is configured.
 * - The Google tag loads only after the visitor clicks Accept in the banner;
 *   advertising storage and Google Signals stay off. A Global Privacy Control
 *   signal counts as a decline (the banner can still be reopened manually).
 * - The choice is kept in localStorage; `openConsentSettings()` reopens the
 *   banner so visitors can change it, and declining removes GA cookies.
 * - Tracks email / phone / WhatsApp link clicks as `contact_click` (param
 *   `method`). Page views, outbound clicks and file downloads come from GA4
 *   Enhanced Measurement (keep "page changes based on browser history" on so
 *   client-side navigation is counted).
 *
 * Shared by Oveliqt across client sites: keep the copies in step.
 */

export type ConsentText = {
  label: string;
  message: string;
  privacyLabel: string;
  accept: string;
  decline: string;
};

export type AnalyticsOptions = {
  measurementId?: string;
  privacyHref?: string;
  text?: Partial<ConsentText>;
};

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const STORAGE_KEY = "analytics-consent";
const BANNER_ID = "analytics-consent";
const MEASUREMENT_ID = /^G-[A-Z0-9]{4,}$/;

export const DEFAULT_CONSENT_TEXT: ConsentText = {
  label: "Cookie consent",
  message:
    "With your permission, we use Google Analytics cookies to understand how visitors use this website. No advertising cookies are used.",
  privacyLabel: "Privacy policy",
  accept: "Accept",
  decline: "Decline",
};

let config: { id: string; privacyHref?: string; text: ConsentText } | null = null;
let loaded = false; // gtag.js requested
let granted = false; // visitor has accepted in this page view
let clicksBound = false;

export function isValidMeasurementId(id: string | undefined): id is string {
  return typeof id === "string" && MEASUREMENT_ID.test(id.trim());
}

export function initAnalytics(options: AnalyticsOptions): void {
  if (typeof window === "undefined" || config) return;
  if (!isValidMeasurementId(options.measurementId)) return;
  config = {
    id: options.measurementId.trim(),
    privacyHref: options.privacyHref,
    text: { ...DEFAULT_CONSENT_TEXT, ...options.text },
  };
  const choice = readChoice();
  if (choice === "granted") loadGoogleTag();
  else if (choice === null && !globalPrivacyControl()) showBanner();
}

/** Sends a GA4 event; does nothing unless the visitor has accepted analytics. */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  if (granted && window.gtag) window.gtag("event", name, params);
}

/** Reopens the consent banner (footer "Cookie settings" link). */
export function openConsentSettings(): void {
  showBanner();
}

function readChoice(): "granted" | "denied" | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function saveChoice(value: "granted" | "denied"): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* storage blocked: the choice applies to this page view only */
  }
}

function globalPrivacyControl(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

function optOutKey(): string {
  return `ga-disable-${config!.id}`;
}

function loadGoogleTag(): void {
  if (!config) return;
  granted = true;
  (window as unknown as Record<string, unknown>)[optOutKey()] = false;
  if (loaded) {
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
    return;
  }
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag.js expects the Arguments object itself, not an array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", config.id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.id)}`;
  document.head.appendChild(script);
  bindContactClicks();
}

/** Declining after accepting: stop all sending (Google's documented opt-out flag) and drop GA cookies. */
function revoke(): void {
  if (!config) return;
  granted = false;
  if (loaded) {
    (window as unknown as Record<string, unknown>)[optOutKey()] = true;
    window.gtag?.("consent", "update", { analytics_storage: "denied" });
  }
  clearGoogleCookies();
}

function clearGoogleCookies(): void {
  const names = document.cookie
    .split(";")
    .map((part) => part.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_") || name === "_gid");
  const host = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < host.length - 1; i += 1) domains.push(`; domain=.${host.slice(i).join(".")}`);
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

export function contactMethod(href: string): "email" | "phone" | "whatsapp" | null {
  const value = href.trim().toLowerCase();
  if (value.startsWith("mailto:")) return "email";
  if (value.startsWith("tel:")) return "phone";
  if (/^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)\//.test(value) || value.startsWith("whatsapp:")) {
    return "whatsapp";
  }
  return null;
}

function bindContactClicks(): void {
  if (clicksBound) return;
  clicksBound = true;
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]");
      const method = link ? contactMethod(link.getAttribute("href") || "") : null;
      if (method) trackEvent("contact_click", { method, page_path: window.location.pathname });
    },
    true,
  );
}

const STYLE = `
#${BANNER_ID}{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:440px;box-sizing:border-box;padding:18px 20px;border-radius:10px;background:#111418;color:#f4f5f7;font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.28)}
#${BANNER_ID} p{margin:0 0 14px}
#${BANNER_ID} a{color:inherit;text-decoration:underline;text-underline-offset:2px}
#${BANNER_ID} .ac-actions{display:flex;gap:10px}
#${BANNER_ID} button{flex:1;min-height:44px;padding:0 16px;border:1px solid #f4f5f7;border-radius:6px;background:transparent;color:#f4f5f7;font:inherit;font-weight:600;cursor:pointer}
#${BANNER_ID} button:hover{background:#f4f5f7;color:#111418}
#${BANNER_ID} button:focus-visible,#${BANNER_ID} a:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}
@media print{#${BANNER_ID}{display:none}}
`;

function showBanner(): void {
  if (!config || document.getElementById(BANNER_ID)) return;
  const { text, privacyHref } = config;

  if (!document.getElementById(`${BANNER_ID}-style`)) {
    const style = document.createElement("style");
    style.id = `${BANNER_ID}-style`;
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  const banner = document.createElement("section");
  banner.id = BANNER_ID;
  banner.setAttribute("aria-label", text.label);

  const message = document.createElement("p");
  message.textContent = `${text.message} `;
  if (privacyHref) {
    const link = document.createElement("a");
    link.href = privacyHref;
    link.textContent = text.privacyLabel;
    message.appendChild(link);
  }

  const actions = document.createElement("div");
  actions.className = "ac-actions";
  const decline = button(text.decline, () => {
    saveChoice("denied");
    banner.remove();
    revoke();
  });
  const accept = button(text.accept, () => {
    saveChoice("granted");
    banner.remove();
    loadGoogleTag();
  });
  actions.append(decline, accept);
  banner.append(message, actions);
  document.body.appendChild(banner);
}

function button(label: string, onClick: () => void): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.addEventListener("click", onClick);
  return el;
}
