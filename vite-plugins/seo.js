// Build-time SEO plugin.
//
// The portfolio is a client-rendered React SPA, so crawlers that don't run
// JavaScript (Bing/Yandex partial rendering, social unfurlers, AI/LLM bots)
// would otherwise see an empty <div id="root">. This plugin makes the real
// content available in the raw HTML and generates every SEO artifact from the
// same data the UI renders (src/constants):
//
//   - <title>, meta description, canonical, Open Graph, Twitter, verification
//   - JSON-LD @graph: Person, WebSite, ProfilePage, project ItemList, services
//   - a semantic, visually-hidden HTML snapshot inside #root (React replaces it
//     on mount; it is the visible fallback when JS is disabled)
//   - sitemap.xml (with image entries), robots.txt and llms.txt
//
// index.html contains the markers <!--seo:head--> and <!--seo:body-->.

import {
    SITE,
    socials,
    sameAs,
    hero,
    servicesData,
    about,
    experience,
    projects,
    skills,
    education,
    certifications,
} from '../src/constants/index.js';
import { caseStudies } from '../src/constants/caseStudies.js';
import { areas } from '../src/constants/home.js';
import { parts, toPath } from '../src/constants/monogram.js';
import { figures, heroArt, layers } from './caseArt.js';

const abs = (p) => (/^https?:\/\//.test(p) ? p : `${SITE.url}${p.startsWith('/') ? '' : '/'}${p}`);
const esc = (s = '') =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const oneLine = (s = '') => String(s).replace(/\s*\n\s*/g, ' ').trim();
const jsonLd = (obj) =>
    `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const PERSON_ID = `${SITE.url}/#person`;
const WEBSITE_ID = `${SITE.url}/#website`;
const PAGE_ID = `${SITE.url}/#webpage`;

function buildGraph(modified) {
    const portrait = {
        '@type': 'ImageObject',
        '@id': `${SITE.url}/#portrait`,
        url: abs(SITE.portrait),
        contentUrl: abs(SITE.portrait),
        width: 460,
        height: 460,
        caption: about.portraitAlt,
    };
    const ogImage = {
        '@type': 'ImageObject',
        '@id': `${SITE.url}/#primaryimage`,
        url: abs(SITE.ogImage),
        contentUrl: abs(SITE.ogImage),
        width: 1200,
        height: 630,
        caption: SITE.ogImageAlt,
    };

    const person = {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: SITE.name,
        givenName: 'Muhammad Junaid',
        familyName: 'Afzal',
        alternateName: SITE.alternateNames,
        url: `${SITE.url}/`,
        mainEntityOfPage: { '@id': PAGE_ID },
        image: { '@id': `${SITE.url}/#portrait` },
        jobTitle: SITE.jobTitle,
        description: oneLine(about.paragraphs[0]),
        email: `mailto:${SITE.email}`,
        telephone: SITE.phoneE164,
        address: {
            '@type': 'PostalAddress',
            addressLocality: SITE.location.city,
            addressRegion: SITE.location.region,
            addressCountry: SITE.location.countryCode,
        },
        nationality: { '@type': 'Country', name: SITE.location.country },
        worksFor: [
            { '@type': 'Organization', name: 'Astute Technologies (Pvt.) Ltd.' },
            { '@type': 'CollegeOrUniversity', name: education.school, url: 'https://ucp.edu.pk/' },
        ],
        alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: education.school,
            url: 'https://ucp.edu.pk/',
            address: { '@type': 'PostalAddress', addressLocality: education.city, addressCountry: 'PK' },
        },
        hasOccupation: {
            '@type': 'Occupation',
            name: 'Software Engineer',
            occupationLocation: { '@type': 'Country', name: SITE.location.country },
            skills: 'Flutter, React Native, NestJS, Node.js, TypeScript, Firebase, MongoDB, Redis, Solana, LiveKit',
        },
        knowsAbout: [...new Set(skills.flatMap((g) => g.items))].concat([
            'Mobile app development',
            'Backend architecture',
            'Microservices',
            'Real-time systems',
            'Retrieval-augmented generation',
        ]),
        knowsLanguage: ['en', 'ur'],
        sameAs,
        hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Software engineering services',
            itemListElement: servicesData.map((s) => ({
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: s.title, description: s.description },
            })),
        },
    };

    const website = {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE.url}/`,
        name: `${SITE.name} — Portfolio`,
        alternateName: `${SITE.fullName} Portfolio`,
        description: SITE.description,
        inLanguage: SITE.language,
        publisher: { '@id': PERSON_ID },
        copyrightHolder: { '@id': PERSON_ID },
    };

    const page = {
        '@type': ['ProfilePage', 'WebPage'],
        '@id': PAGE_ID,
        url: `${SITE.url}/`,
        name: SITE.title,
        description: SITE.description,
        inLanguage: SITE.language,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        mainEntity: { '@id': PERSON_ID },
        primaryImageOfPage: { '@id': `${SITE.url}/#primaryimage` },
        image: { '@id': `${SITE.url}/#primaryimage` },
        dateModified: modified,
        breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` }],
        },
    };

    const works = {
        '@type': 'ItemList',
        '@id': `${SITE.url}/#projects`,
        name: `Projects by ${SITE.name}`,
        itemListElement: projects.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'CreativeWork',
                name: p.name,
                description: p.description,
                creator: { '@id': PERSON_ID },
                keywords: p.frameworks.join(', '),
                ...(p.caseStudy
                    ? { '@id': `${caseUrl(p.caseStudy)}#project`, url: caseUrl(p.caseStudy), image: abs(caseImage(p.caseStudy)), ...(p.href ? { sameAs: p.href } : {}) }
                    : p.href ? { url: p.href } : {}),
            },
        })),
    };

    return { '@context': 'https://schema.org', '@graph': [person, portrait, ogImage, website, page, works] };
}

