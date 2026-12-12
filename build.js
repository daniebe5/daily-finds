// Builds the static deals site into ./docs from ./data/products.json
// Usage: node build.js   (run from the site folder)
const fs = require('fs');
const path = require('path');

const BASE = 'https://daniebe5.github.io/daily-finds/';
const ROOT = __dirname;
const OUT = path.join(ROOT, 'docs');
const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'products.json'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const articlesFile = path.join(ROOT, 'data', 'articles.json');
const articles = fs.existsSync(articlesFile) ? JSON.parse(fs.readFileSync(articlesFile, 'utf8')) : [];
const byId = Object.fromEntries(products.map(p => [p.id, p]));
for (const a of articles) for (const id of a.products) {
  if (!byId[id]) throw new Error(`Article "${a.slug}" uses product "${id}" which is missing from products.json – keep it or edit the article.`);
}
const G = {
  en: { guides: 'Buying guides', picks: 'Our picks', howto: 'How to choose', read: 'Read the guide', home: 'All deals', why: 'Why it made the list', method: 'How we pick: products are chosen from AliExpress listings by buyer rating, number of orders and value for money. We have not lab-tested them – always read recent reviews before buying.' },
  he: { guides: 'מדריכי קנייה', picks: 'הבחירות שלנו', howto: 'איך לבחור', read: 'למדריך המלא', home: 'כל הדילים', why: 'למה הוא ברשימה', method: 'איך אנחנו בוחרים: המוצרים נבחרים מתוך אלי אקספרס לפי דירוג קונים, מספר הזמנות ותמורה למחיר. לא בדקנו אותם במעבדה – תמיד כדאי לקרוא ביקורות עדכניות לפני קנייה.' },
  pt: { guides: 'Guias de compra', picks: 'Nossas escolhas', howto: 'Como escolher', read: 'Ler o guia', home: 'Todas as ofertas', why: 'Por que está na lista', method: 'Como escolhemos: os produtos são selecionados no AliExpress pela nota dos compradores, número de pedidos e custo-benefício. Não testamos em laboratório – leia avaliações recentes antes de comprar.' },
  es: { guides: 'Guías de compra', picks: 'Nuestra selección', howto: 'Cómo elegir', read: 'Leer la guía', home: 'Todas las ofertas', why: 'Por qué está en la lista', method: 'Cómo elegimos: los productos se seleccionan en AliExpress por valoración de compradores, número de pedidos y relación calidad-precio. No los hemos probado en laboratorio – lee reseñas recientes antes de comprar.' },
  pl: { guides: 'Poradniki zakupowe', picks: 'Nasz wybór', howto: 'Jak wybrać', read: 'Czytaj poradnik', home: 'Wszystkie okazje', why: 'Dlaczego jest na liście', method: 'Jak wybieramy: produkty wybieramy z AliExpress według ocen kupujących, liczby zamówień i stosunku ceny do jakości. Nie testowaliśmy ich laboratoryjnie – przed zakupem przeczytaj najnowsze opinie.' },
  fr: { guides: "Guides d'achat", picks: 'Notre sélection', howto: 'Comment choisir', read: 'Lire le guide', home: 'Tous les bons plans', why: 'Pourquoi il est dans la liste', method: "Notre méthode : les produits sont choisis sur AliExpress selon la note des acheteurs, le nombre de commandes et le rapport qualité-prix. Nous ne les avons pas testés en labo – lisez les avis récents avant d'acheter." }
};
const guideUrl = (lang, slug) => urlFor(lang) + 'guides/' + slug + '/';

