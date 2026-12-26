import {
  Component,
  afterNextRender,
  Injector,
  inject,
  OnDestroy,
  signal,
  TemplateRef,
  viewChild,
} from "@angular/core";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";

import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

import { GalleryType } from "../../shared/enum/gallery.type";
import { Item } from "../../shared/models/shared/gallery.interface";

@Component({
  selector: "app-gallery-viewer",
  templateUrl: "./gallery-viewer.html",
  styleUrl: "./gallery-viewer.scss",
  host: { "(document:keydown)": "navigate($event)" },
})
export class GalleryViewer implements OnDestroy {
  private readonly modal = inject(NgbModal);
  private readonly injector = inject(Injector);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly template =
    viewChild.required<TemplateRef<unknown>>("viewer");
  private dialog?: NgbModalRef;
  private start?: Touch;
  protected readonly types = GalleryType;
  protected readonly zoomed = signal(false);
  protected readonly index = signal(0);
  protected items: Item[] = [];
  protected youtubeSrc?: SafeResourceUrl;

  open(items: Item[], index: number) {
    this.items = items;
    this.show(index);
    this.dialog = this.modal.open(this.template(), {
      windowClass: "gallery-window",
      ariaLabelledBy: "media-caption",
    });
    this.dialog.hidden.subscribe(() => {
      this.dialog = undefined;
    });
  }

  protected toggleZoom(frame: HTMLElement) {
    this.zoomed.update((value) => !value);
    if (this.zoomed()) {
      afterNextRender(
        () => {
          frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
          frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
        },
        { injector: this.injector },
      );
    }
  }

  protected show(index: number) {
    const next = (index + this.items.length) % this.items.length;
    this.index.set(next);
    this.zoomed.set(false);
    const item = this.items[next];
    // Only embed URLs validated by the content generator reach this template.
    if (item.type === GalleryType.youtube) {
      const url = new URL(item.image);
      url.searchParams.set("autoplay", "1");
      this.youtubeSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url.href);
    }
  }

  protected navigate(event: KeyboardEvent) {
    if (
      !this.dialog ||
      this.zoomed() ||
      event.target instanceof HTMLVideoElement ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      this.show(this.index() + (event.key === "ArrowLeft" ? -1 : 1));
    }
  }

  protected touchStart(event: TouchEvent) {
    this.start = event.touches.length === 1 ? event.touches[0] : undefined;
  }

  protected swipe(event: TouchEvent) {
    const start = this.start;
    this.start = undefined;
    if (!start || this.zoomed()) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    if (
      Math.abs(dx) > 50 &&
      Math.abs(dx) > Math.abs(start.clientY - end.clientY) * 1.5
    )
      this.show(this.index() + Math.sign(dx));
  }

  ngOnDestroy() {
    this.dialog?.dismiss();
  }
}