function buildHead({ title, description, path = '/', graph, ogType = 'profile', keywords = SITE.keywords, image = SITE.ogImage, imageAlt = SITE.ogImageAlt }) {
    const url = `${SITE.url}${path}`;
    const home = path === '/';
    const metas = [
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        `<meta name="keywords" content="${esc(keywords.join(', '))}" />`,
        `<meta name="author" content="${esc(SITE.fullName)}" />`,
        `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
        `<meta name="theme-color" content="${SITE.themeColor}" media="(prefers-color-scheme: light)" />`,
        `<meta name="theme-color" content="${SITE.themeColorDark}" media="(prefers-color-scheme: dark)" />`,
        ...SITE.verification.google.map((t) => `<meta name="google-site-verification" content="${esc(t)}" />`),
        ...SITE.verification.bing.map((t) => `<meta name="msvalidate.01" content="${esc(t)}" />`),
        `<meta name="geo.region" content="PK-PB" />`,
        `<meta name="geo.placename" content="${esc(SITE.location.city)}" />`,
        `<link rel="canonical" href="${url}" />`,
        `<link rel="alternate" hreflang="${SITE.language}" href="${url}" />`,
        `<link rel="alternate" hreflang="x-default" href="${url}" />`,
        `<link rel="sitemap" type="application/xml" href="/sitemap.xml" />`,
        `<link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-readable summary" />`,
        ...(home ? sameAs.map((h) => `<link rel="me" href="${esc(h)}" />`) : []),
        // Open Graph
        `<meta property="og:type" content="${ogType}" />`,
        `<meta property="og:site_name" content="${esc(SITE.name)} — Portfolio" />`,
        `<meta property="og:title" content="${esc(title)}" />`,
        `<meta property="og:description" content="${esc(description)}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:locale" content="${SITE.locale}" />`,
        `<meta property="og:image" content="${abs(image)}" />`,
        `<meta property="og:image:secure_url" content="${abs(image)}" />`,
        `<meta property="og:image:type" content="image/jpeg" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
        ...(ogType === 'profile'
            ? [
                `<meta property="profile:first_name" content="Muhammad Junaid" />`,
                `<meta property="profile:last_name" content="Afzal" />`,
                `<meta property="profile:username" content="junii03" />`,
            ]
            : []),
        // Twitter / X
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(title)}" />`,
        `<meta name="twitter:description" content="${esc(description)}" />`,
        `<meta name="twitter:image" content="${abs(image)}" />`,
        `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
        jsonLd(graph),
    ];
    return metas.map((m) => `    ${m}`).join('\n');
}

// First paint: the real nav and hero as HTML, so nothing waits for JavaScript. Same markup and
// classes as Nav and the hero in src/App.jsx, which replaces it on mount without a visible change.
function buildShell() {
    const mark = (cls = '') =>
        `<svg${cls} viewBox="-3 -2.05 6.45 4.1" aria-hidden="true">${parts
            .map((p) => `<path d="${toPath(p.outline)}" pathLength="1"${p.gold ? ' class="gold"' : ''}></path>`)
            .join('')}</svg>`;
    return `<div class="shell">
<header class="nav"><a href="#top" aria-label="Junaid Afzal, back to top">${mark()}</a>
<nav aria-label="Primary"><a href="#work">Work</a><a href="#skills">Skills</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header>
<div class="hero"><div class="hero-first wrap">${mark(' class="hero-flat"')}
<h1>${esc(hero.title)}</h1>
<div class="hero-row"><p>${esc(hero.text)}</p>
<div class="actions"><a href="#work" class="btn">See the work</a><a href="#contact" class="more">Get in touch</a></div></div>
</div></div>
</div>
`;
}

// Mirrors the sections, order and ids of src/App.jsx.
function buildSnapshot() {
    const li = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `${buildShell()}<div class="seo-snapshot">
<main>
<section id="work"><h2>Work</h2>
${projects
    .map(
        (p) =>
            `<article><h3>${p.caseStudy ? `<a href="/projects/${p.caseStudy}/">${esc(p.name)}</a>` : p.href ? `<a href="${esc(p.href)}" rel="noopener noreferrer">${esc(p.name)}</a>` : esc(p.name)}</h3><p>${esc(p.kind)}</p><p>${esc(p.description)}</p><p>${esc(p.frameworks.join(', '))}</p></article>`,
    )
    .join('\n')}
</section>
<section id="skills"><h2>What I work with</h2>
${areas.map((a) => `<h3>${esc(a.name)}</h3><p>${esc(a.tools.join(', '))}</p><p>Used in ${esc(a.used.map((u) => u.name).join(', '))}</p>`).join('\n')}
</section>
<section id="about"><h2>${esc(about.headline)}</h2>
<img src="${SITE.portrait}" alt="${esc(about.portraitAlt)}" width="460" height="460" loading="lazy" decoding="async" />
${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${experience
    .map((e) => `<article><h3>${esc(e.role)}, ${esc(e.company)}</h3><p>${esc(e.period)}</p>${li(e.points)}</article>`)
    .join('\n')}
<article><h3>${esc(education.degree)}, ${esc(education.school)}</h3><p>${esc(education.period)}</p>${li([
        `CGPA ${education.cgpa}`,
        ...education.highlights,
        `${education.earlier.degree}, ${education.earlier.school}, ${education.earlier.city} (${education.earlier.period}): ${education.earlier.result}`,
        ...certifications,
    ])}</article>
</section>
<section id="contact"><h2>Let’s build something.</h2>
<p><a href="mailto:${SITE.email}">${SITE.email}</a></p>
${SITE.resume ? `<p><a href="${SITE.resume}">Résumé</a></p>` : ''}
<p>${socials.map((s) => `<a href="${esc(s.href)}" rel="me noopener noreferrer">${esc(s.name)}</a>`).join(' ')}</p>
</section>
</main>
</div>`;
}

const caseUrl = (slug) => `${SITE.url}/projects/${slug}/`;
const caseImage = (slug) => `/share/${slug}.jpg`;

function buildCaseStudyGraph(cs, modified) {
    const url = caseUrl(cs.slug);
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebPage',
                '@id': `${url}#webpage`,
                url,
                name: cs.title,
                description: cs.description,
                inLanguage: SITE.language,
                isPartOf: { '@id': WEBSITE_ID },
                primaryImageOfPage: { '@type': 'ImageObject', url: abs(caseImage(cs.slug)), width: 1200, height: 630 },
                dateModified: modified,
                mainEntity: { '@id': `${url}#project` },
                breadcrumb: { '@id': `${url}#breadcrumb` },
            },
            {
                '@type': 'CreativeWork',
                '@id': `${url}#project`,
                name: cs.name,
                headline: cs.headline,
                description: cs.description,
                image: abs(caseImage(cs.slug)),
                keywords: [...cs.stack, ...cs.keywords].join(', '),
                creator: { '@id': PERSON_ID },
                author: { '@id': PERSON_ID },
                inLanguage: SITE.language,
                mainEntityOfPage: { '@id': `${url}#webpage` },
                ...(cs.links[0] ? { sameAs: cs.links.map((l) => l.href) } : {}),
            },
            {
                '@type': 'Person',
                '@id': PERSON_ID,
                name: SITE.name,
                url: `${SITE.url}/`,
            },
            {
                '@type': 'BreadcrumbList',
                '@id': `${url}#breadcrumb`,
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
                    { '@type': 'ListItem', position: 2, name: 'Works', item: `${SITE.url}/#work` },
                    { '@type': 'ListItem', position: 3, name: cs.name, item: url },
                ],
            },
        ],
    };
}

