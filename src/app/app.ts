import { isPlatformBrowser } from "@angular/common";
import { PLATFORM_ID, Component, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterOutlet } from "@angular/router";

import { MusicSidebar } from "./shared/components/pages/music/music-sidebar/music-sidebar";
import { ConfigDB } from "./shared/data/config";
import { CustomizerService } from "./shared/service/customizer.service";
import { MetaService } from "./shared/service/meta.service";
import { MusicService } from "./shared/service/music.service";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, MusicSidebar],
  templateUrl: "./app.html",
  styleUrl: "./app.scss",
})
export class App {
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly music = inject(MusicService);
  public customize: CustomizerService = inject(CustomizerService);
  public wordingsSettings = ConfigDB.wordings.settings;

  constructor(private router: Router) {
    const meta = inject(MetaService);
    let previousPath: string | undefined;
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event): void => {
      if (!(event instanceof NavigationEnd)) {
        return;
      }
      const path = event.urlAfterRedirects.split(/[?#]/)[0];
      if (path === previousPath) return;
      previousPath = path;
      meta.updatePage(event.urlAfterRedirects);
      if (this.isBrowser) window.scrollTo(0, 0);
    });
  }
}
