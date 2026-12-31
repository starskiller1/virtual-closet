'use strict';
// ---------- Datos fijos ----------
// [categoría, singular, género+número, formalidad inicial, usos iniciales]
const CATS = [
  ['Camisas', 'Camisa', 'fs', 3, ['Trabajo', 'Cita']], ['Camisetas', 'Camiseta', 'fs', 2, ['Casual']], ['Pantalones', 'Pantalón', 'ms', 3, ['Trabajo', 'Cita']],
  ['Mezclilla', 'Mezclilla', 'fs', 2, ['Trabajo', 'Casual']], ['Zapatos', 'Zapatos', 'mp', 3, ['Trabajo', 'Cita']], ['Botas', 'Botas', 'fp', 3, ['Trabajo', 'Casual']],
  ['Tenis', 'Tenis', 'mp', 2, ['Casual']], ['Abrigos', 'Abrigo', 'ms', 3, ['Trabajo', 'Casual']], ['Cinturones', 'Cinturón', 'ms', 3, ['Trabajo']], ['Calcetines', 'Calcetines', 'mp', 3, ['Trabajo']],
  ['Relojes', 'Reloj', 'ms', 3, ['Trabajo', 'Cita']], ['Lentes', 'Lentes', 'mp', 2, ['Casual']], ['Gorras', 'Gorra', 'fs', 1, ['Casual']], ['Perfumes', 'Perfume', 'ms', 3, ['Trabajo', 'Cita']]];
const COLORS = [['Blanco', '#f4f4f1'], ['Gris', '#8a8d92'], ['Negro', '#1c1c1f'], ['Azul marino', '#232d4b'], ['Azul', '#2f5fae'], ['Celeste', '#a3c0e0'], ['Mezclilla', '#48617f'], ['Beige', '#d3bf9d'], ['Café', '#6b432b'],
  ['Verde', '#3b7a4b'], ['Verde olivo', '#5d6040'], ['Turquesa', '#3fa9a4'], ['Vino', '#6b2230'], ['Rojo', '#c62f33'], ['Rosa', '#e6a3b1'], ['Morado', '#6d4a92'], ['Naranja', '#dc7a35'], ['Amarillo', '#e8c648'], ['Dorado', '#b8954a'], ['Plateado', '#c3c7cc']];
const FORMAL = ['Deportiva', 'Casual', 'Intermedia', 'Formal', 'De gala'];
const USES = ['Trabajo', 'Reunión', 'Cita', 'Casual', 'Formal', 'Deporte', 'Viaje'];
const PATS = ['Liso', 'Rayas', 'Cuadros', 'Estampado'], SEASON = ['Calor', 'Fresco', 'Todo el año'];
const FAM = ['Cítrico', 'Fresco', 'Amaderado', 'Especiado', 'Dulce', 'Floral'], POWER = ['Suave', 'Media', 'Fuerte'], TIME = ['Día', 'Noche', 'Ambos'];
const ICON = { closet: 'M12 8V6.5A2 2 0 1 1 14 4.6M12 8L3 15.5Q2 18 4.5 18H19.5Q22 18 21 15.5Z', agregar: 'M4 8H8L9.5 5.5H14.5L16 8H20V19H4ZM12 10.5V16M9.2 13.2H14.8', combinar: 'M4 4H11V13H4ZM13.5 4H20V9H13.5ZM13.5 11.5H20V20H13.5ZM4 15.5H11V20H4Z', favoritos: 'M12 20C5 15 3 12 3 8.8A4.6 4.6 0 0 1 12 7A4.6 4.6 0 0 1 21 8.8C21 12 19 15 12 20Z', back: 'M15 5L8 12L15 19', gear: 'M4 7H13M19 7H20M4 17H5M11 17H20M16 4.5A2.5 2.5 0 1 1 16 9.5A2.5 2.5 0 1 1 16 4.5M8 14.5A2.5 2.5 0 1 1 8 19.5A2.5 2.5 0 1 1 8 14.5' };
const SHIRT = '<svg viewBox="0 0 200 200" aria-hidden="true"><path fill="#a9c3e2" d="M72 28L50 38C40 44 34 56 30 76L18 158L38 163L54 98L54 182Q100 188 146 182L146 98L162 163L182 158L170 76C166 56 160 44 150 38L128 28Q100 40 72 28Z"/><path fill="#000" opacity=".12" d="M146 98L146 182Q130 185 116 185Q134 140 132 60ZM54 98L38 163L30 161L50 84Z"/><path fill="#bdd2ec" stroke="#0005" stroke-width="1.6" d="M72 28L80 18Q88 28 100 38L86 54ZM128 28L120 18Q112 28 100 38L114 54Z"/><path fill="none" stroke="#0005" stroke-width="1.6" d="M100 38V185M20 148L40 153M180 148L160 153M114 84H136V106L125 112L114 106Z"/></svg>';

// ---------- Utilidades ----------
const $ = s => document.querySelector(s), view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = (k, fill = 'none') => `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[k]}"/></svg>`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const day = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const ago = s => { if (!s) return 'Aún no'; const n = day(today()) - day(s); return n <= 0 ? 'Hoy' : n === 1 ? 'Ayer' : `Hace ${n} días`; };
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('closet.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('closet.' + k, JSON.stringify(v)); } catch { } } };
const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const ctx2 = c => c.getContext('2d', { willReadFrequently: true });
const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('No se pudo guardar la imagen')), type, q));
const catInfo = n => CATS.find(c => c[0] === n) || [n, n, 'mp', 3, ['Casual']];
const allCats = () => [...CATS.map(c => c[0]), ...ls.get('cats', [])];
const hex = n => (COLORS.find(c => c[0] === n) || [0, '#888'])[1];
const colorWord = (n, g) => {
  const inv = ['Azul marino', 'Mezclilla', 'Beige', 'Verde olivo', 'Turquesa', 'Vino', 'Rosa', 'Naranja'];
  let w = n.toLowerCase(); if (inv.includes(n)) return w;
  if (w.endsWith('o') && g[0] === 'f') w = w.slice(0, -1) + 'a';
  return g[1] === 'p' ? w + (/[aeioué]$/.test(w) ? 's' : 'es') : w;
};
const autoName = d => { const c = catInfo(d.cat); return d.cat === 'Perfumes' ? (d.brand ? 'Perfume ' + d.brand : 'Perfume') : d.cat === 'Mezclilla' && d.color === 'Mezclilla' ? 'Pantalón de mezclilla' : `${c[1]} ${colorWord(d.color, c[2])}`; };
let toastT;
function toast(msg, label, fn) {
  const t = $('#toast'); clearTimeout(toastT); t.innerHTML = `<span>${esc(msg)}</span>`;
  if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { t.hidden = true; fn(); }; t.append(b); }
  t.hidden = false; toastT = setTimeout(() => t.hidden = true, label ? 7000 : 3200);
}
function ask(title, text, yes, danger) {
  return new Promise(ok => {
    const d = $('#dlg'); d.innerHTML = `<h2>${esc(title)}</h2><p class="mute" style="margin-top:8px">${esc(text)}</p><div class="bar"><button class="sec" value="n">Cancelar</button><button class="${danger ? 'sec danger' : 'pri'}" value="y">${esc(yes)}</button></div>`;
    d.querySelectorAll('button').forEach(b => b.onclick = () => d.close(b.value));
    d.returnValue = ''; d.onclose = () => ok(d.returnValue === 'y'); d.showModal();
  });
}

