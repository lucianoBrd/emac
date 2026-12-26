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

// A theme class change can precede the end of inherited color transitions.
async function waitForTransitions(locator) {
  await locator.evaluate((el) =>
    Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
  );
}

async function verifyMenuStyle(page) {
  const menu = page.locator("app-menu .main-menu");
  await waitForTransitions(menu);
  const style = (el) => {
    const { color, fontSize, padding } = getComputedStyle(el);
    return { color, fontSize, padding };
  };
  assert.deepEqual(
    await menu.locator(":scope > li > button.dropdown").evaluate(style),
    await menu.locator(":scope > li > a").evaluate(style),
    `Menu style mismatch on ${page.url()}`,
  );
}

async function verifyBreadcrumb(page) {
  const trail = page.locator("app-breadcrumb ul");
  await waitForTransitions(trail);
  const { current, link, gap } = await trail.evaluate((el) => {
    const style = (node) => {
      const { color, fontSize } = getComputedStyle(node);
      return { color, fontSize };
    };
    const active = el.querySelector('[aria-current="page"]');
    return {
      current: style(active),
      link: style(el.querySelector("a")),
      gap: parseFloat(getComputedStyle(active.parentElement).columnGap),
    };
  });
  assert.deepEqual(current, link);
  assert(
    gap > 0,
    "Missing space between the breadcrumb separator and the page name",
  );
}

async function verifyActions(page, width) {
  const panel = page.locator(".theme-pannel-main");
  const direction = panel.locator("button").first();
  const theme = panel.locator(".dark-light-btn button").first();
  const dimensions = (el) => {
    const { padding, borderWidth, fontSize, height } = getComputedStyle(el);
    return { padding, borderWidth, fontSize, height };
  };
  const initial = await direction.evaluate(dimensions);
  assert.equal(initial.padding, "0px");
  assert.equal(initial.borderWidth, "0px");
  if (width <= 575) assert.equal(initial.fontSize, "10px");
  assert.deepEqual(initial, await theme.evaluate(dimensions));
  await direction.click();
  await panel.locator("#ltr_btn").waitFor();
  if (await page.locator("app-music-player").count()) {
    await verifyMiniPlayer(page, "270deg");
  }
  assert.deepEqual(await direction.evaluate(dimensions), initial);
  if (await page.locator("app-breadcrumb").count()) {
    await verifyBreadcrumb(page);
  }
  if (width < 992) {
    assert.equal(
      await page
        .locator("app-menu button.dropdown")
        .evaluate((el) => getComputedStyle(el).textAlign),
      "right",
    );
  }
  await direction.click();
  await panel.locator("#rtl_btn").waitFor();

  await theme.click();
  await page.locator("body.dark").waitFor();
  await verifyMenuStyle(page);
  if (await page.locator("app-breadcrumb").count()) {
    await verifyBreadcrumb(page);
  }
  const footer = page.locator("app-copyright");
  await waitForTransitions(footer);
  const typography = (el) => {
    const { fontSize, color } = getComputedStyle(el);
    return { fontSize, color };
  };
  assert.deepEqual(
    await footer.locator("button").first().evaluate(typography),
    await footer.locator('a[href="/sitemap.xml"]').evaluate(typography),
  );
  await theme.click();
  await page.locator("body.light").waitFor();
}

async function verifySearch(page, width) {
  const search = page.locator("#promotion-search");
  const clear = page.getByRole("button", { name: "Effacer la recherche" });
  await search.fill("general");
  await clear.waitFor();
  const field = await search.boundingBox();
  const panel = await page.locator(".theme-pannel-main").boundingBox();
  assert(field.x + field.width < panel.x, "Search overlaps the settings panel");
  assert(
    await search.evaluate((el) => {
      const style = getComputedStyle(el);
      return style.outlineStyle === "solid" && style.boxShadow === "none";
    }),
    "Expected a single focus outline on the search field",
  );
  const reset = await clear.boundingBox();
  assert(Math.abs(reset.x + reset.width / 2 - field.x - field.width / 2) < 1);
  await page.locator("app-filter section").screenshot({
    path: `tmp/ui/search-${width}.png`,
  });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  assert(await clear.evaluate((el) => el.matches(":focus-visible")));
  await page.keyboard.press("Enter");
  await clear.waitFor({ state: "hidden" });
  assert.equal(await search.inputValue(), "");
  assert(await search.evaluate((el) => el === document.activeElement));
}

