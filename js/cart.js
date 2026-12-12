
(() => {
  const cfg = window.SITE_CONFIG || {};
  const STORE = 'ikanSalaiBangAL_cart_v2';
  let cart = readCart();

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function readCart() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || '{}');
    } catch (e) {
      return {};
    }
  }

  function save() {
    localStorage.setItem(STORE, JSON.stringify(cart));
    render();
  }

  function money(v) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(v || 0);
  }

  function toast(msg) {
    const el = $('.toast');
    if (!el) return;

    el.textContent = msg;
    el.classList.add('show');

    clearTimeout(toast.t);
    toast.t = setTimeout(() => {
      el.classList.remove('show');
    }, 2300);
  }

  function count() {
    return Object.values(cart).reduce((n, q) => n + q, 0);
  }

  function render() {
    $$('.cart-count').forEach(x => {
      x.textContent = count();
    });

    $$('[data-price-label]').forEach(el => {
      const p = cfg.products[el.dataset.priceLabel];
      if (!p) return;

      el.textContent = p.price ? money(p.price) : 'Hubungi untuk harga';
    });

    const wrap = $('.cart-items');
    if (!wrap) return;

    wrap.innerHTML = '';
    let subtotal = 0;
    let hasUnknown = false;

    Object.entries(cart).forEach(([id, qty]) => {
      const p = cfg.products[id];
      if (!p) return;

      if (p.price == null) {
        hasUnknown = true;
      } else {
        subtotal += p.price * qty;
      }

      const item = document.createElement('div');
      item.className = 'cart-item';

      item.innerHTML = `
        <img src="${p.image}" alt="">
        <div>
          <h3>${p.name}</h3>
          <small>
            ${p.price ? money(p.price) : 'Harga dikonfirmasi via WhatsApp'}
          </small>
          <div class="qty-controls">
            <button type="button" data-minus="${id}" aria-label="Kurangi">−</button>
            <b>${qty}</b>
            <button type="button" data-plus="${id}" aria-label="Tambah">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-remove="${id}" aria-label="Hapus">×</button>
      `;

      wrap.append(item);
    });

    $('.cart-empty')?.classList.toggle('show', count() === 0);
    $('.cart-summary')?.classList.toggle('empty', count() === 0);

    if ($('.cart-subtotal')) {
      $('.cart-subtotal').textContent = money(subtotal);
    }

    if ($('.price-warning')) {
      $('.price-warning').hidden = !hasUnknown;
    }
  }

  function add(id) {
    if (!cfg.products[id]) return;

    cart[id] = (cart[id] || 0) + 1;
    save();
    toast(cfg.products[id].name + ' ditambahkan ke keranjang');
    openDrawer();
  }

  function openDrawer() {
    const d = $('.cart-drawer');
    const b = $('.drawer-backdrop');

    d?.classList.add('open');
    b?.classList.add('show');
    d?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  }

  function closeDrawer() {
    const d = $('.cart-drawer');
    const b = $('.drawer-backdrop');

    d?.classList.remove('open');
    b?.classList.remove('show');
    d?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
  }

  function openCheckout() {
    if (!count()) {
      return toast('Keranjang masih kosong');
    }

    closeDrawer();

    $('.checkout-modal')?.classList.add('open');
    $('.checkout-modal')?.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  }

  function closeCheckout() {
    $('.checkout-modal')?.classList.remove('open');
    $('.checkout-modal')?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
  }

  function orderText(data) {
    const lines = Object.entries(cart).map(([id, q]) => {
      const p = cfg.products[id];

      return `- ${p.name} x${q}: ${
        p.price ? money(p.price * q) : 'Harga perlu dikonfirmasi'
      }`;
    });

    const total = Object.entries(cart).reduce((s, [id, q]) => {
      return s + (cfg.products[id].price || 0) * q;
    }, 0);

    return `Halo Ikan Salai Bang AL, saya ingin memesan:

${lines.join('\n')}

Subtotal produk dengan harga tersedia: ${money(total)}

Nama: ${data.name}
Nomor WhatsApp: ${data.phone}
Catatan/alamat: ${data.notes || '-'}

Mohon konfirmasi pesanan dan harga produk. Terima kasih.`;
  }

  document.addEventListener('click', e => {
    const addBtn = e.target.closest('.add-to-cart');

    if (addBtn) {
      add(addBtn.dataset.product);
      return;
    }

    const plus = e.target.closest('[data-plus]');

    if (plus) {
      const id = plus.dataset.plus;
      cart[id] = (cart[id] || 0) + 1;
      save();
      return;
    }

    const minus = e.target.closest('[data-minus]');

    if (minus) {
      const id = minus.dataset.minus;
      cart[id] = Math.max(0, (cart[id] || 0) - 1);

      if (!cart[id]) delete cart[id];

      save();
      return;
    }

    const remove = e.target.closest('[data-remove]');

    if (remove) {
      delete cart[remove.dataset.remove];
      save();
      toast('Produk dihapus dari keranjang');
      return;
    }

    if (e.target.closest('.cart-open')) openDrawer();

    if (
      e.target.closest('.cart-close') ||
      e.target.classList.contains('drawer-backdrop')
    ) {
      closeDrawer();
    }

    if (e.target.closest('.checkout-start')) openCheckout();

    if (e.target.closest('.checkout-close')) closeCheckout();

    if (e.target.classList.contains('checkout-modal')) closeCheckout();
  });

  $('#checkout-form')?.addEventListener('submit', e => {
    e.preventDefault();

    const data = Object.fromEntries(
      new FormData(e.currentTarget).entries()
    );

    const message = orderText(data);

    const url = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(message)}`;

    // Menyiapkan data produk untuk Google Sheets
    const items = Object.entries(cart).map(([id, quantity]) => {
      const p = cfg.products[id];

      return {
        name: p.name,
        quantity: quantity,
        price: p.price || 0,
        subtotal: (p.price || 0) * quantity
      };
    });

    const subtotal = items.reduce((sum, item) => {
      return sum + item.subtotal;
    }, 0);

    // Format data disesuaikan dengan Google Apps Script
    const orderData = {
      orderId: 'SALAI-' + Date.now(),
      name: data.name,
      phone: data.phone,
      notes: data.notes || '',
      products: items,
      quantity: count(),
      subtotal: subtotal
    };

    // Mengirim data pesanan ke Google Sheets
    if (cfg.googleScriptUrl) {
      fetch(cfg.googleScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify(orderData)
      }).catch(error => {
        console.error('Gagal mengirim data pesanan:', error);
      });
    }

    // Membuka WhatsApp
    window.open(url, '_blank', 'noopener');

    cart = {};
    save();
    e.currentTarget.reset();
    closeCheckout();

    toast('Pesanan disiapkan. Silakan kirim melalui WhatsApp.');
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeCheckout();
    }
  });

  render();

  window.IkanSalaiCart = {
    open: openDrawer,
    add,
    render
  };
})();
