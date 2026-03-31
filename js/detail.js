// ============================================================
// HABIBZONE — PRODUCT DETAIL PAGE JAVASCRIPT
// Handles: Gallery, Size, Color, Qty, Cart, Wishlist,
//          Tabs, Reviews, Payment Modal
// ============================================================

// ── CART STORAGE HELPERS ────────────────────────────────────
function getCart() {
  try { return JSON.parse(localStorage.getItem('habibCart') || '[]'); }
  catch(e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem('habibCart', JSON.stringify(cart));
}
function fmtPKR(n) {
  return 'Rs. ' + Math.round(n).toLocaleString('en-PK');
}

// ── UPDATE CART BADGE ────────────────────────────────────────
function updateCartDisplay() {
  var cart  = getCart();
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

// ── IMAGE GALLERY SWITCHER ───────────────────────────────────
function setMainImg(thumb, imgUrl) {
  document.querySelectorAll('.thumb').forEach(function(t){ t.classList.remove('active'); });
  thumb.classList.add('active');
  var mainImg = document.getElementById('mainImageImg');
  if (mainImg) {
    mainImg.style.opacity = '0';
    setTimeout(function(){
      mainImg.src = imgUrl;
      mainImg.style.opacity = '1';
    }, 150);
  }
}

// ── SIZE SELECTOR ────────────────────────────────────────────
function selectSize(btn) {
  document.querySelectorAll('.size-btn:not(.disabled)').forEach(function(b){
    b.classList.remove('active');
  });
  btn.classList.add('active');
  showToast('<i class="fa-solid fa-ruler"></i> Size ' + btn.textContent + ' selected');
}

// ── COLOR SELECTOR ───────────────────────────────────────────
function selectColor(swatch, name) {
  document.querySelectorAll('.color-swatch').forEach(function(s){ s.classList.remove('active'); });
  swatch.classList.add('active');
  var nameEl = document.getElementById('colorName');
  if (nameEl) nameEl.textContent = name;
}

// ── QUANTITY CONTROL ─────────────────────────────────────────
var qty = 1;
function changeQty(delta) {
  qty = Math.max(1, Math.min(10, qty + delta));
  var el = document.getElementById('qtyVal');
  if (el) el.textContent = qty;
}

// ── ADD TO CART (detail page) ────────────────────────────────
function addToCartDetail(name, price, img) {
  var sizeBtn = document.querySelector('.size-btn.active');
  var size    = sizeBtn ? sizeBtn.textContent.trim() : '';
  var colorEl = document.getElementById('colorName');
  var color   = colorEl ? colorEl.textContent.trim() : '';

  // ── Build cart item label ──
  var label = name;
  if (size && size !== 'Free Size' && size !== 'One Size') label += ' — Size: ' + size;
  if (color) label += ' — ' + color;

  var cart = getCart();
  var idx  = cart.findIndex(function(i){ return i.name === label; });
  if (idx > -1) {
    cart[idx].qty += qty;
  } else {
    cart.push({ name: label, price: Number(price), img: img || '', qty: qty });
  }
  saveCart(cart);
  updateCartDisplay();
  showToast('<i class="fa-solid fa-cart-shopping"></i> ' + qty + 'x ' + name + ' added to cart!');

  // ── Button feedback ──
  var addBtn = document.querySelector('.btn-primary.btn-lg');
  if (addBtn) {
    var orig = addBtn.innerHTML;
    addBtn.innerHTML = '<i class="fa-solid fa-check"></i> Added to Cart!';
    addBtn.style.background = '#2d6a4f';
    setTimeout(function(){
      addBtn.innerHTML = orig;
      addBtn.style.background = '';
    }, 2000);
  }
}

// ── BUY NOW ──────────────────────────────────────────────────
function buyNow(name, price, img) {
  addToCartDetail(name, price, img);
  setTimeout(function(){ window.location.href = 'cart.html'; }, 500);
}

// ── WISHLIST TOGGLE ──────────────────────────────────────────
function toggleWishlist(btn) {
  btn.classList.toggle('active');
  var isActive = btn.classList.contains('active');
  var svgEl    = btn.querySelector('svg');
  if (svgEl) {
    svgEl.style.fill   = isActive ? '#e74c3c' : 'none';
    svgEl.style.stroke = isActive ? '#e74c3c' : 'currentColor';
  }
  showToast(
    isActive
      ? '<i class="fa-solid fa-heart"></i> Added to Wishlist!'
      : '<i class="fa-regular fa-heart"></i> Removed from Wishlist'
  );
}

// ── TAB SWITCHER ─────────────────────────────────────────────
function showTab(btn, tabId) {
  // ── Deactivate all tab buttons ──
  document.querySelectorAll('.tab-btn').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');

  // ── Hide all tab content panels ──
  document.querySelectorAll('.tab-content').forEach(function(c){ c.classList.remove('active'); });
  var target = document.getElementById('tab-' + tabId);
  if (target) target.classList.add('active');
}

// ── STAR RATING INPUT ────────────────────────────────────────
var selectedRating = 0;
function setRating(val) {
  selectedRating = val;
  document.querySelectorAll('.star-inp').forEach(function(s, i){
    s.classList.toggle('lit', i < val);
  });
}

// ── SUBMIT REVIEW ────────────────────────────────────────────
function submitReview() {
  var name = document.getElementById('reviewName') && document.getElementById('reviewName').value.trim();
  var text = document.getElementById('reviewText') && document.getElementById('reviewText').value.trim();

  if (!name || !text || selectedRating === 0) {
    showToast('<i class="fa-solid fa-triangle-exclamation"></i> Please fill all fields and select a rating');
    return;
  }

  // ── Build star string ──
  var stars = '\u2605'.repeat(selectedRating) + '\u2606'.repeat(5 - selectedRating);

  // ── Create review card element ──
  var card = document.createElement('div');
  card.className = 'review-card';
  card.style.animation = 'fadeIn 0.4s ease';
  card.innerHTML =
    '<div class="review-top">' +
      '<div class="reviewer-avatar">' + name[0].toUpperCase() + '</div>' +
      '<div><strong>' + name + '</strong><div class="stars">' + stars + '</div></div>' +
      '<span class="review-date">Just now</span>' +
    '</div>' +
    '<p class="review-text">' + text + '</p>' +
    '<span class="verified"><i class="fa-solid fa-circle-check"></i> Verified Purchase</span>';

  var list = document.getElementById('reviews');
  if (list) list.prepend(card);

  // ── Reset form ──
  document.getElementById('reviewName').value = '';
  document.getElementById('reviewText').value = '';
  setRating(0);
  selectedRating = 0;
  showToast('<i class="fa-solid fa-check"></i> Review submitted! Thank you.');
}

// ── PAYMENT MODAL OPEN ───────────────────────────────────────
function showPaymentModal() {
  var modal = document.getElementById('paymentModal');
  if (modal) modal.style.display = 'flex';
}

// ── PAYMENT MODAL CLOSE ──────────────────────────────────────
function closePaymentModal() {
  var modal = document.getElementById('paymentModal');
  if (modal) modal.style.display = 'none';
}

// ── PAYMENT METHOD SELECTION ─────────────────────────────────
function selectPayment(method) {
  showToast('<i class="fa-solid fa-credit-card"></i> ' + method + ' selected');
  closePaymentModal();
  setTimeout(function(){
    showToast('<i class="fa-solid fa-check"></i> Order placed! Please confirm on WhatsApp.');
  }, 1500);
}

// ── INITIALIZE ON PAGE LOAD ──────────────────────────────────
document.addEventListener('DOMContentLoaded', function(){
  updateCartDisplay();

  // ── Zoom on main image hover ──
  var mainImg = document.getElementById('mainImageImg');
  if (mainImg) {
    mainImg.style.transition = 'transform 0.4s ease, opacity 0.15s ease';
    mainImg.addEventListener('mouseenter', function(){ this.style.transform = 'scale(1.04)'; });
    mainImg.addEventListener('mouseleave', function(){ this.style.transform = 'scale(1)'; });
  }
});
