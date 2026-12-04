/* ============================================================
   ObeWell — Shared site script
   Mobile menu · Announce · Back-to-top · Cart · Wishlist · FAQ
   ============================================================ */

(function () {
  'use strict';

  /* ── CART STORAGE ── */
  var Cart = {
    _key: 'ow_cart',

    get: function () {
      try { return JSON.parse(localStorage.getItem(this._key) || '[]'); }
      catch (_) { return []; }
    },

    save: function (items) {
      try { localStorage.setItem(this._key, JSON.stringify(items)); } catch (_) {}
    },

    count: function () {
      return this.get().reduce(function (s, i) { return s + i.qty; }, 0);
    },

    add: function (product, qty) {
      var items = this.get();
      var existing = items.find(function (i) { return i.id === product.id; });
      if (existing) {
        existing.qty = Math.min(10, existing.qty + qty);
      } else {
        items.push({
          id: product.id,
          name: product.name,
          price: product.price,
          emoji: product.emoji || '📦',
          qty: qty || 1,
        });
      }
      this.save(items);
      this._broadcast();
    },

    remove: function (id) {
      var items = this.get().filter(function (i) { return i.id !== id; });
      this.save(items);
      this._broadcast();
    },

    updateQty: function (id, qty) {
      var items = this.get().map(function (i) {
        return i.id === id ? Object.assign({}, i, { qty: Math.max(0, Math.min(10, qty)) }) : i;
      }).filter(function (i) { return i.qty > 0; });
      this.save(items);
      this._broadcast();
    },

    clear: function () { this.save([]); this._broadcast(); },

    _broadcast: function () {
      updateCartBadges(this.count());
      window.dispatchEvent(new CustomEvent('ow:cart-updated'));
    },
  };

  /* ── UPDATE ALL CART BADGES ── */
  function updateCartBadges(count) {
    // text-based cart buttons like "Cart (0)"
    document.querySelectorAll('.cart-btn span:last-child').forEach(function (el) {
      var text = el.textContent;
      if (/Cart/.test(text)) {
        el.textContent = count > 0 ? 'Cart (' + count + ')' : 'Cart';
      }
    });
    // badge elements
    document.querySelectorAll('.cart-badge').forEach(function (el) {
      el.textContent = count;
      el.hidden = count === 0;
    });
  }

  /* ── ANNOUNCE BAR ── */
  function initAnnounce() {
    var spans = document.querySelectorAll('.announce span');
    if (!spans.length) return;
    var cur = 0;
    spans[0].classList.add('active');
    setInterval(function () {
      spans[cur].classList.remove('active');
      cur = (cur + 1) % spans.length;
      spans[cur].classList.add('active');
    }, 3500);
  }

  /* ── MOBILE MENU ── */
  function initMobileMenu() {
    var btn = document.getElementById('mobMenuBtn');
    var drawer = document.getElementById('mobDrawer');
    var overlay = document.getElementById('mobOverlay');
    var closeBtn = document.getElementById('mobClose');
    if (!btn || !drawer) return;

    function open() {
      drawer.classList.add('open');
      if (overlay) overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      btn.setAttribute('aria-expanded', 'true');
    }
    function close() {
      drawer.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
      document.body.style.overflow = '';
      btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', function () {
      drawer.classList.contains('open') ? close() : open();
    });
    if (overlay) overlay.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) close();
    });

    var path = location.pathname.split('/').pop() || 'index.html';
    drawer.querySelectorAll('a').forEach(function (a) {
      if (a.getAttribute('href') === path) a.classList.add('active');
    });
  }

  /* ── BACK TO TOP ── */
  function initBackToTop() {
    var btn = document.getElementById('backToTop');
    if (!btn) return;
    function update() { btn.classList.toggle('visible', window.scrollY > 300); }
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    update();
  }

  /* ── WISHLIST ── */
  function initWishlist() {
    document.querySelectorAll('.card-wishlist').forEach(function (btn) {
      btn.addEventListener('click', function () {
        this.classList.toggle('active');
        this.textContent = this.classList.contains('active') ? '❤️' : '🤍';
      });
    });
  }

  /* ── FAQ ACCORDION ── */
  function initFaq() {
    document.querySelectorAll('.faq-q').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = this.closest('.faq-item');
        var isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(function (i) { i.classList.remove('open'); });
        if (!isOpen) item.classList.add('open');
      });
    });
  }

  /* ── CART BUTTON NAVIGATION ── */
  function initCartBtn() {
    document.querySelectorAll('.cart-btn').forEach(function(btn) {
      btn.addEventListener('click', function() { location.href = 'cart.html'; });
    });
  }

  /* ── INIT ── */
  document.addEventListener('DOMContentLoaded', function () {
    initAnnounce();
    initMobileMenu();
    initBackToTop();
    updateCartBadges(Cart.count());
    initWishlist();
    initFaq();
    initCartBtn();
  });

  /* ── EXPOSE GLOBALLY ── */
  window.ObeCart = Cart;
})();
