import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
    mkdtempSync,
    readFileSync,
    existsSync,
    rmSync,
    mkdirSync,
    lstatSync,
    readdirSync,
    writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';
import {
    readManifest,
    sha256,
    verifyAssets,
    verifySnapshot,
} from './starter-assets.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Run this test with npm run test:starter.');
const directory = mkdtempSync(join(tmpdir(), 'create-sproutsite-smoke-'));
const codexSkill = '.agents/skills/sproutsite-edit-page/SKILL.md';
const claudeSkill = '.claude/skills/sproutsite-edit-page/SKILL.md';
const skillMetadata = '.agents/skills/sproutsite-edit-page/agents/openai.yaml';
const agentFiles = [
    codexSkill,
    claudeSkill,
    skillMetadata,
    '.codex/config.toml',
    '.mcp.json',
    'CLAUDE.md',
];
const sproutsiteMcpUrl = 'https://mcp.sproutsite.dev/mcp';
const baseline = process.env.SPROUTSITE_STARTER_BASELINE;

function compareProjects(expected: string, actual: string, path = ''): void {
    const entries = (directory: string) =>
        readdirSync(join(directory, path))
            .filter((name) => path || name !== 'node_modules')
            .sort();
    const names = entries(expected);
    assert.deepEqual(
        entries(actual),
        names,
        `File list differs at ${path || '.'}`,
    );
    for (const name of names) {
        const relative = join(path, name);
        const left = join(expected, relative);
        const right = join(actual, relative);
        const type = lstatSync(left);
        if (type.isDirectory()) {
            assert.ok(lstatSync(right).isDirectory(), relative);
            compareProjects(expected, actual, relative);
        } else {
            assert.ok(type.isFile() && lstatSync(right).isFile(), relative);
            assert.ok(
                readFileSync(left).equals(readFileSync(right)),
                `Generated file differs: ${relative}`,
            );
        }
    }
}

