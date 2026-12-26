import { DatePipe } from "@angular/common";
import { Component, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";

import { ConfigDB } from "../../../data/config";
import { PromotionSummary } from "../../../data/site-index";
import { CurrentPromotionService } from "../../../service/current-promotion.service";

@Component({
  selector: "app-promotion-card",
  imports: [DatePipe, RouterLink],
  templateUrl: "./promotion-card.html",
  styleUrl: "./promotion-card.scss",
})
export class PromotionCard {
  readonly promotion = input.required<PromotionSummary>();
  readonly listQuery = input<string>();
  protected readonly currentPromotionId = inject(CurrentPromotionService).id;
  protected readonly wordings = ConfigDB.wordings;
}
