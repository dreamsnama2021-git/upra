/* ==========================================================================
   UPRA — application: store, router, pages, interactions
   ========================================================================== */
import { STORE, PRODUCTS, CATEGORIES, BENEFITS, BOTANICALS, FAQS, SOCIAL } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = new Intl.NumberFormat(STORE.locale, { style: 'currency', currency: STORE.currency, maximumFractionDigits: 0 });
const money = (n) => fmt.format(n);
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const nextFrame = () => new Promise((r) => setTimeout(r, 0));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------------- icons ---------------- */
const I = {
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M4 12h15M14 6l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  rotate: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4.5h-4.5"/></svg>',
  cube: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12 3.5l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L12 16.8l-5.3 2.9 1.2-5.9L3.4 9.7l6-.7z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  ritual: '<svg viewBox="0 0 24 24"><path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-10z"/><path d="M9.5 14.5a2.6 2.6 0 0 0 2.5 2.4"/></svg>',
  leaf: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13.5 14-14 .3 9-5.5 14-14 14z"/><path d="M5 19l8-8"/></svg>',
  form: '<svg viewBox="0 0 24 24"><rect x="3.5" y="7" width="17" height="10" rx="5"/><path d="M8 12h8" opacity=".5"/></svg>',
  mood: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
};

/* botanical branch silhouette (SVG) */
function branchSVG(seed = 1, n = 15) {
  let a = seed * 9301 + 49297; const r = () => ((a = (a * 9301 + 49297) % 233280) / 233280);
  const LEAF = 'M0 0C14-10 15-44 0-62C-15-44-14-10 0 0Z';
  let s = '<svg viewBox="0 0 400 600" aria-hidden="true" focusable="false"><path d="M200 610Q170 300 235 0" stroke="currentColor" stroke-width="3" fill="none"/>';
  for (let i = 1; i < n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * 200 + 2 * u * t * 170 + t * t * 235;
    const y = u * u * 610 + 2 * u * t * 300;
    const side = i % 2 ? 1 : -1;
    const ang = side * (48 + r() * 26) - 8;
    const sc = (1.1 + r() * 0.6) * (1 - t * 0.45);
    s += `<path d="${LEAF}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(2)})"/>`;
  }
  return s + '</svg>';
}

/* ---------------- product imagery ---------------- */
let three = null;                     // soap3d module (lazy, null if WebGL unavailable)
const IMG = {};                       // IMG[id][view] = data URL
const SHOT = {};                      // lifestyle / macro / story renders
function placeholder(p) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><radialGradient id="g" cx=".4" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="200" cy="300" rx="150" ry="22" fill="#111111" opacity=".12"/><rect x="70" y="140" width="260" height="140" rx="62" fill="${p.color}"/><rect x="70" y="140" width="260" height="140" rx="62" fill="url(#g)"/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
function img(p, view = 'hero') {
  if (IMG[p.id]?.[view]) return IMG[p.id][view];
  if (three) {
    try { (IMG[p.id] ||= {})[view] = three.snapshot(p, view, 800); return IMG[p.id][view]; } catch (e) { console.warn(e); }
  }
  return placeholder(p);
}

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function shotSrc(name) {
  const url = name === 'lifestyle' ? SHOT.lifestyle?.url : SHOT[name];
  return url ? `src="${url}" data-shot="${name}" class="shot-ready"` : `src="${BLANK}" data-shot="${name}"`;
}
function hotspots() {
  return (SHOT.lifestyle?.anchors || []).filter((a) => a.x > 4 && a.x < 96 && a.y > 4 && a.y < 96).map((a) => {
    const p = byId(a.id);
    return `<a class="hotspot" href="#/product/${p.id}" style="left:${a.x}%;top:${a.y}%" aria-label="${esc(p.name)}, ${money(p.price)}"><i></i><span class="hotspot__card"><strong>${esc(p.name)}</strong><span>${money(p.price)} · View</span></span></a>`;
  }).join('');
}
function applyShots() {
  $$('img[data-shot]:not(.shot-ready)').forEach((im) => {
    const n = im.dataset.shot, url = n === 'lifestyle' ? SHOT.lifestyle?.url : SHOT[n];
    if (url) { im.src = url; im.classList.add('shot-ready'); }
  });
  $$('.hotspots').forEach((h) => { if (!h.children.length) h.innerHTML = hotspots(); });
}
const PHOTO = {};
const photoKey = (p, v) => `${p.id}:${v}`;
function photoSrc(p, v) { return PHOTO[photoKey(p, v)] || p.photo || img(p, v === 'pack' ? 'pack' : 'hero'); }
function applyPhotos() {
  $$('img[data-photo]').forEach((im) => { const url = PHOTO[im.dataset.photo]; if (url && im.src !== url) { im.src = url; im.classList.add('is-photo'); } });
}
const idleTick = () => new Promise((res) => (window.requestIdleCallback ? requestIdleCallback(res, { timeout: 500 }) : setTimeout(res, 40)));
async function ensurePhoto(p, v) {
  const k = photoKey(p, v);
  if (PHOTO[k] || p.photo || !three) return;
  await idleTick();
  try { PHOTO[k] = v === 'pack' ? three.renderPhoto(p, 'pack', 1000, 760) : three.renderPhoto(p, 'card', 640, 680); } catch (e) { console.warn('Photo render failed', e); }
  applyPhotos();
}
async function renderPhotosDeferred() {
  // only what the current page shows: each render briefly blocks the page, which makes scrolling stutter
  const keys = new Set($$('img[data-photo]').filter((im) => !im.closest('[hidden]')).map((im) => im.dataset.photo));
  for (const k of keys) { const [id, v] = k.split(':'); if (byId(id)) await ensurePhoto(byId(id), v); }
}
async function renderShotsDeferred() {
  await renderPhotosDeferred();
  if (!three || !$('img[data-shot], .hotspots')) return;
  const idle = () => new Promise((res) => (window.requestIdleCallback ? requestIdleCallback(res, { timeout: 600 }) : setTimeout(res, 60)));
  try {
    const vw = Math.min(innerWidth, 1920), aspect = innerWidth / (innerHeight * (innerWidth >= 768 ? 1.12 : 0.9) * 1.2);
    await idle(); SHOT.story = three.renderShot(PRODUCTS, 'story', 1000, 1250).url; applyShots();
    await idle(); SHOT.macro = three.renderShot(PRODUCTS, 'macro', 1000, 1180).url; applyShots();
    await idle(); SHOT.lifestyle = three.renderShot(PRODUCTS, 'lifestyle', Math.round(vw * 1.2), Math.round((vw * 1.2) / aspect)); applyShots();
  } catch (e) { console.warn('Scene render failed', e); }
}

/* ---------------- persistent store ---------------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const state = {
  cart: load('upra.cart', []).filter((l) => byId(l.id)),
  wish: load('upra.wish', []).filter((id) => byId(id)),
};
const cartCount = () => state.cart.reduce((n, l) => n + l.qty, 0);
const cartSubtotal = () => state.cart.reduce((n, l) => n + byId(l.id).price * l.qty, 0);
function setCart(cart) {
  state.cart = cart.filter((l) => l.qty > 0);
  save('upra.cart', state.cart);
  updateBadges(true); renderDrawer();
  document.dispatchEvent(new CustomEvent('cart:change'));
}
function addToCart(id, qty = 1) {
  const c = state.cart.map((l) => ({ ...l }));
  const line = c.find((l) => l.id === id);
  if (line) line.qty = Math.min(99, line.qty + qty); else c.push({ id, qty });
  setCart(c);
  toast(`${byId(id).name} added to your bag`, 'View bag', openDrawer);
}
function setQty(id, qty) { setCart(state.cart.map((l) => (l.id === id ? { ...l, qty: Math.max(0, Math.min(99, qty)) } : l))); }
function toggleWish(id) {
  const on = !state.wish.includes(id);
  state.wish = on ? [...state.wish, id] : state.wish.filter((x) => x !== id);
  save('upra.wish', state.wish);
  updateBadges();
  $$(`[data-wish="${id}"]`).forEach((b) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  toast(on ? `${byId(id).name} saved to your wishlist` : `Removed from your wishlist`);
  if (route.name === 'wishlist') renderRoute(true);
}
function updateBadges(bump = false) {
  const cc = $('#cartCount'), wc = $('#wishCount');
  cc.textContent = cartCount(); cc.hidden = !cartCount();
  wc.textContent = state.wish.length; wc.hidden = !state.wish.length;
  if (bump) { cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump'); }
}

/* ---------------- toast ---------------- */
let toastT;
function toast(msg, actionLabel, action) {
  const t = $('#toast');
  t.innerHTML = `${I.check}<span>${esc(msg)}</span>`;
  if (actionLabel) {
    const b = document.createElement('button');
    b.textContent = actionLabel; b.className = 'link-line'; b.style.cssText = 'pointer-events:auto;color:var(--gold-soft);font-size:11px;padding-bottom:3px';
    b.onclick = () => { t.classList.remove('show'); action(); };
    t.append(b);
  }
  t.classList.add('show'); t.style.pointerEvents = actionLabel ? 'auto' : 'none';
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------------- shared UI pieces ---------------- */
const stars = (p) => (p.rating ? `<span class="stars" aria-label="Rated ${p.rating} out of 5">${I.star.repeat(Math.round(p.rating))}<small>${p.rating.toFixed(1)}${p.reviews ? ` (${p.reviews})` : ''}</small></span>` : '');
function card(p, i = 0) {
  const wished = state.wish.includes(p.id);
  return `<article class="card" data-reveal style="--d:${(i % 3) * 0.09}s">
    <div class="card__media">
      <a href="#/product/${p.id}" aria-label="View ${esc(p.name)}">
        <img class="main" src="${img(p, 'hero')}" alt="${esc(p.name)} soap bar by UPRA" loading="lazy" width="800" height="800" />
        ${three ? `<img class="alt" ${IMG[p.id]?.pack ? `src="${IMG[p.id].pack}"` : `data-alt="${p.id}"`} alt="" aria-hidden="true" width="800" height="800" />` : ''}
      </a>
      <span class="card__tag">${esc(p.category)}</span>
      <button class="icon-btn card__wish ${wished ? 'on' : ''}" data-wish="${p.id}" aria-pressed="${wished}" aria-label="Save ${esc(p.name)} to wishlist">${I.heart}</button>
      <div class="card__overlay">
        <button class="btn btn--light" data-quick="${p.id}">Quick View</button>
        <button class="btn" data-add="${p.id}">Add to Bag</button>
      </div>
    </div>
    <div class="card__body">
      <span class="card__mood">${p.mood.map(esc).join(' · ')}</span>
      <div class="card__row"><h3 class="card__name"><a href="#/product/${p.id}">${esc(p.name)}</a></h3><span class="card__price">${money(p.price)}</span></div>
      ${stars(p)}
      <p class="card__desc">${esc(p.short)}</p>
      <button class="btn btn--ghost card__mobile-add" data-add="${p.id}">Add to Bag</button>
    </div>
  </article>`;
}
function qtyControl(id, qty, cls = '') {
  return `<div class="qty ${cls}" data-qty="${id}">
    <button type="button" data-step="-1" aria-label="Decrease quantity">−</button>
    <input type="number" min="1" max="99" value="${qty}" aria-label="Quantity" inputmode="numeric" />
    <button type="button" data-step="1" aria-label="Increase quantity">+</button>
  </div>`;
}
function splitWords(words, offset = 0) {
  return words.map(([w, cls], i) => `<span class="w"><span style="--i:${i + offset}" ${cls ? `class="${cls}"` : ''}>${w}</span></span>`).join(' ');
}
function pageHead(eyebrow, title, sub, crumbs = []) {
  return `<header class="page-head"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a>${crumbs.map((c) => `<span>/</span>${c}`).join('')}</nav>
    <h1 class="display split" data-split>${splitWords(title.split(' ').map((w) => [esc(w)]))}</h1>
    ${sub ? `<p class="lede" data-reveal style="--d:.3s">${sub}</p>` : ''}
    ${eyebrow ? '' : ''}
  </div></header>`;
}

/* ---------------- drawer ---------------- */
let lastFocus = null;
function openDrawer() {
  lastFocus = document.activeElement;
  renderDrawer();
  $('#scrim').hidden = false; requestAnimationFrame(() => $('#scrim').classList.add('show'));
  $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  setTimeout(() => $('#drawer [data-close-drawer]').focus(), 300);
}
function closeDrawer() {
  $('#scrim').classList.remove('show'); setTimeout(() => ($('#scrim').hidden = true), 450);
  $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  lastFocus?.focus?.();
}
function lineItem(l, compact = false) {
  const p = byId(l.id);
  return `<div class="line-item">
    <a class="line-item__img" href="#/product/${p.id}"><img src="${img(p)}" alt="${esc(p.name)}" /></a>
    <div><a href="#/product/${p.id}" class="line-item__name">${esc(p.name)}</a>
      <div class="line-item__meta">${money(p.price)} · ${esc(p.tagline)}</div>
      ${qtyControl(p.id, l.qty)}
      ${compact ? '' : ''}
    </div>
    <div><div class="line-item__price">${money(p.price * l.qty)}</div><button class="line-item__remove" data-remove="${p.id}">Remove</button></div>
  </div>`;
}
function shippingNote() { return STORE.freeShippingNote ? `<p class="muted">${esc(STORE.freeShippingNote)}</p>` : '<p class="muted">Shipping is calculated at checkout.</p>'; }
function renderDrawer() {
  const body = $('#drawerBody'), foot = $('#drawerFoot');
  if (!state.cart.length) {
    body.innerHTML = `<div class="empty">${I.bag}<h3 class="h3">Your bag is empty</h3><p class="muted">Begin with a bar that suits your mood.</p><a href="#/shop" class="btn" data-close-drawer>Explore the Collection</a></div>`;
    foot.innerHTML = ''; return;
  }
  body.innerHTML = state.cart.map((l) => lineItem(l, true)).join('');
  foot.innerHTML = `<div class="summary-row summary-row--total"><span>Subtotal</span><span>${money(cartSubtotal())}</span></div>
    ${shippingNote()}
    <a href="#/checkout" class="btn btn--block" data-close-drawer>Checkout ${I.arrow}</a>
    <a href="#/cart" class="btn btn--ghost btn--block" data-close-drawer>View Bag</a>`;
}

/* ---------------- search ---------------- */
function matchProducts(q) {
  q = q.trim().toLowerCase();
  if (!q) return PRODUCTS;
  return PRODUCTS.filter((p) => [p.name, p.tagline, p.short, p.category, ...p.mood, ...(p.infused || [])].join(' ').toLowerCase().includes(q));
}
function openSearch() {
  lastFocus = document.activeElement;
  $('#search').classList.add('open'); $('#search').setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  renderSearch('');
  setTimeout(() => $('#searchInput').focus(), 80);
}
function closeSearch() {
  $('#search').classList.remove('open'); $('#search').setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll'); $('#searchInput').value = '';
  lastFocus?.focus?.();
}
function renderSearch(q) {
  const res = matchProducts(q);
  const out = $('#searchResults');
  const hint = `<div class="search__hint">${q ? `${res.length} result${res.length === 1 ? '' : 's'} for “${esc(q)}”` : 'Popular: '}${q ? '' : CATEGORIES.map((c) => `<button class="chip" data-search-term="${c}">${c}</button>`).join('')}</div>`;
  out.innerHTML = hint + (res.length ? res.map((p) => `<a class="search-item" href="#/product/${p.id}"><img src="${img(p)}" alt="" /><span><strong>${esc(p.name)}</strong><span class="muted">${money(p.price)} · ${esc(p.category)}</span></span></a>`).join('')
    : `<p class="muted" style="grid-column:1/-1">Nothing matches yet. Try a mood such as “warm” or “fresh”.</p>`);
}

/* ---------------- quick view ---------------- */
function openQuick(id) {
  const p = byId(id); lastFocus = document.activeElement;
  $('#modalPanel').innerHTML = `
    <button class="icon-btn modal__close" data-close-modal aria-label="Close quick view">${I.close}</button>
    <div class="modal__media"><img src="${img(p, 'pack')}" alt="${esc(p.name)} soap bar" /></div>
    <div class="modal__body">
      <span class="eyebrow">${esc(p.category)}</span>
      <h2 class="h2">${esc(p.name)}</h2>
      <p class="pdp__tagline" style="margin:0">${esc(p.tagline)}</p>
      ${stars(p)}
      <p class="showcase__price" style="margin:6px 0">${money(p.price)}</p>
      <p class="muted" style="font-size:15.5px">${esc(p.short)}</p>
      <div class="moods" style="margin:6px 0 14px">${p.mood.map((m) => `<span class="mood">${esc(m)}</span>`).join('')}</div>
      <div class="pdp__buy">${qtyControl('qv', 1, 'qty--lg')}<button class="btn" data-add-qty="${p.id}" data-from="qv">Add to Bag</button>
        <button class="wish-btn ${state.wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-pressed="${state.wish.includes(p.id)}" aria-label="Save to wishlist">${I.heart}</button></div>
      <a href="#/product/${p.id}" class="link-line" style="margin-top:14px;align-self:start" data-close-modal>View full details ${I.arrow}</a>
    </div>`;
  $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  setTimeout(() => $('#modal [data-close-modal]').focus(), 100);
}
function closeQuick() {
  $('#modal').classList.remove('open'); $('#modal').setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll'); lastFocus?.focus?.();
}

/* ---------------- page-scoped effects ---------------- */
let cleanups = [];
const scrollFns = new Set();
function listen(el, type, fn) {
  const opts = type === 'wheel' || type === 'touchmove' ? { passive: false } : undefined;
  el.addEventListener(type, fn, opts); cleanups.push(() => el.removeEventListener(type, fn, opts));
}
function onScroll(fn) { scrollFns.add(fn); fn(); cleanups.push(() => scrollFns.delete(fn)); }
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => { ticking = false; scrollFns.forEach((f) => f()); headerOnScroll(); });
}, { passive: true });
window.addEventListener('resize', () => scrollFns.forEach((f) => f()));

