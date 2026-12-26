import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";

import { Menu } from "./menu";

describe("Menu", () => {
  function setup(mobile: boolean) {
    const viewport = Object.assign(new EventTarget(), { matches: mobile });
    spyOn(window, "matchMedia").and.returnValue(viewport as MediaQueryList);
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Menu);
    fixture.detectChanges();
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    // The test runner's frame can be narrower than the simulated viewport.
    root.querySelector<HTMLElement>(".navbar")!.style.visibility = "visible";
    const trigger = root.querySelector<HTMLButtonElement>(".dropdown")!;
    const panel = root.querySelector<HTMLElement>(".mega-menu-container")!;
    return { fixture, root, trigger, panel, viewport };
  }

  it("opens without hover and returns focus on Escape", () => {
    const { fixture, trigger, panel } = setup(false);
    expect(getComputedStyle(panel).display).toBe("none");
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(getComputedStyle(panel).display).toBe("block");
    expect(panel.querySelector("button.menu-head")).toBeNull();
    const link = panel.querySelector("a")!;
    link.focus();
    link.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    fixture.detectChanges();
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(getComputedStyle(panel).display).toBe("none");
  });

  it("keeps the links available while tabbing and closes on focus exit", () => {
    const { fixture, root, trigger, panel } = setup(false);
    const item = trigger.parentElement!;
    item.dispatchEvent(
      new PointerEvent("pointerenter", { pointerType: "mouse" }),
    );
    fixture.detectChanges();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    trigger.focus();
    panel.querySelector("a")!.focus();
    item.dispatchEvent(new PointerEvent("pointerleave"));
    fixture.detectChanges();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    root.querySelector<HTMLAnchorElement>(".main-menu > li > a")!.focus();
    fixture.detectChanges();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("resets the mobile drawer and its groups when switching to desktop", () => {
    const { fixture, root, trigger, panel, viewport } = setup(true);
    const opener = root.querySelector<HTMLButtonElement>("[aria-controls]")!;
    opener.click();
    trigger.click();
    fixture.detectChanges();
    const group = panel.querySelector<HTMLButtonElement>("button.menu-head")!;
    group.click();
    fixture.detectChanges();
    expect(group.getAttribute("aria-expanded")).toBe("true");
    viewport.matches = false;
    viewport.dispatchEvent(new Event("change"));
    fixture.detectChanges();
    expect(opener.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(panel.querySelector("button.menu-head")).toBeNull();
  });
});
