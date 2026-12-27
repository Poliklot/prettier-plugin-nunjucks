# OSS corpus checks

The OSS corpus command clones representative Nunjucks projects and runs crash/idempotence checks over `.njk` and `.nunjucks` files.

```bash
npm run build
npm run corpus:oss
```

## Snapshot for [#27](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/27)

On 2026-12-28, Prettier 3.9.10 formatted all 1,151 templates twice with no crashes or second-pass changes. Both `date-input/template.njk` and `showExamples.njk` were included. The links below identify the tested revisions. A fresh clone uses the default branch and the counts can change.

| Project at tested revision | Files | Why it is useful |
| --- | ---: | --- |
| [`a11yproject/a11yproject.com`](https://github.com/a11yproject/a11yproject.com/tree/27de226845bb7729fd0c28a7652b3e47deae53b1) | 78 | Production Eleventy/Nunjucks accessibility site. |
| [`GoogleChrome/web.dev`](https://github.com/GoogleChrome/web.dev/tree/a64d870f59c25431bbedf0ef06aa635072c43a2e) | 252 | Large web platform content site with complex demos and embedded CSS/JS. |
| [`jamstack/jamstack.org`](https://github.com/jamstack/jamstack.org/tree/75cfc50fa3d63c5039086f5efc0617ab74e70eb8) | 85 | Large Jamstack site with macro-heavy includes. |
| [`11ty/eleventy-base-blog`](https://github.com/11ty/eleventy-base-blog/tree/c6b7c06973398fb446b2cbf45a21b9dd73d4e2cb) | 9 | Canonical Eleventy starter templates. |
| [`11ty/11ty-website`](https://github.com/11ty/11ty-website/tree/028e2555848ea8a08ece1ce268ee7d1335271427) | 115 | Eleventy documentation site. |
| [`ipld/ipld`](https://github.com/ipld/ipld/tree/b78bf00219b6ba843223e8eb2af11a5447a9567d) | 4 | Documentation templates. |
| [`stefanjudis/tiny-helpers`](https://github.com/stefanjudis/tiny-helpers/tree/8420811b5172c291c6319f2324b182a5095ac221) | 7 | Eleventy utility site templates. |
| [`Andy-set-studio/hylia`](https://github.com/Andy-set-studio/hylia/tree/8f5fe14845d9cbb3dcf244a23a0d5febe2353172) | 22 | Eleventy starter with RSS/CDATA templates. |
| [`alphagov/govuk-design-system`](https://github.com/alphagov/govuk-design-system/tree/bdaeab3b08236760e428e35a0ff512ea9503efd9) | 314 | Large GOV.UK design-system examples with macro object literals. |
| [`alphagov/govuk-frontend`](https://github.com/alphagov/govuk-frontend/tree/5b32143a64f731d53815f23724c2c025bfbec3a9) | 174 | Production GOV.UK component templates with dense class/attribute logic. |
| [`madrilene/eleventy-excellent`](https://github.com/madrilene/eleventy-excellent/tree/b3db2fdbdbab24a4f371deb6f166fdc36b0ad9dc) | 43 | Eleventy starter/theme templates. |
| [`danurbanowicz/eleventy-netlify-boilerplate`](https://github.com/danurbanowicz/eleventy-netlify-boilerplate/tree/234a880e5e56255d6e9462b229da01518d88284e) | 14 | Eleventy boilerplate templates. |
| [`mozilla/nunjucks`](https://github.com/mozilla/nunjucks/tree/b465bac698cef40b8a891ae2fbbeb7feadc3d997) | 34 | Fixtures/examples from the Nunjucks project itself. |
| **Total** | **1,151** | **13 projects** |

To repeat this check, place each revision under `$OSS_CORPUS_ROOT/owner__repo` and run `npm run corpus:oss -- --no-clone`.

For local projects:

```bash
npm run build
npm run corpus:check -- /path/to/views
```
