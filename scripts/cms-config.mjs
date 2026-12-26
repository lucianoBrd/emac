import { readFileSync } from "node:fs";
import { parse } from "yaml";

export function loadCmsConfig(configPath = ".pages.yml") {
  return resolveCmsConfig(parse(readFileSync(configPath, "utf8")));
}

// Pages CMS lets each field override the defaults of a named component.
export function resolveCmsConfig({ components = {}, content, ...config }) {
  function resolveField({ component, ...field }, parents = []) {
    if (component !== undefined) {
      if (!Object.hasOwn(components, component))
        throw new Error(`Unknown CMS component: ${component}`);
      if (parents.includes(component))
        throw new Error(`Circular CMS component: ${component}`);
      return resolveField({ ...components[component], ...field }, [
        ...parents,
        component,
      ]);
    }
    if (field.fields)
      field.fields = field.fields.map((child) => resolveField(child, parents));
    return field;
  }

  return {
    ...config,
    content: content.map((entry) => ({
      ...entry,
      fields: entry.fields.map((field) => resolveField(field)),
    })),
  };
}
