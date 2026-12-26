import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { resolve, join, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCmsConfig } from "./cms-config.mjs";
import {
  contentFields,
  readContent,
  validateMedia,
} from "./content-validation.mjs";
import {
  makeAlbum,
  makeSong,
  makeSocial,
  paragraphs,
} from "./content-sections.mjs";

export const CONTENT_ROOT = resolve("content/promotions");
const escape = (value) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

export function loadPromotions({
  contentRoot = CONTENT_ROOT,
  publicRoot = resolve("public"),
  configPath,
  config = loadCmsConfig(configPath),
} = {}) {
  const fields = contentFields(config, "promotions");
  const records = [],
    numbers = new Set();
  for (const filename of readdirSync(contentRoot)
    .filter((file) => file.endsWith(".json"))
    .sort()) {
    const id = basename(filename, ".json"),
      location = `content/promotions/${filename}`;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
      throw new Error(
        `${location}: filename must use lowercase letters, numbers and hyphens`,
      );
    const data = readContent(
      join(contentRoot, filename),
      fields,
      location,
      publicRoot,
    );
    if (numbers.has(data.number))
      throw new Error(`${location}: duplicate promotion number ${data.number}`);
    numbers.add(data.number);
    if (data.endDate <= data.startDate)
      throw new Error(`${location}: endDate must be after startDate`);
    for (const item of data.gallery?.gallery ?? []) {
      if (item.type === "youtube") {
        if (!item.thumb)
          throw new Error(`${location}: a YouTube thumbnail is required`);
        if (
          !/^https:\/\/(www\.)?youtube\.com\/embed\/[a-zA-Z0-9_-]+(?:\?[^\s]*)?$/.test(
            item.youtubeUrl ?? "",
          )
        )
          throw new Error(`${location}: expected a YouTube embed URL`);
      } else {
        if (!item.image)
          throw new Error(`${location}: a gallery file is required`);
        validateMedia(item.image, location, publicRoot, item.type);
      }
    }
    if (data.published !== true) continue;
    records.push({
      id,
      title: data.title,
      seoDescription: data.seoDescription?.trim() || null,
      number: data.number,
      logo: data.logo,
      startDate: data.startDate,
      endDate: data.endDate,
      header: {
        id,
        logo: data.logo,
        background: data.header?.background ?? null,
        text: data.header?.text ?? [],
      },
      info: {
        id,
        title: `Promotion <span>${escape(data.title.replace(/^promotion\s+/i, ""))}</span>`,
        description: paragraphs(data.description),
      },
      ...(data.about && {
        about: {
          ...data.about,
          id,
          background: data.about.background ?? "",
          description: paragraphs(data.about.description),
        },
      }),
      ...(data.song && {
        song: makeSong(
          data.song,
          id,
          data.logo,
          data.song.title || "Chant de promotion",
        ),
      }),
      ...(data.album && {
        album: makeAlbum(data.album, id, data.logo, "album"),
      }),
      ...(data.gallery?.gallery?.length && {
        gallery: {
          id,
          title: data.gallery.title || "Galerie",
          description:
            data.gallery.description || `Galerie de la promotion ${data.title}`,
          gallery: data.gallery.gallery.map(({ youtubeUrl, ...item }) => ({
            ...item,
            image: item.type === "youtube" ? youtubeUrl : item.image,
            ...(item.type === "video" && {
              thumb: item.thumb || data.logo,
              mimeType:
                item.mimeType ||
                (extname(item.image).toLowerCase() === ".webm"
                  ? "video/webm"
                  : extname(item.image).toLowerCase() === ".ogg"
                    ? "video/ogg"
                    : "video/mp4"),
            }),
          })),
        },
      }),
      ...(data.social && { social: makeSocial(data.social, id) }),
      ...(data.footer && {
        footer: {
          ...data.footer,
          id,
          background: data.footer.background ?? "",
          text: data.footer.text ?? [],
        },
      }),
    });
  }
  if (!records.length)
    throw new Error("At least one published promotion is required.");
  return records.sort((a, b) => a.number - b.number);
}

export function generatePromotions(records = loadPromotions()) {
  const output = resolve("src/app/shared/data/promotions.generated.json");
  const content = JSON.stringify(records, null, 2) + "\n";
  if (!existsSync(output) || readFileSync(output, "utf8") !== content)
    writeFileSync(output, content);
  console.log(
    `Promotions: validated and generated ${records.length} published entries.`,
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  generatePromotions();
