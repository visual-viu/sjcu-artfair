// Floor plan: hover shows the space name, click (or Enter/Space) shows its details beside the map.
(() => {
  const stage = document.querySelector('.floor-stage');
  if (!stage) return;
  const tip = stage.querySelector('.floor-tip');
  const info = document.querySelector('#zone-info');
  const zones = [...stage.querySelectorAll('.zone')];
  const buttons = [...document.querySelectorAll('.zone-btn')];
  const ids = [...new Set(zones.map(z => z.dataset.zone))];
  const ROLL = 4000, USER_PAUSE = 12000;
  let current = null, timer = null, hovering = false, visible = true;
  info.style.setProperty('--roll', ROLL + 'ms');
  const name = id => document.querySelector('#zone-' + id).content.querySelector('h2').textContent;

  function select(id, auto = false) {
    info.replaceChildren(document.querySelector('#zone-' + id).content.cloneNode(true));
    stage.classList.add('has-sel');
    current = id;
    info.classList.remove('is-rolling');
    if (auto) { void info.offsetWidth; info.classList.add('is-rolling'); }
    else pauseFor(USER_PAUSE);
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

  // Rolling: cycle through the spaces so it is clear they can be picked.
  // Pauses while the pointer is over the plan, after a manual pick, and off-screen.
  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (hovering || !visible || document.hidden) return schedule(ROLL);
      select(ids[(ids.indexOf(current) + 1) % ids.length], true);
      schedule(ROLL);
    }, delay);
  }
  function pauseFor(ms) { info.classList.remove('is-rolling'); schedule(ms); }
  const floor = stage.closest('.floor') || stage;
  floor.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; info.classList.remove('is-rolling'); } });
  floor.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hovering = false; schedule(ROLL); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  select(ids[0], true);
  schedule(ROLL);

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
