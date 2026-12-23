const DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    name: 'Modular Desk Organizer',
    price: 17.60,
    wasPrice: 22.00,
    desc: 'Pen cup + drawers. Free model on Maker World — PLA, ~3–11h depending on variant. Christmas special!',
    emoji: '🗂️',
    color: 'from-sky-500 to-blue-600',
    image: 'https://makerworld.bblmw.com/makerworld/model/US53b8df8886ed29/design/2024-11-10_4658961e5a794.jpg?x-oss-process=image/resize,w_800/ignore-error,1',
    fileUrl: 'https://makerworld.com/en/models/773088-desk-organizer',
    license: 'Free on Maker World',
    onSale: true
  },
  {
    id: 'p2',
    name: 'Adjustable Phone Stand',
    price: 12.80,
    wasPrice: 16.00,
    desc: 'Fully adjustable angles. Free model on Maker World — PLA/PETG. Holiday deal.',
    emoji: '📱',
    color: 'from-violet-500 to-purple-600',
    image: 'https://makerworld.bblmw.com/makerworld/model/USbf51223a38ad28/design/6bda06e371eb76a1.jpg?x-oss-process=image/resize,w_800/ignore-error,1',
    fileUrl: 'https://makerworld.com/en/models/1569841-adjustable-phone-holder-stand',
    license: 'Free on Maker World',
    onSale: true
  },
  {
    id: 'p3',
    name: 'Snap Cable Clips (set)',
    price: 5.60,
    wasPrice: 8.00,
    desc: '5 mm desk cable organizer set. Free model — fast PLA print, no supports. Christmas sale.',
    emoji: '🔌',
    color: 'from-amber-500 to-orange-600',
    image: 'https://makerworld.bblmw.com/makerworld/model/USd8342ba1a3b0d2/design/ed22228e7748c6c9.jpeg?x-oss-process=image/resize,w_800/ignore-error,1',
    fileUrl: 'https://makerworld.com/en/models/3534955-snap-cable-clips-5-mm-desk-cable-organizer-set',
    license: 'Free on Maker World',
    onSale: true
  },
  {
    id: 'p4',
    name: 'Desk Edge Cable Clip',
    price: 7.00,
    wasPrice: 10.00,
    desc: 'Clips onto 14–25 mm desk edges, holds 4 cables. Free model on Maker World. On sale.',
    emoji: '📎',
    color: 'from-cyan-500 to-teal-600',
    image: 'https://makerworld.bblmw.com/makerworld/model/US8f88a671a61e49/design/67990601700b8846.png?x-oss-process=image/resize,w_800/ignore-error,1',
    fileUrl: 'https://makerworld.com/en/models/3729795-cable-clip-desk-cable-holder-cable-organizer',
    license: 'Free on Maker World',
    onSale: true
  },
  {
    id: 'p5',
    name: 'Hexagonal Storage Bin',
    price: 11.20,
    wasPrice: 14.00,
    desc: 'Hex pattern storage bin (~100×125×131 mm). Free model on Maker World. Holiday price.',
    emoji: '📦',
    color: 'from-rose-500 to-pink-600',
    image: 'https://makerworld.bblmw.com/makerworld/model/USaee49f5b2e3fb0/design/2024-12-09_c413a8d40a24.jpg?x-oss-process=image/resize,w_800/ignore-error,1',
    fileUrl: 'https://makerworld.com/en/models/864816-hexagonal-storage-bin',
    license: 'Free on Maker World',
    onSale: true
  },
  {
    id: 'p6',
    name: 'Gravity Phone Desk Stand',
    price: 19.60,
    wasPrice: 28.00,
    desc: 'Heavy-duty gravity clamp stand. Free model on Maker World — check hardware notes. Big Christmas cut.',
    emoji: '📱',
    color: 'from-emerald-500 to-teal-600',
    image: 'https://makerworld.bblmw.com/makerworld/model/USe8550147203ac5/design/32118a7a053ecee2.png?x-oss-process=image/resize,w_800/ignore-error,1',
    fileUrl: 'https://makerworld.com/en/models/2736212-gravity-adjustable-phone-desk-stand',
    license: 'Free on Maker World',
    onSale: true
  }
];

