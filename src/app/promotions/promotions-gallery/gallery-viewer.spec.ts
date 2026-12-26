import { TestBed } from "@angular/core/testing";
import { DomSanitizer } from "@angular/platform-browser";

import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { Subject } from "rxjs";

import { GalleryViewer } from "./gallery-viewer";
import { GalleryType } from "../../shared/enum/gallery.type";

describe("GalleryViewer", () => {
  it("preserves the start time and only enables autoplay once for YouTube", () => {
    const open = jasmine
      .createSpy("open")
      .and.returnValue({ hidden: new Subject(), dismiss: () => {} });
    TestBed.configureTestingModule({
      providers: [{ provide: NgbModal, useValue: { open } }],
    });
    const trust = spyOn(
      TestBed.inject(DomSanitizer),
      "bypassSecurityTrustResourceUrl",
    );
    const fixture = TestBed.createComponent(GalleryViewer);
    fixture.detectChanges();
    const gallery = fixture.componentInstance;
    gallery.open(
      [
        {
          type: GalleryType.youtube,
          image: "https://www.youtube.com/embed/example?start=3124&autoplay=0",
        },
      ],
      0,
    );
    expect(trust).toHaveBeenCalledOnceWith(
      "https://www.youtube.com/embed/example?start=3124&autoplay=1",
    );
    gallery.open(
      [
        {
          type: GalleryType.video,
          image: "/assets/images/example.mp4",
        },
      ],
      0,
    );
    expect(trust).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledTimes(2);
  });
});
