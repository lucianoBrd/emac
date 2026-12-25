import { Component, Input } from "@angular/core";
import { RouterLink } from "@angular/router";

import { school } from "../../../data/site-index";
import { Menu } from "../../navigation/menu/menu";

@Component({
  selector: "app-nav",
  imports: [Menu, RouterLink],
  templateUrl: "./nav.html",
  styleUrls: ["./nav.scss"],
})
export class Nav {
  public emacTitle = school.title;
  @Input()
  public headerClass: string =
    "event loding-header nav-abs custom-scroll nav-lg";
}
