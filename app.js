const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Minimal Desk Organizer', price: 18.00, desc: 'Modular pen + phone + cable tray. PLA, ~4h.', emoji: '🗂️', color: 'from-sky-500 to-blue-600' },
  { id: 'p2', name: 'Geometric Planter', price: 24.00, desc: 'Self-watering style, 12 cm. PETG recommended.', emoji: '🪴', color: 'from-emerald-500 to-teal-600' },
  { id: 'p3', name: 'Phone Stand Pro', price: 12.50, desc: 'Adjustable angle, cable cutout. Fast print.', emoji: '📱', color: 'from-violet-500 to-purple-600' },
  { id: 'p4', name: 'Cable Clips (set of 6)', price: 9.00, desc: 'Adhesive-ready, multiple sizes.', emoji: '🔌', color: 'from-amber-500 to-orange-600' },
  { id: 'p5', name: 'Hex Coasters (set of 4)', price: 16.00, desc: 'Cork-backed, heat resistant PETG.', emoji: '☕', color: 'from-rose-500 to-pink-600' },
  { id: 'p6', name: 'Custom Keychain', price: 8.00, desc: 'Your design. 24–48h turnaround.', emoji: '🔑', color: 'from-cyan-500 to-teal-600' },
];

const COLOR_OPTIONS = [
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-teal-600',
  'from-fuchsia-500 to-pink-600',
  'from-lime-500 to-green-600',
];

let cart = JSON.parse(localStorage.getItem('printforge_cart') || '[]');
let lastCalc = null;
let lastOrder = null;
let editingProductId = null;

function getProducts() {
  const raw = localStorage.getItem('printforge_products');
  if (!raw) {
    localStorage.setItem('printforge_products', JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS.slice();
  }
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : DEFAULT_PRODUCTS.slice();
  } catch {
    return DEFAULT_PRODUCTS.slice();
  }
}
function setProducts(list) {
  localStorage.setItem('printforge_products', JSON.stringify(list));
  renderProducts();
  renderAdminProducts();
}

function getOrders() {
  return JSON.parse(localStorage.getItem('printforge_orders') || '[]');
}
function setOrders(orders) {
  localStorage.setItem('printforge_orders', JSON.stringify(orders));
  renderOrders();
}
function getSheetsWebhook() {
  return localStorage.getItem('printforge_sheets_webhook') || '';
}
function setSheetsWebhook(url) {
  localStorage.setItem('printforge_sheets_webhook', url || '');
}

function saveCart() {
  localStorage.setItem('printforge_cart', JSON.stringify(cart));
  renderCart();
}

function addToCart(item) {
  const existing = cart.find(c => c.id === item.id && c.name === item.name);
  if (existing) existing.qty += item.qty || 1;
  else cart.push({ ...item, qty: item.qty || 1 });
  saveCart();
  showToast('Added "' + item.name + '" to cart');
  openCart();
}

function updateQty(id, name, delta) {
  const item = cart.find(c => c.id === id && c.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => !(c.id === id && c.name === name));
  saveCart();
}

function cartTotal() {
  return cart.reduce((s, i) => s + i.price * i.qty, 0);
}

function currentView() {
  const h = (location.hash || '#shop').replace('#', '');
  if (h.startsWith('admin')) return 'admin';
  return 'shop';
}