function money(n) {
  return '$' + (Number(n) || 0).toFixed(2);
}

function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 9);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.remove('opacity-0');
  t.classList.add('opacity-100');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    t.classList.add('opacity-0');
    t.classList.remove('opacity-100');
  }, 2200);
}

const CATALOG_VERSION = 3;

function getProducts() {
  try {
    const ver = localStorage.getItem('printforge_catalog_version');
    if (ver !== String(CATALOG_VERSION)) {
      localStorage.setItem('printforge_products', JSON.stringify(DEFAULT_PRODUCTS));
      localStorage.setItem('printforge_catalog_version', String(CATALOG_VERSION));
      return DEFAULT_PRODUCTS.slice();
    }
    const raw = localStorage.getItem('printforge_products');
    if (!raw) {
      localStorage.setItem('printforge_products', JSON.stringify(DEFAULT_PRODUCTS));
      localStorage.setItem('printforge_catalog_version', String(CATALOG_VERSION));
      return DEFAULT_PRODUCTS.slice();
    }
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : DEFAULT_PRODUCTS.slice();
  } catch (e) {
    return DEFAULT_PRODUCTS.slice();
  }
}

function setProducts(list) {
  localStorage.setItem('printforge_products', JSON.stringify(list));
  localStorage.setItem('printforge_catalog_version', String(CATALOG_VERSION));
  renderProducts();
  renderAdminProducts();
}

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem('printforge_orders') || '[]');
  } catch (e) {
    return [];
  }
}

function setOrders(list) {
  localStorage.setItem('printforge_orders', JSON.stringify(list));
  renderOrders();
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('printforge_cart') || '[]');
  } catch (e) {
    return [];
  }
}

function setCart(list) {
  localStorage.setItem('printforge_cart', JSON.stringify(list));
  renderCart();
}

function getSheetsWebhook() {
  return localStorage.getItem('printforge_sheets_webhook') || '';
}

function setSheetsWebhook(url) {
  localStorage.setItem('printforge_sheets_webhook', url || '');
}

