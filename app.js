(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

let lang = store.get('sada_lang', 'en');
let cart = store.get('sada_cart', []).filter(l => PRODUCTS.some(p => p.id === l.id));
const shop = { cat: 'all', sort: 'feat' };
const pdp = { id: null, size: null, qty: 1 };
let firstRoute = true;

/* ---------- helpers ---------- */
const t = k => I18N[lang][k] ?? I18N.en[k] ?? k;
const byId = id => PRODUCTS.find(p => p.id === id);
const nf = () => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US');
const num = n => nf().format(n);
const money = n => lang === 'ar' ? `${num(n)} ج.م` : `${num(n)} EGP`;
const sizeLabel = s => s === 'OS' ? t('one_size') : s;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id, cls = '') => `<svg class="ic ic-${id} ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const wordmark = (cls = '') => `<span class="wm ${cls}" aria-label="SADA"><i>S</i><i>A</i><i>D</i><i>A</i></span>`;
const wa = (text = '') => `https://wa.me/${CONFIG.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const subtotal = () => cart.reduce((a, l) => a + byId(l.id).price * l.qty, 0);
const count = () => cart.reduce((a, l) => a + l.qty, 0);
const saveCart = () => store.set('sada_cart', cart);

const FALLBACK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#fff"/><g transform="translate(70 120) scale(1.6)" fill="none" stroke="#dba7b2" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 17c1-6 7-7 10-2 3-5 9-4 10 2l-3 18H43z"/><path d="M43 35C34 50 23 68 17 87q8 6 16 2 8 6 17 1 9 5 17-1 8 4 16-2C77 68 66 50 57 35"/><path d="M47 37c-5 18-11 35-14 52m17-53v54m3-53c5 18 11 35 14 52"/></g></svg>');
window.imgFail = img => { img.onerror = null; img.src = FALLBACK; };
const pic = (p, cls = '', lazy = true) => `<img class="${cls}" src="${p.img}" alt="${esc(p.name[lang])}" ${lazy ? 'loading="lazy"' : ''} decoding="async" onerror="imgFail(this)">`;

const MARBLE = `<svg class="marble" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
<filter id="mv1" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.0016 0.0042" numOctaves="5" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 0.56  0 0 0 0 0.47  0 0 0 0 0.47  -6 0 0 0 1.0"/></filter>
<filter id="mv2" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.003 0.0075" numOctaves="4" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0.76  0 0 0 0 0.58  0 0 0 0 0.36  -10 0 0 0 1.0"/></filter>
<radialGradient id="mg" cx="70%" cy="45%" r="70%"><stop offset="0" stop-color="#fffaf9"/><stop offset="1" stop-color="#f1e8e5"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#mg)"/>
<g transform="translate(800 450) rotate(-24) scale(1.6) translate(-800 -450)"><rect width="1600" height="900" filter="url(#mv1)" opacity=".85"/><rect width="1600" height="900" filter="url(#mv2)" opacity=".9"/></g></svg>`;
let ringN = 0;
const ring = (cls = '', dressId = 'lilac-tulle-gown') => {
  const id = 'rp' + (++ringN);
  return `<div class="ring-wrap ${cls}" aria-hidden="true"><svg class="ring" viewBox="0 0 200 200"><defs><path id="${id}" d="M100 100m-80 0a80 80 0 1 1 160 0a80 80 0 1 1-160 0"/></defs><text><textPath href="#${id}" textLength="498">SADA · FAISAL · CAIRO · DRESSES · KAFTANS · </textPath></text></svg><span class="ring-dress">${pic(byId(dressId))}</span></div>`;
};