function applyView() {
  const view = currentView();
  const isAdmin = view === 'admin';
  document.getElementById('customerView').classList.toggle('hidden', isAdmin);
  document.getElementById('adminView').classList.toggle('hidden', !isAdmin);
  document.getElementById('navCustomer').classList.toggle('hidden', isAdmin);
  document.getElementById('navAdmin').classList.toggle('hidden', !isAdmin);
  document.getElementById('cartBtn').classList.toggle('hidden', isAdmin);
  document.title = isAdmin ? 'PrintForge Admin' : 'PrintForge — Shop';
  if (isAdmin) {
    renderAdminProducts();
    renderOrders();
    document.getElementById('sheetsWebhook').value = getSheetsWebhook();
  } else {
    renderProducts();
  }
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const products = getProducts();
  if (!products.length) {
    grid.innerHTML = '<div class="col-span-full text-center py-16 text-ink-500">No products listed yet. Check back soon.</div>';
    return;
  }
  grid.innerHTML = products.map(p => `
    <article class="card-hover bg-ink-900 rounded-2xl border border-ink-700 overflow-hidden flex flex-col shadow-soft">
      <div class="aspect-[4/3] bg-gradient-to-br ${p.color || 'from-netlify-500 to-teal-700'} flex items-center justify-center text-5xl">
        ${escapeHtml(p.emoji || '📦')}
      </div>
      <div class="p-5 flex flex-col flex-1">
        <h3 class="font-semibold text-ink-100">${escapeHtml(p.name)}</h3>
        <p class="text-ink-400 text-sm mt-1.5 flex-1 leading-relaxed">${escapeHtml(p.desc || '')}</p>
        <div class="mt-4 flex items-center justify-between">
          <span class="text-lg font-bold text-ink-50 tabular-nums">$${(+p.price).toFixed(2)}</span>
          <button data-id="${escapeHtml(p.id)}" class="add-btn px-4 py-2 rounded-lg bg-netlify-500 text-white text-sm font-medium hover:bg-netlify-400 transition">
            Add to cart
          </button>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = getProducts().find(x => x.id === btn.dataset.id);
      if (!p) return;
      addToCart({ id: p.id, name: p.name, price: +p.price, emoji: p.emoji });
    });
  });
}

function renderAdminProducts() {
  const list = document.getElementById('adminProductList');
  if (!list) return;
  const products = getProducts();
  document.getElementById('adminProductCount').textContent = products.length + ' product' + (products.length === 1 ? '' : 's');
  if (!products.length) {
    list.innerHTML = '<p class="text-sm text-ink-500 py-6 text-center">No products. Add your first one above.</p>';
    return;
  }
  list.innerHTML = products.map(p => `
    <div class="flex gap-3 items-start p-4 rounded-xl border border-ink-700 bg-ink-950/50">
      <div class="w-12 h-12 rounded-lg bg-gradient-to-br ${p.color || 'from-netlify-500 to-teal-700'} flex items-center justify-center text-xl shrink-0">${escapeHtml(p.emoji || '📦')}</div>
      <div class="flex-1 min-w-0">
        <p class="font-semibold text-ink-100">${escapeHtml(p.name)}</p>
        <p class="text-xs text-ink-400 mt-0.5 line-clamp-2">${escapeHtml(p.desc || '')}</p>
        <p class="text-sm font-bold text-netlify-400 mt-1 tabular-nums">$${(+p.price).toFixed(2)}</p>
      </div>
      <div class="flex gap-2 shrink-0">
        <button data-id="${escapeHtml(p.id)}" class="edit-product px-3 py-1.5 rounded-lg border border-ink-600 text-xs text-ink-200 hover:bg-ink-800">Edit</button>
        <button data-id="${escapeHtml(p.id)}" class="delete-product px-3 py-1.5 rounded-lg border border-rose-800/60 text-xs text-rose-300 hover:bg-rose-950/50">Delete</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.edit-product').forEach(btn => {
    btn.addEventListener('click', () => startEditProduct(btn.dataset.id));
  });
  list.querySelectorAll('.delete-product').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this product from the shop?')) return;
      setProducts(getProducts().filter(p => p.id !== btn.dataset.id));
      if (editingProductId === btn.dataset.id) resetProductForm();
      showToast('Product deleted');
    });
  });
}

function startEditProduct(id) {
  const p = getProducts().find(x => x.id === id);
  if (!p) return;
  editingProductId = id;
  document.getElementById('productFormTitle').textContent = 'Edit product';
  document.getElementById('productName').value = p.name;
  document.getElementById('productPrice').value = p.price;
  document.getElementById('productDesc').value = p.desc || '';
  document.getElementById('productEmoji').value = p.emoji || '';
  document.getElementById('productColor').value = p.color || COLOR_OPTIONS[0];
  document.getElementById('cancelEditBtn').classList.remove('hidden');
  document.getElementById('productName').focus();
}

