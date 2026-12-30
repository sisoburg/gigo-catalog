// Runs after `vite build`. Fetches the published pieces from Supabase and writes:
//   dist/piece/<slug>/index.html  — a real HTML page per piece (title, description,
//                                    canonical, Product structured data, readable text)
//   dist/index.html               — home page fallback now lists every piece
//   dist/{shop,shop/<category>,about,custom}/index.html
//   dist/sitemap.xml              — for Google Search Console
// GitHub Pages then serves piece URLs with a 200 status instead of the 404.html
// redirect, so Google can index each piece. The React app still takes over in the
// browser exactly as before. If Supabase can't be reached the build still succeeds,
// with a sitemap of just the home page.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'

const SITE = 'https://gigojewelry.com'
const DIST = 'dist'

function loadEnv() {
  const env = { ...process.env }
  for (const file of ['.env.local', '.env.example']) {
    if (!existsSync(file)) continue
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)
      if (m && !env[m[1]]) env[m[1]] = m[2]
    }
  }
  return env
}

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c')

async function fetchCatalog(url, key) {
  const headers = { apikey: key, Authorization: `Bearer ${key}` }
  const get = async (q) => {
    const res = await fetch(`${url}/rest/v1/${q}`, { headers })
    if (!res.ok) throw new Error(`${q} → HTTP ${res.status}`)
    return res.json()
  }
  const [pieces, media] = await Promise.all([
    get('pieces?select=*&is_draft=eq.false&order=sort_order'),
    get('media?select=*&order=sort_order'),
  ])
  const pub = (path) => (path ? `${url}/storage/v1/object/public/media/${path}` : null)
  return pieces.map((p) => {
    const own = media.filter((m) => m.piece_id === p.id)
    const photos = own.filter((m) => m.kind === 'photo')
    const cover = photos.find((m) => m.is_cover) ?? photos[0]
    return {
      slug: p.slug,
      category: p.category,
      nameEn: clean(p.name_en),
      nameHe: clean(p.name_he),
      materialsEn: p.gold_available === true && !/gold/i.test(p.materials_en) ? clean(p.materials_en).replace(/sterling silver/i, '$& or gold') : clean(p.materials_en),
      materialsHe: p.gold_available === true && !p.materials_he?.includes('זהב') ? clean(p.materials_he).replace(/כסף( 925)?/, '$& או זהב') : clean(p.materials_he),
      descEn: clean(p.description_en),
      descHe: clean(p.description_he),
      price: p.price != null ? Number(p.price) : null,
      updated: (p.updated_at ?? '').slice(0, 10),
      image: pub(cover?.path_large),
      images: photos.map((m) => pub(m.path_large)).filter(Boolean),
      altEn: clean(cover?.alt_en) || clean(p.name_en),
    }
  })
}

function replaceBlock(html, start, end, content) {
  // Content goes after the closing "-->" of the start comment, up to the end comment.
  const a = html.indexOf(start)
  const b = html.indexOf(end)
  if (a === -1 || b === -1) throw new Error(`marker ${start} missing from dist/index.html`)
  const afterStart = html.indexOf('-->', a) + 3
  return html.slice(0, afterStart) + content + html.slice(b)
}

const pieceUrl = (p) => `${SITE}/piece/${encodeURIComponent(p.slug)}/`

