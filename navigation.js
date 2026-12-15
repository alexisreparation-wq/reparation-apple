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

function submenuFor(button) {
  return document.getElementById(button.getAttribute('aria-controls'));
}

function registerDrawer(trigger, title, id, links) {
  const drawer = document.createElement('dialog');
  drawer.id = id;
  drawer.className = 'site-drawer';
  drawer.setAttribute('aria-labelledby', `${id}-title`);
  drawer.innerHTML = `
    <header class="site-drawer-header">
      <h2></h2>
      <form method="dialog">
        <button class="site-drawer-close" type="submit" aria-label="Fermer le panneau" autofocus>×</button>
      </form>
    </header>
    <div class="site-drawer-options"></div>`;
  const heading = drawer.querySelector('h2');
  heading.id = `${id}-title`;
  heading.textContent = title;

  const options = drawer.querySelector('.site-drawer-options');
  for (const link of links) {
    const option = link.cloneNode(true);
    option.classList.add('button');
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    option.append(arrow);
    options.append(option);
  }
  document.body.append(drawer);

  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', (event) => {
    if (trigger.tagName === 'A' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    drawer.showModal();
    trigger.setAttribute('aria-expanded', 'true');
  });

  drawer.addEventListener('click', (event) => {
    if (event.target !== drawer) return;
    const bounds = drawer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      drawer.close();
    }
  });

  drawer.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus({ preventScroll: true });
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && drawer.open) drawer.close();
  });
}

function initDropdownMenus() {
  let openButton = null;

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

  window.addEventListener('scroll', closeOpenMenu, {passive: true});
  window.addEventListener('pageshow', closeOpenMenu);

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
}

if (typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
  for (const button of serviceButtons) {
    const submenu = submenuFor(button);
    registerDrawer(button, button.textContent.trim(), `${submenu.id}-drawer`, submenu.querySelectorAll('a'));
  }

  const tariffTrigger = document.getElementById('tariff-menu-trigger');
  if (tariffTrigger) {
    const options = document.getElementById('tariff-menu-options');
    registerDrawer(tariffTrigger, 'Consulter les tarifs', 'tariff-drawer', options.content.querySelectorAll('a'));
  }
} else {
  initDropdownMenus();
}

siteMenuSlot.style.setProperty('--site-menu-top', siteMenuTop + 'px');
reserveMenuSpace();
window.addEventListener('scroll', updatePinnedMenu, {passive: true});
if (typeof ResizeObserver === 'function') {
  new ResizeObserver(reserveMenuSpace).observe(siteMenu);
}
