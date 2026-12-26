import index from "./site-index.generated.json";

export const school = index.school;
export const promotionSummaries = index.promotions
  .map((record) => ({
    ...record,
    hasGallery: record.galleryDescription !== null,
    startDate: new Date(`${record.startDate}T12:00:00`),
    endDate: new Date(`${record.endDate}T12:00:00`),
  }))
  .reverse();

export type PromotionSummary = (typeof promotionSummaries)[number];