/* ---------- chrome: announce, header, menu, footer ---------- */
function renderChrome() {
  const html = document.documentElement;
  html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const ann = t('announce').map(x => `<span>${x}<i class="sep"></i></span>`).join('');
  $('#announce').innerHTML = ann + ann;

  const links = [['#/shop', t('nav_shop')], ['#/shop/jalabiya', t('cat_jalabiya')], ['#/shop/kaftan', t('cat_kaftan')], ['#/shop/evening', t('cat_evening')], ['#/showroom', t('nav_showroom')]];
  $('#header').innerHTML = `
    <div class="hd-left">
      <button class="icon-btn menu-btn" data-menu aria-label="${t('menu')}">${icon('menu')}${icon('close')}</button>
      <nav class="hd-nav">${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
    </div>
    <a class="logo" href="#/" aria-label="SADA"><svg class="logo-dress" aria-hidden="true"><use href="#i-dress"/></svg>${wordmark()}</a>
    <div class="hd-right">
      <button class="lang-btn" data-lang>${t('lang_switch')}</button>
      <button class="bag-btn" data-open-cart aria-label="${t('bag')}">${icon('bag')}<span class="bag-count"></span></button>
    </div>`;

  $('#mnav').innerHTML = `${links.map(([h, l], i) => `<a class="big" href="${h}" style="--d:${i}">${l}</a>`).join('')}
    <div class="mnav-foot"><a href="${wa()}" target="_blank" rel="noopener">${icon('wa')} WhatsApp</a><a href="${CONFIG.instagram}" target="_blank" rel="noopener">${icon('ig')} Instagram</a></div>`;

  $('#footer').innerHTML = `
    <div class="ft-grid">
      <div class="ft-brand"><a class="logo" href="#/"><svg class="logo-dress" aria-hidden="true"><use href="#i-dress"/></svg>${wordmark()}</a><p>${t('foot_tag')}</p></div>
      <div><h4>${t('foot_visit')}</h4><p>${t('show_addr')}</p><p>${t('hours_1')} · ${t('hours_1b')}<br>${t('hours_2')} · ${t('hours_2b')}</p><a href="${CONFIG.map}" target="_blank" rel="noopener" class="ul">${t('directions')}</a></div>
      <div><h4>${t('foot_contact')}</h4><a href="${wa()}" target="_blank" rel="noopener">WhatsApp</a><a href="tel:${CONFIG.phoneEG.replace(/\s/g, '')}">${t('egypt')} · <span dir="ltr">${CONFIG.phoneEG}</span></a><a href="tel:${CONFIG.phoneSD.replace(/\s/g, '')}">${t('sudan')} · <span dir="ltr">${CONFIG.phoneSD}</span></a></div>
      <div><h4>${t('foot_shop')}</h4><a href="#/shop">${t('nav_shop')}</a>${CATS.map(c => `<a href="#/shop/${c}">${t('cat_' + c)}</a>`).join('')}</div>
    </div>
    <div class="ft-bottom"><span>© ${new Date().getFullYear()} SADA. ${t('rights')}</span><a href="${CONFIG.instagram}" target="_blank" rel="noopener">${icon('ig')} @sada_fustan</a></div>
    <div class="ft-giant" aria-hidden="true">${wordmark('xl')}</div>`;
  observe($('#footer'));
}

/* ---------- product card ---------- */
const card = (p, i = 0) => `
  <article class="card" data-reveal style="--d:${i % 4}">
    <div class="card-frame">
      ${p.tag ? `<span class="badge">${t('tag_' + p.tag)}</span>` : ''}
      <a class="card-media" href="#/product/${p.id}" aria-label="${esc(p.name[lang])}">${pic(p)}</a>
      <div class="quick"><small>${t('quick_add')}</small>${p.sizes.map(s => `<button data-add="${p.id}" data-size="${s}">${sizeLabel(s)}</button>`).join('')}</div>
    </div>
    <div class="card-info"><a href="#/product/${p.id}"><h3>${p.name[lang]}</h3></a><span>${money(p.price)}</span></div>
    <p class="card-cat">${t('cat_' + p.cat)}</p>
  </article>`;

const secHead = (n, eyebrow, title, link) => `
  <div class="sec-head" data-reveal>
    <div><p class="eyebrow"><span class="num">${n}</span>${eyebrow}</p><h2>${title}</h2></div>
    ${link ? `<a class="link" href="${link}">${t('view_all')}</a>` : ''}
  </div>`;