function fileToResizedDataUrl(file, maxSide = 800, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Not an image'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image load failed'));
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) { h = Math.round(h * maxSide / w); w = maxSide; }
          else { w = Math.round(w * maxSide / h); h = maxSide; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

let pendingProductImage = null;

function setProductImagePreview(dataUrl) {
  const img = document.getElementById('productImagePreview');
  const ph = document.getElementById('productImagePlaceholder');
  const clearBtn = document.getElementById('clearProductImageBtn');
  if (!img) return;
  if (dataUrl) {
    img.src = dataUrl;
    img.classList.remove('hidden');
    if (ph) ph.classList.add('hidden');
    if (clearBtn) clearBtn.classList.remove('hidden');
  } else {
    img.removeAttribute('src');
    img.classList.add('hidden');
    if (ph) ph.classList.remove('hidden');
    if (clearBtn) clearBtn.classList.add('hidden');
  }
}

function applyView() {
  const view = (location.hash || '#shop').replace('#', '').split('-')[0] || 'shop';
  const unlocked = (typeof isAdminUnlocked === 'function')
    ? isAdminUnlocked()
    : (sessionStorage.getItem('printforge_admin_ok') === '1');
  const isAdmin = view === 'admin' && unlocked;
  document.getElementById('customerView').classList.toggle('hidden', isAdmin);
  document.getElementById('adminView').classList.toggle('hidden', !isAdmin);
  document.getElementById('navCustomer').classList.toggle('hidden', isAdmin);
  document.getElementById('navAdmin').classList.toggle('hidden', !isAdmin);
  document.getElementById('cartBtn').classList.toggle('hidden', isAdmin);
  document.title = isAdmin ? 'PrintForge Admin' : 'PrintForge — Shop';
  if (isAdmin) {
    renderAdminProducts();
    renderOrders();
    const wh = document.getElementById('sheetsWebhook');
    if (wh) wh.value = getSheetsWebhook();
  } else {
    renderProducts();
  }
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const products = getProducts();
  if (!products.length) {
    grid.innerHTML = '<p class="text-ink-500 col-span-full">No products yet. Admin can add some.</p>';
    return;
  }
  grid.innerHTML = products.map(p => {
    const sale = p.onSale || (p.wasPrice && p.wasPrice > p.price);
    const priceHtml = sale && p.wasPrice
      ? `<span class="was-price">${money(p.wasPrice)}</span><span class="text-lg font-bold sale-price">${money(p.price)}</span>`
      : `<span class="text-lg font-bold text-netlify-400">${money(p.price)}</span>`;
    const ribbon = sale ? '<span class="sale-ribbon">Sale</span>' : '';
    const cardCls = sale ? 'product-card-xmas' : '';
    return `
    <article class="bg-ink-900 border border-ink-700 rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition group relative ${cardCls}">
      ${ribbon}
      ${p.image
        ? `<div class="h-44 bg-ink-950 overflow-hidden"><img src="${p.image}" alt="${escapeHtml(p.name)}" class="w-full h-full object-cover" loading="lazy"></div>`
        : `<div class="h-36 bg-gradient-to-br ${p.color || 'from-sky-500 to-blue-600'} flex items-center justify-center text-5xl">${p.emoji || '📦'}</div>`}
      <div class="p-5">
        <h3 class="font-semibold text-ink-50 mb-1">${escapeHtml(p.name)}</h3>
        <p class="text-sm text-ink-400 mb-3 line-clamp-2">${escapeHtml(p.desc || '')}</p>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-baseline gap-1 flex-wrap">${priceHtml}</div>
          <button type="button" data-id="${p.id}" class="add-to-cart px-3.5 py-2 rounded-lg ${sale ? 'bg-red-600 hover:bg-red-500' : 'bg-netlify-500 hover:bg-netlify-400'} text-white text-sm font-semibold">Add to cart</button>
        </div>
      </div>
    </article>`;
  }).join('');
  grid.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = getProducts().find(x => x.id === btn.dataset.id);
      if (!p) return;
      const cart = getCart();
      const existing = cart.find(c => c.id === p.id);
      if (existing) existing.qty += 1;
      else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
      setCart(cart);
      showToast('Added to cart');
    });
  });
}

function renderAdminProducts() {
  const list = document.getElementById('adminProductList');
  const count = document.getElementById('adminProductCount');
  if (!list) return;
  const products = getProducts();
  if (count) count.textContent = products.length + ' product' + (products.length === 1 ? '' : 's');
  if (!products.length) {
    list.innerHTML = '<p class="text-ink-500 text-sm">No products. Add one on the left.</p>';
    return;
  }
  list.innerHTML = products.map(p => `
    <div class="flex items-start gap-3 p-3 rounded-xl bg-ink-950 border border-ink-700">
      ${p.image
        ? `<img src="${p.image}" alt="" class="w-12 h-12 rounded-lg object-cover shrink-0 border border-ink-700" loading="lazy">`
        : `<div class="w-12 h-12 rounded-lg bg-gradient-to-br ${p.color || 'from-sky-500 to-blue-600'} flex items-center justify-center text-xl shrink-0">${p.emoji || '📦'}</div>`}
      <div class="flex-1 min-w-0">
        <p class="font-medium text-ink-100 truncate">${escapeHtml(p.name)}</p>
        <p class="text-sm text-netlify-400">${p.wasPrice && p.wasPrice > p.price ? '<span class="was-price">' + money(p.wasPrice) + '</span> ' : ''}${money(p.price)}${p.onSale || (p.wasPrice && p.wasPrice > p.price) ? ' <span class="text-red-400 text-xs font-bold">SALE</span>' : ''}</p>
        <p class="text-xs text-ink-500 truncate">${escapeHtml(p.desc || '')}</p>
        ${p.fileUrl ? `<a href="${escapeHtml(p.fileUrl)}" target="_blank" rel="noopener" class="inline-flex mt-1 text-xs text-netlify-400 hover:text-netlify-300 underline">📁 Print files (Maker World)</a>` : ''}
      </div>
      <div class="flex flex-col gap-1">
        <button type="button" data-edit="${p.id}" class="text-xs px-2 py-1 rounded border border-ink-600 text-ink-300 hover:bg-ink-800">Edit</button>
        <button type="button" data-del="${p.id}" class="text-xs px-2 py-1 rounded border border-rose-800 text-rose-400 hover:bg-rose-950/40">Del</button>
      </div>
    </div>
  `).join('');
  list.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => startEditProduct(btn.dataset.edit));
  });
  list.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this product?')) return;
      setProducts(getProducts().filter(p => p.id !== btn.dataset.del));
      showToast('Product deleted');
    });
  });
}

