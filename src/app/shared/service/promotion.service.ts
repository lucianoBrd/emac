import { Injectable } from "@angular/core";

import { PromotionDB } from "../data/promotion";
import { Promotion } from "../models/promotion.interface";

@Injectable({
  providedIn: "root",
})
export class PromotionService {
  getPromotion(id: string): Promotion | undefined {
    return PromotionDB.list.find(
      (promotion: Promotion): boolean => promotion.id === id,
    );
  }
}
