import { FilterService } from "./filter.service";
import { promotionSummaries } from "../data/site-index";

describe("FilterService", () => {
  const service = new FilterService();
  const items = [
    {
      ...promotionSummaries[0],
      number: 1,
      title: "Général Jean-Charles",
      startDate: new Date(2024, 1),
      endDate: new Date(2025, 1),
      hasGallery: false,
    },
    {
      ...promotionSummaries[0],
      number: 11,
      title: "Chef d’escadrons",
      startDate: new Date(2025, 1),
      endDate: new Date(2026, 1),
      hasGallery: true,
    },
  ];
  const find = (query: string) =>
    service.transform(items, query).map((item) => item.number);

  it("matches names regardless of accents, case, punctuation and spaces", () => {
    expect(find("  GENERAL    jean charles ")).toEqual([1]);
    expect(find("d'escadrons")).toEqual([11]);
    expect(find("descadrons")).toEqual([11]);
  });

  it("matches an exact number or the displayed school years", () => {
    expect(find("1")).toEqual([1]);
    expect(find("Promotion n° 11")).toEqual([11]);
    expect(find("2025/2026")).toEqual([11]);
    expect(find("2025/2025")).toEqual([]);
    expect(find("2025")).toEqual([1, 11]);
  });

  it("distinguishes long promotion numbers from matching years", () => {
    const records = [
      items[0],
      { ...items[1], number: 2025 },
      { ...items[1], number: 12345 },
    ];
    expect(service.transform(records, "2025")).toEqual(records);
    expect(service.transform(records, "n° 2025")).toEqual([records[1]]);
    expect(service.transform(records, "12345")).toEqual([records[2]]);
    expect(
      service.transform([{ ...items[0], number: 1000 }], "1000"),
    ).toHaveSize(1);
  });

  it("ignores internal fields and preserves the full list when cleared", () => {
    expect(find("false")).toEqual([]);
    expect(find("null")).toEqual([]);
    expect(find("  ")).toEqual([1, 11]);
  });
});
