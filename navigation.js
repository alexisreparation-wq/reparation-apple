const siteMenuSlot = document.querySelector('.site-nav-slot');
const siteMenu = siteMenuSlot.querySelector('.site-nav');
const siteMenuTop = 8;

function updatePinnedMenu() {
  siteMenuSlot.classList.toggle('is-pinned', siteMenuSlot.getBoundingClientRect().top <= siteMenuTop);
}

function reserveMenuSpace() {
  const height = Math.ceil(siteMenu.getBoundingClientRect().height);
  siteMenuSlot.style.setProperty('--site-menu-height', height + 'px');
  document.documentElement.style.setProperty('--site-menu-offset', height + siteMenuTop + 12 + 'px');
  updatePinnedMenu();
}

siteMenuSlot.style.setProperty('--site-menu-top', siteMenuTop + 'px');
reserveMenuSpace();
window.addEventListener('scroll', updatePinnedMenu, {passive: true});
if (typeof ResizeObserver === 'function') {
  new ResizeObserver(reserveMenuSpace).observe(siteMenu);
}

document.addEventListener('click', (event) => {
  const openMenu = siteMenu.querySelector('.site-nav-group[open]');
  if (openMenu && !openMenu.contains(event.target)) openMenu.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openMenu = siteMenu.querySelector('.site-nav-group[open]');
  if (!openMenu) return;
  const returnFocus = openMenu.contains(document.activeElement);
  openMenu.open = false;
  if (returnFocus) {
    event.preventDefault();
    openMenu.querySelector('summary').focus();
  }
});
