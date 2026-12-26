import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCmsConfig } from "./cms-config.mjs";
import { contentFields, readContent } from "./content-validation.mjs";
import { makeSong, makeSocial, paragraphs } from "./content-sections.mjs";

// Rich-text heading fields can emit paragraph wrappers; keep only inline markup.
function heading(value) {
  const result = value
    .replace(/<\/?(?:p|div|h[1-6]|ul|ol|li|blockquote)(?:\s[^>]*)?>/gi, " ")
    .trim();
  if (!result.replace(/<[^>]*>/g, "").trim())
    throw new Error("content/emac.json: headings must contain text");
  return result;
}

export function loadEmac({
  contentFile = resolve("content/emac.json"),
  publicRoot = resolve("public"),
  configPath,
  config = loadCmsConfig(configPath),
} = {}) {
  const fields = contentFields(config, "emac");
  const data = readContent(
    contentFile,
    fields,
    "content/emac.json",
    publicRoot,
  );
  const id = "emac";
  return {
    id,
    title: data.title,
    description: data.description,
    keywords: data.keywords ?? "",
    header: {
      ...data.header,
      id,
      background: data.header.background ?? null,
      text: data.header.text ?? [],
    },
    info: {
      ...data.info,
      id,
      title: heading(data.info.title),
      description: paragraphs(data.info.description),
    },
    about: {
      ...data.about,
      id,
      title: heading(data.about.title),
      background: data.about.background ?? "",
      description: paragraphs(data.about.description),
    },
    song: makeSong(data.song, id, data.header.logo, heading(data.song.title)),
    tradition: {
      ...data.tradition,
      id,
      title: heading(data.tradition.title),
      description: data.tradition.description ?? "",
      tradition: (data.tradition.tradition ?? []).map((item) => ({
        ...item,
        description: item.description ?? "",
      })),
    },
    social: makeSocial(data.social, id),
  };
}

export function generateEmac(record = loadEmac()) {
  const output = resolve("src/app/shared/data/emac.generated.json");
  const content = JSON.stringify(record, null, 2) + "\n";
  if (!existsSync(output) || readFileSync(output, "utf8") !== content)
    writeFileSync(output, content);
  console.log("EMAC: validated and generated school content.");
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  generateEmac();
