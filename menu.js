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
  document.documentElement.classList.toggle('nav-open', open);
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

matchMedia('(max-width: 650px)').addEventListener('change', (event) => {
  if (!event.matches) setNavigationOpen(false);
});

// FAQ: keep only one answer open (fallback for browsers without <details name>).
const faqItems = document.querySelectorAll('.faq-item');
for (const item of faqItems) {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    for (const other of faqItems) if (other !== item) other.open = false;
  });
}

// Board: filter rows by title.
const boardSearch = document.querySelector('[data-board-search]');
if (boardSearch) {
  const rows = [...document.querySelectorAll('.board-table tbody tr:not(.board-empty)')];
  const empty = document.querySelector('.board-empty');
  boardSearch.addEventListener('input', () => {
    const term = boardSearch.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      const match = row.querySelector('.c-title').textContent.toLowerCase().includes(term);
      row.hidden = !match;
      if (match) shown++;
    }
    empty.hidden = shown > 0;
  });
}