/* ---------- pages ---------- */
function renderHome() {
  const feat = byId('ruby-jalabiya');
  const catImg = { jalabiya: 'raspberry-dress', toob: 'lemon-lace-toob', kaftan: 'pistachio-kaftan', evening: 'cocoa-sequin-gown' };
  const bandDress = ['lilac-tulle-gown', 'ruby-jalabiya', 'pistachio-kaftan', 'champagne-wrap', 'raspberry-dress'];
  const words = [...CATS.map(c => t('cat_' + c)), 'Soirée'].map((w, i) => `<span>${w}<img class="band-dress" src="assets/img/${bandDress[i]}.webp" alt="" loading="lazy" onerror="imgFail(this)"></span>`).join('');
  const hf = byId('lilac-tulle-gown');
  const loved = ['blush-puff-gown','lilac-tulle-gown', 'raspberry-dress', 'champagne-wrap'].map(byId);
  return `
  <section class="hero">
    <div class="hero-copy">
      <p class="eyebrow rv"><span class="num">—</span>${t('hero_eyebrow')}</p>
      <h1 class="hero-title"><span class="ln"><span>${t('hero_l1')}</span></span><span class="ln"><span>${t('hero_l2')} <em>${t('hero_em')}</em></span></span></h1>
      <p class="hero-sub rv">${t('hero_sub')}</p>
      <div class="hero-ctas rv"><a class="btn" href="#/shop"><span>${t('hero_cta')}</span>${icon('arrow')}</a><a class="link" href="#/showroom">${t('hero_cta2')}</a></div>
      <ul class="hero-stats rv">
        <li><b>152K</b><span>${t('stat_1')}</span></li>
        <li><b>${lang === 'ar' ? '٧/٧' : '7/7'}</b><span>${t('stat_2')}</span></li>
        <li><b>S–XXL</b><span>${t('stat_3')}</span></li>
      </ul>
    </div>
    <div class="hero-art">
      <span class="arch-line" aria-hidden="true"></span>
      <div class="arch" aria-hidden="true">${MARBLE}<img class="arch-dress" src="${hf.img}" alt="" onerror="imgFail(this)"></div>
      <a class="hero-tag" href="#/product/${hf.id}"><small>${t('tag_' + (hf.tag || 'new'))}</small><b>${hf.name[lang]}</b><span>${money(hf.price)}</span>${icon('arrow')}</a>
    </div>
  </section>

  <section class="band" aria-hidden="true"><div class="band-track">${words}${words}</div></section>

  <section class="sec">
    ${secHead('01', t('new_eyebrow'), t('new_title'), '#/shop')}
    <div class="grid">${PRODUCTS.filter(p => p.tag === 'new').slice(0, 4).map(card).join('')}</div>
  </section>

  <section class="sec sec-tight">
    ${secHead('02', t('cats_eyebrow'), t('cats_title'))}
    <div class="cats">${CATS.map((c, i) => `
      <a class="cat" href="#/shop/${c}" data-reveal style="--d:${i}">
        <div class="cat-arch">${pic(byId(catImg[c]))}</div>
        <div class="cat-meta"><h3>${t('cat_' + c)}</h3><span>${num(PRODUCTS.filter(p => p.cat === c).length)} ${t('pieces')}</span></div>
      </a>`).join('')}
    </div>
  </section>

  <section class="story">
    <div class="story-media" data-reveal><div class="story-arch">${pic(byId('blush-puff-gown'))}</div>${ring('story-ring')}</div>
    <div class="story-copy">
      <p class="eyebrow" data-reveal><span class="num">03</span>${t('story_eyebrow')}</p>
      <h2 data-reveal>${t('story_title')}</h2>
      <p data-reveal>${t('story_body')}</p>
      <ol class="points">${[1, 2, 3].map(i => `<li data-reveal style="--d:${i}"><span class="num">0${i}</span><div><b>${t('story_p' + i)}</b><small>${t('story_p' + i + 'b')}</small></div></li>`).join('')}</ol>
      <a class="btn" href="#/shop" data-reveal><span>${t('hero_cta')}</span>${icon('arrow')}</a>
    </div>
  </section>

  <section class="sec">
    ${secHead('04', t('tag_best'), lang === 'ar' ? 'اختياراتكم المفضّلة' : 'Most loved', '#/shop')}
    <div class="grid">${loved.map(card).join('')}</div>
  </section>

  <section class="showroom" id="showroom">
    <div class="show-arch" data-reveal>${MARBLE}<div class="rack">${['ruby-jalabiya', 'pistachio-kaftan', 'blush-puff-gown'].map(id => pic(byId(id))).join('')}</div></div>
    <div class="show-card" data-reveal>
      <p class="eyebrow"><span class="num">05</span>${t('show_eyebrow')}</p>
      <h2>${t('show_title')}</h2>
      <p class="addr">${icon('pin')}<span>${t('show_addr')}</span></p>
      <dl class="hours"><div><dt>${t('hours_1')}</dt><dd>${t('hours_1b')}</dd></div><div><dt>${t('hours_2')}</dt><dd>${t('hours_2b')}</dd></div></dl>
      <div class="phones">
        <a href="tel:${CONFIG.phoneEG.replace(/\s/g, '')}"><small>${t('egypt')}</small><span dir="ltr">${CONFIG.phoneEG}</span></a>
        <a href="tel:${CONFIG.phoneSD.replace(/\s/g, '')}"><small>${t('sudan')}</small><span dir="ltr">${CONFIG.phoneSD}</span></a>
      </div>
      <div class="show-ctas">
        <a class="btn light" href="${CONFIG.map}" target="_blank" rel="noopener"><span>${t('directions')}</span>${icon('arrow')}</a>
        <a class="btn ghost" href="${wa()}" target="_blank" rel="noopener">${icon('wa')}<span>${t('chat')}</span></a>
      </div>
    </div>
  </section>

  <section class="perks">${t('perks').map(([x, y], i) => `<div data-reveal style="--d:${i}"><span class="num">0${i + 1}</span><b>${x}</b><small>${y}</small></div>`).join('')}</section>`;
}