let editingId = null;

function startEditProduct(id) {
  const p = getProducts().find(x => x.id === id);
  if (!p) return;
  editingId = id;
  document.getElementById('productFormTitle').textContent = 'Edit product';
  document.getElementById('productName').value = p.name;
  document.getElementById('productPrice').value = p.price;
  document.getElementById('productDesc').value = p.desc || '';
  document.getElementById('productEmoji').value = p.emoji || '';
  document.getElementById('productColor').value = p.color || 'from-sky-500 to-blue-600';
  const fileUrlEl = document.getElementById('productFileUrl');
  if (fileUrlEl) fileUrlEl.value = p.fileUrl || '';
  pendingProductImage = p.image || null;
  setProductImagePreview(pendingProductImage);
  const fileInput = document.getElementById('productImage');
  if (fileInput) fileInput.value = '';
  document.getElementById('cancelEditBtn').classList.remove('hidden');
}

function cancelEdit() {
  editingId = null;
  pendingProductImage = null;
  document.getElementById('productFormTitle').textContent = 'Add product';
  document.getElementById('productForm').reset();
  setProductImagePreview(null);
  document.getElementById('cancelEditBtn').classList.add('hidden');
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderCart() {
  const items = getCart();
  const countEl = document.getElementById('cartCount');
  const list = document.getElementById('cartItems');
  const sub = document.getElementById('cartSubtotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const totalQty = items.reduce((a, c) => a + c.qty, 0);
  const total = items.reduce((a, c) => a + c.qty * c.price, 0);
  if (countEl) {
    if (totalQty > 0) {
      countEl.textContent = totalQty;
      countEl.classList.remove('hidden');
    } else {
      countEl.classList.add('hidden');
    }
  }
  if (sub) sub.textContent = money(total);
  if (checkoutBtn) checkoutBtn.disabled = items.length === 0;
  if (!list) return;
  if (!items.length) {
    list.innerHTML = '<p class="text-ink-500 text-sm">Your cart is empty.</p>';
    return;
  }
  list.innerHTML = items.map(c => `
    <div class="flex items-center gap-3">
      <div class="flex-1 min-w-0">
        <p class="font-medium text-ink-100 truncate">${escapeHtml(c.name)}</p>
        <p class="text-sm text-ink-400">${money(c.price)} × ${c.qty}</p>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" data-dec="${c.id}" class="w-7 h-7 rounded border border-ink-600 text-ink-300 hover:bg-ink-800">−</button>
        <span class="w-6 text-center text-sm">${c.qty}</span>
        <button type="button" data-inc="${c.id}" class="w-7 h-7 rounded border border-ink-600 text-ink-300 hover:bg-ink-800">+</button>
      </div>
    </div>
  `).join('');
  list.querySelectorAll('[data-inc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cart = getCart();
      const item = cart.find(x => x.id === btn.dataset.inc);
      if (item) item.qty += 1;
      setCart(cart);
    });
  });
  list.querySelectorAll('[data-dec]').forEach(btn => {
    btn.addEventListener('click', () => {
      let cart = getCart();
      const item = cart.find(x => x.id === btn.dataset.dec);
      if (!item) return;
      item.qty -= 1;
      if (item.qty <= 0) cart = cart.filter(x => x.id !== item.id);
      setCart(cart);
    });
  });
}

