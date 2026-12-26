import { Component, Input } from "@angular/core";
import { RouterLink } from "@angular/router";

import { CarouselModule } from "ngx-owl-carousel-o";

import { GalleryType } from "../../../shared/enum/gallery.type";
import { Gallery } from "../../../shared/models/shared/gallery.interface";
import { GalleryViewer } from "../../promotions-gallery/gallery-viewer";

@Component({
  selector: "promotion-detail-gallery",
  imports: [CarouselModule, RouterLink, GalleryViewer],
  templateUrl: "./promotion-detail-gallery.html",
  styleUrls: ["./promotion-detail-gallery.scss"],
})
export class PromotionDetailGallery {
  @Input()
  public gallery: Gallery;
  public galleryType: typeof GalleryType = GalleryType;

  public galleryCarouselOptions = {
    items: 3,
    margin: 60,
    nav: false,
    dots: false,
    autoplay: false,
    slideSpeed: 300,
    paginationSpeed: 400,
    loop: true,
    responsive: {
      0: {
        items: 1,
        margin: 10,
      },
      576: {
        items: 2,
        margin: 10,
      },
      991: {
        items: 2,
        margin: 10,
      },
      1200: {
        items: 3,
        margin: 30,
      },
    },
  };
}