let lastY = 0;
function headerOnScroll() {
  const y = scrollY, h = $('#header');
  h.classList.toggle('scrolled', y > 30);
  h.classList.toggle('hidden', y > 500 && y > lastY + 4 && !document.body.classList.contains('no-scroll'));
  if (y < lastY - 4) h.classList.remove('hidden');
  lastY = y;
}

// once a reveal has played, "shown" hands the element back to its own quick hover transitions
function settle(el) {
  if (document.body.classList.contains('is-loading')) { setTimeout(() => settle(el), 300); return; }
  const d = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
  setTimeout(() => el.classList.add('shown'), 1500 + d * 1000);
}
function mountReveals(root) {
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); settle(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal], [data-split]', root).forEach((el) => (reduceMotion ? el.classList.add('in', 'shown') : io.observe(el)));
  cleanups.push(() => io.disconnect());
}
function mountParallax(root) {
  const els = $$('[data-parallax]', root);
  if (!els.length || reduceMotion) return;
  onScroll(() => {
    const vh = innerHeight;
    for (const el of els) {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = `translate3d(0, ${(-c * parseFloat(el.dataset.parallax) * 100).toFixed(2)}px, 0)`;
    }
  });
}
/* ---------- motion layer: scroll reveals, parallax, progress, hover tilt ---------- */
const progressBar = Object.assign(document.createElement('div'), { className: 'scroll-progress' });
progressBar.setAttribute('aria-hidden', 'true');
document.body.appendChild(progressBar);
scrollFns.add(() => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
});
function mountMotion(root) {
  // give un-tagged blocks a reveal, with a stagger inside groups
  const tag = (sel, kind, step = 0.07) => $$(sel, root).forEach((el, i) => {
    if (el.hasAttribute('data-reveal')) return;
    el.setAttribute('data-reveal', kind || '');
    if (step) el.style.setProperty('--d', `${(i % 6) * step}s`);
  });
  tag('.usp__item');
  tag('.faq-list details', '', 0.05);
  tag('.footer__cols > div, .footer__brand', '', 0.08);
  tag('.card', '', 0.07);
  tag('.page-head h1, .page-head p', '', 0.1);
  // image wipe inside cards
  $$('.dk-card__img, .cat-card__img, .bundle2__img, .card__media', root).forEach((el) => el.classList.add('img-wipe'));
  if (reduceMotion) return;
  // banner: word and copy drift apart as the page leaves the banner
  const hero = $('.h-hero', root);
  if (hero) onScroll(() => {
    const p = Math.min(1, Math.max(0, scrollY / innerHeight));
    hero.style.setProperty('--hp', p.toFixed(3));
  });
  // gentle parallax on card photos
  const pics = $$('.dk-card__img img, .cat-card__img img', root);
  if (pics.length) onScroll(() => {
    const vh = innerHeight;
    for (const im of pics) {
      const r = im.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      im.style.setProperty('--py', `${(((r.top + r.height / 2) - vh / 2) / vh * -18).toFixed(1)}px`);
    }
  });
  // 3D tilt on photo frames (mouse only)
  if (finePointer) $$('.dk-card__img, .cat-card__img, .pd-card__media', root).forEach((el) => {
    el.classList.add('tilt');
    listen(el, 'pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
    });
    listen(el, 'pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
}

/* ---------- Option 2 motion: staggered scroll reveals + layered parallax ---------- */
function mountMotion2(root) {
  // reveal each item of a group with a stagger counted inside its own group
  const group = (sel, kind = '', step = 0.08) => $$(sel, root).forEach((el) => {
    if (el.hasAttribute('data-reveal') || el.closest('[hidden]')) return;
    const sibs = [...el.parentElement.children].filter((c) => c.matches(sel));
    el.setAttribute('data-reveal', kind);
    el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 7) * step}s`);
  });
  group('.v2-feat', 'up');
  group('.v2-tile', 'up', 0.12);
  group('.v2-best__track .v2-card', 'scale', 0.07);
  group('.v2-grid .v2-card', 'up', 0.08);
  group('.v2-ing', 'pop', 0.09);
  group('.v2-service', 'up', 0.08);
  group('.v2-value, .v2-step', 'up', 0.1);
  group('.v2-proc__arrow', 'fade', 0.1);
  group('.v2-pdp__feats li', 'up', 0.07);
  group('.v2-ticks li', 'left', 0.08);
  group('.v2-steps li', 'left', 0.08);
  group('.v2-kb__list li', 'right', 0.08);
  group('.v2-good__row li', 'pop', 0.1);
  group('.v2-story__facts li', 'up', 0.1);
  group('.v2-collage figure', 'pop', 0.08);
  group('.v2-reach__row', 'left', 0.08);
  group('.v2-faq__item', 'up', 0.06);
  group('.v2-fgroup', 'up', 0.08);
  group('.v2-mv > div', 'up', 0.12);
  group('.v2-phero__copy > *', 'up', 0.1);
  group('.v2-pdp__info > *', 'right', 0.06);
  group('.v2-results__bar, .v2-tabs, .v2-office, .v2-map, .v2-form, .v2-cta, .v2-kb, .v2-good, .v2-review__card, .v2-astory__text', 'up', 0);
  group('.v2-astory__img', 'left', 0);
  if (reduceMotion) return;
  // layered parallax: banner photos drift, story photos float at different speeds
  const layers = [
    ...$$('.v2-phero__media img', root).map((el) => [el, 26]),
    ...$$('.v2-story__img img', root).map((el, i) => [el, i ? -34 : 14]),
    ...$$('.v2-astory__img img', root).map((el) => [el, 16]),
  ];
  layers.forEach(([el]) => el.classList.add('v2-par'));
  if (layers.length) onScroll(() => {
    const vh = innerHeight;
    for (const [el, k] of layers) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      el.style.setProperty('--py', `${(((r.top + r.height / 2) - vh / 2) / vh * -k).toFixed(1)}px`);
    }
  });
}

/* back to top, with a ring that fills as the page scrolls */
const toTop = document.createElement('button');
toTop.type = 'button'; toTop.className = 'to-top'; toTop.setAttribute('aria-label', 'Back to top');
toTop.innerHTML = '<svg class="to-top__ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/></svg><svg class="to-top__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
document.body.appendChild(toTop);
scrollFns.add(() => {
  const max = document.documentElement.scrollHeight - innerHeight;
  toTop.classList.toggle('show', scrollY > 600);
  toTop.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(3) : 0);
});
function mountMagnetic(root) {
  if (!finePointer || reduceMotion) return;
  $$('.magnetic', root).forEach((el) => {
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * 0.28}px, ${y * 0.38}px)`;
    };
    const leave = () => { el.style.transform = ''; };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
  });
}

/* ==========================================================================
   PAGES
   ========================================================================== */
/* line-art botanical illustration (thin strokes, static) */
function lineArt(seed = 1, flip = false) {
  let a = seed * 7919 + 17; const r = () => ((a = (a * 9301 + 49297) % 233280) / 233280);
  const leaf = (x, y, ang, sc) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(2)})"><path d="M0 0C16-12 18-50 0-72C-18-50-16-12 0 0Z"/><path d="M0 -4V-66"/><path d="M0 -22L9 -32M0 -36L9 -46M0 -50L7 -58M0 -22L-9 -32M0 -36L-9 -46M0 -50L-7 -58"/></g>`;
  let s = `<svg viewBox="0 0 300 640" aria-hidden="true" focusable="false"${flip ? ' style="transform:scaleX(-1)"' : ''}>`;
  for (let b = 0; b < 3; b++) {
    const x0 = 60 + b * 70 + r() * 20, bend = (r() - 0.5) * 120, top = 120 + r() * 200;
    s += `<path d="M${x0} 650Q${x0 + bend} ${(650 + top) / 2} ${x0 + bend * 0.4} ${top}"/>`;
    const n = 6 + Math.floor(r() * 4);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), u = 1 - t;
      const x = u * u * x0 + 2 * u * t * (x0 + bend) + t * t * (x0 + bend * 0.4);
      const y = u * u * 650 + 2 * u * t * ((650 + top) / 2) + t * t * top;
      s += leaf(x, y, (i % 2 ? 1 : -1) * (35 + r() * 25), 0.7 + r() * 0.5 * (1 - t * 0.5));
    }
    s += leaf(x0 + bend * 0.4, top, (r() - 0.5) * 20, 0.9);
  }
  return s + '</svg>';
}

const homeState = { i: 0, buy: 0, size: 1, timer: null, pendingScroll: null };
const SIZES = [{ n: 1, label: '1 bar' }, { n: 3, label: '3 bars' }, { n: 5, label: '5 bars' }];
const spaced = (s) => `· ${esc(s.toUpperCase())} ·`;

function heroInfo(p) {
  return `<p class="h-hero__line"><strong>${esc(p.name)}</strong> · ${esc(p.tagline)} · ${money(p.price)}</p>
    <div class="h-hero__ctas"><a class="btn magnetic" href="#/product/${p.id}">Shop ${esc(p.name)}</a>
    <a class="link-line" href="#/" data-scroll="collection">View collection ${I.arrow}</a></div>`;
}
function buyInfo() {
  const p = PRODUCTS[homeState.buy], sz = SIZES[homeState.size];
  return `<h2 class="h2">Choose <em class="serif-italic">your bar</em></h2>
    <p class="muted" style="font-size:15px;margin-bottom:22px">${esc(p.fullName)} — ${esc(p.tagline)}. ${esc(p.weight || '')} each.</p>
    <div class="buy-swatches" role="radiogroup" aria-label="Choose a bar">
      ${PRODUCTS.map((x, i) => `<button class="buy-swatch ${i === homeState.buy ? 'active' : ''}" role="radio" aria-checked="${i === homeState.buy}" data-buy="${i}"><i style="--c:${x.color}"></i>${esc(x.name)}</button>`).join('')}
    </div>
    <div class="size-options" role="radiogroup" aria-label="How many bars">
      ${SIZES.map((s, i) => `<label class="size-option ${i === homeState.size ? 'active' : ''}"><input type="radio" name="hsize" value="${i}" ${i === homeState.size ? 'checked' : ''} /><span>${s.label}</span><span class="size-option__w">${s.n * 125} g</span><span class="size-option__p">${money(p.price * s.n)}</span></label>`).join('')}
    </div>
    <div class="pdp__buy" style="margin-top:22px">${qtyControl('home', 1, 'qty--lg')}<button class="btn magnetic" data-home-add>Add to bag · ${money(p.price * sz.n)}</button></div>`;
}

function homePage() {
  homeState.i = 0;
  const p = PRODUCTS[homeState.i];
  const total = PRODUCTS.reduce((n, x) => n + x.price, 0);
  return `
  <section class="h-hero" id="hero" aria-label="Featured bars" style="--n:${PRODUCTS.length}">
   <div class="h-hero__sticky">
    <div class="h-hero__word" aria-hidden="true"><span>${esc(PRODUCTS[homeState.i].name)}</span></div>
    <div class="h-hero__stage">
      ${three ? '<canvas class="h-hero__canvas" role="img" aria-label="3D view of the featured UPRA bar. Drag to rotate."></canvas>' : `<img class="h-hero__fallback" id="heroImg" src="${img(p)}" alt="" />`}
    </div>
    <div class="h-hero__copy">
      <span class="eyebrow">Two Layers Bars · 125 g</span>
      <h1 class="h-hero__title">Pure care.<br/>Naturally luxurious.</h1>
      <p class="h-hero__lead">Experience the art of cleansing with UPRA.</p>
      <div class="h-hero__info fade-swap" id="heroInfo">${heroInfo(p)}</div>
    </div>
    <div class="h-hero__nav">
      <button class="icon-btn" data-hero="-1" aria-label="Previous bar"><svg viewBox="0 0 24 24"><path d="M20 12H5M10 6l-6 6 6 6"/></svg></button>
      <span id="heroCount">01 / 0${PRODUCTS.length}</span>
      <button class="icon-btn" data-hero="1" aria-label="Next bar">${I.arrow}</button>
    </div>
    <div class="h-hero__progress" aria-hidden="true">${PRODUCTS.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
   </div>
  </section>

  <section class="usp" aria-label="Why Upra">
    <div class="container usp__grid">
      <div class="usp__item"><span class="usp__icon">${I.form}</span><div><strong>Two Layers Bars</strong><small>Two layers in every bar</small></div></div>
      <div class="usp__item"><span class="usp__icon">${I.ritual}</span><div><strong>Kojic &amp; Niacinamide</strong><small>Plus Alpha Arbutin</small></div></div>
      <div class="usp__item"><span class="usp__icon">${I.leaf}</span><div><strong>Botanical signatures</strong><small>Saffron, Neem, Rice, Mint &amp; more</small></div></div>
      <div class="usp__item"><span class="usp__icon">${I.mood}</span><div><strong>All skin types</strong><small>125 g bathing bars</small></div></div>
    </div>
  </section>

  <!-- Hidden for now: remove the "hidden" attribute to show this section again -->
  <section class="section h-cats" aria-labelledby="cats-title" hidden>
    <div class="container cats">
      <div class="cats__intro">
        <span class="eyebrow" data-reveal>Shop by category</span>
        <h2 class="cats__title" id="cats-title" data-reveal>Three ways<br/>to begin.</h2>
        <p class="cats__text" data-reveal>Botanical, aromatic or fresh. Every bar has two layers, with Kojic Acid and Niacinamide.</p>
        <a href="#/shop" class="cats__link" data-reveal>Shop all bars ${I.arrow}</a>
      </div>
      <div class="cats__grid">
        ${CATEGORIES.map((c, k) => { const list = PRODUCTS.filter((x) => x.category === c); const lead = list[list.length - 1]; const from = Math.min(...list.map((x) => x.price)); return `<article class="cat-card" data-reveal style="--d:${k * 0.08}s">
          <a class="cat-card__img" href="#/shop?cat=${encodeURIComponent(c)}" aria-label="Shop ${esc(c)} bars"><img data-photo="${lead.id}:card" src="${photoSrc(lead, 'card')}" alt="${esc(lead.fullName)}" loading="lazy" /></a>
          <h3><a href="#/shop?cat=${encodeURIComponent(c)}">${esc(c)}</a></h3>
          <p class="cat-card__meta">${list.map((x) => esc(x.name)).join(' <i>|</i> ')}</p>
          <div class="cat-card__foot"><span>${list.length > 1 ? 'From ' : ''}${money(from)}</span>
            <a class="cat-card__go" href="#/shop?cat=${encodeURIComponent(c)}" aria-label="Shop ${esc(c)}">${I.bag}</a></div>
        </article>`; }).join('')}
      </div>
    </div>
  </section>

  <section class="section h-shop" id="collection" aria-labelledby="all-title">
    <div class="container">
      <div class="section-head"><div><span class="eyebrow" data-reveal>The Collection</span>
        <h2 class="h2" id="all-title" data-reveal>Shop all <em class="serif-italic">bars</em></h2></div>
        <a href="#/shop" class="link-line" data-reveal>View all ${I.arrow}</a></div>
      ${barCarousel()}
    </div>
  </section>

  <section class="h-nature" aria-labelledby="v2-nature">
    <div class="container">
      ${natureRow()}
    </div>
  </section>

  ${storySection('h-story')}

  <section class="section h-delivery" id="delivery" aria-label="Ordering and questions">
    <div class="container">
      <div class="order__head" data-reveal><span class="eyebrow">Ordering</span><h2 class="h2">How ordering <em class="serif-italic">works</em></h2></div>
      <ol class="order__steps">
        <li data-reveal><span class="order__num">01</span><span class="order__icon">${I.leaf}</span><strong>Pick a bar</strong><p>Choose one bar or several, and how many of each.</p></li>
        <li data-reveal style="--d:.08s"><span class="order__num">02</span><span class="order__icon">${I.bag}</span><strong>Place your order</strong><p>Check out from your bag in a few steps.</p></li>
        <li data-reveal style="--d:.16s"><span class="order__num">03</span><span class="order__icon"><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg></span><strong>Delivered to your door</strong><p>Delivery options and costs are shown at checkout.</p></li>
      </ol>
      <div class="faq2">
        <div class="faq2__intro" data-reveal>
          <h3 class="faq2__title">Questions before you order</h3>
          <p class="muted">Can’t find your answer? We’re happy to help.</p>
          <a class="btn btn--ghost btn--sm" href="#/faq">All FAQs</a>
        </div>
        <div class="faq-list faq-list--sm">${FAQS.slice(0, 5).map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
      </div>
    </div>
  </section>

  ${closingSections('h-close')}

  <section class="section h-contact" aria-labelledby="contact-title">
    <div class="container">
      <form class="join" id="joinForm" novalidate data-reveal>
        <span class="join__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg></span>
        <div class="join__text">
          <h2 id="contact-title">Join the Upra family</h2>
          <p>New bars, offers and news, straight to your inbox.</p>
        </div>
        <div class="join__field">
          <label class="sr-only" for="joinEmail">Email address</label>
          <input id="joinEmail" type="email" placeholder="Enter your email address" autocomplete="email" required />
          <button type="submit" class="join__btn">Subscribe</button>
        </div>
        <p class="join__msg" id="joinMsg" role="status"></p>
      </form>
    </div>
  </section>`;
}

