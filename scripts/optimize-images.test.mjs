import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { optimizeImages } from "./optimize-images.mjs";

function fixture(t) {
  mkdirSync("tmp", { recursive: true });
  const publicRoot = mkdtempSync(resolve("tmp/cms-images-"));
  t.after(() => rmSync(publicRoot, { recursive: true, force: true }));
  const output = join(publicRoot, "assets/optimized");
  mkdirSync(join(publicRoot, "assets/images"), { recursive: true });
  return { publicRoot, output };
}

const photo = "/assets/images/photo.PNG";
const source = (color) =>
  sharp({
    create: { width: 2400, height: 1200, channels: 4, background: color },
  })
    .png()
    .toBuffer();

test("generates separate previews, deduplicates logos and preserves originals", async (t) => {
  const options = fixture(t);
  const bytes = await source("#22559988");
  const original = join(options.publicRoot, photo);
  writeFileSync(original, bytes);
  const data = {
    logo: photo,
    header: { logo: photo },
    gallery: [{ type: "image", image: photo }],
  };
  await optimizeImages(data, options);
  assert.equal(data.logo, data.header.logo);
  assert.equal(readdirSync(options.output).length, 3);
  for (const [url, width] of [
    [data.logo, 800],
    [data.gallery[0].image, 1920],
    [data.gallery[0].thumb, 640],
  ]) {
    const file = readFileSync(join(options.publicRoot, url));
    const meta = await sharp(file).metadata();
    assert.equal(meta.format, "webp");
    assert.equal(meta.hasAlpha, true);
    assert.equal(meta.width, width);
    assert.equal(meta.height, width / 2);
    assert(file.length < bytes.length);
  }
  assert.deepEqual(readFileSync(original), bytes);
});

test("keeps a custom thumbnail, video and non-raster media intact", async (t) => {
  const options = fixture(t);
  const data = [
    { type: "image", image: photo, thumb: "/assets/images/manual.svg" },
    { type: "video", image: "/assets/images/movie.mp4" },
    { type: "youtube", image: "https://www.youtube.com/embed/example" },
    { logo: "/assets/images/icon.gif", description: photo },
  ];
  const expected = structuredClone(data);
  writeFileSync(join(options.publicRoot, photo), await source("red"));
  await optimizeImages(data, options);
  assert.notEqual(data[0].image, photo);
  expected[0].image = data[0].image;
  assert.deepEqual(data, expected);
});

test("changes the URL on replacement and preserves the last valid batch on errors", async (t) => {
  const options = fixture(t);
  const original = join(options.publicRoot, photo);
  const render = async () => {
    const record = { logo: photo };
    await optimizeImages(record, options);
    return record.logo;
  };
  writeFileSync(original, await source("red"));
  const first = await render();
  assert.equal(await render(), first);
  writeFileSync(original, "broken");
  await assert.rejects(render(), /photo\.PNG/);
  assert(existsSync(join(options.publicRoot, first)));
  writeFileSync(original, await source("green"));
  const second = await render();
  assert.notEqual(first, second);
  assert.deepEqual(readdirSync(options.output), [basename(second)]);
});
