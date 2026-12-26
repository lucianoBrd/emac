import { currentPromotionId } from "./current-promotion.service";

describe("currentPromotionId", () => {
  const first = { id: "first", startDate: "2025-02-01", endDate: "2026-02-01" };
  const next = { id: "next", startDate: "2026-02-01", endDate: "2027-02-01" };
  const promotions = [next, first];

  it("switches promotions at midnight in Paris, regardless of record order", () => {
    expect(
      currentPromotionId(promotions, new Date("2026-01-31T22:59:59Z")),
    ).toBe("first");
    expect(
      currentPromotionId(promotions, new Date("2026-01-31T23:00:00Z")),
    ).toBe("next");
  });

  it("does not label expired or future promotions as current", () => {
    expect(
      currentPromotionId(promotions, new Date("2024-12-01")),
    ).toBeUndefined();
    expect(
      currentPromotionId(promotions, new Date("2027-02-01")),
    ).toBeUndefined();
  });

  it("prefers the latest start during an overlap, including in summer time", () => {
    const summer = { ...next, startDate: "2025-07-01" };
    const now = new Date("2025-06-30T22:00:00Z");
    expect(currentPromotionId([first, summer], now)).toBe("next");
    expect(currentPromotionId([summer, first], now)).toBe("next");
  });
});
