import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import site from "../src/app/shared/data/site.json" with { type: "json" };
import index from "../src/app/shared/data/site-index.generated.json" with { type: "json" };

const output = "dist/emac/browser";
const sitemap = readFileSync(join(output, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => match[1],
);
assert(urls.length > 2, "Sitemap must contain the rendered pages");
assert.equal(new Set(urls).size, urls.length, "Duplicate sitemap URL");
const expected = new Set([site.origin + "/", site.origin + "/promotions/"]);
for (const promotion of index.promotions) {
  const page = site.origin + "/promotions/" + promotion.id + "/";
  expected.add(page);
  if (promotion.galleryDescription !== null) expected.add(page + "gallery/");
}
assert.deepEqual(
  new Set(urls),
  expected,
  "Sitemap must match published content",
);

const titles = new Set();
const descriptions = new Set();
for (const url of urls) {
  const path = new URL(url).pathname;
  assert(path.endsWith("/"), `Missing trailing slash: ${url}`);
  const html = readFileSync(join(output, path, "index.html"), "utf8");
  const head = html.split("</head>")[0];
  assert(!html.includes("NaNpx"), `Invalid prerendered dimensions: ${url}`);
  assert.equal((head.match(/rel="canonical"/g) ?? []).length, 1, url);
  assert(head.includes(`rel="canonical" href="${url}"`), url);
  assert(head.includes(`property="og:url" content="${url}"`), url);
  assert.equal(
    (html.match(/<h1[ >]/g) ?? []).length,
    1,
    `One primary heading: ${url}`,
  );
  const image = head.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(image, "Missing Open Graph image: " + url);
  const asset = new URL(image);
  assert.equal(asset.origin, site.origin, url);
  const file = join(output, decodeURIComponent(asset.pathname));
  assert(
    statSync(file, { throwIfNoEntry: false })?.isFile(),
    "Missing image: " + file,
  );
  assert(head.includes(`name="twitter:image" content="${image}"`), url);
  const title = head.match(/<title>(.*?)<\/title>/)?.[1];
  const description = head.match(/name="description" content="(.*?)"/)?.[1];
  const schemas = [
    ...head.matchAll(
      /<script [^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs,
    ),
  ];
  assert.equal(schemas.length, 1, url);
  const page = JSON.parse(schemas[0][1]);
  assert.equal(page["@context"], "https://schema.org", url);
  assert.equal(page.url, url);
  assert(page.name && page.description, url);
  if (path === "/") {
    assert.equal(page.about["@type"], "EducationalOrganization");
  } else {
    const crumbs = page.breadcrumb.itemListElement;
    assert.equal(page.breadcrumb["@type"], "BreadcrumbList");
    assert.equal(crumbs.at(-1).item, url);
    for (const [i, crumb] of crumbs.entries()) {
      assert.equal(crumb.position, i + 1);
      assert(crumb.name && urls.includes(crumb.item), url);
    }
  }
  assert(title && !titles.has(title), `Missing or duplicate title: ${url}`);
  assert(
    description && !descriptions.has(description),
    `Missing or duplicate description: ${url}`,
  );
  assert(!description.includes("{{"), `Unresolved placeholder: ${url}`);
  assert(
    !/&lt;\/?(?:p|strong|span|br)[ >]/.test(description),
    `HTML in description: ${url}`,
  );
  assert(
    !head.includes('content="noindex'),
    `Indexable page marked noindex: ${url}`,
  );
  titles.add(title);
  descriptions.add(description);
  for (const link of html.matchAll(/href="(\/promotions[^"?#]*)"/g)) {
    assert(
      expected.has(site.origin + link[1]),
      "Unknown promotion link: " + link[1],
    );
    assert(link[1].endsWith("/"), `Noncanonical internal link: ${link[1]}`);
  }
}
const error = readFileSync(join(output, "404.html"), "utf8");
assert(error.includes('name="robots" content="noindex, follow"'));
assert(!error.includes('rel="canonical"'));
assert(!error.includes('id="emac-schema"'));
assert(!sitemap.includes("/404/"));
assert(!sitemap.includes("/maintenance/"));
assert(!error.includes('http-equiv="refresh"'));
console.log(
  `SEO verified: ${urls.length} pages with unique metadata, rendered headings, canonical links and an excluded 404 page.`,
);