const markSvg = `<svg viewBox="-3 -2.05 6.45 4.1" aria-hidden="true">${parts.map((p) => `<path d="${toPath(p.outline)}" />`).join('')}</svg>`;
const arrowSvg =
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>';

// Static case-study page: no JavaScript, same compiled CSS as the homepage. The project's
// colours come from [data-project] in src/index.css, shared with its homepage section.
function buildCaseStudyPage(cs, { cssTags, modified }) {
    const idx = caseStudies.findIndex((c) => c.slug === cs.slug);
    const prev = caseStudies[(idx - 1 + caseStudies.length) % caseStudies.length];
    const next = caseStudies[(idx + 1) % caseStudies.length];
    const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const head = buildHead({
        title: cs.title,
        description: cs.description,
        path: `/projects/${cs.slug}/`,
        graph: buildCaseStudyGraph(cs, modified),
        ogType: 'article',
        keywords: [cs.name, ...cs.keywords, SITE.name],
        image: caseImage(cs.slug),
        imageAlt: `${cs.name}, a project by ${SITE.name}`,
    });
    const facts = [
        ['Role', cs.role],
        ['Where', cs.company],
        ['When', cs.period],
        ['Status', cs.status],
        ['Built with', cs.stack.join(', ')],
    ].filter(([, value]) => value);

    const sectionHtml = (sec) => `        <section id="${slugify(sec.heading)}" class="cs-section wrap"${sec.bullets ? ' data-wide' : ''}>
            <h2>${esc(sec.heading)}</h2>
${
    sec.bullets
        ? `            <dl class="cs-points">${sec.bullets
              .map((b) => `<div><dt>${esc(b.title)}</dt><dd>${esc(b.text)}</dd></div>`)
              .join('')}</dl>`
        : `            <div>${sec.paragraphs.map((t) => `<p class="cs-lead">${esc(t)}</p>`).join('')}</div>`
}
        </section>`;
    const band = (html) => `        <section class="cs-band" data-project="${cs.slug}"><div class="wrap">${html}</div></section>`;
    const plain = (html) => `        <section class="cs-plain"><div class="wrap">${html}</div></section>`;

    // Main figure first, then the text with the remaining figures placed between its sections.
    const [main, ...more] = cs.figures.map((name) => figures[name]());
    const extra = [...more, ...(cs.layers ? [layers(cs.layers)] : [])];
    const [first, ...rest] = cs.sections;

    return `<!doctype html>
<html lang="${SITE.language}">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
${head}
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="preload" href="/fonts/amiamie/woff2/Amiamie-Black.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/amiamie/woff2/Amiamie-Regular.woff2" as="font" type="font/woff2" crossorigin />
${cssTags}
</head>
<body class="cs">
<a href="#main" class="skip">Skip to content</a>
<header class="nav" data-solid="true">
    <a href="/" aria-label="${esc(SITE.name)}, home">${markSvg}</a>
    <nav aria-label="Primary">
        <a href="/#work">Work</a>
        <a href="/#skills">Skills</a>
        <a href="/#about">About</a>
        <a href="/#contact">Contact</a>
    </nav>
</header>
<main id="main">
    <section class="cs-hero" data-project="${cs.slug}">
        <div class="wrap">
            <h1>${esc(cs.name)}</h1>
            <div class="cs-intro">
                <p>${esc(cs.headline)}</p>
${
    cs.links.length
        ? `                <p class="links">${cs.links
              .map((l) => `<a class="more" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}${arrowSvg}</a>`)
              .join('')}</p>`
        : ''
}
            </div>
        </div>
        ${heroArt(cs.slug)}
    </section>
    <article>
        <section id="overview" class="cs-open wrap">
            <div>
                <h2 class="sr">${esc(first.heading)}</h2>
${first.paragraphs.map((t) => `                <p>${esc(t)}</p>`).join('\n')}
                <dl class="cs-numbers">
${cs.highlights.map((h) => `                    <div><dt>${esc(h.label)}</dt><dd>${esc(h.value)}</dd></div>`).join('\n')}
                </dl>
            </div>
            <dl class="cs-facts">
${facts.map(([k, v]) => `                <div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
            </dl>
        </section>
${band(main)}
${rest.map((sec, i) => sectionHtml(sec) + (extra[i] ? `\n${plain(extra[i])}` : '')).join('\n')}
${
    cs.image
        ? `        <figure class="cs-figure wrap"><img src="${cs.image}" alt="${esc(cs.name)} web app screenshot" width="${cs.imageSize[0]}" height="${cs.imageSize[1]}" loading="lazy" decoding="async" /></figure>`
        : ''
}
    </article>
    <nav aria-label="More case studies" class="cs-next" data-project="${next.slug}">
        <div class="wrap">
            <a href="/projects/${next.slug}/" rel="next"><span>Next project</span><strong>${esc(next.name)}</strong></a>
            <a class="more" href="/projects/${prev.slug}/" rel="prev">Or go back to ${esc(prev.name)}</a>
        </div>
        ${heroArt(next.slug)}
    </nav>
</main>
<footer class="cs-foot">
    <div class="wrap contact-row">
        <a class="mail" href="mailto:${SITE.email}">${SITE.email}</a>
        <p class="links">${socials.map((s) => `<a class="more" href="${esc(s.href)}" target="_blank" rel="me noopener noreferrer">${esc(s.name)}${arrowSvg}</a>`).join('')}</p>
    </div>
</footer>
</body>
</html>
`;
}

function buildSitemap(modified) {
    const images = [SITE.ogImage, SITE.portrait];
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE.url}/</loc>
    <lastmod>${modified}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
${images.map((i) => `    <image:image><image:loc>${abs(i)}</image:loc></image:image>`).join('\n')}
  </url>
${caseStudies
    .map(
        (c) => `  <url>
    <loc>${caseUrl(c.slug)}</loc>
    <lastmod>${modified}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <image:image><image:loc>${abs(caseImage(c.slug))}</image:loc></image:image>
  </url>`,
    )
    .join('\n')}
</urlset>
`;
}

