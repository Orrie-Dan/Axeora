import { useEffect } from "react";
import { findPageMeta } from "./pageMeta";

function setTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/**
 * Keeps the title, description, canonical link and og:url in step with client-side
 * navigation. Each URL's own HTML file (written at build time) already carries the
 * same values for crawlers and first loads.
 */
export default function usePageMeta(pathname: string) {
  useEffect(() => {
    const page = findPageMeta(pathname);
    document.title = page.title;
    setTag('meta[name="description"]', () => Object.assign(document.createElement("meta"), { name: "description" }), "content", page.description);
    setTag('meta[property="og:title"]', () => { const m = document.createElement("meta"); m.setAttribute("property", "og:title"); return m; }, "content", page.title);
    setTag('meta[property="og:description"]', () => { const m = document.createElement("meta"); m.setAttribute("property", "og:description"); return m; }, "content", page.description);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const ogUrl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (canonical) {
      const url = new URL(canonical.href);
      const href = `${url.origin}${page.path}`;
      if (page.path === "/404") canonical.remove();
      else {
        canonical.href = href;
        ogUrl?.setAttribute("content", href);
      }
    }
  }, [pathname]);
}
