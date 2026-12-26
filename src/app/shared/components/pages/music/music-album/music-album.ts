import { Component, inject, Input } from "@angular/core";

import { ConfigDB } from "../../../../data/config";
import { Album } from "../../../../models/shared/album.interface";
import { MusicService } from "../../../../service/music.service";

@Component({
  selector: "app-music-album",
  imports: [],
  templateUrl: "./music-album.html",
  styleUrls: ["./music-album.scss"],
})
export class MusicAlbum {
  @Input({ required: true }) album: Album;
  protected readonly music = inject(MusicService);
  protected readonly wordings = ConfigDB.wordings.music.album;

  listen(): void {
    this.music.openSidebar(this.album);
    if (this.music.currentTrack() && !this.music.isPlaying())
      this.music.handlePlayPause();
  }
}
