import { afterNextRender, Injectable, signal } from "@angular/core";

import { ConfigDB } from "../data/config";
import { Cookie } from "../data/cookie";

@Injectable({
  providedIn: "root",
})
export class CustomizerService {
  // Configuration Layout
  readonly layoutVersion = signal(ConfigDB.data.settings.layout_version);
  readonly layoutType = signal(ConfigDB.data.settings.layout_type);

  constructor() {
    afterNextRender(() => {
      const layoutVersion =
        localStorage.getItem(Cookie.layoutVersion) || this.layoutVersion();
      const layoutType =
        localStorage.getItem(Cookie.layoutType) || this.layoutType();
      if (layoutVersion) {
        document.body.classList.add(layoutVersion);
        this.layoutVersion.set(layoutVersion);
      }
      if (layoutType) {
        document.body.classList.add(layoutType);
        this.layoutType.set(layoutType);
      }
    });
  }

  // Set Customize layout Version
  setLayoutVersion(layout: string) {
    document.body.classList.remove(this.layoutVersion());
    this.layoutVersion.set(layout);
    document.body.classList.add(layout);
    localStorage.setItem(Cookie.layoutVersion, layout);
  }

  setLayoutType(layout: string) {
    document.body.classList.remove(this.layoutType());
    this.layoutType.set(layout);
    document.body.classList.add(layout);
    localStorage.setItem(Cookie.layoutType, layout);
  }
}