function openCart() {
  document.getElementById('cartOverlay').classList.remove('hidden');
  requestAnimationFrame(() => {
    document.getElementById('cartOverlay').classList.remove('opacity-0');
    document.getElementById('cartDrawer').classList.remove('translate-x-full');
  });
}

function closeCart() {
  document.getElementById('cartOverlay').classList.add('opacity-0');
  document.getElementById('cartDrawer').classList.add('translate-x-full');
  setTimeout(() => document.getElementById('cartOverlay').classList.add('hidden'), 300);
}

function openCheckout() {
  const items = getCart();
  if (!items.length) return;
  const total = items.reduce((a, c) => a + c.qty * c.price, 0);
  document.getElementById('checkoutTotal').textContent = money(total);
  const modal = document.getElementById('checkoutModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeCheckout() {
  const modal = document.getElementById('checkoutModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

let lastOrder = null;

function placeOrder(data) {
  const items = getCart();
  if (!items.length) return;
  const total = items.reduce((a, c) => a + c.qty * c.price, 0);
  const order = {
    id: uid('ORD-'),
    createdAt: new Date().toISOString(),
    customer: data,
    items: items.map(i => ({ ...i })),
    total
  };
  const orders = getOrders();
  orders.unshift(order);
  setOrders(orders);
  setCart([]);
  lastOrder = order;
  closeCheckout();
  closeCart();
  postToSheets(order);
  const success = document.getElementById('successModal');
  document.getElementById('successOrderId').textContent = order.id;
  document.getElementById('successTotal').textContent = money(order.total);
  success.classList.remove('hidden');
  success.classList.add('flex');
  showToast('Order placed');
}

function closeSuccess() {
  const success = document.getElementById('successModal');
  success.classList.add('hidden');
  success.classList.remove('flex');
}

function postToSheets(order) {
  const url = getSheetsWebhook();
  if (!url) return;
  const payload = {
    id: order.id,
    date: order.createdAt,
    name: order.customer.name,
    email: order.customer.email,
    phone: order.customer.phone || '',
    address: order.customer.address || '',
    notes: order.customer.notes || '',
    total: order.total,
    items: order.items.map(i => i.name + ' x' + i.qty).join('; ')
  };
  fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

function renderOrders() {
  const list = document.getElementById('ordersList');
  const count = document.getElementById('ordersCount');
  if (!list) return;
  const orders = getOrders();
  if (count) count.textContent = orders.length + ' order' + (orders.length === 1 ? '' : 's');
  if (!orders.length) {
    list.innerHTML = '<p class="text-ink-500 text-sm">No orders yet.</p>';
    return;
  }
  list.innerHTML = orders.map(o => `
    <div class="bg-ink-900 border border-ink-700 rounded-2xl p-4">
      <div class="flex flex-wrap items-start justify-between gap-2 mb-2">
        <div>
          <p class="font-semibold text-ink-50">${escapeHtml(o.id)}</p>
          <p class="text-xs text-ink-500">${new Date(o.createdAt).toLocaleString()}</p>
        </div>
        <p class="font-bold text-netlify-400">${money(o.total)}</p>
      </div>
      <p class="text-sm text-ink-300">${escapeHtml(o.customer?.name || '')} · ${escapeHtml(o.customer?.email || '')}</p>
      ${o.customer?.phone ? '<p class="text-sm text-ink-400">' + escapeHtml(o.customer.phone) + '</p>' : ''}
      ${o.customer?.address ? '<p class="text-sm text-ink-500">' + escapeHtml(o.customer.address) + '</p>' : ''}
      <ul class="mt-2 text-sm text-ink-400 space-y-0.5">
        ${o.items.map(i => '<li>' + escapeHtml(i.name) + ' × ' + i.qty + ' — ' + money(i.price * i.qty) + '</li>').join('')}
      </ul>
      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" data-print="${o.id}" data-kind="customer" class="text-xs px-3 py-1.5 rounded-lg border border-ink-600 text-ink-200 hover:bg-ink-800">Customer receipt</button>
        <button type="button" data-print="${o.id}" data-kind="cashier" class="text-xs px-3 py-1.5 rounded-lg border border-ink-600 text-ink-200 hover:bg-ink-800">Cashier receipt</button>
      </div>
    </div>
  `).join('');
  list.querySelectorAll('[data-print]').forEach(btn => {
    btn.addEventListener('click', () => {
      const order = getOrders().find(x => x.id === btn.dataset.print);
      if (!order) return;
      if (btn.dataset.kind === 'customer') printCustomerReceipt(order);
      else printCashierReceipt(order);
    });
  });
}

function openPrintWindow(title, bodyHtml) {
  const w = window.open('', '_blank', 'width=480,height=640');
  if (!w) {
    showToast('Allow pop-ups to print');
    return;
  }
  w.document.write('<!DOCTYPE html><html><head><title>' + title + '</title>' +
    '<style>' +
    'body{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#111;margin:24px}' +
    'h1{font-size:16px;margin:0 0 4px}.muted{color:#555}' +
    'table{width:100%;border-collapse:collapse;margin:12px 0}' +
    'th,td{text-align:left;padding:4px 0;border-bottom:1px solid #ddd}' +
    'th{font-size:11px;color:#555}.right{text-align:right}.total{font-weight:700;font-size:14px}' +
    '@media print{body{margin:0}}' +
    '</style></head><body>' + bodyHtml +
    '<script>window.onload=function(){window.print();}<\/script></body></html>');
  w.document.close();
}

function printCostReceipt() {
  const fil = num('filWeight') * num('filPrice') / 1000;
  const dep = num('printHours') * num('machineRate');
  const elec = (num('powerW') / 1000) * num('printHours') * num('elecRate');
  const laborPrep = (num('prepModel') + num('prepSlice') + num('prepStart')) / 60 * num('laborRate');
  const laborPost = (num('postRemove') + num('postSupport') + num('postExtra')) / 60 * num('laborRate');
  const base = fil + dep + elec + laborPrep + laborPost;
  const fail = base * (num('failRate') / 100);
  const cost = (base + fail) * num('loops');
  const margin = num('margin') / 100;
  const sell = cost / (1 - margin);
  const profit = sell - cost;
  const html =
    '<h1>PrintForge — Cost receipt</h1>' +
    '<p class="muted">' + new Date().toLocaleString() + '</p>' +
    '<table>' +
    '<tr><td>Filament</td><td class="right">' + money(fil) + '</td></tr>' +
    '<tr><td>Depreciation</td><td class="right">' + money(dep) + '</td></tr>' +
    '<tr><td>Electricity</td><td class="right">' + money(elec) + '</td></tr>' +
    '<tr><td>Labor prep</td><td class="right">' + money(laborPrep) + '</td></tr>' +
    '<tr><td>Labor post</td><td class="right">' + money(laborPost) + '</td></tr>' +
    '<tr><td>Failure buffer</td><td class="right">' + money(fail) + '</td></tr>' +
    '<tr><td>Loops</td><td class="right">' + num('loops') + '</td></tr>' +
    '<tr class="total"><td>Cost</td><td class="right">' + money(cost) + '</td></tr>' +
    '<tr><td>Margin</td><td class="right">' + num('margin') + '%</td></tr>' +
    '<tr class="total"><td>Sell price</td><td class="right">' + money(sell) + '</td></tr>' +
    '<tr><td>Profit</td><td class="right">' + money(profit) + '</td></tr>' +
    '</table>';
  openPrintWindow('Cost receipt', html);
}

function printCashierReceipt(order) {
  const lines = order.items.map(i =>
    '<tr><td>' + escapeHtml(i.name) + ' × ' + i.qty + '</td><td class="right">' + money(i.price * i.qty) + '</td></tr>'
  ).join('');
  const html =
    '<h1>PrintForge — Cashier</h1>' +
    '<p class="muted">' + order.id + ' · ' + new Date(order.createdAt).toLocaleString() + '</p>' +
    '<p><strong>Customer</strong><br>' + escapeHtml(order.customer?.name || '') + '<br>' +
    escapeHtml(order.customer?.email || '') + '<br>' + escapeHtml(order.customer?.phone || '') + '</p>' +
    (order.customer?.address ? '<p><strong>Address</strong><br>' + escapeHtml(order.customer.address) + '</p>' : '') +
    (order.customer?.notes ? '<p><strong>Notes</strong><br>' + escapeHtml(order.customer.notes) + '</p>' : '') +
    '<table><thead><tr><th>Item</th><th class="right">Amount</th></tr></thead><tbody>' + lines + '</tbody></table>' +
    '<p class="total">Total: ' + money(order.total) + '</p>';
  openPrintWindow('Cashier receipt', html);
}

function printCustomerReceipt(order) {
  const lines = order.items.map(i =>
    '<tr><td>' + escapeHtml(i.name) + ' × ' + i.qty + '</td><td class="right">' + money(i.price * i.qty) + '</td></tr>'
  ).join('');
  const html =
    '<h1>PrintForge</h1>' +
    '<p class="muted">Thank you for your order</p>' +
    '<p class="muted">' + order.id + ' · ' + new Date(order.createdAt).toLocaleString() + '</p>' +
    '<table><thead><tr><th>Item</th><th class="right">Amount</th></tr></thead><tbody>' + lines + '</tbody></table>' +
    '<p class="total">Total: ' + money(order.total) + '</p>' +
    '<p class="muted">We will contact you about payment and shipping.</p>';
  openPrintWindow('Customer receipt', html);
}

function num(id) {
  const el = document.getElementById(id);
  return el ? parseFloat(el.value) || 0 : 0;
}

function calc() {
  const fil = num('filWeight') * num('filPrice') / 1000;
  const dep = num('printHours') * num('machineRate');
  const elec = (num('powerW') / 1000) * num('printHours') * num('elecRate');
  const laborPrep = (num('prepModel') + num('prepSlice') + num('prepStart')) / 60 * num('laborRate');
  const laborPost = (num('postRemove') + num('postSupport') + num('postExtra')) / 60 * num('laborRate');
  const base = fil + dep + elec + laborPrep + laborPost;
  const fail = base * (num('failRate') / 100);
  const cost = (base + fail) * num('loops');
  const margin = num('margin') / 100;
  const sell = cost / (1 - margin);
  const profit = sell - cost;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('cFilament', money(fil));
  set('cDep', money(dep));
  set('cElec', money(elec));
  set('cLaborPrep', money(laborPrep));
  set('cLaborPost', money(laborPost));
  set('cFail', '+' + money(fail));
  set('cTotal', money(cost));
  set('sellPrice', money(sell));
  set('profit', money(profit));
  const mv = document.getElementById('marginVal');
  if (mv) mv.textContent = num('margin') + '%';
}

function exportCsv() {
  const orders = getOrders();
  const rows = [['Order ID', 'Date', 'Name', 'Email', 'Phone', 'Address', 'Notes', 'Items', 'Total']];
  orders.forEach(o => {
    rows.push([
      o.id,
      o.createdAt,
      o.customer?.name || '',
      o.customer?.email || '',
      o.customer?.phone || '',
      o.customer?.address || '',
      o.customer?.notes || '',
      o.items.map(i => i.name + ' x' + i.qty).join('; '),
      o.total
    ]);
  });
  const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'printforge-orders.csv';
  a.click();
}

document.getElementById('cartBtn')?.addEventListener('click', openCart);
document.getElementById('closeCart')?.addEventListener('click', closeCart);
document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
document.getElementById('checkoutBtn')?.addEventListener('click', openCheckout);
document.getElementById('checkoutBackdrop')?.addEventListener('click', closeCheckout);
document.getElementById('closeSuccess')?.addEventListener('click', closeSuccess);
document.getElementById('successBackdrop')?.addEventListener('click', closeSuccess);
document.getElementById('printCustomerBtn')?.addEventListener('click', () => { if (lastOrder) printCustomerReceipt(lastOrder); });
document.getElementById('printCashierBtn')?.addEventListener('click', () => { if (lastOrder) printCashierReceipt(lastOrder); });
document.getElementById('printReceiptBtn')?.addEventListener('click', printCostReceipt);
document.getElementById('exportCsvBtn')?.addEventListener('click', exportCsv);
document.getElementById('cancelEditBtn')?.addEventListener('click', cancelEdit);

document.getElementById('productForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('productName').value.trim();
  const price = parseFloat(document.getElementById('productPrice').value);
  const desc = document.getElementById('productDesc').value.trim();
  const emoji = document.getElementById('productEmoji').value.trim() || '📦';
  const color = document.getElementById('productColor').value;
  const fileUrl = (document.getElementById('productFileUrl')?.value || '').trim();
  if (!name || isNaN(price)) return;
  const fileInput = document.getElementById('productImage');
  let image = pendingProductImage;
  if (fileInput && fileInput.files && fileInput.files[0]) {
    try {
      image = await fileToResizedDataUrl(fileInput.files[0]);
    } catch (err) {
      showToast('Could not read that image');
      return;
    }
  }
  const list = getProducts();
  if (editingId) {
    const idx = list.findIndex(p => p.id === editingId);
    if (idx >= 0) list[idx] = { ...list[idx], name, price, desc, emoji, color, image: image || null, fileUrl: fileUrl || null };
  } else {
    list.push({ id: uid('p'), name, price, desc, emoji, color, image: image || null, fileUrl: fileUrl || null });
  }
  try {
    setProducts(list);
  } catch (err) {
    showToast('Storage full — try a smaller photo or remove old ones');
    return;
  }
  cancelEdit();
  showToast(editingId ? 'Product updated' : 'Product added');
});

document.getElementById('productImage')?.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    pendingProductImage = await fileToResizedDataUrl(file);
    setProductImagePreview(pendingProductImage);
  } catch (err) {
    showToast('Could not preview that image');
    pendingProductImage = null;
    setProductImagePreview(null);
  }
});

