# prettier-plugin-nunjucks

[![npm version](https://img.shields.io/npm/v/prettier-plugin-nunjucks.svg)](https://www.npmjs.com/package/prettier-plugin-nunjucks)

Prettier plugin for HTML-heavy [Nunjucks](https://mozilla.github.io/nunjucks/) templates.

It formats `.njk` / `.nunjucks` / `.nunj` files with stable, idempotent output and keeps Nunjucks statement tags, variables, comments, whitespace-control markers, and raw/verbatim blocks in the Nunjucks syntax instead of treating them as Handlebars or generic HTML.

## Install

```bash
npm install --save-dev prettier prettier-plugin-nunjucks
```

## Quick Start

Recommended config:

```js
/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-nunjucks"],
  overrides: [
    {
      files: ["*.njk", "*.nunjucks", "*.nunj"],
      options: {
        parser: "nunjucks",
      },
    },
  ],
};
```

The explicit override makes editor format-on-save deterministic, especially in projects that mix HTML, Nunjucks, Jinja-like templates, and other Prettier plugins.

## Configuration Patterns

### 1. Minimal plugin setup

Use this only after verifying your Prettier/editor resolves `.njk` files to this plugin.

```js
/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-nunjucks"],
};
```

### 2. Explicit Nunjucks override

Use this for shared projects and CI.

```js
/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-nunjucks"],
  overrides: [
    {
      files: ["src/**/*.{njk,nunjucks,nunj}"],
      options: {
        parser: "nunjucks",
      },
    },
  ],
};
```

### 3. Projects with Nunjucks in HTML files

If your project stores Nunjucks templates as `.html`, force the parser for those paths.

```json
{
  "plugins": ["prettier-plugin-nunjucks"],
  "overrides": [
    {
      "files": ["views/**/*.html", "templates/**/*.html"],
      "options": { "parser": "nunjucks" }
    }
  ]
}
```

### 4. Project style options

Normal Prettier options still apply.

```js
/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-nunjucks"],
  overrides: [
    {
      files: ["**/*.{njk,nunjucks,nunj}"],
      options: {
        parser: "nunjucks",
        printWidth: 100,
        tabWidth: 2,
        singleQuote: true,
        htmlWhitespaceSensitivity: "ignore",
      },
    },
  ],
};
```

### 5. Local plugin path during dogfooding

Useful before publishing a new npm version.

```js
/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["../prettier-plugin-nunjucks/dist/plugin.js"],
  overrides: [
    {
      files: ["**/*.{njk,nunjucks,nunj}"],
      options: {
        parser: "nunjucks",
      },
    },
  ],
};
```

### Text wrapping

Normal HTML text wraps at word boundaries to respect `printWidth`, including the
available width after indentation. Nunjucks variables stay intact, and words or
punctuation glued to them stay glued. `proseWrap` does not control HTML text
wrapping, just as with Prettier's HTML printer.

`printWidth` is a target, not a hard limit: unbreakable words, template expressions,
and whitespace-sensitive content such as `pre`, `textarea`, and raw/verbatim blocks
may remain longer than it.

Text and inline variables wrap as one text flow inside HTML block elements such
as `p` and `div`, Nunjucks block bodies, and the template root. Configured
`inlineTags` participate in the same flow. Existing line breaks in ordinary text
do not force variables onto separate lines or disable wrapping. Actual inline
HTML elements such as `a` and `span` retain their significant tag boundaries.

### `classAttributeLayout`

Control whether `class` attribute values may use multiple physical lines. The default `auto` mode preserves the existing formatting rules. Use `single-line` to keep static and conditional class values on one line; the surrounding HTML tag may still wrap.

| Default | CLI Override | API Override |
| --- | --- | --- |
| `"auto"` | `--class-attribute-layout <auto\|single-line>` | `classAttributeLayout: "auto" \| "single-line"` |

```json
{
  "plugins": ["prettier-plugin-nunjucks"],
  "classAttributeLayout": "single-line"
}
```

### Custom extension tags

Nunjucks extensions can define project-specific tags. Unknown single statement tags are preserved by default; tags that behave like blocks or branches can be configured explicitly.

```js
/** @type {import("prettier").Config} */
module.exports = {
  plugins: ["prettier-plugin-nunjucks"],
  overrides: [
    {
      files: ["**/*.{njk,nunjucks,nunj}"],
      options: {
        parser: "nunjucks",
        blockTags: ["remote"],
        forkTags: ["error"],
      },
    },
  ],
};
```

Input:

```njk
{% remote "/stuff" %}
  This content will be replaced with the content from /stuff
      {% error %}
            There was an error fetching /stuff
          {% endremote %}
```

Output:

```njk
{% remote "/stuff" %}
  This content will be replaced with the content from /stuff
{% error %}
  There was an error fetching /stuff
{% endremote %}
```

## CLI

Published package:

```bash
npx prettier --write "src/**/*.{njk,nunjucks,nunj}" --plugin prettier-plugin-nunjucks --parser nunjucks
```

Local plugin build:

```bash
npx prettier --write "src/**/*.{njk,nunjucks,nunj}" --plugin ../prettier-plugin-nunjucks/dist/plugin.js --parser nunjucks
```

## API

```js
const prettier = require("prettier");
const plugin = require("prettier-plugin-nunjucks");

async function run(source) {
  return prettier.format(source, {
    filepath: "template.njk",
    parser: "nunjucks",
    plugins: [plugin],
  });
}
```

## What The Plugin Handles Today

- HTML elements, void elements, comments, and custom elements
- Nunjucks variables: `{{ value }}`, including whitespace control `{{- value -}}`
- Nunjucks comments: `{# comment #}`
- statement tags such as `extends`, `include`, `import`, `from`, and custom extension tags
- `if` / `elif` / `elseif` / `else` / `endif`
- `for` / `else` / `endfor`
- `asyncEach` / `endeach` and `asyncAll` / `endall`
- `block` / `endblock`
- `macro` / `endmacro`
- single-statement `set` and block `set` / `endset`
- `filter` / `endfilter`
- `call` / `endcall`
- `raw` / `endraw` and `verbatim` / `endverbatim` preserved verbatim
- Nunjucks inside attribute values
- Nunjucks blocks that emit attributes
- multiline class formatting with conditional modifiers and whitespace-control blocks
- embedded JavaScript / CSS formatting for plain `script` / `style` tags when the content is safe to parse
- raw `script` / `style` preservation when content contains Nunjucks or non-JS/CSS types
- leading YAML, TOML, and explicit-language front matter preserved without formatting its contents
- custom extension block/fork tags via `blockTags`, `inlineTags`, and `forkTags`
- incomplete/unmatched template structures preserved as raw nodes instead of crashing

## Real-World Examples

### Branch chains

```njk
{% if primary %}
  Primary
{% elif secondary %}
  Secondary
{% else %}
  Fallback
{% endif %}
```

### Conditional class values

Input:

```njk
<fieldset class="govuk-fieldset {%- if params.classes %} {{ params.classes }}{% endif %}">
  {{ caller() }}
</fieldset>
```

Output:

```njk
<fieldset
  class="
    govuk-fieldset
    {%- if params.classes %}
      {{ params.classes }}
    {% endif %}
  "
>
  {{ caller() }}
</fieldset>
```

### Blocks that emit attributes

```njk
<button
  {% if disabled %}
    disabled
  {% elif primary %}
    class="primary"
  {% else %}
    data-empty="1"
  {% endif %}
>
  Save
</button>
```

### Raw/verbatim content

```njk
{% raw %}<div>{{ untouched }}</div>{% endraw %}
{% verbatim %}{{ also_untouched }}{% endverbatim %}
```

## Quality Gates

Core check before release:

```bash
npm run check
```

Package/install checks:

```bash
npm run pack:check
npm run smoke:install
npm audit
```

Real-world corpus check:

```bash
npm run build
npm run corpus:oss
```

The [tested OSS corpus](docs/OSS_CORPUS.md) includes 1,151 Nunjucks templates across 13 public projects, including web.dev, 11ty, Jamstack, A11Y Project, Mozilla Nunjucks, GOV.UK Frontend, and GOV.UK Design System. The check formats each file twice and fails on crashes or non-idempotent output.

## Maintainer Release

Run the checks above, then publish from this repository root:

```bash
npm publish --access public
```

## Shared embedding work

See [shared embedding architecture and cross-repository dependencies](docs/shared-embedding.md). This source work depends on [the core tracking issue](https://github.com/Poliklot/template-format-core/issues/2).

## Semantic preservation

Syntax formatting preserves literal values, Unicode spaces and source-adjacent
inline boundaries. Plain-text templates retain their line breaks and indentation;
HTML wrapping is allowed only at existing collapsible whitespace. `printWidth` is
not permission to insert whitespace into an unbreakable text flow.

Shared semantic-preservation helpers are provided by `template-format-core` 0.2.1
or newer. Regression tests compare template execution before and after formatting.
