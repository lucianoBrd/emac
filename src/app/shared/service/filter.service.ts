import { Injectable } from "@angular/core";

import type { PromotionSummary } from "../data/site-index";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .replace(/[-/–\s]+/g, " ")
    .trim();
}

@Injectable({ providedIn: "root" })
export class FilterService {
  transform(items: PromotionSummary[], search: string): PromotionSummary[] {
    const query = normalize(search);
    if (!query) return items;
    const number = query.match(/^(?:promotion\s*)?(?:n[°ºo]\s*)?(\d{1,3})$/);
    if (number)
      return items.filter((item) => item.number === Number(number[1]));

    const years = query.match(/^(\d{4}) (\d{4})$/);
    if (years)
      return items.filter(
        ({ startDate, endDate }) =>
          startDate.getFullYear() === Number(years[1]) &&
          endDate.getFullYear() === Number(years[2]),
      );

    const terms = query.split(" ");
    return items.filter(({ title, startDate, endDate }) => {
      const text =
        normalize(title) +
        " " +
        startDate.getFullYear() +
        " " +
        endDate.getFullYear();
      return terms.every((term) => text.includes(term));
    });
  }
}