const buildRobots = () => `User-agent: *
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`;

function buildLlms() {
    return `# ${SITE.name} (${SITE.fullName})

> ${SITE.name} is a ${SITE.location.city}, ${SITE.location.country}-based software engineer building cross-platform mobile apps (Flutter, React Native) and scalable backends (NestJS microservices), with experience in AI integrations (GPT-4o, Whisper, RAG), real-time systems (LiveKit, WebSockets) and Solana dApps.

## Summary
${about.paragraphs.map((p) => p).join('\n\n')}

## Current roles
${experience
    .filter((e) => e.current)
    .map((e) => `- ${e.role}, ${e.company} (${e.period})`)
    .join('\n')}

## Selected projects
${projects.map((p) => `- ${p.name}: ${p.description}${p.href ? ` (${p.href})` : ''}`).join('\n')}

## Case studies
${caseStudies.map((c) => `- [${c.name}](${caseUrl(c.slug)}): ${c.description}`).join('\n')}

## Skills
${skills.map((g) => `- ${g.group}: ${g.items.join(', ')}`).join('\n')}

## Education
- ${education.degree}, ${education.school} (${education.period}), CGPA ${education.cgpa}

## Links
- [Portfolio](${SITE.url}/)
${SITE.resume ? `- [Résumé (PDF)](${abs(SITE.resume)})\n` : ''}${socials.map((s) => `- [${s.name}](${s.href})`).join('\n')}
- Email: ${SITE.email}
`;
}

