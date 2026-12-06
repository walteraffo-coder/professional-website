import { mkdir, writeFile, access } from 'node:fs/promises'
import { PRODUCTS } from '../src/lib/catalogue.js'
import { SITE, PRODUCT_PAGES } from '../src/lib/product-pages.js'

const escape = value => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const json = value => JSON.stringify(value)
  .replace(/</g, '\\u003c')

const urls = [`${SITE}/`]
const slugs = new Set()

for (const page of PRODUCT_PAGES) {
  const product = PRODUCTS.find(p => p.name === page.name)

  if (!product) {
    throw new Error(`Catalogue entry missing: ${page.name}`)
  }

  if (!/^[a-z0-9-]+$/.test(page.slug) ||
      slugs.has(page.slug)) {
    throw new Error(`Invalid or duplicate slug: ${page.slug}`)
  }

  slugs.add(page.slug)

  const url = `${SITE}/products/${page.slug}/`
  const commercialTitles = {
    'miracle-berry': 'Bulk Miracle Berry Supplier in Ghana',
    'thaumatin': 'Thaumatin Arils and Botanical Ingredients',
    'pentadiplandra-brazzeana': 'Pentadiplandra brazzeana Botanical Material',
    'kombo-butter': 'Kombo Butter for Cosmetic Formulation',
    'hibiscus-seed-oil': 'Hibiscus Seed Oil for Ingredient Buyers',
    'bixin': 'Bixin and Annatto Pigment Ingredients',
    'desmodium-adscendens': 'Desmodium adscendens Botanical Material',
    'chrysanthellum-americanum': 'Chrysanthellum americanum Botanical Supply'
  }

  const title = `${commercialTitles[page.slug] || page.name} | Farms & Extracts 46`

  const images = [
    ...(product.photos || []),
    ...(product.sideImages || []),
    ...(product.photo ? [{src: product.photo}] : [])
  ].filter(im => im.src?.startsWith('/images/'))

  const uniqueImages = [
    ...new Map(images.map(im => [im.src, im])).values()
  ]

  for (const im of uniqueImages) {
    await access(`dist${im.src}`)
  }

  const image = uniqueImages[0]
    ? SITE + uniqueImages[0].src
    : SITE + '/og.jpg'

  const oldSlug = product.name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${SITE}/#product-${oldSlug}`,
        name: page.name,
        description: page.description,
        url,
        image: uniqueImages.length
          ? uniqueImages.map(im => SITE + im.src)
          : undefined,
        brand: {
          '@type': 'Brand',
          name: 'Farms & Extracts 46'
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE + '/'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: page.name,
            item: url
          }
        ]
      }
    ]
  }

  const gallery = uniqueImages.map((im, index) =>
    `<img src="${escape(im.src)}"
    alt="${escape(im.alt || im.caption || page.name)}"
    loading="${index === 0 ? 'eager' : 'lazy'}"
    decoding="async">`
  ).join('\n')

  const related = PRODUCT_PAGES
    .filter(p => p.slug !== page.slug)
    .map(p => `<li><a href="/products/${p.slug}/">
      ${escape(p.name)}</a></li>`).join('\n')

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${escape(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(page.description)}">
<meta name="twitter:image" content="${escape(image)}">
<script type="application/ld+json">${json(schema)}</script>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fafaf9;color:#44403c;
font:16px/1.7 system-ui,sans-serif}
header,footer{background:white;padding:20px;
border-bottom:1px solid #e7e5e4}
nav,main,.footer-content{max-width:1060px;margin:auto}
nav{display:flex;flex-wrap:wrap;gap:20px;
align-items:center;justify-content:space-between}
main{padding:36px 22px}
a{color:#166534}
h1,h2{color:#1c1917;line-height:1.2}
h1{font-size:clamp(2rem,5vw,3rem)}
h2{margin-top:36px}
.botanical{font-style:italic;color:#57534e}
.panel{background:white;border:1px solid #e7e5e4;
border-radius:16px;padding:24px;margin:24px 0}
.gallery{display:grid;gap:12px;
grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))}
.gallery img{width:100%;height:220px;
object-fit:cover;border-radius:12px}
.cta{display:inline-block;background:#166534;
color:white;padding:13px 22px;border-radius:9px;
font-weight:600;text-decoration:none}
a:focus-visible{outline:3px solid #166534;
outline-offset:4px}
.skip-link{position:absolute;left:12px;top:-100px;
background:white;color:#166534;padding:12px;z-index:100}
.skip-link:focus{top:12px}
main{overflow-wrap:anywhere}
@media(max-width:480px){
main{padding:24px 16px}
.panel{padding:16px}
}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to content</a>
<header>
<nav>
<a href="/"><strong>Farms &amp; Extracts 46</strong></a>
<a href="/#products">Product catalogue</a>
<a href="/#contact">Contact</a>
</nav>
</header>
<main id="main-content" tabindex="-1">
<p><a href="/">Home</a> /
<a href="/#products">Products</a></p>
<h1>${escape(page.name)}</h1>
<p class="botanical">${escape(page.botanical)}</p>
<p>${escape(page.description)}</p>
${gallery ? `<div class="gallery">${gallery}</div>` : ''}
<section class="panel">
<h2>Commercial sourcing</h2>
<p>${escape(page.details)}</p>
<h2>Quality and analytical requirements</h2>
<p>For bulk sourcing and custom processing projects,
please identify your required material grade,
analytical parameters and supporting documentation.
Testing requirements, supply feasibility and
commercial specifications are agreed individually.</p>

<h2>International supply enquiries</h2>
<p>We welcome enquiries from manufacturers,
ingredient distributors, formulation specialists
and research organizations. Packaging, lead times,
export documentation and delivery arrangements
are subject to destination and order requirements.</p>

<h2>Information for your quotation</h2>
<p>${escape(page.requirements)}</p>
<p>Availability, specifications, documentation
and commercial terms are subject to confirmation.</p>
<p>Please include ${escape(page.name)}
in your enquiry message.</p>
<a class="cta"
href="/?product=${encodeURIComponent(page.slug)}#contact">
Request a quote</a>
<p><a href="/#contact">General enquiries</a></p>
</section>
<section>
<h2>Explore other botanical ingredients</h2>
<ul>${related}</ul>
</section>
</main>
<footer>
<div class="footer-content">
Farms &amp; Extracts 46 · Ghana<br>
<a href="mailto:affo@farmsandextracts.com">
affo@farmsandextracts.com</a>
</div>
</footer>
</body>
</html>`

  const dir = `dist/products/${page.slug}`
  await mkdir(dir, { recursive: true })
  await writeFile(`${dir}/index.html`, html)
  urls.push(url)

  console.log('PRODUCT PAGE:', page.slug)
}

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n') +
  '\n</urlset>\n'

await writeFile('dist/sitemap.xml', sitemap)

console.log('PRODUCT PAGES GENERATED:', slugs.size)
console.log('SITEMAP URL COUNT:', urls.length)
console.log('METADATA AND JSON-LD: GENERATED')