const L = {
  en: { dir: 'ltr', name: 'English', title: 'Daily Finds – the best AliExpress deals today', h1: 'Today\'s best AliExpress finds', sub: 'Hand-picked gadgets, home and car deals with real ratings and working coupon codes. Updated daily.', cta: 'See today\'s price', coupon: 'Coupon', until: 'until', sold: 'sold', disc: 'Disclosure: links on this site are affiliate links. If you buy through them I may earn a small commission at no extra cost to you. Prices and coupons change often – always check the final price on AliExpress.', indep: 'Independent deals site – not operated by or affiliated with AliExpress or Alibaba.', updated: 'Updated', cats: { tech: 'Tech', home: 'Home', car: 'Car', business: 'Small business' } },
  he: { dir: 'rtl', name: 'עברית', title: 'Daily Finds – הדילים הכי שווים מאלי אקספרס היום', h1: 'המציאות הכי שוות מאלי אקספרס היום', sub: 'גאדג\'טים, מוצרים לבית ולרכב שנבחרו ידנית – עם דירוגים אמיתיים וקודי קופון בתוקף. מתעדכן כל יום.', cta: 'למחיר של היום', coupon: 'קופון', until: 'עד', sold: 'נמכרו', disc: 'גילוי נאות: הקישורים באתר הם קישורי שותפים. אם תקנו דרכם ייתכן שאקבל עמלה קטנה, בלי שום עלות נוספת עבורכם. מחירים וקופונים משתנים – תמיד בדקו את המחיר הסופי באלי אקספרס.', indep: 'אתר דילים עצמאי – לא מופעל על ידי אלי אקספרס או עליבאבא ואינו קשור אליהן.', updated: 'עודכן', cats: { tech: 'טכנולוגיה', home: 'בית', car: 'רכב', business: 'לעסקים' } },
  pt: { dir: 'ltr', name: 'Português', title: 'Daily Finds – as melhores promoções do AliExpress hoje', h1: 'Os melhores achados do AliExpress hoje', sub: 'Gadgets, casa e carro escolhidos a dedo, com avaliações reais e cupons válidos. Atualizado todo dia.', cta: 'Ver preço de hoje', coupon: 'Cupom', until: 'até', sold: 'vendidos', disc: 'Aviso: os links deste site são links de afiliado. Se você comprar por eles, posso receber uma pequena comissão sem custo extra para você. Preços e cupons mudam – confira sempre o preço final no AliExpress.', indep: 'Site independente de ofertas – não é operado pelo AliExpress ou Alibaba nem afiliado a eles.', updated: 'Atualizado', cats: { tech: 'Tecnologia', home: 'Casa', car: 'Carro', business: 'Negócios' } },
  es: { dir: 'ltr', name: 'Español', title: 'Daily Finds – las mejores ofertas de AliExpress hoy', h1: 'Los mejores chollos de AliExpress hoy', sub: 'Gadgets, hogar y coche elegidos a mano, con valoraciones reales y cupones válidos. Actualizado a diario.', cta: 'Ver precio de hoy', coupon: 'Cupón', until: 'hasta', sold: 'vendidos', disc: 'Aviso: los enlaces de este sitio son enlaces de afiliado. Si compras a través de ellos puedo recibir una pequeña comisión sin coste extra para ti. Precios y cupones cambian – comprueba siempre el precio final en AliExpress.', indep: 'Sitio de ofertas independiente – no está operado por AliExpress ni Alibaba ni afiliado a ellos.', updated: 'Actualizado', cats: { tech: 'Tecnología', home: 'Hogar', car: 'Coche', business: 'Negocios' } },
  pl: { dir: 'ltr', name: 'Polski', title: 'Daily Finds – najlepsze okazje z AliExpress dziś', h1: 'Najlepsze znaleziska z AliExpress dziś', sub: 'Wybrane gadżety, dom i auto – z prawdziwymi ocenami i działającymi kodami rabatowymi. Aktualizowane codziennie.', cta: 'Sprawdź dzisiejszą cenę', coupon: 'Kod', until: 'do', sold: 'sprzedanych', disc: 'Informacja: linki na tej stronie są linkami afiliacyjnymi. Jeśli kupisz przez nie, mogę otrzymać niewielką prowizję bez dodatkowych kosztów dla Ciebie. Ceny i kody się zmieniają – zawsze sprawdź cenę końcową na AliExpress.', indep: 'Niezależna strona z okazjami – nie jest prowadzona przez AliExpress ani Alibaba i nie jest z nimi powiązana.', updated: 'Aktualizacja', cats: { tech: 'Technologia', home: 'Dom', car: 'Auto', business: 'Biznes' } },
  fr: { dir: 'ltr', name: 'Français', title: 'Daily Finds – les meilleures offres AliExpress du jour', h1: 'Les meilleures trouvailles AliExpress du jour', sub: 'Gadgets, maison et auto sélectionnés à la main, avec de vraies notes et des codes promo valides. Mis à jour chaque jour.', cta: 'Voir le prix du jour', coupon: 'Code', until: 'jusqu\'au', sold: 'vendus', disc: 'Transparence : les liens de ce site sont des liens affiliés. Si vous achetez via ces liens, je peux toucher une petite commission sans surcoût pour vous. Prix et codes changent – vérifiez toujours le prix final sur AliExpress.', indep: 'Site de bons plans indépendant – non exploité par AliExpress ou Alibaba et sans lien avec eux.', updated: 'Mis à jour', cats: { tech: 'Tech', home: 'Maison', car: 'Auto', business: 'Pro' } }
};
const LANGS = Object.keys(L);
const urlFor = lang => BASE + (lang === 'en' ? '' : lang + '/');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function card(p, lang) {
  const t = L[lang];
  const [name, desc] = p.t[lang];
  const meta = [];
  if (p.rating) meta.push(`★ ${p.rating}`);
  if (p.sold) meta.push(`${p.sold} ${t.sold}`);
  if (lang === 'he' && p.price_ils) meta.push(`כ-₪${Math.round(parseFloat(p.price_ils))}`);
  const coupon = p.coupon ? `<p class="coupon">${t.coupon}: <code>${esc(p.coupon)}</code>${p.coupon_until ? ` (${t.until} ${p.coupon_until})` : ''}</p>` : '';
  return `<article class="card" data-cat="${p.cat}">
  <a href="${p.link}" rel="sponsored nofollow noopener" target="_blank"><img src="${p.img}" alt="${esc(name)}" loading="lazy" width="400" height="400"></a>
  <div class="body">
    <span class="tag">${t.cats[p.cat]}</span>
    <h2>${esc(name)}</h2>
    <p>${esc(desc)}</p>
    ${meta.length ? `<p class="meta">${meta.join(' · ')}</p>` : ''}
    ${coupon}
    <a class="btn" href="${p.link}" rel="sponsored nofollow noopener" target="_blank">${t.cta} →</a>
  </div>
</article>`;
}

