import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, join, extname, relative, sep } from "node:path";

export function contentFields(config, name) {
  const entry = config.content.find((entry) => entry.name === name);
  if (!entry?.fields)
    throw new Error(`Missing editor configuration for ${name} in .pages.yml`);
  return validationFields(entry.fields);
}

export function readContent(file, fields, location, publicRoot) {
  const data = clean(JSON.parse(readFileSync(file, "utf8")));
  validateFields(data, fields, location);
  validateResources(data, fields, location, publicRoot);
  for (const album of [data.album, data.song?.music]) {
    if (album?.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(album.slug))
      throw new Error(`${location}: invalid audio player slug`);
  }
  return data;
}

// Optional sections created by a CMS can contain only empty defaults.
function clean(value) {
  if (value === null || value === undefined || value === "") return undefined;
  if (
    typeof value === "string" &&
    !value
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;|&#160;|&#xa0;/gi, " ")
      .trim()
  )
    return undefined;
  if (Array.isArray(value))
    return value.map(clean).filter((item) => item !== undefined);
  if (typeof value === "object") {
    const entries = Object.entries(value)
      .map(([key, item]) => [key, clean(item)])
      .filter(
        ([, item]) =>
          item !== undefined && (!Array.isArray(item) || item.length),
      );
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return value;
}

// Keep optional CMS objects editable without requiring their empty children.
// Once a section is populated, its model still requires these fields.
const requiredSectionFields = {
  about: ["title", "image"],
  song: ["name"],
  "song.music": ["name", "image"],
  album: ["name", "image"],
  footer: ["title", "image"],
};

function validationFields(fields, parent = "") {
  return fields.map((field) => ({
    ...field,
    ...(requiredSectionFields[parent]?.includes(field.name) && {
      required: true,
    }),
    ...(field.fields && {
      fields: validationFields(
        field.fields,
        parent ? `${parent}.${field.name}` : field.name,
      ),
    }),
  }));
}

function validateFields(data, fields, location) {
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error(`${location}: expected an object`);
  for (const key of Object.keys(data))
    if (!fields.some((field) => field.name === key))
      throw new Error(`${location}.${key}: unknown field`);
  for (const field of fields) {
    const value = data[field.name],
      path = `${location}.${field.name}`;
    if (value === undefined) {
      if (field.required) throw new Error(`${path}: required field`);
      continue;
    }
    const values = field.list ? value : [value];
    if (!Array.isArray(values)) throw new Error(`${path}: expected a list`);
    for (const item of values) {
      if (field.type === "object") validateFields(item, field.fields, path);
      else if (field.type === "boolean") {
        if (typeof item !== "boolean")
          throw new Error(`${path}: expected true or false`);
      } else if (field.type === "number") {
        if (
          !Number.isSafeInteger(item) ||
          item < (field.options?.min ?? -Infinity)
        )
          throw new Error(`${path}: invalid integer`);
      } else {
        if (typeof item !== "string" || (field.required && !item.trim()))
          throw new Error(`${path}: expected non-empty text`);
        const pattern =
          typeof field.pattern === "string"
            ? field.pattern
            : field.pattern?.regex;
        if (pattern && !new RegExp(pattern).test(item))
          throw new Error(`${path}: invalid format`);
        if (field.type === "date") {
          const date = new Date(`${item}T00:00:00Z`);
          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(item) ||
            !Number.isFinite(date.getTime()) ||
            date.toISOString().slice(0, 10) !== item
          )
            throw new Error(`${path}: expected a real YYYY-MM-DD date`);
        }
        if (
          field.type === "select" &&
          !field.options.values.some(
            (option) =>
              (typeof option === "string" ? option : option.name) === item,
          )
        )
          throw new Error(`${path}: unknown option`);
      }
    }
  }
}

export function validateMedia(value, location, publicRoot, kind) {
  if (!value) return;
  // Uploaded media are deliberately local, ensuring PWA and audio-cache support.
  const path = value.replace(/^\//, "");
  if (
    !path.startsWith("assets/") ||
    path.includes("\\") ||
    path.split("/").includes("..") ||
    path.includes("?")
  )
    throw new Error(`${location}: expected a local assets/ path`);
  const file = resolve(publicRoot, path);
  if (relative(publicRoot, file).startsWith(".." + sep) || !existsSync(file))
    throw new Error(`${location}: missing media ${value}`);
  // Windows is case-insensitive, but GitHub Pages runs with case-sensitive paths.
  let parent = publicRoot;
  for (const part of path.split("/")) {
    if (!readdirSync(parent).includes(part))
      throw new Error(`${location}: incorrect filename case: ${value}`);
    parent = join(parent, part);
  }
  const allowed =
    kind === "audio"
      ? [".mp3", ".wav", ".m4a", ".ogg", ".aac", ".opus", ".flac"]
      : kind === "video"
        ? [".mp4", ".webm", ".ogg"]
        : [".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".avif", ".ico"];
  if (!allowed.includes(extname(file).toLowerCase()))
    throw new Error(`${location}: unsupported ${kind} format`);
}

function validateResources(data, fields, location, publicRoot) {
  for (const field of fields) {
    if (data[field.name] === undefined) continue;
    const values = field.list ? data[field.name] : [data[field.name]];
    for (const item of values) {
      if (field.type === "object")
        validateResources(
          item,
          field.fields,
          `${location}.${field.name}`,
          publicRoot,
        );
      if (field.type === "image")
        validateMedia(item, `${location}.${field.name}`, publicRoot, "image");
      if (field.type === "file" && field.options?.media === "audio")
        validateMedia(item, `${location}.${field.name}`, publicRoot, "audio");
    }
  }
}