function resetProductForm() {
  editingProductId = null;
  document.getElementById('productFormTitle').textContent = 'Add product';
  document.getElementById('productForm').reset();
  document.getElementById('productColor').value = COLOR_OPTIONS[0];
  document.getElementById('cancelEditBtn').classList.add('hidden');
}

function renderCart() {
  const countEl = document.getElementById('cartCount');
  const itemsEl = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('cartSubtotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);

  if (totalQty > 0) {
    countEl.textContent = totalQty;
    countEl.classList.remove('hidden');
    checkoutBtn.disabled = false;
  } else {
    countEl.classList.add('hidden');
    checkoutBtn.disabled = true;
  }

  if (cart.length === 0) {
    itemsEl.innerHTML = '<div class="text-center py-16"><p class="text-ink-500 text-sm">Your cart is empty</p></div>';
  } else {
    itemsEl.innerHTML = cart.map(i => `
      <div class="flex gap-3 items-center">
        <div class="w-11 h-11 rounded-xl bg-ink-800 flex items-center justify-center text-xl shrink-0">${escapeHtml(i.emoji || '📦')}</div>
        <div class="flex-1 min-w-0">
          <p class="font-medium text-ink-100 text-sm truncate">${escapeHtml(i.name)}</p>
          <p class="text-xs text-ink-400">$${i.price.toFixed(2)} each</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button data-id="${escapeHtml(i.id)}" data-name="${escapeHtml(i.name)}" data-delta="-1" class="qty-btn w-7 h-7 rounded-md border border-ink-600 hover:bg-ink-800 text-ink-300 text-sm">−</button>
          <span class="w-5 text-center text-sm font-medium tabular-nums text-ink-100">${i.qty}</span>
          <button data-id="${escapeHtml(i.id)}" data-name="${escapeHtml(i.name)}" data-delta="1" class="qty-btn w-7 h-7 rounded-md border border-ink-600 hover:bg-ink-800 text-ink-300 text-sm">+</button>
        </div>
        <p class="w-14 text-right text-sm font-semibold tabular-nums text-ink-100">$${(i.price * i.qty).toFixed(2)}</p>
      </div>
    `).join('');
    itemsEl.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => updateQty(btn.dataset.id, btn.dataset.name, parseInt(btn.dataset.delta)));
    });
  }
  subtotalEl.textContent = '$' + cartTotal().toFixed(2);
  document.getElementById('checkoutTotal').textContent = '$' + cartTotal().toFixed(2);
}

function renderOrders() {
  const list = document.getElementById('ordersList');
  if (!list) return;
  const orders = getOrders().slice().reverse();
  document.getElementById('ordersCount').textContent = orders.length + ' order' + (orders.length === 1 ? '' : 's');

  if (orders.length === 0) {
    list.innerHTML = '<div class="text-center py-12 text-ink-500 text-sm">No orders yet. Customer checkouts will appear here.</div>';
    return;
  }

  list.innerHTML = orders.map(o => {
    const when = new Date(o.date).toLocaleString();
    const itemSummary = o.items.map(i => i.qty + '× ' + i.name).join(', ');
    return `
      <div class="bg-ink-900 border border-ink-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="font-semibold text-ink-50">${escapeHtml(o.id)}</span>
            <span class="text-xs text-ink-500">${escapeHtml(when)}</span>
          </div>
          <p class="text-sm text-ink-200">${escapeHtml(o.customer.name)} · ${escapeHtml(o.customer.email)}</p>
          <p class="text-xs text-ink-400 mt-1 truncate">${escapeHtml(itemSummary)}</p>
        </div>
        <div class="text-right shrink-0">
          <p class="font-bold text-ink-50 tabular-nums mb-2">$${o.total.toFixed(2)}</p>
          <div class="flex flex-wrap gap-2 justify-end">
            <button data-id="${escapeHtml(o.id)}" data-kind="cashier" class="order-print px-3 py-1.5 rounded-lg border border-ink-600 text-xs font-medium text-ink-200 hover:bg-ink-800">Cashier receipt</button>
            <button data-id="${escapeHtml(o.id)}" data-kind="customer" class="order-print px-3 py-1.5 rounded-lg bg-netlify-500 text-white text-xs font-medium hover:bg-netlify-400">Customer receipt</button>
          </div>
        </div>
      </div>`;
  }).join('');

  list.querySelectorAll('.order-print').forEach(btn => {
    btn.addEventListener('click', () => {
      const order = getOrders().find(x => x.id === btn.dataset.id);
      if (!order) return;
      if (btn.dataset.kind === 'customer') printCustomerReceipt(order);
      else printCashierReceipt(order);
    });
  });
}