// ---------- Base de datos en el teléfono ----------
let dbp;
const db = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open('mi-closet', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id' });
  r.onsuccess = () => { r.result.onclose = () => dbp = null; ok(r.result); }; r.onerror = () => { dbp = null; no(r.error); };
});
async function tx(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => { const t = d.transaction('items', mode), r = fn(t.objectStore('items')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error || new Error('No se pudo guardar')); });
}
const put = it => tx('readwrite', s => s.put(it)), del = id => tx('readwrite', s => s.delete(id));
let items = [];
const urls = new Map();
const url = (it, k) => { const key = it.id + k, o = urls.get(key); if (o && o.b === it[k]) return o.u; if (o) URL.revokeObjectURL(o.u); const u = URL.createObjectURL(it[k]); urls.set(key, { b: it[k], u }); return u; };
const get = id => items.find(i => i.id === id);
async function save(it) {
  await put(it); const i = items.findIndex(x => x.id === it.id);
  if (i < 0) items.unshift(it); else items[i] = it;
  ls.set('changes', ls.get('changes', 0) + 1);
}
const fail = e => { console.error(e); toast(e && e.name === 'QuotaExceededError' ? 'No hay espacio en el teléfono. Libera un poco e intenta otra vez.' : 'No se pudo guardar. Intenta otra vez.'); };

// ---------- Fotos ----------
const SIZE = 1000;
async function readPhoto(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, SIZE / Math.max(im.naturalWidth, im.naturalHeight)), c = canvas(Math.max(1, Math.round(im.naturalWidth * k)), Math.max(1, Math.round(im.naturalHeight * k)));
    ctx2(c).drawImage(im, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(u); }
}
let wk, wid = 0; const waits = new Map();
function silhouette(px) {
  if (!wk) {
    wk = new Worker('worker.js');
    wk.onmessage = ({ data }) => { const w = waits.get(data.id); waits.delete(data.id); if (w) data.error ? w.no(new Error(data.error)) : w.ok(data.mask); };
    wk.onerror = e => { waits.forEach(w => w.no(new Error(e.message || 'worker'))); waits.clear(); wk = null; };
  }
  return new Promise((ok, no) => { const id = ++wid; waits.set(id, { ok, no }); wk.postMessage({ id, px }); });
}
// Devuelve una capa cuya transparencia indica qué es prenda y qué es fondo.
async function makeMask(src) {
  const { width: w, height: h } = src, a = ctx2(src).getImageData(0, 0, w, h).data, mask = canvas(w, h), mx = ctx2(mask);
  let clear = 0; for (let i = 3; i < a.length; i += 4) if (a[i] < 128) clear++;
  if (clear > a.length / 4 * .05) { mx.drawImage(src, 0, 0); return mask; } // ya venía recortada
  const s = canvas(320), sx = ctx2(s); sx.drawImage(src, 0, 0, 320, 320);
  const m = await silhouette(sx.getImageData(0, 0, 320, 320).data), im = sx.createImageData(320, 320);
  for (let i = 0; i < m.length; i++) im.data[i * 4 + 3] = m[i];
  sx.putImageData(im, 0, 0); mx.imageSmoothingQuality = 'high'; mx.drawImage(s, 0, 0, w, h); return mask;
}
function autoLight(src) {
  const c = canvas(64), x = ctx2(c); x.drawImage(src, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data, l = [];
  for (let i = 0; i < d.length; i += 4) l.push(.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]);
  const p = l.sort((a, b) => a - b)[Math.floor(l.length * .95)];
  return p < 190 ? Math.round(Math.min(30, (210 / Math.max(p, 1) - 1) * 100)) : 0;
}
// Prenda recortada, centrada en un cuadro, con luz y tono aplicados.
function compose(d, size = 900) {
  const { width: w, height: h } = d.src, c = canvas(w, h), x = ctx2(c);
  x.drawImage(d.src, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(d.mask, 0, 0);
  const im = x.getImageData(0, 0, w, h), p = im.data, g = 1 + d.light / 100, r = g * (1 + d.tone / 250), b = g * (1 - d.tone / 250);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let i = 0, n = 0; i < p.length; i += 4, n++) {
    if (p[i + 3] < 24) continue;
    p[i] *= r; p[i + 1] *= g; p[i + 2] *= b;
    const X = n % w, Y = n / w | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
  }
  const o = canvas(size); if (x1 < 0) return { cv: o, empty: true };
  x.globalCompositeOperation = 'source-over'; x.putImageData(im, 0, 0);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = size * .88 / Math.max(bw, bh), ox = o.getContext('2d');
  ox.imageSmoothingQuality = 'high'; ox.drawImage(c, x0, y0, bw, bh, (size - bw * k) / 2, (size - bh * k) / 2, bw * k, bh * k);
  return { cv: o };
}
const lab = (r, g, b) => {
  [r, g, b] = [r, g, b].map(v => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92);
  const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((.4124 * r + .3576 * g + .1805 * b) / .9505), Y = f(.2126 * r + .7152 * g + .0722 * b), Z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
};
const LABS = COLORS.map(([n, h]) => [n, lab(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))]);
function detectColor(cv) {
  const c = canvas(72), x = ctx2(c); x.drawImage(cv, 0, 0, 72, 72); const d = x.getImageData(0, 0, 72, 72).data, n = {}; let t = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 230) continue; const q = lab(d[i], d[i + 1], d[i + 2]); let best, bd = 1e9;
    for (const [k, l] of LABS) { if (k === 'Dorado' || k === 'Plateado') continue; const e = .5 * (q[0] - l[0]) ** 2 + (q[1] - l[1]) ** 2 + (q[2] - l[2]) ** 2; if (e < bd) { bd = e; best = k; } }
    n[best] = (n[best] || 0) + 1; t++;
  }
  const s = Object.entries(n).sort((a, b) => b[1] - a[1]); return { color: s[0]?.[0] || 'Gris', color2: s[1] && s[1][1] > t * .25 ? s[1][0] : '' };
}
async function thumb(cv) {
  const c = canvas(400), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 400, 400);
  x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 4; x.shadowOffsetY = 1; x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, 400, 400); return toBlob(c, 'image/jpeg', .88);
}

