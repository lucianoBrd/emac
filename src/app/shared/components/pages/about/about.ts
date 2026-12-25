import { Component, Input } from "@angular/core";

import { NgbModule } from "@ng-bootstrap/ng-bootstrap";

import { ConfigDB } from "../../../data/config";
import { TiltDirective } from "../../../directives/tilt.directive";
import { About as AboutInterface } from "../../../models/shared/about.interface";

@Component({
  selector: "app-about",
  imports: [NgbModule, TiltDirective],
  templateUrl: "./about.html",
  styleUrls: ["./about.scss"],
})
export class About {
  @Input()
  public about: AboutInterface;
  @Input()
  public imageAlt = "École militaire des aspirants de Coëtquidan";
  public wordings = ConfigDB.wordings.general;
}
