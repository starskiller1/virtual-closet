'use strict';
// Motor de combinaciones: puntúa la ropa disponible según color, formalidad, clima y uso reciente. No usa internet.
const Combinar = (() => {
  const SLOT = { Camisas: 'top', Camisetas: 'top', Pantalones: 'bottom', Mezclilla: 'bottom', Zapatos: 'shoes', Botas: 'shoes', Tenis: 'shoes', Abrigos: 'coat', Cinturones: 'belt', Calcetines: 'socks', Relojes: 'watch', Lentes: 'glasses', Gorras: 'cap', Perfumes: 'scent' };
  const NAMES = { top: 'camisa o camiseta', bottom: 'pantalón', shoes: 'calzado', coat: 'abrigo', belt: 'cinturón', socks: 'calcetines', watch: 'reloj', glasses: 'lentes', cap: 'gorra', scent: 'perfume' };
  const ORDER = ['coat', 'top', 'bottom', 'shoes', 'belt', 'socks', 'watch', 'glasses', 'cap', 'scent'];
  const LEVELS = ['Segura', 'Equilibrada', 'Atrevida'];
  // Formalidad buscada (1 a 5) y categorías que no van con cada ocasión.
  const OCC = {
    Trabajo: { f: 3, no: ['Camisetas', 'Tenis', 'Gorras'] }, Reunión: { f: 4, no: ['Camisetas', 'Tenis', 'Gorras', 'Mezclilla'] }, Cita: { f: 3, no: ['Gorras'] }, Casual: { f: 2, no: [] },
    Formal: { f: 4, no: ['Camisetas', 'Tenis', 'Gorras', 'Mezclilla', 'Lentes'] }, Deporte: { f: 1, no: ['Camisas', 'Zapatos', 'Botas', 'Cinturones', 'Abrigos', 'Mezclilla', 'Perfumes'] }, Viaje: { f: 2, no: [] }
  };
  const PAL = { Cualquiera: null, Neutros: ['Blanco', 'Gris', 'Negro', 'Beige', 'Azul marino'], Azules: ['Azul marino', 'Azul', 'Celeste', 'Mezclilla', 'Blanco', 'Turquesa'], Tierra: ['Café', 'Beige', 'Verde olivo', 'Naranja', 'Vino', 'Amarillo'], Oscuros: ['Negro', 'Azul marino', 'Vino', 'Gris', 'Café', 'Verde olivo'] };
  const NEUTRAL = new Set(['Blanco', 'Gris', 'Negro', 'Azul marino', 'Beige', 'Mezclilla', 'Café', 'Plateado', 'Dorado']);
  const HUE = { Azul: 217, Celeste: 211, Verde: 135, 'Verde olivo': 75, Turquesa: 177, Vino: 350, Rojo: 358, Rosa: 347, Morado: 269, Naranja: 25, Amarillo: 48 };
  const LIGHT = { Blanco: 96, Gris: 58, Negro: 11, 'Azul marino': 19, Azul: 41, Celeste: 76, Mezclilla: 40, Beige: 78, Café: 32, Verde: 46, 'Verde olivo': 40, Turquesa: 63, Vino: 24, Rojo: 43, Rosa: 74, Morado: 38, Naranja: 60, Amarillo: 80, Dorado: 63, Plateado: 80 };
  const COOL = new Set(['Azul', 'Celeste', 'Azul marino', 'Mezclilla', 'Turquesa']);
  const LEATHER = new Set(['Cinturones', 'Relojes']);
  const rnd = s => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) | 0; return (h >>> 0) % 100 / 400; }; // desempate estable

  function color(a, b) { // arriba con abajo
    const x = a.color, y = b.color, nx = NEUTRAL.has(x), ny = NEUTRAL.has(y), d = Math.abs(LIGHT[x] - LIGHT[y]); let s;
    if (nx && ny) s = 2; else if (nx || ny) s = 3;
    else { const h = Math.abs(HUE[x] - HUE[y]) % 360, g = Math.min(h, 360 - h); s = g < 40 ? 1.5 : g > 145 ? 1 : -2.5; }
    if (d < 12) s -= x === y && (x === 'Negro') ? 0 : 2.5; else if (d > 30) s += 1;
    if ([x, y].includes('Negro') && [x, y].includes('Azul marino')) s -= 1;
    return s;
  }
  function shoe(z, b) {
    const c = z.color, y = b.color;
    if (['Café', 'Beige', 'Vino'].includes(c)) return y === 'Negro' ? -1.5 : 2;
    if (c === 'Negro') return ['Negro', 'Gris'].includes(y) ? 2 : y === 'Beige' ? -1 : .5;
    return NEUTRAL.has(c) ? 1 : -.5;
  }
  const bold = l => l.reduce((n, i) => n + (i ? (NEUTRAL.has(i.color) || i.color === 'Celeste' ? 0 : 1) + (i.pattern && i.pattern !== 'Liso' ? .7 : 0) : 0), 0);
  function single(i, o) { // qué tan bien va una prenda por sí sola
    const main = ['top', 'bottom', 'shoes'].includes(SLOT[i.cat]); let s = rnd(i.id + (o.salt || ''));
    if (i.uses.includes(o.occ)) s += 2.5;
    if (i.cat !== 'Perfumes') s -= Math.abs(i.formal - OCC[o.occ].f) * 1.5;
    if (i.season !== 'Todo el año') s += i.season === o.clima ? 1 : -4;
    if (o.clima === 'Calor') { if (i.cat === 'Botas') s -= 3; if (/lino|algod/i.test(i.material || '')) s += 1; }
    if (o.pal) s += o.pal.includes(i.color) ? 2 : main ? -2 : 0;
    if (i.fav) s += .7;
    const d = o.days(i.lastUsed); if (main && d < 7) s -= SLOT[i.cat] === 'top' ? (d < 3 ? 6 : 3) : d < 2 ? 1.5 : 0;
    if (i.cat === 'Perfumes') {
      s += (o.clima === 'Calor' ? ['Cítrico', 'Fresco'] : ['Amaderado', 'Especiado', 'Dulce']).includes(i.family) ? 2 : 0;
      if (['Trabajo', 'Reunión'].includes(o.occ) && i.power === 'Fuerte') s -= 3;
      if (i.time !== 'Ambos') s += (['Cita', 'Formal'].includes(o.occ) ? 'Noche' : 'Día') === i.time ? 1 : -2;
    }
    return s;
  }
  function extra(i, k, fit, o) { // accesorio respecto a lo ya elegido
    let s = single(i, o); const z = fit.shoes, b = fit.bottom, t = fit.top;
    if (LEATHER.has(i.cat) && z) s += i.color === z.color ? 3 : NEUTRAL.has(z.color) && ['Café', 'Negro'].includes(i.color) && ['Café', 'Negro'].includes(z.color) ? -2 : 0;
    if (k === 'socks') s += b && i.color === b.color ? 2 : z && i.color === z.color ? 1.5 : t && i.color === t.color ? 1 : i.color === 'Blanco' && o.occ !== 'Deporte' && o.occ !== 'Casual' ? -2 : 0;
    if (k === 'coat' && t) s += color(i, t) * .7;
    if (k === 'cap' && t) s += NEUTRAL.has(i.color) || i.color === t.color ? 1 : -1;
    return s;
  }
  const allowed = (i, o) => i.state !== 'En lavado' && !!SLOT[i.cat] && !OCC[o.occ].no.includes(i.cat);
  function options(items, k, fit, o) { return items.filter(i => SLOT[i.cat] === k && allowed(i, o)).map(i => { let s = single(i, o); if (k === 'top' && fit.bottom) s += color(i, fit.bottom); else if (k === 'bottom') s += (fit.top ? color(fit.top, i) : 0) + (fit.shoes ? shoe(fit.shoes, i) : 0); else if (k === 'shoes') s += fit.bottom ? shoe(i, fit.bottom) : 0; else if (k !== 'top') s = extra(i, k, fit, o); return [s, i]; }).sort((a, b) => b[0] - a[0]).map(x => x[1]); }

  // Devuelve hasta tres propuestas distintas, y qué falta en el clóset para completarlas.
  function make(items, o) {
    o = { ...o, pal: PAL[o.palette] || null }; const anchor = items.find(i => i.id === o.anchor), as = anchor && SLOT[anchor.cat];
    const pool = {}, missing = [];
    for (const k of ['top', 'bottom', 'shoes']) {
      const l = as === k ? [anchor] : items.filter(i => SLOT[i.cat] === k && allowed(i, o)).map(i => [single(i, o), i]).sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]);
      if (!l.length) missing.push(k); pool[k] = l.length ? l : [null];
    }
    const res = []; if (missing.length === 3 && !as) return { looks: res, missing };
    const S = new Map(); for (const k in pool) for (const i of pool[k]) if (i) S.set(i, single(i, o));
    const all = [];
    for (const t of pool.top) for (const b of pool.bottom) for (const z of pool.shoes) {
      let s = (S.get(t) || 0) + (S.get(b) || 0) + (S.get(z) || 0); const l = [t, b, z].filter(Boolean), f = l.map(i => i.formal);
      if (t && b) { s += color(t, b) * 1.3; if (t.pattern !== 'Liso' && b.pattern !== 'Liso') s -= 4; }
      if (z && b) s += shoe(z, b); if (Math.max(...f) - Math.min(...f) >= 2) s -= 3;
      const key = l.map(i => i.id).join('|'), pair = [t, b].filter(Boolean).map(i => i.id).join('|');
      if (o.nope?.includes(pair)) s -= 15; if (o.liked?.includes(pair)) s += 1; if (o.seen?.has(key)) s -= 60;
      all.push({ s, b: bold(l), t, bo: b, z, key });
    }
    const gain = [c => -2.2 * c.b, c => -2 * Math.abs(c.b - 1), c => 2.4 * Math.min(c.b, 2)];
    for (let lv = 0; lv < 3; lv++) {
      let best = null, bs = -Infinity;
      for (const c of all) {
        if (res.some(r => r.key === c.key)) continue; let s = c.s + gain[lv](c);
        for (const r of res) { if (c.t && r.fit.top === c.t && pool.top.length > 1) s -= 4; if (c.bo && r.fit.bottom === c.bo && pool.bottom.length > 1) s -= 1.5; }
        if (s > bs) { bs = s; best = c; }
      }
      if (!best) break;
      const fit = { top: best.t, bottom: best.bo, shoes: best.z };
      for (const k of ORDER) {
        if (k in fit || k === 'coat' && o.clima !== 'Fresco' && as !== 'coat' || k === 'glasses' && o.clima !== 'Calor' && as !== k) continue;
        fit[k] = as === k ? anchor : options(items, k, fit, o)[0] || null;
      }
      res.push({ lv, key: best.key, fit, stale: !!o.seen?.has(best.key) });
    }
    return { looks: res, missing };
  }

  // Explica la combinación con lo que de verdad se cumple.
  function why(fit, o) {
    const { top: t, bottom: b, shoes: z, belt, watch } = fit, low = s => s === 'Mezclilla' ? 'azul mezclilla' : s.toLowerCase(), cap = s => s === 'Mezclilla' ? 'Azul mezclilla' : s, out = [];
    if (t && b) {
      const x = t.color, y = b.color, d = Math.abs(LIGHT[x] - LIGHT[y]), nx = NEUTRAL.has(x), ny = NEUTRAL.has(y);
      if (x === y) out.push(`Todo en ${low(x)}: un solo tono alarga la figura.`);
      else if (COOL.has(x) && COOL.has(y)) out.push(`${cap(x)} y ${low(y)} son de la misma familia${d > 30 ? ' y contrastan bien' : ''}.`);
      else if (nx && ny) out.push(`${cap(x)} y ${low(y)} son neutros, así que no compiten.`);
      else if (nx || ny) out.push(`El ${low(nx ? y : x)} destaca porque el ${low(nx ? x : y)} es neutro.`);
      else out.push(color(t, b) > 0 ? `${cap(x)} y ${low(y)} se llevan bien entre sí.` : `${cap(x)} con ${low(y)} es una mezcla arriesgada.`);
      if (t.pattern !== 'Liso' && b.pattern === 'Liso') out.push('El pantalón liso equilibra el estampado de arriba.');
    }
    if (z && belt && z.color === belt.color) out.push('El cinturón va del mismo color que el calzado.');
    else if (z && watch && z.color === watch.color) out.push('El reloj repite el color del calzado.');
    else if (z?.cat === 'Botas') out.push('Las botas son firmes y cómodas para moverte.');
    if (out.length < 2 && o.clima === 'Calor' && /lino|algod/i.test(t?.material || '')) out.push('La tela es fresca para el calor.');
    return out.slice(0, 2).join(' ');
  }
  return { make, options, why, SLOT, NAMES, ORDER, LEVELS, OCC, PAL };
})();
if (typeof module !== 'undefined') module.exports = Combinar;
