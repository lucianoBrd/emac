import { isPlatformBrowser } from "@angular/common";
import { PLATFORM_ID, Component, inject } from "@angular/core";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";

import { Meta } from "./shared/components/meta/meta";
import { MusicSidebar } from "./shared/components/pages/music/music-sidebar/music-sidebar";
import { ConfigDB } from "./shared/data/config";
import { CustomizerService } from "./shared/service/customizer.service";
import { MusicService } from "./shared/service/music.service";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, Meta, MusicSidebar],
  templateUrl: "./app.html",
  styleUrl: "./app.scss",
})
export class App {
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly music = inject(MusicService);
  public customize: CustomizerService = inject(CustomizerService);
  public wordingsSettings = ConfigDB.wordings.settings;

  constructor(private router: Router) {
    this.router.events.subscribe((event): void => {
      if (!(event instanceof NavigationEnd)) {
        return;
      }
      if (this.isBrowser) window.scrollTo(0, 0);
    });
  }
}
