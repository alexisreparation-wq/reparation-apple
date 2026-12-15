const tariffTrigger = document.getElementById('tariff-menu-trigger');
const tariffDrawer = document.getElementById('tariff-drawer');

if (typeof tariffDrawer.showModal === 'function') {
  tariffTrigger.setAttribute('aria-haspopup', 'dialog');
  tariffTrigger.setAttribute('aria-controls', tariffDrawer.id);
  tariffTrigger.setAttribute('aria-expanded', 'false');

  tariffTrigger.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    tariffDrawer.showModal();
    tariffTrigger.setAttribute('aria-expanded', 'true');
  });

  tariffDrawer.addEventListener('click', (event) => {
    if (event.target !== tariffDrawer) return;
    const bounds = tariffDrawer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      tariffDrawer.close();
    }
  });

  tariffDrawer.addEventListener('close', () => {
    tariffTrigger.setAttribute('aria-expanded', 'false');
    tariffTrigger.focus({ preventScroll: true });
  });
}