// ---------- Agregar / editar ----------
let queue = [], total = 0, draft = null, job = 0;
function applyCat(d, cat) { const c = catInfo(cat); d.cat = cat; if (!d.touched) { d.formal = c[3]; d.uses = [...c[4]]; } if (!d.named) d.name = autoName(d); }
const emptyDraft = () => ({ id: (crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2)).replace(/[^\w-]/g, ''), view: 'Mejorada', light: 0, tone: 0, color: 'Gris', color2: '', pattern: 'Liso', season: 'Todo el año', material: '', brand: '', family: 'Fresco', power: 'Media', time: 'Ambos', name: '' });
function addFiles(files) { files = [...files]; if (!files.length) return; const idle = !queue.length && !draft; total = idle ? files.length : total + files.length; queue.push(...files); if (idle) next(); else render(); go('agregar'); }
async function next() {
  draft = null; const j = ++job;
  while (queue.length) {
    const f = queue.shift(), d = emptyDraft(); d.busy = true; draft = d; render();
    try { d.src = await readPhoto(f); } catch (e) { console.error(e); if (j !== job) return; toast('No pude abrir esa imagen. Prueba con otra foto.'); draft = null; continue; }
    d.light = autoLight(d.src);
    try { d.mask = await makeMask(d.src); d.out = compose(d); if (d.out.empty) throw new Error('vacío'); }
    catch (e) { console.error(e); d.failed = true; d.mask = canvas(d.src.width, d.src.height); d.mask.getContext('2d').fillRect(0, 0, d.src.width, d.src.height); d.out = compose(d); }
    if (j !== job) return;
    Object.assign(d, detectColor(d.out.cv)); applyCat(d, ls.get('lastCat', 'Camisas')); d.busy = false; render(); return;
  }
  total = 0; draft = null; render();
}
async function editItem(id) {
  const it = get(id); if (!it) return; job++;
  try {
    const { img, thumb: t, orig, mask, ...rest } = it, d = { ...emptyDraft(), ...rest, view: 'Mejorada', editing: true, touched: true, named: true };
    d.src = await readPhoto(orig); d.mask = await readPhoto(mask); d.out = compose(d); draft = d; go('agregar'); render();
  } catch (e) { fail(e); }
}
async function saveDraft() {
  const d = draft; if (!d || d.busy || d.saving) return; if (d.out.empty) return toast('Borraste toda la prenda. Recupera una parte.');
  d.saving = true; render();
  try {
    const old = get(d.id), it = { created: Date.now(), state: 'Disponible', fav: false, lastUsed: '', ...old };
    for (const k of ['id', 'name', 'cat', 'color', 'color2', 'formal', 'uses', 'pattern', 'season', 'material', 'brand', 'family', 'power', 'time', 'light', 'tone']) it[k] = d[k];
    it.name = (d.name || '').trim() || autoName(d);
    [it.img, it.thumb, it.orig, it.mask] = await Promise.all([toBlob(d.out.cv, 'image/png'), thumb(d.out.cv), old ? old.orig : toBlob(d.src, 'image/jpeg', .88), toBlob(d.mask, 'image/png')]);
    await save(it); ls.set('lastCat', it.cat); navigator.storage?.persist?.().catch(() => { });
    toast(d.editing ? 'Cambios guardados' : 'Prenda guardada');
    if (d.editing) { draft = null; if (queue.length) next(); go('prenda-' + it.id); } else if (queue.length) next(); else { draft = null; total = 0; go('closet'); }
  } catch (e) { d.saving = false; render(); fail(e); }
}

// ---------- Combinaciones ----------
// En Hermosillo el calor va de abril a octubre; el botón de clima permite cambiarlo.
const comb = { occ: 'Trabajo', lv: 0, clima: [3, 4, 5, 6, 7, 8, 9].includes(new Date().getMonth()) ? 'Calor' : 'Fresco', palette: 'Cualquiera', anchor: '', seen: new Set(), res: null };
let fresh = true;
const looks = () => ls.get('looks', []).filter(x => x && Array.isArray(x.ids));
const lookIds = fit => Combinar.ORDER.map(k => fit[k]?.id).filter(Boolean);
const fitOf = ps => Object.fromEntries(ps.map(i => [Combinar.SLOT[i.cat], i]).filter(x => x[0]));
const pairKey = fit => [fit.top, fit.bottom].filter(Boolean).map(i => i.id).join('|');
const combOpts = () => ({ ...comb, days: s => s ? day(today()) - day(s) : 999, nope: ls.get('nope', []), liked: looks().map(x => pairKey(fitOf(x.ids.map(get).filter(Boolean)))) });
const newLooks = () => { if (comb.anchor && !get(comb.anchor)) comb.anchor = ''; return Combinar.make(items, combOpts()); };
const current = () => comb.res?.looks.find(x => x.lv === comb.lv);
function missText(m) {
  const no = Combinar.OCC[comb.occ].no, n = { top: no.includes('Camisetas') ? 'una camisa' : no.includes('Camisas') ? 'una camiseta' : 'una camisa o camiseta', bottom: no.includes('Mezclilla') ? 'un pantalón' : 'un pantalón o mezclilla', shoes: no.includes('Tenis') ? 'zapatos o botas' : no.includes('Zapatos') ? 'tenis' : 'calzado' }, l = m.map(k => n[k]);
  return `Agrega ${l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0]} para completar la combinación. Si ya lo tienes, revisa que esté disponible y en la categoría correcta.`;
}
function collage(fit, tap) {
  const im = k => { const i = fit[k]; if (!i) return ''; const p = `<img alt="${esc(i.name)}" src="${url(i, tap ? 'img' : 'thumb')}">`; return tap ? `<button class="pc ${k}" data-act="swap" data-v="${k}" aria-label="Cambiar ${esc(i.name)}">${p}</button>` : `<span class="pc ${k}">${p}</span>`; };
  return `<div class="look"><div class="big">${['coat', 'top', 'bottom'].map(im).join('')}</div><div class="small4">${Combinar.ORDER.slice(3).map(im).join('')}</div></div>`;
}
function swap(k) {
  const l = current(), fit = l.fit, opt = Combinar.options(items, k, fit, { ...combOpts(), pal: Combinar.PAL[comb.palette] }), core = ['top', 'bottom', 'shoes'].includes(k), d = $('#dlg');
  d.innerHTML = `<h2>Cambiar ${Combinar.NAMES[k]}</h2>${opt.length > 1 ? `<div class="pick">${opt.map(i => `<button data-id="${esc(i.id)}" aria-pressed="${i === fit[k]}"><img alt="" src="${url(i, 'thumb')}"><span>${esc(i.name)}</span></button>`).join('')}</div>` : '<p class="mute" style="margin-top:8px">Es la única que tienes disponible para esta ocasión.</p>'}<div class="bar">${core ? '' : '<button class="sec" data-id="">Quitar</button>'}<button class="sec" data-x>Cerrar</button></div>`;
  d.onclose = null; d.querySelectorAll('button').forEach(b => b.onclick = () => { d.close(); if ('id' in b.dataset) { fit[k] = get(b.dataset.id) || null; render(); } }); d.showModal();
}
async function wearAll() {
  const [r, id] = route(), ids = r === 'look' ? looks().find(x => x.id === id).ids.filter(get) : lookIds(current().fit), old = ids.map(i => [i, get(i).lastUsed]);
  if (old.every(x => x[1] === today())) return;
  const put = async l => { for (const [i, v] of l) { const c = get(i); if (c) await save({ ...c, lastUsed: v }); } refit(); render(); };
  try { await put(ids.map(i => [i, today()])); toast('Anotada para hoy', 'Deshacer', () => put(old).catch(fail)); } catch (e) { fail(e); }
}
// Después de guardar cambios, la combinación en pantalla apunta a los datos nuevos.
const refit = () => comb.res?.looks.forEach(l => { for (const k in l.fit) l.fit[k] = l.fit[k] && get(l.fit[k].id) || null; });
const up = () => { const e = view.querySelector('.scroll'); if (e) e.scrollTop = 0; };
const reset = o => { Object.assign(comb, o, { res: null }); up(); render(); };

