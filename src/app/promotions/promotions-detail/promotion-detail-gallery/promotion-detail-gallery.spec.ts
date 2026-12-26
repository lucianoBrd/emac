import { TemplateRef } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { DomSanitizer } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";

import { NgbModal } from "@ng-bootstrap/ng-bootstrap";

import { PromotionDetailGallery } from "./promotion-detail-gallery";
import { GalleryType } from "../../../shared/enum/gallery.type";

describe("PromotionDetailGallery", () => {
  it("preserves the start time and only enables autoplay once for YouTube", () => {
    const open = jasmine.createSpy("open");
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: NgbModal, useValue: { open } }],
    });
    const trust = spyOn(
      TestBed.inject(DomSanitizer),
      "bypassSecurityTrustResourceUrl",
    );
    const gallery = TestBed.createComponent(
      PromotionDetailGallery,
    ).componentInstance;
    const template = {} as TemplateRef<unknown>;
    gallery.openVideo(template, {
      type: GalleryType.youtube,
      image: "https://www.youtube.com/embed/example?start=3124&autoplay=0",
    });
    expect(trust).toHaveBeenCalledOnceWith(
      "https://www.youtube.com/embed/example?start=3124&autoplay=1",
    );
    gallery.openVideo(template, {
      type: GalleryType.video,
      image: "/assets/images/example.mp4",
    });
    expect(trust).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledTimes(2);
  });
});
