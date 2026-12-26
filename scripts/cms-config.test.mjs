import assert from "node:assert/strict";
import { test } from "node:test";
import { loadCmsConfig, resolveCmsConfig } from "./cms-config.mjs";

test("shared CMS sections keep their form-specific labels and requirements", () => {
  const { content } = loadCmsConfig();
  const field = (parent, name) =>
    parent.fields.find((item) => item.name === name);
  const emac = content.find((entry) => entry.name === "emac");
  const promotions = content.find((entry) => entry.name === "promotions");
  assert.equal(field(emac, "social").required, true);
  assert.equal(field(promotions, "social").required, undefined);
  const album = field(promotions, "album");
  assert.equal(album.label, "Album musical");
  assert.equal(field(album, "titles").list, true);
  for (const entry of [emac, promotions]) {
    const song = field(entry, "song");
    const music = field(song, "music");
    assert.equal(music.label, "Enregistrement du chant");
    assert.deepEqual(music.fields, album.fields);
    assert.equal(field(song, "verse").list, true);
    assert.equal(field(song, "description").options.format, "html");
  }
});

test("nested components reject unknown references and cycles", () => {
  const content = [{ fields: [{ name: "section", component: "group" }] }];
  const group = {
    type: "object",
    fields: [{ name: "child", component: "text" }],
  };
  assert.throws(
    () => resolveCmsConfig({ content, components: { group } }),
    /Unknown CMS component: text/,
  );
  assert.throws(
    () =>
      resolveCmsConfig({
        content,
        components: { group, text: { component: "group" } },
      }),
    /Circular CMS component: group/,
  );
  const text = { type: "string", required: true };
  const config = resolveCmsConfig({ content, components: { group, text } });
  assert.deepEqual(config.content[0].fields[0].fields, [
    { name: "child", ...text },
  ]);
});
