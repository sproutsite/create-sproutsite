import { lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Language = 'en' | 'de';

/** Official Sproutsite themes, selected with `theme` in site.yaml. */
export const themes = [
    'default',
    'minimal',
    'immersive',
    'warm',
    'studio',
    'tech',
] as const;
export type Theme = (typeof themes)[number];

export function isTheme(value: string): value is Theme {
    return (themes as readonly string[]).includes(value);
}

export interface ProjectOptions {
    directory: string;
    name: string;
    language: Language;
    bilingual?: boolean;
    /** Official theme written to site.yaml; defaults to `default`. */
    theme?: Theme;
}

const siteFile = 'src/content/site.yaml';

const templateRoot = fileURLToPath(
    new URL('../templates/starter/', import.meta.url),
);

// Only these internal text templates contain substitution tokens. Everything
// else, including SVGs, notices and binary artwork, is copied byte for byte.
const tokenTemplates = new Set([
    'common/package.json',
    'common/src/pages/[...slug].astro',
    'en/src/content/site.yaml',
    'de/src/content/site.yaml',
    'de-en/project/src/content/site.yaml',
    'en-de/project/src/content/site.yaml',
]);

export function packageName(directory: string): string {
    const name = basename(resolve(directory))
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
    return name && name !== 'node-modules' ? name : 'my-website';
}

export function validateName(name: string): string {
    const trimmed = name.trim();
    if (
        !trimmed ||
        trimmed.length > 120 ||
        /[\u0000-\u001f\u007f]/.test(trimmed)
    ) {
        throw new Error(
            'Website name must contain 1–120 characters without control characters.',
        );
    }
    return trimmed;
}

/** A starter only: refuse links and populated targets, including dotfiles. */
export async function assertEmptyTarget(directory: string): Promise<void> {
    // Reject symlinks in ancestors too: creating link/new-site must never write
    // into the linked directory, even when new-site does not yet exist.
    let ancestor = resolve(directory);
    while (true) {
        try {
            if ((await lstat(ancestor)).isSymbolicLink())
                throw new Error(`Target path contains a symlink: ${ancestor}`);
        } catch (error) {
            if (!(
                error instanceof Error &&
                'code' in error &&
                error.code === 'ENOENT'
            ))
                throw error;
        }
        const parent = dirname(ancestor);
        if (parent === ancestor) break;
        ancestor = parent;
    }
    try {
        const entry = await lstat(directory);
        if (entry.isSymbolicLink() || !entry.isDirectory()) {
            throw new Error(
                `Target must be an empty directory, not a file or symlink: ${directory}`,
            );
        }
        if ((await readdir(directory)).length) {
            throw new Error(
                `Target is not empty; no files were changed: ${directory}`,
            );
        }
    } catch (error) {
        if (!(
            error instanceof Error &&
            'code' in error &&
            error.code === 'ENOENT'
        ))
            throw error;
    }
}

async function templateFiles(
    directory: string,
    prefix = '',
): Promise<string[]> {
    const entries = await readdir(directory, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
        if (entry.isSymbolicLink())
            throw new Error('Template symlinks are not supported.');
        const name = join(prefix, entry.name);
        if (entry.isDirectory())
            files.push(
                ...(await templateFiles(join(directory, entry.name), name)),
            );
        else if (entry.isFile()) files.push(name);
    }
    return files;
}

export async function createProject(options: ProjectOptions): Promise<string> {
    if (options.language !== 'en' && options.language !== 'de')
        throw new Error('Language must be en or de.');
    const theme = options.theme ?? 'default';
    if (!isTheme(theme))
        throw new Error(`Theme must be one of ${themes.join(', ')}.`);
    const name = validateName(options.name);
    const target = resolve(options.directory);
    await assertEmptyTarget(target);

    // Only fixed template tokens are replaced, once. JSON string literals are
    // valid YAML scalars and prevent names from injecting YAML or frontmatter.
    const tokens: Record<string, string> = {
        PACKAGE_NAME: packageName(target),
        SITE_NAME_YAML: JSON.stringify(name),
        LOCALE_JSON: JSON.stringify(options.language),
    };
    const output = new Map<string, Buffer>();
    async function addLayer(
        layer: string,
        replacements: readonly string[] | ((file: string) => boolean) = [],
        selectedDirectory?: string,
        excluded?: (file: string) => boolean,
    ): Promise<void> {
        const directory = join(templateRoot, layer);
        const source = selectedDirectory
            ? join(directory, selectedDirectory)
            : directory;
        for (const entry of await templateFiles(source)) {
            const file = selectedDirectory
                ? join(selectedDirectory, entry)
                : entry;
            const path = file.split('\\').join('/');
            if (excluded?.(path)) continue;
            const destination = file === 'gitignore' ? '.gitignore' : file;
            const replaceable =
                typeof replacements === 'function'
                    ? replacements(path)
                    : replacements.includes(path);
            if (output.has(destination) && !replaceable)
                throw new Error(`Duplicate template file: ${destination}`);
            const content = await readFile(join(directory, file));
            if (!tokenTemplates.has(`${layer}/${file.split('\\').join('/')}`)) {
                output.set(destination, content);
                continue;
            }
            output.set(
                destination,
                Buffer.from(
                    content
                        .toString('utf8')
                        .replace(/__([A-Z_]+)__/g, (_token, key: string) => {
                            const value = tokens[key];
                            if (value === undefined)
                                throw new Error(
                                    `Unknown template token: ${key}`,
                                );
                            return value;
                        }),
                ),
            );
        }
    }
    await addLayer('common');
    await addLayer(options.language);
    if (options.bilingual) {
        const germanFirst = options.language === 'de';
        const secondary = germanFirst ? 'en' : 'de';
        // Every page directory has one unsuffixed page.yaml. The German-only
        // starter's copies repeat its German metadata, so bilingual websites
        // keep the English file: German first replaces them, English first
        // skips them.
        const pageMetadata = (file: string) =>
            file.split('/').at(-1) === 'page.yaml';
        await addLayer(
            secondary,
            germanFirst ? pageMetadata : [],
            'src/content/pages',
            germanFirst ? undefined : pageMetadata,
        );
        if (!germanFirst)
            await addLayer('de-en/project', [], 'src/content/pages/about');
        await addLayer(`${options.language}-${secondary}/project`, [
            'AGENTS.md',
            'README.md',
            'src/content/site.yaml',
            'src/content/site.de.yaml',
            'src/pages/[...slug].astro',
        ]);
    }
    if (theme !== 'default') {
        // The starter's website theme extends siteTheme, so the fixed
        // `theme: default` line in site.yaml selects the official theme.
        const source = output.get(siteFile)?.toString('utf8');
        const selected = source?.replace(
            /^theme: default$/m,
            `theme: ${theme}`,
        );
        if (!source || selected === source)
            throw new Error(`Template ${siteFile} does not select a theme.`);
        output.set(siteFile, Buffer.from(selected!));
    }
    await mkdir(target, { recursive: true });
    await assertEmptyTarget(target);
    for (const [file, content] of output) {
        const path = join(target, file);
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, content, { flag: 'wx' });
    }
    return target;
}
