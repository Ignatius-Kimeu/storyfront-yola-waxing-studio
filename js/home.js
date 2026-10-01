import { OFFERS, GOOGLE_REVIEWS, FILMS, kes, waLink } from './data.js';
import { $, $$, photoGrid, filmGrid, reduced } from './site.js';

/* offers → tickets with a WhatsApp claim link each */
$('#tickets').innerHTML = OFFERS.map((o, i) => `
  <article class="ticket glow-border" data-tilt="4" data-reveal style="--d:${i * .1}s">
    <div class="tg"><span class="pill">${o.tag}</span><span class="note">${o.when}</span></div>
    <h3>${o.title}</h3>
    <div class="price"><b class="rg">${kes(o.price)}</b>${o.was ? `<s>${kes(o.was)}</s>` : ''}</div>
    <div class="perf"></div><div class="notch" aria-hidden="true"><i></i><i></i></div>
    <p>${o.note}</p>
    <a class="btn btn-rose btn-sm" style="justify-self:start" target="_blank" rel="noopener" href="${waLink(`Hi Yola! I'd like to book the ${o.tag} offer: ${o.title} at ${kes(o.price)}. Is it still running?\n\nBranch (Queensway / Stanbank): \nPreferred day & time: `)}">Claim on WhatsApp</a>
  </article>`).join('');

photoGrid($('#pgrid'));
filmGrid($('#fgrid'), [FILMS[0], FILMS[1], FILMS[2], FILMS[3]]);

/* top reviews */
const top = GOOGLE_REVIEWS.filter(r => r.top);
$('#rgrid').innerHTML = top.map((r, i) => `
  <figure class="rcard glow-border" data-reveal style="--d:${i * .1}s">
    <span class="stars" aria-label="5 out of 5 stars">★★★★★</span>
    <blockquote><q>${r.text}</q></blockquote>
    <figcaption class="who"><span class="av" aria-hidden="true">${r.name[0]}</span><span><b>${r.name}</b>Google review</span></figcaption>
  </figure>`).join('');

// newly injected nodes need the shared reveal + tilt wiring
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('#tickets [data-reveal], #rgrid [data-reveal]').forEach(el => io.observe(el));
if (!reduced && matchMedia('(hover: hover)').matches) $$('#tickets [data-tilt]').forEach(el => {
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`; el.style.setProperty('--mx', (x + .5) * 100 + '%'); el.style.setProperty('--my', (y + .5) * 100 + '%'); });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

/* hero: arch layers tilt toward the cursor and drift apart on scroll (parallax depth) */
const scene = $('#scene'), layers = [['.arch', 0], ['.rim', 18], ['.f1', 60], ['.f2', 90], ['.f3', 45]].map(([s, z]) => [$(s, scene), z]);
let mx = 0, my = 0, tx = 0, ty = 0;
if (!reduced) {
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  (function loop() {
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    const sy = Math.min(scrollY, innerHeight);
    layers.forEach(([el, z]) => { if (el) el.style.transform = `translate3d(${mx * z * .5}px, ${my * z * .4 - sy * z * .004}px, 0) rotateY(${mx * 10}deg) rotateX(${-my * 7}deg)`; });
    if (sy < innerHeight) requestAnimationFrame(loop); else addEventListener('scroll', () => scrollY < innerHeight && requestAnimationFrame(loop), { once: true });
  })();
}

/* the Yola standard: 3D monogram turns as you scroll, three lines swap in */
const std = $('#standard'), arts = $$('.std-lines article'), dots = $$('.std-dots i');
addEventListener('scroll', () => {
  const r = std.getBoundingClientRect(), p = Math.min(.999, Math.max(0, -r.top / (r.height - innerHeight)));
  const i = Math.floor(p * 3);
  arts.forEach((a, k) => a.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i));
}, { passive: true });
// three.js only loads once the section is close — the hero stays light on mobile data
const near = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting) return; near.disconnect();
  try { const { mountMonogram } = await import('./monogram.js'); mountMonogram($('#mono'), { scroll: std, scale: innerWidth < 760 ? 1.45 : 1 }); }
  catch (err) { $('#mono').replaceWith(Object.assign(document.createElement('img'), { src: 'images/logo-mark.png', alt: '', className: 'mono-fallback' })); }
}, { rootMargin: '600px 0px' });
near.observe(std);
