import { MENU, OFFERS, kes } from './data.js';
import { $, $$ } from './site.js';
import { cart } from './cart.js';

const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const where = c => c.kind === 'wax' ? 'Both studios' : c.kind === 'massage' ? 'Queensway House' : 'See each item';

// offers sit at the top as their own category so they can go straight into a booking too
const cats = [{ id: 'offers', label: 'Offers', sub: 'Undated specials — confirm when booking', kind: 'wax', items: OFFERS.map(o => ({ n: `${o.tag}: ${o.title}`, p: o.price, note: o.when })) }, ...MENU];

$('#tabs').innerHTML = cats.map(c => `<a class="chip" href="#${c.id}" data-tab="${c.id}">${c.label}</a>`).join('');
$('#menu').innerHTML = cats.map(c => `
  <section class="cat" id="${c.id}" aria-labelledby="${c.id}-h"><div class="wrap">
    <div class="cat-head" data-reveal><div><h2 id="${c.id}-h">${c.label}</h2><p>${c.sub}${c.unconfirmed ? ' · prices confirmed when you book' : ''}</p></div><span class="where">${where(c)}</span></div>
    <div class="rows">${c.items.map(it => {
      const id = `${c.id}:${it.n}`;
      return `<div class="row" data-reveal><div class="nm"><span>${it.n}${it.note ? `<small>${it.note}</small>` : ''}</span></div>
        ${it.p ? `<span class="pr">${kes(it.p)}</span>` : '<span class="pr ask">Ask us</span>'}
        <button class="add" aria-pressed="false" data-id="${id}" data-n="${it.n}" data-p="${it.p || ''}" data-cat="${c.label}" data-kind="${it.kind || c.kind}" aria-label="Add ${it.n} (${c.label}) to my booking">${PLUS}</button></div>`;
    }).join('')}</div>
  </div></section>`).join('');

// reveal the injected rows (stagger by position)
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
$$('#menu [data-reveal]').forEach((el, i) => { el.style.setProperty('--d', (i % 6) * .04 + 's'); io.observe(el); });

/* add / remove → booking tray */
$('#menu').addEventListener('click', e => {
  const b = e.target.closest('.add'); if (!b) return;
  const on = cart.toggle({ id: b.dataset.id, n: b.dataset.n, p: +b.dataset.p || null, cat: b.dataset.cat, kind: b.dataset.kind });
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${b.dataset.n} (${b.dataset.cat}) ${on ? 'from' : 'to'} my booking`);
});
const tray = $('#tray');
cart.on(items => {
  $$('.add').forEach(b => b.setAttribute('aria-pressed', items.some(x => x.id === b.dataset.id)));
  const total = items.reduce((s, x) => s + (x.p || 0), 0), asks = items.some(x => !x.p);
  $('#trayCount').textContent = `${items.length} service${items.length === 1 ? '' : 's'} picked`;
  $('#trayTotal').textContent = kes(total) + (asks ? ' + items priced on WhatsApp' : '');
  tray.classList.toggle('show', items.length > 0);
});
$('#trayClear').addEventListener('click', () => cart.clear());

/* scroll-spy on the category tabs */
const tabs = $$('[data-tab]');
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.tab === e.target.id));
  $(`[data-tab="${e.target.id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}), { rootMargin: '-45% 0px -50% 0px' });
$$('.cat').forEach(c => spy.observe(c));
