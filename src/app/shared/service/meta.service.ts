import { DOCUMENT } from "@angular/common";
import { inject, Injectable } from "@angular/core";
import { Meta, Title } from "@angular/platform-browser";

import { ConfigDB } from "../data/config";
import { promotionSummaries, school } from "../data/site-index";
import site from "../data/site.json";

const SITE_URL = site.origin;

@Injectable({ providedIn: "root" })
export class MetaService {
  private document = inject(DOCUMENT);
  private titleService = inject(Title);
  private metaService = inject(Meta);

  private plainText(value: string): string {
    const element = this.document.createElement("div");
    element.innerHTML = value;
    return (element.textContent ?? "").replace(/\s+/g, " ").trim();
  }

  public setTitle(value: string | undefined): void {
    if (!value) return;
    const title = `${this.plainText(value)} | ${ConfigDB.data.app_name}`;
    this.titleService.setTitle(title);
    this.metaService.updateTag({ property: "og:title", content: title });
    this.metaService.updateTag({ name: "twitter:title", content: title });
  }

  public setDescription(value: string | undefined): void {
    if (!value) return;
    const content = this.plainText(value);
    this.metaService.updateTag({ name: "description", content });
    this.metaService.updateTag({ property: "og:description", content });
    this.metaService.updateTag({ name: "twitter:description", content });
  }

  private setKeywords(value: string): void {
    if (value.trim()) {
      this.metaService.updateTag({ name: "keywords", content: value.trim() });
    } else {
      this.metaService.removeTag('name="keywords"');
    }
  }

  public updatePage(url: string): void {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
    const match = path.match(/^\/promotions\/([^/]+)(\/gallery)?$/);
    const promotion =
      match && promotionSummaries.find((item) => item.id === match[1]);
    const gallery = Boolean(match?.[2]);
    const indexable =
      path === "/" ||
      path === "/promotions" ||
      Boolean(promotion && (!gallery || promotion.hasGallery));
    const canonicalUrl = `${SITE_URL}${path === "/" ? "/" : path + "/"}`;

    this.document.head
      .querySelectorAll('link[rel="canonical"]')
      .forEach((link) => link.remove());
    this.metaService.updateTag({
      name: "robots",
      content: indexable ? "index, follow" : "noindex, follow",
    });
    if (indexable) {
      const canonical = this.document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = canonicalUrl;
      this.document.head.appendChild(canonical);
      this.metaService.updateTag({ property: "og:url", content: canonicalUrl });
    } else {
      this.metaService.removeTag('property="og:url"');
    }

    let title = ConfigDB.wordings.page_not_found.title;
    let description = ConfigDB.wordings.page_not_found.description;
    let image = school.logo;
    if (path === "/") {
      title = school.title;
      description = school.description;
    } else if (path === "/promotions") {
      title = ConfigDB.wordings.promotion.list.title;
      description = ConfigDB.wordings.promotion.list.description
        .join(" ")
        .replaceAll("{{numberOfPromotion}}", String(promotionSummaries.length));
    } else if (promotion) {
      title = `${gallery ? "Galerie de la promotion" : "Promotion"} ${promotion.title}`;
      description = gallery
        ? promotion.galleryDescription ||
          `Photographies et souvenirs de la promotion ${promotion.title} de l'EMAC.`
        : promotion.seoDescription ||
          `${promotion.title} (${promotion.startDate.getFullYear()}–${promotion.endDate.getFullYear()}) · École militaire des aspirants de Coëtquidan (EMAC).`;
      image = promotion.logo;
    } else if (path === "/maintenance") {
      title = ConfigDB.wordings.maintenance.title;
      description = ConfigDB.wordings.maintenance.description;
    }
    this.setTitle(title);
    this.setDescription(description);
    this.setKeywords(
      path === "/"
        ? school.keywords
        : path === "/promotions"
          ? ConfigDB.wordings.promotion.list.keywords
          : "",
    );
    this.document.getElementById("emac-schema")?.remove();
    if (indexable) {
      const crumbs = [{ name: "Accueil", item: SITE_URL + "/" }];
      if (path !== "/") {
        crumbs.push({ name: "Promotions", item: SITE_URL + "/promotions/" });
      }
      if (promotion) {
        crumbs.push({
          name: this.plainText(promotion.title),
          item: `${SITE_URL}/promotions/${promotion.id}/`,
        });
        if (gallery) crumbs.push({ name: "Galerie", item: canonicalUrl });
      }
      this.setStructuredData(canonicalUrl, crumbs, gallery);
    }
    this.metaService.updateTag({ property: "og:type", content: "website" });
    this.metaService.updateTag({ property: "og:site_name", content: "EMAC" });
    this.metaService.updateTag({ property: "og:locale", content: "fr_FR" });
    this.metaService.updateTag({
      property: "og:image",
      content: new URL(image, SITE_URL).href,
    });
    this.metaService.updateTag({
      property: "og:image:alt",
      content: this.plainText(title),
    });
    this.metaService.updateTag({ name: "twitter:card", content: "summary" });
    this.metaService.updateTag({
      name: "twitter:image",
      content: new URL(image, SITE_URL).href,
    });
  }

  private setStructuredData(
    url: string,
    crumbs: { name: string; item: string }[],
    gallery: boolean,
  ): void {
    const home = SITE_URL + "/";
    const page = {
      "@type": gallery
        ? "ImageGallery"
        : url === home + "promotions/"
          ? "CollectionPage"
          : "WebPage",
      url,
      name: this.titleService.getTitle(),
      description: this.metaService.getTag('name="description"')?.content,
      inLanguage: "fr-FR",
      ...(url === home
        ? {
            about: {
              "@type": "EducationalOrganization",
              name: this.plainText(school.title),
              alternateName: "EMAC",
              logo: new URL(school.logo, home).href,
            },
          }
        : {
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((crumb, index) => ({
                "@type": "ListItem",
                position: index + 1,
                ...crumb,
              })),
            },
          }),
    };
    const script = this.document.createElement("script");
    script.id = "emac-schema";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      ...page,
    }).replaceAll("<", "\\u003c");
    this.document.head.appendChild(script);
  }
}
