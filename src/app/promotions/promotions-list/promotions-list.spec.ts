import { TestBed } from "@angular/core/testing";
import { NavigationEnd, provideRouter, Router } from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";

import { filter, firstValueFrom } from "rxjs";

import { PromotionsList } from "./promotions-list";
import { promotionSummaries } from "../../shared/data/site-index";

describe("PromotionsList", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: "promotions", component: PromotionsList }]),
      ],
    });
  });

  it("closes the navigation menu with Escape", async () => {
    const harness = await RouterTestingHarness.create("/promotions");
    const root = harness.routeNativeElement!;
    const opener = root.querySelector<HTMLButtonElement>(
      'button[aria-controls="togglebtn"]',
    )!;
    opener.click();
    harness.detectChanges();
    expect(opener.getAttribute("aria-expanded")).toBe("true");
    opener.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    harness.detectChanges();
    expect(opener.getAttribute("aria-expanded")).toBe("false");
  });

  it("restores shared searches and clears only the search parameter", async () => {
    const harness = await RouterTestingHarness.create(
      "/promotions?from=home&q=9999%2F0000",
    );
    const router = TestBed.inject(Router);
    const root = harness.routeNativeElement!;
    const input = root.querySelector<HTMLInputElement>("#promotion-search")!;
    expect(input.value).toBe("9999/0000");
    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      "Aucune promotion",
    );
    const navigated = () =>
      firstValueFrom(
        router.events.pipe(filter((event) => event instanceof NavigationEnd)),
      );
    const submitted = navigated();
    input.value = String(promotionSummaries[0].number);
    input.form!.requestSubmit();
    await submitted;
    harness.detectChanges();
    expect(router.parseUrl(router.url).queryParams["q"]).toBe(input.value);
    expect(root.querySelectorAll(".price-container").length).toBe(1);

    const cleared = navigated();
    root
      .querySelector<HTMLButtonElement>('app-filter button[type="button"]')!
      .click();
    await cleared;
    harness.detectChanges();
    expect(router.url).toBe("/promotions?from=home");
    expect(root.querySelectorAll(".price-container").length).toBe(
      promotionSummaries.length,
    );
  });
});