// ---------- Pantallas ----------
let filter = { cat: 'Todo', q: '', color: '', state: '' }, more = false, showOrig = false, brush = null;
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
const chip = (label, act, on, x = '') => `<button class="chip${x ? ' sw' : ''}" data-act="${act}" data-v="${esc(label)}" aria-pressed="${!!on}">${x}${esc(label)}</button>`;
const swatch = (n, act, on) => chip(n, act, on, `<i style="background:${hex(n)}"></i>`);
const chips = (l, act, on) => l.map(n => chip(n, act, Array.isArray(on) ? on.includes(n) : on === n)).join('');
const field = (label, html) => `<div class="f" role="group" aria-label="${esc(label)}"><span>${esc(label)}</span>${html}</div>`;
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const tile = i => `<a class="tile${i.state === 'En lavado' ? ' wash' : ''}" href="#prenda-${esc(i.id)}"><img loading="lazy" decoding="async" alt="" src="${url(i, 'thumb')}"><b>${esc(i.name)}</b><span>${esc(i.state === 'En lavado' ? 'En lavado' : i.uses.join(', ') || i.cat)}</span></a>`;
const V = {
  closet() {
    const need = items.length >= 5 && ls.get('changes', 0) >= 5;
    if (!items.length) return `<header><h1>Mi clóset</h1><a class="round" href="#ajustes" aria-label="Ajustes">${svg('gear')}</a></header><div class="empty">${SHIRT}<h2>Agrega tu primera prenda</h2><p class="mute">Toma la foto y la app quita el fondo. Empieza con las 20 prendas que más usas.</p><a class="pri" href="#agregar">Agregar prenda</a><button class="sec" data-act="import">Recuperar un respaldo</button></div>`;
    const cats = ['Todo', ...allCats().filter(c => items.some(i => i.cat === c))], cols = COLORS.map(c => c[0]).filter(c => items.some(i => i.color === c));
    return `<header><h1>Mi clóset</h1><a class="round" href="#ajustes" aria-label="Ajustes">${svg('gear')}</a></header>
<div style="flex:none;display:flex;gap:8px;padding:0 16px 8px"><input id="q" type="search" placeholder="Buscar" aria-label="Buscar prendas" value="${esc(filter.q)}" autocomplete="off"><button class="chip" data-act="more" aria-expanded="${more}" aria-pressed="${more || !!(filter.color || filter.state)}">Filtros</button></div>
<div class="row" id="cats">${chips(cats, 'cat', filter.cat)}</div>
${more ? `<div class="row">${chips(['Disponible', 'En lavado'], 'fstate', filter.state)}</div><div class="row">${cols.map(c => swatch(c, 'fcolor', filter.color === c)).join('')}</div>` : ''}
<div class="scroll stack">${need ? '<div class="note go"><span>Tienes cambios sin respaldar.</span><button class="chip" data-act="export" style="background:#3a3d46">Respaldar</button></div>' : ''}<div id="list"></div></div>`;
  },
  favoritos() {
    const f = items.filter(i => i.fav), k = looks().map(x => [x, x.ids.map(get).filter(Boolean)]).filter(x => x[1].length);
    if (!f.length && !k.length) return `<header><h1>Favoritos</h1></header><div class="empty"><h2>Aún no tienes favoritos</h2><p class="mute">Guarda una combinación, o abre una prenda y toca el corazón.</p><a class="pri" href="#combinar">Ver combinaciones</a></div>`;
    return `<header><h1>Favoritos</h1></header><div class="scroll stack">${k.length ? `<h2>Combinaciones</h2><div class="grid">${k.map(([x, ps]) => `<a class="tile" href="#look-${esc(x.id)}">${collage(fitOf(ps))}<b>${esc(x.occ)}</b><span>${esc(ps.slice(0, 2).map(i => i.name).join(', '))}</span></a>`).join('')}</div>` : ''}${f.length ? `<h2>Prendas</h2><div class="grid">${f.map(tile).join('')}</div>` : ''}</div>`;
  },
  combinar() {
    if (fresh) comb.res = null; const c = comb, r = c.res ||= newLooks(), l = r.looks.find(x => x.lv === c.lv) || r.looks[0], anc = get(c.anchor);
    const head = `<header><h1>¿A dónde vas?</h1><button class="chip" data-act="clima" aria-label="Clima: ${c.clima}. Tocar para cambiar">${c.clima === 'Calor' ? 'Hace calor' : 'Está fresco'}</button></header><div class="row" data-keep="occ">${chips(Object.keys(Combinar.OCC), 'occ', c.occ)}</div>`;
    if (!l) return head + `<div class="empty"><h2>Falta ropa para ${esc(c.occ.toLowerCase())}</h2><p class="mute">${esc(missText(['top', 'bottom', 'shoes']))}</p><a class="pri" href="#agregar">Agregar prenda</a></div>`;
    c.lv = l.lv; const ids = lookIds(l.fit), saved = looks().some(x => x.key === ids.join('|')), worn = ids.length && ids.every(i => get(i).lastUsed === today());
    return head + `<div class="scroll stack" style="gap:12px">${anc ? `<div class="note go"><span>Con: <b>${esc(anc.name)}</b></span><button class="chip" data-act="unanchor" style="background:#3a3d46">Quitar</button></div>` : ''}
${collage(l.fit, true)}
<div class="levels">${Combinar.LEVELS.map((n, i) => `<button data-act="level" data-v="${i}" aria-pressed="${i === l.lv}" ${r.looks.some(x => x.lv === i) ? '' : 'disabled'}>${n}</button>`).join('')}</div>
<p>${esc(Combinar.why(l.fit, c)) || 'Esta es la mejor opción con lo que tienes disponible.'}</p>
${r.missing.length ? `<div class="note">${esc(missText(r.missing))}</div>` : r.looks.length < 3 ? '<p class="mute small">Con más ropa disponible podré darte tres opciones.</p>' : ''}
<div style="display:flex;gap:10px"><button class="sec" data-act="other">Otra idea</button><button class="sec" data-act="nope">No me gusta</button></div>
${field('Paleta', `<div class="wrap">${chips(Object.keys(Combinar.PAL), 'pal', c.palette)}</div>`)}<p class="mute small">Toca una prenda para cambiarla.</p></div>
<div class="bar"><button class="sec" data-act="keep" aria-pressed="${saved}">${saved ? 'Guardada' : 'Guardar'}</button><button class="pri" data-act="wearall">${worn ? 'Anotada para hoy' : 'Usar hoy'}</button></div>`;
  },
  look(id) {
    const k = looks().find(x => x.id === id), ps = k ? k.ids.map(get).filter(Boolean) : [];
    if (!ps.length) return `<header><h1>No encontré esa combinación</h1></header><div class="empty"><a class="pri" href="#favoritos">Ir a favoritos</a></div>`;
    const wash = ps.filter(i => i.state === 'En lavado'), worn = ps.every(i => i.lastUsed === today());
    return `<header><a class="round" href="#favoritos" aria-label="Volver a favoritos">${svg('back')}</a><h1 style="flex:1">${esc(k.occ)}</h1></header><div class="scroll stack">${collage(fitOf(ps))}${wash.length ? `<div class="note">En lavado: ${esc(wash.map(i => i.name).join(', '))}.</div>` : ''}${ps.length < k.ids.length ? '<div class="note">Borraste una prenda de esta combinación.</div>' : ''}<div>${ps.map(i => `<a class="line" style="color:inherit;text-decoration:none" href="#prenda-${esc(i.id)}"><span class="mute">${esc(i.cat)}</span><b>${esc(i.name)}</b></a>`).join('')}</div><button class="sec danger" data-act="unkeep">Quitar de favoritos</button></div><div class="bar"><button class="pri" data-act="wearall">${worn ? 'Anotada para hoy' : 'Usar hoy'}</button></div>`;
  },
  agregar() {
    const d = draft;
    if (!d) return `<header><h1>Agregar prenda</h1></header><div class="scroll stack"><button class="pri" data-act="cam">${svg('agregar')} Tomar foto</button><button class="sec" data-act="gal">Elegir de la galería</button><div class="note stack" style="gap:10px"><h2>Para una buena foto</h2><ol><li>Extiende la prenda completa en la cama o el piso.</li><li>Ropa clara sobre algo oscuro, y ropa oscura sobre algo claro.</li><li>Usa luz de día, sin flash.</li><li>Toma la foto desde arriba, con la prenda entera a la vista.</li></ol></div><p class="mute small">Puedes elegir varias fotos a la vez. Todo se procesa en tu teléfono: ninguna foto sale de él.</p></div>`;
    if (d.busy) return `<header><h1>Preparando la foto</h1></header><div class="scroll"><div class="photo"><div class="busy" role="status"><div class="spin"></div>Quitando el fondo…<span style="font-weight:400">La primera vez tarda un poco más.</span></div></div></div>`;
    const pf = d.cat === 'Perfumes', left = total - queue.length;
    return `<header><h1>${d.editing ? 'Editar prenda' : '¿Está bien así?'}</h1>${!d.editing && total > 1 ? `<span class="mute">${left} de ${total}</span>` : ''}</header>
<div class="scroll stack">${d.failed ? '<div class="note">No pude separar el fondo. Usa «Corregir recorte» o repite la foto con un fondo que contraste.</div>' : ''}
<div class="photo" id="photo"><div class="seg">${chips(['Original', 'Mejorada'], 'dview', d.view)}</div></div>
<button class="sec" data-act="fix">Corregir recorte</button>
<div class="f"><span>Categoría</span><div class="row bleed" style="padding-bottom:0" data-keep="dcat">${chips(allCats(), 'dcat', d.cat)}${chip('+ Otra', 'newcat')}</div></div>
<div class="f"><span>Color</span><div class="row bleed" style="padding-bottom:0" data-keep="dcolor">${COLORS.map(c => swatch(c[0], 'dcolor', d.color === c[0])).join('')}</div></div>
${pf ? field('Aroma', `<div class="wrap">${chips(FAM, 'dfamily', d.family)}</div>`) + field('Intensidad', `<div class="wrap">${chips(POWER, 'dpower', d.power)}</div>`) + field('Momento', `<div class="wrap">${chips(TIME, 'dtime', d.time)}</div>`)
        : `<div class="line"><span class="mute">Formalidad</span><span class="step"><button class="round" data-act="less" aria-label="Menos formal">−</button><b>${FORMAL[d.formal - 1]}</b><button class="round" data-act="plus" aria-label="Más formal">+</button></span></div>`}
${field('¿Para qué la usas?', `<div class="wrap">${chips(USES, 'duse', d.uses)}</div>`)}
<details ${d.open ? 'open' : ''} id="det"><summary>Más datos (opcional)</summary><div class="stack">
<div class="f"><label for="n">Nombre</label><input id="n" type="text" data-k="name" value="${esc(d.name)}"></div>
<div class="f"><label for="br">Marca</label><input id="br" type="text" data-k="brand" value="${esc(d.brand)}"></div>
${pf ? '' : `<div class="f"><label for="ma">Material</label><input id="ma" type="text" data-k="material" placeholder="Algodón, lino, piel" value="${esc(d.material)}"></div>
<div class="f"><span>Segundo color</span><div class="row bleed" style="padding-bottom:0" data-keep="dcolor2">${chip('Ninguno', 'dcolor2', !d.color2)}${COLORS.map(c => swatch(c[0], 'dcolor2', d.color2 === c[0])).join('')}</div></div>${field('Estampado', `<div class="wrap">${chips(PATS, 'dpattern', d.pattern)}</div>`)}`}
${field('Temporada', `<div class="wrap">${chips(SEASON, 'dseason', d.season)}</div>`)}
<div class="f"><label for="li">Luz de la foto</label><input id="li" type="range" min="-30" max="50" data-k="light" value="${d.light}"></div>
<div class="f"><label for="to">Tono: frío a cálido</label><input id="to" type="range" min="-50" max="50" data-k="tone" value="${d.tone}"></div></div></details></div>
<div class="bar"><button class="sec" data-act="${d.editing ? 'cancel' : 'skip'}">${d.editing ? 'Cancelar' : 'Descartar'}</button><button class="pri" data-act="save" ${d.saving ? 'disabled' : ''}>${d.saving ? 'Guardando…' : 'Guardar'}</button></div>`;
  },
  prenda(id) {
    const i = get(id); if (!i) return `<header><h1>No encontré esa prenda</h1></header><div class="empty"><a class="pri" href="#closet">Ir a mi clóset</a></div>`;
    const L = (a, b) => b ? `<div class="line"><span class="mute">${a}</span><b>${esc(b)}</b></div>` : '', pf = i.cat === 'Perfumes', w = i.state === 'En lavado';
    return `<div class="scroll stack" style="padding-top:12px"><div class="photo"><img alt="${esc(i.name)}" src="${url(i, showOrig ? 'orig' : 'img')}"><a class="round" href="#closet" aria-label="Volver al clóset" style="position:absolute;left:10px;top:10px;background:var(--bg)">${svg('back')}</a><button class="round" data-act="fav" aria-label="Favorita" aria-pressed="${i.fav}" style="position:absolute;right:10px;top:10px;background:var(--bg);color:var(--ac)">${svg('favoritos', i.fav ? 'currentColor' : 'none')}</button><div class="seg">${chip('Original', 'orig', showOrig)}${chip('Mejorada', 'orig', !showOrig)}</div></div>
<h1 style="font-size:28px;overflow-wrap:anywhere">${esc(i.name)}</h1><div>${L('Categoría', i.cat)}<div class="line"><span class="mute">Color</span><b class="sw">${[i.color, i.color2].filter(Boolean).map(c => `<i style="background:${hex(c)}"></i>${esc(c)}`).join(' ')}</b></div>${pf ? L('Aroma', i.family) + L('Intensidad', i.power) + L('Momento', i.time) : L('Formalidad', FORMAL[i.formal - 1]) + L('Estampado', i.pattern) + L('Material', i.material)}${L('Marca', i.brand)}${L('Usos', i.uses.join(', '))}${L('Temporada', i.season)}${L('Último uso', ago(i.lastUsed))}
${pf ? '' : `<div class="line"><span class="mute">Estado</span><button class="chip" data-act="wash">${w ? 'En lavado' : 'Disponible'}</button></div>`}</div><div style="display:flex;gap:10px"><button class="sec" data-act="edit">Editar</button><button class="sec danger" data-act="del">Borrar</button></div></div><div class="bar">${Combinar.SLOT[i.cat] && !w ? '<button class="sec" data-act="with">Combinar</button>' : ''}<button class="pri" data-act="wear">${i.lastUsed === today() ? 'Anotada para hoy' : 'La uso hoy'}</button></div>`;
  },
  ajustes() {
    const b = ls.get('backup', ''), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    return `<header><a class="round" href="#closet" aria-label="Volver">${svg('back')}</a><h1 style="flex:1">Ajustes</h1></header><div class="scroll stack"><h2>Respaldo</h2><p class="mute">Tus fotos y datos viven solo en este teléfono. Si borras la app o los datos de Safari, se pierden. Guarda un respaldo en Archivos o iCloud.</p><div><div class="line"><span class="mute">Último respaldo</span><b>${ago(b)}</b></div><div class="line"><span class="mute">Prendas</span><b>${items.length}</b></div><div class="line"><span class="mute">Espacio usado</span><b id="used">…</b></div></div><button class="pri" data-act="export" ${items.length ? '' : 'disabled'}>Guardar respaldo</button><button class="sec" data-act="import">Recuperar respaldo</button>
${app ? '' : '<h2 style="margin-top:8px">Instalar en tu iPhone</h2><ol><li>Abre esta página en Safari.</li><li>Toca el botón Compartir.</li><li>Elige «Agregar a inicio».</li></ol><p class="mute">Instálala antes de cargar tu ropa: Safari y la app instalada guardan sus datos por separado.</p>'}</div>`;
  }
};
const NAV = [['closet', 'Clóset'], ['agregar', 'Agregar'], ['combinar', 'Combinar'], ['favoritos', 'Favoritos']];
const route = () => { const h = location.hash.slice(1); if (h.startsWith('look-')) return ['look', h.slice(5)]; return h.startsWith('prenda-') ? ['prenda', h.slice(7)] : [Object.hasOwn(V, h) ? h : 'closet']; };
let last = '';
function render() {
  const [r, id] = route(), key = r + (id || '') + (r === 'agregar' && draft ? draft.id + !!draft.busy : ''), same = key === last;
  if (brush && r === 'agregar') return; if (r !== 'agregar') brush = null;
  if (!same) showOrig = false; fresh = !same;
  const pos = same ? view.querySelector('.scroll')?.scrollTop : 0, keep = {}; if (same) view.querySelectorAll('[data-keep]').forEach(e => keep[e.dataset.keep] = e.scrollLeft);
  const cats = same ? $('#cats')?.scrollLeft : 0, a = document.activeElement, foc = same && a?.dataset?.act ? [a.dataset.act, a.dataset.v] : null;
  view.innerHTML = V[r](id); last = key;
  $('#nav').innerHTML = NAV.map(([k, n]) => `<a href="#${k}" ${k === r || (r === 'prenda' || r === 'ajustes') && k === 'closet' || r === 'look' && k === 'favoritos' ? 'aria-current="page"' : ''}>${svg(k)}<span>${n}</span></a>`).join('');
  if (r === 'closet') list(); if (r === 'agregar') paint();
  if (pos && view.querySelector('.scroll')) view.querySelector('.scroll').scrollTop = pos; if (cats && $('#cats')) $('#cats').scrollLeft = cats;
  view.querySelectorAll('[data-keep]').forEach(e => { if (e.dataset.keep in keep) e.scrollLeft = keep[e.dataset.keep]; else { const p = e.querySelector('[aria-pressed=true]'); if (p) e.scrollLeft = p.offsetLeft - e.offsetLeft - 16; } });
  if (foc) [...view.querySelectorAll('[data-act]')].find(e => e.dataset.act === foc[0] && e.dataset.v === foc[1])?.focus({ preventScroll: true });
  if (r === 'ajustes') navigator.storage?.estimate?.().then(e => { const u = $('#used'); if (u) u.textContent = `${Math.round(items.reduce((s, i) => s + i.img.size + i.orig.size + i.mask.size + i.thumb.size, 0) / 1e6)} MB`; });
}
function list() {
  const el = $('#list'); if (!el) return; const q = norm(filter.q);
  const f = items.filter(i => (filter.cat === 'Todo' || i.cat === filter.cat) && (!filter.color || i.color === filter.color) && (!filter.state || i.state === filter.state) && q.split(/\s+/).every(w => norm([i.name, i.cat, i.color, i.color2, i.brand, i.material, i.uses.join(' ')].join(' ')).includes(w)));
  el.innerHTML = f.length ? `<p class="mute small" style="margin-bottom:10px">${f.length === 1 ? '1 artículo' : f.length + ' artículos'}</p><div class="grid">${f.map(tile).join('')}</div>` : '<div class="empty"><h2>Nada coincide</h2><button class="sec" data-act="clear">Quitar filtros</button></div>';
}
function paint() { const p = $('#photo'); if (!p || !draft?.out) return; p.querySelector('canvas')?.remove(); const c = draft.view === 'Original' ? draft.src : draft.out.cv; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Foto ' + draft.view.toLowerCase()); p.prepend(c); }

// ---------- Corregir recorte con el dedo ----------
function openBrush() {
  const d = draft, w = d.src.width, h = d.src.height, undo = [], tmp = canvas(w, h); let mode = 'Borrar', size = 40, lastP, raf;
  brush = true;
  view.innerHTML = `<header><h1 style="font-size:26px">Corregir recorte</h1><button class="chip" data-b="undo">Deshacer</button></header><div class="stage"><canvas id="brush" width="${w}" height="${h}" role="img" aria-label="Pinta sobre la foto para corregir el recorte"></canvas></div><div style="flex:none;padding:12px 16px 0" class="stack"><p class="mute small">Pinta con el dedo. Lo tenue es lo que quedará fuera.</p><div class="wrap">${['Borrar', 'Recuperar'].map(m => `<button class="chip" data-b="${m}" aria-pressed="${m === mode}">${m}</button>`).join('')}</div><div class="f"><label for="bs">Tamaño del pincel</label><input id="bs" type="range" min="8" max="120" value="${size}"></div></div><div class="bar"><button class="sec" data-b="cancel">Cancelar</button><button class="pri" data-b="ok">Listo</button></div>`;
  const cv = $('#brush'), x = cv.getContext('2d'), tx = tmp.getContext('2d'), first = canvas(w, h); first.getContext('2d').drawImage(d.mask, 0, 0); const m = d.mask.getContext('2d');
  const draw = () => { raf = 0; tx.globalCompositeOperation = 'copy'; tx.drawImage(d.src, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(d.mask, 0, 0); x.globalAlpha = 1; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.globalAlpha = .28; x.drawImage(d.src, 0, 0); x.globalAlpha = 1; x.drawImage(tmp, 0, 0); };
  const restore = c => { m.globalCompositeOperation = 'copy'; m.drawImage(c, 0, 0); m.globalCompositeOperation = 'source-over'; };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height, w / r.width]; };
  const stroke = p => { m.globalCompositeOperation = mode === 'Borrar' ? 'destination-out' : 'source-over'; m.lineCap = m.lineJoin = 'round'; m.lineWidth = size * p[2]; m.strokeStyle = '#000'; m.beginPath(); m.moveTo(lastP[0], lastP[1]); m.lineTo(p[0] + .01, p[1]); m.stroke(); m.globalCompositeOperation = 'source-over'; lastP = p; raf ||= requestAnimationFrame(draw); };
  cv.onpointerdown = e => { if (lastP) return; cv.setPointerCapture(e.pointerId); const c = canvas(w, h); c.getContext('2d').drawImage(d.mask, 0, 0); undo.push(c); if (undo.length > 8) undo.shift(); lastP = at(e); stroke(lastP); };
  cv.onpointermove = e => { if (lastP && e.isPrimary) stroke(at(e)); }; cv.onpointerup = cv.onpointercancel = () => lastP = null;
  $('#bs').oninput = e => size = +e.target.value;
  view.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const k = b.dataset.b;
    if (k === 'undo') { if (undo.length) { restore(undo.pop()); draw(); } else toast('No hay nada que deshacer'); }
    else if (k === 'ok' || k === 'cancel') { if (k === 'cancel') restore(first); else { d.out = compose(d); d.failed = false; d.view = 'Mejorada'; } brush = null; render(); }
    else { mode = k; view.querySelectorAll('[data-b][aria-pressed]').forEach(o => o.setAttribute('aria-pressed', o === b)); }
  });
  draw();
}

