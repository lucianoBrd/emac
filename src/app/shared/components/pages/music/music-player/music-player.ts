import { Component, inject, Input } from "@angular/core";

import { Album } from "../../../../models/shared/album.interface";
import { MusicService } from "../../../../service/music.service";

@Component({
  selector: "app-music-player",
  imports: [],
  templateUrl: "./music-player.html",
  styleUrls: ["./music-player.scss"],
})
export class MusicPlayer {
  @Input({ required: true }) album: Album;
  protected readonly music = inject(MusicService);

  sideBar(): void {
    this.music.selectAlbum(this.album);
    this.music.toggleSidebar();
  }

  handlePlayPause(): void {
    this.music.selectAlbum(this.album);
    this.music.handlePlayPause();
  }
}