function page(lang) {
  const t = L[lang];
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${urlFor(l)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${urlFor('en')}">`;
  const nav = LANGS.map(l => l === lang ? `<strong>${L[l].name}</strong>` : `<a href="${urlFor(l)}" hreflang="${l}">${L[l].name}</a>`).join(' · ');
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: t.h1, itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.t[lang][0], url: p.link })) };
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="t-OW8CgjHfRS8SG-3ATqqoZ1t-caA4lsUxHTxWxlEAQ">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.sub)}">
<link rel="canonical" href="${urlFor(lang)}">
${alt}
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.sub)}">
<meta property="og:image" content="${products[0].img}">
<meta property="og:url" content="${urlFor(lang)}">
<link rel="stylesheet" href="${lang === 'en' ? '' : '../'}style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<header>
  <div class="wrap">
    <p class="logo">Daily Finds</p>
    <nav>${nav}</nav>
  </div>
</header>
<main class="wrap">
  <h1>${esc(t.h1)}</h1>
  <p class="sub">${esc(t.sub)}</p>
  <p class="disc">${esc(t.disc)}</p>
${articles.length ? `  <section class="guides">
    <h2>${esc(G[lang].guides)}</h2>
    <ul>
${articles.map(a => `      <li><a href="${guideUrl(lang, a.slug)}">${esc(a.t[lang].title)}</a><span>${esc(a.t[lang].desc)}</span></li>`).join('\n')}
    </ul>
  </section>` : ''}
  <section class="grid">
${products.map(p => card(p, lang)).join('\n')}
  </section>
</main>
<footer class="wrap">
  <p>${esc(t.updated)}: ${today}</p>
  <p>${esc(t.indep)}</p>
