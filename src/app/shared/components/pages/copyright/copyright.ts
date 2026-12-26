import { Component, inject, Input } from "@angular/core";

import { NgbModal } from "@ng-bootstrap/ng-bootstrap";

import { ConfigDB } from "../../../data/config";
import { privacyPolicy } from "../../../data/privacy";
import { school } from "../../../data/site-index";
import { Social } from "../../../models/shared/social.interface";
import { ModalHeading } from "../modal-heading/modal-heading";

@Component({
  selector: "app-copyright",
  imports: [ModalHeading],
  templateUrl: "./copyright.html",
  styleUrls: ["./copyright.scss"],
})
export class Copyright {
  public wordings = {
    general: ConfigDB.wordings.general,
    privacy_policy: privacyPolicy,
    app_name: ConfigDB.data.app_name,
  };
  public social: Social = school.social;
  public year: number = new Date().getFullYear();
  @Input()
  public copyrightClass: string = "";

  private modalService = inject(NgbModal);

  openVerticallyCentered(content: unknown) {
    this.modalService.open(content, {
      ariaLabelledBy: "privacy-title",
      centered: true,
      scrollable: true,
      size: "lg",
    });
  }
}
