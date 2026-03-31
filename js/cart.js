// ============================================================
// HABIBZONE — CART PAGE JAVASCRIPT
// Handles: Render, Qty, Remove, Totals, Coupon, Payment Modal
// ============================================================

// ── STORAGE HELPERS ─────────────────────────────────────────
function getCart() {
  try { return JSON.parse(localStorage.getItem('habibCart') || '[]'); }
  catch(e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem('habibCart', JSON.stringify(cart));
}

// ── FORMAT PKR ──────────────────────────────────────────────
function fmtPKR(n) {
  return 'Rs. ' + Math.round(n).toLocaleString('en-PK');
}

// ── UPDATE HEADER CART BADGE ────────────────────────────────
function updateCartDisplay() {
  var cart = getCart();
  var total = cart.reduce(function(s,i){ return s + i.qty; }, 0);
  document.querySelectorAll('#cartCount, .cart-count').forEach(function(el){
    el.textContent = total;
  });
}

// ── TOAST NOTIFICATION ──────────────────────────────────────
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.innerHTML = msg;
  t.classList.add('show');
  setTimeout(function(){ t.classList.remove('show'); }, 2800);
}

// ── COUPON STATE ────────────────────────────────────────────
var couponApplied = false;
var discountPct   = 0;

// ── RENDER CART ITEMS ────────────────────────────────────────
function renderCart() {
  var cart    = getCart();
  var empty   = document.getElementById('cartEmpty');
  var full    = document.getElementById('cartFull');
  var related = document.getElementById('relatedSection');
  var list    = document.getElementById('cartItemsList');
  var countEl = document.getElementById('cartItemCount');

  if (!list) return;

  // ── Show empty state ──
  if (cart.length === 0) {
    if (empty)   empty.style.display   = 'block';
    if (full)    full.style.display    = 'none';
    if (related) related.style.display = 'none';
    updateTotals(cart);
    updateCartDisplay();
    return;
  }

  // ── Show filled cart ──
  if (empty)   empty.style.display   = 'none';
  if (full)    full.style.display    = 'grid';
  if (related) related.style.display = 'block';

  var totalQty = cart.reduce(function(s,i){ return s + i.qty; }, 0);
  if (countEl) countEl.textContent = '(' + totalQty + ' item' + (totalQty !== 1 ? 's' : '') + ')';

  // ── Build each cart row ──
  list.innerHTML = cart.map(function(item, idx){
    return (
      '<div style="display:flex;align-items:center;gap:16px;padding:18px 0;border-bottom:1px solid #e8e0d6;">' +
        '<div style="width:88px;height:88px;border-radius:10px;overflow:hidden;flex-shrink:0;background:#f5f0ea;">' +
          '<img src="' + (item.img || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=88&q=80') + '" ' +
               'alt="' + item.name + '" style="width:100%;height:100%;object-fit:cover;"/>' +
        '</div>' +
        '<div style="flex:1;min-width:0;">' +
          '<h4 style="font-size:14px;font-weight:600;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;' +
               'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">' + item.name + '</h4>' +
          '<p style="color:#b8956a;font-weight:700;font-size:14px;">' + fmtPKR(item.price) + ' / item</p>' +
        '</div>' +
        '<div style="display:flex;align-items:center;border:1.5px solid #e8e0d6;border-radius:8px;flex-shrink:0;">' +
          '<button onclick="changeQty(' + idx + ',-1)" ' +
                  'style="width:34px;height:34px;background:none;border:none;cursor:pointer;font-size:1.1rem;font-weight:700;">&#8722;</button>' +
          '<span style="width:30px;text-align:center;font-weight:700;font-size:14px;">' + item.qty + '</span>' +
          '<button onclick="changeQty(' + idx + ',1)" ' +
                  'style="width:34px;height:34px;background:none;border:none;cursor:pointer;font-size:1.1rem;font-weight:700;">&#43;</button>' +
        '</div>' +
        '<div style="font-weight:700;font-size:15px;min-width:90px;text-align:right;">' +
          fmtPKR(item.price * item.qty) +
        '</div>' +
        '<button onclick="removeItem(' + idx + ')" ' +
                'style="background:none;border:none;cursor:pointer;color:#c1440e;font-size:20px;padding:4px 8px;flex-shrink:0;" ' +
                'title="Remove">&times;</button>' +
      '</div>'
    );
  }).join('');

  updateTotals(cart);
  updateCartDisplay();
}

// ── CALCULATE AND DISPLAY TOTALS ─────────────────────────────
function updateTotals(cart) {
  var sub      = cart.reduce(function(s,i){ return s + i.price * i.qty; }, 0);
  var discount = couponApplied ? sub * discountPct : 0;
  var after    = sub - discount;
  var shipping = after >= 3000 ? 0 : 250;
  var total    = after + shipping;

  var el = function(id){ return document.getElementById(id); };
  if (el('subtotal'))    el('subtotal').textContent    = fmtPKR(sub);
  if (el('discountRow')) el('discountRow').style.display = couponApplied ? 'flex' : 'none';
  if (el('discountAmt')) el('discountAmt').textContent   = '- ' + fmtPKR(discount);
  if (el('shipping'))    el('shipping').textContent      = shipping === 0 ? 'FREE' : fmtPKR(shipping);
  if (el('total'))       el('total').textContent         = fmtPKR(total);

  // ── Free shipping progress bar ──
  var bar = el('shippingProgress');
  if (bar) {
    var needed = Math.max(0, 3000 - sub);
    if (needed > 0) {
      bar.innerHTML =
        '<p style="font-size:12px;color:#6b6b6b;margin-bottom:6px;">' +
          'Add <strong>' + fmtPKR(needed) + '</strong> more for FREE delivery' +
        '</p>' +
        '<div style="height:6px;background:#e8e0d6;border-radius:3px;overflow:hidden;">' +
          '<div style="height:100%;background:#b8956a;border-radius:3px;' +
               'width:' + Math.min(100,(sub/3000)*100) + '%;transition:width 0.4s;"></div>' +
        '</div>';
    } else {
      bar.innerHTML =
        '<p style="font-size:12px;color:#2d6a4f;font-weight:600;">' +
          '<i class="fa-solid fa-circle-check"></i> You have unlocked FREE delivery!' +
        '</p>';
    }
  }
}

// ── CHANGE ITEM QUANTITY ────────────────────────────────────
function changeQty(idx, delta) {
  var cart = getCart();
  if (!cart[idx]) return;
  cart[idx].qty = Math.max(1, cart[idx].qty + delta);
  saveCart(cart);
  renderCart();
}

// ── REMOVE SINGLE ITEM ───────────────────────────────────────
function removeItem(idx) {
  var cart = getCart();
  cart.splice(idx, 1);
  saveCart(cart);
  renderCart();
  showToast('<i class="fa-solid fa-trash"></i> Item removed from cart');
}

// ── CLEAR ALL ITEMS ──────────────────────────────────────────
function clearCart() {
  if (!confirm('Remove all items from cart?')) return;
  saveCart([]);
  couponApplied = false;
  renderCart();
  showToast('<i class="fa-solid fa-trash"></i> Cart cleared');
}

// ── APPLY COUPON CODE ────────────────────────────────────────
function applyCoupon() {
  var code = (document.getElementById('couponInput') && document.getElementById('couponInput').value || '').trim().toUpperCase();
  if (couponApplied) { showToast('Coupon already applied'); return; }
  if (code === 'HABIB25') {
    couponApplied = true; discountPct = 0.25;
    showToast('<i class="fa-solid fa-tag"></i> 25% discount applied!');
    var btn = document.querySelector('button[onclick="applyCoupon()"]');
    if (btn) { btn.innerHTML = '<i class="fa-solid fa-check"></i> Applied'; btn.style.background = '#2d6a4f'; }
    renderCart();
  } else if (code === 'HABIB10') {
    couponApplied = true; discountPct = 0.10;
    showToast('<i class="fa-solid fa-tag"></i> 10% discount applied!');
    renderCart();
  } else {
    showToast('<i class="fa-solid fa-xmark"></i> Invalid code — try HABIB25');
  }
}

// ── OPEN PAYMENT MODAL ───────────────────────────────────────
function checkout() {
  var cart = getCart();
  if (cart.length === 0) {
    showToast('<i class="fa-solid fa-cart-shopping"></i> Your cart is empty!');
    return;
  }
  var modal = document.getElementById('paymentModal');
  if (modal) modal.style.display = 'flex';
}

// ── CLOSE PAYMENT MODAL ──────────────────────────────────────
function closePaymentModal() {
  var modal = document.getElementById('paymentModal');
  if (modal) modal.style.display = 'none';
}

// ── HANDLE PAYMENT METHOD SELECTION ─────────────────────────
function selectPayment(method) {
  closePaymentModal();
  var cart  = getCart();
  var sub   = cart.reduce(function(s,i){ return s + i.price * i.qty; }, 0);
  var disc  = couponApplied ? sub * discountPct : 0;
  var ship  = (sub - disc) >= 3000 ? 0 : 250;
  var final = sub - disc + ship;

  if (method === 'whatsapp') {
    // ── Send order via WhatsApp ──
    var items = cart.map(function(i){
      return i.qty + 'x ' + i.name + ' (' + fmtPKR(i.price) + ')';
    }).join('%0A');
    var msg = 'Assalam o Alaikum! I would like to place an order:%0A%0A' +
              items + '%0A%0ATotal: ' + fmtPKR(final) + '%0APayment: COD';
    window.open('https://wa.me/923186442718?text=' + msg, '_blank');
  } else {
    // ── Other payment methods ──
    showToast('<i class="fa-solid fa-clock"></i> Processing ' + method + ' payment...');
    setTimeout(function(){
      var ref = 'HBZ-' + Date.now().toString().slice(-6);
      alert(
        'Order Confirmed!\n\n' +
        'Reference No: ' + ref + '\n' +
        'Total: ' + fmtPKR(final) + '\n' +
        'Payment Method: ' + method + '\n\n' +
        'Please confirm on WhatsApp: +923186442718'
      );
      saveCart([]);
      couponApplied = false;
      renderCart();
    }, 800);
  }
}

// ── INITIALIZE CART ON PAGE LOAD ─────────────────────────────
document.addEventListener('DOMContentLoaded', renderCart);
