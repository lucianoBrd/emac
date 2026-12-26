import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { RouterModule, Router, isActive } from "@angular/router";

import { ConfigDB } from "../../../data/config";
import { NavService } from "../../../service/nav.service";

@Component({
  selector: "app-menu",
  imports: [RouterModule],
  host: { "(keydown.escape)": "closeOverlay()" },
  templateUrl: "./menu.html",
  styleUrls: ["./menu.scss"],
})
export class Menu {
  protected readonly promotionsActive = isActive(
    "/promotions",
    inject(Router),
    { paths: "subset", queryParams: "ignored" },
  );
  readonly menuItems = inject(NavService).items;
  readonly wordings = ConfigDB.wordings.general;
  readonly mobile = signal(false);
  openSide = false;
  private activeItem = "";
  private hoveredItem = "";
  private activeChildItem = "";

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const viewport = window.matchMedia("(max-width: 991px)");
      const syncLayout = () => {
        this.mobile.set(viewport.matches);
        this.openSide = false;
        this.closeSubmenu();
      };
      syncLayout();
      viewport.addEventListener("change", syncLayout);
      destroyRef.onDestroy(() =>
        viewport.removeEventListener("change", syncLayout),
      );
    });
  }

  private readonly opener =
    viewChild.required<ElementRef<HTMLButtonElement>>("opener");

  toggleSidebar() {
    if (this.openSide) this.closeOverlay();
    else this.openSide = true;
  }

  closeOverlay() {
    this.closeSubmenu();
    if (!this.openSide) return;
    this.openSide = false;
    this.opener().nativeElement.focus();
  }

  closeSubmenu() {
    this.activeItem = "";
    this.hoveredItem = "";
    this.activeChildItem = "";
  }

  hover(event: PointerEvent, title: string) {
    if (!this.mobile() && event.pointerType === "mouse")
      this.hoveredItem = title;
  }

  leave(item: HTMLElement) {
    if (!this.mobile() && !item.matches(":focus-within")) this.closeSubmenu();
  }

  focusOut(item: HTMLElement, event: FocusEvent) {
    if (!this.mobile() && !item.contains(event.relatedTarget as Node | null)) {
      this.closeSubmenu();
    }
  }

  escape(item: HTMLElement) {
    if (this.mobile() || !(this.activeItem || this.hoveredItem)) return;
    this.closeSubmenu();
    item.querySelector<HTMLButtonElement>(".dropdown")?.focus();
  }

  setActive(menuItem: string) {
    if (this.activeItem === menuItem) {
      this.closeSubmenu();
    } else {
      this.activeItem = menuItem;
    }
  }

  isActive(item: string) {
    return this.activeItem === item || this.hoveredItem === item;
  }

  // For Active Child Menu in Mobile View
  setChildActive(subMenu: string) {
    if (this.activeChildItem === subMenu) {
      this.activeChildItem = "";
    } else {
      this.activeChildItem = subMenu;
    }
  }

  ischildActive(subMenu: string) {
    return this.activeChildItem === subMenu;
  }
}
