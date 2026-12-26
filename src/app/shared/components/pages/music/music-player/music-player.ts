import {
  Component,
  inject,
  Input,
  ElementRef,
  afterNextRender,
  DestroyRef,
} from "@angular/core";

import { Album } from "../../../../models/shared/album.interface";
import { MusicService } from "../../../../service/music.service";

@Component({
  selector: "app-music-player",
  host: { class: "d-block" },
  imports: [],
  templateUrl: "./music-player.html",
})
export class MusicPlayer {
  @Input({ required: true }) album: Album;
  protected readonly music = inject(MusicService);

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new IntersectionObserver(([entry]) => {
        this.music.visiblePlayer.set(
          entry.isIntersecting ? this.album : undefined,
        );
      });
      observer.observe(host.nativeElement);
      destroy.onDestroy(() => {
        observer.disconnect();
        this.music.visiblePlayer.set(undefined);
      });
    });
  }

  handlePlayPause(): void {
    this.music.selectAlbum(this.album);
    this.music.handlePlayPause();
  }
}
