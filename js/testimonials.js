import { GOOGLE_REVIEWS, DM_REVIEWS } from './data.js';
import { $, $$ } from './site.js';

const STAFF = ['Caren', 'Careeeenn', 'Karen', 'Becky', 'Mercy', 'Tecla', 'Josephine', 'Josphine', 'Joyce'];
const hl = t => STAFF.reduce((s, n) => s.replace(new RegExp(`\\b${n}\\b`, 'g'), `<mark>${n}</mark>`), t);

const g = GOOGLE_REVIEWS.map(r => ({ type: 'google', first: !!r.first, html: `
  <figure class="rcard glow-border" data-type="google">
    <span class="stars" aria-label="5 out of 5 stars">★★★★★</span>
    <blockquote><q>${hl(r.text)}</q></blockquote>
    <figcaption class="who"><span class="av" aria-hidden="true">${r.name[0]}</span><span><b>${r.name}</b>Google review</span></figcaption>
  </figure>` }));
const d = DM_REVIEWS.map(r => ({ type: 'dm', first: !!r.first, html: `
  <figure class="rcard dm glow-border" data-type="dm"${r.first ? ' data-first' : ''}>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="src">${r.src}</span>${r.first ? '<span class="tag-first">First-timer</span>' : ''}</div>
    <blockquote class="bubble">${hl(r.text)}</blockquote>
    ${r.gloss ? `<p class="gloss">${r.gloss}</p>` : ''}
    ${r.staff ? `<figcaption class="who"><span class="av" aria-hidden="true">✦</span><span><b>Looked after by ${r.staff}</b>Client note</span></figcaption>` : ''}
  </figure>` }));
// interleave so the wall mixes both sources
const all = []; for (let i = 0; i < Math.max(g.length, d.length); i++) { if (g[i]) all.push(g[i]); if (d[i]) all.push(d[i]); }
$('#wall').innerHTML = all.map(x => x.html).join('');

const cards = $$('#wall .rcard');
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('fx'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
cards.forEach(c => io.observe(c));

$$('.filt .chip').forEach(b => b.addEventListener('click', () => {
  $$('.filt .chip').forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.f;
  cards.forEach(c => {
    const show = f === 'all' || (f === 'first' ? c.hasAttribute('data-first') : c.dataset.type === f);
    c.classList.toggle('out', !show);
    if (show) { c.classList.remove('fx'); void c.offsetWidth; c.classList.add('fx'); }
  });
}));

// the big score card's stars pop in when it reveals
const sc = $('.score');
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { sc.classList.add('in'); o.disconnect(); } }).observe(sc);