function mountHome() {
  const hero = $('.hero'), stage = hero;
  setTimeout(() => hero && hero.classList.add('go'), firstRoute && !sessionStorage.getItem('sada_seen_now') ? 1500 : 60);
  if (stage && matchMedia('(hover:hover)').matches && !reduce) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); });
  }
}

function renderShop() {
  const n = c => c === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === c).length;
  return `
  <section class="shop">
    <header class="shop-head">
      <div><nav class="crumbs"><a href="#/">${t('home')}</a><span>/</span><span>${t('shop_title')}</span></nav>
      <h1 class="page-title">${t('shop_title')}</h1></div>
      <p class="shop-count" id="shopCount"></p>
    </header>
    <div class="toolbar">
      <div class="chips">${['all', ...CATS].map(c => `<button class="chip ${c === shop.cat ? 'on' : ''}" data-filter="${c}">${t('cat_' + c)}<sup>${num(n(c))}</sup></button>`).join('')}</div>
      <label class="sort">${t('sort')}
        <select id="sort"><option value="feat">${t('sort_feat')}</option><option value="low">${t('sort_low')}</option><option value="high">${t('sort_high')}</option></select>
      </label>
    </div>
    <div class="grid shop-grid" id="shopGrid"></div>
  </section>`;
}