async function verifyPromotionCards(page) {
  const cards = page.locator("promotions-list app-promotion-card");
  assert.equal(await cards.count(), promotions.length);
  const rows = await cards.evaluateAll((items) =>
    items.map((item) => ({
      top: item.getBoundingClientRect().top,
      action: item.querySelector("a").getBoundingClientRect().top,
      overflow: item.scrollWidth > item.clientWidth,
    })),
  );
  const positions = new Map();
  for (const { top, action, overflow } of rows) {
    assert(!overflow, "Promotion card content is too wide");
    if (!positions.has(top)) positions.set(top, action);
    assert(
      Math.abs(positions.get(top) - action) < 1,
      "Misaligned promotion links",
    );
  }
}

async function verifyPromotionInfo(page) {
  const school = page.locator("app-info .school-name");
  assert(
    await school.evaluate((el) => {
      const initials = getComputedStyle(el).color;
      const words = [...el.querySelectorAll("span")];
      return (
        words.length > 0 &&
        words.every((word) => getComputedStyle(word).color !== initials)
      );
    }),
    "The EMAC initials should stand out from the school name",
  );
  const toggle = page.locator("app-info .accordion-button");
  if (await toggle.count()) {
    assert(
      await toggle.evaluate((el) => {
        const { backgroundColor, color } = getComputedStyle(el);
        return (
          backgroundColor !== "rgba(0, 0, 0, 0)" && backgroundColor !== color
        );
      }),
      "The information button needs a visible background",
    );
  }
}

async function verifyListReturn(page) {
  const search = page.locator("#promotion-search");
  const query = "n° " + promotions[0].number;
  await search.fill(query);
  await page.waitForURL((url) => url.searchParams.get("q") === query);
  const card = page.locator("promotions-list app-promotion-card");
  await card.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const offset = await page.evaluate(() => scrollY);
  const image = await card.locator("img").boundingBox();
  await page.mouse.click(image.x + image.width / 2, image.y + image.height / 2);
  await page.getByRole("button", { name: "Retour aux résultats" }).click();
  await search.waitFor();
  assert.equal(await search.inputValue(), query);
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 2, offset);
}

async function verifyViewer(page, controls, items, width) {
  const index = items.findIndex((item) => item.type === "image");
  if (index < 0) return;
  const trigger = controls.nth(index);
  await trigger.scrollIntoViewIfNeeded();
  const offset = await page.evaluate(() => scrollY);
  await trigger.click();
  const viewer = page.locator(".viewer");
  await viewer.locator("img").evaluate((el) => el.decode());
  const rect = await viewer.boundingBox();
  assert.equal(rect.width, width);
  await viewer.screenshot({ path: `tmp/ui/zoom-${width}.png` });
  await viewer.getByRole("button", { name: "Agrandir la photo" }).click();
  assert(
    await viewer
      .locator(".media.zoom")
      .evaluate((el) => el.scrollWidth > el.clientWidth && el.scrollLeft > 0),
  );
  await viewer.getByRole("button", { name: "Réduire la photo" }).click();
  if (items[index + 1]?.type === "image") {
    await page.keyboard.press("ArrowRight");
    await viewer
      .getByText(`${index + 2} / ${items.length}`, { exact: true })
      .waitFor();
  }
  await page.keyboard.press("Escape");
  await viewer.waitFor({ state: "detached" });
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 2, offset);
  assert(await trigger.evaluate((el) => el === document.activeElement));
}

async function verifyTradition(page, width) {
  const entry = page.locator("emac-tradition button.tradition-entry").first();
  const name = (await entry.innerText()).trim();
  await entry.focus();
  await entry.press("Enter");
  const dialog = page.getByRole("dialog", { name });
  await dialog.waitFor();
  const photo = dialog.locator(".tradition-image");
  await photo.evaluate((img) => img.decode());
  assert.equal(
    await photo.getAttribute("src"),
    await entry.locator("img").getAttribute("src"),
  );
  const body = dialog.locator(".modal-body");
  assert(await body.evaluate((el) => el.scrollWidth <= el.clientWidth));
  await page.screenshot({ path: `tmp/ui/tradition-${width}.png` });
  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const close = dialog.locator(".modal-header button");
  const box = await close.boundingBox();
  assert(box.y >= 0 && box.x >= 0 && box.x + box.width <= width);
  await close.click();
  await dialog.waitFor({ state: "hidden" });
  await entry.locator("img").click();
  await dialog.locator(".modal-body button").click();
  await dialog.waitFor({ state: "hidden" });
}

async function verifyMiniPlayer(page, direction = "90deg") {
  const mini = page.locator("app-music-player .music-container");
  assert(
    await mini.evaluate((el, angle) => {
      const player = getComputedStyle(el.querySelector(".play-bg"));
      const outer = getComputedStyle(el, "::before");
      const inner = getComputedStyle(el, "::after");
      return (
        el.scrollWidth <= el.clientWidth &&
        parseFloat(outer.width) > parseFloat(inner.width) &&
        parseFloat(inner.width) > parseFloat(player.width) &&
        [player, outer, inner].every((style) =>
          style.backgroundImage.includes(`linear-gradient(${angle}`),
        )
      );
    }, direction),
    `Expected three visible mini player gradients at ${direction} on ${page.url()}`,
  );
}

