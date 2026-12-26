import { TestBed } from "@angular/core/testing";

import { AudioCache } from "./audio-cache";
import { MusicService } from "./music.service";
import { MusicAlbum } from "../components/pages/music/music-album/music-album";
import { MusicPlayer } from "../components/pages/music/music-player/music-player";
import { Album } from "../models/shared/album.interface";

describe("MusicService", () => {
  const album: Album = {
    id: "album",
    name: "Chants",
    slug: "chants",
    image: "cover.png",
    platforms: [],
    titles: [
      { id: 1, name: "A", file: "a.mp3" },
      { id: 2, name: "Sans audio" },
      { id: 3, name: "B", file: "b.mp3" },
    ],
  };
  let music: MusicService;
  let audio: HTMLAudioElement;

  beforeEach(() => {
    music = TestBed.inject(MusicService);
    spyOn(AudioCache.prototype, "get").and.resolveTo(undefined);
    spyOn(window, "Audio").and.callFake(function () {
      audio = document.createElement("audio");
      spyOnProperty(audio, "src", "set").and.stub();
      spyOn(audio, "play").and.resolveTo();
      return audio;
    });
  });

  it("skips missing recordings, wraps the playlist and ignores stale audio events", () => {
    music.selectAlbum(album);
    const first = audio;
    music.handleNext();
    expect(music.currentTrack()?.name).toBe("B");
    first.dispatchEvent(new Event("ended"));
    first.dispatchEvent(new Event("error"));
    expect(music.currentTrack()?.name).toBe("B");
    expect(music.playbackError()).toBeNull();
    music.handleNext();
    expect(music.currentTrack()?.name).toBe("A");
    music.handlePrevious();
    expect(music.currentTrack()?.name).toBe("B");
  });

  it("displays the elapsed time and resets the duration on track changes", () => {
    music.selectAlbum(album);
    spyOnProperty(audio, "duration").and.returnValue(150);
    audio.dispatchEvent(new Event("durationchange"));
    expect(music.time()).toBe("0:00 / 2:30");
    music.handleSeek(50);
    expect(music.time()).toBe("1:15 / 2:30");
    music.handleNext();
    expect(music.progress()).toBe(0);
    expect(music.offlineReady()).toBeFalse();
  });

  it("clears the load error when another track starts", () => {
    music.selectAlbum(album);
    audio.dispatchEvent(new Event("error"));
    expect(music.playbackError()).toContain("Hors connexion");
    expect(music.isPlaying()).toBeFalse();
    music.handleNext();
    expect(music.playbackError()).toBeNull();
    expect(music.isPlaying()).toBeTrue();
  });

  it("keeps the sidebar open when switching albums from either control", () => {
    const player = TestBed.createComponent(MusicPlayer);
    const card = TestBed.createComponent(MusicAlbum);
    const second = { ...album, id: "second", titles: [album.titles[2]] };
    player.componentRef.setInput("album", album);
    card.componentRef.setInput("album", second);
    player.detectChanges();
    card.detectChanges();
    const list = player.nativeElement.querySelector("button[aria-expanded]");
    list.click();
    expect(music.sidebarOpen()).toBeTrue();
    card.nativeElement.querySelector("button").click();
    expect(music.album()).toBe(second);
    expect(music.isPlaying()).toBeTrue();
    expect(music.sidebarOpen()).toBeTrue();
    list.click();
    expect(music.album()).toBe(album);
    expect(music.sidebarOpen()).toBeTrue();
    expect(music.isPlaying()).toBeFalse();
  });

  it("disables playback without recordings but keeps external platforms accessible", () => {
    const player = TestBed.createComponent(MusicPlayer);
    const card = TestBed.createComponent(MusicAlbum);
    const silent = { ...album, titles: [album.titles[1]] };
    player.componentRef.setInput("album", silent);
    card.componentRef.setInput("album", silent);
    player.detectChanges();
    card.detectChanges();
    expect(player.nativeElement.querySelector(".jp-play").disabled).toBeTrue();
    const button = card.nativeElement.querySelector("button");
    expect(button.disabled).toBeTrue();
    card.componentRef.setInput("album", {
      ...silent,
      platforms: [
        { title: "Spotify", icon: "spotify", link: "https://open.spotify.com" },
      ],
    });
    card.detectChanges();
    expect(button.disabled).toBeFalse();
    button.click();
    expect(music.sidebarOpen()).toBeTrue();
    expect(window.Audio).not.toHaveBeenCalled();
  });

  it("does not start playback for an album without playable tracks", () => {
    music.selectAlbum({ ...album, titles: [album.titles[1]] });
    music.handleNext();
    music.handlePlayPause();
    expect(music.currentTrack()).toBeUndefined();
    expect(music.isPlaying()).toBeFalse();
    expect(window.Audio).not.toHaveBeenCalled();
  });
});