function fillShop() {
  let list = PRODUCTS.filter(p => shop.cat === 'all' || p.cat === shop.cat);
  if (shop.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
  if (shop.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
  $('#shopGrid').innerHTML = list.map(card).join('');
  $('#shopCount').textContent = `${num(list.length)} ${t('results')}`;
  observe($('#shopGrid'));
}

function mountShop() {
  const s = $('#sort');
  s.value = shop.sort;
  s.onchange = () => { shop.sort = s.value; swapGrid(); };
  fillShop();
}

function swapGrid() {
  const g = $('#shopGrid');
  if (reduce) return fillShop();
  g.classList.add('swap');
  setTimeout(() => { fillShop(); g.classList.remove('swap'); }, 260);
}

function renderProduct(id) {
  const p = byId(id);
  if (!p) return `<section class="ty"><h1>404</h1><a class="btn" href="#/shop"><span>${t('nav_shop')}</span></a></section>`;
  const related = [...PRODUCTS.filter(x => x.id !== p.id && x.cat === p.cat), ...PRODUCTS.filter(x => x.cat !== p.cat)].slice(0, 4);
  const one = p.sizes.length === 1;
  const ask = lang === 'ar' ? `مرحبًا، عايزة أسأل عن ${p.name.ar} (${money(p.price)})` : `Hi SADA, I'd like to ask about the ${p.name.en} (${money(p.price)})`;
  return `
  <section class="pdp" data-id="${p.id}">
    <div class="pdp-media">
      <div class="pdp-arch" id="zoom">${pic(p, '', false)}</div>
      ${p.tag ? `<span class="badge">${t('tag_' + p.tag)}</span>` : ''}
    </div>
    <div class="pdp-info">
      <nav class="crumbs"><a href="#/">${t('home')}</a><span>/</span><a href="#/shop/${p.cat}">${t('cat_' + p.cat)}</a></nav>
      <h1 class="pdp-title">${p.name[lang]}</h1>
      <p class="pdp-price">${money(p.price)}</p>
      <p class="pdp-desc">${p.desc[lang]}</p>
      <div class="pdp-sizes">
        <div class="row"><span>${t('size')}: <b id="selSize">${one ? sizeLabel(p.sizes[0]) : '—'}</b></span>${one ? '' : `<button class="link sm" data-guide>${t('size_guide')}</button>`}</div>
        <div class="sizes" id="sizes">${p.sizes.map(s => `<button class="size ${one ? 'on' : ''}" data-pick="${s}">${sizeLabel(s)}</button>`).join('')}</div>
        <p class="size-err" id="sizeErr">${t('select_size')}</p>
      </div>
      <div class="pdp-actions">
        <div class="stepper"><button data-step="-1" aria-label="-">−</button><span id="pq">${num(1)}</span><button data-step="1" aria-label="+">+</button></div>
        <button class="btn" data-add-pdp="${p.id}"><span>${t('add_bag')}</span></button>
      </div>
      <a class="btn ghost full" href="${wa(ask)}" target="_blank" rel="noopener">${icon('wa')}<span>${t('ask_wa')}</span></a>
      <div class="acc">
        <details open><summary>${t('details')}</summary><p>${p.fabric[lang]}</p></details>
        ${one ? '' : `<details id="guideAcc"><summary>${t('size_guide')}</summary>
          <table class="guide"><thead><tr>${t('guide_cols').map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${SIZE_GUIDE.filter(r => p.sizes.includes(r[0])).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`}
        <details><summary>${t('delivery_returns')}</summary><p>${t('delivery_text')}</p></details>
      </div>
    </div>
  </section>
  <section class="sec sec-tight">
    ${secHead('—', t('cat_' + p.cat), t('also_like'), '#/shop/' + p.cat)}
    <div class="grid">${related.map(card).join('')}</div>
  </section>`;
}

function mountPdp(id) {
  const p = byId(id);
  if (!p) return;
  Object.assign(pdp, { id, size: p.sizes.length === 1 ? p.sizes[0] : null, qty: 1 });
  const z = $('#zoom'), img = z && $('img', z);
  if (!z || !matchMedia('(hover:hover)').matches) return;
  z.addEventListener('pointerenter', () => z.classList.add('zoom'));
  z.addEventListener('pointerleave', () => { z.classList.remove('zoom'); img.style.transformOrigin = ''; });
  z.addEventListener('pointermove', e => {
    const r = z.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
}

/* ---------- checkout ---------- */
const field = (name, type, label, req, attrs = '') => `
  <label class="field">${type === 'textarea' ? `<textarea name="${name}" placeholder=" " ${attrs}></textarea>` : `<input name="${name}" type="${type}" placeholder=" " ${req ? 'required' : ''} ${attrs}>`}
  <span>${label}</span><em>${t('required')}</em></label>`;
const opt = (group, val, title, sub, right, checked) => `
  <label class="opt"><input type="radio" name="${group}" value="${val}" ${checked ? 'checked' : ''}><span class="opt-dot"></span>
  <span class="opt-txt"><b>${title}</b><small>${sub}</small></span>${right ? `<span class="opt-r">${right}</span>` : ''}</label>`;
const shipFee = method => method === 'pickup' || subtotal() >= CONFIG.freeDeliveryOver ? 0 : CONFIG.delivery[method];
const feeLabel = m => { const f = shipFee(m); return f ? money(f) : t('free'); };

const emptyBag = () => `<div class="empty"><span class="empty-dress">${pic(byId('blush-puff-gown'))}</span><p>${t('bag_empty')}</p><a class="btn" href="#/shop"><span>${t('start_shopping')}</span>${icon('arrow')}</a></div>`;

function renderCheckout() {
  if (!cart.length) return `<section class="ty">${emptyBag()}</section>`;
  return `
  <section class="co">
    <div class="co-main">
      <nav class="crumbs"><a href="#/">${t('home')}</a><span>/</span><a href="#/" data-open-cart>${t('bag')}</a><span>/</span><span>${t('checkout')}</span></nav>
      <h1 class="page-title">${t('co_title')}</h1>
      <form id="coForm" novalidate>
        <fieldset>
          <legend><span class="num">01</span>${t('co_contact')}</legend>
          <div class="fields two">${field('name', 'text', t('f_name'), true, 'autocomplete="name" minlength="3"')}${field('phone', 'tel', t('f_phone'), true, 'autocomplete="tel" inputmode="tel" pattern="[+0-9 ]{10,16}" dir="ltr"')}</div>
          <div class="fields">${field('email', 'email', t('f_email'), false, 'autocomplete="email" dir="ltr"')}</div>
        </fieldset>
        <fieldset>
          <legend><span class="num">02</span>${t('co_delivery')}</legend>
          <div class="opts" id="delOpts"></div>
          <div class="addr" id="addrBox">
            <div class="fields">${field('city', 'text', t('f_city'), true, 'autocomplete="address-level2"')}</div>
            <div class="fields">${field('address', 'text', t('f_address'), true, 'autocomplete="street-address"')}</div>
          </div>
        </fieldset>
        <fieldset>
          <legend><span class="num">03</span>${t('co_payment')}</legend>
          <div class="opts" id="payOpts"></div>
          <div class="fields">${field('notes', 'textarea', t('f_notes'), false)}</div>
        </fieldset>
        <button class="btn full lg" type="submit"><span>${t('place_order')}</span><span class="sep"></span><span id="btnTotal"></span></button>
        <p class="note">${t('secure_note')}</p>
      </form>
    </div>
    <aside class="co-sum">
      <h2>${t('co_summary')}</h2>
      <ul class="sum-items">${cart.map(l => { const p = byId(l.id); return `
        <li><span class="sum-thumb">${pic(p)}<sup>${num(l.qty)}</sup></span>
        <span><b>${p.name[lang]}</b><small>${t('size')}: ${sizeLabel(l.size)}</small></span><span>${money(p.price * l.qty)}</span></li>`; }).join('')}</ul>
      <dl class="totals" id="totals"></dl>
    </aside>
  </section>`;
}

function mountCheckout() {
  const f = $('#coForm');
  if (!f) return;
  const del = $('#delOpts'), pay = $('#payOpts');
  const paint = () => {
    const m = f.delivery ? f.delivery.value : 'cairo';
    del.innerHTML = ['cairo', 'gov', 'pickup'].map(k => opt('delivery', k, t('d_' + k), t('d_' + k + '_b'), feeLabel(k), k === m)).join('');
    const pickup = m === 'pickup';
    const prevPay = f.payment ? f.payment.value : '';
    const pays = pickup ? ['store', 'insta'] : ['cod', 'insta'];
    pay.innerHTML = pays.map((k, i) => opt('payment', k, t('p_' + k), t('p_' + k + '_b'), '', pays.includes(prevPay) ? k === prevPay : i === 0)).join('');
    $('#addrBox').classList.toggle('hide', pickup);
    $$('#addrBox input').forEach(i => { i.required = !pickup; if (pickup) i.closest('.field').classList.remove('err'); });
    const sub = subtotal(), ship = shipFee(m);
    $('#totals').innerHTML = `<div><dt>${t('subtotal')}</dt><dd>${money(sub)}</dd></div><div><dt>${t('shipping')}</dt><dd>${ship ? money(ship) : t('free')}</dd></div><div class="grand"><dt>${t('total')}</dt><dd>${money(sub + ship)}</dd></div>`;
    $('#btnTotal').textContent = money(sub + ship);
  };
  paint();
  del.addEventListener('change', paint);
  f.addEventListener('input', e => { const fl = e.target.closest('.field'); if (fl && e.target.checkValidity()) fl.classList.remove('err'); });
  f.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    $$('input[required]', f).forEach(i => {
      const bad = !i.value.trim() || !i.checkValidity();
      const fl = i.closest('.field');
      fl.classList.remove('err'); void fl.offsetWidth; fl.classList.toggle('err', bad);
      if (bad && !first) first = i;
    });
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const d = Object.fromEntries(new FormData(f));
    const sub = subtotal(), ship = shipFee(d.delivery);
    const order = {
      no: 'SADA-' + String(Date.now()).slice(-6), lang,
      name: d.name.trim(), phone: d.phone.trim(), email: (d.email || '').trim(),
      delivery: d.delivery, city: (d.city || '').trim(), address: (d.address || '').trim(),
      payment: d.payment, notes: (d.notes || '').trim(),
      items: cart.map(l => ({ ...l, price: byId(l.id).price })), subtotal: sub, ship, total: sub + ship
    };
    store.set('sada_order', order);
    cart = []; saveCart(); renderCart();
    location.hash = '#/thank-you';
  });
}

function orderMsg(o) {
  const lines = [
    `${t('ty_order')} ${o.no} — SADA`, '',
    `${t('f_name')}: ${o.name}`, `${t('f_phone')}: ${o.phone}`,
    `${t('co_delivery')}: ${t('d_' + o.delivery)}`,
    o.delivery !== 'pickup' ? `${o.city} — ${o.address}` : null,
    `${t('co_payment')}: ${t('p_' + o.payment)}`, '',
    ...o.items.map(i => `• ${byId(i.id).name[lang]} (${sizeLabel(i.size)}) × ${i.qty} — ${money(i.price * i.qty)}`), '',
    `${t('shipping')}: ${o.ship ? money(o.ship) : t('free')}`,
    `${t('total')}: ${money(o.total)}`,
    o.notes ? `\n${t('f_notes')}: ${o.notes}` : null
  ];
  return lines.filter(x => x !== null).join('\n');
}

function renderThanks() {
  const o = store.get('sada_order', null);
  if (!o) return `<section class="ty"><p>${t('ty_none')}</p><a class="btn" href="#/shop"><span>${t('start_shopping')}</span></a></section>`;
  return `
  <section class="ty">
    <div class="petals" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 100};--s:${.6 + (i % 5) * .15};--t:${6 + (i % 4)}s;--w:${(i % 7) * .6}s"></i>`).join('')}</div>
    <svg class="ty-check" aria-hidden="true"><use href="#i-check"/></svg>
    <p class="eyebrow center">${t('ty_order')} · <span dir="ltr">${o.no}</span></p>
    <h1>${t('ty_title')}, ${esc(o.name.split(' ')[0])}</h1>
    <p>${t('ty_sub')}</p>
    <div class="ty-sum">
      ${o.items.map(i => `<div><span>${byId(i.id).name[lang]} <small>· ${sizeLabel(i.size)} × ${num(i.qty)}</small></span><span>${money(i.price * i.qty)}</span></div>`).join('')}
      <div><span>${t('shipping')}</span><span>${o.ship ? money(o.ship) : t('free')}</span></div>
      <div class="grand"><span>${t('total')}</span><span>${money(o.total)}</span></div>
    </div>
    <div class="ty-ctas">
      <a class="btn lg" href="${wa(orderMsg(o))}" target="_blank" rel="noopener">${icon('wa')}<span>${t('ty_wa')}</span></a>
      <a class="link" href="#/shop">${t('continue')}</a>
    </div>
  </section>`;
}

/* ---------- cart ---------- */
function renderCart() {
  const n = count(), sub = subtotal();
  $$('.bag-count').forEach(e => { e.textContent = num(n); e.classList.toggle('show', n > 0); });
  const left = CONFIG.freeDeliveryOver - sub;
  $('#drawer').innerHTML = `
    <div class="dr-head"><h2>${t('bag_title')} <sup>${num(n)}</sup></h2><button class="icon-btn" data-close aria-label="close">${icon('close')}</button></div>
    ${cart.length ? `
    <div class="dr-free"><p>${left > 0 ? t('free_left').replace('{x}', `<b>${money(left)}</b>`) : t('free_done')}</p><div class="bar"><span style="width:${Math.min(100, sub / CONFIG.freeDeliveryOver * 100)}%"></span></div></div>
    <ul class="dr-items">${cart.map((l, i) => { const p = byId(l.id); return `
      <li class="li" style="--d:${i}">
        <a class="li-img" href="#/product/${p.id}">${pic(p)}</a>
        <div class="li-info">
          <a href="#/product/${p.id}"><b>${p.name[lang]}</b></a>
          <small>${t('size')}: ${sizeLabel(l.size)}</small>
          <div class="li-row">
            <div class="stepper sm"><button data-qty="${i}" data-d="-1" aria-label="-">−</button><span>${num(l.qty)}</span><button data-qty="${i}" data-d="1" aria-label="+">+</button></div>
            <span>${money(p.price * l.qty)}</span>
          </div>
          <button class="li-rm" data-remove="${i}">${t('remove')}</button>
        </div>
      </li>`; }).join('')}</ul>
    <div class="dr-foot">
      <div class="row"><span>${t('subtotal')}</span><b>${money(sub)}</b></div>
      <a class="btn full" href="#/checkout"><span>${t('checkout')}</span>${icon('arrow')}</a>
      <button class="link" data-close>${t('continue')}</button>
    </div>` : emptyBag()}`;
}

function addToCart(id, size, qty, srcEl) {
  const line = cart.find(l => l.id === id && l.size === size);
  if (line) line.qty = Math.min(10, line.qty + qty); else cart.push({ id, size, qty });
  saveCart();
  fly(srcEl);
  renderCart();
}

function fly(srcEl) {
  const img = srcEl && srcEl.closest('.card, .pdp')?.querySelector('img');
  const bag = $('.bag-btn');
  if (!img || !bag) return;
  const bump = () => { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); };
  if (reduce) return bump();
  const a = img.getBoundingClientRect(), b = bag.getBoundingClientRect();
  const c = img.cloneNode();
  c.className = 'flyer'; c.removeAttribute('loading');
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(c);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  c.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * .35}px,${dy * .6 - 60}px) scale(.45) rotate(-8deg)`, opacity: 1, offset: .45 },
    { transform: `translate(${dx}px,${dy}px) scale(.05) rotate(10deg)`, opacity: .3 }
  ], { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { c.remove(); bump(); };
}

const openDrawer = () => { renderCart(); document.body.classList.add('drawer-open'); $('#drawer').setAttribute('aria-hidden', 'false'); };
const closeDrawer = () => { document.body.classList.remove('drawer-open'); $('#drawer').setAttribute('aria-hidden', 'true'); };
const closeMenu = () => document.body.classList.remove('menu-open');

let toastTimer;
function toast(p, size) {
  const el = $('#toast');
  el.innerHTML = `<span class="toast-img">${pic(p, '', false)}</span><span><b>${t('added')}</b><small>${p.name[lang]} · ${sizeLabel(size)}</small></span><button data-open-cart>${t('bag')}</button>`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-add],[data-add-pdp],[data-pick],[data-step],[data-qty],[data-remove],[data-open-cart],[data-close],[data-lang],[data-menu],[data-filter],[data-guide]');
  if (!el) return;
  const d = el.dataset;
  if (d.add) { e.preventDefault(); addToCart(d.add, d.size, 1, el); toast(byId(d.add), d.size); }
  else if (d.addPdp) {
    if (!pdp.size) { const er = $('#sizeErr'), sz = $('#sizes'); er.classList.add('show'); sz.classList.remove('shake'); void sz.offsetWidth; sz.classList.add('shake'); return; }
    addToCart(d.addPdp, pdp.size, pdp.qty, el);
    setTimeout(openDrawer, reduce ? 0 : 650);
  }
  else if (d.pick) {
    pdp.size = d.pick;
    $$('.size').forEach(b => b.classList.toggle('on', b === el));
    $('#selSize').textContent = sizeLabel(d.pick);
    $('#sizeErr').classList.remove('show');
  }
  else if (d.step) { pdp.qty = Math.max(1, Math.min(10, pdp.qty + +d.step)); $('#pq').textContent = num(pdp.qty); }
  else if (d.qty !== undefined) {
    const l = cart[+d.qty]; l.qty += +d.d;
    if (l.qty < 1) cart.splice(+d.qty, 1); else l.qty = Math.min(10, l.qty);
    saveCart(); renderCart(); refreshCheckout();
  }
  else if (d.remove !== undefined) { cart.splice(+d.remove, 1); saveCart(); renderCart(); refreshCheckout(); }
  else if ('openCart' in d) { e.preventDefault(); $('#toast').classList.remove('show'); openDrawer(); }
  else if ('close' in d) closeDrawer();
  else if ('menu' in d) document.body.classList.toggle('menu-open');
  else if ('lang' in d) {
    lang = lang === 'en' ? 'ar' : 'en'; store.set('sada_lang', lang);
    renderChrome(); renderCart(); route({ keepScroll: true });
  }
  else if (d.filter) {
    shop.cat = d.filter;
    $$('.chip').forEach(c => c.classList.toggle('on', c === el));
    history.replaceState(null, '', '#/shop' + (d.filter === 'all' ? '' : '/' + d.filter));
    setActiveNav(); swapGrid();
  }
  else if ('guide' in d) { const g = $('#guideAcc'); g.open = true; g.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
});

