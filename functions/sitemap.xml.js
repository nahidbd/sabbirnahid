// sitemap.xml, built from content/site.json on each request so <lastmod> stays accurate on its own:
// it is the later of seo.updated and the newest article date. To add a page, add it to PAGES.
import { lastModified } from "../assets/js/render.mjs";

const PAGES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/cv", changefreq: "monthly", priority: "0.8" }
];

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  let base = url.origin, lastmod = "";
  try {
    const r = await ctx.env.ASSETS.fetch(new URL("/content/site.json", url));
    if (r.ok) {
      const d = await r.json();
      base = ((d.seo && d.seo.url) || base).replace(/\/$/, "");
      lastmod = lastModified(d);
    }
  } catch (e) { /* fall back to the request's own address and no lastmod */ }

  const urls = PAGES.map(p =>
    "  <url><loc>" + base + p.path + "</loc>" + (lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "") +
    "<changefreq>" + p.changefreq + "</changefreq><priority>" + p.priority + "</priority></url>").join("\n");
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "\n</urlset>\n";
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" }
  });
}
