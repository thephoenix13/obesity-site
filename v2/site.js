/* ObeWell v2 — Shared site logic */

const PRODUCTS_URL = '../products.json';

/* ===== CART ===== */
function getCart() {
  try { return JSON.parse(localStorage.getItem('ow_cart') || '{}'); } catch(e) { return {}; }
}
function setCart(c) {
  try { localStorage.setItem('ow_cart', JSON.stringify(c)); } catch(e) {}
}
function addToCart(id, qty) {
  id = String(id); qty = qty || 1;
  const c = getCart();
  c[id] = (c[id] || 0) + qty;
  setCart(c);
  updateCartCount();
  return c;
}
function getCartQty(id) {
  return getCart()[String(id)] || 0;
}
function getCartItemCount() {
  return Object.values(getCart()).reduce((a, b) => a + b, 0);
}
function updateCartCount() {
  const n = getCartItemCount();
  document.querySelectorAll('.cart-count, .cart-badge').forEach(el => {
    el.textContent = n;
  });
}

/* ===== PRODUCTS ===== */
let _cache = null;
async function loadProducts() {
  if (_cache) return _cache;
  const r = await fetch(PRODUCTS_URL);
  _cache = await r.json();
  return _cache;
}

function esc(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function prodCardHTML(p, inScroll) {
  const disc = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const stars = p.rating ? Number(p.rating).toFixed(1) : '4.2';
  const revs  = p.reviews ? Number(p.reviews).toLocaleString('en-IN') : '—';
  const inCart = getCartQty(p.id) > 0;
  return `<a href="product.html?id=${p.id}" class="prod-card">
    ${disc ? `<div class="prod-disc">${disc}% OFF</div>` : ''}
    <div class="prod-card-img">
      <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
    </div>
    <div class="prod-card-body">
      ${p.rating ? `<div class="prod-rrow">
        <span class="prod-stars">★ ${stars}</span>
        <span class="prod-revs">(${revs})</span>
      </div>` : ''}
      <div class="prod-name">${esc(p.name)}</div>
      <div class="prod-prow">
        <span class="prod-price">₹${Number(p.price).toLocaleString('en-IN')}</span>
        ${p.mrp && p.mrp > p.price ? `<span class="prod-mrp">₹${Number(p.mrp).toLocaleString('en-IN')}</span>` : ''}
        ${disc ? `<span class="prod-off">${disc}% off</span>` : ''}
      </div>
      <button class="btn-add${inCart ? ' incart' : ''}" data-pid="${p.id}">${inCart ? '✓ Added' : 'Add to Cart'}</button>
    </div>
  </a>`;
}

/* delegate click for Add buttons */
document.addEventListener('click', e => {
  const btn = e.target.closest('.btn-add');
  if (!btn || btn.classList.contains('incart')) return;
  e.preventDefault(); e.stopPropagation();
  const id = btn.dataset.pid;
  if (!id) return;
  addToCart(id);
  btn.textContent = '✓ Added';
  btn.classList.add('incart');
});

/* ===== SHARED HEADER ACTIVE STATE ===== */
function highlightNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.svc-link, .catnav-link').forEach(a => {
    const href = (a.getAttribute('href') || '').split('?')[0].split('#')[0].split('/').pop();
    if (href === page) a.classList.add('active');
  });
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  highlightNav();
});
