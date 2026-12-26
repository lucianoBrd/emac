import {
  afterNextRender,
  DestroyRef,
  inject,
  Injectable,
  NgZone,
  signal,
} from "@angular/core";

import index from "../data/site-index.generated.json";

const parisDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Paris",
});

export function currentPromotionId(
  promotions: readonly { id: string; startDate: string; endDate: string }[],
  now: Date,
): string | undefined {
  const today = parisDate.format(now);
  // In case of overlapping periods, prefer the most recent start.
  let current: (typeof promotions)[number] | undefined;
  for (const promotion of promotions) {
    if (
      promotion.startDate <= today &&
      today < promotion.endDate &&
      (!current || promotion.startDate > current.startDate)
    ) {
      current = promotion;
    }
  }
  return current?.id;
}

@Injectable({ providedIn: "root" })
export class CurrentPromotionService {
  private readonly current = signal<string | undefined>(undefined);
  readonly id = this.current.asReadonly();

  constructor() {
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);
    // Keep the static HTML date-independent, including for offline visits.
    afterNextRender(() => {
      const refresh = () =>
        this.current.set(currentPromotionId(index.promotions, new Date()));
      refresh();
      const timer = zone.runOutsideAngular(() =>
        window.setInterval(refresh, 60_000),
      );
      destroyRef.onDestroy(() => window.clearInterval(timer));
    });
  }
}
