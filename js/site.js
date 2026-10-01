// Shared behaviour for every page.
import { BIZ, PHOTOS, FILMS } from './data.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m15 5-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m9 5 7 7-7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
};

/* ---- preloader: full on first visit this session, a quick blink after that ---- */
const pre = $('.preload');
if (pre) {
  const seen = (() => { try { return sessionStorage.getItem('yola-seen'); } catch { return null; } })();
  const minT = seen ? 250 : 1300, t0 = performance.now();
  const finish = () => { setTimeout(() => { pre.classList.add('done'); document.documentElement.classList.add('ready'); window.dispatchEvent(new Event('yola:ready')); }, Math.max(0, minT - (performance.now() - t0))); try { sessionStorage.setItem('yola-seen', '1'); } catch {} };
  if (document.readyState === 'complete') finish(); else addEventListener('load', finish, { once: true });
  setTimeout(() => pre.classList.contains('done') || finish(), 3500); // never hold the page hostage on slow data
} else document.documentElement.classList.add('ready');
export const whenReady = fn => document.documentElement.classList.contains('ready') ? fn() : addEventListener('yola:ready', fn, { once: true });

/* ---- smart sticky header: hides going down, comes back on any scroll up ---- */
const hdr = $('.hdr');
let lastY = scrollY, ticking = false;
function onScroll() {
  const y = scrollY;
  hdr.classList.toggle('scrolled', y > 20);
  if (!document.body.classList.contains('menu-open')) hdr.classList.toggle('hide', y > lastY && y > 160);
  lastY = y; ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();

/* ---- mobile menu ---- */
const burger = $('.burger');
burger?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', open);
  $('.mpanel').setAttribute('aria-hidden', !open);
  $$('.mpanel a.ml').forEach((a, i) => a.style.transitionDelay = open ? (.18 + i * .06) + 's' : '0s');
});
$$('.mpanel a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) burger.click(); });

/* ---- split headlines into letters that rise in ---- */
export function split(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  let i = 0;
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.append(' '); return; }
        const wd = document.createElement('span'); wd.className = 'wd';
        [...w].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', i++); wd.append(s); });
        frag.append(wd);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(el);
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
}
$$('[data-split]').forEach(split);

