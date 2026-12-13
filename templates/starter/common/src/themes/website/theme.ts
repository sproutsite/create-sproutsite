import { siteTheme, type SproutsiteTheme } from 'sproutsite/themes';

// siteTheme is the official theme named by `theme` in src/content/site.yaml.
export default {
    name: 'website',
    extends: siteTheme,
    components: {
        Header: new URL('../../components/Header.astro', import.meta.url),
        Footer: new URL('../../components/Footer.astro', import.meta.url),
    },
} satisfies SproutsiteTheme;