function npm(args: string[], cwd: string, capture = false, base = '/') {
    const result = spawnSync(process.execPath, [npmCli!, ...args], {
        cwd,
        env: {
            ...process.env,
            npm_config_dry_run: 'false',
            SPROUTSITE_BASE: base,
        },
        encoding: 'utf8',
        stdio: capture ? 'pipe' : 'inherit',
        maxBuffer: 10 * 1024 * 1024,
    });
    if (result.error) throw result.error;
    assert.equal(
        result.status,
        0,
        result.stderr || `npm ${args.join(' ')} failed`,
    );
    // Astro may log warnings to either stream.
    return `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
}
try {
    const assetManifest = await verifySnapshot(root);
    const fixture = process.env.SPROUTSITE_TEST_PACKAGE;
    assert.ok(
        !(fixture && baseline),
        'Use registry dependencies for baseline comparisons.',
    );
    if (fixture) {
        const source = JSON.parse(
            readFileSync(
                join(root, 'templates/starter/asset-source.json'),
                'utf8',
            ),
        ) as { archiveSha256?: string };
        assert.equal(
            sha256(readFileSync(resolve(fixture))),
            source.archiveSha256,
            'Local test archive must match the reviewed snapshot provenance. Resync when changing the source.',
        );
        console.log(
            'Testing with the reviewed local Sproutsite archive. This does not verify registry availability or approve publication.',
        );
    }
    const metadata = JSON.parse(
        readFileSync(join(root, 'package.json'), 'utf8'),
    ) as { name: string; version: string };
    const lock = JSON.parse(
        readFileSync(join(root, 'package-lock.json'), 'utf8'),
    ) as {
        name: string;
        version: string;
        packages: Record<string, { name: string; version: string }>;
    };
    assert.equal(metadata.name, 'create-sproutsite');
    assert.equal(lock.name, metadata.name);
    assert.equal(lock.version, metadata.version);
    assert.equal(lock.packages['']?.name, metadata.name);
    assert.equal(lock.packages['']?.version, metadata.version);
    assert.equal(
        readFileSync(join(root, 'VERSION'), 'utf8').trim(),
        metadata.version,
    );
    assert.ok(
        readFileSync(join(root, 'CHANGELOG.md'), 'utf8')
            .split('\n')
            .some((line) => line.startsWith(`## [${metadata.version}] - `)),
        'CHANGELOG.md must contain the release version and date.',
    );
    npm(['run', 'build'], root);
    const archives = JSON.parse(
        npm(
            [
                'pack',
                '--json',
                '--ignore-scripts',
                '--pack-destination',
                directory,
            ],
            root,
            true,
        ),
    ) as { filename: string; files: { path: string }[] }[];
    const archive = archives[0]!;
    const paths = archive.files.map((file) => file.path);
    for (const file of [
        'LICENSE',
        'NOTICE',
        'README.md',
        'CHANGELOG.md',
        'THIRD_PARTY_NOTICES.md',
        'package.json',
        'dist/index.js',
        'dist/project.js',
        'templates/starter/en/AGENTS.md',
        'templates/starter/de/AGENTS.md',
        'templates/starter/common/gitignore',
        ...agentFiles.map((file) => `templates/starter/common/${file}`),
        'templates/starter/asset-manifest.json',
        'templates/starter/asset-source.json',
        ...assetManifest.files.map(
            (asset) => `templates/starter/common/public/${asset.path}`,
        ),
    ])
        assert.ok(paths.includes(file), `Missing archive file: ${file}`);
    for (const path of paths)
        assert.ok(
            [
                'package.json',
                'README.md',
                'CHANGELOG.md',
                'LICENSE',
                'NOTICE',
                'THIRD_PARTY_NOTICES.md',
                'dist/index.js',
                'dist/project.js',
            ].includes(path) || path.startsWith('templates/starter/'),
            `Unexpected archive file: ${path}`,
        );
    const tarball = join(directory, archive.filename);
    assert.ok(
        existsSync(tarball),
        'npm pack must create a real tarball, including under publish --dry-run.',
    );
    const unpacked = join(directory, 'unpacked');
    mkdirSync(unpacked);
    const extraction = spawnSync('tar', ['-xzf', tarball, '-C', unpacked], {
        encoding: 'utf8',
    });
    assert.equal(extraction.status, 0, extraction.stderr);
    await verifySnapshot(join(unpacked, 'package'));
    const baselineParent = join(directory, 'baseline');
    if (baseline) mkdirSync(baselineParent);
    for (const variant of ['en', 'de', 'de-en', 'en-de'] as const) {
        const bilingual = variant === 'de-en' || variant === 'en-de';
        const language = variant === 'de' || variant === 'de-en' ? 'de' : 'en';
        for (const mode of ['--install', '--no-install']) {
            const project = join(
                directory,
                `website ${variant} ${mode.slice(2)}`,
            );
            // npm exec resolves the local archive, never a registry generator with
            // the same name; the website itself installs published Sproutsite.
            npm(
                [
                    'exec',
                    '--yes',
                    '--package',
                    tarball,
                    '--',
                    'create-sproutsite',
                    project,
                    '--name',
                    'Studio: "North" & Süd __PACKAGE_NAME__',
                    '--language',
                    language,
                    ...(bilingual ? ['--bilingual'] : []),
                    // One variant without a baseline exercises the theme option.
                    ...(variant === 'en-de' ? ['--theme', 'minimal'] : []),
                    '--yes',
                    mode,
                ],
                directory,
            );
            if (baseline && !bilingual) {
                // Keep the target basename identical so the generated npm name
                // and lockfile can also be compared.
                const expected = join(
                    baselineParent,
                    `website ${language} ${mode.slice(2)}`,
                );
                npm(
                    [
                        'exec',
                        '--yes',
                        '--package',
                        resolve(baseline),
                        '--',
                        'create-sproutsite',
                        expected,
                        '--name',
                        'Studio: "North" & Süd __PACKAGE_NAME__',
                        '--language',
                        language,
                        '--yes',
                        mode,
                    ],
                    baselineParent,
                );
                compareProjects(expected, project);
                console.log(
                    `PASS archive parity → ${language} ${mode}, including hidden files and any generated lockfile.`,
                );
            }
            const generatedPackage = readFileSync(
                join(project, 'package.json'),
                'utf8',
            );
            const projectDependencies = (
                JSON.parse(generatedPackage) as {
                    dependencies: Record<string, string>;
                }
            ).dependencies;
            assert.equal(projectDependencies.sproutsite, '~0.8.23');
            assert.ok(
                !existsSync(join(project, 'src/content-components.yaml')),
                'The optional MDX component registry is created by website teams.',
            );
            for (const file of agentFiles) {
                assert.ok(
                    lstatSync(join(project, file)).isFile(),
                    `Expected a regular file in the ${language} starter: ${file}`,
                );
            }
            assert.deepEqual(
                readFileSync(join(project, claudeSkill)),
                readFileSync(join(project, codexSkill)),
                'Codex and Claude Code must receive identical skill content.',
            );
            const codexConfig = readFileSync(
                join(project, '.codex/config.toml'),
                'utf8',
            );
            const codexUrl = codexConfig.match(
                /^\[mcp_servers\.sproutsite\]\r?\nurl = "([^"]+)"/m,
            )?.[1];
            const claudeConfig = JSON.parse(
                readFileSync(join(project, '.mcp.json'), 'utf8'),
            ) as {
                mcpServers: { sproutsite: { type: string; url: string } };
            };
            assert.equal(codexUrl, sproutsiteMcpUrl);
            assert.deepEqual(claudeConfig.mcpServers.sproutsite, {
                type: 'http',
                url: codexUrl,
            });
            assert.ok(
                readFileSync(join(project, skillMetadata), 'utf8').includes(
                    sproutsiteMcpUrl,
                ),
            );
            assert.equal(
                readFileSync(join(project, 'CLAUDE.md'), 'utf8').trim(),
                '@AGENTS.md',
            );
            if (mode === '--no-install') {
                assert.equal(existsSync(join(project, 'node_modules')), false);
                assert.equal(
                    existsSync(join(project, 'package-lock.json')),
                    false,
                );
            }
            await verifyAssets(join(project, 'public'), assetManifest);
            // The real CLI's --install path uses published dependencies. Until the
            // new API is published, overlay the reviewed archive only in this
            // temporary website; never put local dependencies in shipped templates.
            if (fixture || mode === '--no-install')
                npm(
                    [
                        'install',
                        '--no-audit',
                        '--no-fund',
                        ...(fixture
                            ? [
                                  '--no-save',
                                  '--package-lock=false',
                                  resolve(fixture),
                              ]
                            : []),
                    ],
                    project,
                );
            const consumerRequire = createRequire(
                join(project, 'package.json'),
            );
            let starterEntry: string;
            try {
                starterEntry = consumerRequire.resolve(
                    'sproutsite/starter-assets',
                );
            } catch {
                throw new Error(
                    'The installed Sproutsite package lacks sproutsite/starter-assets. Use SPROUTSITE_TEST_PACKAGE for the reviewed local snapshot; do not release until a compatible published package is tested.',
                );
            }
            assert.deepEqual(await readManifest(starterEntry), assetManifest);
            await verifyAssets(
                join(dirname(starterEntry), assetManifest.publicDirectory),
                assetManifest,
            );
            assert.equal(
                readFileSync(join(project, 'package.json'), 'utf8'),
                generatedPackage,
            );
            if (mode === '--install' || !fixture) {
                const projectLock = JSON.parse(
                    readFileSync(join(project, 'package-lock.json'), 'utf8'),
                ) as {
                    packages: Record<
                        string,
                        {
                            dependencies?: Record<string, string>;
                            version?: string;
                        }
                    >;
                };
                assert.equal(
                    projectLock.packages['']?.dependencies?.sproutsite,
                    projectDependencies.sproutsite,
                );
                const version =
                    projectLock.packages['node_modules/sproutsite']?.version;
                // The tilde range ~0.8.23 resolves to 0.8.23 or a later 0.8.x.
                const patch = /^0\.8\.(\d+)$/.exec(version ?? '')?.[1];
                assert.ok(
                    patch !== undefined && Number(patch) >= 23,
                    `Expected Sproutsite ~0.8.23 in the generated lockfile, got ${version}.`,
                );
                console.log(
                    `PASS ${variant} ${mode} lockfile → sproutsite@${version}`,
                );
            }
            assert.ok(existsSync(join(project, '.nvmrc')));
            assert.ok(existsSync(join(project, 'LICENSE-SPROUTSITE')));
            assert.ok(existsSync(join(project, 'NOTICE-SPROUTSITE')));
            // Exercise the public inheritance contract in one temporary site:
            // partial objects retain sibling fields, while lists are replaced.
            const inheritanceCase = variant === 'de' && mode === '--no-install';
            if (inheritanceCase) {
                writeFileSync(
                    join(project, 'src/content/site.de.yaml'),
                    'branding:\n    sharingImage:\n        alt: Lokale Vorschau\nheader:\n    links:\n        - label: Lokaler Einstieg\n          href: /\nfooter:\n    text: Lokaler Footer\n',
                );
            }
            npm(['run', 'check'], project);
            const sitePath = join(project, 'src/content/site.yaml');
            const site = parseDocument(readFileSync(sitePath, 'utf8'));
            assert.deepEqual(site.errors, []);
            assert.equal(site.getIn(['search', 'enabled']), false);
            assert.equal(site.has('forms'), false);
            const redirectsPath = join(project, 'src/content/redirects.yaml');
            const redirectArtifacts = join(project, 'artifacts/redirects');
            assert.equal(existsSync(redirectsPath), false);
            const pagefind = join(project, 'dist/pagefind');
            const featureFixture = variant === 'en' && mode === '--install';
            if (featureFixture) {
                npm(['run', 'build'], project);
                const html = readFileSync(
                    join(project, 'dist/index.html'),
                    'utf8',
                );
                assert.doesNotMatch(
                    html,
                    /data-site-search-open|id="ss-site-search"/,
                );
                assert.equal(existsSync(pagefind), false);
                assert.doesNotMatch(html, /<form\b/);
                assert.equal(existsSync(redirectArtifacts), false);
                site.set('forms', { contact: '/api/contact' });
                writeFileSync(
                    join(project, 'src/content/pages/03-contact.mdx'),
                    'import { Form } from \'sproutsite/components\';\n\n## Contact\n\n<Form variant="contact" />\n',
                );
                writeFileSync(
                    redirectsPath,
                    'redirects:\n    - from: /old-home/\n      to: /\n      status: 301\n',
                );
            }
            site.setIn(['search', 'enabled'], true);
            writeFileSync(sitePath, site.toString());
            for (const base of ['/', '/demo/']) {
                // Without .env the legal pages build with marked examples.
                const buildOutput = npm(['run', 'build'], project, true, base);
                const legalPages =
                    language === 'de'
                        ? ['impressum', 'datenschutz']
                        : ['legal-notice', 'privacy-policy'];
                const warning =
                    /Example legal details are published on ([^\n]+)/.exec(
                        buildOutput,
                    )?.[1];
                for (const page of legalPages)
                    assert.ok(
                        warning?.includes(`/${page}/`),
                        `The build must warn about example data on /${page}/.`,
                    );
                for (const page of legalPages) {
                    const legalHtml = readFileSync(
                        join(project, 'dist', page, 'index.html'),
                        'utf8',
                    );
                    assert.ok(
                        legalHtml.includes('data-sproutsite-placeholder'),
                        `${page} must show marked example data`,
                    );
                    assert.ok(
                        readFileSync(join(project, 'dist/index.html'), 'utf8')
                            .match(/<footer\b[\s\S]*?<\/footer>/)?.[0]
                            .includes(`href="${base}${page}/"`),
                        `footer must link to ${page}`,
                    );
                }
                const searchIndex = JSON.parse(
                    readFileSync(join(pagefind, 'pagefind-entry.json'), 'utf8'),
                ) as { languages: Record<string, { page_count: number }> };
                assert.deepEqual(
                    Object.keys(searchIndex.languages).sort(),
                    bilingual ? ['de', 'en'] : [language],
                );
                for (const entry of Object.values(searchIndex.languages))
                    assert.ok(entry.page_count > 0);
                assert.ok(existsSync(join(pagefind, 'pagefind.js')));
                assert.ok(existsSync(join(pagefind, 'licenses')));
                const html = readFileSync(
                    join(project, 'dist/index.html'),
                    'utf8',
                );
                assert.ok(html.includes(`lang="${language}"`));
                if (featureFixture) {
                    const form = html.match(
                        /<form\b[^>]*action="[^"]+"[^>]*>/,
                    )?.[0];
                    assert.ok(form);
                    assert.ok(form.includes(`action="${base}api/contact"`));
                    assert.match(form, /\bmethod="post"/i);
                    const nginx = readFileSync(
                        join(redirectArtifacts, 'nginx.conf'),
                        'utf8',
                    );
                    assert.ok(nginx.includes(`location = ${base}old-home/ {`));
                    assert.ok(
                        nginx.includes(`return 301 ${base}$is_args$args;`),
                    );
                    const apache = readFileSync(
                        join(redirectArtifacts, 'apache.conf'),
                        'utf8',
                    );
                    assert.ok(
                        apache.includes(
                            `RedirectMatch 301 "^${base}old-home/$" "${base}"`,
                        ),
                    );
                    console.log(
                        `PASS Form export and Nginx/Apache redirect rules → ${base}`,
                    );
                }
                assert.match(html, /<button\b[^>]*\bdata-site-search-open/);
                assert.match(html, /<dialog\b[^>]*\bid="ss-site-search"/);
                assert.ok(
                    html.includes(`data-module="${base}pagefind/pagefind.js"`),
                );
                assert.ok(html.includes(`data-locale="${language}"`));
                if (bilingual) {
                    const secondary = language === 'de' ? 'en' : 'de';
                    const translatedHome = readFileSync(
                        join(project, 'dist', secondary, 'index.html'),
                        'utf8',
                    );
                    assert.ok(translatedHome.includes(`lang="${secondary}"`));
                    assert.ok(
                        translatedHome.includes(`data-locale="${secondary}"`),
                    );
                    assert.ok(
                        translatedHome.includes(
                            secondary === 'en'
                                ? 'A place for your ideas'
                                : 'Ein Platz für deine Ideen',
                        ),
                    );
                    const germanAbout =
                        language === 'de' ? 'ueber-uns/' : 'de/ueber-uns/';
                    const englishAbout =
                        language === 'en' ? 'about/' : 'en/about/';
                    for (const [route, locale, otherRoute, otherLocale] of [
                        [germanAbout, 'de', englishAbout, 'en'],
                        [englishAbout, 'en', germanAbout, 'de'],
                    ] as const) {
                        const page = readFileSync(
                            join(project, 'dist', route, 'index.html'),
                            'utf8',
                        );
                        assert.ok(page.includes(`lang="${locale}"`));
                        const switchers = [
                            ...page.matchAll(
                                /<details\b[^>]*class="[^"]*\bss-language-switcher\b[^"]*"[^>]*>[\s\S]*?<\/details>/g,
                            ),
                        ];
                        assert.ok(
                            switchers.some(([markup]) =>
                                markup.includes(
                                    `href="${base}${otherRoute}" hreflang="${otherLocale}"`,
                                ),
                            ),
                            `Missing language switch from ${base}${route} to ${base}${otherRoute}`,
                        );
                    }
                    console.log(
                        `PASS bilingual → ${mode} ${base}: home routes and translated language-switch links.`,
                    );
                }
                assert.ok(html.includes(`href="https://example.com${base}"`));
                assert.ok(html.includes('ss-feature'));
                assert.ok(html.includes(`src="${base}branding/logo.svg"`));
                assert.match(html, /ss-brand-logo__name[^>]*>[\s\S]*?Studio:/);
                assert.ok(html.includes('__PACKAGE_NAME__'));
                assert.ok(html.includes(`href="${base}branding/favicon.svg"`));
                assert.ok(html.includes(`href="${base}branding/favicon.ico"`));
                assert.ok(
                    html.includes(
                        `href="${base}branding/apple-touch-icon.png"`,
                    ),
                );
                assert.ok(
                    html.includes(
                        `content="https://example.com${base}branding/sharing-image.png"`,
                    ),
                );
                assert.ok(
                    html.includes(
                        inheritanceCase
                            ? 'Lokale Vorschau'
                            : assetManifest.localizedSharingImageAlt[
                                  language as 'en' | 'de'
                              ],
                    ),
                );
                assert.ok(html.includes('ss-hero--has-background-image'));
                if (inheritanceCase) {
                    const header = html.match(
                        /<header\b[\s\S]*?<\/header>/,
                    )?.[0];
                    assert.ok(header);
                    assert.ok(header.includes('Lokaler Einstieg'));
                    assert.equal(
                        header.includes('Startseite'),
                        false,
                        'Header link list must replace the base list.',
                    );
                    const footer = html.match(
                        /<footer\b[\s\S]*?<\/footer>/,
                    )?.[0];
                    assert.ok(footer);
                    assert.ok(footer.includes('Lokaler Footer'));
                    assert.ok(
                        footer.includes('Startseite'),
                        'Footer links must survive a partial text override.',
                    );
                }
                assert.match(html, /\bss-hero--starter-waves\b/);
                assert.ok(html.includes(`src="${base}images/hero.jpg"`));
                assert.ok(html.includes(`src="${base}images/footer.webp"`));
                assert.equal(
                    existsSync(
                        join(project, 'src/content/pages/_assets/hero.jpg'),
                    ),
                    false,
                );
                for (const asset of assetManifest.files)
                    assert.equal(
                        sha256(readFileSync(join(project, 'dist', asset.path))),
                        asset.sha256,
                        `Built asset changed: ${asset.path}`,
                    );
                const webmanifest = JSON.parse(
                    readFileSync(
                        join(project, 'dist/site.webmanifest'),
                        'utf8',
                    ),
                ) as { icons: { src: string }[] };
                assert.ok(
                    webmanifest.icons.some(
                        (icon) => icon.src === `${base}branding/icon-192.png`,
                    ),
                );
                assert.ok(
                    webmanifest.icons.some(
                        (icon) => icon.src === `${base}branding/icon-512.png`,
                    ),
                );
                assert.ok(
                    html.includes(
                        language === 'de'
                            ? 'Ein Platz für deine Ideen'
                            : 'A place for your ideas',
                    ),
                );
                assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
                assert.equal((html.match(/<main\b/g) ?? []).length, 1);
                for (const asset of html.matchAll(
                    /(?:href|src)="([^"?#]*\/_astro\/[^"?#]+)"/g,
                )) {
                    assert.ok(asset[1]!.startsWith(base));
                    assert.ok(
                        existsSync(
                            join(project, 'dist', asset[1]!.slice(base.length)),
                        ),
                    );
                }
                for (const file of [
                    '404.html',
                    '500.html',
                    'sitemap.xml',
                    'site.webmanifest',
                ])
                    assert.ok(existsSync(join(project, 'dist', file)));
                for (const route of [
                    'blog/index.html',
                    '404.html',
                    '500.html',
                ]) {
                    const routeHtml = readFileSync(
                        join(project, 'dist', route),
                        'utf8',
                    );
                    assert.ok(routeHtml.includes(`lang="${language}"`), route);
                }
                for (const component of ['ss-header', 'ss-footer']) {
                    assert.match(
                        html,
                        new RegExp(`class="[^"]*\\b${component}\\b`),
                    );
                }
                assert.match(
                    readFileSync(join(project, 'dist/sitemap.xml'), 'utf8'),
                    new RegExp(`<loc>https://example.com${base}</loc>`),
                );
                if (variant === 'en-de') {
                    assert.match(
                        readFileSync(
                            join(project, 'src/content/site.yaml'),
                            'utf8',
                        ),
                        /^theme: minimal$/m,
                    );
                    const css = readdirSync(join(project, 'dist/_astro'))
                        .filter((file) => file.endsWith('.css'))
                        .map((file) =>
                            readFileSync(
                                join(project, 'dist/_astro', file),
                                'utf8',
                            ),
                        )
                        .join('');
                    assert.ok(
                        css.includes('#2f6b5a'),
                        'theme: minimal in site.yaml did not select the Minimal theme.',
                    );
                }
                console.log(
                    `PASS packed generator → ${variant} ${mode} → ${base} build, branding, binary hashes, hero, metadata, sitemap and errors.`,
                );
            }
        }
    }
    rmSync(directory, { recursive: true, force: true });
    console.log(
        'Starter checks passed. Temporary files removed. Nothing published.',
    );
} catch (error) {
    console.error(
        `Starter check failed. Inspect temporary files in ${directory}`,
    );
    throw error;
}