// ---------- Respaldo: un .zip normal, con las fotos adentro ----------
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = a => { let c = ~0; for (let i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
async function zip(files) {
  const parts = [], dir = []; let off = 0;
  for (const [name, blob] of files) {
    const n = new TextEncoder().encode(name), s = blob.size, sum = crc(new Uint8Array(await blob.arrayBuffer()));
    const head = (sig, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const u2 = v => { b.setUint16(p, v, true); p += 2; }, u4 = v => { b.setUint32(p, v, true); p += 4; }; u4(sig); if (extra) u2(20); u2(20); u2(0x800); u2(0); u2(0); u2(0x21); u4(sum); u4(s); u4(s); u2(n.length); u2(0); if (extra) { u2(0); u2(0); u2(0); u4(0); u4(off); } return b.buffer; };
    dir.push(head(0x02014b50, true), n); parts.push(head(0x04034b50), n, blob); off += 30 + n.length + s;
  }
  const d = new Blob(dir), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, d.size, true); e.setUint32(16, off, true);
  return new Blob([...parts, d, e.buffer], { type: 'application/zip' });
}
async function unzip(f) {
  const tail = f.slice(Math.max(0, f.size - 22)), e = new DataView(await tail.arrayBuffer()); if (e.byteLength < 22 || e.getUint32(0, true) !== 0x06054b50) throw new Error('formato');
  const n = e.getUint16(10, true), o = e.getUint32(16, true), d = new DataView(await f.slice(o, o + e.getUint32(12, true)).arrayBuffer()), out = new Map();
  for (let i = 0, p = 0; i < n; i++) {
    if (d.getUint32(p, true) !== 0x02014b50 || d.getUint16(p + 10, true) !== 0) throw new Error('formato');
    const s = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), at = d.getUint32(p + 42, true), name = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, nl));
    out.set(name, f.slice(at + 30 + nl, at + 30 + nl + s)); p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  return out;
}
const KINDS = { img: 'png', thumb: 'jpg', orig: 'jpg', mask: 'png' };
let ready = null;
async function exportAll() {
  toast('Preparando el respaldo…');
  try {
    const files = [['closet.json', new Blob([JSON.stringify({ app: 'mi-closet', v: 1, cats: ls.get('cats', []), looks: looks(), nope: ls.get('nope', []), items: items.map(({ img, thumb, orig, mask, ...r }) => r) })])]];
    for (const i of items) for (const k in KINDS) files.push([`${k}/${i.id}.${KINDS[k]}`, i[k]]);
    ready = new File([await zip(files)], `mi-closet-${today()}.zip`, { type: 'application/zip' });
    const d = $('#dlg'); d.innerHTML = `<h2>Tu respaldo está listo</h2><p class="mute" style="margin-top:8px">${items.length === 1 ? '1 prenda' : items.length + ' prendas'}, ${Math.max(1, Math.round(ready.size / 1e6))} MB. Elige «Guardar en Archivos» para conservarlo.</p><div class="bar"><button class="sec">Cancelar</button><button class="pri">Guardar</button></div>`;
    const [no, yes] = d.querySelectorAll('button'), done = () => { ls.set('backup', today()); ls.set('changes', 0); d.close(); toast('Respaldo guardado'); render(); };
    no.onclick = () => d.close(); d.onclose = null; $('#toast').hidden = true;
    yes.onclick = async () => {
      if (navigator.canShare?.({ files: [ready] })) { try { await navigator.share({ files: [ready] }); done(); } catch (e) { if (e.name !== 'AbortError') toast('No se pudo compartir. Intenta otra vez.'); } return; }
      const a = document.createElement('a'), u = URL.createObjectURL(ready); a.href = u; a.download = ready.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); done();
    };
    d.showModal();
  } catch (e) { console.error(e); toast('No se pudo crear el respaldo. Intenta otra vez.'); }
}
const str = (v, d = '') => typeof v === 'string' ? v.slice(0, 120) : d, one = (v, l, d) => l.includes(v) ? v : d;
async function importAll(f) {
  let list, lk = [], np = [];
  try {
    const z = await unzip(f), j = JSON.parse(await z.get('closet.json').text()), cn = COLORS.map(c => c[0]); if (j.app !== 'mi-closet') throw new Error('formato');
    list = j.items.map(r => {
      if (!/^[\w-]{1,60}$/.test(r.id)) throw new Error('formato');
      const it = { id: r.id, name: str(r.name, 'Prenda'), cat: str(r.cat, 'Camisas'), color: one(r.color, cn, 'Gris'), color2: one(r.color2, cn, ''), formal: Math.min(5, Math.max(1, r.formal | 0)), uses: (Array.isArray(r.uses) ? r.uses : []).filter(u => USES.includes(u)), pattern: one(r.pattern, PATS, 'Liso'), season: one(r.season, SEASON, 'Todo el año'), material: str(r.material), brand: str(r.brand), family: one(r.family, FAM, 'Fresco'), power: one(r.power, POWER, 'Media'), time: one(r.time, TIME, 'Ambos'), light: +r.light || 0, tone: +r.tone || 0, state: one(r.state, ['Disponible', 'En lavado'], 'Disponible'), fav: !!r.fav, lastUsed: /^\d{4}-\d\d-\d\d$/.test(r.lastUsed) ? r.lastUsed : '', created: +r.created || Date.now() };
      for (const k in KINDS) { const b = z.get(`${k}/${r.id}.${KINDS[k]}`); if (!b) throw new Error('formato'); it[k] = new Blob([b], { type: KINDS[k] === 'png' ? 'image/png' : 'image/jpeg' }); }
      return it;
    });
    lk = (Array.isArray(j.looks) ? j.looks : []).filter(x => x && /^[\w-]{1,40}$/.test(x.id) && USES.includes(x.occ) && Array.isArray(x.ids) && x.ids.every(i => /^[\w-]{1,60}$/.test(i))).map(x => ({ id: x.id, occ: x.occ, ids: x.ids, key: x.ids.join('|') }));
    np = (Array.isArray(j.nope) ? j.nope : []).filter(x => typeof x === 'string').slice(-300);
    ls.set('cats', [...new Set([...ls.get('cats', []), ...(Array.isArray(j.cats) ? j.cats : []).map(c => str(c)).filter(Boolean)])]);
  } catch (e) { console.error(e); return toast('Ese archivo no es un respaldo de Mi clóset.'); }
  const same = list.filter(i => get(i.id)).length;
  if (!await ask('¿Recuperar este respaldo?', `Tiene ${list.length} prendas.${same ? ` ${same} ya están aquí y se reemplazarán con la versión del respaldo.` : ''} Las demás prendas que tengas se conservan.`, 'Recuperar')) return;
  try { for (const i of list) await save(i); const had = new Set(looks().map(x => x.key)); ls.set('looks', [...looks(), ...lk.filter(x => !had.has(x.key))]); ls.set('nope', [...new Set([...ls.get('nope', []), ...np])]); items.sort((a, b) => b.created - a.created); toast(`${list.length} prendas recuperadas`); go('closet'); } catch (e) { fail(e); render(); }
}

