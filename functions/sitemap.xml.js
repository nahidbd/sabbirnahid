// sitemap.xml, built from content/site.json on each request so <lastmod> stays accurate on its own:
// it is the later of seo.updated and the newest article date. To add a page, add it to PAGES.
import { lastModified } from "../assets/js/render.mjs";

const PAGES = [
  { path: "/", changefreq: "weekly", priority: "1.0", photo: true },
  { path: "/cv", changefreq: "monthly", priority: "0.8" }
];

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  let base = url.origin, lastmod = "", photo = "", name = "";
  try {
    const r = await ctx.env.ASSETS.fetch(new URL("/content/site.json", url));
    if (r.ok) {
      const d = await r.json();
      base = ((d.seo && d.seo.url) || base).replace(/\/$/, "");
      lastmod = lastModified(d);
      photo = (d.person && d.person.photo) || "";
      name = (d.person && d.person.name) || "";
    }
  } catch (e) { /* fall back to the request's own address and no lastmod */ }

  const urls = PAGES.map(p =>
    "  <url><loc>" + base + p.path + "</loc>" + (lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "") +
    "<changefreq>" + p.changefreq + "</changefreq><priority>" + p.priority + "</priority>" +
    (p.photo && photo ? "<image:image><image:loc>" + (/^https?:/.test(photo) ? photo : base + photo) + "</image:loc></image:image>" : "") +
    "</url>").join("\n");
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls + "\n</urlset>\n";
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" }
  });
}
