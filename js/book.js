// Booking request flow → one structured WhatsApp message. No backend: nothing leaves the browser until the client taps send.
import { BIZ, MENU, OFFERS, kes, waLink } from './data.js';
import { $, $$, reduced, nairobiNow } from './site.js';
import { cart } from './cart.js';

/* ---------- catalogue for the picker ---------- */
const CATS = [
  ...MENU.map(c => ({ ...c, items: c.id !== 'massage' ? c.items.map(it => ({ ...it, kind: it.kind || c.kind })) :
    // massages come in 60 or 90 minutes — the 90-minute price is in the menu note
    c.items.flatMap(it => { const m = /KSh ([\d,]+) for 90/.exec(it.note || ''); const base = { ...it, kind: 'massage' };
      return m ? [{ ...base, n: it.n, label: `${it.n} · 60 min`, note: '60 minutes' }, { ...base, n: `${it.n} · 90 min`, p: +m[1].replace(/,/g, ''), note: '90 minutes' }] : [{ ...base, note: '' }]; }) })),
  { id: 'offers', label: 'Offers', sub: 'Undated specials. The team will confirm they still apply.', kind: 'wax', items: OFFERS.map(o => ({ n: `${o.tag}: ${o.title}`, p: o.price, note: o.when, kind: 'wax' })) },
];
const allowed = (kind, branch) => branch !== 'stanbank' || kind === 'wax' || kind === 'face';
const itemId = (c, it) => `${c.id}:${it.n}`;

/* ---------- state (kept for this tab only) ---------- */
const S = Object.assign({ step: 0, branch: null, date: null, time: null, walkin: false, name: '', first: '', therapist: '', notes: '', cat: 'sugar' },
  (() => { try { return JSON.parse(sessionStorage.getItem('yola-book')) || {}; } catch { return {}; } })());
const save = () => { try { sessionStorage.setItem('yola-book', JSON.stringify(S)); } catch {} };
const items = () => cart.all();

/* ---------- 3D monogram on the ticket (optional nicety; page works without it) ---------- */
let mono = null;
if (!reduced) import('./monogram.js').then(({ mountMonogram }) => { mono = mountMonogram($('#tkMono'), { dust: true, scale: .9 }); }).catch(() => $('#tkMono').remove());
else $('#tkMono').remove();
const flick = () => mono && mono.spin();

/* ---------- step 1: studio ---------- */
$$('input[name=branch]').forEach(r => {
  r.checked = r.value === S.branch;
  r.addEventListener('change', () => {
    S.branch = r.value; save();
    // Stanbank can't do massage/scrubs/lashes, so drop those if they were picked
    if (S.branch === 'stanbank') cart.set(items().filter(x => allowed(x.kind, 'stanbank')));
    renderSvcs(); update(); flick();
    setTimeout(() => go(1), 450); // a beat to see the tick land, then glide on
  });
});

