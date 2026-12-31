// Quita el fondo dentro del teléfono. Recibe una foto de 320x320 y devuelve la silueta de la prenda.
importScripts('vendor/ort.wasm.min.js');
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('vendor/', self.location.href).href;
let ses;
const load = () => ses ||= ort.InferenceSession.create(new URL('vendor/u2netp.onnx', self.location.href).href, { executionProviders: ['wasm'] }).catch(e => { ses = null; throw e; });
onmessage = async ({ data: { id, px } }) => {
  try {
    const s = await load(), N = 320 * 320, x = new Float32Array(N * 3), mean = [.485, .456, .406], sd = [.229, .224, .225];
    let max = 1;
    for (let i = 0; i < N * 4; i++) if (i % 4 < 3 && px[i] > max) max = px[i];
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) x[c * N + i] = (px[i * 4 + c] / max - mean[c]) / sd[c];
    const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, 320, 320]) });
    const p = out[s.outputNames[0]].data;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < N; i++) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; }
    const m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = 255 * Math.min(1, Math.max(0, ((p[i] - lo) / (hi - lo || 1) - .25) / .5));
    postMessage({ id, mask: clean(m) });
  } catch (e) { postMessage({ id, error: String(e && e.message || e) }); }
};
// Conserva las piezas grandes (un par de zapatos son dos) y borra manchas sueltas.
function clean(m) {
  const W = 320, lab = new Int32Array(W * W), size = [0], st = [];
  for (let s = 0; s < W * W; s++) {
    if (lab[s] || m[s] < 20) continue;
    const id = size.length; let n = 0; st.push(s); lab[s] = id;
    while (st.length) {
      const i = st.pop(), x = i % W; n++;
      for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * W && !lab[j] && m[j] >= 20) { lab[j] = id; st.push(j); }
    }
    size.push(n);
  }
  const big = Math.max(...size) * .06;
  for (let i = 0; i < W * W; i++) if (size[lab[i]] < big) m[i] = 0;
  return m;
}
