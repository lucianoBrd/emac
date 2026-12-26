import { isPlatformBrowser } from "@angular/common";
import {
  computed,
  inject,
  PLATFORM_ID,
  Injectable,
  OnDestroy,
  signal,
} from "@angular/core";

import { Album } from "../models/shared/album.interface";
import { Title } from "../models/shared/title.interface";

import type { AudioCache } from "./audio-cache";

function clock(seconds: number): string {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

@Injectable({
  providedIn: "root",
})
export class MusicService implements OnDestroy {
  private readonly selectedAlbum = signal<Album | undefined>(undefined);
  private readonly trackIndex = signal(0);
  private readonly tracks = computed(
    () => this.album()?.titles.filter((track) => !!track.file) ?? [],
  );
  private readonly playing = signal(false);
  private readonly position = signal(0);
  private readonly duration = signal(0);
  private readonly cached = signal(false);
  readonly offlineReady = this.cached.asReadonly();
  readonly time = computed(() =>
    this.duration()
      ? clock((this.position() * this.duration()) / 100) +
        " / " +
        clock(this.duration())
      : "0:00 / –:–",
  );
  readonly shortcutVisible = signal(false);
  readonly visiblePlayer = signal<Album | undefined>(undefined);

  readonly album = this.selectedAlbum.asReadonly();
  readonly currentTrack = computed<Title | undefined>(
    () => this.tracks()[this.trackIndex()],
  );
  readonly isPlaying = this.playing.asReadonly();
  readonly progress = this.position.asReadonly();
  readonly sidebarOpen = signal(false);
  readonly playbackError = signal<string | null>(null);

  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private audio: HTMLAudioElement | null = null;
  private audioCache?: Promise<AudioCache | undefined>;
  private objectUrl: string | undefined;
  private trackReady: Promise<void> = Promise.resolve();

  hasRecording(album: Album): boolean {
    return album.titles.some((track) => !!track.file);
  }

  openSidebar(album: Album): void {
    this.selectAlbum(album);
    this.sidebarOpen.set(true);
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  selectAlbum(album: Album): void {
    if (this.album() === album) return;
    this.selectedAlbum.set(album);
    this.trackIndex.set(0);
    this.playing.set(false);
    this.loadTrack();
  }

  private loadTrack(): void {
    if (!this.isBrowser) return;
    this.playbackError.set(null);
    this.audio?.pause();
    this.position.set(0);
    this.duration.set(0);
    this.cached.set(false);
    this.shortcutVisible.set(false);
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = undefined;
    const file = this.currentTrack()?.file;
    if (!file) {
      this.audio = null;
      this.playing.set(false);
      return;
    }
    const audio = new Audio();
    audio.preload = "metadata";
    this.audio = audio;
    // A failed cache download must not prevent streaming the original file.
    const cache = (this.audioCache ??= import("./audio-cache")
      .then(({ AudioCache }) => new AudioCache())
      .catch(() => undefined));
    this.trackReady = cache
      .then((instance) => instance?.get(file))
      .then((blob) => {
        if (this.audio !== audio) return;
        if (blob) {
          this.objectUrl = URL.createObjectURL(blob);
          this.cached.set(true);
        }
        audio.src = this.objectUrl ?? file;
      });
    audio.addEventListener("timeupdate", this.updateProgress.bind(this));
    audio.addEventListener("durationchange", this.updateProgress.bind(this));
    audio.addEventListener("ended", () => {
      if (this.audio === audio) this.handleNext();
    });
    audio.addEventListener(
      "playing",
      async () => {
        if (this.audio !== audio) return;
        this.shortcutVisible.set(true);
        if (this.cached()) return;
        const stored = await (await cache)?.store(file);
        if (this.audio === audio && stored) this.cached.set(true);
      },
      { once: true },
    );
    audio.addEventListener("error", () => {
      if (this.audio !== audio) return;
      this.playbackError.set(
        "Impossible de charger ce chant. Hors connexion, il doit avoir été mis en cache auparavant.",
      );
      this.playing.set(false);
    });
  }

  handlePlayPause(): void {
    if (!this.audio) return;
    if (this.playing()) {
      this.playing.set(false);
      this.audio.pause();
    } else {
      void this.playCurrentTrack();
    }
  }

  private async playCurrentTrack(): Promise<void> {
    const audio = this.audio;
    if (!audio) return;
    this.playbackError.set(null);
    this.playing.set(true);
    try {
      await this.trackReady;
      if (this.audio !== audio || !this.playing()) return;
      await audio.play();
    } catch {
      if (this.audio !== audio || !this.playing()) return;
      this.playing.set(false);
      this.playbackError.set("La lecture a échoué. Veuillez réessayer.");
    }
  }

  ngOnDestroy(): void {
    this.audio?.pause();
    this.audio = null;
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
  }

  private playTrack(index: number): void {
    const count = this.tracks().length;
    if (!count) return;
    this.trackIndex.set((index + count) % count);
    this.loadTrack();
    void this.playCurrentTrack();
  }

  handleNext(): void {
    this.playTrack(this.trackIndex() + 1);
  }

  handlePrevious(): void {
    this.playTrack(this.trackIndex() - 1);
  }

  handleTrackSelectByTitle(title: Title): void {
    const index = this.tracks().indexOf(title);
    if (index >= 0) this.playTrack(index);
  }

  handleSeek(value: number): void {
    const duration = this.audio?.duration;
    if (
      !this.audio ||
      !duration ||
      !Number.isFinite(duration) ||
      !Number.isFinite(value)
    )
      return;
    const progress = Math.min(100, Math.max(0, value));
    this.audio.currentTime = (progress / 100) * duration;
    this.position.set(progress);
  }

  updateProgress() {
    if (this.audio) {
      const duration = this.audio.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      this.duration.set(duration);
      const currentTime = this.audio.currentTime;
      this.position.set((currentTime / duration) * 100);
    }
  }
}