/* ---- scroll reveals ---- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add(e.target.hasAttribute('data-split') ? 'split-in' : 'in');
  io.unobserve(e.target);
}), { rootMargin: '0px 0px -8% 0px' });
whenReady(() => $$('[data-reveal],[data-split]').forEach(el => io.observe(el)));

/* ---- gentle 3D tilt toward the pointer (desktop only) ---- */
if (!reduced && matchMedia('(hover: hover)').matches) {
  $$('[data-tilt]').forEach(el => {
    const max = +el.dataset.tilt || 6;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0)`;
      el.style.setProperty('--mx', (x + .5) * 100 + '%'); el.style.setProperty('--my', (y + .5) * 100 + '%');
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
}

/* ---- photo grid → fullscreen lightbox (prev/next, counter, caption, Esc) ---- */
let lb;
function buildLightbox() {
  lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = `<div class="lb-top"><span class="lb-count"></span><button class="lb-x" aria-label="Close">${ICON.x}</button></div>
    <div class="lb-stage"><button class="lb-nav lb-prev" aria-label="Previous">${ICON.prev}</button><div class="lb-media"></div><button class="lb-nav lb-next" aria-label="Next">${ICON.next}</button></div>
    <div class="lb-cap"></div>`;
  document.body.append(lb);
  $('.lb-x', lb).onclick = closeLb;
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) closeLb(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') lb._step(1); if (e.key === 'ArrowLeft') lb._step(-1); });
  let sx = 0; lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lb._step(dx < 0 ? 1 : -1); });
}
let lastFocus;
function openLb(items, i, render) {
  if (!lb) buildLightbox();
  lastFocus = document.activeElement;
  let idx = i;
  const show = () => {
    const it = items[idx];
    $('.lb-count', lb).textContent = `${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    render($('.lb-media', lb), it);
    $('.lb-cap', lb).innerHTML = `<b>${it.label || it.title}</b>${it.cap || it.desc || ''}`;
  };
  lb._step = d => { idx = (idx + d + items.length) % items.length; show(); };
  $('.lb-prev', lb).onclick = () => lb._step(-1); $('.lb-next', lb).onclick = () => lb._step(1);
  show(); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('.lb-x', lb).focus();
}
function closeLb() {
  lb.classList.remove('open'); document.body.style.overflow = '';
  $$('video', lb).forEach(v => v.pause()); $('.lb-media', lb).innerHTML = '';
  lastFocus?.focus();
}
export function photoGrid(host, photos = PHOTOS) {
  const cls = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
  host.innerHTML = photos.map((p, i) => `<button class="${cls[i % 6]}" data-label="${p.label}" aria-label="Open photo: ${p.label}" data-reveal="scale" style="--d:${(i % 3) * .08}s"><img src="${p.src}" alt="${p.alt}" loading="lazy" decoding="async"></button>`).join('');
  $$('button', host).forEach((b, i) => b.addEventListener('click', () => openLb(photos, i, (m, it) => m.innerHTML = `<img src="${it.src}" alt="${it.alt}">`)));
  $$('[data-reveal]', host).forEach(el => io.observe(el));
}

/* ---- films grid: muted autoplay in view, one sound at a time, tap → full player ---- */
export function filmGrid(host, films = FILMS) {
  host.innerHTML = films.map((f, i) => `
  <article class="film" data-reveal style="--d:${(i % 2) * .1}s" data-i="${i}">
    <video muted loop playsinline preload="none" poster="images/poster-${f.id}.jpg" aria-label="${f.title} — video from Yola Waxing Studio"><source src="videos/${f.id}.mp4" type="video/mp4"></video>
    ${f.views ? `<span class="badge" title="Views on TikTok">${ICON.play}${f.views} views</span>` : `<span class="badge svc">${f.svc}</span>`}
    <div class="film-meta"><div><h3>${f.title}</h3><p>${f.desc}</p></div>
      <div class="film-ctl"><button class="snd" aria-pressed="false" aria-label="Turn sound on for ${f.title}">${ICON.mute}</button><button class="fs" aria-label="Open ${f.title} full screen">${ICON.full}</button></div></div>
  </article>`).join('');
  const cards = $$('.film', host);
  const vids = cards.map(c => $('video', c));
  const setSound = (v, on) => { v.muted = !on; const b = $('.snd', v.closest('.film')); b.setAttribute('aria-pressed', on); b.innerHTML = on ? ICON.sound : ICON.mute; b.setAttribute('aria-label', (on ? 'Mute ' : 'Turn sound on for ') + films[vids.indexOf(v)].title); };
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduced) { v.preload = 'auto'; v.play().catch(() => {}); }
    else { v.pause(); if (!v.muted) setSound(v, false); }
  }), { threshold: .45 });
  vids.forEach(v => vio.observe(v));
  cards.forEach((c, i) => {
    $('.snd', c).addEventListener('click', e => {
      e.stopPropagation(); const v = vids[i], on = v.muted;
      vids.forEach(o => o !== v && !o.muted && setSound(o, false)); // only one video ever has sound
      setSound(v, on); if (v.paused) v.play().catch(() => {});
    });
    const openFull = e => { e.stopPropagation(); vids.forEach(v => { v.pause(); if (!v.muted) setSound(v, false); }); openLb(films, i, renderPlayer); };
    $('.fs', c).addEventListener('click', openFull);
    c.addEventListener('click', openFull);
  });
  $$('[data-reveal]', host).forEach(el => io.observe(el));
  if (lb) lb.addEventListener('transitionend', () => { if (!lb.classList.contains('open')) vids.forEach(v => vio.unobserve(v) || vio.observe(v)); });
}
function renderPlayer(m, f) {
  m.innerHTML = `<div style="position:relative"><video src="videos/${f.id}.mp4" poster="images/poster-${f.id}.jpg" playsinline autoplay style="max-height:calc(100vh - 190px)"></video>
    <div class="film-ctl" style="position:absolute;right:12px;bottom:12px"><button class="pp" aria-label="Pause">${ICON.pause}</button><button class="snd" aria-pressed="true" aria-label="Mute">${ICON.sound}</button></div>
    ${f.views ? `<span class="badge">${ICON.play}${f.views} views</span>` : ''}</div>`;
  const v = $('video', m), pp = $('.pp', m), sn = $('.snd', m);
  v.muted = false; v.play().catch(() => { v.muted = true; sn.setAttribute('aria-pressed', false); sn.innerHTML = ICON.mute; v.play(); });
  pp.onclick = () => { v.paused ? v.play() : v.pause(); };
  v.onplay = () => { pp.innerHTML = ICON.pause; pp.setAttribute('aria-label', 'Pause'); };
  v.onpause = () => { pp.innerHTML = ICON.play; pp.setAttribute('aria-label', 'Play'); };
  v.onclick = () => pp.click();
  sn.onclick = () => { v.muted = !v.muted; sn.setAttribute('aria-pressed', !v.muted); sn.innerHTML = v.muted ? ICON.mute : ICON.sound; sn.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute'); };
}

/* ---- open-now indicator, worked out in Nairobi time (UTC+3, no DST) ---- */
export function nairobiNow() { const d = new Date(Date.now() + (3 * 60 + new Date().getTimezoneOffset()) * 60000); return d; }
export function openState(d = nairobiNow()) {
  const [o, c] = d.getDay() === 0 ? BIZ.hours.sunday : BIZ.hours.weekday, m = d.getHours() * 60 + d.getMinutes();
  const fmt = mins => { const h = Math.floor(mins / 60), mm = mins % 60; return `${(h % 12) || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; };
  return m >= o && m < c ? { open: true, text: `Open now · until ${fmt(c)}` } : { open: false, text: m < o ? `Closed · opens ${fmt(o)} today` : 'Closed · opens tomorrow' };
}
$$('[data-open-now]').forEach(el => { const s = openState(); el.innerHTML = `<span class="dot-live ${s.open ? '' : 'off'}"></span>${s.text}`; });
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
