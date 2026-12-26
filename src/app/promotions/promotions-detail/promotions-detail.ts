import { DatePipe } from "@angular/common";
import { Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, RouterLink } from "@angular/router";

import { map } from "rxjs";

import { PromotionDetailGallery } from "./promotion-detail-gallery/promotion-detail-gallery";
import { About } from "../../shared/components/pages/about/about";
import { Copyright } from "../../shared/components/pages/copyright/copyright";
import { Footer } from "../../shared/components/pages/footer/footer";
import { Header } from "../../shared/components/pages/header/header";
import { Info } from "../../shared/components/pages/info/info";
import { MusicAlbum } from "../../shared/components/pages/music/music-album/music-album";
import { Nav } from "../../shared/components/pages/nav/nav";
import { Social } from "../../shared/components/pages/social/social";
import { Song } from "../../shared/components/pages/song/song";
import { TapToTop } from "../../shared/components/tap-to-top/tap-to-top";
import { ConfigDB } from "../../shared/data/config";
import { PromotionService } from "../../shared/service/promotion.service";

@Component({
  selector: "promotions-detail",
  imports: [
    DatePipe,
    RouterLink,
    Nav,
    Header,
    Info,
    About,
    Song,
    Copyright,
    TapToTop,
    Footer,
    Social,
    PromotionDetailGallery,
    MusicAlbum,
  ],
  templateUrl: "./promotions-detail.html",
  styleUrl: "./promotions-detail.scss",
})
export class PromotionsDetail {
  protected readonly numberLabel = ConfigDB.wordings.promotion.number;
  private readonly promotionService = inject(PromotionService);
  protected readonly currentPromotion = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => {
        const id = params.get("promotionId");
        return id ? this.promotionService.getPromotion(id) : undefined;
      }),
    ),
  );
}
