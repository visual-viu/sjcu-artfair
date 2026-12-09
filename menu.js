const menus = document.querySelectorAll('.nav-group');
const canHover = matchMedia('(hover: hover) and (pointer: fine)');

for (const menu of menus) {
  menu.addEventListener('pointerenter', (event) => {
    if (canHover.matches && event.pointerType === 'mouse') menu.open = true;
  });
  menu.addEventListener('pointerleave', (event) => {
    if (canHover.matches && event.pointerType === 'mouse' && !menu.contains(document.activeElement)) {
      menu.open = false;
    }
  });
}

document.addEventListener('click', (event) => {
  for (const menu of menus) {
    if (!menu.contains(event.target) || event.target.closest('.nav-panel a')) {
      menu.open = false;
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openMenu = document.querySelector('.nav-group[open]');
  if (openMenu) {
    openMenu.open = false;
    openMenu.querySelector('summary').focus();
  }
});

const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('#site-links');
function setNavigationOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  if (!open) for (const menu of menus) menu.open = false;
}
toggle.addEventListener('click', () => {
  setNavigationOpen(toggle.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', (event) => {
  if (toggle.getAttribute('aria-expanded') !== 'true') return;
  if ((!toggle.contains(event.target) && !links.contains(event.target)) ||
      event.target.closest('.nav-panel a')) setNavigationOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setNavigationOpen(false);
    toggle.focus();
  }
});
