const products = [
  { id: 'p1', name: 'Minimal Desk Organizer', price: 18.00, desc: 'Modular pen + phone + cable tray. PLA, ~4h.', emoji: '🗂️', color: 'from-sky-500 to-blue-600' },
  { id: 'p2', name: 'Geometric Planter', price: 24.00, desc: 'Self-watering style, 12 cm. PETG recommended.', emoji: '🪴', color: 'from-emerald-500 to-teal-600' },
  { id: 'p3', name: 'Phone Stand Pro', price: 12.50, desc: 'Adjustable angle, cable cutout. Fast print.', emoji: '📱', color: 'from-violet-500 to-purple-600' },
  { id: 'p4', name: 'Cable Clips (set of 6)', price: 9.00, desc: 'Adhesive-ready, multiple sizes.', emoji: '🔌', color: 'from-amber-500 to-orange-600' },
  { id: 'p5', name: 'Hex Coasters (set of 4)', price: 16.00, desc: 'Cork-backed, heat resistant PETG.', emoji: '☕', color: 'from-rose-500 to-pink-600' },
  { id: 'p6', name: 'Custom Keychain', price: 8.00, desc: 'Your design. 24–48h turnaround.', emoji: '🔑', color: 'from-cyan-500 to-teal-600' },
];

let cart = JSON.parse(localStorage.getItem('printforge_cart') || '[]');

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

  const prepMin = (+document.getElementById('prepModel').value || 0)
                + (+document.getElementById('prepSlice').value || 0)
                + (+document.getElementById('prepStart').value || 0);
  const postMinPer = (+document.getElementById('postRemove').value || 0)
                   + (+document.getElementById('postSupport').value || 0)
                   + (+document.getElementById('postExtra').value || 0);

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
  return { total, sell, profit, margin };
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
  showToast('Order ' + order.id + ' placed!');
  alert('Thank you, ' + order.customer.name + '!\n\nOrder ' + order.id + '\nTotal: $' + order.total.toFixed(2) + '\n\nWe will contact you at ' + order.customer.email + ' to arrange payment & shipping.\n\n(Demo: order saved under "printforge_orders" in this browser)');
});

document.getElementById('addCalcToCart').addEventListener('click', () => {
  const result = calc();
  const name = 'Custom print quote (' + document.getElementById('filWeight').value + 'g, ' + document.getElementById('printHours').value + 'h)';
  addToCart({ id: 'custom-' + Date.now(), name: name, price: +result.sell.toFixed(2), emoji: '🧮' });
});

['filWeight','filPrice','printHours','machineRate','elecRate','powerW','failRate','loops',
 'laborRate','prepModel','prepSlice','prepStart','postRemove','postSupport','postExtra','margin'
].forEach(function(id) {
  document.getElementById(id).addEventListener('input', calc);
});

renderProducts();
renderCart();
calc();
