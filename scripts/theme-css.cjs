const purge = require("@fullhuman/postcss-purgecss");

// The CMS stores icon names without the prefixes used in Angular templates.
function contentClasses(text) {
  const tokens = text.match(/[\w-]+/g) ?? [];
  for (const [, icon] of text.matchAll(/"icon"\s*:\s*"([\w-]+)"/g)) {
    tokens.push("fa-" + icon, "flaticon-music-" + icon);
  }
  return tokens;
}

module.exports = () =>
  purge({
    keyframes: true,
    variables: true,
    content: ["src/**/*.{html,ts}", "content/**/*.json"],
    extractors: [{ extensions: ["json"], extractor: contentClasses }],
    // These classes are added by the carousel, the gallery and ng-bootstrap at runtime.
    safelist: [
      /^owl-/,
      /^ngb-/,
      "d-block",
      "modal",
      "modal-open",
      "modal-dialog",
      "modal-dialog-centered",
      "modal-dialog-scrollable",
      "modal-backdrop",
      "modal-content",
      "modal-lg",
      "accordion",
      "accordion-item",
      "accordion-header",
      "accordion-button",
      "accordion-collapse",
      "accordion-body",
      /^gallery-/,
      "fade",
      "show",
      "active",
      "disabled",
      "collapse",
      "collapsed",
      "collapsing",
      "fa-image",
      "fa-info",
    ],
  });
module.exports.postcss = true;
