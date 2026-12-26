import { signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { MusicSidebar } from "./music-sidebar";
import { MusicService } from "../../../../service/music.service";

describe("MusicSidebar", () => {
  const track = { id: 1, name: "Chant", file: "chant.mp3" };
  function setup() {
    const music = {
      album: () => ({
        name: "Album",
        image: "data:,",
        platforms: [],
        titles: [track],
      }),
      sidebarOpen: signal(false),
      currentTrack: () => track,
      isPlaying: () => false,
      progress: signal(10),
      time: () => "0:10 / 1:40",
      offlineReady: () => false,
      handleSeek: jasmine.createSpy("seek"),
      handleTrackSelectByTitle: jasmine.createSpy("select"),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: MusicService, useValue: music }],
    });
    const fixture = TestBed.createComponent(MusicSidebar);
    const root: HTMLElement = fixture.nativeElement;
    const opener = document.createElement("button");
    root.before(opener);
    opener.focus();
    music.sidebarOpen.set(true);
    fixture.detectChanges();
    return { fixture, root, music, opener };
  }

  it("focuses the close control and restores focus on Escape", () => {
    const { fixture, root, music, opener } = setup();
    try {
      const close = root.querySelector<HTMLButtonElement>(".btn-sidebar")!;
      expect(document.activeElement).toBe(close);
      close.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
      fixture.detectChanges();
      expect(music.sidebarOpen()).toBeFalse();
      expect(document.activeElement).toBe(opener);
    } finally {
      opener.remove();
    }
  });

  it("uses a native slider and buttons for playable tracks", () => {
    const { fixture, root, music, opener } = setup();
    try {
      const seek = root.querySelector<HTMLInputElement>('input[type="range"]')!;
      const bar = root.querySelector<HTMLElement>(".jp-seek-bar")!;
      expect(bar.style.width).toBe("10%");
      music.progress.set(42.5);
      fixture.detectChanges();
      expect(bar.style.width).toBe("42.5%");
      seek.value = "42";
      seek.dispatchEvent(new Event("input"));
      expect(music.handleSeek).toHaveBeenCalledOnceWith(42);
      const choice = root.querySelector<HTMLButtonElement>(
        "button.track-choice",
      )!;
      expect(choice.getAttribute("aria-current")).toBe("true");
      choice.click();
      expect(music.handleTrackSelectByTitle).toHaveBeenCalledOnceWith(track);
    } finally {
      opener.remove();
    }
  });
});
