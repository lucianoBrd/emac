import { DOCUMENT } from "@angular/common";
import { TestBed } from "@angular/core/testing";

import { MetaService } from "./meta.service";
import { promotionSummaries, school } from "../data/site-index";
import site from "../data/site.json";

describe("MetaService", () => {
  it("replaces page metadata on navigation and excludes search parameters", () => {
    const page = document.implementation.createHTMLDocument();
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: page }],
    });
    const service = TestBed.inject(MetaService);
    const keywords = () =>
      page.querySelector<HTMLMetaElement>('meta[name="keywords"]')?.content;
    const canonical = () =>
      page.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    service.updatePage("/");
    expect(keywords()).toBe(school.keywords.trim() || undefined);
    service.updatePage("/promotions/?q=general#search");
    expect(canonical()).toBe(site.origin + "/promotions/");
    expect(page.querySelectorAll("#emac-schema").length).toBe(1);
    service.updatePage("/promotions/" + promotionSummaries[0].id);
    expect(keywords()).toBeUndefined();
    expect(page.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    service.updatePage("/404");
    expect(canonical()).toBeUndefined();
    expect(page.getElementById("emac-schema")).toBeNull();
    expect(page.querySelector('meta[property="og:url"]')).toBeNull();
    expect(
      page.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content,
    ).toContain("noindex");
  });
});
