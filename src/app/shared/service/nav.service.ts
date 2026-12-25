import { Injectable } from "@angular/core";

import { BehaviorSubject } from "rxjs";

import { ConfigDB } from "../data/config";
import { promotionSummaries } from "../data/site-index";
import { Menu } from "../models/menu.interface";

@Injectable({
  providedIn: "root",
})
export class NavService {
  public MENUITEMS: Menu[];
  // Array
  public items: BehaviorSubject<Menu[]>;

  constructor() {
    const [lastPromotion, ...promotions] = promotionSummaries;
    const lastPromotionPath: string = "/promotions/" + lastPromotion?.id;
    const promotionsMenu: Menu[] = [];

    promotionsMenu.push({
      title: lastPromotion?.title,
      type: "sub",
      icon: "table-list",
      children: [
        {
          path: lastPromotionPath,
          title: lastPromotion?.title,
          type: "link",
          icon: "info",
        },
        ...(lastPromotion?.hasGallery
          ? [
              {
                path: lastPromotionPath + "/gallery",
                title: ConfigDB.wordings.general.gallery,
                type: "link" as const,
                icon: "image",
              },
            ]
          : []),
      ],
    });

    promotionsMenu.push({
      title: ConfigDB.wordings.promotion.list.title,
      type: "sub",
      children: [
        ...promotions.slice(0, 3).map((promotion): Menu => {
          return {
            path: "/promotions/" + promotion.id,
            title: promotion.title,
            type: "link",
          };
        }),
        {
          path: "/promotions",
          title:
            ConfigDB.wordings.promotion.see_all +
            " (" +
            promotionSummaries.length +
            ")",
          type: "link",
        },
      ],
    });
    this.MENUITEMS = [
      {
        path: "/",
        title: ConfigDB.wordings.general.home,
        type: "link",
      },
      {
        title: ConfigDB.wordings.promotion.list.title,
        megaMenu: true,
        megaMenuType: "small",
        type: "sub",
        children: promotionsMenu,
      },
    ];

    this.items = new BehaviorSubject<Menu[]>(this.MENUITEMS);
    //this.items.next(this.MENUITEMS);
  }
}
