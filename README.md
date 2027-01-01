<h1 align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/sproutsite/sproutsite/main/public/brand/sproutsite-logo-horizontal-dark.svg">
        <img src="https://raw.githubusercontent.com/sproutsite/sproutsite/main/public/brand/sproutsite-logo-horizontal-light.svg" alt="Sproutsite" width="400">
    </picture>
</h1>

<div align="center">

[![npm version](https://img.shields.io/npm/v/create-sproutsite?label=npm&logo=npm&color=blue)](https://www.npmjs.com/package/create-sproutsite)
[![Node.js version](https://img.shields.io/node/v/create-sproutsite?label=node&logo=nodedotjs&logoColor=white&color=5FA04E)](https://www.npmjs.com/package/create-sproutsite)
[![License](https://img.shields.io/github/license/sproutsite/create-sproutsite?label=license&color=yellow)](https://github.com/sproutsite/create-sproutsite/blob/main/LICENSE)
[![Website](https://img.shields.io/badge/website-sproutsite.dev-0F9D8C)](https://sproutsite.dev/)
[![Documentation](https://img.shields.io/badge/docs-sproutsite.dev-0B1F3A)](https://sproutsite.dev/documentation/)

</div>

**Create Sproutsite — The generator behind `npm create sproutsite`**

Create Sproutsite (`create-sproutsite` on npm) sets up a new website with [Sproutsite](https://sproutsite.dev), the Agent-first Static CMS for Astro and TypeScript. You get a small working website in English, German or both: configuration, a homepage, your own CSS file and instructions for coding agents such as Claude Code or Codex. Design and components come from the installed `sproutsite` package.

The generator does not initialize Git, publish or deploy anything.

[Website](https://sproutsite.dev) · [Documentation](https://sproutsite.dev/documentation/) · [Showcase](https://sproutsite.dev/showcase/) · [Release notes](https://github.com/sproutsite/create-sproutsite/blob/main/CHANGELOG.md)

## Quick start

You need Node.js 24 or a newer LTS version and npm.

```sh
npm create sproutsite@latest my-website -- --language en
cd my-website
npm run dev
```

The generator asks for a website name, the theme and whether to install dependencies. Continue with the guide [Create your own website](https://sproutsite.dev/documentation/getting-started/your-website/).

## Options

| Option                | What it does                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `--language <en\|de>` | Content language. Default: `en`.                                                                  |
| `--bilingual`         | Adds the other language under `/en/` or `/de/`.                                                   |
| `--theme <name>`      | Official look: `default`, `minimal`, `immersive`, `warm`, `studio` or `tech`. Default: `default`. |
| `--name <name>`       | Website name. Default: `My website` or `Meine Website`.                                           |
| `--install`           | Installs dependencies with npm.                                                                   |
| `--no-install`        | Creates the files only. Run `npm install` later.                                                  |
| `--yes`, `-y`         | Accepts the defaults without questions and installs dependencies.                                 |
| `--help`, `-h`        | Shows all options.                                                                                |
| `--version`, `-v`     | Shows the generator version.                                                                      |

A German website with English translations, without questions:

```sh
npm create sproutsite@latest meine-website -- --language de --bilingual --name "Meine Website" --yes
```

- The language you choose with `--language` is served at `/`.
- Existing non-empty directories are never overwritten.
- If installation fails, your files stay in place; run `npm install` to retry.
- Without an interactive terminal, pass `--yes` or all choices: directory, `--name`, `--language` and `--install` or `--no-install`.

## What you get

```text
my-website/
├── .env.dist               # example legal details; copy to .env and fill in
├── astro.config.ts         # Sproutsite configuration and your CSS files
├── AGENTS.md               # instructions for coding agents
├── README.md               # how to edit, check and publish your website
├── public/                 # logo, icons and background images
└── src/
    ├── components/         # your own Header and Footer
    ├── styles/custom.css   # your own CSS
    └── content/
        ├── site.yaml       # name, production URL, theme, navigation, footer, colors
        └── pages/          # homepage, legal notice and privacy policy
```

To switch the look later, change `theme` in `src/content/site.yaml` and restart `npm run dev`.

The legal notice and privacy policy are linked in the footer and read your details from `.env`. Until you copy `.env.dist` to `.env` and enter your own details, both pages show marked example data and `npm run build` warns. The texts describe a static website without cookies or analytics; adapt them to your website. They are not legal advice.

The supplied artwork is neutral and first-party. No analytics, AI services or external fonts are added. Before you publish, replace the production URL `https://example.com` in `src/content/site.yaml` and enter your legal details.

## Next steps

| What you want to do                  | Where to read                                                                                                                                                                                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add pages and sections               | [Pages and sections](https://sproutsite.dev/documentation/getting-started/your-website/pages-and-sections/)                                                                                                                                               |
| Replace logo, colors and images      | [Branding](https://sproutsite.dev/documentation/getting-started/your-website/branding/) · [Colors](https://sproutsite.dev/documentation/getting-started/your-website/colors/)                                                                             |
| Publish in two languages             | [Languages](https://sproutsite.dev/documentation/getting-started/your-website/languages/)                                                                                                                                                                 |
| Add search, a contact form or a blog | [Search](https://sproutsite.dev/documentation/getting-started/your-website/search/) · [Forms](https://sproutsite.dev/documentation/getting-started/your-website/forms/) · [Blog](https://sproutsite.dev/documentation/getting-started/your-website/blog/) |
| Adjust the design                    | [Small design changes](https://sproutsite.dev/documentation/getting-started/your-website/theme-overrides/) · [Your own theme](https://sproutsite.dev/documentation/getting-started/your-website/custom-theme/)                                            |
| Work with a coding agent             | [Coding agents](https://sproutsite.dev/documentation/getting-started/your-website/coding-agents/)                                                                                                                                                         |
| Enter your legal details             | [Contact and legal details](https://sproutsite.dev/documentation/getting-started/your-website/contact-and-legal/)                                                                                                                                         |
| Publish the website                  | [Deployment](https://sproutsite.dev/documentation/getting-started/your-website/deployment/)                                                                                                                                                               |

## Versions

New websites depend on Sproutsite with a tilde range, currently `~0.8.23`, together with Astro `^7.4.12` and `@astrojs/mdx` `^8.1.6`. `npm update` then installs new Sproutsite patch versions. The generator has its own version number and no runtime dependencies.

## Contributing

```sh
git clone https://github.com/sproutsite/create-sproutsite.git
cd create-sproutsite
npm ci
npm run dev -- my-website --language en --yes --no-install
```

| Command                        | What it does                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `npm run format`               | Formats the sources.                                                           |
| `npm run check`                | Checks TypeScript.                                                             |
| `npm test`                     | Runs the unit tests.                                                           |
| `npm run build`                | Compiles the CLI into `dist/`.                                                 |
| `npm run starter-assets:check` | Verifies the bundled starter files against their recorded hashes.              |
| `npm run test:starter`         | Packs the generator and builds all eight starter variants at `/` and `/demo/`. |

`npm run test:starter` needs network access or a suitable npm cache. The starter templates are a snapshot of a pinned Sproutsite commit; `npm run starter:import -- --check` verifies it against a sibling `sproutsite` checkout. [`RELEASING.md`](https://github.com/sproutsite/create-sproutsite/blob/main/RELEASING.md) covers imports, local archive tests and releases, and [`AGENTS.md`](https://github.com/sproutsite/create-sproutsite/blob/main/AGENTS.md) contains the rules for coding agents.

## Related projects

- [sproutsite](https://github.com/sproutsite/sproutsite): the library, documentation and Showcase.
- [sproutsite-mcp](https://github.com/sproutsite/sproutsite-mcp): a read-only MCP server at `https://mcp.sproutsite.dev/mcp` that gives coding agents the Sproutsite documentation and Showcase.

## License

Create Sproutsite is licensed under the Apache License, Version 2.0.

Copyright © 2026–2027 Björn Hempel.

See [LICENSE](https://github.com/sproutsite/create-sproutsite/blob/main/LICENSE) for the full license text and
[NOTICE](https://github.com/sproutsite/create-sproutsite/blob/main/NOTICE) for attribution information.

This declaration covers the generator's source code and starter templates. The neutral starter artwork is a copy of Sproutsite's first-party Apache-2.0 asset set; its upstream LICENSE and NOTICE are copied with it. Sproutsite, Astro and the other packages that a generated website installs from npm retain their own licenses. Details are recorded in [THIRD_PARTY_NOTICES.md](https://github.com/sproutsite/create-sproutsite/blob/main/THIRD_PARTY_NOTICES.md).

The software license does not grant general trademark rights to the Sproutsite name, domain, or logos; see Section 6 of the license. The license does not apply to the content of your own website, and no visible Sproutsite attribution in a generated website's footer is required by Apache 2.0.
