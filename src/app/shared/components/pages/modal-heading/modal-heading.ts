import { Component, input, output } from "@angular/core";

import { ConfigDB } from "../../../data/config";

@Component({
  selector: "app-modal-heading",
  host: { class: "modal-header" },
  templateUrl: "./modal-heading.html",
  styleUrl: "./modal-heading.scss",
})
export class ModalHeading {
  readonly headingId = input.required<string>();
  readonly heading = input.required<string>();
  readonly label = input.required<string>();
  readonly dismiss = output<void>();
  protected readonly closeLabel = ConfigDB.wordings.general.close;
}
