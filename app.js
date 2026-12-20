const products = [
  { id: 'p1', name: 'Minimal Desk Organizer', price: 18.00, desc: 'Modular pen + phone + cable tray. PLA, ~4h.', emoji: '🗂️', color: 'from-sky-500 to-blue-600' },
  { id: 'p2', name: 'Geometric Planter', price: 24.00, desc: 'Self-watering style, 12 cm. PETG recommended.', emoji: '🪴', color: 'from-emerald-500 to-teal-600' },
  { id: 'p3', name: 'Phone Stand Pro', price: 12.50, desc: 'Adjustable angle, cable cutout. Fast print.', emoji: '📱', color: 'from-violet-500 to-purple-600' },
  { id: 'p4', name: 'Cable Clips (set of 6)', price: 9.00, desc: 'Adhesive-ready, multiple sizes.', emoji: '🔌', color: 'from-amber-500 to-orange-600' },
  { id: 'p5', name: 'Hex Coasters (set of 4)', price: 16.00, desc: 'Cork-backed, heat resistant PETG.', emoji: '☕', color: 'from-rose-500 to-pink-600' },
  { id: 'p6', name: 'Custom Keychain', price: 8.00, desc: 'Your design. 24–48h turnaround.', emoji: '🔑', color: 'from-cyan-500 to-teal-600' },
];

let cart = JSON.parse(localStorage.getItem('printforge_cart') || '[]');
let lastCalc = null;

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

