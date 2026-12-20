// PouchFrames: runtime de la composición. Se inyecta en la página antes de renderizar.
// Mueve todo al instante t de forma determinista: clips, animaciones CSS / Web Animations,
// vídeos y los dibujos registrados con PF.on(fn).
(() => {
  if (window.PF) return;
  const dibujos = [];
  let T = 0;

  const clips = () => [...document.querySelectorAll('[data-start]')].filter(el => el.tagName !== 'AUDIO');
  const inicio = el => parseFloat(el.dataset.start || '0');
  const dura = el => (el.dataset.duration != null ? parseFloat(el.dataset.duration) : Infinity);

  function raiz() {
    return document.querySelector('[data-composition]') || document.body;
  }

  function duracion() {
    const r = raiz();
    if (r.dataset.duration) return parseFloat(r.dataset.duration);
    let fin = 0;
    for (const el of document.querySelectorAll('[data-start]')) {
      const d = dura(el);
      if (isFinite(d)) fin = Math.max(fin, inicio(el) + d);
    }
    return fin;
  }

  function relojDe(el) {
    // Las animaciones CSS cuentan desde el inicio de su clip más cercano.
    const c = el && el.closest && el.closest('[data-start]');
    return c && c !== raiz() ? inicio(c) : 0;
  }

  async function seek(t) {
    T = t;
    for (const el of clips()) {
      const s = inicio(el), d = dura(el);
      const activo = t >= s && t < s + d;
      if (el !== raiz()) el.style.visibility = activo ? '' : 'hidden';
      el.toggleAttribute('data-activo', activo);
      el.style.setProperty('--t', (t - s).toFixed(4));
      if (isFinite(d)) el.style.setProperty('--p', Math.min(1, Math.max(0, (t - s) / d)).toFixed(4));
    }
    for (const a of document.getAnimations()) {
      a.pause();
      const el = a.effect && a.effect.target;
      a.currentTime = Math.max(0, (t - relojDe(el)) * 1000);
    }
    const esperas = [];
    for (const v of document.querySelectorAll('video[data-start]')) {
      const local = t - inicio(v) + parseFloat(v.dataset.mediaStart || '0');
      if (Math.abs(v.currentTime - local) > 1e-3) {
        esperas.push(new Promise(ok => { v.addEventListener('seeked', ok, { once: true }); setTimeout(ok, 3000); }));
        v.currentTime = Math.max(0, local);
      }
    }
    for (const f of dibujos) f(t);
    await Promise.all(esperas);
  }

  function semilla(n) { // mulberry32: aleatorio repetible
    let a = n >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = {
    lineal: x => x,
    salida: x => 1 - Math.pow(1 - x, 3),
    entrada: x => x * x * x,
    suave: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    rebote: x => { const c = 1.70158, d = c + 1; return 1 + d * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
    expo: x => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  };
  // Progreso 0..1 entre los instantes a y b, con curva.
  const prog = (t, a, b, curva = 'salida') => ease[curva](clamp((t - a) / (b - a)));
  const mezcla = (a, b, x) => a + (b - a) * x;

  // Compila una pista una vez. Cada clave es [segundo, valor, curva al siguiente].
  // No depende del orden de reproducción ni del número de trabajadores.
  function pista(claves) {
    if (!Array.isArray(claves) || !claves.length) throw new Error('Pista sin claves');
    const puntos = claves.map(([t, valor, curva = 'suave'], i) => {
      if (!Number.isFinite(t) || !Number.isFinite(valor) || t < 0 ||
          (i && t <= claves[i - 1][0]) ||
          (curva !== 'fijo' && !Object.hasOwn(ease, curva))) {
        throw new Error('Clave o curva inválida en posición ' + i);
      }
      return { t, valor, curva };
    });
    return t => {
      if (!Number.isFinite(t)) throw new Error('Tiempo inválido');
      if (t <= puntos[0].t) return puntos[0].valor;
      for (let i = 1; i < puntos.length; i++) {
        const a = puntos[i - 1], b = puntos[i];
        if (t < b.t) return a.curva === 'fijo' ? a.valor :
          mezcla(a.valor, b.valor, prog(t, a.t, b.t, a.curva));
      }
      return puntos[puntos.length - 1].valor;
    };
  }

  window.PF = {
    seek, duracion, semilla, clamp, ease, prog, mezcla, pista,
    on: f => dibujos.push(f),
    get t() { return T; },
  };
})();