function openCart() {
  document.getElementById('cartOverlay').classList.remove('hidden');
  requestAnimationFrame(() => {
    document.getElementById('cartOverlay').classList.add('opacity-100');
    document.getElementById('cartDrawer').classList.remove('translate-x-full');
  });
}
function closeCart() {
  document.getElementById('cartOverlay').classList.remove('opacity-100');
  document.getElementById('cartDrawer').classList.add('translate-x-full');
  setTimeout(() => document.getElementById('cartOverlay').classList.add('hidden'), 300);
}

function calc() {
  const filWeight = +document.getElementById('filWeight').value || 0;
  const filPrice  = +document.getElementById('filPrice').value || 0;
  const hours     = +document.getElementById('printHours').value || 0;
  const machineR  = +document.getElementById('machineRate').value || 0;
  const elecR     = +document.getElementById('elecRate').value || 0;
  const powerW    = +document.getElementById('powerW').value || 0;
  const failPct   = +document.getElementById('failRate').value || 0;
  const loops     = Math.max(1, +document.getElementById('loops').value || 1);
  const laborR    = +document.getElementById('laborRate').value || 0;
  const prepModel = +document.getElementById('prepModel').value || 0;
  const prepSlice = +document.getElementById('prepSlice').value || 0;
  const prepStart = +document.getElementById('prepStart').value || 0;
  const postRemove = +document.getElementById('postRemove').value || 0;
  const postSupport = +document.getElementById('postSupport').value || 0;
  const postExtra = +document.getElementById('postExtra').value || 0;
  const prepMin = prepModel + prepSlice + prepStart;
  const postMinPer = postRemove + postSupport + postExtra;
  const laborPrep = (prepMin / 60) * laborR / loops;
  const laborPost = (postMinPer / 60) * laborR;
  const filament = (filWeight / 1000) * filPrice;
  const dep = hours * machineR;
  const elec = hours * (powerW / 1000) * elecR;
  const base = filament + dep + elec + laborPrep + laborPost;
  const failCost = base * (failPct / 100);
  const total = base + failCost;
  const margin = +document.getElementById('margin').value || 33;
  const sell = margin >= 100 ? total : total / (1 - margin / 100);
  const profit = sell - total;

  document.getElementById('cFilament').textContent = '$' + filament.toFixed(2);
  document.getElementById('cDep').textContent = '$' + dep.toFixed(2);
  document.getElementById('cElec').textContent = '$' + elec.toFixed(2);
  document.getElementById('cLaborPrep').textContent = '$' + laborPrep.toFixed(2);
  document.getElementById('cLaborPost').textContent = '$' + laborPost.toFixed(2);
  document.getElementById('cFail').textContent = '+$' + failCost.toFixed(2);
  document.getElementById('cTotal').textContent = '$' + total.toFixed(2);
  document.getElementById('marginVal').textContent = margin + '%';
  document.getElementById('sellPrice').textContent = '$' + sell.toFixed(2);
  document.getElementById('profit').textContent = '$' + profit.toFixed(2);

  lastCalc = { filament, dep, elec, laborPrep, laborPost, failCost, total, margin, sell, profit, date: new Date() };
  return lastCalc;
}