/* ---------- step 2: treatments ---------- */
function renderCats() {
  const sel = items();
  $('#cats').innerHTML = CATS.map(c => { const n = sel.filter(x => x.id.startsWith(c.id + ':')).length;
    return `<button type="button" class="chip" role="tab" aria-selected="${c.id === S.cat}" data-c="${c.id}">${c.label}${n ? `<span class="ct">${n}</span>` : ''}</button>`; }).join('');
}
function renderSvcs() {
  renderCats();
  const c = CATS.find(x => x.id === S.cat) || CATS[0], sel = items();
  $('#catSub').textContent = c.sub + (c.unconfirmed ? ' · Prices confirmed when you book.' : '');
  const blocked = c.items.every(it => !allowed(it.kind, S.branch));
  $('#svcs').innerHTML = (blocked ? `<p class="svc-note">${c.label} is only offered at Queensway House. <button type="button" class="link-arrow" id="toQ">Switch to Queensway →</button></p>` : '') +
    c.items.map((it, i) => { const id = itemId(c, it), ok = allowed(it.kind, S.branch), on = sel.some(x => x.id === id);
      return `<label class="svc${ok ? '' : ' off'}" style="animation-delay:${i * .025}s"><input type="checkbox" value="${id}" ${on ? 'checked' : ''} ${ok ? '' : 'disabled'} data-n="${it.label || it.n}" data-p="${it.p || ''}" data-kind="${it.kind}" data-cat="${c.label}">
        <span class="tick" aria-hidden="true"></span><span class="sn">${it.label || it.n}</span>${it.note ? `<small>${it.note}</small>` : ''}
        ${it.p ? `<span class="sp">${kes(it.p)}</span>` : '<span class="sp ask">Price on WhatsApp</span>'}</label>`; }).join('');
  $('#toQ')?.addEventListener('click', () => { $('input[value=queensway]').click(); });
}
$('#cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; S.cat = b.dataset.c; save(); renderSvcs(); });
$('#svcs').addEventListener('change', e => {
  const i = e.target; if (!i.matches('input[type=checkbox]')) return;
  const c = i.dataset;
  const cur = items().filter(x => x.id !== i.value);
  if (i.checked) cur.push({ id: i.value, n: c.n, p: +c.p || null, cat: c.cat, kind: c.kind });
  cart.set(cur); renderCats(); flick();
});

/* ---------- step 3: day & time (all in Nairobi time) ---------- */
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hoursFor = d => d.getDay() === 0 ? BIZ.hours.sunday : BIZ.hours.weekday;
const fmtT = m => { const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}:${String(mm).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`; };
const now = nairobiNow(), nowMin = now.getHours() * 60 + now.getMinutes();
const days = [];
for (let i = 0; days.length < 14; i++) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
  if (i === 0 && nowMin > hoursFor(d)[1] - 60) continue; // too late to book today
  days.push(d);
}
if (!S.date || !days.some(d => iso(d) === S.date)) { S.date = null; S.time = null; }
$('#dates').innerHTML = days.map((d, i) => `<button type="button" class="date" role="radio" aria-checked="${iso(d) === S.date}" data-d="${iso(d)}">
  <small>${i === 0 && iso(d) === iso(now) ? 'Today' : (iso(d) === iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)) ? 'Tmrw' : DAY[d.getDay()])}</small><b>${d.getDate()}</b><em>${MON[d.getMonth()]}</em></button>`).join('');
function renderTimes() {
  const d = days.find(x => iso(x) === S.date);
  $('#times').classList.toggle('dim', S.walkin);
  if (!d) { $('#times').innerHTML = '<p class="note">Pick a day to see times.</p>'; return; }
  const [o, c] = hoursFor(d), today = iso(d) === iso(now), hh = d.getDay() >= 1 && d.getDay() <= 3;
  const slots = []; for (let m = o; m <= c - 30; m += 30) slots.push(m);
  const groups = [['Morning', slots.filter(m => m < 12 * 60)], ['Afternoon', slots.filter(m => m >= 12 * 60 && m < 16 * 60)], ['Evening', slots.filter(m => m >= 16 * 60)]];
  $('#times').innerHTML = groups.filter(g => g[1].length).map(([g, ms]) => `<div class="tgroup"><h4>${g}</h4><div>${ms.map(m => {
    const past = today && m < nowMin + 30, t = fmtT(m);
    return `<button type="button" class="slot" role="radio" aria-checked="${S.time === t}" data-t="${t}" ${past ? 'disabled' : ''}>${t}${hh && m < 11 * 60 ? '<span class="hh" title="Happy hour offer runs Mon–Wed, 8–11am">HH</span>' : ''}</button>`; }).join('')}</div></div>`).join('');
}
$('#dates').addEventListener('click', e => { const b = e.target.closest('.date'); if (!b) return; S.date = b.dataset.d; S.time = null; save();
  $$('.date').forEach(x => x.setAttribute('aria-checked', x === b)); renderTimes(); update(); flick(); });
$('#times').addEventListener('click', e => { const b = e.target.closest('.slot'); if (!b || b.disabled) return; S.time = b.dataset.t; save();
  $$('.slot').forEach(x => x.setAttribute('aria-checked', x === b)); update(); flick(); });
$('#walkin').checked = S.walkin;
$('#walkin').addEventListener('change', e => { S.walkin = e.target.checked; if (S.walkin) S.time = null; save(); renderTimes(); update(); });

/* ---------- step 4: you ---------- */
$('#name').value = S.name; $('#therapist').value = S.therapist; $('#notes').value = S.notes;
$$('input[name=first]').forEach(r => { r.checked = r.value === S.first; r.addEventListener('change', () => { S.first = r.value; save(); update(); }); });
['name', 'therapist', 'notes'].forEach(k => $('#' + k).addEventListener('input', e => { S[k] = e.target.value.trim(); save(); update(); if (k === 'name') e.target.closest('.fld').classList.remove('bad'); }));

/* ---------- the message ---------- */
function whenText() {
  const d = days.find(x => iso(x) === S.date); if (!d) return '';
  const day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return S.walkin ? `${day} (I'll walk in)` : S.time ? `${day}, ${S.time}` : day;
}
function message() {
  const its = items(), b = BIZ.branches[S.branch], total = its.reduce((s, x) => s + (x.p || 0), 0);
  const lines = [`Hi Yola Waxing Studio! 🌸 I'd like to request an appointment.`, '',
    `📍 Studio: ${b ? `${b.name} (${b.key === 'queensway' ? 'Kaunda St' : 'Moi Ave'})` : '—'}`,
    `💆 Treatments:`, ...its.map(x => `   • ${x.n}${/wax/i.test(x.cat) && !/men/i.test(x.cat) ? ` (${x.cat.toLowerCase()})` : x.cat === "Men's waxing" ? " (men's)" : ''} – ${x.p ? kes(x.p) : 'price to confirm'}`),
    `💰 Estimated total: ${kes(total)}${its.some(x => !x.p) ? ' + items to confirm' : ''}`,
    `📅 When: ${whenText()}`,
    `🙋🏾‍♀️ Name: ${S.name}`];
  if (S.first) lines.push(`✨ First visit: ${S.first}`);
  if (S.therapist) lines.push(`💗 Therapist: ${S.therapist} (if available)`);
  if (S.notes) lines.push(`📝 Notes: ${S.notes}`);
  lines.push('', 'Sent from the Yola website booking form.');
  return lines.join('\n');
}

