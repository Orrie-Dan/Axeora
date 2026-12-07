/**
 * Title and description for every route. vite.config.ts reads this list to write one
 * HTML file per route (about.html, solutions/<slug>.html, 404.html), so crawlers and
 * link previews see each page's own tags; App applies the same values on client-side
 * navigation. Keep this file free of imports.
 */
export type PageMeta = { path: string; title: string; description: string };

export const SITE_NAME = "AxeOra UAE";

export const PAGES: PageMeta[] = [
  {
    path: "/",
    title: "AxeOra UAE | Sovereign Digital Infrastructure",
    description:
      "AxeOra UAE — AI, cybersecurity and sovereign digital infrastructure for governments and strategic enterprises.",
  },
  {
    path: "/about",
    title: "About AxeOra | An Emirati Partner for AI-Powered Digital Nations",
    description:
      "AxeOra is a UAE leader in AI, cybersecurity and sovereign digital infrastructure, supported by Mark Cables UAE and founded on the UAE's vision of technological leadership.",
  },
  {
    path: "/africa",
    title: "UAE–Africa Digital Bridge | AxeOra UAE",
    description:
      "AxeOra connects UAE innovation, investment and expertise with Africa's digital transformation ambitions through sovereign AI, cloud, cybersecurity and digital public infrastructure.",
  },
  {
    path: "/contact",
    title: "Contact AxeOra | Request a Briefing",
    description:
      "Talk to AxeOra about sovereign AI, cloud and cybersecurity programmes for governments and strategic enterprises, and request a briefing with our team.",
  },
  {
    path: "/solutions/ai-infrastructure",
    title: "AI Infrastructure | AxeOra UAE",
    description:
      "AxeOra designs and deploys AI-ready national infrastructure: AI data centres, sovereign AI platforms, national data lakes and LLM enablement for governments.",
  },
  {
    path: "/solutions/sovereign-cloud",
    title: "Sovereign Cloud & Digital Sovereignty | AxeOra UAE",
    description:
      "Sovereign cloud from AxeOra: full national ownership and control of critical digital assets, with data residency, operational independence and hybrid multi-cloud.",
  },
  {
    path: "/solutions/cybersecurity",
    title: "National Cybersecurity Programs | AxeOra UAE",
    description:
      "Security-by-design cybersecurity programmes from AxeOra and leading global partners, protecting government systems, critical infrastructure and citizen data.",
  },
  {
    path: "/solutions/digital-public-infrastructure",
    title: "Digital Public Infrastructure | AxeOra UAE",
    description:
      "AxeOra builds integrated digital public infrastructure (DPI) — national digital identity, wallets, payments and government super apps — for secure digital economies.",
  },
  {
    path: "/solutions/smart-cities",
    title: "Smart Cities & Intelligent Mobility | AxeOra UAE",
    description:
      "AI and computer vision for safer, smarter cities: AxeOra delivers urban command centres, intelligent mobility and enforcement systems for governments.",
  },
  {
    path: "/privacy",
    title: "Privacy Notice | AxeOra UAE",
    description: "How AxeOra UAE collects, uses and protects personal data submitted through this website.",
  },
  {
    path: "/terms",
    title: "Website Terms of Use | AxeOra UAE",
    description: "The terms that apply to your use of the AxeOra UAE website.",
  },
];

export const NOT_FOUND: PageMeta = {
  path: "/404",
  title: "Page not found | AxeOra UAE",
  description: "The page you requested is not part of the AxeOra site.",
};

export const SHARE_IMAGE = "/brand/share-1200x630.jpg";

export function findPageMeta(pathname: string): PageMeta {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PAGES.find((page) => page.path === path) ?? NOT_FOUND;
}
