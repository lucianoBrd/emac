import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import school from "../src/app/shared/data/emac.generated.json" with { type: "json" };
import promotions from "../src/app/shared/data/promotions.generated.json" with { type: "json" };

const output = "dist/emac/browser";
const manifest = JSON.parse(
  readFileSync(join(output, "manifest.webmanifest"), "utf8"),
);
const worker = JSON.parse(readFileSync(join(output, "ngsw.json"), "utf8"));
assert.equal(manifest.display, "standalone");
assert.equal(manifest.start_url, "/");
assert.equal(manifest.scope, "/");
assert.equal(worker.navigationRequestStrategy, "freshness");
assert(existsSync(join(output, "ngsw-worker.js")));
for (const icon of manifest.icons) {
  const png = readFileSync(join(output, icon.src));
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes);
}
assert(manifest.icons.some((icon) => icon.purpose === "maskable"));
for (const [url, hash] of Object.entries(worker.hashTable)) {
  const content = readFileSync(join(output, url));
  assert.equal(
    createHash("sha1").update(content).digest("hex"),
    hash,
    `Invalid service worker hash after postprocessing: ${url}`,
  );
  assert(
    !/\.(mp4|mp3|wav|ogg)$/i.test(url),
    `Audio and video must not be precached by the PWA: ${url}`,
  );
}
assert(
  worker.assetGroups.some(
    (group) =>
      group.installMode === "prefetch" && group.urls.includes(worker.index),
  ),
  `Offline entry point ${worker.index} must be precached`,
);
assert(worker.hashTable[worker.index], "Missing offline entry point hash");
const stylesheet = Object.keys(worker.hashTable).find((url) =>
  /^\/styles-[^/]+\.css$/.test(url),
);
assert(stylesheet, "Missing global stylesheet in the service worker manifest");
const css = readFileSync(join(output, stylesheet), "utf8");
for (const name of [
  "fontawesome-webfont",
  "flaticon_music",
  "flaticon_setting",
]) {
  const font = Object.keys(worker.hashTable).find(
    (url) => url.startsWith(`/media/${name}-`) && url.endsWith(".woff2"),
  );
  assert(font, `Missing offline icon font: ${name}`);
  assert(css.includes(font), `Stylesheet does not reference ${font}`);
}
assert(!existsSync(join(output, "assets/scss")), "Unexpected Sass sources");
assert(!existsSync(join(output, "assets/fonts")), "Duplicate font directory");
for (const [url] of JSON.stringify([school, promotions]).matchAll(
  /\/assets\/optimized\/[a-f0-9]+\.webp/g,
)) {
  assert(worker.hashTable[url], `Missing optimized image in PWA: ${url}`);
}
const html = readFileSync(join(output, "index.html"), "utf8");
assert(html.includes('rel="manifest" href="/manifest.webmanifest"'));
assert(html.includes('rel="apple-touch-icon"'));
console.log(
  "PWA verified: manifest, icon dimensions, offline entry point and service worker integrity.",
);