</footer>
</body>
</html>
`;
}

function guidePage(a, lang) {
  const t = L[lang], g = G[lang], c = a.t[lang];
  const depth = lang === 'en' ? '../../' : '../../../';
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${guideUrl(l, a.slug)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${guideUrl('en', a.slug)}">`;
  const nav = LANGS.map(l => l === lang ? `<strong>${L[l].name}</strong>` : `<a href="${guideUrl(l, a.slug)}" hreflang="${l}">${L[l].name}</a>`).join(' · ');
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.desc, datePublished: a.date, dateModified: a.updated || a.date, inLanguage: lang, image: byId[a.products[0]].img, mainEntityOfPage: guideUrl(lang, a.slug), author: { '@type': 'Organization', name: 'Daily Finds' } };
  const picks = a.products.map((id, i) => {
    const p = byId[id];
    return `<section class="pick">
  <h3>${i + 1}. ${esc(p.t[lang][0])}</h3>
  <div class="pickrow">
${card(p, lang)}
    <div class="why"><h4>${esc(g.why)}</h4><p>${esc(c.why[id])}</p></div>
  </div>
</section>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="t-OW8CgjHfRS8SG-3ATqqoZ1t-caA4lsUxHTxWxlEAQ">
<title>${esc(c.title)} | Daily Finds</title>
<meta name="description" content="${esc(c.desc)}">
<link rel="canonical" href="${guideUrl(lang, a.slug)}">
${alt}
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:image" content="${byId[a.products[0]].img}">
<meta property="og:url" content="${guideUrl(lang, a.slug)}">
<link rel="stylesheet" href="${depth}style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<header>
  <div class="wrap">
    <a class="logo" href="${urlFor(lang)}">Daily Finds</a>
    <nav>${nav}</nav>
  </div>
</header>
<main class="wrap article">
  <p class="crumb"><a href="${urlFor(lang)}">${esc(g.home)}</a> › ${esc(g.guides)}</p>
  <h1>${esc(c.title)}</h1>
  <p class="sub">${esc(c.intro)}</p>
  <p class="disc">${esc(t.disc)}</p>
  <h2>${esc(g.howto)}</h2>
  <ul class="tips">
${c.tips.map(x => `    <li>${esc(x)}</li>`).join('\n')}
  </ul>
  <h2>${esc(g.picks)}</h2>
${picks}
  <p class="outro">${esc(c.outro)}</p>
  <p class="method">${esc(g.method)}</p>
</main>
<footer class="wrap">
  <p>${esc(t.updated)}: ${a.updated || a.date}</p>
  <p>${esc(t.indep)}</p>
</footer>
</body>
</html>
`;
}

const CSS = `:root{--ink:#1d1d1f;--muted:#5f6368;--line:#e6e6e9;--accent:#e4432d;--bg:#fafafa}
*{box-sizing:border-box}body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);background:var(--bg)}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
header{background:#fff;border-bottom:1px solid var(--line)}header .wrap{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:14px 20px}
.logo{margin:0;font-weight:800;font-size:20px;color:var(--accent)}nav{font-size:14px;color:var(--muted)}nav a{color:var(--muted)}
h1{font-size:clamp(26px,4vw,38px);margin:32px 0 8px;line-height:1.2}.sub{color:var(--muted);margin:0 0 12px;max-width:720px}
.disc{font-size:13px;color:var(--muted);background:#fff;border:1px solid var(--line);border-radius:8px;padding:10px 12px;max-width:820px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px;margin:24px 0 40px}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.card img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;display:block;background:#f1f1f1}
.body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.tag{font-size:12px;font-weight:600;color:var(--accent);text-transform:uppercase;letter-spacing:.04em}
.card h2{font-size:17px;margin:0;line-height:1.3}.card p{margin:0;font-size:14px}.meta{color:var(--muted)}
.coupon code{background:#fff3f0;color:var(--accent);padding:1px 6px;border-radius:4px;font-weight:700}
.btn{margin-top:auto;display:inline-block;text-align:center;background:var(--accent);color:#fff;text-decoration:none;font-weight:700;padding:10px 14px;border-radius:8px}
.btn:hover{filter:brightness(.92)}
footer{color:var(--muted);font-size:13px;padding-bottom:40px}
a.logo{text-decoration:none}
.guides{margin:24px 0 8px}.guides h2{font-size:22px;margin:0 0 10px}.guides ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.guides li{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}
.guides li a{font-weight:700;color:var(--ink)}.guides li span{font-size:14px;color:var(--muted)}
.article{max-width:860px}.article h2{font-size:24px;margin:32px 0 10px}.crumb{font-size:14px;color:var(--muted);margin:20px 0 0}.crumb a{color:var(--muted)}
.tips li{margin:6px 0}.pick h3{font-size:20px;margin:28px 0 10px}
.pickrow{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:20px;align-items:start}
.why h4{margin:0 0 6px;font-size:15px;color:var(--accent)}.why p{margin:0}
.outro{margin-top:28px;font-weight:600}.method{font-size:13px;color:var(--muted);border-top:1px solid var(--line);padding-top:12px;margin-top:24px}
@media(max-width:640px){.pickrow{grid-template-columns:1fr}}
`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'style.css'), CSS);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
for (const lang of LANGS) {
  const dir = lang === 'en' ? OUT : path.join(OUT, lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(lang));
}
const guideUrls = [];
for (const a of articles) for (const lang of LANGS) {
  const dir = path.join(lang === 'en' ? OUT : path.join(OUT, lang), 'guides', a.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), guidePage(a, lang));
  guideUrls.push([guideUrl(lang, a.slug), a.updated || a.date]);
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${LANGS.map(l => `  <url><loc>${urlFor(l)}</loc><lastmod>${today}</lastmod></url>`).concat(guideUrls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`)).join('\n')}\n</urlset>\n`);
console.log(`Built ${LANGS.length} pages, ${products.length} products -> ${OUT}`);
