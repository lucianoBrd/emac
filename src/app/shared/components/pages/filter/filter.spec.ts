import { fakeAsync, TestBed, tick } from "@angular/core/testing";

import { Filter } from "./filter";

describe("Filter", () => {
  function setup() {
    const fixture = TestBed.createComponent(Filter);
    fixture.componentRef.setInput("query", "initial");
    const emitted = jasmine.createSpy("searchChange");
    fixture.componentInstance.searchChange.subscribe(emitted);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = root.querySelector("input")!;
    function type(value: string) {
      input.value = value;
      input.dispatchEvent(new Event("input"));
    }
    return { fixture, root, input, emitted, type };
  }

  it("debounces typing and immediately submits the current input once", fakeAsync(() => {
    const { root, input, emitted, type } = setup();
    expect(input.value).toBe("initial");
    type("gen");
    tick(200);
    type("general");
    tick(249);
    expect(emitted).not.toHaveBeenCalled();
    tick(1);
    expect(emitted).toHaveBeenCalledOnceWith("general");
    type("2026");
    root.querySelector("form")!.requestSubmit();
    tick(300);
    expect(emitted.calls.allArgs()).toEqual([["general"], ["2026"]]);
  }));

  it("cancels a pending search when cleared and returns focus", fakeAsync(() => {
    const { root, input, emitted, type } = setup();
    type("abc");
    root.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    tick(300);
    expect(emitted).toHaveBeenCalledOnceWith("");
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
  }));

  it("does not overwrite navigation with pending input", fakeAsync(() => {
    const { fixture, input, emitted, type } = setup();
    type("old");
    fixture.componentRef.setInput("query", "new");
    fixture.detectChanges();
    tick(300);
    expect(input.value).toBe("new");
    expect(emitted).not.toHaveBeenCalled();
  }));
});
