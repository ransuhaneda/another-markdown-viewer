import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

const SITE_URL = "https://md-viewer.lancecarteciano.com/";
const file = (path: string): URL => new URL(`../${path}`, import.meta.url);
const read = (path: string): string => readFileSync(file(path), "utf8");

describe("search metadata", () => {
  it("uses the production URL for canonical and social metadata", () => {
    const html = read("index.html");
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}" />`);
    expect(html).toContain(`<meta property="og:url" content="${SITE_URL}" />`);
    expect(html).toContain(`content="${SITE_URL}images/social-preview.png"`);
    expect(existsSync(file("public/images/social-preview.png"))).toBe(true);
  });

  it("describes the app with valid structured data", () => {
    const json = read("index.html").match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    )?.[1];
    expect(JSON.parse(json ?? "")).toMatchObject({ "@type": "WebApplication", url: SITE_URL });
  });

  it("lists only the app in the sitemap and links it from robots.txt", () => {
    const locations = [...read("public/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)];
    expect(locations.map((match) => match[1])).toEqual([SITE_URL]);
    expect(read("public/robots.txt")).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
  });

  it("keeps missing pages out of search", () => {
    expect(read("public/404.html")).toContain('<meta name="robots" content="noindex" />');
  });
});
