import { Location } from "@angular/common";
import { Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, RouterLink } from "@angular/router";

import { ConfigDB } from "../../../data/config";
import { promotionSummaries } from "../../../data/site-index";

@Component({
  selector: "app-breadcrumb",
  imports: [RouterLink],
  templateUrl: "./breadcrumb.html",
})
export class Breadcrumb {
  protected readonly location = inject(Location);
  private readonly route = inject(ActivatedRoute);
  private readonly data = toSignal(this.route.data, { requireSync: true });
  private readonly params = toSignal(this.route.paramMap, {
    requireSync: true,
  });

  protected readonly appName = ConfigDB.data.app_name;
  protected readonly trail = computed(() => {
    const { title, breadcrumb, parentBreadcrumb, parentPath, pathParameter } =
      this.data();
    const id = pathParameter && this.params().get(pathParameter);
    const promotion = id && promotionSummaries.find((item) => item.id === id);
    const pageTitle = promotion
      ? `${title} promotion ${promotion.title}`
      : title;
    return {
      fromParent:
        id &&
        (this.location.getState() as { fromPromotion?: string } | null)
          ?.fromPromotion === id,
      title: pageTitle,
      child: breadcrumb ?? title,
      parent: id
        ? parentBreadcrumb?.replace(":" + pathParameter, promotion?.title ?? id)
        : parentBreadcrumb,
      path: id ? parentPath?.replace(":" + pathParameter, id) : parentPath,
    };
  });
}
