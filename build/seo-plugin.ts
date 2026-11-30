/**
 * Plugin de SEO do Vite:
 *  - injeta título, descrição, Open Graph, Twitter Card, canonical e JSON-LD (Dentist) no index.html;
 *  - no build, gera um HTML por página (/tratamentos/index.html, /sobre/index.html…) com as tags
 *    certas — assim WhatsApp, Instagram, Facebook e Google leem o título/descrição de cada página
 *    mesmo sem executar JavaScript;
 *  - gera sitemap.xml e robots.txt (bloqueando /admin).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { CLINIC } from '../src/lib/clinic.ts'
import { SEO_KEYWORDS, SEO_ROUTES, SITE_NAME, type SeoEntry } from '../src/seo/routes.ts'

const START = '<!-- seo:start -->'
const END = '<!-- seo:end -->'

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Domínio do site: VITE_SITE_URL, ou o domínio de produção detectado na Vercel/Netlify. */
export function resolveSiteUrl(env: Record<string, string>) {
  const explicit = env.VITE_SITE_URL?.trim()
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const netlify = process.env.URL
  const url = explicit || (vercel ? `https://${vercel}` : '') || netlify || ''
  return url.replace(/\/+$/, '')
}

function jsonLd(siteUrl: string, base: string) {
  const image = siteUrl ? `${siteUrl}/og-image.jpg` : `${base}og-image.jpg`
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: CLINIC.fullName,
    alternateName: CLINIC.name,
    description: SEO_ROUTES['/'].description,
    slogan: CLINIC.slogan,
    image,
    logo: siteUrl ? `${siteUrl}/icon-512.png` : `${base}icon-512.png`,
    ...(siteUrl ? { url: siteUrl, '@id': `${siteUrl}/#clinica` } : {}),
    telephone: '+55-83-99623-7823',
    priceRange: '$$',
    currenciesAccepted: 'BRL',
    paymentAccepted: 'Pix, Dinheiro, Cartão de débito, Cartão de crédito',
    address: {
      '@type': 'PostalAddress',
      ...(CLINIC.address ? { streetAddress: CLINIC.address } : {}),
      addressLocality: CLINIC.city,
      addressRegion: CLINIC.state,
      addressCountry: 'BR',
    },
    areaServed: { '@type': 'City', name: CLINIC.city },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '18:00',
      },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '12:00' },
    ],
    sameAs: [CLINIC.instagramUrl, CLINIC.threadsUrl],
    employee: { '@type': 'Person', name: CLINIC.doctor, jobTitle: CLINIC.doctorTitle },
    availableService: [
      'Lentes de contato dental',
      'Facetas em resina',
      'Restaurações indiretas',
      'Clareamento dental',
      'Ortodontia',
      'Implantes dentários',
      'Limpeza e prevenção',
      'Cirurgia ortognática',
    ].map((name) => ({ '@type': 'MedicalProcedure', name })),
  }
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

function headBlock(path: string, entry: SeoEntry, siteUrl: string, base: string) {
  const url = siteUrl ? `${siteUrl}${path === '/' ? '/' : path}` : ''
  const image = siteUrl ? `${siteUrl}/og-image.jpg` : `${base}og-image.jpg`
  const tags = [
    `<title>${escapeAttr(entry.title)}</title>`,
    `<meta name="description" content="${escapeAttr(entry.description)}" />`,
    `<meta name="keywords" content="${escapeAttr(SEO_KEYWORDS)}" />`,
    `<meta name="robots" content="${entry.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}" />`,
    `<meta name="author" content="${escapeAttr(CLINIC.fullName)}" />`,
    `<meta name="geo.region" content="BR-${CLINIC.state}" />`,
    `<meta name="geo.placename" content="${escapeAttr(CLINIC.city)}" />`,
    siteUrl ? `<meta name="site-url" content="${escapeAttr(siteUrl)}" />` : '',
    url ? `<link rel="canonical" href="${escapeAttr(url)}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeAttr(entry.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(entry.description)}" />`,
    url ? `<meta property="og:url" content="${escapeAttr(url)}" />` : '',
    `<meta property="og:image" content="${escapeAttr(image)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeAttr(`${CLINIC.fullName} — ${CLINIC.cityState}`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(entry.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(entry.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(image)}" />`,
    path === '/' ? jsonLd(siteUrl, base) : '',
  ].filter(Boolean)
  return `${START}\n    ${tags.join('\n    ')}\n    ${END}`
}

export function seoPlugin(siteUrl: string): Plugin {
  let config: ResolvedConfig
  return {
    name: 'dental-clin-seo',
    configResolved(resolved) {
      config = resolved
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace('<!-- seo -->', headBlock('/', SEO_ROUTES['/'], siteUrl, config.base))
      },
    },
    closeBundle() {
      if (config.command !== 'build') return
      const outDir = resolve(config.root, config.build.outDir) // aceita caminho relativo ou absoluto
      const base = readFileSync(join(outDir, 'index.html'), 'utf8')
      const pattern = new RegExp(`${START}[\\s\\S]*?${END}`)

      for (const [path, entry] of Object.entries(SEO_ROUTES) as [string, SeoEntry][]) {
        if (path === '/') continue
        const html = base.replace(pattern, headBlock(path, entry, siteUrl, config.base))
        const dir = join(outDir, path.slice(1))
        mkdirSync(dir, { recursive: true })
        // /tratamentos/index.html e /tratamentos.html: funciona na Vercel, Netlify e hospedagens comuns
        writeFileSync(join(dir, 'index.html'), html)
        writeFileSync(join(outDir, `${path.slice(1)}.html`), html)
      }

      // GitHub Pages não tem "rewrite": o 404.html abre o app e o roteador mostra a página certa
      // (ex.: /admin, /admin/comandas…). Na Vercel/Netlify o fallback é feito pela configuração.
      writeFileSync(join(outDir, '404.html'), base)

      const robots = ['User-agent: *', 'Allow: /', `Disallow: ${config.base}admin`, '']
      if (siteUrl) robots.push(`Sitemap: ${siteUrl}/sitemap.xml`, '')
      writeFileSync(join(outDir, 'robots.txt'), robots.join('\n'))

      if (siteUrl) {
        const today = new Date().toISOString().slice(0, 10)
        const urls = Object.keys(SEO_ROUTES)
          .map(
            (path) =>
              `  <url>\n    <loc>${siteUrl}${path === '/' ? '/' : path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${path === '/' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${path === '/' ? '1.0' : path === '/agendamento' ? '0.9' : '0.8'}</priority>\n  </url>`,
          )
          .join('\n')
        writeFileSync(
          join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        )
      } else {
        config.logger.warn(
          '\n[seo] VITE_SITE_URL não definido: canonical/og:url absolutos e sitemap.xml não foram gerados. Defina o domínio final (veja o README).',
        )
      }
    },
  }
}
