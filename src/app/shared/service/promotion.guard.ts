import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

import { promotionSummaries } from "../data/site-index";

export const promotionGuard: CanActivateFn = (route) => {
  const promotion = promotionSummaries.find(
    (item) => item.id === route.paramMap.get("promotionId"),
  );
  const valid =
    promotion &&
    (!route.routeConfig?.path?.endsWith("/gallery") || promotion.hasGallery);
  return valid ? true : inject(Router).createUrlTree(["/404"]);
};