// ---------- Acciones ----------
const set = (k, v) => { draft[k] = v; render(); };
// Los cambios van en fila para que dos toques rápidos no se pisen.
let line = Promise.resolve();
const upd = fn => { const id = route()[1]; return line = line.then(async () => { const n = { ...get(id) }; if (!n.id) return; fn(n); try { await save(n); render(); } catch (e) { fail(e); } }); };
const ACT = {
  cam: () => $('#cam').click(), gal: () => $('#gal').click(), import: () => $('#imp').click(), export: exportAll,
  cat: v => { filter.cat = v; render(); }, more: () => { more = !more; render(); }, clear: () => { filter = { cat: 'Todo', q: '', color: '', state: '' }; render(); },
  fstate: v => { filter.state = filter.state === v ? '' : v; render(); }, fcolor: v => { filter.color = filter.color === v ? '' : v; render(); },
  dview: v => set('view', v), fix: openBrush, dcat: v => { applyCat(draft, v); render(); },
  dcolor: v => { draft.color = v; if (!draft.named) draft.name = autoName(draft); render(); }, dcolor2: v => set('color2', v === 'Ninguno' ? '' : v),
  dpattern: v => set('pattern', v), dseason: v => set('season', v), dfamily: v => set('family', v), dpower: v => set('power', v), dtime: v => set('time', v),
  less: () => { draft.touched = true; set('formal', Math.max(1, draft.formal - 1)); }, plus: () => { draft.touched = true; set('formal', Math.min(5, draft.formal + 1)); },
  duse: v => { draft.touched = true; set('uses', draft.uses.includes(v) ? draft.uses.filter(u => u !== v) : [...draft.uses, v]); },
  newcat: () => {
    const d = $('#dlg'); d.innerHTML = '<h2>Nueva categoría</h2><div class="f" style="margin-top:12px"><label for="nc">Nombre</label><input id="nc" type="text" maxlength="24" placeholder="Corbatas"></div><div class="bar"><button class="sec">Cancelar</button><button class="pri">Crear</button></div>';
    const [no, yes] = d.querySelectorAll('button'); d.onclose = null; no.onclick = () => d.close();
    yes.onclick = () => { const n = $('#nc').value.trim(); if (!n) return; const old = allCats().find(c => norm(c) === norm(n)); if (!old) ls.set('cats', [...ls.get('cats', []), n]); d.close(); applyCat(draft, old || n); render(); }; d.showModal();
  },
  occ: v => reset({ occ: v, lv: 0, seen: new Set() }), clima: () => reset({ clima: comb.clima === 'Calor' ? 'Fresco' : 'Calor' }), pal: v => reset({ palette: v }), unanchor: () => reset({ anchor: '' }),
  level: v => { comb.lv = +v; render(); }, swap, wearall: wearAll,
  other: () => { comb.res.looks.forEach(l => comb.seen.add(l.key)); let r = newLooks(); if (!r.looks.length || r.looks.every(l => l.stale)) { comb.seen.clear(); r = newLooks(); toast('Ya viste todas; empiezo de nuevo'); } else if (r.looks[0].stale) r.looks = r.looks.filter(l => !l.stale); comb.lv = 0; comb.res = r; up(); render(); },
  nope: () => { const p = pairKey(current().fit), n = ls.get('nope', []); if (!n.includes(p)) ls.set('nope', [...n, p].slice(-300)); ACT.other(); toast('No la volveré a proponer', 'Deshacer', () => { ls.set('nope', ls.get('nope', []).filter(x => x !== p)); reset({}); }); },
  keep: () => { const ids = lookIds(current().fit), key = ids.join('|'), l = looks(), has = l.some(x => x.key === key); ls.set('looks', has ? l.filter(x => x.key !== key) : [{ id: Date.now().toString(36), key, occ: comb.occ, ids }, ...l]); ls.set('changes', ls.get('changes', 0) + 1); toast(has ? 'Quitada de favoritos' : 'Guardada en Favoritos'); render(); },
  unkeep: () => { const id = route()[1], l = looks(); ls.set('looks', l.filter(x => x.id !== id)); go('favoritos'); toast('Combinación quitada', 'Deshacer', () => { ls.set('looks', l); render(); }); },
  with: () => { const i = get(route()[1]), no = c => Combinar.OCC[c].no.includes(i.cat); Object.assign(comb, { anchor: i.id, res: null, lv: 0, seen: new Set() }); if (no(comb.occ)) comb.occ = Object.keys(Combinar.OCC).find(c => !no(c) && i.uses.includes(c)) || Object.keys(Combinar.OCC).find(c => !no(c)); go('combinar'); },
  save: saveDraft, cancel: () => { const id = draft.id; draft = null; if (queue.length) next(); go('prenda-' + id); },
  skip: async () => { if (!await ask('¿Descartar esta foto?', 'No se guardará en tu clóset. La foto de tu galería no se borra.', 'Descartar', true)) return; next(); },
  orig: v => { showOrig = v === 'Original'; render(); }, fav: () => upd(i => i.fav = !i.fav), wash: () => upd(i => i.state = i.state === 'En lavado' ? 'Disponible' : 'En lavado'),
  wear: () => { const i = get(route()[1]); if (i.lastUsed !== today()) { const b = i.lastUsed; upd(n => n.lastUsed = today()).then(() => toast('Anotada para hoy', 'Deshacer', async () => { const c = get(i.id); if (c) { await save({ ...c, lastUsed: b }); render(); } })); } },
  edit: () => editItem(route()[1]),
  del: async () => {
    const i = get(route()[1]); if (!await ask('¿Borrar esta prenda?', `«${i.name}» saldrá de tu clóset.`, 'Borrar', true)) return;
    try { await del(i.id); items = items.filter(x => x !== i); ls.set('changes', ls.get('changes', 0) + 1); if (filter.cat !== 'Todo' && !items.some(x => x.cat === filter.cat)) filter.cat = 'Todo'; go('closet'); toast('Prenda borrada', 'Deshacer', async () => { try { await save(i); items.sort((a, b) => b.created - a.created); render(); } catch (e) { fail(e); } }); } catch (e) { fail(e); }
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act](b.dataset.v); });
view.addEventListener('toggle', e => { if (e.target.id === 'det' && draft) draft.open = e.target.open; }, true);
let slideT;
view.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') { filter.q = t.value; return list(); }
  const k = t.dataset.k; if (!k || !draft) return;
  if (t.type === 'range') { draft[k] = +t.value; draft.view = 'Mejorada'; cancelAnimationFrame(slideT); slideT = requestAnimationFrame(() => { draft.out = compose(draft); paint(); view.querySelectorAll('[data-act=dview]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'Mejorada')); }); }
  else { draft[k] = t.value; if (k === 'name') draft.named = !!t.value.trim(); }
});
for (const id of ['cam', 'gal']) $('#' + id).onchange = e => { addFiles(e.target.files); e.target.value = ''; };
$('#imp').onchange = e => { const f = e.target.files[0]; if (f) importAll(f); e.target.value = ''; };
addEventListener('hashchange', render);
(async () => {
  try { items = (await tx('readonly', s => s.getAll())).sort((a, b) => b.created - a.created); }
  catch (e) { console.error(e); view.innerHTML = '<div class="empty"><h2>No pude abrir tu clóset</h2><p class="mute">Sal del modo privado de Safari y vuelve a abrir la app.</p></div>'; return; }
  render();
  if ('serviceWorker' in navigator && isSecureContext) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !draft) location.reload(); }); navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(console.error); }
})();
