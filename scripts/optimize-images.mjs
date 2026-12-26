import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { validateMedia } from "./content-validation.mjs";

const sizes = { logo: 800, background: 1920, image: 1920, thumb: 640 };
const webp = { quality: 82 };

// Work only on validated, published records. Never rewrite a CMS file.
export async function optimizeImages(
  records,
  {
    publicRoot = resolve("public"),
    output = resolve("generated/cms-images"),
  } = {},
) {
  mkdirSync(output, { recursive: true });
  const variants = new Map();
  const used = new Set();

  async function convert(url, size) {
    if (!/^\/?assets\/images\/.+\.(jpe?g|png|webp|avif)$/i.test(url))
      return url;
    const key = size + ":" + url;
    if (variants.has(key)) return variants.get(key);
    validateMedia(url, "CMS image", publicRoot, "image");
    try {
      const source = readFileSync(join(publicRoot, url));
      const hash = createHash("sha256")
        .update(JSON.stringify([size, webp, sharp.versions.sharp]))
        .update(source)
        .digest("hex")
        .slice(0, 24);
      const name = hash + ".webp";
      const file = join(output, name);
      let result = url;
      if (!existsSync(file)) {
        const image = sharp(source);
        const { pages, format, width, height } = await image.metadata();
        // Avoid flattening animations or recompressing modern formats at the same size.
        if (
          !(pages > 1) &&
          (format === "jpeg" ||
            format === "png" ||
            Math.max(width, height) > size)
        ) {
          const bytes = await image
            .autoOrient()
            .resize(size, size, { fit: "inside", withoutEnlargement: true })
            .webp(webp)
            .toBuffer();
          if (bytes.length < source.length) writeFileSync(file, bytes);
        }
      }
      if (existsSync(file)) {
        used.add(name);
        result = "/assets/optimized/" + name;
      }
      variants.set(key, result);
      return result;
    } catch (error) {
      throw new Error(`Cannot optimize ${url}: ${error.message}`, {
        cause: error,
      });
    }
  }

  async function visit(record) {
    // Both gallery templates already use thumb for previews and image for zoom.
    if (record.type === "image" && record.image && !record.thumb)
      record.thumb = record.image;
    for (const [field, value] of Object.entries(record)) {
      if (typeof value === "string" && Object.hasOwn(sizes, field))
        record[field] = await convert(value, sizes[field]);
      else if (value && typeof value === "object") await visit(value);
    }
  }

  await visit(records);
  // Only prune our own derivatives after the whole batch has succeeded.
  for (const name of readdirSync(output)) {
    if (/^[a-f0-9]{24}\.webp$/.test(name) && !used.has(name))
      unlinkSync(join(output, name));
  }
  console.log(`CMS images: ${used.size} optimized WebP files.`);
}
