import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { pageFile, pageHtml, robotsTxt, sitemapXml } from "./build/page-html";
import { NOT_FOUND, PAGES, SHARE_IMAGE, SITE_NAME } from "./src/pageMeta";

/* Public site address for canonical links, share tags, robots.txt and the sitemap.
   Override with VITE_SITE_URL. */
const DEFAULT_SITE_URL = "https://www.axeora.ai";

/* Writes one HTML file per route (plus 404.html), robots.txt and sitemap.xml into dist/.
   public/.htaccess maps clean URLs (/about) to these files on the LiteSpeed/Apache host. */
function pageEntries(siteUrl: string): Plugin {
  return {
    name: "axeora-page-entries",
    apply: "build",
    async writeBundle({ dir }) {
      if (!dir) return;
      const html = await readFile(join(dir, "index.html"), "utf8");
      const pages = [...PAGES, NOT_FOUND];
      for (const page of pages) {
        const file = join(dir, pageFile(page.path));
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, pageHtml(html, page, siteUrl, SHARE_IMAGE, SITE_NAME));
      }
      await writeFile(join(dir, "robots.txt"), robotsTxt(siteUrl));
      await writeFile(join(dir, "sitemap.xml"), sitemapXml(siteUrl, pages));
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), pageEntries(loadEnv(mode, process.cwd(), "VITE_").VITE_SITE_URL || DEFAULT_SITE_URL)],
  server: { port: 5174 },
}));
