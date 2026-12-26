import {
  LocationStrategy,
  TrailingSlashPathLocationStrategy,
} from "@angular/common";
import { ApplicationConfig, isDevMode } from "@angular/core";
import {
  provideClientHydration,
  withEventReplay,
  withNoHttpTransferCache,
  withNoIncrementalHydration,
} from "@angular/platform-browser";
import { provideAnimationsAsync } from "@angular/platform-browser/animations/async";
import { provideRouter, withInMemoryScrolling } from "@angular/router";
import { provideServiceWorker } from "@angular/service-worker";

import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: "enabled" }),
    ),
    provideServiceWorker("ngsw-worker.js", {
      enabled: !isDevMode(),
      registrationStrategy: "registerWhenStable:30000",
    }),
    provideClientHydration(
      withEventReplay(),
      withNoHttpTransferCache(),
      withNoIncrementalHydration(),
    ),
    {
      provide: LocationStrategy,
      useClass: TrailingSlashPathLocationStrategy,
    },
    provideAnimationsAsync(),
  ],
};
