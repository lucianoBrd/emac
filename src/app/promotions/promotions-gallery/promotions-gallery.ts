import { Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";

import { GalleryViewer } from "./gallery-viewer";
import { Empty } from "../../shared/components/empty/empty";
import { Breadcrumb } from "../../shared/components/pages/breadcrumb/breadcrumb";
import { Copyright } from "../../shared/components/pages/copyright/copyright";
import { Nav } from "../../shared/components/pages/nav/nav";
import { TapToTop } from "../../shared/components/tap-to-top/tap-to-top";
import { GalleryType } from "../../shared/enum/gallery.type";
import { PromotionService } from "../../shared/service/promotion.service";

@Component({
  selector: "promotions-gallery",
  imports: [GalleryViewer, Breadcrumb, Nav, Copyright, TapToTop, Empty],
  templateUrl: "./promotions-gallery.html",
  styleUrl: "./promotions-gallery.scss",
})
export class PromotionsGallery {
  private readonly service = inject(PromotionService);
  private readonly params = toSignal(inject(ActivatedRoute).paramMap, {
    requireSync: true,
  });
  protected readonly items = computed(
    () =>
      this.service.getPromotion(this.params().get("promotionId") ?? "")?.gallery
        ?.gallery ?? [],
  );
  protected readonly galleryType = GalleryType;
}
