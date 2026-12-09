// Floor plan: hover shows the space name, click (or Enter/Space) shows its details beside the map.
(() => {
  const stage = document.querySelector('.floor-stage');
  if (!stage) return;
  const tip = stage.querySelector('.floor-tip');
  const info = document.querySelector('#zone-info');
  const zones = [...stage.querySelectorAll('.zone')];
  const buttons = [...document.querySelectorAll('.zone-btn')];
  const name = id => document.querySelector('#zone-' + id).content.querySelector('h2').textContent;

  function select(id) {
    info.replaceChildren(document.querySelector('#zone-' + id).content.cloneNode(true));
    for (const z of zones) z.setAttribute('aria-pressed', String(z.dataset.zone === id));
    for (const c of stage.querySelectorAll('.callout')) c.classList.toggle('is-on', c.dataset.for === id);
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.zone === id));
  }
  function showTip(zone, x, y) {
    tip.textContent = name(zone.dataset.zone);
    tip.hidden = false;
    const box = stage.getBoundingClientRect();
    tip.style.left = Math.min(x - box.left, box.width - tip.offsetWidth / 2) + 'px';
    tip.style.top = y - box.top + 'px';
  }
  for (const zone of zones) {
    zone.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') showTip(zone, e.clientX, e.clientY); });
    zone.addEventListener('pointerleave', () => { tip.hidden = true; });
    zone.addEventListener('focus', () => {
      if (!zone.matches(':focus-visible')) return; // taps and clicks: no tooltip
      const r = zone.getBoundingClientRect();
      showTip(zone, r.left + r.width / 2, r.top + r.height / 2);
    });
    zone.addEventListener('blur', () => { tip.hidden = true; });
    zone.addEventListener('click', () => select(zone.dataset.zone));
    zone.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(zone.dataset.zone); }
    });
  }
  for (const b of buttons) b.addEventListener('click', () => select(b.dataset.zone));

  // 입체 / 도면 view switch
  const views = [...stage.querySelectorAll('.floor-views button')];
  for (const v of views) v.addEventListener('click', () => {
    for (const o of views) {
      o.setAttribute('aria-pressed', String(o === v));
      stage.querySelector('.floor-map--' + o.dataset.view).toggleAttribute('hidden', o !== v);
    }
    tip.hidden = true;
  });
})();
