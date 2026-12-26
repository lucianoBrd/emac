import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  input,
} from "@angular/core";

@Directive({ selector: "[appTilt]" })
export class TiltDirective {
  readonly appTilt = input.required<number>();

  constructor(element: ElementRef<HTMLElement>, destroyRef: DestroyRef) {
    afterNextRender(async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const { default: VanillaTilt } =
        await import("vanilla-tilt/lib/vanilla-tilt.es2015.js");
      if (destroyRef.destroyed) return;
      const tilt = new VanillaTilt(element.nativeElement, {
        max: 3,
        speed: 400,
        perspective: this.appTilt(),
      });
      destroyRef.onDestroy(() => tilt.destroy());
    });
  }
}
