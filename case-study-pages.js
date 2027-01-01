// Build step: writes a real HTML page for every project in projects.json, plus robots.txt and sitemap.xml.
// Google and WhatsApp read these files directly, so each project gets its own title, text and share image.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from './src/config.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Replaces exactly one match, and fails the build if index.html no longer has it. */
function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`case-study-pages: ${pattern} not found in index.html`);
  return html.replace(pattern, () => value);
}

function projectPage(html, p, projects) {
  const url = `${SITE.url}/projects/${p.slug}`;
  const image = `${SITE.url}${p.imageUrl}`;
  const title = `${p.title} | Case study by LenoTech`;
  const meta = (key, value) => [new RegExp(`(<meta (?:name|property)="${key}"\\s+content=)"[^"]*"`), value];

  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  for (const [pattern, value] of [
    meta('description', p.tagline), meta('og:title', title), meta('og:description', p.tagline),
    meta('og:image', image), meta('og:url', url), meta('twitter:title', title), meta('twitter:image', image)
  ]) {
    html = swap(html, pattern, `${html.match(pattern)?.[1]}"${esc(value)}"`);
  }
  html = swap(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`);

  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork', name: p.title, description: p.summary, url, image,
        keywords: p.tech.join(', '), creator: { '@type': 'Organization', name: 'LenoTech', url: `${SITE.url}/` }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'LenoTech', item: `${SITE.url}/` },
          { '@type': 'ListItem', position: 2, name: p.title, item: url }
        ]
      }
    ]
  };
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`);

  // Plain copy for readers without JavaScript. React replaces it as soon as it starts.
  const body = `<main><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p><h2>What was built</h2><ul>${
    p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul><p>${esc(p.tech.join(', '))}</p><nav><a href="/">LenoTech</a> ${
    projects.filter((o) => o.slug !== p.slug).map((o) => `<a href="/projects/${o.slug}">${esc(o.title)}</a>`).join(' ')}</nav></main>`;
  return swap(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
}

export default function caseStudyPages() {
  let outDir = 'dist';
  return {
    name: 'case-study-pages',
    configResolved(config) { outDir = join(config.root, config.build.outDir); },
    transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('__SITE_URL__', SITE.url) },
    closeBundle() {
      const projects = JSON.parse(readFileSync(new URL('./src/data/projects.json', import.meta.url), 'utf8'));
      const home = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const p of projects) {
        const dir = join(outDir, 'projects', p.slug);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'index.html'), projectPage(home, p, projects));
      }
      const urls = [`${SITE.url}/`, ...projects.map((p) => `${SITE.url}/projects/${p.slug}`)];
      writeFileSync(join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
          urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
      writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
    }
  };
}
