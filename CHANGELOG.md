# Changelog

All notable changes are documented here using Keep a Changelog and Semantic Versioning.

## [Unreleased]

## [0.7.1] - 2027-01-01

### Changed

- Import the starter from Sproutsite `0.8.25` (commit `dfa837e`). The bundled `NOTICE-SPROUTSITE` and `public/NOTICE.txt` name the copyright years 2026–2027.
- New websites use `sproutsite@~0.8.25`, which includes `blog.pagination` and `blog.loadMore` for longer blogs. Existing websites on an earlier `~0.8.x` range already receive these patch versions with `npm update`.
- The `NOTICE` of the generator names the copyright years 2026–2027.

## [0.7.0] - 2026-12-31

### Added

- `--theme` and the interactive theme question accept `warm`, `studio` and `tech` besides `default`, `minimal` and `immersive`.

### Changed

- Import the starter from Sproutsite `0.8.23` (commit `ad4de95`). The comments in `src/content/site.yaml`, `README.md` and `AGENTS.md` list all six official themes.
- New websites use `sproutsite@~0.8.23`, the first range that contains all six themes. Existing websites on `~0.8.0` already receive these patch versions with `npm update`.

## [0.6.1] - 2026-12-29

### Changed

- Import the starter from Sproutsite `0.8.14` (commit `2ecdcc2`). The site search of new websites leaves out pages with `noindex: true` in their `page.yaml`, as the sitemap does. Existing websites with search can copy `src/search/integration.ts` from the Sproutsite starter.
- `.env.dist` lists the optional `LEGAL_PHONE` for the legal notice and `GOOGLE_MAPS_EMBED_KEY` for Google maps with `MapEmbed`.
- `.gitignore` excludes the private overlays `src/content/site.local.yaml` and `src/content/site.<locale>.local.yaml`.

## [0.6.0] - 2026-12-16

### Changed

- New websites use `sproutsite@~0.8.0`. Sproutsite `0.8.0` hides the feed area below the blog article list unless `blog.subscribe` is set in `src/content/site.yaml` (`simple` for a small link, `full` for a box with the feed address and a copy button); the RSS feed and its HTML head link stay in place. Existing websites stay on `0.7.x` until they raise their `sproutsite` range; review the Sproutsite `0.8.0` changelog first.

## [0.5.2] - 2026-12-14

### Added

- New websites include a legal notice and a privacy policy, linked in the footer: `/legal-notice/` and `/privacy-policy/` in English, `/impressum/` and `/datenschutz/` in German. They read the operator and hosting details from `.env`; copy the supplied `.env.dist` and enter your own details. Until then, both pages show marked example data and `npm run build` ends with a warning that lists them (`legalPlaceholders: 'warn'` in `astro.config.ts`). The texts describe a static website without cookies or analytics and are not legal advice. Existing websites can add these pages by following the Sproutsite guide on contact and legal details.

### Changed

- Import the starter from Sproutsite commit `f2108bb` (after `0.7.5`) and use `sproutsite@~0.7.5` in generated sites, which the legal pages require.

## [0.5.1] - 2026-12-13

### Changed

- Import the starter from Sproutsite `0.7.4` and use `sproutsite@~0.7.4` in generated sites. `--theme` and the interactive question now write the choice to `theme` in `src/content/site.yaml`; the generated `src/themes/website/theme.ts` extends `siteTheme` and is the same for every theme. Switch the look later by changing that one line and restarting `npm run dev`. Existing websites keep working; to use the field, set `extends: siteTheme` in their `theme.ts` as described in the Sproutsite theme guide.

## [0.5.0] - 2026-12-12

### Added

- `--theme <default|minimal|immersive>` and an interactive question select one of Sproutsite's official themes. The generated `src/themes/website/theme.ts` extends the chosen theme; content and settings are the same for every theme. Without the option, non-interactive runs keep `default`.

### Changed

- Import the starter from Sproutsite `0.7.0` and use `sproutsite@~0.7.0` in generated sites. New websites can choose between the Default, Minimal and Immersive themes, each with its own color palette. Existing websites stay on `0.6.x` until they raise their `sproutsite` range; review the breaking changes in the Sproutsite `0.7.0` changelog first (optional `typography` fields, moved package-internal theme paths).
- Renamed the internal template directory from `templates/minimal/` to `templates/starter/`, so it is not confused with the Minimal theme. Generated websites are unchanged.

## [0.4.5] - 2026-12-10

### Changed

- Import the starter from Sproutsite `0.6.4` and use `sproutsite@~0.6.4` in generated sites. New websites get an RSS feed for their blog articles, heading anchors that stay stable when sections are reordered, and a “Built with Sproutsite” footer link. The generated `site.yaml` contains `footer.builtWith: true`; set it to `false` to hide the link.

## [0.4.4] - 2026-12-10

### Changed

- Shortened the README and aligned it with the Sproutsite README: quick start, an options table, the generated files, links to the documentation on sproutsite.dev, and contributor commands. The generator and starters are unchanged from 0.4.3.
- Added npm keywords that describe the generator as a starter for the Sproutsite CMS.

## [0.4.3] - 2026-12-06

### Changed