document.getElementById('clearProductImageBtn')?.addEventListener('click', () => {
  pendingProductImage = null;
  const fileInput = document.getElementById('productImage');
  if (fileInput) fileInput.value = '';
  setProductImagePreview(null);
});

document.getElementById('resetProductsBtn')?.addEventListener('click', () => {
  if (!confirm('Reset catalog to sample products?')) return;
  setProducts(DEFAULT_PRODUCTS.slice());
  cancelEdit();
  showToast('Products reset');
});

document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  placeOrder({
    name: (fd.get('name') || '').toString().trim(),
    email: (fd.get('email') || '').toString().trim(),
    phone: (fd.get('phone') || '').toString().trim(),
    address: (fd.get('address') || '').toString().trim(),
    notes: (fd.get('notes') || '').toString().trim()
  });
  e.target.reset();
});

document.getElementById('saveWebhookBtn')?.addEventListener('click', () => {
  const url = document.getElementById('sheetsWebhook').value.trim();
  setSheetsWebhook(url);
  showToast(url ? 'Webhook saved' : 'Webhook cleared');
});

['filWeight','filPrice','printHours','machineRate','elecRate','powerW','failRate','loops','laborRate',
'prepModel','prepSlice','prepStart','postRemove','postSupport','postExtra','margin'
].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', calc);
});

window.addEventListener('hashchange', applyView);

if (!location.hash) location.hash = '#shop';
applyView();
renderCart();
calc();
