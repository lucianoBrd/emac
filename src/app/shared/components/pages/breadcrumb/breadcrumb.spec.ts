import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";

import { Breadcrumb } from "./breadcrumb";
import { promotionSummaries } from "../../../data/site-index";

describe("Breadcrumb", () => {
  it("rebuilds the heading and parent link when the route is reused", async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: "promotions/:promotionId/gallery",
            component: Breadcrumb,
            data: {
              title: "Galerie",
              parentBreadcrumb: "Promotion :promotionId",
              parentPath: "/promotions/:promotionId",
              pathParameter: "promotionId",
            },
          },
        ]),
      ],
    });
    const first = promotionSummaries[0];
    const second = promotionSummaries[1] ?? first;
    const harness = await RouterTestingHarness.create(
      `/promotions/${first.id}/gallery`,
    );
    await harness.navigateByUrl(`/promotions/${second.id}/gallery`);
    const root = harness.routeNativeElement!;
    expect(root.querySelector("h1")!.textContent!.trim()).toBe(
      `Galerie promotion ${second.title}`,
    );
    expect(root.querySelector("li:nth-child(2) a")!.getAttribute("href")).toBe(
      `/promotions/${second.id}`,
    );
    expect(
      root.querySelector('[aria-current="page"]')!.textContent!.trim(),
    ).toBe("Galerie");
  });
});
