// ============================================================
// HABIBZONE — MAIN JAVASCRIPT
// Handles: Cart, Search, Toast, Scroll, Animations
// ============================================================

// ── CART STORAGE HELPERS ────────────────────────────────────
function getCart() {
  try { return JSON.parse(localStorage.getItem('habibCart') || '[]'); }
  catch(e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem('habibCart', JSON.stringify(cart));
}

// ── FORMAT PKR PRICE ────────────────────────────────────────
function fmtPKR(n) {
  return 'Rs. ' + Math.round(n).toLocaleString('en-PK');
}

// ── UPDATE CART BADGE COUNT ─────────────────────────────────
function updateCartDisplay() {
  var cart = getCart();
  var total = cart.reduce(function(s, i){ return s + i.qty; }, 0);
  document.querySelectorAll('#cartCount, .cart-count').forEach(function(el){
    el.textContent = total;
  });
}

// ── ADD TO CART (product cards) ─────────────────────────────
function addToCart(btn, name, price, img) {
  if (!name) return;
  var cart = getCart();
  var idx = cart.findIndex(function(i){ return i.name === name; });
  if (idx > -1) {
    cart[idx].qty++;
  } else {
    cart.push({ name: name, price: Number(price), img: img || '', qty: 1 });
  }
  saveCart(cart);
  updateCartDisplay();
  showToast('<i class="fa-solid fa-check"></i> ' + name + ' added to cart!');

  // ── Button feedback animation ──
  if (btn) {
    var orig = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
    btn.style.background = '#2d6a4f';
    btn.style.color = '#fff';
    setTimeout(function(){
      btn.innerHTML = orig;
      btn.style.background = '';
      btn.style.color = '';
    }, 1800);
  }
}

// ── TOAST NOTIFICATION ──────────────────────────────────────
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.innerHTML = msg;
  t.classList.add('show');
  setTimeout(function(){ t.classList.remove('show'); }, 2800);
}

// ── SEARCH FUNCTIONALITY ────────────────────────────────────
function toggleSearch() {
  var inp = document.getElementById('searchInput');
  if (inp) inp.focus();
}

function runSearch(query) {
  if (!query || query.trim().length < 1) return;
  localStorage.setItem('habibSearch', query.trim().toLowerCase());
  window.location.href = 'products.html';
}

// ── STICKY HEADER ON SCROLL ──────────────────────────────────
window.addEventListener('scroll', function(){
  var h = document.getElementById('header');
  if (h) h.style.boxShadow = window.scrollY > 10 ? '0 2px 20px rgba(0,0,0,0.10)' : '';
});

// ── DOM READY ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function(){
  updateCartDisplay();

  // ── Search: Enter key ──
  var searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keydown', function(e){
      if (e.key === 'Enter') runSearch(this.value);
    });
  }

  // ── Search: Button click ──
  var searchBtn = document.querySelector('.search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', function(){
      var val = document.getElementById('searchInput') && document.getElementById('searchInput').value;
      if (val && val.trim()) runSearch(val);
    });
  }

  // ── Scroll animation for product/category cards ──
  var cards = document.querySelectorAll('.product-card, .cat-card');
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(e, i){
      if (e.isIntersecting) {
        setTimeout(function(){
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        }, i * 70);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });

  cards.forEach(function(c){
    c.style.opacity = '0';
    c.style.transform = 'translateY(20px)';
    c.style.transition = 'opacity 0.45s ease, transform 0.45s ease, box-shadow 0.25s ease';
    observer.observe(c);
  });
});