function renderProducts() {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = products.map(p => `
    <article class="card-hover bg-ink-900 rounded-2xl border border-ink-700 overflow-hidden flex flex-col shadow-soft">
      <div class="aspect-[4/3] bg-gradient-to-br ${p.color} flex items-center justify-center text-5xl">
        ${p.emoji}
      </div>
      <div class="p-5 flex flex-col flex-1">
        <h3 class="font-semibold text-ink-100">${p.name}</h3>
        <p class="text-ink-400 text-sm mt-1.5 flex-1 leading-relaxed">${p.desc}</p>
        <div class="mt-4 flex items-center justify-between">
          <span class="text-lg font-bold text-ink-50 tabular-nums">$${p.price.toFixed(2)}</span>
          <button data-id="${p.id}" class="add-btn px-4 py-2 rounded-lg bg-netlify-500 text-white text-sm font-medium hover:bg-netlify-400 transition">
            Add to cart
          </button>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = products.find(x => x.id === btn.dataset.id);
      addToCart({ id: p.id, name: p.name, price: p.price, emoji: p.emoji });
    });
  });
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
        <div class="w-11 h-11 rounded-xl bg-ink-800 flex items-center justify-center text-xl shrink-0">${i.emoji || '📦'}</div>
        <div class="flex-1 min-w-0">
          <p class="font-medium text-ink-100 text-sm truncate">${i.name}</p>
          <p class="text-xs text-ink-400">$${i.price.toFixed(2)} each</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button data-id="${i.id}" data-name="${i.name}" data-delta="-1" class="qty-btn w-7 h-7 rounded-md border border-ink-600 hover:bg-ink-800 text-ink-300 text-sm">−</button>
          <span class="w-5 text-center text-sm font-medium tabular-nums text-ink-100">${i.qty}</span>
          <button data-id="${i.id}" data-name="${i.name}" data-delta="1" class="qty-btn w-7 h-7 rounded-md border border-ink-600 hover:bg-ink-800 text-ink-300 text-sm">+</button>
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
  const dep      = hours * machineR;
  const elec     = hours * (powerW / 1000) * elecR;
  const base     = filament + dep + elec + laborPrep + laborPost;
  const failCost = base * (failPct / 100);
  const total    = base + failCost;
  const margin = +document.getElementById('margin').value || 33;
  const sell   = margin >= 100 ? total : total / (1 - margin / 100);
  const profit = sell - total;

  document.getElementById('cFilament').textContent   = '$' + filament.toFixed(2);
  document.getElementById('cDep').textContent        = '$' + dep.toFixed(2);
  document.getElementById('cElec').textContent       = '$' + elec.toFixed(2);
  document.getElementById('cLaborPrep').textContent  = '$' + laborPrep.toFixed(2);
  document.getElementById('cLaborPost').textContent  = '$' + laborPost.toFixed(2);
  document.getElementById('cFail').textContent       = '+$' + failCost.toFixed(2);
  document.getElementById('cTotal').textContent      = '$' + total.toFixed(2);
  document.getElementById('marginVal').textContent   = margin + '%';
  document.getElementById('sellPrice').textContent   = '$' + sell.toFixed(2);
  document.getElementById('profit').textContent      = '$' + profit.toFixed(2);

  lastCalc = {
    filWeight, filPrice, hours, machineR, elecR, powerW, failPct, loops, laborR,
    prepModel, prepSlice, prepStart, postRemove, postSupport, postExtra,
    filament, dep, elec, laborPrep, laborPost, failCost, total, margin, sell, profit,
    date: new Date()
  };

  return lastCalc;
}

function printCostReceipt() {
  const c = lastCalc || calc();
  const when = c.date.toLocaleString();
  const receiptId = 'COST-' + Date.now().toString(36).toUpperCase();

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Cost Receipt — PrintForge</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #111; background: #fff; padding: 24px; font-size: 13px; line-height: 1.45; }
    .sheet { max-width: 420px; margin: 0 auto; border: 1px solid #ddd; padding: 28px 24px; }
    h1 { font-size: 18px; font-weight: 700; letter-spacing: 0.02em; }
    .muted { color: #666; font-size: 11px; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0; }
    .section { margin-top: 16px; padding-top: 12px; border-top: 1px dashed #ccc; }
    .section h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #555; margin-bottom: 8px; }
    .total { font-size: 15px; font-weight: 700; border-top: 2px solid #111; margin-top: 8px; padding-top: 8px; }
    .sell { font-size: 16px; font-weight: 800; margin-top: 4px; }
    .footer { margin-top: 20px; padding-top: 12px; border-top: 1px dashed #ccc; text-align: center; color: #888; font-size: 10px; }
    @media print {
      body { padding: 0; }
      .sheet { border: none; max-width: none; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="row" style="align-items:flex-start">
      <div>
        <h1>PrintForge</h1>
        <div class="muted">Internal cost sheet</div>
      </div>
      <div class="muted" style="text-align:right">
        ${receiptId}<br>${when}
      </div>
    </div>

    <div class="section">
      <h2>Job inputs</h2>
      <div class="row"><span>Filament</span><span>${c.filWeight} g @ $${c.filPrice.toFixed(2)}/kg</span></div>
      <div class="row"><span>Print time</span><span>${c.hours} h</span></div>
      <div class="row"><span>Machine rate</span><span>$${c.machineR.toFixed(2)}/h</span></div>
      <div class="row"><span>Electricity</span><span>$${c.elecR.toFixed(2)}/kWh · ${c.powerW} W</span></div>
      <div class="row"><span>Failure rate</span><span>${c.failPct}%</span></div>
      <div class="row"><span>Loops (batch)</span><span>${c.loops}</span></div>
      <div class="row"><span>Labor rate</span><span>$${c.laborR.toFixed(2)}/h</span></div>
    </div>

    <div class="section">
      <h2>Cost breakdown (per print)</h2>
      <div class="row"><span>Filament</span><span>$${c.filament.toFixed(2)}</span></div>
      <div class="row"><span>Depreciation</span><span>$${c.dep.toFixed(2)}</span></div>
      <div class="row"><span>Electricity</span><span>$${c.elec.toFixed(2)}</span></div>
      <div class="row"><span>Labor (prep)</span><span>$${c.laborPrep.toFixed(2)}</span></div>
      <div class="row"><span>Labor (post)</span><span>$${c.laborPost.toFixed(2)}</span></div>
      <div class="row"><span>Failure buffer</span><span>+$${c.failCost.toFixed(2)}</span></div>
      <div class="row total"><span>Production cost</span><span>$${c.total.toFixed(2)}</span></div>
    </div>

    <div class="section">
      <h2>Pricing</h2>
      <div class="row"><span>Desired margin</span><span>${c.margin}%</span></div>
      <div class="row sell"><span>Selling price</span><span>$${c.sell.toFixed(2)}</span></div>
      <div class="row"><span>Profit per print</span><span>$${c.profit.toFixed(2)}</span></div>
    </div>

    <div class="footer">PrintForge · Cashier cost sheet</div>
  </div>
  <div class="no-print" style="text-align:center;margin-top:20px">
    <button onclick="window.print()" style="padding:10px 18px;font-size:14px;cursor:pointer">Print</button>
    <button onclick="window.close()" style="padding:10px 18px;font-size:14px;cursor:pointer;margin-left:8px">Close</button>
  </div>
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body>
</html>`;

  openPrintWindow(html);
}

function printCashierReceipt(order) {
  const when = new Date(order.date).toLocaleString();
  const lines = order.items.map(i => {
    const lineTotal = (i.price * i.qty).toFixed(2);
    return `<div class="row"><span>${i.qty} × ${escapeHtml(i.name)}</span><span>$${lineTotal}</span></div>
      <div class="muted" style="margin-top:-2px;margin-bottom:6px">@ $${i.price.toFixed(2)} each</div>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Sales Receipt ${order.id} — PrintForge</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #111; background: #fff; padding: 24px; font-size: 13px; line-height: 1.45; }
    .sheet { max-width: 420px; margin: 0 auto; border: 1px solid #ddd; padding: 28px 24px; }
    h1 { font-size: 18px; font-weight: 700; }
    .badge { display:inline-block; margin-top:4px; font-size:10px; text-transform:uppercase; letter-spacing:.08em; border:1px solid #111; padding:2px 6px; }
    .muted { color: #666; font-size: 11px; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0; }
    .section { margin-top: 16px; padding-top: 12px; border-top: 1px dashed #ccc; }
    .section h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #555; margin-bottom: 8px; }
    .total { font-size: 16px; font-weight: 800; border-top: 2px solid #111; margin-top: 8px; padding-top: 8px; }
    .footer { margin-top: 20px; padding-top: 12px; border-top: 1px dashed #ccc; text-align: center; color: #888; font-size: 10px; }
    @media print {
      body { padding: 0; }
      .sheet { border: none; max-width: none; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="row" style="align-items:flex-start">
      <div>
        <h1>PrintForge</h1>
        <div class="badge">Cashier receipt</div>
      </div>
      <div class="muted" style="text-align:right">
        ${escapeHtml(order.id)}<br>${when}
      </div>
    </div>

    <div class="section">
      <h2>Customer</h2>
      <div><strong>${escapeHtml(order.customer.name || '')}</strong></div>
      <div class="muted">${escapeHtml(order.customer.email || '')}</div>
      ${order.customer.phone ? `<div class="muted">${escapeHtml(order.customer.phone)}</div>` : ''}
      ${order.customer.address ? `<div class="muted" style="margin-top:6px;white-space:pre-wrap">${escapeHtml(order.customer.address)}</div>` : ''}
      ${order.customer.notes ? `<div class="muted" style="margin-top:6px"><em>Notes:</em> ${escapeHtml(order.customer.notes)}</div>` : ''}
    </div>

    <div class="section">
      <h2>Items</h2>
      ${lines}
      <div class="row total"><span>TOTAL</span><span>$${order.total.toFixed(2)}</span></div>
    </div>

    <div class="section">
      <h2>Payment / fulfillment</h2>
      <div class="row"><span>Status</span><span>Pending payment</span></div>
      <div class="row"><span>Method</span><span>________________</span></div>
      <div class="row"><span>Amount paid</span><span>________________</span></div>
      <div class="row"><span>Cashier</span><span>________________</span></div>
    </div>

    <div class="footer">
      PrintForge · Sales receipt for cashier use<br>
      Keep with order · Customer copy optional
    </div>
  </div>
  <div class="no-print" style="text-align:center;margin-top:20px">
    <button onclick="window.print()" style="padding:10px 18px;font-size:14px;cursor:pointer">Print receipt</button>
    <button onclick="window.close()" style="padding:10px 18px;font-size:14px;cursor:pointer;margin-left:8px">Close</button>
  </div>
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body>
</html>`;

  openPrintWindow(html);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

function openPrintWindow(html) {
  const w = window.open('', '_blank', 'width=480,height=720');
  if (!w) {
    showToast('Allow pop-ups to print the receipt');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('opacity-0');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.add('opacity-0'), 2500);
}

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

document.getElementById('checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const order = {
    id: 'ORD-' + Date.now().toString(36).toUpperCase(),
    date: new Date().toISOString(),
    customer: {
      name: fd.get('name'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      address: fd.get('address'),
      notes: fd.get('notes'),
    },
    items: [...cart],
    total: cartTotal(),
  };
  const orders = JSON.parse(localStorage.getItem('printforge_orders') || '[]');
  orders.push(order);
  localStorage.setItem('printforge_orders', JSON.stringify(orders));
  cart = [];
  saveCart();
  e.target.reset();
  document.getElementById('checkoutModal').classList.add('hidden');
  document.getElementById('checkoutModal').classList.remove('flex');
  showToast('Order ' + order.id + ' — printing cashier receipt');
  printCashierReceipt(order);
});

document.getElementById('addCalcToCart').addEventListener('click', () => {
  const result = calc();
  const name = 'Custom print quote (' + document.getElementById('filWeight').value + 'g, ' + document.getElementById('printHours').value + 'h)';
  addToCart({ id: 'custom-' + Date.now(), name: name, price: +result.sell.toFixed(2), emoji: '🧮' });
});

document.getElementById('printReceiptBtn').addEventListener('click', printCostReceipt);

['filWeight','filPrice','printHours','machineRate','elecRate','powerW','failRate','loops',
 'laborRate','prepModel','prepSlice','prepStart','postRemove','postSupport','postExtra','margin'
].forEach(function(id) {
  document.getElementById(id).addEventListener('input', calc);
});

renderProducts();
renderCart();
calc();
