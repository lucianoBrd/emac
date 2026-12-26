import { DatePipe, NgTemplateOutlet } from "@angular/common";
import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CarouselModule } from "ngx-owl-carousel-o";

import { ConfigDB } from "../../shared/data/config";
import {
  promotionSummaries,
  PromotionSummary,
} from "../../shared/data/site-index";
import { CurrentPromotionService } from "../../shared/service/current-promotion.service";

@Component({
  selector: "emac-promotion",
  imports: [CarouselModule, DatePipe, NgTemplateOutlet, RouterLink],
  templateUrl: "./emac-promotion.html",
  styleUrls: ["./emac-promotion.scss"],
})
export class EmacPromotion {
  protected readonly currentPromotionId = inject(CurrentPromotionService).id;
  public wordings = {
    promotion: ConfigDB.wordings.promotion,
    general: ConfigDB.wordings.general,
  };
  public promotions: PromotionSummary[];
  public numberOfPromotion: number;
  public promotionCarouselOptions = {
    items: 3,
    margin: 30,
    nav: false,
    autoplay: false,
    slideSpeed: 300,
    paginationSpeed: 400,
    loop: true,
    dots: false,
    responsive: {
      0: {
        items: 1,
        margin: 10,
      },
      480: {
        items: 2,
        margin: 10,
      },
      992: {
        items: 3,
        margin: 10,
      },
    },
  };

  constructor() {
    this.promotions = promotionSummaries.slice(0, 4);
    this.numberOfPromotion = promotionSummaries.length;
  }
}