function mountHome(root) {
  mountLoop(root);
  let hero = null;
  const hc = $('.h-hero__canvas', root);
  if (three && hc) { hero = new three.ShowcaseStage(hc, PRODUCTS[homeState.i], { leaves: false }); cleanups.push(() => hero.dispose()); }

  const swap = (el, html) => { el.classList.add('out'); setTimeout(() => { el.innerHTML = html; el.classList.remove('out'); mountMagnetic(el); }, 340); };
  // big name behind the bar: biggest size that still fits the banner width
  const word = $('.h-hero__word', root);
  const fitWord = () => {
    const sp = word?.firstElementChild; if (!sp) return;
    word.style.fontSize = '';
    const max = parseFloat(getComputedStyle(word).fontSize);
    const room = innerWidth * 0.8;
    if (sp.offsetWidth > room) word.style.fontSize = (max * room / sp.offsetWidth) + 'px';
  };
  const setWord = (name) => {
    const old = word?.firstElementChild; if (!word || old?.textContent === name) return;
    old.classList.add('out');
    setTimeout(() => { word.innerHTML = `<span class="in">${esc(name)}</span>`; fitWord(); requestAnimationFrame(() => word.firstElementChild?.classList.remove('in')); }, 260);
  };
  fitWord(); document.fonts?.ready.then(fitWord);
  listen(window, 'resize', fitWord);
  const goHero = (i) => {
    homeState.i = (i + PRODUCTS.length) % PRODUCTS.length;
    const p = PRODUCTS[homeState.i];
    setWord(p.name);
    hero?.setProduct(p);
    if (!hero) $('#heroImg', root).src = img(p);
    swap($('#heroInfo', root), heroInfo(p));
    $('#heroCount', root).textContent = `0${homeState.i + 1} / 0${PRODUCTS.length}`;
    $$('.h-hero__progress i', root).forEach((d, k) => d.classList.toggle('on', k === homeState.i));
  };
  const scrollToHero = (i) => goHero(i);
  listen($('#joinForm', root), 'submit', (ev) => {
    ev.preventDefault();
    const inp = $('#joinEmail', root), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value);
    $('#joinMsg', root).textContent = ok ? 'Thank you. You’re on the list (demo: connect your email provider).' : 'Please enter a valid email address.';
    $('#joinForm', root).classList.toggle('is-error', !ok);
    if (ok) inp.value = '';
  });
  // Banner stays one screen tall. While the page is at the very top, each scroll / swipe
  // moves to the next (or previous) bar; past the last bar the page scrolls on as normal.
  let heroLock = 0;
  const heroStep = (dir) => {
    if (scrollY > 2 || route.name !== '') return false;
    const next = homeState.i + dir;
    if (next < 0 || next >= PRODUCTS.length) return false;
    if (performance.now() > heroLock) { goHero(next); heroLock = performance.now() + 750; }
    return true;   // swallow the gesture while bars are changing
  };
  listen(window, 'wheel', (e) => {
    if (Math.abs(e.deltaY) < 4 || e.ctrlKey) return;
    if (heroStep(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
  });
  let touchY = null;
  listen(window, 'touchstart', (e) => { touchY = e.touches[0].clientY; });
  listen(window, 'touchmove', (e) => {
    if (touchY == null) return;
    const dy = touchY - e.touches[0].clientY;
    if (Math.abs(dy) < 30) { if (scrollY <= 2 && homeState.i < PRODUCTS.length - 1 && dy > 0) e.preventDefault(); return; }
    if (heroStep(dy > 0 ? 1 : -1)) { e.preventDefault(); touchY = null; }
  });

  const setBuy = (i) => {
    homeState.buy = i;
    const im = $('#buyImg', root); im.style.opacity = 0;
    setTimeout(() => { im.src = img(PRODUCTS[i], 'pack'); im.alt = `${PRODUCTS[i].fullName} with its pack`; im.style.opacity = 1; }, 250);
    $('#buyInfo', root).innerHTML = buyInfo(); mountMagnetic($('#buyInfo', root));
  };

  listen(root, 'click', (e) => {
    let el;
    if ((el = e.target.closest('[data-v2scroll]'))) { scrollBars(el, root); return; }
    if ((el = e.target.closest('[data-hero]'))) { scrollToHero(homeState.i + Number(el.dataset.hero)); return; }
    if ((el = e.target.closest('[data-scroll-buy]'))) { setBuy(Number(el.dataset.scrollBuy)); $('#buy', root).scrollIntoView({ behavior: 'smooth' }); return; }
    if ((el = e.target.closest('[data-buy]'))) { setBuy(Number(el.dataset.buy)); return; }
    if (e.target.closest('[data-home-add]')) {
      const q = parseInt($('[data-qty="home"] input', root).value, 10) || 1;
      addToCart(PRODUCTS[homeState.buy].id, q * SIZES[homeState.size].n); return;
    }
    if (e.target.closest('[data-add-set]')) {
      const c = state.cart.map((l) => ({ ...l }));
      PRODUCTS.forEach((p) => { const l = c.find((x) => x.id === p.id); if (l) l.qty += 1; else c.push({ id: p.id, qty: 1 }); });
      setCart(c); toast('All five bars added to your bag', 'View bag', openDrawer); return;
    }
  });
  listen(root, 'change', (e) => {
    if (e.target.name === 'hsize') { homeState.size = Number(e.target.value); $('#buyInfo', root).innerHTML = buyInfo(); mountMagnetic($('#buyInfo', root)); }
  });

  const target = homeState.pendingScroll || (route.name === 'collection' ? 'collection' : null);
  homeState.pendingScroll = null;
  if (target) setTimeout(() => $('#' + target)?.scrollIntoView({ behavior: 'smooth' }), 650);
}

/* ---------- SHOP ---------- */
const shopState = { q: '', cat: 'All', price: 'all', sort: 'featured' };
function shopPage() {
  Object.assign(shopState, { q: route.params.q || '', cat: route.params.cat || 'All' });
  return `${pageHead('', 'The Collection', 'Five Two Layers Bars, each with its own botanical signature. Search by name or ingredient.', ['Shop'])}
  <div class="toolbar"><div class="container toolbar__inner">
    <label class="field-inline">${I.search}<span class="sr-only">Search products</span><input id="shopQ" type="search" placeholder="Search" value="${esc(shopState.q)}" /></label>
    <div class="toolbar__chips" role="group" aria-label="Filter by collection">
      ${['All', ...CATEGORIES].map((c) => `<button class="chip ${shopState.cat === c ? 'active' : ''}" data-cat="${c}" aria-pressed="${shopState.cat === c}">${c}</button>`).join('')}
    </div>
    <label class="field-inline"><span class="sr-only">Price</span><select id="shopPrice">
      <option value="all">All prices</option><option value="lt350">Under ${money(200)}</option><option value="350-400">${money(200)} – ${money(250)}</option><option value="gt400">Over ${money(250)}</option></select></label>
    <label class="field-inline"><span class="sr-only">Sort</span><select id="shopSort">
      <option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name A–Z</option></select></label>
  </div></div>
  <div class="container shop-grid"><p class="result-count" id="resultCount" role="status"></p><div class="grid" id="shopGrid"></div></div>`;
}
function filterShop() {
  let list = matchProducts(shopState.q);
  if (shopState.cat !== 'All') list = list.filter((p) => p.category === shopState.cat);
  const pr = shopState.price;
  if (pr === 'lt350') list = list.filter((p) => p.price < 200);
  if (pr === '350-400') list = list.filter((p) => p.price >= 200 && p.price <= 250);
  if (pr === 'gt400') list = list.filter((p) => p.price > 250);
  const s = shopState.sort;
  if (s === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (s === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (s === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  if (s === 'featured') list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  return list;
}
function mountShop(root) {
  const grid = $('#shopGrid', root);
  const draw = () => {
    const list = filterShop();
    $('#resultCount', root).textContent = `${list.length} bar${list.length === 1 ? '' : 's'}`;
    grid.innerHTML = list.length ? list.map(card).join('') : `<div class="empty" style="grid-column:1/-1"><h3 class="h3">No bars match</h3><p class="muted">Try another mood or clear the filters.</p><button class="btn btn--ghost" id="clearFilters">Clear filters</button></div>`;
    $$('[data-reveal]', grid).forEach((el, i) => setTimeout(() => el.classList.add('in'), 40 + i * 60));
    const qs = new URLSearchParams(); if (shopState.q) qs.set('q', shopState.q); if (shopState.cat !== 'All') qs.set('cat', shopState.cat);
    history.replaceState(null, '', `#/shop${qs.toString() ? '?' + qs : ''}`);
  };
  $('#shopQ', root).addEventListener('input', (e) => { shopState.q = e.target.value; draw(); });
  $('#shopPrice', root).addEventListener('change', (e) => { shopState.price = e.target.value; draw(); });
  $('#shopSort', root).addEventListener('change', (e) => { shopState.sort = e.target.value; draw(); });
  $('#shopPrice', root).value = shopState.price; $('#shopSort', root).value = shopState.sort;
  listen(root, 'click', (e) => {
    const c = e.target.closest('[data-cat]');
    if (c) { shopState.cat = c.dataset.cat; $$('[data-cat]', root).forEach((b) => { b.classList.toggle('active', b === c); b.setAttribute('aria-pressed', b === c); }); draw(); }
    if (e.target.closest('#clearFilters')) { Object.assign(shopState, { q: '', cat: 'All', price: 'all' }); renderRoute(true); }
  });
  draw();
}

/* ---------- PRODUCT DETAIL ---------- */
function productPage() {
  const p = byId(route.params.id);
  if (!p) return notFound();
  const views = ['hero', 'pack', 'top', 'stack'];
  const related = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 3);
  const wished = state.wish.includes(p.id);
  return `<section class="pdp"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb" style="margin-bottom:26px"><a href="#/">Home</a><span>/</span><a href="#/shop">Shop</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <div class="pdp__grid">
      <div class="gallery" data-reveal="fade">
        <div class="gallery__thumbs" role="tablist" aria-label="Product images">
          ${(three ? views : ['hero']).map((v, i) => `<button class="gallery__thumb ${i === 0 ? 'active' : ''}" data-view="${v}" role="tab" aria-selected="${i === 0}" aria-label="Image ${i + 1}"><img src="${img(p, v)}" alt="" /></button>`).join('')}
          ${three ? `<button class="gallery__thumb gallery__thumb--3d" data-view="3d" role="tab" aria-selected="false" aria-label="Interactive 3D view"><span>${I.cube}360°</span></button>` : ''}
        </div>
        <div class="gallery__main" id="galleryMain"><img src="${img(p, 'hero')}" alt="${esc(p.name)} soap bar by UPRA" /></div>
      </div>
      <div class="pdp__info">
        <span class="eyebrow" data-reveal>${esc(p.category)} Collection</span>
        <h1 class="display split" data-split>${splitWords(p.name.split(' ').map((w) => [esc(w)]))}</h1>
        <p class="pdp__tagline" data-reveal>${esc(p.tagline)}</p>
        ${stars(p)}
        <p class="pdp__price" data-reveal>${money(p.price)}${p.weight ? `<small>${esc(p.weight)}</small>` : ''}<small>Inclusive of all taxes</small></p>
        <p class="pdp__desc" data-reveal>${esc(p.description)}</p>
        <div class="moods" data-reveal>${p.mood.map((m) => `<span class="mood">${esc(m)}</span>`).join('')}</div>
        <div class="pdp__buy" data-reveal id="pdpBuy">
          ${qtyControl('pdp', 1, 'qty--lg')}
          <button class="btn magnetic" data-add-qty="${p.id}" data-from="pdp">Add to Bag · ${money(p.price)}</button>
          <button class="wish-btn ${wished ? 'on' : ''}" data-wish="${p.id}" aria-pressed="${wished}" aria-label="Save to wishlist">${I.heart}</button>
        </div>
        <div class="accordion" data-reveal>
          <details><summary>Description</summary><div class="acc-body">${esc(p.description)}</div></details>
          <details><summary>How to Use</summary><div class="acc-body">Wet the bar and your hands with warm water. Work into a lather, then rinse. Between uses, rest the bar on a draining dish so it can dry.</div></details>
          ${p.infused?.length ? `<details open><summary>Infused With</summary><div class="acc-body"><ul style="margin:0;padding-left:18px">${p.infused.map((i) => `<li>${esc(i)}</li>`).join('')}</ul><p class="muted" style="margin:12px 0 0">Key ingredients as printed on the pack. Suitable for all skin types.${p.weight ? ` Net weight ${esc(p.weight)}.` : ''}</p></div></details>` : ''}
          <details><summary>Shipping &amp; Returns</summary><div class="acc-body">Delivery options and costs are shown at checkout. See <a href="#/shipping" style="text-decoration:underline">Shipping &amp; Returns</a> for details.</div></details>
        </div>
      </div>
    </div>
  </div></section>
  <section class="related"><div class="container">
    <div class="section-head"><div><span class="eyebrow" data-reveal>Pairs Well With</span><h2 class="h2 split" data-split>${splitWords([['You'], ['may'], ['also'], ['<em class="serif-italic">love</em>']])}</h2></div><a class="link-line" href="#/shop" data-reveal>Shop all ${I.arrow}</a></div>
    <div class="grid">${related.map(card).join('')}</div>
  </div></section>
  <div class="sticky-buy" id="stickyBuy"><div><strong>${esc(p.name)}</strong><span class="muted">${money(p.price)}</span></div><button class="btn btn--sm" data-add="${p.id}">Add to Bag</button></div>`;
}
function mountProduct(root) {
  const p = byId(route.params.id); if (!p) return;
  setMeta(`${p.name} — UPRA`, p.short);
  const ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'productLd';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, brand: { '@type': 'Brand', name: 'UPRA' },
    offers: { '@type': 'Offer', price: p.price, priceCurrency: STORE.currency, availability: 'https://schema.org/InStock' } });
  document.head.append(ld); cleanups.push(() => ld.remove());

  const main = $('#galleryMain', root);
  let stage = null;
  listen(root, 'click', (e) => {
    const t = e.target.closest('[data-view]');
    if (t) {
      $$('[data-view]', root).forEach((b) => { b.classList.toggle('active', b === t); b.setAttribute('aria-selected', b === t); });
      stage?.dispose(); stage = null; main.classList.remove('zoom', 'is-3d');
      if (t.dataset.view === '3d') {
        main.innerHTML = '<canvas aria-label="Interactive 3D view. Drag to rotate." role="img"></canvas><span class="showcase__hint">' + I.rotate + ' Drag to rotate</span>';
        main.classList.add('is-3d');
        stage = new three.ShowcaseStage($('canvas', main), p, { leaves: false });
      } else {
        main.innerHTML = `<img src="${img(p, t.dataset.view)}" alt="${esc(p.name)} soap bar by UPRA" />`;
      }
      return;
    }
    const m = e.target.closest('#galleryMain');
    if (m && !m.classList.contains('is-3d')) {
      const r = m.getBoundingClientRect(); const im = $('img', m);
      im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      m.classList.toggle('zoom');
    }
  });
  main.addEventListener('pointermove', (e) => {
    if (!main.classList.contains('zoom')) return;
    const r = main.getBoundingClientRect();
    $('img', main).style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  cleanups.push(() => stage?.dispose());
  const sb = $('#stickyBuy', root);
  const io = new IntersectionObserver(([en]) => sb.classList.toggle('show', !en.isIntersecting && en.boundingClientRect.top < 0));
  io.observe($('#pdpBuy', root)); cleanups.push(() => io.disconnect());
}

/* ---------- CART ---------- */
function cartPage() {
  if (!state.cart.length) return `${pageHead('', 'Your Bag', '', ['Bag'])}<div class="container"><div class="empty">${I.bag}<h2 class="h3">Your bag is empty</h2><p class="muted">Discover the collection and find a bar for every moment.</p><a class="btn" href="#/shop">Shop the Collection</a></div></div><div style="height:100px"></div>`;
  return `<section class="cart-page"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span>Bag</span></nav>
    <h1 class="display split" data-split style="font-size:clamp(48px,6vw,96px);margin:16px 0 40px">${splitWords([['Your'], ['<em class="serif-italic">Bag</em>']])}</h1>
    <div class="two-col">
      <div id="cartLines">${state.cart.map((l) => lineItem(l)).join('')}</div>
      <aside class="panel" aria-label="Order summary">
        <h2>Summary</h2>
        <div class="summary-row"><span>Subtotal (${cartCount()} item${cartCount() === 1 ? '' : 's'})</span><span>${money(cartSubtotal())}</span></div>
        <div class="summary-row"><span>Shipping</span><span class="muted">At checkout</span></div>
        <div class="divider"></div>
        <div class="summary-row summary-row--total"><span>Total</span><span>${money(cartSubtotal())}</span></div>
        <a href="#/checkout" class="btn btn--block magnetic">Secure Checkout ${I.arrow}</a>
        <a href="#/shop" class="link-line" style="justify-self:center">Continue shopping</a>
      </aside>
    </div></div></section>`;
}

/* ---------- CHECKOUT ---------- */
function field(id, label, { type = 'text', full = false, auto = '', req = true, err = 'Please fill this in.' } = {}) {
  return `<div class="field ${full ? 'full' : ''}"><input id="${id}" name="${id}" type="${type}" placeholder=" " ${auto ? `autocomplete="${auto}"` : ''} ${req ? 'required' : ''} /><label for="${id}">${label}</label><div class="err">${err}</div></div>`;
}
function checkoutPage() {
  if (!state.cart.length) return cartPage();
  const ship = STORE.shipping;
  return `<section class="checkout"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/cart">Bag</a><span>/</span><span>Checkout</span></nav>
    <h1 class="display" style="font-size:clamp(48px,6vw,96px);margin:16px 0 44px">Checkout</h1>
    <div class="two-col">
      <form id="checkoutForm" novalidate>
        <div class="form-section"><h2><span>01</span>Contact</h2><div class="form-grid">
          ${field('email', 'Email address', { type: 'email', full: true, auto: 'email', err: 'Please enter a valid email address.' })}
          ${field('phone', 'Phone number', { type: 'tel', full: true, auto: 'tel', err: 'Please enter a phone number.' })}
        </div></div>
        <div class="form-section"><h2><span>02</span>Delivery</h2><div class="form-grid">
          ${field('first', 'First name', { auto: 'given-name' })}${field('last', 'Last name', { auto: 'family-name' })}
          ${field('address', 'Address', { full: true, auto: 'address-line1' })}
          ${field('address2', 'Apartment, suite (optional)', { full: true, auto: 'address-line2', req: false })}
          ${field('city', 'City', { auto: 'address-level2' })}${field('region', 'State / Region', { auto: 'address-level1' })}
          ${field('postal', 'Postal code', { auto: 'postal-code' })}
          <div class="field"><select id="country" name="country" autocomplete="country-name"><option>India</option><option>United Arab Emirates</option><option>United Kingdom</option><option>United States</option><option>Other</option></select><label for="country">Country</label></div>
        </div></div>
        <div class="form-section"><h2><span>03</span>Shipping</h2><div class="options">
          <label class="option"><input type="radio" name="ship" value="standard" checked /> <span>Standard delivery</span><span>${ship.standard ? money(ship.standard) : 'Free'}</span></label>
          <label class="option"><input type="radio" name="ship" value="express" /> <span>Express delivery</span><span>${money(ship.express)}</span></label>
        </div></div>
        <div class="form-section"><h2><span>04</span>Payment</h2><div class="options">
          <label class="option"><input type="radio" name="pay" value="card" checked /> <span>Credit / Debit card</span><span></span></label>
          <label class="option"><input type="radio" name="pay" value="upi" /> <span>UPI</span><span></span></label>
          <label class="option"><input type="radio" name="pay" value="cod" /> <span>Cash on delivery</span><span></span></label>
        </div>
        <p class="note" style="margin-top:16px">Demo checkout: no payment is taken. Connect your payment provider here before going live.</p></div>
        <button class="btn btn--block magnetic" type="submit" id="placeOrder">Place Order · <span id="payTotal"></span></button>
      </form>
      <aside class="panel" aria-label="Order summary"><h2>Your Order</h2>
        ${state.cart.map((l) => { const p = byId(l.id); return `<div class="mini-item"><div class="mini-item__img"><img src="${img(p)}" alt="" /><b>${l.qty}</b></div><div><strong>${esc(p.name)}</strong><div class="muted">${esc(p.tagline)}</div></div><span>${money(p.price * l.qty)}</span></div>`; }).join('')}
        <div class="divider"></div>
        <div class="summary-row"><span>Subtotal</span><span>${money(cartSubtotal())}</span></div>
        <div class="summary-row"><span>Shipping</span><span id="shipCost"></span></div>
        <div class="divider"></div>
        <div class="summary-row summary-row--total"><span>Total</span><span id="orderTotal"></span></div>
      </aside>
    </div></div></section>`;
}
function mountCheckout(root) {
  const form = $('#checkoutForm', root); if (!form) return;
  const update = () => {
    const s = STORE.shipping[form.ship.value] || 0;
    $('#shipCost', root).textContent = s ? money(s) : 'Free';
    $('#orderTotal', root).textContent = money(cartSubtotal() + s);
    $('#payTotal', root).textContent = money(cartSubtotal() + s);
  };
  form.addEventListener('change', update); update();
  const valid = (el) => {
    const ok = el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value) : el.type === 'tel' ? el.value.replace(/\D/g, '').length >= 7 : el.value.trim().length > 0;
    el.closest('.field').classList.toggle('invalid', !ok); return ok;
  };
  $$('input[required]', form).forEach((el) => {
    el.addEventListener('blur', () => el.value && valid(el));
    el.addEventListener('input', () => el.closest('.field').classList.contains('invalid') && valid(el));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('input[required]', form).filter((el) => !valid(el));
    if (bad.length) { bad[0].focus(); toast('Please complete the highlighted fields'); return; }
    const order = { no: 'UP' + Date.now().toString(36).toUpperCase().slice(-6), name: form.first.value, email: form.email.value,
      items: state.cart, total: cartSubtotal() + (STORE.shipping[form.ship.value] || 0) };
    sessionStorage.setItem('upra.lastOrder', JSON.stringify(order));
    location.hash = `#/order/${order.no}`;
    setCart([]);
  });
}
function orderPage() {
  const o = JSON.parse(sessionStorage.getItem('upra.lastOrder') || 'null');
  if (!o || o.no !== route.params.id) return notFound();
  return `<section class="success"><div class="success__mark"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <span class="eyebrow">Order ${esc(o.no)}</span>
    <h1 class="display" style="font-size:clamp(46px,6vw,92px)">Thank you, <em class="serif-italic">${esc(o.name)}.</em></h1>
    <p class="lede" style="text-align:center">Your order of ${o.items.reduce((n, l) => n + l.qty, 0)} bar(s), totalling ${money(o.total)}, has been placed. (Demo: no payment taken and no email sent.)</p>
    <a href="#/shop" class="btn">Continue Shopping</a></section>`;
}

/* ---------- WISHLIST ---------- */
function wishlistPage() {
  const list = state.wish.map(byId).filter(Boolean);
  return `${pageHead('', 'Wishlist', list.length ? 'The bars you have saved for later.' : '', ['Wishlist'])}
  <div class="container shop-grid">${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty">${I.heart}<h2 class="h3">Nothing saved yet</h2><p class="muted">Tap the heart on any bar to keep it here.</p><a class="btn" href="#/shop">Explore the Collection</a></div>`}</div>`;
}

/* ---------- INFO PAGES ---------- */
const ph = (t) => `<p class="placeholder">${t}</p>`;
function aboutPage() {
  return `${pageHead('', 'Our Story', 'Beauty in every bar.', ['About'])}
  <div class="container"><div class="about-hero">
    <img ${shotSrc('story')} alt="An UPRA bar in its paper sleeve" data-reveal="fade" style="background:var(--beige)" />
    <div class="prose" style="padding:0">
      <h2 data-reveal>A thoughtful approach to everyday cleansing</h2>
      <p data-reveal>UPRA began with a simple belief: the smallest daily rituals deserve real care. A bar of soap is something you hold every day, so it should feel good in the hand, look beautiful by the basin and bring a moment of calm.</p>
      <p data-reveal>The collection has five Two Layers Bars: De-Tan, Amber Oud, Neem-Tulsi, Rice Potato and Coolaqua. Each pairs Kojic Acid, Niacinamide and Alpha Arbutin with its own botanicals, and every bar is labelled suitable for all skin types.</p>
      <div data-reveal>${ph('Add UPRA’s founding story, where the bars are made and verified details about the ingredients and process here.')}</div>
    </div></div></div>`;
}
function contactPage() {
  return `${pageHead('', 'Contact', 'We would love to hear from you.', ['Contact'])}
  <div class="container"><div class="two-col" style="padding-bottom:120px">
    <form id="contactForm" novalidate><div class="form-grid">
      ${field('cname', 'Your name')}${field('cemail', 'Email address', { type: 'email', err: 'Please enter a valid email address.' })}
      <div class="field full"><textarea id="cmsg" placeholder=" " required></textarea><label for="cmsg">Message</label><div class="err">Please write a message.</div></div>
    </div><button class="btn magnetic" style="margin-top:20px" type="submit">Send Message ${I.arrow}</button><p class="muted" id="contactMsg" role="status" style="margin-top:14px"></p></form>
    <aside class="panel"><h2>Get in touch</h2><p class="muted">Email<br/><a href="mailto:${SOCIAL.email}" style="font-size:18px;color:var(--choc)">${SOCIAL.email}</a></p>${ph('Add phone number, address and opening hours.')}</aside>
  </div></div>`;
}
function faqPage() {
  return `${pageHead('', 'FAQs', 'Answers to common questions.', ['FAQs'])}
  <div class="container prose"><div class="faq-list">${FAQS.map((f) => `<details data-reveal><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div>`;
}
function shippingPage() {
  return `${pageHead('', 'Shipping & Returns', '', ['Shipping & Returns'])}
  <div class="container prose"><h2>Shipping</h2>${ph('Add delivery regions, timelines and costs here.')}<h2>Returns</h2>${ph('Add your returns and exchange policy here.')}</div>`;
}
function privacyPage() {
  return `${pageHead('', 'Privacy Policy', '', ['Privacy'])}
  <div class="container prose"><p>This store keeps your bag and wishlist in your own browser (local storage) so they are there when you come back. Nothing is sent to a server by this demo.</p>${ph('Replace with UPRA’s full privacy policy before launch.')}</div>`;
}
function notFound() {
  return `<section class="success"><span class="eyebrow">404</span><h1 class="display" style="font-size:clamp(46px,6vw,92px)">Page not <em class="serif-italic">found</em></h1><a href="#/" class="btn">Back to Home</a></section>`;
}
function mountContact(root) {
  const f = $('#contactForm', root); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const els = [f.cname, f.cemail, f.cmsg];
    let ok = true;
    els.forEach((el) => { const v = el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value) : el.value.trim(); el.closest('.field').classList.toggle('invalid', !v); if (!v) ok = false; });
    if (!ok) return;
    f.reset(); $('#contactMsg', root).textContent = 'Thank you. Your message is ready to send once a contact service is connected (demo).';
  });
}

