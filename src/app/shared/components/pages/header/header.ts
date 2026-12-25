import { Component, Input } from "@angular/core";

import { TiltDirective } from "../../../directives/tilt.directive";
import { Header as HeaderInterface } from "../../../models/shared/header.interface";

@Component({
  selector: "app-header",
  imports: [TiltDirective],
  templateUrl: "./header.html",
  styleUrls: ["./header.scss"],
})
export class Header {
  @Input()
  public header: HeaderInterface;
  @Input()
  public logoAlt = "Insigne de l’École militaire des aspirants de Coëtquidan";
}
