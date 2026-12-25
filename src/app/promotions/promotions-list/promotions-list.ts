import { DatePipe } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CarouselModule } from "ngx-owl-carousel-o";

import { Breadcrumb } from "../../shared/components/pages/breadcrumb/breadcrumb";
import { Copyright } from "../../shared/components/pages/copyright/copyright";
import { Filter } from "../../shared/components/pages/filter/filter";
import { Nav } from "../../shared/components/pages/nav/nav";
import { TapToTop } from "../../shared/components/tap-to-top/tap-to-top";
import { ConfigDB } from "../../shared/data/config";
import {
  promotionSummaries,
  PromotionSummary,
} from "../../shared/data/site-index";
import { FilterService } from "../../shared/service/filter.service";

@Component({
  selector: "promotions-list",
  imports: [
    CarouselModule,
    DatePipe,
    RouterLink,
    Filter,
    Breadcrumb,
    Nav,
    Copyright,
    TapToTop,
  ],
  templateUrl: "./promotions-list.html",
  styleUrls: ["./promotions-list.scss"],
})
export class PromotionsList {
  private filterService: FilterService = inject(FilterService);

  public wordings = {
    promotion: ConfigDB.wordings.promotion,
    general: ConfigDB.wordings.general,
  };
  readonly promotions = signal<PromotionSummary[]>(promotionSummaries);
  public readonly currentPromotionId: string | undefined;
  public numberOfPromotion: number;

  constructor() {
    this.currentPromotionId = this.promotions()[0]?.id;
    this.numberOfPromotion = promotionSummaries.length;
  }

  public filter = (search: string): void => {
    this.promotions.set(
      this.filterService.transform(promotionSummaries, search),
    );
  };
}