export default function seoPlugin() {
    const modified = new Date().toISOString();
    const homeHead = () =>
        buildHead({ title: SITE.title, description: SITE.description, path: '/', graph: buildGraph(modified) });
    return {
        name: 'portfolio-seo',
        transformIndexHtml: {
            order: 'pre',
            handler(html) {
                return html.replace('<!--seo:head-->', homeHead()).replace('<!--seo:body-->', buildSnapshot());
            },
        },
        // Dev server: serve the case-study pages so links work locally too.
        configureServer(server) {
            server.middlewares.use(async (req, res, next) => {
                const m = req.url?.split('?')[0].match(/^\/projects\/([\w-]+)\/?$/);
                const cs = m && caseStudies.find((c) => c.slug === m[1]);
                if (!cs) return next();
                const html = buildCaseStudyPage(cs, {
                    cssTags: '    <link rel="stylesheet" href="/src/index.css" />',
                    modified,
                });
                res.setHeader('Content-Type', 'text/html');
                res.end(await server.transformIndexHtml(req.url, html));
            });
        },
        generateBundle(_, bundle) {
            const entry = Object.values(bundle).find((c) => c.type === 'chunk' && c.isEntry);
            const css = [...(entry?.viteMetadata?.importedCss ?? [])];
            const cssTags = css.map((f) => `    <link rel="stylesheet" href="/${f}" />`).join('\n');
            for (const cs of caseStudies) {
                this.emitFile({
                    type: 'asset',
                    fileName: `projects/${cs.slug}/index.html`,
                    source: buildCaseStudyPage(cs, { cssTags, modified }),
                });
            }
            this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(modified) });
            this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots() });
            this.emitFile({ type: 'asset', fileName: 'llms.txt', source: buildLlms() });
        },
    };
}
