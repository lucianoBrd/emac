import { Component, inject } from "@angular/core";

import { ConfigDB } from "../../../../data/config";
import { MusicService } from "../../../../service/music.service";

@Component({
  selector: "app-music-sidebar",
  imports: [],
  templateUrl: "./music-sidebar.html",
  styleUrls: ["./music-sidebar.scss"],
})
export class MusicSidebar {
  protected readonly music = inject(MusicService);
  protected readonly wordings = ConfigDB.wordings.general.empty_items;

  handleSeek(event: MouseEvent, bar: HTMLElement): void {
    const { left, width } = bar.getBoundingClientRect();
    this.music.handleSeek(((event.clientX - left) / width) * 100);
  }
}