/* ---------- live ticket ---------- */
function setDD(id, html, empty) { const el = $(id); if (el.innerHTML === html) return; el.innerHTML = html; el.classList.toggle('empty', !!empty); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
let shownTotal = 0, tween;
function update() {
  const its = items(), b = BIZ.branches[S.branch], total = its.reduce((s, x) => s + (x.p || 0), 0);
  setDD('#tBranch', b ? `${b.name}<br><span class="note">${b.tag}</span>` : 'Choose a studio', !b);
  setDD('#tSvcs', its.length ? `<ul>${its.map(x => `<li><span>${x.n}</span><span>${x.p ? kes(x.p) : 'ask'}</span></li>`).join('')}</ul>` : 'Nothing yet', !its.length);
  setDD('#tWhen', whenText() || 'Pick a day &amp; time', !S.date);
  setDD('#tName', S.name || '—', !S.name);
  $('#tAsk').hidden = !its.some(x => !x.p);
  // count the total up/down rather than snapping
  cancelAnimationFrame(tween); const from = shownTotal, t0 = performance.now();
  (function step(t) { const k = Math.min(1, (t - t0) / 500), v = Math.round(from + (total - from) * (1 - Math.pow(1 - k, 3))); $('#tTotal').textContent = kes(v); $('#mTotal').textContent = kes(v); shownTotal = v; if (k < 1) tween = requestAnimationFrame(step); })(t0);
  $('#mCount').textContent = `${its.length} treatment${its.length === 1 ? '' : 's'}`;
  if (S.step === 4) { $('#preview').textContent = message(); $('#send').href = waLink(message()); }
  hint();
}
cart.on(() => { if (window.__booted) { renderCats(); update(); } });

/* ---------- step navigation ---------- */
const steps = $$('.step'), lis = $$('#stepper li');
const valid = s => [() => !!S.branch, () => items().length > 0, () => !!S.date && (S.walkin || !!S.time), () => S.name.length > 0, () => true][s]();
const HINTS = ['Choose a studio to continue.', 'Pick at least one treatment.', 'Pick a day, then a time or “walk in”.', 'Add your name.', ''];
function hint() { $('#hint').textContent = valid(S.step) ? '' : HINTS[S.step]; $('#next').classList.toggle('wait', !valid(S.step)); }
function go(n, push = true) {
  if (n > S.step) for (let s = S.step; s < n; s++) if (!valid(s)) { n = s; break; }
  const back = n < S.step; S.step = n; save();
  steps.forEach((el, i) => { el.classList.toggle('on', i === n); el.classList.toggle('back', back); });
  lis.forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('ok', i < n); });
  $('#fill').style.width = `calc((100% - 36px) * ${n / 4})`;
  $('#back').classList.toggle('show', n > 0);
  $('.bk-nav').classList.toggle('last', n === 4);
  if (n === 1) renderSvcs(); if (n === 2) renderTimes();
  update();
  if (push) { const top = $('.bk').getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' }); }
  const first = steps[n].querySelector('input:not([disabled]), button'); if (push && first && matchMedia('(hover: hover)').matches) first.focus({ preventScroll: true });
}
$('#next').addEventListener('click', () => {
  if (!valid(S.step)) { if (S.step === 3) { $('#name').closest('.fld').classList.add('bad'); $('#name').focus(); } hint(); return; }
  go(S.step + 1); flick();
});
$('#back').addEventListener('click', () => go(S.step - 1));
lis.forEach((li, i) => $('button', li).addEventListener('click', () => go(i)));