async function verifyPlayer(page, width) {
  const playlist = page.getByRole("button", { name: "Liste des morceaux" });
  if (!(await playlist.count())) return;
  await verifyMiniPlayer(page);
  await page.locator(".dark-light-btn button").first().click();
  await page.locator("body.dark").waitFor();
  await verifyMiniPlayer(page);
  await page.locator("app-music-player .music-container").screenshot({
    path: `tmp/ui/mini-player-${width}.png`,
  });
  await playlist.click();
  const player = page.locator("#side-section");
  await player.waitFor();
  const background = (el) => getComputedStyle(el).backgroundColor;
  assert.equal(
    await player.evaluate(background),
    await page.locator("body").evaluate(background),
  );
  const slider = player.getByRole("slider");
  assert.equal(
    await slider.evaluate((el) => getComputedStyle(el).appearance),
    "none",
  );
  assert((await slider.boundingBox()).height >= 24);
  const bar = player.locator(".jp-seek-bar");
  assert.equal(await bar.evaluate((el) => el.offsetHeight), 6);
  assert.equal(await bar.evaluate(background), "rgb(218, 188, 75)");
  await player.screenshot({ path: `tmp/ui/player-${width}.png` });
  await page.keyboard.press("Escape");
  await player.waitFor({ state: "hidden" });
}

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
  await verifyMenuStyle(page);
  await verifySearch(page, width);
  await verifyPromotionCards(page);
  await verifyActions(page, width);
  if (mobile) {
    await menu.locator("[aria-controls=togglebtn]").click();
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
  await page.locator(".modal").waitFor({ state: "hidden" });
  await verifyListReturn(page);

  for (const promotion of promotions.filter((p) => p.gallery)) {
    const path = origin + "/promotions/" + promotion.id + "/";
    await page.goto(path);
    await verifyPromotionInfo(page);
    if (promotion.song?.music) await verifyMiniPlayer(page);
    if (promotion.album) {
      const cover = await page
        .locator("app-music-album .img-album")
        .boundingBox();
      const name = await page.locator("app-music-album .name").boundingBox();
      assert(
        name.y >= cover.y + cover.height,
        "Album title covers the artwork",
      );
    }
    await verifyMenuStyle(page);
    await page.locator(".dark-light-btn button").first().click();
    await page.locator("body.dark").waitFor();
    await verifyPromotionInfo(page);
    if (promotion.song?.music) await verifyMiniPlayer(page);
    await verifyMenuStyle(page);
    await page.locator(".dark-light-btn button").first().click();
    await page.locator("body.light").waitFor();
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
    const banner = page.locator(".promotion-return");
    const back = banner.getByRole("link", { name: "Toutes les promotions" });
    await banner.evaluate((el) =>
      el.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    await banner.locator("img").evaluate((img) => img.decode());
    assert.match(await back.getAttribute("href"), /^\/promotions\/?$/);
    assert(
      await back.evaluate((el) => {
        const { backgroundColor, color } = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return (
          backgroundColor !== "rgba(0, 0, 0, 0)" &&
          backgroundColor !== color &&
          rect.left >= 0 &&
          rect.right <= innerWidth &&
          [...document.querySelectorAll(".tap-top")].every((button) => {
            const top = button.getBoundingClientRect();
            return (
              top.left >= rect.right ||
              top.right <= rect.left ||
              top.top >= rect.bottom ||
              top.bottom <= rect.top
            );
          })
        );
      }),
      "The return link must be visible and clear of the scroll-to-top button",
    );
    await banner.screenshot({ path: `tmp/ui/promotion-return-${width}.png` });
    await page.goto(path + "gallery/");
    await verifyBreadcrumb(page);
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
    await verifyViewer(page, controls, promotion.gallery.gallery, width);
  }
  await page.goto(origin + "/");
  await verifyMenuStyle(page);
  await verifyActions(page, width);
  const info = page.locator("emac-tradition button i.fa-info").first();
  const size = width >= 768 && width < 992 ? 25 : 30;
  assert.equal(await info.evaluate((el) => el.offsetWidth), size);
  assert.equal(
    await info.evaluate((el) => getComputedStyle(el).borderRadius),
    "100%",
  );
  await verifyTradition(page, width);
  await verifyPlayer(page, width);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    `UI verified at ${width}px: search, settings, menu, breadcrumb, modal, galleries, traditions and player.`,
  );
}

try {
  for (const width of [390, 576, 820, 1440]) await verify(width);
} finally {
  await browser.close();
}