function refreshCheckout() {
  if (location.hash.startsWith('#/checkout')) route({ keepScroll: true });
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeMenu(); } });

/* ---------- reveal + scroll ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: .12, rootMargin: '0px 0px -5% 0px' }) : null;
function observe(root) { $$('[data-reveal]:not(.in)', root).forEach(el => io ? io.observe(el) : el.classList.add('in')); }

let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    $('#header').classList.toggle('scrolled', scrollY > 10);
    if (!reduce) document.documentElement.style.setProperty('--sy', Math.min(scrollY, 1400).toFixed(0));
    ticking = false;
  });
}, { passive: true });

/* ---------- router ---------- */
function setActiveNav() {
  const h = location.hash || '#/';
  $$('.hd-nav a, .mnav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === h));
}

function route(opts = {}) {
  const h = location.hash || '#/';
  closeDrawer(); closeMenu();
  let html, after, target, m;
  if ((m = h.match(/^#\/shop(?:\/(\w+))?/))) { shop.cat = CATS.includes(m[1]) ? m[1] : 'all'; html = renderShop(); after = mountShop; }
  else if ((m = h.match(/^#\/product\/([\w-]+)/))) { html = renderProduct(m[1]); after = () => mountPdp(m[1]); }
  else if (h.startsWith('#/checkout')) { html = renderCheckout(); after = mountCheckout; }
  else if (h.startsWith('#/thank-you')) { html = renderThanks(); }
  else { html = renderHome(); after = mountHome; if (h.startsWith('#/showroom')) target = 'showroom'; }

  const view = $('#view'), y = scrollY;
  const swap = () => {
    view.innerHTML = html;
    after && after();
    setActiveNav();
    observe(view);
    if (opts.keepScroll) scrollTo(0, y);
    else if (target) requestAnimationFrame(() => $('#' + target)?.scrollIntoView({ behavior: firstRoute ? 'auto' : 'smooth' }));
    else scrollTo({ top: 0, behavior: 'instant' });
    view.classList.remove('out');
    firstRoute = false;
  };
  if (firstRoute || reduce || opts.keepScroll) swap();
  else { view.classList.add('out'); setTimeout(swap, 280); }
}

/* ---------- boot ---------- */
renderChrome();
renderCart();
const pre = $('#preloader');
if (sessionStorage.getItem('sada_seen') || reduce) { pre.remove(); sessionStorage.setItem('sada_seen_now', '1'); }
else {
  sessionStorage.setItem('sada_seen', '1');
  setTimeout(() => { pre.classList.add('done'); setTimeout(() => pre.remove(), 1100); }, 1500);
}
route();
addEventListener('hashchange', () => route());
})();