function itemLinesHtml(order) {
  return order.items.map(i => {
    const lineTotal = (i.price * i.qty).toFixed(2);
    return `<div class="row"><span>${i.qty} × ${escapeHtml(i.name)}</span><span>$${lineTotal}</span></div>
      <div class="muted" style="margin-top:-2px;margin-bottom:6px">@ $${i.price.toFixed(2)} each</div>`;
  }).join('');
}

function printCostReceipt() {
  const c = lastCalc || calc();
  const when = c.date.toLocaleString();
  const receiptId = 'COST-' + Date.now().toString(36).toUpperCase();
  openPrintWindow(receiptShell('Cost sheet', `
    <div class="row" style="align-items:flex-start"><div><h1>PrintForge</h1><div class="muted">Internal cost sheet</div></div>
    <div class="muted" style="text-align:right">${receiptId}<br>${when}</div></div>
    <div class="section"><h2>Cost breakdown</h2>
      <div class="row"><span>Filament</span><span>$${c.filament.toFixed(2)}</span></div>
      <div class="row"><span>Depreciation</span><span>$${c.dep.toFixed(2)}</span></div>
      <div class="row"><span>Electricity</span><span>$${c.elec.toFixed(2)}</span></div>
      <div class="row"><span>Labor (prep)</span><span>$${c.laborPrep.toFixed(2)}</span></div>
      <div class="row"><span>Labor (post)</span><span>$${c.laborPost.toFixed(2)}</span></div>
      <div class="row"><span>Failure buffer</span><span>+$${c.failCost.toFixed(2)}</span></div>
      <div class="row total"><span>Production cost</span><span>$${c.total.toFixed(2)}</span></div></div>
    <div class="section"><h2>Pricing</h2>
      <div class="row"><span>Margin</span><span>${c.margin}%</span></div>
      <div class="row total"><span>Selling price</span><span>$${c.sell.toFixed(2)}</span></div>
      <div class="row"><span>Profit</span><span>$${c.profit.toFixed(2)}</span></div></div>
    <div class="footer">PrintForge · Admin cost sheet</div>`));
}

function printCashierReceipt(order) {
  const when = new Date(order.date).toLocaleString();
  openPrintWindow(receiptShell('Cashier ' + order.id, `
    <div class="row" style="align-items:flex-start"><div><h1>PrintForge</h1><div class="badge">Cashier receipt</div></div>
    <div class="muted" style="text-align:right">${escapeHtml(order.id)}<br>${when}</div></div>
    <div class="section"><h2>Customer</h2>
      <div><strong>${escapeHtml(order.customer.name || '')}</strong></div>
      <div class="muted">${escapeHtml(order.customer.email || '')}</div>
      ${order.customer.phone ? `<div class="muted">${escapeHtml(order.customer.phone)}</div>` : ''}
      ${order.customer.address ? `<div class="muted" style="margin-top:6px;white-space:pre-wrap">${escapeHtml(order.customer.address)}</div>` : ''}
      ${order.customer.notes ? `<div class="muted" style="margin-top:6px"><em>Notes:</em> ${escapeHtml(order.customer.notes)}</div>` : ''}</div>
    <div class="section"><h2>Items</h2>${itemLinesHtml(order)}
      <div class="row total"><span>TOTAL</span><span>$${order.total.toFixed(2)}</span></div></div>
    <div class="section"><h2>Payment / fulfillment</h2>
      <div class="row"><span>Method</span><span>________________</span></div>
      <div class="row"><span>Amount paid</span><span>________________</span></div>
      <div class="row"><span>Cashier</span><span>________________</span></div></div>
    <div class="footer">PrintForge · Cashier copy</div>`));
}

