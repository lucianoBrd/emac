import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCmsConfig } from "./cms-config.mjs";
import { generatePromotions, loadPromotions } from "./generate-promotions.mjs";
import { generateEmac, loadEmac } from "./generate-emac.mjs";
import { optimizeImages } from "./optimize-images.mjs";

// Only navigation, cards and SEO need to be available before a detail route loads.
export function siteIndex(emac, promotions) {
  const { title, description, keywords, header, social, info } = emac;
  return {
    school: {
      title,
      description,
      keywords,
      logo: header.logo,
      social,
      infoTitle: info.title,
    },
    promotions: promotions.map(
      ({
        id,
        title,
        seoDescription,
        number,
        logo,
        startDate,
        endDate,
        gallery,
      }) => ({
        id,
        title,
        seoDescription,
        number,
        logo,
        startDate,
        endDate,
        galleryDescription: gallery?.description ?? null,
      }),
    ),
  };
}

export async function generateContent() {
  // Validate everything before replacing the last valid development content.
  const config = loadCmsConfig();
  const emac = loadEmac({ config });
  const promotions = loadPromotions({ config });
  await optimizeImages([emac, ...promotions]);
  generateEmac(emac);
  generatePromotions(promotions);
  const output = resolve("src/app/shared/data/site-index.generated.json");
  const content = JSON.stringify(siteIndex(emac, promotions), null, 2) + "\n";
  if (!existsSync(output) || readFileSync(output, "utf8") !== content)
    writeFileSync(output, content);
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await generateContent();