/* ---------- send → WhatsApp + petal burst ---------- */
$('#send').addEventListener('click', () => {
  const href = waLink(message()); $('#send').href = href; $('#resend').href = href;
  setTimeout(() => { $('#bk').hidden = true; $('#stepper').hidden = true; $('#done').hidden = false; }, 150);
  petals(); flick(); flick();
});
$('#edit').addEventListener('click', () => { $('#bk').hidden = false; $('#stepper').hidden = false; $('#done').hidden = true; go(3); });

function petals() {
  if (reduced) return;
  const cv = $('#petals'), cx = cv.getContext('2d'), dp = Math.min(devicePixelRatio, 2);
  cv.width = innerWidth * dp; cv.height = innerHeight * dp;
  const cols = ['#D9A596', '#F0CFC4', '#B4786C', '#D8B36E', '#F2D69A', '#845448'];
  const P = [...Array(innerWidth < 700 ? 70 : 140)].map(() => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .55, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 6, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, s: 5 + Math.random() * 9, c: cols[Math.random() * cols.length | 0], f: Math.random() * 6.28 }));
  const t0 = performance.now();
  (function frame(t) {
    const k = (t - t0) / 1000; cx.setTransform(dp, 0, 0, dp, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach(p => { p.vy += .42; p.vx *= .985; p.vy *= .985; p.x += p.vx + Math.sin(k * 3 + p.f) * .8; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, Math.abs(Math.sin(k * 4 + p.f)) * .7 + .3);
      cx.globalAlpha = Math.max(0, 1 - k / 2.8); cx.fillStyle = p.c; cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .55, 0, 0, 6.28); cx.fill(); cx.restore(); });
    if (k < 2.8) requestAnimationFrame(frame); else cx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ---------- mobile summary sheet ---------- */
const tw = $('.ticket-wrap');
$('#mbar').addEventListener('click', () => tw.classList.toggle('open'));
tw.addEventListener('click', e => { if (e.target === tw) tw.classList.remove('open'); });
addEventListener('keydown', e => { if (e.key === 'Escape') tw.classList.remove('open'); });

/* ---------- boot ---------- */
if (!CATS.some(c => c.id === S.cat)) S.cat = 'sugar';
// arriving from the price list with picks already in the tray? open on their category
const firstPick = items()[0]; if (firstPick && S.step === 0 && !S.branch) S.cat = firstPick.id.split(':')[0];
renderTimes(); window.__booted = true;
// re-check a restored session from the start, so we never reopen on a step whose earlier steps aren't filled in
const target = S.step; S.step = 0; go(target, false);
