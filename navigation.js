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

const serviceButtons = siteMenu.querySelectorAll('.site-nav-toggle');
let openButton = null;

function submenuFor(button) {
  return document.getElementById(button.getAttribute('aria-controls'));
}

function closeOpenMenu() {
  if (!openButton) return;
  openButton.setAttribute('aria-expanded', 'false');
  submenuFor(openButton).hidden = true;
  openButton = null;
}

for (const button of serviceButtons) {
  button.addEventListener('click', () => {
    const shouldOpen = openButton !== button;
    closeOpenMenu();
    if (shouldOpen) {
      openButton = button;
      button.setAttribute('aria-expanded', 'true');
      submenuFor(button).hidden = false;
    }
  });
}

siteMenuSlot.style.setProperty('--site-menu-top', siteMenuTop + 'px');
reserveMenuSpace();
window.addEventListener('scroll', () => {
  updatePinnedMenu();
  closeOpenMenu();
}, {passive: true});
window.addEventListener('pageshow', closeOpenMenu);
if (typeof ResizeObserver === 'function') {
  new ResizeObserver(reserveMenuSpace).observe(siteMenu);
}

document.addEventListener('click', (event) => {
  if (!openButton) return;
  const group = openButton.parentElement;
  if (!group.contains(event.target) || event.target.closest('.site-nav-submenu a')) {
    closeOpenMenu();
  }
});

siteMenu.addEventListener('focusout', (event) => {
  if (openButton && event.relatedTarget && !openButton.parentElement.contains(event.relatedTarget)) {
    closeOpenMenu();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !openButton) return;
  const button = openButton;
  const returnFocus = button.parentElement.contains(document.activeElement);
  closeOpenMenu();
  if (returnFocus) {
    event.preventDefault();
    button.focus();
  }
});
