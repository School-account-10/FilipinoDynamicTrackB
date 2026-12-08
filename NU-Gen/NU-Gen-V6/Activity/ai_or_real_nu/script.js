'use strict';
/* Each round uses images/<key>_ai.jpg and images/<key>_real.jpg.
   To add a round, drop in a pair of images and add one entry here. */
const ROUNDS = [
  {key:'bedroom', topic:'Interiors', alt:'a bedroom', tip:'Check fabrics, picture frames, lamps and the rug pattern. Staged, symmetrical rooms with no clutter are common in AI images, while real rooms usually show signs of daily use.'},
  {key:'bike',    topic:'Outdoors',  alt:'a bicycle outdoors', tip:'Look at the frame, spokes and any reflections. AI often struggles with thin parts that connect and with reflections that match the real scene.'},
  {key:'burger',  topic:'Food',      alt:'a burger', tip:'Look at texture and balance. AI food is often glossy and flawlessly arranged, while real food photos show uneven edges and small imperfections.'},
  {key:'car',     topic:'Vehicles',  alt:'a car on a road', tip:'Check badges, wheels, reflections and road markings. Logos and rims are easy for AI to get subtly wrong.'},
  {key:'cat',     topic:'Animals',   alt:'a cat', tip:'Zoom in on paws, whiskers and any small objects nearby. Paws, hands and repeated items such as keys often reveal AI mistakes.'},
  {key:'dog',     topic:'Animals',   alt:'a dog', tip:'Look at straps, tags and the background. Small objects and people behind the subject tend to blur or melt together in AI images.'},
  {key:'guitar',  topic:'Music',     alt:'a guitar', tip:'Count the strings and tuning pegs and check hand placement. Instruments have many small repeated parts that AI often draws with the wrong count or shape.'},
  {key:'house',   topic:'Buildings', alt:'a house', tip:'Check windows, railings and rooflines for details that do not line up. Real buildings follow a consistent structure, and AI skies are often unusually dramatic.'},
  {key:'mountain',topic:'Nature',    alt:'a mountain landscape', tip:'Look at how snow, rock and paths meet. AI landscapes are often idealised, with a perfect composition and a road that leads neatly to the peak.'},
  {key:'street',  topic:'Cities',    alt:'a busy street', tip:'Zoom into the crowd and any signs. Faces, hands and text in busy scenes often blur, repeat or warp in AI images.'}
];

const $ = id => document.getElementById(id);
const screens = ['intro', 'game', 'results'].map($);
const cards = {a: document.querySelector('[data-side="a"]'), b: document.querySelector('[data-side="b"]')};
let order = [], i = 0, score = 0, right = 0, answered = false, aiSide = 'a';

const show = el => { screens.forEach(s => s.hidden = s !== el); window.scrollTo(0, 0); };
const shuffle = a => { for (let n = a.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [a[n], a[m]] = [a[m], a[n]]; } return a; };

function start() {
  order = shuffle(ROUNDS.slice()); i = 0; score = 0; right = 0;
  $('score').textContent = 0;
  show($('game')); render();
}

function render() {
  const q = order[i];
  answered = false;
  aiSide = Math.random() < 0.5 ? 'a' : 'b';
  $('num').textContent = `Round ${i + 1} of ${order.length}`;
  $('fill').style.width = `${(i + 1) / order.length * 100}%`;
  $('topic').textContent = q.topic;
  for (const s of ['a', 'b']) {
    const c = cards[s], img = c.querySelector('img'), pick = c.querySelector('.pick');
    img.src = `images/${q.key}_${s === aiSide ? 'ai' : 'real'}.jpg`;
    img.alt = `Image ${s.toUpperCase()}: ${q.alt}`;
    c.className = 'card';
    c.querySelector('.tag').hidden = true;
    pick.disabled = false; pick.textContent = 'This is AI';
  }
  $('fb').hidden = true; $('hint').hidden = false;
  $('next').textContent = i === order.length - 1 ? 'See results' : 'Next round';
}

function choose(side) {
  if (answered) return;
  answered = true;
  const ok = side === aiSide;
  if (ok) { score += 10; right++; }
  for (const s of ['a', 'b']) {
    const c = cards[s], isAI = s === aiSide, tag = c.querySelector('.tag');
    c.querySelector('.pick').disabled = true;
    c.classList.toggle('is-ai', isAI);
    tag.hidden = false; tag.className = 'tag ' + (isAI ? 'ai' : 'real');
    tag.textContent = isAI ? 'AI-generated' : 'Real photo';
  }
  cards[side].classList.add('chosen', ok ? 'right' : 'wrong');
  cards[side].querySelector('.pick').textContent = 'Your pick';
  $('score').textContent = score;
  $('fb').className = 'fb' + (ok ? '' : ' no');
  $('fb-title').textContent = `${ok ? 'Correct.' : 'Not quite.'} Image ${aiSide.toUpperCase()} is the AI-generated one.`;
  $('fb-tip').textContent = order[i].tip;
  $('fb').hidden = false; $('hint').hidden = true;
  $('next').focus();
}

