import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  viewChild,
} from "@angular/core";

import { ConfigDB } from "../../../../data/config";
import { MusicService } from "../../../../service/music.service";

@Component({
  selector: "app-music-sidebar",
  host: { "(keydown.escape)": "music.sidebarOpen.set(false)" },
  templateUrl: "./music-sidebar.html",
  styleUrls: ["./music-sidebar.scss"],
})
export class MusicSidebar {
  protected readonly music = inject(MusicService);
  protected readonly wordings = ConfigDB.wordings.general.empty_items;

  private readonly close = viewChild<ElementRef<HTMLButtonElement>>("close");

  constructor() {
    afterRenderEffect((onCleanup) => {
      const button = this.close()?.nativeElement;
      if (!button || !this.music.sidebarOpen()) return;
      const opener = document.activeElement;
      button.focus();
      onCleanup(() => {
        if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      });
    });
  }
}
