import { DatePipe, Location } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, RouterLink } from "@angular/router";

import { map, tap } from "rxjs";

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
  protected readonly location = inject(Location);
  private readonly route = inject(ActivatedRoute);
  protected readonly listQuery = toSignal(
    this.route.paramMap.pipe(
      map(
        () =>
          (this.location.getState() as { listQuery?: string } | null)
            ?.listQuery,
      ),
    ),
  );
  protected readonly shareMessage = signal("");
  protected readonly manualLink = signal("");
  private readonly promotionService = inject(PromotionService);
  protected readonly currentPromotion = toSignal(
    this.route.paramMap.pipe(
      tap(() => {
        this.shareMessage.set("");
        this.manualLink.set("");
      }),
      map((params) => {
        const id = params.get("promotionId");
        return id ? this.promotionService.getPromotion(id) : undefined;
      }),
    ),
  );

  protected async share() {
    const url = window.location.origin + window.location.pathname;
    this.shareMessage.set("");
    this.manualLink.set("");
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      this.shareMessage.set("Lien copié");
    } catch {
      this.manualLink.set(url);
    }
  }
}