/* ==========================================================================
   ROUTER
   ========================================================================== */

/* ==========================================================================
   HOMEPAGE — OPTION 2 (#/home-2): green & cream layout from the brand mock-up
   ========================================================================== */
const V2 = {
  feats: [
    { t: 'Two Layers', s: 'Bathing Bars', ic: '<path d="M4 9.5c0-2 1.6-3.5 3.5-3.5h9C18.4 6 20 7.5 20 9.5V11H4z"/><path d="M4 11h16v3.5c0 2-1.6 3.5-3.5 3.5h-9C5.6 18 4 16.5 4 14.5z"/>' },
    { t: 'Kojic &', s: 'Niacinamide', ic: '<path d="M12 3.5s6 6.6 6 10.6a6 6 0 0 1-12 0c0-4 6-10.6 6-10.6z"/>' },
    { t: 'With Alpha', s: 'Arbutin', ic: '<path d="M12 20v-7"/><path d="M12 13c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7z"/><path d="M12 13c4.5 0 7-2.5 7-7-4.5 0-7 2.5-7 7z"/>' },
    { t: 'Botanical', s: 'Signatures', ic: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>' },
    { t: 'Suitable for', s: 'All Skin Types', ic: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>' },
  ],
  nature: [
    { n: 'Saffron & Sandalwood', s: 'In De-Tan', c: '#f2a33a', img: 'saffron-sandalwood', ic: '<path d="M12 4v16M5 9l7 3 7-3M6 15l6-3 6 3"/>' },
    { n: 'Oud', s: 'In Amber Oud', c: '#7a3b2e', img: 'oud', ic: '<path d="M8 20h8M10 20V9h4v11M9 9h6l-1-4h-4z"/>' },
    { n: 'Neem & Tulsi', s: 'In Neem-Tulsi', c: '#5a9a2a', img: 'neem-tulsi', ic: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>' },
    { n: 'Rice & Potato', s: 'In Rice Potato', c: '#c9b47a', img: 'rice-potato', ic: '<ellipse cx="12" cy="12" rx="4" ry="7.5"/><path d="M12 5v14"/>' },
    { n: 'Menthol & Mint', s: 'In Coolaqua', c: '#3fa7b5', img: 'menthol-mint', ic: '<path d="M12 20v-6"/><path d="M12 14c-4 0-6.5-2.5-6.5-6.5C9.5 7.5 12 10 12 14z"/><path d="M12 14c4 0 6.5-2.5 6.5-6.5-4 0-6.5 2.5-6.5 6.5z"/>' },
  ],
  services: [
    { t: 'Free Shipping', s: 'Above ₹499', href: '#/shipping', ic: '<path d="M1.8 6.5h11.7v9.8H1.8z"/><path d="M13.5 9.6h4.3l3.4 3.7v3h-7.7"/><circle cx="6" cy="17.6" r="1.9"/><circle cx="17.2" cy="17.6" r="1.9"/>' },
    { t: 'Secure Payments', s: '100% Safe & Secure', href: '#/faq', ic: '<path d="M12 2.8l7.6 3v5.6c0 4.7-3.2 8.3-7.6 9.8-4.4-1.5-7.6-5.1-7.6-9.8V5.8z"/><path d="M8.4 12.1l2.6 2.6 4.7-5.1"/>' },
    { t: 'Easy Returns', s: 'Hassle-free', href: '#/shipping', ic: '<path d="M19.6 9.4A8 8 0 0 0 5.2 7.2"/><path d="M4.4 14.6a8 8 0 0 0 14.4 2.2"/><path d="M4.8 3.4v4.3h4.3"/><path d="M19.2 20.6v-4.3h-4.3"/>' },
    { t: 'Customer Support', s: 'Mon – Sat, 10 AM – 6 PM', href: '#/contact', ic: '<path d="M4.4 13.2v-1.7a7.6 7.6 0 0 1 15.2 0v1.7"/><rect x="2.8" y="12.6" width="4.2" height="6.2" rx="1.7"/><rect x="17" y="12.6" width="4.2" height="6.2" rx="1.7"/><path d="M19.1 18.8c0 1.6-1.7 2.6-4.1 2.6h-2.2"/>' },
  ],
};
const V2_LEAVES = `<svg class="v2-loop__leaves" viewBox="0 0 170 130" aria-hidden="true"><defs><linearGradient id="v2lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f9f3a"/><stop offset="1" stop-color="#1f5212"/></linearGradient><linearGradient id="v2lf2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ab651"/><stop offset="1" stop-color="#2c6a1a"/></linearGradient></defs>
  <g transform="translate(10 -4) rotate(-62)"><path d="M0 0C26 10 34 46 0 92C-34 46-26 10 0 0Z" fill="url(#v2lf)"/><path d="M0 4V88M0 26l13-9M0 44l16-10M0 62l14-9M0 26l-13-9M0 44l-16-10M0 62l-14-9" stroke="#bfe39f" stroke-width="1" fill="none" opacity=".55"/></g>
  <g transform="translate(4 0) rotate(-22)"><path d="M0 0C20 8 27 38 0 74C-27 38-20 8 0 0Z" fill="url(#v2lf2)"/><path d="M0 4V70M0 22l10-7M0 38l12-8M0 54l10-7M0 22l-10-7M0 38l-12-8M0 54l-10-7" stroke="#d6f0bd" stroke-width="1" fill="none" opacity=".5"/></g>
  <g transform="translate(24 -2) rotate(-96)"><path d="M0 0C15 6 20 28 0 56C-20 28-15 6 0 0Z" fill="url(#v2lf)" opacity=".9"/><path d="M0 4V52M0 18l8-6M0 32l9-6M0 18l-8-6M0 32l-9-6" stroke="#bfe39f" stroke-width=".9" fill="none" opacity=".5"/></g>
</svg>`;
const v2svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const v2Title = (t, id) => `<div class="v2-title" data-reveal><span></span><h2 id="${id}">${t}</h2><span></span></div>`;
function v2Slide(p) {
  return `<span class="v2-hero__eyebrow">Two Layers Bathing Bars</span>
    <h1 class="v2-hero__title">Pure Care,<br/>Naturally Luxurious.</h1>
    <p class="v2-hero__lead">Experience the art of cleansing with UPRA. Every 125 g bar has two layers, with Kojic Acid and Niacinamide.</p>
    <p class="v2-hero__bar"><b style="--c:${p.color}"></b><strong>${esc(p.name)}</strong> · ${esc(p.tagline)} · ${money(p.price)}</p>
    <div class="v2-hero__ctas"><a href="#/product/${p.id}" class="v2-btn">Shop Now ${I.arrow}</a><button class="v2-btn v2-btn--ghost" data-add="${p.id}">${I.bag} Add to Cart</button></div>`;
}
// Review card, "Stay in the Loop" and service strip, shared by both homepages (cls adds the Option 1 colours)
const closingSections = (cls = '') => `<section class="v2-sec v2-review ${cls}" aria-label="Reviews">
    <div class="container">
      <div class="v2-review__card" data-reveal>
        <span class="v2-review__mark" aria-hidden="true">“</span>
        <div><h3>Tried an UPRA bar?</h3><p>We’d love to hear how it felt. Share your experience and it could be featured here.</p></div>
        <a href="#/contact" class="${cls ? 'btn btn--ghost' : 'v2-btn v2-btn--ghost'}">Share Your Review ${I.arrow}</a>
      </div>
    </div>
  </section>

  <section class="v2-loop ${cls}" aria-labelledby="v2-loop">
    <div class="container">
      <form class="v2-loop__band" id="v2Join" novalidate data-reveal>
        ${V2_LEAVES}
        <span class="v2-loop__ic">${v2svg('<rect x="2.6" y="5" width="18.8" height="14" rx="1.6"/><path d="M3.2 6.2l8.8 6.9 8.8-6.9"/>')}</span>
        <div><h2 id="v2-loop">Stay in the Loop</h2><p>Get updates on new launches, special offers and more.</p></div>
        <div class="v2-loop__field"><label class="sr-only" for="v2Email">Email address</label><input id="v2Email" type="email" placeholder="Enter your email address" autocomplete="email" required /><button type="submit">Subscribe ${I.arrow}</button></div>
        <p class="v2-loop__msg" id="v2Msg" role="status"></p>
      </form>
    </div>
  </section>

  <section class="v2-services ${cls}" aria-label="Shopping with UPRA">
    <div class="container v2-services__row">${V2.services.map((s) => `<a class="v2-service" href="${s.href}">${v2svg(s.ic)}<span><strong>${s.t}</strong><small>${s.s}</small></span></a>`).join('')}</div>
  </section>`;
function mountLoop(root) {
  listen($('#v2Join', root), 'submit', (ev) => {
    ev.preventDefault();
    const inp = $('#v2Email', root), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value);
    $('#v2Msg', root).textContent = ok ? 'Thank you. You’re on the list (demo: connect your email provider).' : 'Please enter a valid email address.';
    $('#v2Join', root).classList.toggle('is-error', !ok);
    if (ok) inp.value = '';
  });
}
// "Our Story" with two photos, shared by both homepages (cls adds the Option 1 colours)
const storySection = (cls = '') => `<section class="v2-story ${cls}" aria-labelledby="v2-story">
    <div class="container v2-story__grid">
      <div class="v2-story__img" data-reveal="left">
        <img data-photo="neem-tulsi:card" src="${photoSrc(PRODUCTS[2], 'card')}" alt="Neem-Tulsi bathing bar" loading="lazy" />
        <img data-photo="de-tan:card" src="${photoSrc(PRODUCTS[0], 'card')}" alt="De-Tan bathing bar" loading="lazy" />
      </div>
      <div class="v2-story__text" data-reveal>
        <span class="v2-eyebrow">Our Story</span>
        <h2 id="v2-story">More Than a Soap,<br/>an Everyday Ritual.</h2>
        <p>UPRA began with a simple belief: the smallest daily rituals deserve real care. Five Two Layers Bars, each infused with Kojic Acid, Niacinamide and Alpha Arbutin, and each with its own botanical signature.</p>
        <ul class="v2-story__facts">
          <li>${v2svg('<path d="M4 9.5c0-2 1.6-3.5 3.5-3.5h9C18.4 6 20 7.5 20 9.5V11H4z"/><path d="M4 11h16v3.5c0 2-1.6 3.5-3.5 3.5h-9C5.6 18 4 16.5 4 14.5z"/>')}<span><strong>Two Layers</strong><small>in every bar</small></span></li>
          <li>${v2svg('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>')}<span><strong>5 Bars</strong><small>5 botanical signatures</small></span></li>
          <li>${v2svg('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>')}<span><strong>All Skin Types</strong><small>125 g each</small></span></li>
        </ul>
        <a href="#/about" class="${cls ? 'btn magnetic pd-card__add' : 'v2-btn'}">Know More ${I.arrow}</a>
      </div>
    </div>
  </section>`;
// "Powered by Nature": title and five ingredient circles, shared by both homepages
const natureRow = () => `${v2Title('Powered by Nature', 'v2-nature')}
      <div class="v2-nature__row">${V2.nature.map((n, i) => `<div class="v2-ing" data-reveal style="--d:${i * 0.07}s"><span class="v2-ing__ic v2-ing__ic--img" style="--c:${n.c}"><img src="assets/ingredients/${n.img}.svg" alt="${n.n}" loading="lazy" width="200" height="200" /></span><strong>${n.n}</strong><small>${n.s}</small></div>`).join('')}</div>`;
// product cards in a side-scrolling row, shared by both homepages
function barCarousel() {
  return `<div class="v2-carousel">
        <button class="v2-arrow v2-arrow--l" data-v2scroll="-1" aria-label="Scroll back">${I.arrow}</button>
        <div class="v2-best__track" id="v2Track">${PRODUCTS.map((x, i) => `<article class="v2-card" data-reveal style="--d:${i * 0.06}s">
          <a class="v2-card__img v2-card__img--photo" href="#/product/${x.id}" aria-label="View ${esc(x.fullName)}"><img src="assets/collection/${x.id}.webp" alt="${esc(x.fullName)} with its ingredients" loading="lazy" decoding="async" width="1671" height="941" /></a>
          <button class="v2-card__wish ${state.wish.includes(x.id) ? 'on' : ''}" data-wish="${x.id}" aria-pressed="${state.wish.includes(x.id)}" aria-label="Save ${esc(x.name)} to wishlist">${I.heart}</button>
          <h3><a href="#/product/${x.id}">${esc(x.name)} Bathing Bar</a></h3>
          <p>${esc(x.tagline)} · ${esc(x.weight)}</p>
          <div class="v2-card__buy"><strong class="v2-card__price">${money(x.price)}</strong>
          <button class="v2-btn v2-btn--sm" data-add="${x.id}" aria-label="Add ${esc(x.name)} to cart">${I.bag} Add to Cart</button></div>
        </article>`).join('')}</div>
        <button class="v2-arrow v2-arrow--r" data-v2scroll="1" aria-label="Scroll forward">${I.arrow}</button>
      </div>`;
}
function scrollBars(el, root) {
  const t = $('#v2Track', root);
  t.scrollBy({ left: +el.dataset.v2scroll * (t.firstElementChild.offsetWidth + 20), behavior: 'smooth' });
}
function homePage2() {
  return `
  <section class="v2-hero v2-hero--photo" aria-labelledby="v2-hero-title">
    <div class="v2-hero__frame">
      <img class="v2-hero__bg" src="assets/hero-option2.webp" alt="The five UPRA bathing bars on stone slabs" width="1774" height="887" fetchpriority="high" />
      <div class="container v2-hero__inner">
        <div class="v2-hero__copy" data-reveal="left">
          <span class="v2-hero__eyebrow">Two Layers Bathing Bars</span>
          <h1 class="v2-hero__title" id="v2-hero-title">Pure Care,<br/>Naturally Luxurious.</h1>
          <p class="v2-hero__lead">Five 125 g bars, each with two layers, Kojic Acid, Niacinamide and Alpha Arbutin, and its own botanical signature.</p>
          <div class="v2-hero__ctas"><a href="#/shop" class="v2-btn">Shop Now ${I.arrow}</a><a href="#/about" class="v2-btn v2-btn--ghost">Our Story ${I.arrow}</a></div>
        </div>
      </div>
    </div>
  </section>

  <section class="v2-feats" aria-label="What’s in every bar">
    <div class="container v2-feats__row">${V2.feats.map((f, i) => `<div class="v2-feat" data-reveal style="--d:${i * 0.06}s">${v2svg(f.ic)}<span>${f.t}<br/>${f.s}</span></div>`).join('')}</div>
  </section>

  <section class="v2-sec v2-range" aria-labelledby="v2-range">
    <div class="container">
      ${v2Title('Shop by Range', 'v2-range')}
      <div class="v2-range__row">${['Aromatic', 'Botanical', 'Fresh'].filter((c) => CATEGORIES.includes(c)).map((c, i) => { const items = PRODUCTS.filter((x) => x.category === c); return `<a class="v2-tile" href="#/shop?cat=${encodeURIComponent(c)}" data-reveal style="--d:${i * 0.08}s" aria-label="Shop ${esc(c)} bars">
        <span class="v2-tile__img" style="--n:${items.length}">${items.map((x) => `<img data-photo="${x.id}:card" src="${photoSrc(x, 'card')}" alt="" loading="lazy" />`).join('')}</span>
        <span class="v2-tile__body"><span><strong>${esc(c)}</strong><small>${items.map((x) => esc(x.name)).join(' · ')}</small></span><em>${items.length} ${items.length === 1 ? 'bar' : 'bars'} ${I.arrow}</em></span></a>`; }).join('')}</div>
    </div>
  </section>

  <section class="v2-sec v2-best" aria-labelledby="v2-best">
    <div class="container">
      ${v2Title('Our Collection', 'v2-best')}
      ${barCarousel()}
    </div>
  </section>

  ${storySection()}

  <section class="v2-sec v2-nature" aria-labelledby="v2-nature">
    <div class="container">
      ${natureRow()}
    </div>
  </section>

  ${closingSections()}`;
}
function mountHome2(root) {
  homeState.v2 = homeState.v2 || 0;

  const go = (i) => {
    homeState.v2 = (i + PRODUCTS.length) % PRODUCTS.length;
    const p = PRODUCTS[homeState.v2];
    const im = $('#v2Img', root);
    if (im) im.classList.add('out');
    if (im) setTimeout(() => { im.dataset.photo = `${p.id}:pack`; im.src = photoSrc(p, 'pack'); im.alt = p.fullName; im.classList.remove('out'); ensurePhoto(p, 'pack'); }, 300);
    swap($('#v2Copy', root), v2Slide(p));
    $$('[data-v2go]', root).forEach((d, k) => d.classList.toggle('on', k === homeState.v2));
  };
  const swap = (el, html) => { el.classList.add('out'); setTimeout(() => { el.innerHTML = html; el.classList.remove('out'); }, 300); };
  listen(root, 'click', (e) => {
    let el;
    if ((el = e.target.closest('[data-v2]'))) go(homeState.v2 + +el.dataset.v2);
    else if ((el = e.target.closest('[data-v2go]'))) go(+el.dataset.v2go);
    else if ((el = e.target.closest('[data-v2scroll]'))) scrollBars(el, root);
  });
  mountLoop(root);
  // render every pack photo for the slider in the background
  (async () => { for (const p of PRODUCTS) await ensurePhoto(p, 'pack'); })();
}

/* ==========================================================================
   OPTION 2 — Products, About and Contact pages (green & cream design)
   ========================================================================== */
const v2Ico = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  gem: '<path d="M6.5 4h11l3.5 5-9 11-9-11z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5 18.6A1.6 1.6 0 0 0 6.4 21h11.2a1.6 1.6 0 0 0 1.4-2.4L13.5 9.5v-6"/><path d="M7.4 15h9.2"/>',
  heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
  layers: '<path d="M4 9.5c0-2 1.6-3.5 3.5-3.5h9C18.4 6 20 7.5 20 9.5V11H4z"/><path d="M4 11h16v3.5c0 2-1.6 3.5-3.5 3.5h-9C5.6 18 4 16.5 4 14.5z"/>',
  drop: '<path d="M12 3.5s6 6.6 6 10.6a6 6 0 0 1-12 0c0-4 6-10.6 6-10.6z"/>',
  sprout: '<path d="M12 20v-7"/><path d="M12 13c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7z"/><path d="M12 13c4.5 0 7-2.5 7-7-4.5 0-7 2.5-7 7z"/>',
  bag: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 9.5h19M6 15h4"/>',
  truck: '<path d="M1.8 6.5h11.7v9.8H1.8z"/><path d="M13.5 9.6h4.3l3.4 3.7v3h-7.7"/><circle cx="6" cy="17.6" r="1.9"/><circle cx="17.2" cy="17.6" r="1.9"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.2c1.8 2 5.2 2 7 0M9 9.8h.01M15 9.8h.01"/>',
  phone: '<path d="M5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6.5 6.5l1.4-2.3 4.6 1.8V19a1.5 1.5 0 0 1-1.6 1.5C10.4 20 4 13.6 3.5 5.1A1.5 1.5 0 0 1 5 3.5z"/>',
  mail: '<rect x="2.6" y="5" width="18.8" height="14" rx="1.6"/><path d="M3.2 6.2l8.8 6.9 8.8-6.9"/>',
  chat: '<path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 9.2c.3 2.3 2.4 4.6 5.6 5.4l.9-1.4-1.7-.9-.8.8c-1-.4-2-1.4-2.4-2.4l.8-.8-.9-1.7z"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  send: '<path d="M21 3.5 10.5 13.8M21 3.5l-6.5 17-4-6.7-6.9-4z"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.8v3.4h3.4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/><path d="M12 12l7-7M16 5h3v3"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  arrowR: '<path d="M4 12h15M14 6.5l5.5 5.5-5.5 5.5"/>',
};
const v2i = (k) => v2svg(v2Ico[k]);
const v2Sig = (p) => (BOTANICALS.find((b) => b.product === p.id) || {}).name || p.tagline;
const v2Placeholder = (t) => `<em class="v2-tbd">${t}</em>`;

/* page banner: copy on the left, product photo fading in from the right */
function v2PageHero({ eyebrow, crumb, title, text, cta = '', imgs }) {
  return `<section class="v2-phero">
    <div class="v2-hero__leaves" aria-hidden="true"></div>
    <div class="container v2-phero__grid">
      <div class="v2-phero__copy" data-reveal>
        ${crumb ? `<nav class="v2-crumbs" aria-label="Breadcrumb"><a href="#/">${v2i('home')} Home</a><span aria-hidden="true">›</span><span aria-current="page">${crumb}</span></nav>` : `<span class="v2-eyebrow">${eyebrow}</span>`}
        <h1>${title}</h1>
        <p>${text}</p>
        ${cta}
      </div>
    </div>
    <div class="v2-phero__media" style="--n:${imgs.length}" aria-hidden="true">${imgs.map((x) => (typeof x === 'string' ? `<img src="${x}" alt="" />` : `<img data-photo="${x[0].id}:${x[1]}" src="${photoSrc(x[0], x[1])}" alt="" />`)).join('')}</div>
  </section>`;
}
/* Option 1 page banner: photo, light black shade, centred breadcrumb and heading (Products, About, Contact) */
const s1Wide = '<picture><source media="(min-width: 768px)" srcset="assets/banner-products-wide.webp" width="2000" height="654" /><img src="assets/banner-products.webp" alt="The five UPRA bathing bars with rice, mint, saffron and sandalwood" width="1672" height="941" fetchpriority="high" /></picture>';
const s1Banner = (crumb, title, media = s1Wide, cls = '') => `<section class="s1-banner${cls}">
    ${media}
    <div class="container"><div class="s1-banner__copy" data-reveal>
      <nav class="s1-crumb" aria-label="Breadcrumb"><a href="#/">Home</a>${I.arrow}<span aria-current="page">${crumb}</span></nav>
      <h1>${title}</h1>
    </div></div>
  </section>`;
const v2Strip = (items, label) => `<section class="v2-strip" aria-label="${label}"><div class="container"><div class="v2-services__row">${items.map((s) => `<a class="v2-service" href="${s.href}">${v2svg(s.ic)}<span><strong>${s.t}</strong><small>${s.s}</small></span></a>`).join('')}</div></div></section>`;
const V2_FACTS = [
  { t: 'Two Layers Bars', s: 'As printed on every pack', href: '#/about', ic: v2Ico.layers },
  { t: 'Kojic & Niacinamide', s: 'Infused in every bar', href: '#/faq', ic: v2Ico.drop },
  { t: 'Alpha Arbutin', s: 'Infused in every bar', href: '#/faq', ic: v2Ico.sprout },
  { t: 'All Skin Types', s: 'Labelled on every pack', href: '#/faq', ic: v2Ico.heart },
];

/* ---------- PRODUCTS (shop) ---------- */
const shop2 = { cats: [], sigs: [], lo: 0, hi: 0, sort: 'featured', q: '' };
const v2PriceMin = () => Math.min(...PRODUCTS.map((p) => p.price));
const v2PriceMax = () => Math.max(...PRODUCTS.map((p) => p.price));
function v2Card(p) {
  return `<article class="v2-card v2-pop">
    <a class="v2-card__img v2-card__img--photo" href="#/product/${p.id}" aria-label="View ${esc(p.fullName)}"><img src="assets/collection/${p.id}.webp" alt="${esc(p.fullName)} with its ingredients" loading="lazy" decoding="async" width="1671" height="941" /></a>
    <button class="v2-card__wish ${state.wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-pressed="${state.wish.includes(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${I.heart}</button>
    <h3><a href="#/product/${p.id}">${esc(p.fullName)}</a></h3>
    <p>${esc(v2Sig(p))} · ${esc(p.weight)}</p>
    <div class="v2-card__buy"><strong class="v2-card__price">${money(p.price)}</strong>
      <button class="v2-btn v2-btn--sm" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart">${v2svg('<path d="M1.8 3.6h2.9l2.6 11.3h10.4l2.3-8H6"/><circle cx="9.2" cy="19.2" r="1.5"/><circle cx="16.8" cy="19.2" r="1.5"/>')} Add to Cart</button></div>
  </article>`;
}
function shopPage2() {
  const cats = ['Aromatic', 'Botanical', 'Fresh'].filter((c) => CATEGORIES.includes(c));
  const lo = v2PriceMin(), hi = v2PriceMax();
  const p = route.params;
  Object.assign(shop2, { cats: p.cat && cats.includes(p.cat) ? [p.cat] : [], sigs: [], lo, hi, sort: 'featured', q: p.q || '' });
  const check = (attr, val, label, n, on) => `<label class="v2-check"><input type="checkbox" ${attr}="${esc(val)}" ${on ? 'checked' : ''} /><span>${esc(label)} <small>(${n})</small></span></label>`;
  return `${v2PageHero({ crumb: 'Shop', title: 'Our Soap Collection', text: 'Five Two Layers bathing bars, each with Kojic Acid, Niacinamide and its own botanical signature.', imgs: [[PRODUCTS[2], 'card'], [PRODUCTS[0], 'card']] })}
  <section class="v2-sec"><div class="container v2-shop">
    <aside class="v2-filter" aria-label="Filters">
      <h2>Filter By</h2>
      <details class="v2-fgroup" open><summary>Category</summary>
        ${check('data-fall', 'all', 'All Soaps', PRODUCTS.length, !shop2.cats.length)}
        ${cats.map((c) => check('data-fcat', c, `${c} Soaps`, PRODUCTS.filter((x) => x.category === c).length, shop2.cats.includes(c))).join('')}
      </details>
      <details class="v2-fgroup" open><summary>Botanical Signature</summary>
        ${PRODUCTS.map((x) => check('data-fsig', v2Sig(x), v2Sig(x), 1, false)).join('')}
      </details>
      <details class="v2-fgroup" open><summary>Price Range</summary>
        <div class="v2-range2" ${lo === hi ? 'data-flat' : ''}><span class="v2-range2__fill" id="v2Fill"></span>
          <input type="range" id="v2Lo" min="${lo}" max="${hi}" value="${lo}" step="1" aria-label="Minimum price" />
          <input type="range" id="v2Hi" min="${lo}" max="${hi}" value="${hi}" step="1" aria-label="Maximum price" /></div>
        <p class="v2-range2__val" id="v2PriceVal">${money(lo)} – ${money(hi)}</p>
      </details>
      <button type="button" class="v2-btn v2-btn--block" id="v2Clear">${v2i('reset')} Clear Filters</button>
    </aside>
    <div class="v2-results">
      <div class="v2-results__bar">
        <h2 id="v2ResTitle">All Soaps <small>(${PRODUCTS.length} Products)</small></h2>
        <label class="v2-sort">Sort By: <select id="v2Sort"><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="name">Name: A to Z</option></select></label>
      </div>
      <p class="v2-q" id="v2Q" hidden></p>
      <div class="v2-grid" id="v2Grid"></div>
    </div>
  </div></section>
  ${v2Strip(V2_FACTS, 'In every UPRA bar')}`;
}
function mountShop2(root) {
  const grid = $('#v2Grid', root), lo = $('#v2Lo', root), hi = $('#v2Hi', root);
  const allBox = $('[data-fall]', root);
  if (innerWidth < 768) $$('.v2-fgroup', root).forEach((d, i) => { if (i) d.open = false; });
  const paintRange = () => {
    const min = +lo.min, span = (+lo.max - min) || 1;
    $('#v2Fill', root).style.cssText = `left:${((shop2.lo - min) / span) * 100}%;right:${100 - ((shop2.hi - min) / span) * 100}%`;
    $('#v2PriceVal', root).textContent = `${money(shop2.lo)} – ${money(shop2.hi)}`;
  };
  const draw = () => {
    const q = shop2.q.toLowerCase();
    let list = PRODUCTS.filter((p) => (!shop2.cats.length || shop2.cats.includes(p.category))
      && (!shop2.sigs.length || shop2.sigs.includes(v2Sig(p)))
      && p.price >= shop2.lo && p.price <= shop2.hi
      && (!q || `${p.name} ${p.tagline} ${p.category} ${p.infused.join(' ')}`.toLowerCase().includes(q)));
    if (shop2.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (shop2.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (shop2.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    const title = shop2.cats.length === 1 ? `${shop2.cats[0]} Soaps` : 'All Soaps';
    $('#v2ResTitle', root).innerHTML = `${title} <small>(${list.length} Product${list.length === 1 ? '' : 's'})</small>`;
    const qEl = $('#v2Q', root);
    qEl.hidden = !shop2.q;
    if (shop2.q) qEl.innerHTML = `Results for “${esc(shop2.q)}” <button type="button" id="v2QClear">Clear search ${I.close}</button>`;
    grid.innerHTML = list.length ? list.map(v2Card).join('') : `<div class="v2-empty">${v2i('search')}<h3>No bars match these filters</h3><p>Try another category or signature.</p><button type="button" class="v2-btn" data-v2clear>Clear Filters</button></div>`;
    applyPhotos();
  };
  const clearAll = () => {
    Object.assign(shop2, { cats: [], sigs: [], lo: +lo.min, hi: +hi.max, q: '' });
    $$('[data-fcat], [data-fsig]', root).forEach((b) => { b.checked = false; });
    allBox.checked = true; lo.value = lo.min; hi.value = hi.max;
    paintRange(); draw();
  };
  listen(root, 'change', (e) => {
    const t = e.target;
    if (t.matches('[data-fall]')) { if (t.checked) { shop2.cats = []; $$('[data-fcat]', root).forEach((b) => { b.checked = false; }); } else t.checked = !shop2.cats.length; }
    else if (t.matches('[data-fcat]')) { shop2.cats = $$('[data-fcat]', root).filter((b) => b.checked).map((b) => b.dataset.fcat); allBox.checked = !shop2.cats.length; }
    else if (t.matches('[data-fsig]')) shop2.sigs = $$('[data-fsig]', root).filter((b) => b.checked).map((b) => b.dataset.fsig);
    else if (t.id === 'v2Sort') shop2.sort = t.value;
    else return;
    draw();
  });
  listen(root, 'input', (e) => {
    if (e.target !== lo && e.target !== hi) return;
    if (+lo.value > +hi.value) { if (e.target === lo) lo.value = hi.value; else hi.value = lo.value; }
    shop2.lo = +lo.value; shop2.hi = +hi.value; paintRange(); draw();
  });
  listen(root, 'click', (e) => {
    if (e.target.closest('#v2Clear, [data-v2clear]')) clearAll();
    else if (e.target.closest('#v2QClear')) { shop2.q = ''; history.replaceState(null, '', '#/shop'); draw(); }
  });
  paintRange(); draw();
  (async () => { for (const p of PRODUCTS) await ensurePhoto(p, 'card'); })();
}

/* ---------- PRODUCTS, Option 1: the Option 2 layout without filters or sorting (only five bars) ---------- */
function shopPage1() {
  const q = (route.params.q || '').trim(), cat = CATEGORIES.includes(route.params.cat) ? route.params.cat : '';
  // links from the search box or a category still narrow the list; "Show all" brings back the five
  const list = PRODUCTS.filter((p) => (!cat || p.category === cat)
    && (!q || `${p.name} ${p.tagline} ${p.category} ${p.infused.join(' ')}`.toLowerCase().includes(q.toLowerCase())));
  const title = q ? `Results for “${esc(q)}”` : cat ? `${esc(cat)} Soaps` : 'All Soaps';
  return `${s1Banner('Products', 'Our Soap Collection')}
  <section class="v2-sec"><div class="container">
    <div class="v2-results__bar">
      <h2>${title} <small>(${list.length} Product${list.length === 1 ? '' : 's'})</small></h2>
      ${q || cat ? `<a class="v2-btn v2-btn--ghost v2-btn--sm s1-all" href="#/shop">Show all ${PRODUCTS.length} soaps</a>` : ''}
    </div>
    ${list.length ? `<div class="v2-grid">${list.map(v2Card).join('')}</div>`
    : `<div class="v2-empty">${v2i('search')}<h3>No bars found</h3><p>Try another word, or see the full collection.</p><a class="v2-btn" href="#/shop">Show all soaps</a></div>`}
  </div></section>
  ${v2Strip(V2_FACTS, 'In every UPRA bar')}`;
}

/* ---------- ABOUT ---------- */
function aboutPage2() {
  const values = [
    { ic: 'leaf', t: 'Everyday Care', s: 'Bars made for your daily bathing ritual' },
    { ic: 'layers', t: 'Two Layers', s: 'Every bar is made in two layers' },
    { ic: 'flask', t: 'Thoughtful Actives', s: 'Kojic Acid, Niacinamide and Alpha Arbutin' },
    { ic: 'heart', t: 'Customer Trust', s: 'Clear, honest product information' },
  ];
  const steps = [
    { ic: 'search', t: 'Choose', s: 'Pick a bar by range or botanical signature' },
    { ic: 'bag', t: 'Add to Bag', s: 'One tap from any product card' },
    { ic: 'card', t: 'Checkout', s: '100% safe & secure payments' },
    { ic: 'truck', t: 'Delivery', s: 'Free shipping on orders above ₹499' },
    { ic: 'smile', t: 'Enjoy', s: 'Your everyday bathing ritual' },
  ];
  return `${v2PageHero({ eyebrow: 'About UPRA', title: 'A Soap Brand<br/>That Cares', text: 'Two Layers bathing bars made for your everyday ritual, each with its own botanical signature.', cta: `<a href="#/shop" class="v2-btn">Shop Our Soaps ${I.arrow}</a>`, imgs: [[PRODUCTS[0], 'pack']] })}

  <section class="v2-sec"><div class="container v2-astory">
    <div class="v2-astory__img" data-reveal="left"><img data-photo="neem-tulsi:card" src="${photoSrc(PRODUCTS[2], 'card')}" alt="Neem-Tulsi bathing bar" loading="lazy" /><img data-photo="rice-potato:card" src="${photoSrc(PRODUCTS[3], 'card')}" alt="Rice Potato bathing bar" loading="lazy" /></div>
    <div class="v2-astory__text" data-reveal>
      <span class="v2-eyebrow">Our Story</span>
      <h2>The UPRA Story</h2>
      <p>UPRA began with a simple belief: everyday cleansing should feel like care. We make Two Layers bathing bars, each infused with Kojic Acid, Niacinamide and Alpha Arbutin and finished with its own botanical signature, from saffron and sandalwood to menthol and mint.</p>
      <p>Five bars, 125 g each, every one labelled suitable for all skin types. One everyday ritual.</p>
    </div>
  </div></section>

  <section class="v2-sec"><div class="container"><div class="v2-mv" data-reveal>
    <div>${v2i('target')}<span><h3>Our Mission</h3><p>To make everyday cleansing gentle, simple and a little special.</p></span></div>
    <div>${v2i('eye')}<span><h3>Our Vision</h3><p>To be a bathing-bar brand people trust and enjoy, every single day.</p></span></div>
  </div></div></section>

  <section class="v2-sec"><div class="container">
    ${v2Title('Our Values', 'v2-values')}
    <div class="v2-values">${values.map((v, i) => `<div class="v2-value" data-reveal style="--d:${i * 0.07}s"><span class="v2-roundic">${v2i(v.ic)}</span><h3>${v.t}</h3><p>${v.s}</p></div>`).join('')}</div>
  </div></section>

  <section class="v2-nbanner" aria-labelledby="v2-nb">
    <div class="container v2-nbanner__grid">
      <div data-reveal><span class="v2-eyebrow">Powered by Nature</span><h2 id="v2-nb">Nature’s Goodness<br/>in Every Bar</h2><p>Every UPRA bar pairs Kojic Acid, Niacinamide and Alpha Arbutin with the botanicals printed on its pack: saffron, sandalwood, oud, neem, tulsi, rice, potato, menthol and mint.</p></div>
      <div class="v2-collage" data-reveal="right">${V2.nature.map((n) => `<figure><img src="assets/ingredients/${n.img}.svg" alt="" loading="lazy" /><figcaption>${n.n}</figcaption></figure>`).join('')}</div>
    </div>
  </section>

  <section class="v2-sec"><div class="container">
    ${v2Title('From Our Shelf to Your Bath', 'v2-proc')}
    <div class="v2-proc">${steps.map((s, i) => `<div class="v2-step" data-reveal style="--d:${i * 0.07}s"><span class="v2-roundic">${v2i(s.ic)}</span><h3>${s.t}</h3><p>${s.s}</p></div>`).join(`<span class="v2-proc__arrow" aria-hidden="true">${v2i('arrowR')}</span>`)}</div>
  </div></section>

  <section class="v2-sec v2-sec--end"><div class="container"><div class="v2-cta" data-reveal>
    ${V2_LEAVES.replace('class="v2-loop__leaves"', 'class="v2-cta__leaves"').replace(/v2lf/g, 'v2cf')}
    <h2>Experience<br/>the UPRA Difference</h2>
    <p>Two layers, one everyday ritual,<br/>in every bar.</p>
    <a href="#/shop" class="v2-btn">Explore Our Soaps ${I.arrow}</a>
  </div></div></section>`;
}

/* Option 1 About: photo banner with the breadcrumb only, Brief with Vision & Mission, Our Story, Why Choose Us, Our Values, Shelf to Bath */
function aboutPage1() {
  const photo = (id, alt) => `<img src="assets/collection/${id}.webp" alt="${alt}" loading="lazy" decoding="async" width="1671" height="941" />`;
  const values = [
    ['leaf', 'Everyday Care', 'Bars made for your daily bathing ritual.'],
    ['layers', 'Two Layers', 'Every bar is made in two layers.'],
    ['flask', 'Thoughtful Actives', 'Kojic Acid, Niacinamide and Alpha Arbutin in each one.'],
    ['heart', 'Customer Trust', 'Clear, honest product information.'],
  ];
  const why = [
    ['layers', 'Two layers in one bar', 'Every bar in the collection is made in two layers.'],
    ['drop', 'The same three actives', 'Kojic Acid, Niacinamide and Alpha Arbutin, whichever bar you pick.'],
    ['sprout', 'Its own botanicals', 'Saffron, oud, neem, rice or mint: every bar has a different character.'],
    ['heart', 'For all skin types', 'Every pack is labelled suitable for all skin types.'],
    ['search', 'Ingredients up front', 'See what each bar is infused with on its product page.'],
    ['smile', 'Easy to choose', 'Just five bars, so finding your favourite is simple.'],
  ];
  const whyList = (from) => `<ul>${why.slice(from, from + 3).map(([ic, t, d], i) => `<li data-reveal="${from ? 'right' : 'left'}" style="--d:${i * 0.1}s"><i>${v2i(ic)}</i><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ul>`;
  const steps = [
    ['search', 'Choose', 'Pick a bar by its botanical signature.'],
    ['bag', 'Add to bag', 'One tap from any product card.'],
    ['card', 'Check out', 'Fill in your details in a few steps.'],
    ['truck', 'Delivery', 'Your order comes to your door.'],
    ['smile', 'Enjoy', 'Lather, rinse and take your time.'],
  ];
  return `${s1Banner('About', 'About Us', '<img src="assets/hero-option2.webp" alt="The five UPRA bathing bars on stone slabs" width="1774" height="887" fetchpriority="high" />', ' a1-banner')}

  <section class="a1-sec a1-brief" aria-labelledby="a1-brief"><div class="container a1-brief__grid">
    <div class="a1-brief__text">
      <div class="a1-brief__head" data-reveal>
        <h2 id="a1-brief">About Upra</h2>
      </div>
      <p data-reveal="up">We are a bathing-bar brand built around one simple idea: the soap you use every day deserves some thought. Every bar we make comes in two layers and weighs 125 g.</p>
      <p data-reveal="up" style="--d:.1s">Each one is infused with Kojic Acid, Niacinamide and Alpha Arbutin, then finished with its own botanical signature. De-Tan has saffron and sandalwood, Amber Oud has oud and sandalwood, Neem-Tulsi has neem and tulsi, Rice Potato has rice husk and potato starch, and Coolaqua has menthol and mint.</p>
      <p data-reveal="up" style="--d:.2s">All five bars are labelled suitable for all skin types, so you can simply choose the one you like best.</p>
    </div>
    <div class="a1-vm">
      <article data-reveal="up"><i>${v2i('eye')}</i><h3>Our Vision</h3><p>To be a bathing-bar brand people trust and enjoy, every single day.</p></article>
      <article data-reveal="up" style="--d:.14s"><i>${v2i('target')}</i><h3>Our Mission</h3><p>To make everyday cleansing gentle, simple and a little special.</p></article>
    </div>
  </div></section>

  <section class="a1-sec a1-story" aria-labelledby="a1-story"><div class="container a1-story__grid">
    <div class="a1-story__text" data-reveal>
      <h2 id="a1-story">Our Story</h2>
      <p>UPRA began with a simple belief: everyday cleansing should feel like care.</p>
      <p>So we make bathing bars in two layers, and give each one a character of its own, from saffron and sandalwood to menthol and mint. Five bars, 125 g each, every one labelled suitable for all skin types.</p>
      <a href="#/shop" class="btn magnetic">Shop all bars ${I.arrow}</a>
    </div>
    <div class="a1-mosaic">
      <figure data-reveal="up">${photo('neem-tulsi', 'Neem-Tulsi bathing bar with neem and tulsi leaves')}</figure>
      <figure data-reveal="up" style="--d:.12s">${photo('de-tan', 'De-Tan bathing bar with saffron and sandalwood')}</figure>
      <figure data-reveal="up" style="--d:.24s">${photo('rice-potato', 'Rice Potato bathing bar with rice and potato')}</figure>
    </div>
  </div></section>

  <section class="a1-sec a1-why" aria-labelledby="a1-why"><div class="container">
    <h2 id="a1-why" data-reveal>Why Choose Us</h2>
    <div class="a1-why__grid">
      ${whyList(0)}
      <figure data-reveal="scale">${photo('coolaqua', 'Coolaqua bathing bar with mint leaves and ice')}</figure>
      ${whyList(3)}
    </div>
  </div></section>

  <section class="a1-sec a1-values" aria-labelledby="a1-values"><div class="container a1-values__grid">
    <div class="a1-values__head" data-reveal><h2 id="a1-values">Our Values</h2><p>What guides every bar we make.</p></div>
    <ul>${values.map(([ic, t, d], i) => `<li data-reveal="up" style="--d:${i * 0.08}s"><i>${v2i(ic)}</i><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
  </div></section>

  <section class="a1-sec a1-path" aria-labelledby="a1-path"><div class="container">
    <h2 id="a1-path" data-reveal>From Our Shelf to Your Bath</h2>
    <ol id="a1Path">${steps.map(([ic, t, d], i) => `<li data-reveal="up" style="--d:${i * 0.14}s"><i>${v2i(ic)}</i><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div></section>`;
}
function mountAbout1(root) {
  const path = $('#a1Path', root), banner = $('.a1-banner img', root);
  if (reduceMotion) { path.style.setProperty('--lp', 1); return; }
  onScroll(() => {
    const vh = innerHeight;
    // the line joining the steps draws itself
    const q = path.getBoundingClientRect();
    // finish by mid-screen, or by the end of the page when a tall screen stops scrolling sooner
    const start = vh * 0.9, end = Math.max(vh * 0.45, q.top + scrollY - (document.documentElement.scrollHeight - vh) + 20);
    path.style.setProperty('--lp', (end >= start ? 1 : Math.min(1, Math.max(0, (start - q.top) / (start - end)))).toFixed(3));
    if (scrollY < vh) banner.parentElement.style.setProperty('--by', `${(scrollY * 0.12).toFixed(1)}px`);
  });
}

/* ---------- CONTACT ---------- */
const V2_MAP = `<svg class="v2-map__svg" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="400" height="200" fill="#eef0e8"/>
  <g fill="#e3e6dc">${[[20, 18, 70, 40], [110, 14, 60, 50], [200, 22, 80, 36], [300, 12, 80, 44], [26, 84, 60, 46], [120, 96, 70, 40], [214, 90, 56, 52], [300, 100, 76, 40], [30, 150, 80, 36], [140, 152, 64, 34], [236, 158, 70, 30], [320, 156, 60, 34]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`).join('')}</g>
  <path d="M0 70 C80 64 150 80 230 74 S360 60 400 66" stroke="#fff" stroke-width="9" fill="none"/>
  <path d="M0 140 C90 134 170 146 260 140 S360 132 400 136" stroke="#fff" stroke-width="7" fill="none"/>
  <path d="M96 0 C100 60 92 130 100 200M190 0 C186 70 196 140 188 200M292 0 C296 60 288 130 296 200" stroke="#fff" stroke-width="6" fill="none"/>
  <path d="M340 0 C320 50 360 90 330 130 S350 180 340 200" stroke="#bcdcf0" stroke-width="12" fill="none" opacity=".9"/>
  <path d="M0 70 C80 64 150 80 230 74 S360 60 400 66" stroke="#f6e7b8" stroke-width="3" fill="none"/>
  <g transform="translate(200 92)"><path d="M0 -36c-11 0-19 8-19 19 0 14 19 31 19 31s19-17 19-31c0-11-8-19-19-19z" fill="#2f6b1f"/><circle cx="0" cy="-17" r="6.5" fill="#fff"/></g>
</svg>`;
function contactPage2() {
  const phone = SOCIAL.phone, wa = SOCIAL.whatsapp;
  const rows = [
    { ic: 'phone', t: 'Call Us', v: phone ? `<a href="tel:${phone.replace(/\s/g, '')}">${esc(phone)}</a>` : v2Placeholder('Phone number to be added'), s: 'Mon – Sat, 10 AM – 6 PM' },
    { ic: 'mail', t: 'Email Us', v: `<a href="mailto:${SOCIAL.email}">${esc(SOCIAL.email)}</a>`, s: 'Write to us any time' },
    { ic: 'chat', t: 'WhatsApp', v: wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">+${esc(wa)}</a>` : v2Placeholder('WhatsApp number to be added'), s: 'Send us your queries' },
  ];
  const faqs = FAQS.filter((f) => !/^\[/.test(f.a)).slice(0, 5);
  const req = '<b aria-hidden="true">*</b>';
  return `${homeVariant === '1' ? s1Banner('Contact', 'Contact Us') : v2PageHero({ eyebrow: 'Get in Touch', title: 'Contact Us', text: 'Have a question, feedback or need assistance?<br/>We’d love to hear from you.', imgs: [[PRODUCTS[4], 'pack']] })}

  <section class="v2-sec"><div class="container v2-contact">
    <div class="v2-contact__side">
      <div class="v2-ltitle" data-reveal><span></span><h2>Reach Us Directly</h2></div>
      <div class="v2-reach">${rows.map((r) => `<div class="v2-reach__row" data-reveal><span class="v2-sqic">${v2i(r.ic)}</span><div><h3>${r.t}</h3><p class="v2-reach__v">${r.v}</p><small>${r.s}</small></div></div>`).join('')}</div>
      <div class="v2-office" data-reveal>
        <div class="v2-office__head">${v2i('pin')}<div><h3>Our Office</h3><p>${esc(SOCIAL.address)}</p></div></div>
        <div class="v2-map">${V2_MAP}<a class="v2-map__btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SOCIAL.address)}" target="_blank" rel="noopener">View on Google Maps ${v2i('ext')}</a></div>
      </div>
    </div>
    <div class="v2-contact__main">
      <form class="v2-form" id="v2Contact" novalidate data-reveal>
        <h2>Send Us a Message</h2>
        <p class="v2-form__lead">Fill in the details below and our team will get back to you soon.</p>
        <div class="v2-form__grid">
          <div class="v2-field"><label for="v2cName">Your Name ${req}</label><input id="v2cName" name="name" autocomplete="name" placeholder="Enter your name" required /><small>Please enter your name.</small></div>
          <div class="v2-field"><label for="v2cEmail">Email Address ${req}</label><input id="v2cEmail" name="email" type="email" autocomplete="email" placeholder="Enter your email" required /><small>Please enter a valid email address.</small></div>
          <div class="v2-field"><label for="v2cPhone">Phone Number</label><input id="v2cPhone" name="phone" type="tel" autocomplete="tel" placeholder="Enter your phone number" /><small>Please enter a valid phone number.</small></div>
          <div class="v2-field"><label for="v2cSubject">Subject ${req}</label><select id="v2cSubject" name="subject" required><option value="">Select a subject</option><option>Order help</option><option>Product question</option><option>Feedback</option><option>Other</option></select><small>Please choose a subject.</small></div>
          <div class="v2-field v2-field--full"><label for="v2cMsg">Message ${req}</label><textarea id="v2cMsg" name="message" placeholder="Write your message here..." required></textarea><small>Please write a message.</small></div>
        </div>
        <button type="submit" class="v2-btn v2-form__send">${v2i('send')} Send Message</button>
        <p class="v2-form__msg" id="v2cMsgOut" role="status"></p>
        <span class="v2-form__leaves" aria-hidden="true">${v2svg('<path d="M4 20C4 11 9 6 19 4c-1 10-6 15-15 16z"/><path d="M4 20l9-9M8 16.5h4M10.5 13.5V10"/>')}</span>
      </form>
      <div class="v2-faq">
        ${v2Title('Frequently Asked Questions', 'v2-faqh')}
        ${faqs.map((f, i) => `<details class="v2-faq__item" ${i ? '' : 'open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
        <a class="v2-faq__more" href="#/faq">See all FAQs ${I.arrow}</a>
      </div>
    </div>
  </div></section>
  ${v2Strip(V2.services, 'Shopping with UPRA')}`;
}
function mountContact2(root) {
  const f = $('#v2Contact', root); if (!f) return;
  const rules = {
    name: (v) => v.trim().length > 1,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    phone: (v) => !v.trim() || /^[+\d][\d\s-]{6,}$/.test(v.trim()),
    subject: (v) => !!v,
    message: (v) => v.trim().length > 2,
  };
  const check = (el) => { const ok = rules[el.name](el.value); el.closest('.v2-field').classList.toggle('invalid', !ok); return ok; };
  listen(f, 'input', (e) => { if (e.target.closest('.v2-field.invalid')) check(e.target); });
  listen(f, 'submit', (e) => {
    e.preventDefault();
    const els = Object.keys(rules).map((n) => f.elements[n]);
    const ok = els.map(check).every(Boolean);
    const out = $('#v2cMsgOut', root);
    if (!ok) { out.textContent = ''; els.find((el) => el.closest('.invalid'))?.focus(); return; }
    f.reset(); out.textContent = 'Thank you. Your message is ready to send once a contact service is connected (demo).';
  });
  (async () => { await ensurePhoto(PRODUCTS[4], 'pack'); })();
}
function mountAbout2() { (async () => { await ensurePhoto(PRODUCTS[0], 'pack'); })(); }

/* ---------- PRODUCT DETAIL (Option 2) ---------- */
const PDP2_VIEWS = [['card', 'In the setting'], ['pack', 'With its pack'], ['hero', 'Angled view'], ['top', 'Top view'], ['stack', 'Stacked bars']];
const pdp2Src = (p, v) => (v === 'card' || v === 'pack' ? photoSrc(p, v) : img(p, v));
const pdp2Cart = v2svg('<path d="M1.8 3.6h2.9l2.6 11.3h10.4l2.3-8H6"/><circle cx="9.2" cy="19.2" r="1.5"/><circle cx="16.8" cy="19.2" r="1.5"/>');
function productPage2() {
  const p = byId(route.params.id);
  if (!p) return notFound();
  const k = PRODUCTS.indexOf(p);
  const nat = V2.nature[k] || V2.nature[0];
  const wished = state.wish.includes(p.id);
  const related = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);
  const goodness = [0, 1, 2, 3].map((i) => ({ n: V2.nature[(k + i) % V2.nature.length], p: PRODUCTS[(k + i) % PRODUCTS.length] }));
  const sig = v2Sig(p);
  const feats = [
    { t: 'Two Layers', s: 'Bathing Bar', ic: v2Ico.layers },
    { t: 'Kojic Acid &', s: 'Niacinamide', ic: v2Ico.drop },
    { t: 'With Alpha', s: 'Arbutin', ic: v2Ico.sprout },
    { t: esc(p.mood.join(' & ')), s: 'Signature', ic: v2Ico.leaf },
    { t: 'Suitable for', s: 'All Skin Types', ic: v2Ico.heart },
  ];
  const points = [
    'A two-layer bathing bar, as printed on the pack',
    'Infused with Kojic Acid, Niacinamide and Alpha Arbutin',
    `Botanical signature: ${esc(p.mood.join(' and ').toLowerCase())}`,
    `Suitable for all skin types · net weight ${esc(p.weight)}`,
  ];
  const benefits = [
    { t: esc(p.tagline), ic: v2Ico.leaf },
    { t: 'Kojic Acid, Niacinamide &amp; Alpha Arbutin', ic: v2Ico.drop },
    { t: 'Two layers in one bar', ic: v2Ico.layers },
    { t: 'Suitable for all skin types', ic: v2Ico.heart },
  ];
  const tab = (id, label, on) => `<button type="button" role="tab" id="t-${id}" aria-controls="p-${id}" aria-selected="${on}" tabindex="${on ? 0 : -1}" class="${on ? 'on' : ''}" data-tab="${id}">${label}</button>`;
  return `<section class="v2-pdp"><div class="container">
    <nav class="v2-crumbs v2-pdp__crumbs" aria-label="Breadcrumb"><a href="#/" aria-label="Home">${v2i('home')}</a><span aria-hidden="true">›</span><a href="#/shop">Shop</a><span aria-hidden="true">›</span><a href="#/shop?cat=${encodeURIComponent(p.category)}">${esc(p.category)} Soaps</a><span aria-hidden="true">›</span><span aria-current="page">${esc(p.fullName)}</span></nav>
    <div class="v2-pdp__top">
      <div class="v2-gal" data-reveal="fade">
        <div class="v2-gal__rail">
          <button type="button" class="v2-gal__step" data-gstep="-1" aria-label="Previous image">${v2svg('<path d="M6 15l6-6 6 6"/>')}</button>
          <div class="v2-gal__thumbs" role="tablist" aria-label="Product images">
            ${PDP2_VIEWS.map(([v, l], i) => `<button type="button" class="v2-gal__thumb ${i ? '' : 'on'}" role="tab" aria-selected="${!i}" aria-label="${l}" data-gview="${v}"><img ${v === 'card' || v === 'pack' ? `data-photo="${p.id}:${v}"` : ''} src="${pdp2Src(p, v)}" alt="" /></button>`).join('')}
          </div>
          <button type="button" class="v2-gal__step" data-gstep="1" aria-label="Next image">${v2svg('<path d="M6 9l6 6 6-6"/>')}</button>
        </div>
        <div class="v2-gal__main" id="v2GalMain">
          <img id="v2GalImg" data-photo="${p.id}:card" src="${pdp2Src(p, 'card')}" alt="${esc(p.fullName)}" />
          <button type="button" class="v2-gal__wish ${wished ? 'on' : ''}" data-wish="${p.id}" aria-pressed="${wished}" aria-label="Save ${esc(p.name)} to wishlist">${I.heart}</button>
          <button type="button" class="v2-gal__zoom" id="v2GalZoom" aria-label="Zoom image">${v2svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8.2v5.6M8.2 11h5.6"/>')}</button>
        </div>
      </div>
      <div class="v2-pdp__info" data-reveal>
        <span class="v2-eyebrow">Bathing Bar</span>
        <h1>${esc(p.fullName)}</h1>
        <p class="v2-pdp__tag">${esc(p.tagline)}</p>
        <p class="v2-pdp__price">${money(p.price)} <small>Inclusive of all taxes</small></p>
        <div class="v2-pdp__row"><span>Weight:</span><div class="v2-pdp__chips" role="radiogroup" aria-label="Weight"><button type="button" class="v2-chip on" role="radio" aria-checked="true">${esc(p.weight)}</button></div></div>
        <div class="v2-pdp__row"><span>Quantity:</span>
          <div class="v2-qty"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input id="v2Qty" type="text" inputmode="numeric" value="1" aria-label="Quantity" /><button type="button" data-q="1" aria-label="Increase quantity">+</button></div>
        </div>
        <div class="v2-pdp__ctas">
          <button type="button" class="v2-btn v2-pdp__add" id="v2Add">${pdp2Cart} Add to Cart</button>
          <button type="button" class="v2-btn v2-btn--ghost v2-pdp__wish ${wished ? 'on' : ''}" data-wish="${p.id}" aria-pressed="${wished}">${I.heart} <span>${wished ? 'In Wishlist' : 'Add to Wishlist'}</span></button>
        </div>
      </div>
    </div>

    <ul class="v2-pdp__feats" aria-label="In every bar">${feats.map((f) => `<li>${v2svg(f.ic)}<span>${f.t}<br/>${f.s}</span></li>`).join('')}</ul>

    <div class="v2-tabs" role="tablist" aria-label="Product information">
      ${tab('details', 'Product Details', true)}${tab('ingredients', 'Ingredients', false)}${tab('use', 'How to Use', false)}${tab('reviews', 'Reviews', false)}
    </div>
    <div class="v2-tabpanel" role="tabpanel" id="p-details" aria-labelledby="t-details">
      <div class="v2-pdp__details">
        <div>
          <h2>Product Details</h2>
          <p>${esc(p.description)}</p>
          <ul class="v2-ticks">${points.map((t) => `<li>${I.check}<span>${t}</span></li>`).join('')}</ul>
        </div>
        <div class="v2-kb">
          <div class="v2-kb__img" style="--c:${nat.c}"><img src="assets/ingredients/${nat.img}.svg" alt="${esc(nat.n)}" loading="lazy" /></div>
          <div class="v2-kb__list"><h3>Key Benefits</h3>
            <ul>${benefits.map((b) => `<li><span>${v2svg(b.ic)}</span>${b.t}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </div>
    <div class="v2-tabpanel" role="tabpanel" id="p-ingredients" aria-labelledby="t-ingredients" hidden>
      <div class="v2-pdp__details"><div>
        <h2>Ingredients</h2>
        <p>Key ingredients as printed on the ${esc(p.name)} pack.</p>
        <ul class="v2-ticks">${p.infused.map((t) => `<li>${I.check}<span>${esc(t)}</span></li>`).join('')}</ul>
      </div></div>
    </div>
    <div class="v2-tabpanel" role="tabpanel" id="p-use" aria-labelledby="t-use" hidden>
      <div class="v2-pdp__details"><div>
        <h2>How to Use</h2>
        <ol class="v2-steps">
          <li><b>1</b><span>Wet the bar and your skin with water.</span></li>
          <li><b>2</b><span>Work the bar into a lather.</span></li>
          <li><b>3</b><span>Rinse off well.</span></li>
          <li><b>4</b><span>Rest the bar on a draining dish so it dries between uses.</span></li>
        </ol>
      </div></div>
    </div>
    <div class="v2-tabpanel" role="tabpanel" id="p-reviews" aria-labelledby="t-reviews" hidden>
      <div class="v2-pdp__noreview">
        <span>${v2i('smile')}</span>
        <div><h2>No reviews yet</h2><p>Tried the ${esc(p.fullName)}? Tell us how it felt and your review could be featured here.</p></div>
        <a href="#/contact" class="v2-btn v2-btn--ghost">Share Your Review ${I.arrow}</a>
      </div>
    </div>
  </div></section>

  <section class="v2-sec v2-pdp__related" aria-labelledby="v2-also">
    <div class="container">
      ${v2Title('You May Also Like', 'v2-also')}
      <div class="v2-grid v2-grid--4">${related.map(v2Card).join('')}</div>
    </div>
  </section>

  <section class="v2-sec" aria-labelledby="v2-good">
    <div class="container">
      <div class="v2-good" data-reveal>
        <span class="v2-good__leaf v2-good__leaf--l" aria-hidden="true">${V2_LEAVES}</span>
        <span class="v2-good__leaf v2-good__leaf--r" aria-hidden="true">${V2_LEAVES}</span>
        <div class="v2-good__copy"><h2 id="v2-good">Powered by<br/>Natural Goodness</h2><p>Botanical signatures, each paired with Kojic Acid, Niacinamide and Alpha Arbutin.</p></div>
        <ul class="v2-good__row">${goodness.map(({ n, p: q }) => `<li><a href="#/product/${q.id}"><span class="v2-good__ic" style="--c:${n.c}"><img src="assets/ingredients/${n.img}.svg" alt="" loading="lazy" /></span><strong>${n.n}</strong><small>${n.s}</small></a></li>`).join('')}</ul>
      </div>
    </div>
  </section>

  <section class="v2-services v2-pdp__services" aria-label="Shopping with UPRA">
    <div class="container v2-services__row">${V2.services.map((s) => `<a class="v2-service" href="${s.href}">${v2svg(s.ic)}<span><strong>${s.t}</strong><small>${s.s}</small></span></a>`).join('')}</div>
  </section>`;
}
function mountProduct2(root) {
  const p = byId(route.params.id); if (!p) return;
  setMeta(`${p.fullName} — UPRA`, p.short);
  const ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'productLd';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.fullName, description: p.description, brand: { '@type': 'Brand', name: 'UPRA' },
    offers: { '@type': 'Offer', price: p.price, priceCurrency: STORE.currency, availability: 'https://schema.org/InStock' } });
  document.head.append(ld); cleanups.push(() => ld.remove());

  const main = $('#v2GalMain', root), big = $('#v2GalImg', root), thumbs = $$('.v2-gal__thumb', root), qty = $('#v2Qty', root);
  let cur = 0;
  const show = (i) => {
    cur = (i + thumbs.length) % thumbs.length;
    const v = thumbs[cur].dataset.gview;
    thumbs.forEach((t, j) => { t.classList.toggle('on', j === cur); t.setAttribute('aria-selected', j === cur); });
    thumbs[cur].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    main.classList.remove('zoom');
    big.classList.add('out');
    setTimeout(() => {
      if (v === 'card' || v === 'pack') big.dataset.photo = `${p.id}:${v}`; else delete big.dataset.photo;
      big.src = pdp2Src(p, v); big.classList.remove('out');
    }, 220);
  };
  const setQty2 = (n) => { qty.value = String(Math.max(1, Math.min(99, Number.isFinite(n) ? n : 1))); };
  const panels = $$('.v2-tabpanel', root), tabs = $$('[data-tab]', root);
  const openTab = (id, focus) => {
    tabs.forEach((t) => { const on = t.dataset.tab === id; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panels.forEach((pn) => { pn.hidden = pn.id !== `p-${id}`; });
  };
  listen(root, 'click', (e) => {
    let el;
    if ((el = e.target.closest('[data-gview]'))) show(thumbs.indexOf(el));
    else if ((el = e.target.closest('[data-gstep]'))) show(cur + +el.dataset.gstep);
    else if ((el = e.target.closest('[data-q]'))) setQty2(+qty.value + +el.dataset.q);
    else if ((el = e.target.closest('[data-tab]'))) openTab(el.dataset.tab);
    else if (e.target.closest('#v2Add')) { addToCart(p.id, +qty.value || 1); }
    else if (e.target.closest('#v2GalZoom') || (e.target === big)) {
      const r = main.getBoundingClientRect();
      if (e.target === big) big.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      else big.style.transformOrigin = '50% 50%';
      main.classList.toggle('zoom');
    }
  });
  listen(qty, 'change', () => setQty2(parseInt(qty.value, 10)));
  listen(main, 'pointermove', (e) => {
    if (!main.classList.contains('zoom')) return;
    const r = main.getBoundingClientRect();
    big.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  listen($('.v2-tabs', root), 'keydown', (e) => {
    const i = tabs.findIndex((t) => t.classList.contains('on'));
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); openTab(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true); }
  });
  // wishlist button label follows the saved state
  const wishLabel = () => { const on = state.wish.includes(p.id); $$('.v2-pdp__wish span', root).forEach((s) => { s.textContent = on ? 'In Wishlist' : 'Add to Wishlist'; }); };
  listen(root, 'click', (e) => { if (e.target.closest('[data-wish]')) setTimeout(wishLabel, 0); });
  (async () => { await ensurePhoto(p, 'card'); await ensurePhoto(p, 'pack'); for (const x of PRODUCTS) await ensurePhoto(x, 'card'); })();
}

/* homepage design switch: both options live on the same page (#/) */
let homeVariant = localStorage.getItem('upra.homeV') === '2' ? '2' : '1';
const homeView = () => (homeVariant === '2' ? homePage2() : homePage());
const homeMount = (root) => (homeVariant === '2' ? mountHome2(root) : mountHome(root));
function setHomeVariant(v) {
  if (v === homeVariant) return;
  homeVariant = v; localStorage.setItem('upra.homeV', v);
  renderRoute();
}
function accountPage() {
  return `<section class="page-head"><div class="container"><span class="eyebrow">Account</span><h1>Your <em>account</em></h1><p class="muted">Customer sign-in is not set up yet. Meanwhile, everything you save stays on this device.</p></div></section>
  <section class="section"><div class="container acct-links">
    <a href="#/wishlist" class="acct-link">${I.heart}<span><strong>Wishlist</strong><small>${state.wish.length} saved</small></span></a>
    <a href="#/cart" class="acct-link">${I.bag}<span><strong>Your bag</strong><small>${cartCount()} item${cartCount() === 1 ? '' : 's'}</small></span></a>
    <a href="#/contact" class="acct-link">${I.arrow}<span><strong>Help &amp; contact</strong><small>Questions about an order</small></span></a>
  </div></section>`;
}
const V2_ONLY = ['shop', 'product', 'about', 'contact'];   // these pages exist only in the Option 2 design
const ROUTES = {
  '': [homeView, homeMount, 'UPRA — Pure Care. Naturally Luxurious.'],
  collection: [homePage, mountHome, 'The Collection — UPRA'],
  shop: [() => (homeVariant === '2' ? shopPage2() : shopPage1()), (root) => { if (homeVariant === '2') mountShop2(root); }, 'Shop — UPRA'],
  product: [productPage2, mountProduct2, 'UPRA'],
  cart: [cartPage, null, 'Your Bag — UPRA'],
  checkout: [checkoutPage, mountCheckout, 'Checkout — UPRA'],
  order: [orderPage, null, 'Thank You — UPRA'],
  wishlist: [wishlistPage, null, 'Wishlist — UPRA'],
  account: [accountPage, null, 'Account — UPRA'],
  about: [() => (homeVariant === '2' ? aboutPage2() : aboutPage1()), (root) => (homeVariant === '2' ? mountAbout2() : mountAbout1(root)), 'Our Story — UPRA'],
  contact: [contactPage2, mountContact2, 'Contact — UPRA'],
  faq: [faqPage, null, 'FAQs — UPRA'],
  shipping: [shippingPage, null, 'Shipping & Returns — UPRA'],
  privacy: [privacyPage, null, 'Privacy Policy — UPRA'],
};
let route = { name: '', params: {} };
function parseHash() {
  if (/^#\/?home-2\b/.test(location.hash)) { homeVariant = '2'; localStorage.setItem('upra.homeV', '2'); history.replaceState(null, '', '#/'); }
  const h = location.hash.replace(/^#\/?/, '');
  const [path, query] = h.split('?');
  const [name, id] = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  if (id) params.id = decodeURIComponent(id);
  return { name: ROUTES[name] ? name : name ? '404' : '', params };
}
function setMeta(title, desc) {
  document.title = title;
  if (desc) document.querySelector('meta[name="description"]').setAttribute('content', desc);
}
function renderRoute(keepScroll = false) {
  cleanups.forEach((f) => f()); cleanups = [];
  route = parseHash();
  const [view, mount, title] = ROUTES[route.name] || [notFound, null, 'Not Found — UPRA'];
  const main = $('#main');
  const y = scrollY;
  main.innerHTML = view();
  const isHome = route.name === '';
  document.body.classList.toggle('is-home', isHome && homeVariant === '1');
  document.body.classList.toggle('is-v2', homeVariant === '2' || V2_ONLY.includes(route.name));
  // with the homepage on Option 1, the Option 2 pages take the Option 1 colours
  document.body.classList.toggle('v2-c1', homeVariant === '1' && V2_ONLY.includes(route.name));
  if (!$('#header > .v2-announce')) {
    const strip = document.createElement('div');
    strip.className = 'v2-announce';
    strip.innerHTML = '<p>' + v2svg(v2Ico.leaf) + '<span>Two Layers Bars</span><i>|</i><span>Kojic Acid &amp; Niacinamide</span><i>|</i><span>Suitable for All Skin Types</span></p><p class="v2-announce__r">' + v2svg(v2Ico.truck) + 'Free Shipping on Orders Above ₹499</p>';
    $('#header').prepend(strip);
  }
  let sw = $('#homeSwitch');
  if (!sw) {
    sw = document.createElement('div');
    sw.id = 'homeSwitch'; sw.className = 'home-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Site design');
    sw.innerHTML = '<span>Design</span><button type="button" data-hv="1">Option 1</button><button type="button" data-hv="2">Option 2</button>';
    sw.addEventListener('click', (e) => { const b = e.target.closest('[data-hv]'); if (b) setHomeVariant(b.dataset.hv); });
    document.body.append(sw);
  }
  sw.hidden = false;   // design switch shows on every page
  sw.querySelectorAll('[data-hv]').forEach((b) => { const on = b.dataset.hv === homeVariant; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  setMeta(title);
  // product pages count as Products
  const navKey = ['product', 'collection'].includes(route.name) ? 'shop' : route.name;
  $$('.nav a[data-link], .mobile-nav a[data-link]').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#/${navKey}`));
  mount?.(main);
  mountMotion(main); mountMotion2(main); mountReveals(main); mountParallax(main); mountMagnetic(main);
  if (!document.body.classList.contains('is-loading')) renderPhotosDeferred();
  if (keepScroll) scrollTo(0, y); else scrollTo({ top: 0, behavior: 'instant' });
  headerOnScroll();
}
let firstRoute = true, navBusy = false;
async function navigate() {
  closeMobileNav();
  if ($('#search').classList.contains('open')) closeSearch();
  if ($('#modal').classList.contains('open')) closeQuick();
  if ($('#drawer').classList.contains('open')) closeDrawer();
  if (firstRoute || reduceMotion) { firstRoute = false; renderRoute(); return; }
  // same page, only query changed (shop filters) — no curtain
  if (navBusy) return renderRoute();
  navBusy = true;
  const c = $('#curtain');
  c.classList.remove('out'); c.classList.add('in');
  await new Promise((r) => setTimeout(r, 560));
  renderRoute();
  $('#main').focus({ preventScroll: true });
  c.classList.remove('in'); c.classList.add('out');
  setTimeout(() => { c.classList.remove('out'); navBusy = false; }, 720);
}
window.addEventListener('hashchange', navigate);

/* ==========================================================================
   GLOBAL EVENTS
   ========================================================================== */
function closeMobileNav() {
  $('#mobileNav').classList.remove('open'); $('#mobileNav').setAttribute('aria-hidden', 'true');
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  if (!$('#drawer').classList.contains('open') && !$('#modal').classList.contains('open') && !$('#search').classList.contains('open')) document.body.classList.remove('no-scroll');
}
$('#menuBtn').addEventListener('click', () => {
  const open = !$('#mobileNav').classList.contains('open');
  if (!open) return closeMobileNav();
  $('#mobileNav').classList.add('open'); $('#mobileNav').setAttribute('aria-hidden', 'false');
  $('#menuBtn').setAttribute('aria-expanded', 'true'); document.body.classList.add('no-scroll');
});
$('#cartBtn').addEventListener('click', openDrawer);
$('#scrim').addEventListener('click', closeDrawer);
$('#searchBtn').addEventListener('click', openSearch);
$('#searchClose').addEventListener('click', closeSearch);
$('#searchInput').addEventListener('input', (e) => renderSearch(e.target.value));
$('#searchInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const q = e.target.value.trim(); closeSearch(); location.hash = `#/shop${q ? '?q=' + encodeURIComponent(q) : ''}`; } });
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeQuick(); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if ($('#modal').classList.contains('open')) closeQuick();
    else if ($('#search').classList.contains('open')) closeSearch();
    else if ($('#drawer').classList.contains('open')) closeDrawer();
    else closeMobileNav();
  }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});

/* FAQs: one answer open at a time, with a smooth open and close */
const ACCORDIONS = '.faq-list, .v2-faq, .accordion';
function slideDetails(d, open) {
  const from = d.offsetHeight;
  d._slide?.cancel();
  d.open = false; const shut = d.offsetHeight;
  d.open = true; const full = d.offsetHeight;
  d.classList.toggle('is-closing', !open);
  const done = () => { d.open = open; d.classList.remove('is-closing'); d.style.overflow = ''; d._slide = null; };
  if (reduceMotion) { done(); return; }
  d.style.overflow = 'hidden';
  const a = d._slide = d.animate({ height: [from + 'px', (open ? full : shut) + 'px'] }, { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  a.onfinish = done;
}
document.addEventListener('click', (e) => {
  const d = e.target.closest('summary')?.parentElement, box = d?.closest(ACCORDIONS);
  if (!box) return;
  e.preventDefault();
  const isOpen = (x) => x.open && !x.classList.contains('is-closing');
  const open = !isOpen(d);
  if (open) $$('details', box).forEach((x) => { if (x !== d && isOpen(x)) slideDetails(x, false); });
  slideDetails(d, open);
});

document.addEventListener('click', (e) => {
  const t = e.target;
  let el;
  if ((el = t.closest('[data-scroll]'))) {
    e.preventDefault(); closeMobileNav();
    const id = el.dataset.scroll;
    if (route.name === '' || route.name === 'collection') $('#' + id)?.scrollIntoView({ behavior: 'smooth' });
    else { homeState.pendingScroll = id; location.hash = '#/'; }
    return;
  }
  if ((el = t.closest('[data-add]'))) { addToCart(el.dataset.add, 1); return; }
  if ((el = t.closest('[data-add-qty]'))) {
    const q = parseInt($(`[data-qty="${el.dataset.from}"] input`)?.value, 10) || 1;
    addToCart(el.dataset.addQty, q);
    if (el.dataset.from === 'qv') closeQuick();
    return;
  }
  if ((el = t.closest('[data-quick]'))) { openQuick(el.dataset.quick); return; }
  if ((el = t.closest('[data-wish]'))) { toggleWish(el.dataset.wish); return; }
  if ((el = t.closest('[data-remove]'))) { setQty(el.dataset.remove, 0); if (route.name === 'cart') renderRoute(true); return; }
  if ((el = t.closest('[data-step]'))) {
    const box = el.closest('[data-qty]'), input = $('input', box);
    const v = Math.max(1, Math.min(99, (parseInt(input.value, 10) || 1) + Number(el.dataset.step)));
    const id = box.dataset.qty;
    if (byId(id)) {                                            // a cart line
      if (Number(el.dataset.step) < 0 && parseInt(input.value, 10) <= 1) { setQty(id, 0); }
      else setQty(id, v);
      if (route.name === 'cart') renderRoute(true);
    } else input.value = v;
    return;
  }
  if ((el = t.closest('[data-search-term]'))) { $('#searchInput').value = el.dataset.searchTerm; renderSearch(el.dataset.searchTerm); return; }
  if (t.closest('[data-close-drawer]')) { closeDrawer(); }
  if (t.closest('[data-close-modal]')) { closeQuick(); }
  if (t.closest('.search-item')) { closeSearch(); }
  if ((el = t.closest('[data-social]'))) { const url = SOCIAL[el.dataset.social]; if (!url || url === '#') { e.preventDefault(); toast('Social links: add your handles in js/data.js'); } }
});
document.addEventListener('pointerover', (e) => {
  const im = e.target.closest('.card')?.querySelector('img[data-alt]');
  if (im) { im.src = img(byId(im.dataset.alt), 'pack'); im.removeAttribute('data-alt'); }
});
document.addEventListener('change', (e) => {
  const input = e.target.closest('[data-qty] input'); if (!input) return;
  const id = input.closest('[data-qty]').dataset.qty;
  const v = Math.max(1, Math.min(99, parseInt(input.value, 10) || 1));
  input.value = v;
  if (byId(id)) { setQty(id, v); if (route.name === 'cart') renderRoute(true); }
});
{
  // Footer contact column: only details that are set in data.js SOCIAL are shown
  const ic = {
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    form: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg>',
  };
  const rows = [];
  if (SOCIAL.email) rows.push(`<a class="fc" href="mailto:${SOCIAL.email}">${ic.mail}<span><small>Email</small>${esc(SOCIAL.email)}</span></a>`);
  if (SOCIAL.phone) rows.push(`<a class="fc" href="tel:${SOCIAL.phone.replace(/\s/g, '')}">${ic.phone}<span><small>Phone</small>${esc(SOCIAL.phone)}</span></a>`);
  if (SOCIAL.whatsapp) rows.push(`<a class="fc" href="https://wa.me/${SOCIAL.whatsapp}" target="_blank" rel="noopener">${ic.chat}<span><small>WhatsApp</small>Chat with us</span></a>`);
  if (SOCIAL.address) rows.push(`<span class="fc">${ic.pin}<span><small>Address</small>${esc(SOCIAL.address)}</span></span>`);
  rows.push(`<a class="fc" href="#/contact" data-link>${ic.form}<span><small>Message</small>Contact form</span></a>`);
  $('#footerContact').insertAdjacentHTML('beforeend', rows.join(''));
}
document.addEventListener('cart:change', () => { if (route.name === 'checkout' && !state.cart.length && !location.hash.includes('order')) renderRoute(); });
$('#year').textContent = new Date().getFullYear();
$$('[data-social]').forEach((a) => { const u = SOCIAL[a.dataset.social]; if (u && u !== '#') { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } });

/* ==========================================================================
   BOOT — loader covers font loading, 3D engine and product renders
   ========================================================================== */
async function boot() {
  const bar = $('#loaderBar');
  const progress = (v) => (bar.style.transform = `scaleX(${v})`);
  progress(0.08);
  try { await Promise.race([Promise.all([document.fonts.load('600 64px "Quicksand"'), document.fonts.load('400 16px "Nunito"'), document.fonts.load('400 30px "Jost"'), document.fonts.load('600 60px "Oswald"'), document.fonts.load('600 30px "Jost"')]), new Promise((r) => setTimeout(r, 2500))]); } catch {}
  progress(0.2);
  try {
    const mod = await import('./soap3d.js');
    if (mod.webglAvailable()) { await mod.preloadLogo(); three = mod; }
  } catch (e) { console.warn('3D engine unavailable, using static imagery', e); }
  progress(0.35);
  if (three) {
    let n = 0;
    for (const p of PRODUCTS) { img(p, 'hero'); n++; progress(0.35 + (n / PRODUCTS.length) * 0.6); await nextFrame(); }
  }
  progress(1);
  updateBadges(); renderDrawer();
  navigate();
  await new Promise((r) => setTimeout(r, 350));
  $('#loader').classList.add('done');
  document.body.classList.remove('is-loading');
  setTimeout(() => $('#loader').remove(), 1300);
  setTimeout(renderShotsDeferred, 900);
}
boot();