function pieceHead(p) {
  const title = `${p.nameEn} · ${p.nameHe} | GIGO Jewelry גיגו תכשיטים`
  const desc =
    [p.descEn || `${p.nameEn} by GIGO — ${p.materialsEn}.`, p.descHe, p.price ? `₪${p.price}` : '']
      .filter(Boolean)
      .join(' ')
      .slice(0, 300)
  const img = p.image ?? `${SITE}/og-image.png`
  return `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <link rel="canonical" href="${pieceUrl(p)}" />
    <meta property="og:title" content="${esc(`${p.nameEn} · ${p.nameHe} — GIGO`)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:type" content="product" />
    <meta property="og:url" content="${pieceUrl(p)}" />
    <meta property="og:image" content="${esc(img)}" />
    <meta property="og:image:alt" content="${esc(p.altEn)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${jsonLd({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${p.nameEn} — ${p.nameHe}`,
      description: p.descEn || p.descHe || `${p.nameEn}, ${p.materialsEn}`,
      image: p.images.length ? p.images : [img],
      material: p.materialsEn,
      url: pieceUrl(p),
      brand: { '@id': `${SITE}/#brand`, '@type': 'Brand', name: 'GIGO Jewelry' },
      ...(p.price
        ? {
            offers: {
              '@type': 'Offer',
              price: p.price,
              priceCurrency: 'ILS',
              availability: 'https://schema.org/InStock',
              url: pieceUrl(p),
              seller: { '@id': `${SITE}/#brand` },
            },
          }
        : {}),
    })}</script>
    <script type="application/ld+json">${jsonLd({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'GIGO Jewelry', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: p.nameEn, item: pieceUrl(p) },
      ],
    })}</script>
    `
}

function pieceBody(p) {
  return `<main class="seo-fallback" style="max-width:40rem;margin:4rem auto;padding:0 1.5rem;font-family:sans-serif">
      <p><a href="/">GIGO Jewelry · גיגו תכשיטים</a></p>
      <h1>${esc(p.nameEn)} · ${esc(p.nameHe)}</h1>
      ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.altEn)}" width="600" style="max-width:100%;height:auto" />` : ''}
      <p>${esc(p.materialsEn)} · ${esc(p.materialsHe)}</p>
      ${p.price ? `<p>₪${p.price}</p>` : ''}
      ${p.descEn ? `<p lang="en">${esc(p.descEn)}</p>` : ''}
      ${p.descHe ? `<p lang="he">${esc(p.descHe)}</p>` : ''}
      <p>Designed and made in Israel by GIGO. <a href="https://www.instagram.com/gigo_jewelry/">@gigo_jewelry</a></p>
    </main>`
}

function homeList(pieces) {
  const items = pieces
    .map((p) => `<li><a href="/piece/${encodeURIComponent(p.slug)}/">${esc(p.nameEn)} · ${esc(p.nameHe)}</a> — ${esc(p.materialsEn)}</li>`)
    .join('\n        ')
  return `
      <h2>The collection · הקולקציה</h2>
      <ul>
        ${items}
      </ul>
    </main>`
}

// Mirrors CATEGORIES in src/lib/categories.ts.
const CATEGORIES = [
  { id: 'rings', en: 'Rings', he: 'טבעות' },
  { id: 'necklaces', en: 'Necklaces & Bracelets', he: 'שרשראות וצמידים' },
  { id: 'earrings', en: 'Earrings', he: 'עגילים' },
  { id: 'fine', en: 'Fine Jewelry', he: 'תכשיטי זהב' },
]

const PAGES = [
  {
    path: 'custom',
    title: 'Custom jewelry · תכשיטים בהתאמה אישית | GIGO',
    desc: 'Your letters, your drawing, your idea: custom jewelry by GIGO. תכשיטים בהתאמה אישית.',
  },
  {
    path: 'about',
    title: 'About · אודות | GIGO Jewelry גיגו תכשיטים',
    desc: 'GIGO is Noam, an architect, and Ayala, a jeweler, making jewelry by hand in Israel. נועם, אדריכל, ואיילה, צורפת.',
  },
  {
    path: 'shop',
    title: 'Shop · תכשיטים | GIGO Jewelry גיגו תכשיטים',
    desc: 'All GIGO jewelry: rings, necklaces, earrings and gold, handmade in Israel. כל התכשיטים של גיגו.',
    list: () => true,
  },
  ...CATEGORIES.map((c) => ({
    path: `shop/${c.id}`,
    title: `${c.en} · ${c.he} | GIGO Jewelry גיגו תכשיטים`,
    desc: `${c.en} by GIGO, handmade in Israel. ${c.he} בעבודת יד מבית גיגו.`,
    list: (p) => (p.category === 'bracelets' ? 'necklaces' : p.category) === c.id,
  })),
]

function writePage(template, { path, title, desc, list }, pieces) {
  const url = `${SITE}/${path}/`
  let html = replaceBlock(template, '<!-- SEO-HEAD-START', '<!-- SEO-HEAD-END -->', `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}/og-image.png" />
    <meta name="twitter:card" content="summary_large_image" />
    `)
  const items = list ? pieces.filter(list) : []
  html = replaceBlock(html, '<!-- SEO-BODY-START -->', '<!-- SEO-BODY-END -->', `<main class="seo-fallback" style="max-width:40rem;margin:4rem auto;padding:0 1.5rem;font-family:sans-serif">
      <p><a href="/">GIGO Jewelry · גיגו תכשיטים</a></p>
      <h1>${esc(title)}</h1>
      <p>${esc(desc)}</p>
      ${items.length ? `<ul>${items.map((p) => `<li><a href="/piece/${encodeURIComponent(p.slug)}/">${esc(p.nameEn)} · ${esc(p.nameHe)}</a></li>`).join('')}</ul>` : ''}
    </main>`)
  mkdirSync(`${DIST}/${path}`, { recursive: true })
  writeFileSync(`${DIST}/${path}/index.html`, html)
}

async function main() {
  const template = readFileSync(`${DIST}/index.html`, 'utf8')
  const env = loadEnv()
  let pieces = []
  try {
    pieces = await fetchCatalog(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  } catch (err) {
    console.warn(`prerender: could not fetch catalog (${err.message}); writing home-only sitemap.`)
  }

  for (const page of PAGES) writePage(template, page, pieces)

  for (const p of pieces) {
    let html = replaceBlock(template, '<!-- SEO-HEAD-START', '<!-- SEO-HEAD-END -->', pieceHead(p))
    html = replaceBlock(html, '<!-- SEO-BODY-START -->', '<!-- SEO-BODY-END -->', pieceBody(p))
    html = html.replace('"og:type" content="website"', '"og:type" content="product"')
    mkdirSync(`${DIST}/piece/${p.slug}`, { recursive: true })
    writeFileSync(`${DIST}/piece/${p.slug}/index.html`, html)
  }

  if (pieces.length) {
    const home = template.replace(/\n\s*<\/main><!-- SEO-BODY-END -->/, `${homeList(pieces)}<!-- SEO-BODY-END -->`)
    writeFileSync(`${DIST}/index.html`, home)
  }

  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    `  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...PAGES.map((p) => `  <url><loc>${SITE}/${p.path}/</loc></url>`),
    ...pieces.map(
      (p) =>
        `  <url><loc>${pieceUrl(p)}</loc>${p.updated ? `<lastmod>${p.updated}</lastmod>` : ''}${
          p.image ? `<image:image><image:loc>${esc(p.image)}</image:loc></image:image>` : ''
        }</url>`,
    ),
  ]
  writeFileSync(
    `${DIST}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
  )
  console.log(`prerender: ${pieces.length} piece pages + sitemap.xml written`)
}

main()