function next() {
  if (++i < order.length) return render();
  $('final').textContent = score;
  $('res-count').textContent = `You spotted ${right} of ${order.length} AI images.`;
  $('res-head').textContent = score >= 80 ? 'Excellent eye for detail' : score >= 50 ? 'Good spotting' : 'AI images are tricky';
  show($('results'));
}

$('start').onclick = $('again').onclick = start;
$('next').onclick = next;
for (const s of ['a', 'b']) {
  const c = cards[s];
  c.querySelector('.pick').onclick = () => choose(s);
  c.querySelector('.shot').onclick = () => {
    const img = c.querySelector('img');
    openViewer(img.src, img.alt);
  };
}

/* ---------- image viewer: full image, zoom and pan ---------- */
const dlg = $('viewer'), stage = $('stage'), vimg = $('v-img'), pct = $('v-pct');
let nw = 0, nh = 0, fit = 1, k = 1, x = 0, y = 0;
const ptrs = new Map();

function openViewer(src, title) {
  $('v-title').textContent = title;
  if (!dlg.open) dlg.showModal();
  vimg.removeAttribute('src');
  vimg.src = src;
}
function init() {
  nw = vimg.naturalWidth; nh = vimg.naturalHeight;
  const r = stage.getBoundingClientRect();
  if (!nw || !r.width) return;
  fit = Math.min(r.width / nw, r.height / nh);
  k = fit; apply();
}
function apply() {
  const r = stage.getBoundingClientRect(), w = nw * k, h = nh * k;
  x = w <= r.width ? (r.width - w) / 2 : Math.min(0, Math.max(r.width - w, x));
  y = h <= r.height ? (r.height - h) / 2 : Math.min(0, Math.max(r.height - h, y));
  vimg.style.transform = `translate(${x}px,${y}px) scale(${k})`;
  pct.textContent = Math.round(k / fit * 100) + '%';
}
function zoomTo(nk, cx, cy) {
  nk = Math.min(Math.max(nk, fit), Math.max(fit * 8, 3));
  x = cx - (cx - x) * nk / k; y = cy - (cy - y) * nk / k; k = nk; apply();
}
const mid = () => { const r = stage.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
const rel = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

vimg.onload = init;
window.addEventListener('resize', () => { if (dlg.open) init(); });
$('v-close').onclick = () => dlg.close();
dlg.querySelectorAll('[data-z]').forEach(b => b.onclick = () => {
  const z = b.dataset.z;
  if (z === 'fit') return zoomTo(fit, ...mid());
  zoomTo(k * (z === 'in' ? 1.5 : 1 / 1.5), ...mid());
});

stage.addEventListener('wheel', e => { e.preventDefault(); zoomTo(k * Math.exp(-e.deltaY * 0.0015), ...rel(e)); }, {passive: false});
stage.addEventListener('dblclick', e => zoomTo(k > fit * 1.05 ? fit : fit * 3, ...rel(e)));
stage.addEventListener('pointerdown', e => {
  stage.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  stage.classList.add('drag');
});
stage.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  if (ptrs.size === 2) {
    const o = [...ptrs].find(([id]) => id !== e.pointerId)[1];
    const d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
    const r = stage.getBoundingClientRect();
    if (d0) zoomTo(k * d1 / d0, (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top);
  } else {
    x += e.clientX - p[0]; y += e.clientY - p[1]; apply();
  }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
});
const lift = e => { ptrs.delete(e.pointerId); if (!ptrs.size) stage.classList.remove('drag'); };
stage.addEventListener('pointerup', lift);
stage.addEventListener('pointercancel', lift);

dlg.addEventListener('keydown', e => {
  const step = 60, c = mid();
  if (e.key === '+' || e.key === '=') zoomTo(k * 1.25, ...c);
  else if (e.key === '-') zoomTo(k / 1.25, ...c);
  else if (e.key === '0') zoomTo(fit, ...c);
  else if (e.key.startsWith('Arrow') && e.target === stage) {
    e.preventDefault();
    if (e.key === 'ArrowLeft') x += step; else if (e.key === 'ArrowRight') x -= step;
    else if (e.key === 'ArrowUp') y += step; else y -= step;
    apply();
  }
});