- Import the starter from Sproutsite `0.6.0` and use `sproutsite@~0.6.0` in generated sites. New websites can add an analytics consent banner with local adapters such as Matomo or the built-in Google Analytics 4 adapter, and the starter search dispatches the `sproutsite:search` event for site-search statistics. Existing websites stay on `0.5.x` until they raise their `sproutsite` range; review the breaking changes in the Sproutsite `0.6.0` changelog first.

## [0.4.2] - 2026-12-02

### Changed

- Import the starter from Sproutsite `0.5.44` and use `sproutsite@~0.5.44` in generated sites. Verify the resolved Sproutsite version in generated lockfiles.
- Document how website teams can register local Astro components for MDX using an optional `src/content-components.yaml`.

## [0.4.1] - 2026-11-29

### Changed

- Import the starter from Sproutsite `0.5.39` and use `sproutsite@~0.5.39` in generated sites to support the `Form` component and configurable Nginx and Apache redirect rules.

## [0.4.0] - 2026-11-28

### Added

- Ship optional Pagefind search in all four starter variants. Enable it with `search.enabled` in `site.yaml` to add a header search button and generate `dist/pagefind/`. Search follows the active language and supports deployment under a base path.

### Changed

- Import the starter from Sproutsite `0.5.38` and use `sproutsite@~0.5.38` in generated sites.

## [0.3.1] - 2026-11-26

### Fixed

- Let `background-position` and `background-position-mobile` override the starter's bottom-center placement for hero and footer images.

### Changed

- Import the starter from Sproutsite `0.5.36` and use `sproutsite@~0.5.36` in generated sites.

## [0.3.0] - 2026-11-25

### Added

- Generate an English-first bilingual starter with `--language en --bilingual`. English is served at `/`, German at `/de/`, and the language switcher links the paired About pages.

### Changed

- Import starter templates, artwork, and license notices from Sproutsite `0.5.35` and use `sproutsite@~0.5.35` in generated sites.
- Configure hero and footer background images in `site.yaml` and remove the duplicate hero image from page content.

## [0.2.0] - 2026-11-23

### Added

- Generate a bilingual starter with `--language de --bilingual`. German is served at `/`, English at `/en/`, and the language switcher links the paired About pages.
- Import starter templates, assets, licenses, and agent files from a pinned Sproutsite commit. Verify the packaged starter builds and compare monolingual output with the published 0.1.9 archive.

## [0.1.9] - 2026-11-22

### Added

- Bundle the Sproutsite page editing skill and MCP configuration for Codex and Claude Code in both starters.

## [0.1.8] - 2026-11-21

### Changed

- Set American English (en-US) as the default spelling convention for English content in the project and both starter guides.

## [0.1.7] - 2026-11-21

### Added

- Generate a local theme that extends Sproutsite's default theme and selects the starter's Header and Footer. Use Sproutsite `~0.5.29` and keep the existing appearance, site CSS and neutral assets.

## [0.1.6] - 2026-11-21

### Added

- Generate typed local Header and Footer components using Sproutsite `~0.5.28`. Register them independently in Astro and delegate to the default components to preserve the starter layout and navigation.

## [0.1.5] - 2026-11-21

### Added

- Generate a website-owned stylesheet with an inactive Card example and register it through Sproutsite `~0.5.27` for CSS customization of the default theme.

## [0.1.4] - 2026-11-21

### Changed

- Updated generated websites to Sproutsite `~0.5.25` and migrated locale settings to `i18n`, external-link settings to `links.external`, and global hero settings to `hero`.
- Kept complete English and German base configurations in `site.yaml`; the German `site.de.yaml` now contains only optional overrides. Objects inherit individual fields and lists replace inherited lists.
- Documented the nested blog settings and global hero defaults using the bundled `/images/hero.jpg`, while preserving local hero images, existing content filenames and root routes.

## [0.1.3] - 2026-11-20

### Added

- Bundled reviewed neutral branding, icons, sharing artwork and a local hero image from Sproutsite's public starter-assets contract, including unchanged license notices and SHA-256 provenance.
- Added repeatable asset synchronization and verification, plus packed EN/DE checks for both installation modes at root and subpath deployments.

### Changed

- Updated the generated website dependencies to Sproutsite `~0.5.24`, Astro `^7.4.12` and MDX `^8.1.6` to support the reviewed starter-assets export and compatible peers.

### Fixed

- Copy static templates and binary artwork byte for byte; restrict token substitution to the intended text templates and reject symlink ancestors in target paths.

## [0.1.2] - 2026-11-18

### Changed

- Updated README branding and added npm version, license, Node.js and documentation badges.
- Added official website, getting-started documentation and source-code links, and removed the first-release-only version note.

## [0.1.1] - 2026-11-17

### Changed

- Updated the README and release guidance to reflect the successful first npm publication and use the current archive and verification examples.
- Excluded JetBrains IDE project configuration from Git.

### Fixed

- Made the CLI version test compare against VERSION instead of a hard-coded release number.

## [0.1.0] - 2026-11-17

### Added

- Added a TypeScript project initializer with interactive and unattended modes, website-name and language selection, and optional npm installation.
- Added minimal English and German Astro starters using published Sproutsite, a shared hero, Markdown/MDX sections and localized editorial guidance.
- Added overwrite and symlink protection, safe metadata handling, isolated unit tests and packed-CLI installation/build checks for both languages and deployment bases.
