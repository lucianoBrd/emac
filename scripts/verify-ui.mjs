import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join, sep } from "node:path";
import { chromium } from "playwright-core";
import promotions from "../src/app/shared/data/promotions.generated.json" with { type: "json" };

const output = "dist/emac/browser";
const files = new Set(
  readdirSync(output, { recursive: true }).map((file) =>
    file.split(sep).join("/"),
  ),
);
const origin = "https://emac.test";
const browser = await chromium.launch(
  process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN }
    : { channel: "chrome" },
);

async function verify(width) {
  const page = await browser.newPage({
    viewport: { width, height: 850 },
    serviceWorkers: "block",
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Serve only the build under test. Never request remote media in CI.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const file =
      decodeURIComponent(url.pathname.slice(1)) +
      (url.pathname.endsWith("/") ? "index.html" : "");
    if (url.origin !== origin || !files.has(file)) return route.abort();
    return route.fulfill({ path: join(output, file) });
  });
  await page.goto(origin + "/promotions/");
  const menu = page.locator("app-menu");
  const mobile = width < 992;
  if (mobile) {
    await menu.locator("[aria-controls=togglebtn]").click();
  } else {
    const color = (el) => getComputedStyle(el).color;
    assert.equal(
      await menu.locator("button.dropdown").evaluate(color),
      await menu.locator(".main-menu > li > a").evaluate(color),
      "The menu button should have the same contrast as the home link",
    );
  }
  await menu.locator("button.dropdown").click();
  if (mobile) await menu.locator("button.menu-head").first().click();
  const link = menu.locator(".mega-menu-container a").first();
  await link.waitFor({ state: "visible" });
  const icon = await link
    .locator("i")
    .evaluate((el) => getComputedStyle(el, "::before").content);
  assert(!["none", "normal", '""'].includes(icon), "Missing dynamic menu icon");
  await page.screenshot({ path: `tmp/ui/navigation-${width}.png` });
  await link.press("Escape");
  await link.waitFor({ state: "hidden" });

  await page.locator("app-copyright button").first().click();
  await page.locator(".modal.show .modal-content").waitFor();
  await page.locator(".modal-backdrop.show").waitFor();
  await page.keyboard.press("Escape");

  for (const promotion of promotions.filter((p) => p.gallery)) {
    const path = origin + "/promotions/" + promotion.id + "/";
    await page.goto(path);
    const carousel = page.locator(
      "promotion-detail-gallery .owl-carousel.owl-loaded",
    );
    await carousel.waitFor();
    await carousel.scrollIntoViewIfNeeded();
    const slide = carousel.locator(".owl-item.active").first();
    await slide.locator("img").waitFor();
    await carousel
      .locator(".owl-item.active img")
      .evaluateAll((images) =>
        Promise.all(images.map((image) => image.decode())),
      );
    const box = await slide.boundingBox();
    assert(box.width > 0 && box.width <= width, "Invalid carousel slide width");
    await page.screenshot({
      path: `tmp/ui/gallery-${promotion.id}-${width}.png`,
    });
    await page.goto(path + "gallery/");
    const controls = page.locator("promotions-gallery figure button");
    assert.equal(await controls.count(), promotion.gallery.gallery.length);
    assert.equal(
      await controls
        .and(
          page.getByRole("button", { name: /^Ouvrir (la photo|la vidéo) .+/ }),
        )
        .count(),
      await controls.count(),
    );
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`UI verified at ${width}px: menu, modal and galleries.`);
}

try {
  for (const width of [390, 1440]) await verify(width);
} finally {
  await browser.close();
}