function printCustomerReceipt(order) {
  const when = new Date(order.date).toLocaleString();
  openPrintWindow(receiptShell('Customer ' + order.id, `
    <div class="row" style="align-items:flex-start"><div><h1>PrintForge</h1><div class="muted">Thank you for your order</div></div>
    <div class="muted" style="text-align:right">${escapeHtml(order.id)}<br>${when}</div></div>
    <div class="section"><h2>Sold to</h2>
      <div><strong>${escapeHtml(order.customer.name || '')}</strong></div>
      <div class="muted">${escapeHtml(order.customer.email || '')}</div>
      ${order.customer.phone ? `<div class="muted">${escapeHtml(order.customer.phone)}</div>` : ''}
      ${order.customer.address ? `<div class="muted" style="margin-top:6px;white-space:pre-wrap">${escapeHtml(order.customer.address)}</div>` : ''}</div>
    <div class="section"><h2>Your items</h2>${itemLinesHtml(order)}
      <div class="row total"><span>TOTAL</span><span>$${order.total.toFixed(2)}</span></div></div>
    <div class="section"><p class="muted">We will contact you about payment and shipping.</p></div>
    <div class="footer">PrintForge · Customer receipt</div>`));
}

function receiptShell(title, body) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
  <style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:ui-monospace,Menlo,Consolas,monospace;color:#111;background:#fff;padding:24px;font-size:13px;line-height:1.45}.sheet{max-width:420px;margin:0 auto;border:1px solid #ddd;padding:28px 24px}h1{font-size:18px;font-weight:700}.badge{display:inline-block;margin-top:4px;font-size:10px;text-transform:uppercase;letter-spacing:.08em;border:1px solid #111;padding:2px 6px}.muted{color:#666;font-size:11px}.row{display:flex;justify-content:space-between;gap:12px;padding:4px 0}.section{margin-top:16px;padding-top:12px;border-top:1px dashed #ccc}.section h2{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#555;margin-bottom:8px}.total{font-size:16px;font-weight:800;border-top:2px solid #111;margin-top:8px;padding-top:8px}.footer{margin-top:20px;padding-top:12px;border-top:1px dashed #ccc;text-align:center;color:#888;font-size:10px}@media print{body{padding:0}.sheet{border:none;max-width:none}.no-print{display:none!important}}</style></head><body><div class="sheet">${body}</div>
  <div class="no-print" style="text-align:center;margin-top:20px"><button onclick="window.print()" style="padding:10px 18px;cursor:pointer">Print</button>
  <button onclick="window.close()" style="padding:10px 18px;cursor:pointer;margin-left:8px">Close</button></div>
  <script>window.onload=function(){setTimeout(function(){window.print()},250)}</script></body></html>`;
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function openPrintWindow(html) {
  const w = window.open('', '_blank', 'width=480,height=720');
  if (!w) { showToast('Allow pop-ups to print'); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

async function sendOrderToSheets(order) {
  const url = getSheetsWebhook().trim();
  if (!url) return { ok: false, skipped: true };
  try {
    await fetch(url, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        orderId: order.id, date: order.date,
        name: order.customer.name, email: order.customer.email,
        phone: order.customer.phone || '', address: order.customer.address || '',
        notes: order.customer.notes || '',
        items: order.items.map(i => i.qty + 'x ' + i.name + ' @ $' + i.price.toFixed(2)).join('; '),
        total: order.total
      })
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function exportOrdersCsv() {
  const orders = getOrders();
  if (!orders.length) { showToast('No orders to export'); return; }
  const header = ['Order ID','Date','Name','Email','Phone','Address','Notes','Items','Total'];
  const rows = orders.map(o => [
    o.id, o.date, o.customer.name, o.customer.email, o.customer.phone || '',
    (o.customer.address || '').replace(/\n/g, ' '), (o.customer.notes || '').replace(/\n/g, ' '),
    o.items.map(i => i.qty + 'x ' + i.name).join('; '), o.total.toFixed(2)
  ]);
  const csv = [header, ...rows].map(r => r.map(cell => {
    const s = String(cell);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'printforge-orders.csv';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('CSV downloaded');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('opacity-0');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.add('opacity-0'), 2800);
}

function showOrderSuccess(order) {
  lastOrder = order;
  document.getElementById('successOrderId').textContent = order.id;
  document.getElementById('successTotal').textContent = '$' + order.total.toFixed(2);
  document.getElementById('successModal').classList.remove('hidden');
  document.getElementById('successModal').classList.add('flex');
}
function hideOrderSuccess() {
  document.getElementById('successModal').classList.add('hidden');
  document.getElementById('successModal').classList.remove('flex');
}

// Events
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);

document.getElementById('checkoutBtn').addEventListener('click', () => {
  closeCart();
  document.getElementById('checkoutModal').classList.remove('hidden');
  document.getElementById('checkoutModal').classList.add('flex');
});
document.getElementById('closeCheckout').addEventListener('click', () => {
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('checkoutModal').classList.remove('flex');
});
document.getElementById('checkoutBackdrop').addEventListener('click', () => {
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('checkoutModal').classList.remove('flex');
});

document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const order = {
    id: 'ORD-' + Date.now().toString(36).toUpperCase(),
    date: new Date().toISOString(),
    customer: {
      name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'),
      address: fd.get('address'), notes: fd.get('notes'),
    },
    items: [...cart],
    total: cartTotal(),
  };
  const orders = getOrders();
  orders.push(order);
  setOrders(orders);
  cart = [];
  saveCart();
  e.target.reset();
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('checkoutModal').classList.remove('flex');
  const sheetResult = await sendOrderToSheets(order);
  if (sheetResult.ok) showToast('Order placed + sent to Sheet');
  else showToast('Order placed');
  showOrderSuccess(order);
});

document.getElementById('printCustomerBtn').addEventListener('click', () => { if (lastOrder) printCustomerReceipt(lastOrder); });
document.getElementById('printCashierBtn').addEventListener('click', () => { if (lastOrder) printCashierReceipt(lastOrder); });
document.getElementById('closeSuccess').addEventListener('click', hideOrderSuccess);
document.getElementById('successBackdrop').addEventListener('click', hideOrderSuccess);

document.getElementById('productForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('productName').value.trim();
  const price = parseFloat(document.getElementById('productPrice').value);
  const desc = document.getElementById('productDesc').value.trim();
  const emoji = document.getElementById('productEmoji').value.trim() || '📦';
  const color = document.getElementById('productColor').value;
  if (!name || isNaN(price) || price < 0) {
    showToast('Name and valid price required');
    return;
  }
  let list = getProducts();
  if (editingProductId) {
    list = list.map(p => p.id === editingProductId ? { ...p, name, price, desc, emoji, color } : p);
    showToast('Product updated');
  } else {
    list.push({ id: 'p' + Date.now().toString(36), name, price, desc, emoji, color });
    showToast('Product added to shop');
  }
  setProducts(list);
  resetProductForm();
});

document.getElementById('cancelEditBtn').addEventListener('click', resetProductForm);
document.getElementById('printReceiptBtn').addEventListener('click', printCostReceipt);
document.getElementById('exportCsvBtn').addEventListener('click', exportOrdersCsv);
document.getElementById('saveWebhookBtn').addEventListener('click', () => {
  setSheetsWebhook(document.getElementById('sheetsWebhook').value);
  showToast('Webhook saved');
});
document.getElementById('resetProductsBtn').addEventListener('click', () => {
  if (!confirm('Reset catalog to sample products?')) return;
  setProducts(DEFAULT_PRODUCTS.slice());
  resetProductForm();
  showToast('Catalog reset to samples');
});

['filWeight','filPrice','printHours','machineRate','elecRate','powerW','failRate','loops',
 'laborRate','prepModel','prepSlice','prepStart','postRemove','postSupport','postExtra','margin'
].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', calc);
});

window.addEventListener('hashchange', applyView);

if (!location.hash) location.hash = '#shop';
applyView();
renderCart();
calc();
