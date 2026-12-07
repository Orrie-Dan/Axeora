/* Builds each route's HTML file from the built index.html so every URL is served as a
   static file with its own title, description, canonical link and share tags. */
import type { PageMeta } from "../src/pageMeta";

const escapeAttr = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escapeText = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export const normalizeOrigin = (origin: string) => origin.trim().replace(/\/+$/, "");

/** "/" → "index.html", "/about" → "about.html", "/solutions/x" → "solutions/x.html", "/404" → "404.html". */
export function pageFile(path: string): string {
  return path === "/" ? "index.html" : `${path.slice(1)}.html`;
}

export function pageHtml(html: string, page: PageMeta, origin: string, shareImage: string, siteName: string): string {
  const base = normalizeOrigin(origin);
  const notFound = page.path === "/404";
  const url = base + page.path;
  const tags = [
    notFound ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${escapeAttr(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeAttr(siteName)}" />`,
    `<meta property="og:title" content="${escapeAttr(page.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(page.description)}" />`,
    ...(notFound ? [] : [`<meta property="og:url" content="${escapeAttr(url)}" />`]),
    `<meta property="og:image" content="${escapeAttr(base + shareImage)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeText(page.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escapeAttr(page.description)}$2`)
    .replace("</head>", `  ${tags.join("\n    ")}\n  </head>`);
}

export function robotsTxt(origin: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${normalizeOrigin(origin)}/sitemap.xml\n`;
}

export function sitemapXml(origin: string, pages: PageMeta[]): string {
  const base = normalizeOrigin(origin);
  const urls = pages
    .filter((page) => page.path !== "/404")
    .map((page) => `  <url><loc>${escapeText(base + page.path)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
