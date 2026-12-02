# Sproutsite — Project Generator

[![npm version](https://img.shields.io/npm/v/create-sproutsite?logo=npm)](https://www.npmjs.com/package/create-sproutsite)
[![License](https://img.shields.io/npm/l/create-sproutsite)](LICENSE)
[![Node.js version](https://img.shields.io/node/v/create-sproutsite?logo=nodedotjs)](https://www.npmjs.com/package/create-sproutsite)
[![Documentation](https://img.shields.io/badge/docs-sproutsite.dev-0875C9)](https://sproutsite.dev/documentation/getting-started/)

Create your own Markdown-first website with Sproutsite and Astro. The generator supplies the initial configuration, a small homepage, and editorial guidance. The installed `sproutsite` library provides the default design and components. Sproutsite contains no integrated AI agent or CMS administration interface.

Requires Node.js 24 or later and npm. The starter uses `sproutsite@~0.5.44`, its public `sproutsite/starter-assets` contract and compatible Astro `^7.4.12` and MDX `^8.1.6` peers. The reviewed asset source and hashes are recorded in `templates/minimal/asset-source.json` and `asset-manifest.json`. `.nvmrc` pins Node.js 24.22.2 for generator development.

Use the local archive instructions below to try the starter with the local theme from this checkout.

Official website: [sproutsite.dev](https://sproutsite.dev) · [Documentation](https://sproutsite.dev/documentation/getting-started/) · [Source code](https://github.com/sproutsite/create-sproutsite)

## Create a website

The generator is available on npm as [create-sproutsite](https://www.npmjs.com/package/create-sproutsite).

```sh
npm create sproutsite@latest my-website
cd my-website
npm run dev
```

The assistant asks for the directory, English or German content, website name, and whether to install dependencies. If you skip installation, run `npm install` before `npm run dev`. The generator never publishes, deploys, or initializes a Git repository automatically.

To choose German and accept the other defaults:

```sh
npm create sproutsite@latest meine-website -- --language de --name "Meine Website" --yes
```

Use `--bilingual` with either language. The language selected with `--language` uses `/`. With German first, English uses `/en/` and the switcher links `/ueber-uns/` with `/en/about/`. With English first, German uses `/de/` and the switcher links `/about/` with `/de/ueber-uns/`. To try both from this checkout:

```sh
npm run dev -- meine-website --language de --bilingual --yes --no-install
npm run dev -- my-website --language en --bilingual --yes --no-install
```

To create files without downloading website dependencies:

```sh
npm create sproutsite@latest my-website -- --language en --yes --no-install
```

`--yes` defaults to installing dependencies. `--no-install` overrides that. Without a terminal, provide `--yes` or all four choices (directory, name, language, install/no-install). Unknown options and invalid languages fail; existing non-empty directories, including hidden files, are never overwritten. Installation failures preserve the website files and show how to retry.

## What you edit

```text
my-website/
├── package.json
├── astro.config.ts
├── tsconfig.json
├── README.md
├── AGENTS.md
├── public/
│   ├── LICENSE.txt
│   ├── NOTICE.txt
│   ├── branding/
│   └── images/
│       ├── hero.jpg
│       └── footer.webp
└── src/
    ├── components/
    │   ├── Header.astro
    │   └── Footer.astro
    ├── styles/
    │   ├── backgrounds.css
    │   └── custom.css
    ├── themes/website/theme.ts
    ├── content.config.ts
    ├── pages/[...slug].astro
    └── content/
        ├── site.yaml
        └── pages/
            ├── page.yaml
            ├── hero.md
            ├── 01-introduction.md
            └── 02-next-steps.mdx
```

Edit the supplied content rather than building a theme. The starter's README and AGENTS.md explain headings, numbering, links, images, component use, preview, checks and publishing. The example MDX section uses the existing Feature component. Neutral, first-party artwork is bundled; no website contact details, AI services or external font downloads are added.

The neutral logo, favicon, app icons and sharing image live in `public/branding/`. Replace those files with your own artwork, or change `branding` in the base `src/content/site.yaml`. Use `site.de.yaml` only for intentional German overrides. `logo.showName: true` keeps your chosen website name beside the symbol. The sharing image alternative text is localized. Preserve `public/LICENSE.txt` and `public/NOTICE.txt` when redistributing the supplied artwork; Apache-2.0 adds no visible attribution or product-branding requirement.

The homepage hero and footer use the public images configured in `src/content/site.yaml`. Replace `public/images/hero.jpg` or `public/images/footer.webp`, or change `hero.background-image` or `footer.background-image`. The homepage inherits `hero.classes` and `hero.background-image`. A page can set its own hero background or use `null` to disable it. The stylesheet at `src/styles/backgrounds.css` positions both images at the bottom center by default. Use `background-position` and `background-position-mobile` under `hero` or `footer` in `site.yaml` to set `center`, `top`, `bottom`, `left`, or `right`.

The German starter serves German at `/`. It retains `.de.md`/`.de.mdx`, `page.de.yaml` and `site.de.yaml`, plus base `page.yaml` and `site.yaml`. Keep the `page.yaml`/`page.de.yaml` metadata synchronized. Website configuration is different: `site.yaml` contains the complete German base, and `site.de.yaml` starts as an empty mapping (`{}`) for optional overrides. Objects inherit individual fields; lists replace inherited lists entirely. A footer text override keeps its inherited links, but a header link override must supply the whole desired list. This does not create an English website or change the locale routes.

Both bases use `i18n.locale`, `i18n.defaultLocale`, and `i18n.locales`. The monolingual starters use `en`/`en`/`[en]` or `de`/`de`/`[de]`. Bilingual starters list both locales, starting with the selected language. External-link behavior is configured with `links.external.newTab` and `links.external.icon`. When adding a blog, use `blog.hero.title`, `blog.hero.eyebrow`, `blog.hero.description`, and `blog.articles.heading`.

The initial URL is `https://example.com`. Replace it with the real production origin in the site configuration before deployment. Generated website packages are `private: true` to prevent accidental npm publication; this is independent of the generator's public package settings.

```sh
npm run check
npm run build
npm run preview
```

Deploy the entire `dist/` directory. Sproutsite generates assets, a sitemap, manifest, and static error documents; your hosting configuration must select the error documents. No deployment is performed by the generator.

## Enable website search

Set `search.enabled: true` in `src/content/site.yaml` and run `npm run build` to generate `dist/pagefind/`. Open the magnifying glass in `npm run preview` to search in the active language. Rebuild after changing searchable content and deploy the full `dist/` directory. Search starts disabled.

## Add forms and redirects

Import `Form` from `sproutsite/components` in a numbered MDX section. To use `<Form variant="contact" />`, set `forms.contact` in `src/content/site.yaml` to your own POST endpoint. Starters ship without configured form endpoints or test keys.

Add permanent redirects in `src/content/redirects.yaml` under `redirects`, with a `from` and `to` path for each rule. `npm run build` writes `artifacts/redirects/nginx.conf` and `artifacts/redirects/apache.conf`. Include the corresponding file in your server configuration when deploying.

## Add local components to MDX

To use a local Astro component in numbered MDX sections, create the optional `src/content-components.yaml` in your website project. Map a PascalCase name to a local `.astro` file under `src/components/`, for example `PriceList: ./src/components/PriceList.astro`. Import the component in MDX with `import PriceList from '@site-components/PriceList';`. Restart the dev server after changing the registry.

## Customize the default theme with CSS

Edit `src/styles/custom.css` in the generated website. The Card example is commented out, so the starter uses the default appearance until you add a rule. Sproutsite loads base theme CSS, derived theme CSS, then the files listed under `styles` in `astro.config.ts`, in list order. The CSS cascade and specificity still apply. Rules inside `@layer components` can lose to DaisyUI styles or utility rules in higher layers.

Use `src/content/site.yaml` for color and typography settings. Your CSS files belong to your website and survive package updates. Edits to registered files update the normal development preview. Restart the dev server after changing the list in `astro.config.ts`. Missing or invalid CSS paths cause an error. This entry supports CSS customization of the default theme.

## Customize the theme

The starter selects `src/themes/website/theme.ts` in `astro.config.ts`. Use `src/styles/custom.css` for visual changes, a theme with `extends: defaultTheme` to replace selected components, or an independent theme without `extends` for a complete implementation. An independent theme supplies every documented slot and its own CSS. You can reuse specific entries explicitly through `defaultTheme.components`.

In the descriptor, point to existing local `.astro` and `.css` files with `new URL('relative/path', import.meta.url)`. The starter selects its own Header and Footer and inherits the remaining components. Removing either entry from the descriptor restores that inherited component. Astro configuration can also set `components.Header` or `components.Footer` to take precedence over the theme. Landing pages omit the header. Theme selection belongs in `astro.config.ts`; editorial settings remain in `site.yaml`.

Use `ThemeProps<'Header'>` or the matching slot name from `sproutsite/themes`. The header and footer receive the resolved `site` and the content `route` without the language prefix or deployment base. Delegate through `sproutsite/default-components` to call the shipped implementation without re-entering the active replacement. Existing documented MDX components can be replaced, including inside inherited components. MDX still uses its documented component names. Check mobile navigation, keyboard access and focus when changing markup.

Restart the dev server after changing the descriptor, paths or CSS list. Edits to selected Astro and CSS files use Astro/Vite hot updates.

## Local development and archive use

In this generator repository:

```sh
npm ci
npm run build
node dist/index.js /absolute/path/to/my-website
```

Alternatively, run `npm pack` and use the resulting archive without fetching a registry generator:

```sh
npm exec --yes --package=/absolute/path/to/create-sproutsite-0.4.2.tgz -- create-sproutsite /absolute/path/to/my-website --language en --yes
```

The archive includes compiled CLI code, templates and license notices. It excludes tests, build scripts, source code and development dependencies. The generator has no runtime dependencies. Its version is independent of the installed Sproutsite version.

## Develop the generator

```sh
npm ci
npm run dev -- --help
npm run format
npm run format:check
npm run check
npm test
npm run build
npm run starter-assets:check
npm run test:starter
```

`test:starter` builds and packs this generator, verifies the archived asset hashes, and invokes the packed executable with npm exec. It checks both installation modes for the monolingual English and German starters and both bilingual variants. Before installing the no-install websites, it checks that all assets exist without `node_modules` or a lockfile. Each of the eight websites then runs Astro checks and builds at `/` and `/demo/`. Checks cover byte-exact public files and notices, hero and footer image paths, logo and website name, favicon, app manifest, absolute sharing URL, locales and language-switcher links, homepage and Feature content, metadata, sitemap, and error pages. Network access or a suitable npm cache is required. Temporary files are removed on success and retained on failure.

The starter templates are a committed snapshot from a pinned Sproutsite Git commit. Run `npm run starter:import -- --check` with the sibling Sproutsite checkout to verify it. The import gathers the source templates, neutral assets, licenses, and agent files in one step. The npm package includes the snapshot for use without a source checkout. See [RELEASING.md](RELEASING.md) for the import and archive comparison commands.

`npm pack` runs the TypeScript build. `npm run prepublishOnly` runs formatting, checking, unit tests and the full starter test without publishing. A publishing dry run still creates and installs real **local test archives**, while the outer publication remains a dry run. Actual `npm publish` always requires an explicit maintainer request and npm authentication.

Maintainers preparing an npm release should follow `RELEASING.md` in the source checkout. That guide is excluded from the npm archive.

## Scope and limitations

- A minimal starter in English, German, or German with English translations.
- This starter contains no blog articles; blog routes and collection behavior are supplied by the installed library.
- The German starter retains paired page metadata and localized content filenames; language-specific site files are optional configuration overrides, not copies of the base.
- No automatic Git initialization, deployments, updates to existing websites, blog setup, multilingual website wizard, or package publication.
- The npm executable is supplied by npm create/exec. Standalone direct execution needs npm on the system; automated execution is tested on Linux with Node 24 and npm. Other operating systems require a separate acceptance run.
- Generated code and automated checks do not replace visual, accessibility, editorial, or production-host review.

## License

Apache License, Version 2.0. Copyright © 2026 Björn Hempel.

See [LICENSE](LICENSE), [NOTICE](NOTICE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The software license does not grant trademark rights or assign a license to the user's own website content.

[Sproutsite](https://sproutsite.dev) · [Documentation](https://sproutsite.dev/documentation/) · [Source](https://github.com/sproutsite/create-sproutsite) · [Issues](https://github.com/sproutsite/create-sproutsite/issues)
