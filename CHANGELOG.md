# Changelog

## Unreleased

* Use the published `template-format-core@^0.2.0` registry dependency; no Git integration pin is required.

### Shared embedded-language safety

* Consume shared placeholder/Doc validation and HTML context from `template-format-core`, retaining this plugin's own AST and dialect.
* Preserve exact raw source on disabled/rejected embedding; preserve required dynamic JS key quotes, expression grouping, literal markers and string whitespace. Some formerly formatted unquoted template fragments now use conservative fallback.
* See `docs/shared-embedding.md` and Poliklot/template-format-core#2 for the coordinated dependency and release gates.

## [0.2.5](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.2.4...prettier-plugin-nunjucks-v0.2.5) (2026-12-27)


### Bug Fixes

* preserve spacing and stabilize multiline Nunjucks conditions and comments ([7b4090d](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/7b4090d850ea2dc6840ab5ed9ed834a8b100ead9))
* preserve spacing and stabilize multiline Nunjucks conditions and comments ([199cb45](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/199cb45b42c40bc05dd25e1631fc732329dcbf75)), refs [#27](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/27)

## [0.2.4](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.2.3...prettier-plugin-nunjucks-v0.2.4) (2026-11-17)


### Bug Fixes

* сохранён результат выполнения шаблонов Nunjucks ([5638454](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/56384541e6ba9c9cac5e27d5a61c24551b5efa50))

## [0.2.3](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.2.2...prettier-plugin-nunjucks-v0.2.3) (2026-10-01)


### Bug Fixes

* исправлена печать HTML-текста с inline-переменными ([47d6833](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/47d68332d9f04fcb71a05218d5334021ad91bfbc)), closes [#37](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/37)
* исправлены переносы текста в Nunjucks-блоках ([5a90d51](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/5a90d51798b9730b9c2f721b56c475dd31833d9d)), closes [#37](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/37)
* сохранены границы соседних inline-выражений ([917eae0](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/917eae08a230a9f9f6f5db2016b316e1e50c5f71)), closes [#37](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/37)

## [0.2.2](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.2.1...prettier-plugin-nunjucks-v0.2.2) (2026-09-30)


### Bug Fixes

* исправлены переносы HTML-текста по printWidth ([92f1e56](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/92f1e56331ab2797b175686b2c3e39e973d6c6a4)), closes [#32](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/32)
* сохранены пробелы после пунктуации при переносах ([13c240a](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/13c240a970e29249a2916e2285ca80a89b2d74a0)), closes [#32](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/32)

## [0.2.1](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.2.0...prettier-plugin-nunjucks-v0.2.1) (2026-09-13)


### Bug Fixes

* **deps:** use published template-format-core 0.2.0 ([062fb28](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/062fb28186284919fb44580be03d2353154a82ae))
* preserve embedded semantics through shared core ([a0d6cdb](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/a0d6cdb0c3d6dec736b445f47c5e6634948da017))
* preserve embedded semantics with shared core ([478d87e](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/478d87ef9357149a32819515c62c7d6b46def062))

## [0.2.0](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.1.7...prettier-plugin-nunjucks-v0.2.0) (2026-08-17)


### Features

* add single-line class attribute layout ([#20](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/20)) ([d4acaa8](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/d4acaa87547a215d6f0af8b56d5e5f4daafdca1c))

## [0.1.7](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.1.6...prettier-plugin-nunjucks-v0.1.7) (2026-08-11)


### Bug Fixes

* **ci:** support trusted manual npm publishing ([fe00e80](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/fe00e80a5905318aa7861a8e587b19c9d00c7199))

## [0.1.6](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.1.5...prettier-plugin-nunjucks-v0.1.6) (2026-07-27)

### Bug Fixes

* update TypeScript, Prettier, and Node.js development types

## [0.1.5](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.1.4...prettier-plugin-nunjucks-v0.1.5) (2026-07-20)


### Bug Fixes

* preserve front matter blocks ([#11](https://github.com/Poliklot/prettier-plugin-nunjucks/issues/11)) ([75bbabd](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/75bbabdad304a27735a287bedc30626a20754e94))

## [0.1.4](https://github.com/Poliklot/prettier-plugin-nunjucks/compare/prettier-plugin-nunjucks-v0.1.3...prettier-plugin-nunjucks-v0.1.4) (2026-06-17)


### Bug Fixes

* keep long Nunjucks logical chains multiline ([27c3b87](https://github.com/Poliklot/prettier-plugin-nunjucks/commit/27c3b874d32944fddf5edccb2184de425cfed403))

## 0.1.2

- Kept multiline Nunjucks variable calls inline with their delimiters, e.g. `{{ render_component({ ... }) }}`, while still normalizing nested object and array indentation.
- Added custom extension tag options: `blockTags`, `inlineTags`, and `forkTags`.
- Added `.nunj` as a recognized Nunjucks file extension.
- Improved wrapped HTML start tags so a broken tag does not leave the closing `>` alone after otherwise inline attributes.
- Added regression tests for large macro calls, custom `remote` / `error` extension tags, `.nunj` registration, and wrapped HTML attributes.

## 0.1.1

- Improved formatting for large Nunjucks macro/function calls with object and array literals.
- Added stable formatting for multiline Nunjucks function-call arguments.
- Normalized indentation inside multiline quoted strings in Nunjucks expressions to keep output idempotent.
- Preserved CDATA sections without re-indenting their content on repeated formatting.
- Preserved very large minified CSS `<style>` blocks instead of invoking embedded CSS formatting when it is not idempotent.
- Expanded OSS corpus validation to 1,125 real-world `.njk` / `.nunjucks` files across 13 public projects, with 0 crashes and 0 non-idempotent files.

## 0.1.0

- Initial Nunjucks Prettier plugin.
- Added HTML-template formatting for Nunjucks variables, statement tags, comments, blocks, branches, and attributes.
- Added support for `if`, `for`, `asyncEach`, `asyncAll`, `block`, `macro`, `set`, `filter`, and `call` block families.
- Preserved `raw` and `verbatim` blocks verbatim.
- Added conditional class formatting for Nunjucks whitespace-control blocks such as `{%- if ... %}`.
- Added parser/format tests, deterministic fuzz checks, pack checks, install smoke checks, and OSS corpus idempotence checks.
- Validated against 204 real-world `.njk` / `.nunjucks` files from 11ty, Mozilla Nunjucks, and GOV.UK Frontend.
