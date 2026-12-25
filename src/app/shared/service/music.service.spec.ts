import { TestBed } from "@angular/core/testing";

import { AudioCache } from "./audio-cache";
import { MusicService } from "./music.service";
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

  it("clears the load error when another track starts", () => {
    music.selectAlbum(album);
    audio.dispatchEvent(new Event("error"));
    expect(music.playbackError()).toContain("Hors connexion");
    expect(music.isPlaying()).toBeFalse();
    music.handleNext();
    expect(music.playbackError()).toBeNull();
    expect(music.isPlaying()).toBeTrue();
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
