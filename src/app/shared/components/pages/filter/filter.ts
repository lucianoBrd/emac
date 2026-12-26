import { Component, input, OnChanges, OnDestroy, output } from "@angular/core";

@Component({
  selector: "app-filter",
  templateUrl: "./filter.html",
  styleUrls: ["./filter.scss"],
})
export class Filter implements OnChanges, OnDestroy {
  readonly query = input.required<string>();
  readonly searchChange = output<string>();
  private timer?: ReturnType<typeof setTimeout>;

  ngOnChanges(): void {
    clearTimeout(this.timer);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  protected schedule(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.submit(value), 250);
  }

  protected submit(value: string): void {
    clearTimeout(this.timer);
    if (value !== this.query()) this.searchChange.emit(value);
  }
}
