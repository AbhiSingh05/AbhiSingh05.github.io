import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { links, person, site } from "./src/data/portfolio.ts";

/** The configured address, or the one the host reports while building. Empty when there is none. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const url = (site.url || process.env.SITE_URL || (vercel ? `https://${vercel}` : "")).replace(/\/$/, "");

const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

/** Fills the head of index.html, the sitemap and robots.txt from src/data/portfolio.ts. */
function seo(): Plugin {
  const personData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    jobTitle: "Full Stack Developer",
    description: person.headline,
    ...(url && { url: `${url}/`, image: `${url}/${person.photo.large}` }),
    address: { "@type": "PostalAddress", addressLocality: "Ghaziabad", addressCountry: "IN" },
    affiliation: { "@type": "CollegeOrUniversity", name: "Raj Kumar Goel Institute of Technology" },
    sameAs: [links.github, links.linkedin, links.instagram].filter(Boolean),
  };
  return {
    name: "seo-from-config",
    transformIndexHtml: (html) =>
      (url ? html : html.replace(/^.*%URL%.*\n/gm, "").replace(/^<meta property="og:image:.*\n/gm, ""))
        .replaceAll("%TITLE%", escape(site.title))
        .replaceAll("%DESCRIPTION%", escape(site.description))
        .replaceAll("%URL%", url)
        .replaceAll("%NAME%", escape(person.name))
        .replaceAll("%HEADLINE%", escape(person.headline))
        .replaceAll("%LEAD%", escape(person.lead))
        .replaceAll("%GITHUB%", links.github)
        .replace("%PERSON%", JSON.stringify(personData).replaceAll("<", "\\u003c")),
    generateBundle() {
      const day = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\n${url && `\nSitemap: ${url}/sitemap.xml\n`}` });
      if (url) this.emitFile({
        type: "asset", fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc><lastmod>${day}</lastmod></url>\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  // Relative paths work on a user page, a project page and Vercel alike.
  base: "./",
  plugins: [react(), tailwindcss(), seo()],
});
