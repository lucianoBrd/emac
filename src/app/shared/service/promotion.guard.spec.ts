import { TestBed } from "@angular/core/testing";
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  provideRouter,
  Router,
  RouterStateSnapshot,
} from "@angular/router";

import { promotionGuard } from "./promotion.guard";
import { promotionSummaries } from "../data/site-index";

describe("promotionGuard", () => {
  it("only permits published pages and galleries with media", () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const redirect = TestBed.inject(Router).createUrlTree(["/404"]);
    function check(id: string, gallery = false) {
      const route = {
        paramMap: convertToParamMap({ promotionId: id }),
        routeConfig: {
          path: gallery ? ":promotionId/gallery" : ":promotionId",
        },
      } as ActivatedRouteSnapshot;
      return TestBed.runInInjectionContext(() =>
        promotionGuard(route, {} as RouterStateSnapshot),
      );
    }
    expect(check("!unknown")).toEqual(redirect);
    for (const promotion of promotionSummaries) {
      expect(check(promotion.id)).toBeTrue();
      expect(check(promotion.id, true)).toEqual(
        promotion.hasGallery ? true : redirect,
      );
    }
  });
});
