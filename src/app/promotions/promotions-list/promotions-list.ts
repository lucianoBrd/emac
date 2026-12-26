import { DatePipe } from "@angular/common";
import { Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";

import { map } from "rxjs";

import { Breadcrumb } from "../../shared/components/pages/breadcrumb/breadcrumb";
import { Copyright } from "../../shared/components/pages/copyright/copyright";
import { Filter } from "../../shared/components/pages/filter/filter";
import { Nav } from "../../shared/components/pages/nav/nav";
import { TapToTop } from "../../shared/components/tap-to-top/tap-to-top";
import { ConfigDB } from "../../shared/data/config";
import { promotionSummaries } from "../../shared/data/site-index";
import { CurrentPromotionService } from "../../shared/service/current-promotion.service";
import { FilterService } from "../../shared/service/filter.service";

@Component({
  selector: "promotions-list",
  imports: [DatePipe, RouterLink, Filter, Breadcrumb, Nav, Copyright, TapToTop],
  templateUrl: "./promotions-list.html",
  styleUrls: ["./promotions-list.scss"],
})
export class PromotionsList {
  private readonly filterService = inject(FilterService);

  public wordings = {
    promotion: ConfigDB.wordings.promotion,
    general: ConfigDB.wordings.general,
  };
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly query = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get("q") ?? "")),
    { requireSync: true },
  );
  protected readonly promotions = computed(() =>
    this.filterService.transform(promotionSummaries, this.query()),
  );
  protected readonly currentPromotionId = inject(CurrentPromotionService).id;
  protected readonly numberOfPromotion = promotionSummaries.length;

  protected filter(search: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: search.trim() ? search : null },
      queryParamsHandling: "merge",
      replaceUrl: true,
    });
  }
}
