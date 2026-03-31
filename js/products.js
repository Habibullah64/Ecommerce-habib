// ============================================================
// HABIBZONE — PRODUCTS PAGE JAVASCRIPT
// Handles: Filter, Sort, View Toggle, Price Range, Search
// ============================================================

// ── FILTER PRODUCTS BY SEARCH, CATEGORY, PRICE ──────────────
function filterProducts() {
  var search   = (document.getElementById('searchInput') && document.getElementById('searchInput').value || '').toLowerCase().trim();
  var catEl    = document.querySelector('input[name="cat"]:checked');
  var cat      = catEl ? catEl.value : 'all';
  var maxPrice = parseInt((document.getElementById('priceRange') && document.getElementById('priceRange').value) || '10000');

  var cards   = document.querySelectorAll('#productsGrid .product-card');
  var visible = 0;

  cards.forEach(function(card){
    var name      = (card.querySelector('h4') && card.querySelector('h4').textContent || '').toLowerCase();
    var brand     = (card.querySelector('.product-brand') && card.querySelector('.product-brand').textContent || '').toLowerCase();
    var cardCat   = card.dataset.cat   || '';
    var cardPrice = parseInt(card.dataset.price || '0');

    var matchSearch = !search || name.includes(search) || brand.includes(search);
    var matchCat    = cat === 'all' || cardCat === cat;
    var matchPrice  = cardPrice <= maxPrice;

    if (matchSearch && matchCat && matchPrice) {
      card.style.display = '';
      visible++;
    } else {
      card.style.display = 'none';
    }
  });

  // ── Update results count ──
  var rc = document.getElementById('resultsCount');
  if (rc) rc.textContent = 'Showing ' + visible + ' product' + (visible !== 1 ? 's' : '');
}

// ── SORT PRODUCTS ────────────────────────────────────────────
function sortProducts(val) {
  var grid = document.getElementById('productsGrid');
  if (!grid) return;
  var cards = Array.from(grid.querySelectorAll('.product-card'));

  cards.sort(function(a, b){
    var pa = parseInt(a.dataset.price || 0);
    var pb = parseInt(b.dataset.price || 0);
    if (val === 'price-asc')  return pa - pb;
    if (val === 'price-desc') return pb - pa;
    return 0; // default: featured
  });

  cards.forEach(function(c){ grid.appendChild(c); });
}

// ── GRID / LIST VIEW TOGGLE ──────────────────────────────────
function setView(mode) {
  var grid = document.getElementById('productsGrid');
  var gv   = document.getElementById('gridView');
  var lv   = document.getElementById('listView');
  if (!grid) return;

  if (mode === 'list') {
    grid.classList.add('list-view');
    if (lv) lv.classList.add('active');
    if (gv) gv.classList.remove('active');
  } else {
    grid.classList.remove('list-view');
    if (gv) gv.classList.add('active');
    if (lv) lv.classList.remove('active');
  }
}

// ── PRICE RANGE SLIDER ───────────────────────────────────────
function updatePrice(val) {
  var el  = document.getElementById('priceVal');
  var num = parseInt(val);
  if (el) el.textContent = 'Rs. ' + num.toLocaleString('en-PK');
  filterProducts();
}

// ── RESET ALL FILTERS ────────────────────────────────────────
function resetFilters() {
  var allRadio = document.querySelector('input[name="cat"][value="all"]');
  if (allRadio) allRadio.checked = true;

  var range = document.getElementById('priceRange');
  if (range) { range.value = 10000; updatePrice(10000); }

  var search = document.getElementById('searchInput');
  if (search) search.value = '';

  filterProducts();
}

// ── PAGINATION ───────────────────────────────────────────────
function changePage(btn) {
  if (!btn) return;
  document.querySelectorAll('.page-btn').forEach(function(b){ b.classList.remove('active'); });
  if (!btn.classList.contains('next-btn')) btn.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── AUTO-APPLY SAVED SEARCH FROM SEARCH BAR ─────────────────
document.addEventListener('DOMContentLoaded', function(){
  var savedSearch = localStorage.getItem('habibSearch');
  if (savedSearch) {
    var inp = document.getElementById('searchInput');
    if (inp) {
      inp.value = savedSearch;
      localStorage.removeItem('habibSearch');
      filterProducts();
      // ── Highlight result count ──
      var rc = document.getElementById('resultsCount');
      if (rc) rc.style.color = '#b8956a';
    }
  }
});
