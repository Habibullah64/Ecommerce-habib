// ============================================================
// HABIBZONE — MOBILE NAVIGATION JAVASCRIPT
// Handles: Hamburger Menu, Sidebar Filter Toggle
// ============================================================

document.addEventListener('DOMContentLoaded', function(){

  // ── HAMBURGER MENU SETUP ─────────────────────────────────
  var nav         = document.querySelector('.nav');
  var headerInner = document.querySelector('.header-inner');

  // ── Create hamburger button ──
  var hamburger = document.createElement('button');
  hamburger.className = 'hamburger';
  hamburger.setAttribute('aria-label', 'Toggle navigation menu');
  hamburger.innerHTML = '<span></span><span></span><span></span>';
  if (headerInner) headerInner.appendChild(hamburger);

  // ── Create background overlay ──
  var overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  function openNav() {
    if (nav)      nav.classList.add('open');
    overlay.classList.add('open');
    hamburger.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    if (nav)      nav.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function(){
    hamburger.classList.contains('open') ? closeNav() : openNav();
  });

  overlay.addEventListener('click', closeNav);

  // ── Close nav when any link is clicked ──
  if (nav) {
    nav.querySelectorAll('.nav-link').forEach(function(link){
      link.addEventListener('click', closeNav);
    });
  }

  // ── MOBILE SIDEBAR FILTER TOGGLE (Shop page only) ────────
  var sidebar      = document.querySelector('.sidebar');
  var productsArea = document.querySelector('.products-area');

  if (sidebar && productsArea) {

    // ── Add "Filters" toggle button above products ──
    var toggleBtn = document.createElement('button');
    toggleBtn.className = 'sidebar-toggle-btn';
    toggleBtn.innerHTML = '<i class="fa-solid fa-sliders"></i> Filters';
    productsArea.insertBefore(toggleBtn, productsArea.firstChild);

    // ── Add close button inside sidebar ──
    var closeBtn = document.createElement('div');
    closeBtn.className = 'sidebar-close-btn';
    closeBtn.innerHTML =
      '<span><i class="fa-solid fa-sliders"></i> Filters</span>' +
      '<span style="font-size:22px;cursor:pointer;">&times;</span>';
    sidebar.insertBefore(closeBtn, sidebar.firstChild);

    // ── Sidebar background overlay ──
    var sideOverlay = document.createElement('div');
    sideOverlay.style.cssText =
      'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:299;';
    document.body.appendChild(sideOverlay);

    function openSidebar() {
      sidebar.classList.add('open');
      sideOverlay.style.display = 'block';
      document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
      sidebar.classList.remove('open');
      sideOverlay.style.display = 'none';
      document.body.style.overflow = '';
    }

    toggleBtn.addEventListener('click', openSidebar);
    closeBtn.addEventListener('click', closeSidebar);
    sideOverlay.addEventListener('click', closeSidebar);
  }
});
