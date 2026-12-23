/* Portfolio de Alessio González · comportamiento
   Idiomas, tema, menú, contadores, esquema del homelab, copiar correo, audio y vídeo. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const LANGS = ['es', 'en', 'fr', 'it'];
  const T = window.I18N || {};
  const store = {
    get: (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {
        /* sin almacenamiento */
      }
    },
  };

  /* Idioma: el español vive en el HTML; se guarda al cargar para poder volver a él. */
  const base = new Map();
  $$('[data-i]').forEach((el) => base.set(el, el.textContent));
  const baseAria = new Map();
  $$('[data-aria]').forEach((el) => baseAria.set(el, el.getAttribute('aria-label')));
  let lang = 'es';
  const t = (key) => (T[key] && T[key][lang]) || (T[key] && T[key].es) || key;

  function applyLang(next) {
    lang = LANGS.includes(next) ? next : 'es';
    root.lang = lang;
    const dateFormat = new Intl.DateTimeFormat(lang, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const monthFormat = new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' });
    $$('.log time').forEach((el) => {
      const partial = el.dateTime.length === 7;
      el.textContent = (partial ? monthFormat : dateFormat).format(
        new Date(el.dateTime + (partial ? '-01' : '') + 'T00:00:00Z'),
      );
    });
    $$('[data-i]').forEach((el) => {
      const v = lang === 'es' ? base.get(el) : T[el.dataset.i] && T[el.dataset.i][lang];
      if (v) el.textContent = v;
    });
    $$('[data-aria]').forEach((el) => {
      const v = lang === 'es' ? baseAria.get(el) : T[el.dataset.aria] && T[el.dataset.aria][lang];
      if (v) el.setAttribute('aria-label', v);
    });
    $$('[data-cv]').forEach((el) => {
      el.href = lang === 'es' ? 'CV-Alessio-Gonzalez.pdf' : 'CV-Alessio-Gonzalez-EN.pdf';
    });
    $('#lang').value = lang;
    $('#lang').setAttribute('aria-label', t('langLabel'));
    syncTheme();
    syncMenu();
    syncFlow();
    document.title = 'Alessio González · ' + t('title');
    updateSnippet();
    updateSpace();
    showKit();
    showNote();
    showSample();
    syncVoice();
    syncRoute();
    scheduleWire();
    scheduleSection();
    $$('[data-count]').forEach((el) => {
      if (el.dataset.done) el.textContent = fmt(+el.dataset.count);
    });
  }
  const saved = store.get('ag-lang');
  const guess = (navigator.language || 'es').slice(0, 2);
  $('#lang').addEventListener('change', (e) => {
    store.set('ag-lang', e.target.value);
    applyLang(e.target.value);
  });

  /* Tema */
  const themeBtn = $('#theme');
  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-label', t(dark ? 'themeLight' : 'themeDark'));
    const meta = $$('meta[name="theme-color"]');
    meta.forEach((m) => m.setAttribute('content', dark ? '#0f1113' : '#f3f1ec'));
  }
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('ag-theme', root.dataset.theme);
    syncTheme();
  });

  /* Menú móvil */
  const nav = $('#nav');
  const menuBtn = $('#menuBtn');
  function syncMenu() {
    const open = nav.classList.contains('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', t(open ? 'menuClose' : 'menu'));
  }
  function setMenu(open) {
    nav.classList.toggle('open', open);
    syncMenu();
    if (open) $('a', nav).focus();
  }
  function closeOutside(event) {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menuBtn.contains(event.target))
      setMenu(false);
  }
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  matchMedia('(max-width: 980px)').addEventListener('change', () => setMenu(false));
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  /* Sección activa en la navegación */
  const links = $$('.nav a[href^="#"]');
  const sections = links.map((a) => $(a.hash));
  let sectionFrame = 0;
  let active = -1;
  function scheduleSection() {
    if (sectionFrame) return;
    sectionFrame = requestAnimationFrame(() => {
      sectionFrame = 0;
      updateReading();
      const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
      let next = -1;
      sections.forEach((section, i) => {
        if (bottom || section.getBoundingClientRect().top <= 100) next = i;
      });
      if (next === active) return;
      if (active >= 0) links[active].removeAttribute('aria-current');
      active = next;
      if (active >= 0) links[active].setAttribute('aria-current', 'true');
    });
  }
  addEventListener('scroll', scheduleSection, { passive: true });
  addEventListener('resize', scheduleSection);

  /* Contadores: cuentan una vez al entrar en pantalla */
  const fmt = (n) =>
    new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang, { useGrouping: n >= 10000 ? true : 'min2' }).format(
      n,
    );
  const counters = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        counters.unobserve(en.target);
        run(en.target);
      });
    },
    { threshold: 0.6 },
  );
  function run(el) {
    const end = +el.dataset.count;
    el.dataset.done = '1';
    if (reduce.matches || end < 2) {
      el.textContent = fmt(end);
      return;
    }
    const dur = 1100;
    const t0 = performance.now();
    const step = (now) => {
      const p = reduce.matches ? 1 : Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(end * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $$('[data-count]').forEach((el) => counters.observe(el));

  /* Esquema del homelab: cables dibujados entre nodos y pulsos que viajan hacia Caddy */
  const grid = $('#topo');
  const svg = $('.wires', grid);
  const NS = 'http://www.w3.org/2000/svg';
  const PAIRS = [
    ['t-net', 't-cf'],
    ['t-away', 't-wg'],
    ['t-lan', 't-dns'],
    ['t-cf', 't-core'],
    ['t-wg', 't-core'],
    ['t-dns', 't-core'],
  ];
  let paths = [];
  let dots = [];
  const origins = $$('.origin', grid);
  let selected = -1;
  function syncRoute() {
    origins.forEach((button, lane) => {
      const lit = selected === lane;
      button.setAttribute('aria-pressed', String(lit));
      const via = document.getElementById(PAIRS[lane][1]);
      via.classList.toggle('lit', lit);
      via.classList.toggle('mutedRoute', selected !== -1 && !lit);
    });
    paths.forEach(({ el, lane }) => {
      el.classList.toggle('lit', lane === selected);
      el.classList.toggle('mutedRoute', selected !== -1 && lane !== selected);
    });
    const note = $('#routeNote');
    const message = t(selected === -1 ? 'selectRoute' : 'route' + selected);
    if (note.textContent !== message) note.textContent = message;
  }
  origins.forEach((button, lane) =>
    button.addEventListener('click', () => {
      selected = selected === lane ? -1 : lane;
      syncRoute();
    }),
  );
  function wire() {
    svg.textContent = '';
    const g = grid.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    paths = PAIRS.map(([a, b], i) => {
      const A = document.getElementById(a).getBoundingClientRect();
      const B = document.getElementById(b).getBoundingClientRect();
      let d;
      if (B.left >= A.right - 1) {
        const x1 = A.right - g.left;
        const y1 = A.top + A.height / 2 - g.top;
        const x2 = B.left - g.left;
        const y2 =
          b === 't-core'
            ? Math.min(Math.max(y1, B.top - g.top + 24), B.bottom - g.top - 24)
            : B.top + B.height / 2 - g.top;
        const mx = (x1 + x2) / 2;
        d = `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
      } else {
        const x1 = A.left + A.width / 2 - g.left;
        const y1 = A.bottom - g.top;
        const x2 = Math.min(Math.max(x1, B.left - g.left + 24), B.right - g.left - 24);
        const y2 = B.top - g.top;
        const my = (y1 + y2) / 2;
        d = `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
      }
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
      return { el: p, len: p.getTotalLength(), stage: i < 3 ? 0 : 1, lane: i % 3 };
    });
    dots = paths.map(() => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', '3.2');
      c.style.opacity = '0';
      svg.appendChild(c);
      return c;
    });
    syncRoute();
  }
  let playing = !reduce.matches;
  let visible = false;
  let raf = 0;
  let clock = 0;
  let last = 0;
  const CYCLE = 2600;
  function frame(now) {
    if (last) clock += now - last;
    last = now;
    paths.forEach((p, i) => {
      const offset = p.lane * 0.33;
      let tt = (clock / CYCLE + offset) % 1;
      tt = p.stage === 0 ? tt * 2 : tt * 2 - 1;
      const c = dots[i];
      if ((selected !== -1 && p.lane !== selected) || tt < 0 || tt > 1) {
        c.style.opacity = '0';
        return;
      }
      const pt = p.el.getPointAtLength(tt * p.len);
      c.setAttribute('cx', pt.x.toFixed(1));
      c.setAttribute('cy', pt.y.toFixed(1));
      c.style.opacity = String(Math.sin(tt * Math.PI).toFixed(2));
    });
    raf = requestAnimationFrame(frame);
  }
  function loop() {
    cancelAnimationFrame(raf);
    last = 0;
    if (playing && visible && !document.hidden) raf = requestAnimationFrame(frame);
    else
      dots.forEach((c) => {
        c.style.opacity = '0';
      });
  }
  const flowBtn = $('#flow');
  function syncFlow() {
    flowBtn.setAttribute('aria-pressed', String(!playing));
    flowBtn.setAttribute('aria-label', t(playing ? 'flowPause' : 'flowPlay'));
    flowBtn.classList.toggle('paused', !playing);
  }
  flowBtn.addEventListener('click', () => {
    playing = !playing;
    syncFlow();
    loop();
  });
  reduce.addEventListener('change', () => {
    playing = !reduce.matches;
    syncFlow();
    loop();
  });
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    loop();
  }).observe(grid);
  document.addEventListener('visibilitychange', loop);
  let rt = 0;
  function scheduleWire() {
    cancelAnimationFrame(rt);
    rt = requestAnimationFrame(() => {
      wire();
      loop();
    });
  }
  new ResizeObserver(scheduleWire).observe(grid);
  if (document.fonts) document.fonts.ready.then(scheduleWire);

  /* Retos producidos por el generador de PouchByte. */
  const courses = window.Retos;
  const languages = $$('.languages button');
  const answers = $$('.choices button');
  const nextQuestion = $('#next');
  const rounds = courses.map(() => ({ step: 0, attempts: new Set() }));
  let example = 0;
  function updateSnippet() {
    const { step, attempts } = rounds[example];
    const [code, options, right] = courses[example][step];
    const solved = attempts.has(right);
    const final = step === courses[example].length - 1;
    $('#snippet').textContent = code;
    $('#round').textContent = step + 1 + ' / ' + courses[example].length;
    languages.forEach((b, i) => b.setAttribute('aria-pressed', String(i === example)));
    answers.forEach((b, i) => {
      const picked = attempts.has(i);
      b.textContent = (picked ? (i === right ? '✓ ' : '× ') : '') + options[i];
      b.dataset.mark = !picked ? '' : i === right ? 'yes' : 'no';
      b.setAttribute('aria-disabled', String(solved || picked));
    });
    nextQuestion.hidden = !solved;
    nextQuestion.textContent = t(final ? 'resetRound' : 'nextRound') + (final ? ' ↺' : ' →');
    $('#feedback').textContent = solved ? t(final ? 'finished' : 'hit') : attempts.size ? t('retry') : '';
    $('.byte').classList.toggle('won', solved);
  }
  languages.forEach((button, i) =>
    button.addEventListener('click', () => {
      example = i;
      updateSnippet();
    }),
  );
  answers.forEach((button, i) =>
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      rounds[example].attempts.add(i);
      updateSnippet();
      if (!nextQuestion.hidden) nextQuestion.focus({ preventScroll: true });
    }),
  );
  nextQuestion.addEventListener('click', () => {
    const round = rounds[example];
    round.step = (round.step + 1) % courses[example].length;
    round.attempts.clear();
    updateSnippet();
    answers[0].focus({ preventScroll: true });
  });

  /* Identificadores que devolvió Cleaner.scan, con los mismos doce ficheros temporales. */
  const scans = [
    [7, [0, 1, 2, 3, 4, 5, 6]],
    [30, [1, 2, 3, 4, 6]],
    [90, [2, 6]],
  ];
  const ages = $$('.switchAge button');
  const files = $$('.scanFiles i');
  let ageIndex = 1;
  function updateSpace() {
    const [, matches] = scans[ageIndex];
    ages.forEach((button, i) => {
      button.textContent = scans[i][0] + ' ' + t('days');
      button.setAttribute('aria-pressed', String(i === ageIndex));
    });
    files.forEach((file, i) => file.classList.toggle('found', matches.includes(i)));
    $('#space').textContent = matches.length;
  }
  ages.forEach((button, i) =>
    button.addEventListener('click', () => {
      ageIndex = i;
      updateSpace();
    }),
  );

  /* Copiar el correo */
  const copyBtn = $('#copy');
  const ack = $('.ack');
  let ct = 0;
  copyBtn.addEventListener('click', async () => {
    const mail = $('.addr').textContent.trim();
    try {
      await navigator.clipboard.writeText(mail);
      copyBtn.classList.add('done');
      ack.textContent = t('copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('.addr'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      ack.textContent = t('copyFail');
    }
    clearTimeout(ct);
    ct = setTimeout(() => {
      copyBtn.classList.remove('done');
      ack.textContent = '';
    }, 2200);
  });

  /* El vídeo y la narración comparten la salida de sonido. */
  const audio = $('#voice');
  const video = $('#pvVideo');
  const play = $('#play');
  const watch = $('#watch');
  const seek = $('#seek');
  const phrases = $$('.transcript [data-start]');
  const clockLabel = $('.clock');
  const time = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  let pendingTime = null;
  function syncVoice() {
    renderStory();
    const current = pendingTime ?? audio.currentTime;
    const running = !audio.paused && !audio.ended;
    play.setAttribute('aria-pressed', String(running));
    play.setAttribute('aria-label', t(running ? 'pauseAudio' : 'playLabel'));
    seek.value = String(current);
    const label = time(audio.ended ? Math.round(+seek.max) : current) + ' / ' + time(Math.round(+seek.max));
    clockLabel.textContent = label;
    seek.setAttribute('aria-valuetext', label);
    phrases.forEach((phrase, i) => {
      const next = phrases[i + 1];
      phrase.classList.toggle(
        'current',
        running && current >= +phrase.dataset.start && (!next || current < +next.dataset.start),
      );
    });
  }
  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) seek.max = String(audio.duration);
    if (pendingTime !== null) audio.currentTime = pendingTime;
    pendingTime = null;
    syncVoice();
  });
  seek.addEventListener('input', () => {
    if (audio.readyState) audio.currentTime = +seek.value;
    else {
      const first = pendingTime === null;
      pendingTime = +seek.value;
      if (first) {
        audio.preload = 'metadata';
        audio.load();
      }
    }
    syncVoice();
  });
  for (const event of ['timeupdate', 'seeked', 'play', 'pause', 'ended'])
    audio.addEventListener(event, syncVoice);

  function mediaError(media) {
    media.controls = true;
    $(media === audio ? '#audioError' : '#videoError').hidden = false;
    if (media === audio) {
      tell.hidden = true;
      play.hidden = true;
      $('.scrub').hidden = true;
    } else {
      if (film.open) film.close();
      watch.hidden = true;
      strip.hidden = true;
    }
  }
  async function startMedia(media) {
    try {
      await media.play();
    } catch (error) {
      if (error.name !== 'AbortError') mediaError(media);
    }
  }
  for (const media of [audio, video]) {
    media.addEventListener('error', () => mediaError(media));
    media.addEventListener('playing', () => ($(media === audio ? '#audioError' : '#videoError').hidden = true));
  }
  play.addEventListener('click', () => (audio.paused ? startMedia(audio) : audio.pause()));
  /* Conserva un único reproductor al pasar de la portada al modo cine. */
  const film = $('#film');
  const strip = $('.chapters');
  const chapters = $$('[data-ts]', strip);
  const clip = $('#universeClip');
  const screenBox = $('.screenGroup');
  const roll = $('.filmLine');
  const levels = [
    47, 44, 40, 36, 33, 30, 28, 27, 26, 24, 23, 25, 28, 82, 65, 86, 93, 65, 89, 57, 76, 42, 34, 29, 40, 34, 30,
    29, 28, 26, 25, 23, 22, 22, 23, 71, 86, 75, 60, 90, 80, 87, 36, 85, 74, 76, 97, 89, 46, 37, 50, 88, 51, 88,
    92, 63, 31, 25, 24, 24, 23, 26, 66, 86, 80, 93, 97, 90, 78, 91, 94, 67, 79, 41, 47, 32, 30, 28, 26, 24, 24,
    25, 26, 23, 22, 21, 22, 24, 21, 23, 23, 22, 22, 21, 20, 25, 59, 54, 31, 43, 39, 24, 53, 52, 70, 94, 94, 37,
    98, 100, 87, 84, 71, 76, 74, 96, 68, 68, 74, 77, 82, 80, 91, 86, 93, 79, 79, 70, 41, 30, 29, 18, 41, 94, 68,
    93, 70, 55, 55, 40, 82, 97, 86, 59, 92, 57, 85, 98, 67, 17, 41, 37, 23, 31, 68, 86, 86, 86, 96, 54, 93, 95,
    80, 98, 83, 85, 80, 95, 74, 81, 65, 71, 65, 29, 45, 40, 23, 34, 33, 22, 52, 46, 26, 35, 31, 20, 38, 31, 17,
    18, 14, 13, 10,
  ];
  const envelope = window.PF.pista(levels.map((v, i) => [i / 10, v / 100]));
  const ambience = $('#film .projection');
  const movieBars = levels.map(() => roll.appendChild(document.createElement('b')));
  const frameCounter = $('#frameNo');
  let cinemaFrame = 0;
  let lastTime = 0;
  movieBars.forEach((b, i) => (b.style.height = Math.max(6, levels[i]) + '%'));
  roll.setAttribute('aria-hidden', 'true');
  function paintFilm() {
    const pos = video.currentTime;
    const frame = Math.min(578, Math.floor(pos * 30) + 1);
    frameCounter.textContent = String(frame).padStart(3, '0') + ' / 578';
    const progress = pos / (video.duration || 578 / 30);
    roll.style.setProperty('--pos', progress * 100 + '%');
    const active = chapters.reduce((n, button, i) => (pos >= +button.dataset.ts ? i : n), 0);
    if (strip.dataset.active !== String(active)) {
      strip.dataset.active = String(active);
      chapters.forEach((btn, i) => btn.setAttribute('aria-current', String(active === i)));
    }
    ambience.style.setProperty('--glow', reduce.matches ? 0.18 : 0.08 + envelope(pos) * 0.37);
  }
  function tickCinema() {
    cancelAnimationFrame(cinemaFrame);
    paintFilm();
    if (film.open && !video.paused && !reduce.matches && !document.hidden)
      cinemaFrame = requestAnimationFrame(tickCinema);
  }
  function playFrom(media, position) {
    // WebKit can reset a seek made before the first metadata event.
    media.onloadedmetadata = null;
    if (media.readyState) media.currentTime = position;
    else if (position > 0)
      media.onloadedmetadata = () => {
        media.onloadedmetadata = null;
        media.currentTime = position;
      };
    return media.play();
  }
  let opener = watch;
  function openFilm(position, trigger) {
    if (!film.open) {
      opener = trigger;
      watch.hidden = false;
      ambience.append(video);
      $('.chapterSlot').append(strip);
      video.controls = true;
      film.showModal();
    }
    playFrom(video, position).catch((error) => {
      if (error.name !== 'AbortError' && film.open) mediaError(video);
    });
    tickCinema();
  }
  strip.hidden = false;
  watch.addEventListener('click', () => openFilm(lastTime, watch));
  chapters.forEach((button) => button.addEventListener('click', () => openFilm(+button.dataset.ts, button)));
  film.addEventListener('close', () => {
    lastTime = video.ended ? 0 : video.currentTime;
    video.pause();
    cancelAnimationFrame(cinemaFrame);
    video.controls = false;
    $('.fMedia', screenBox).prepend(video);
    screenBox.append(strip);
    delete strip.dataset.active;
    chapters.forEach((btn) => btn.removeAttribute('aria-current'));
    opener.focus({ preventScroll: true });
  });
  for (const event of ['play', 'pause', 'seeked', 'timeupdate', 'ended'])
    video.addEventListener(event, () => {
      if (film.open) tickCinema();
    });
  document.addEventListener('visibilitychange', () => {
    if (film.open) tickCinema();
  });
  for (const button of $$('[data-open]')) {
    button.addEventListener('click', () => {
      const modal = document.getElementById(button.dataset.open);
      modal.showModal();
      if (modal === $('#universe')) {
        clip.currentTime = 0;
        clip.play().catch(() => {
          clip.controls = true;
        });
      }
    });
  }
  $('#universe').addEventListener('close', () => clip.pause());
  for (const dialog of $$('.theatre')) {
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    });
  }

  /* Tres notas conectadas. */
  const nodes = $$('.graphNodes button');
  let chosen = 0;
  function showNote() {
    nodes.forEach((node, i) => node.setAttribute('aria-pressed', String(i === chosen)));
    $('#note').textContent = t('note' + chosen);
  }
  nodes.forEach((node, i) =>
    node.addEventListener('click', () => {
      chosen = i;
      showNote();
    }),
  );

  /* Una ventana simulada, sin acceso a las ventanas del equipo. */
  const kit = $('.kit');
  const red = $('#red'),
    restart = $('#restart'),
    shift = $('#shift');
  const clickResult = { normal: 1, shift: 2, outside: 3, finder: 2 };
  let state = 0;
  function showKit() {
    $('#kitMsg').textContent = t('kit' + state);
    kit.dataset.mode = String(state);
    restart.hidden = state === 0 || state === 3;
    $('.kitWindow').inert = !restart.hidden;
    shift.disabled = !restart.hidden;
  }
  red.addEventListener('click', (e) => {
    state = e.shiftKey || shift.checked ? clickResult.shift : clickResult.normal;
    showKit();
    restart.focus({ preventScroll: true });
  });
  red.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (red.hasPointerCapture(e.pointerId)) red.releasePointerCapture(e.pointerId);
    window.addEventListener(
      'pointerup',
      (end) => {
        if (end.pointerId !== e.pointerId || red.contains(end.target)) return;
        state = clickResult.outside;
        showKit();
      },
      { once: true },
    );
  });
  $('.dragTest').addEventListener('click', () => {
    state = clickResult.outside;
    showKit();
  });
  shift.addEventListener('change', () => {
    state = 0;
    showKit();
  });
  restart.addEventListener('click', () => {
    state = 0;
    shift.checked = false;
    showKit();
    red.focus({ preventScroll: true });
  });

  /* Fragmentos del mismo montaje, con una única posición de escucha. */
  const samples = $$('.ab audio');
  const selector = $$('.abChoice button');
  const samplePlay = $('.abPlay');
  let currentSample = 0;
  let sampleTime = 0;
  const setSignal = (bars, p) =>
    bars.forEach((bar, i) => bar.classList.toggle('heard', i < Math.round(bars.length * p)));
  const sampleBars = $$('.ab .signal i');
  const waveforms = [
    [
      8, 65, 80, 93, 42, 90, 93, 79, 85, 51, 75, 87, 67, 62, 58, 83, 53, 92, 83, 88, 71, 75, 56, 18, 8, 8, 16,
      87, 58, 91, 53, 50, 26, 65, 96, 81, 42, 86, 17, 100, 75, 15, 8, 8, 10, 42, 68, 85, 75, 95, 46, 92, 91, 77,
      90, 77, 78, 90, 62, 75, 68, 58, 38, 8, 8,
    ],
    [
      95, 62, 59, 65, 44, 99, 81, 55, 69, 54, 89, 91, 45, 72, 63, 71, 86, 57, 56, 60, 47, 89, 71, 54, 65, 46,
      84, 79, 43, 68, 59, 72, 84, 53, 57, 58, 57, 94, 71, 55, 66, 42, 91, 83, 50, 67, 54, 81, 88, 53, 66, 60,
      62, 93, 67, 58, 68, 49, 100, 85, 54, 74, 57, 91, 83,
    ],
    [
      30, 66, 80, 93, 43, 92, 94, 79, 86, 53, 78, 89, 67, 63, 59, 84, 60, 93, 84, 89, 71, 76, 57, 25, 24, 17,
      33, 89, 57, 91, 54, 54, 41, 66, 96, 82, 44, 89, 31, 100, 76, 20, 34, 31, 20, 46, 69, 87, 77, 94, 48, 93,
      90, 80, 89, 77, 79, 89, 67, 75, 68, 60, 41, 33, 21,
    ],
  ];
  let lastWave = -1;
  function showSample() {
    if (lastWave !== currentSample) {
      sampleBars.forEach((bar, i) => (bar.style.height = waveforms[currentSample][i] + '%'));
      lastWave = currentSample;
    }
    const sample = samples[currentSample];
    const active = !sample.paused;
    selector.forEach((el, i) => el.setAttribute('aria-pressed', String(i === currentSample)));
    samplePlay.setAttribute('aria-label', t(active ? 'pauseAB' : 'playAB'));
    samplePlay.setAttribute('aria-pressed', String(active));
    setSignal(sampleBars, sampleTime / 7.35);
    $('.ab time').textContent = time(Math.round(Math.max(0, 7.35 - sampleTime)));
  }
  function sampleFailure() {
    $('#abError').hidden = false;
    showSample();
  }
  async function beginSample() {
    const sample = samples[currentSample];
    $('#abError').hidden = true;
    try {
      await playFrom(sample, sampleTime);
    } catch (e) {
      if (e.name !== 'AbortError') sampleFailure();
    }
  }
  selector.forEach((btn, i) =>
    btn.addEventListener('click', () => {
      const old = samples[currentSample];
      if (currentSample === i && !old.paused) return;
      if (!old.paused) sampleTime = old.currentTime;
      old.pause();
      currentSample = i;
      showSample();
      beginSample();
    }),
  );
  samplePlay.addEventListener('click', () => {
    const sample = samples[currentSample];
    if (sample.paused) beginSample();
    else sample.pause();
  });
  /* Los enlaces son archivos directos si JavaScript no está disponible. */
  const reel = $('#reelPlayer');
  const choose = $$('.playlist a');
  const reelPlay = $('.reelPlay');
  const fileLink = $('#openReel');
  const monitor = $('.monitor');
  let chosenClip = choose[0];
  let playRequest = 0;
  chosenClip.setAttribute('aria-current', 'true');
  reel.controls = false;
  reelPlay.hidden = false;
  function showReelError() {
    if (reel.error) fileLink.hidden = false;
    reel.controls = true;
    reelPlay.hidden = true;
  }
  async function playReel(button) {
    const request = ++playRequest;
    const slug = button.dataset.reel;
    const url = button.getAttribute('href');
    if (button !== chosenClip) {
      reel.pause();
      chosenClip.removeAttribute('aria-current');
      chosenClip = button;
      chosenClip.setAttribute('aria-current', 'true');
      reel.poster = 'tomas/' + slug + '.webp';
      reel.src = url;
      reel.setAttribute('aria-label', $('b', button).textContent);
      reel.setAttribute('aria-describedby', 'ex-' + slug);
      $$('.explain').forEach((item) => (item.hidden = item.id !== 'ex-' + slug));
      fileLink.href = url;
    } else if (reel.ended || !reel.paused) reel.currentTime = 0;
    fileLink.hidden = true;
    reelPlay.hidden = true;
    reel.controls = true;
    try {
      await reel.play();
    } catch (err) {
      if (request === playRequest && err.name !== 'AbortError') showReelError();
    }
  }
  for (const entry of choose) {
    entry.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      playReel(entry);
      const bounds = monitor.getBoundingClientRect();
      if (bounds.top < $('.top').offsetHeight || bounds.bottom > innerHeight)
        monitor.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'instant' : 'smooth' });
    });
  }
  reelPlay.addEventListener('click', () => {
    playReel(chosenClip);
    reel.focus({ preventScroll: true });
  });
  reel.addEventListener('error', showReelError);
  reel.addEventListener('ended', () => {
    reel.controls = false;
    reelPlay.hidden = false;
  });
  reel.addEventListener('playing', () => (fileLink.hidden = true));

  const allPlayers = [audio, video, clip, reel, ...samples];
  for (const item of allPlayers) {
    item.addEventListener('play', () => {
      if (!item.paused)
        allPlayers.forEach((other) => {
          if (item !== other) other.pause();
        });
    });
  }
  for (const sample of samples) {
    sample.addEventListener('error', sampleFailure);
    for (const ev of ['timeupdate', 'playing', 'pause', 'ended']) {
      sample.addEventListener(ev, () => {
        if (sample !== samples[currentSample]) return;
        sampleTime = sample.ended ? 0 : sample.currentTime;
        showSample();
      });
    }
  }
  $('.ab').hidden = false;

  /* La animación de portada usa las curvas locales de PouchFrames.
     Cada escena sigue el reloj de la narración, también al avanzar o volver. */
  const tell = $('.tell');
  const spoken = $('.spoken');
  const signal = $$('.tell i');
  const notebook = $('.notebook');
  const packet = $('.packet');
  const cord = $('#cord');
  const cableLength = cord.getTotalLength();
  const screen = $$('#terminalStory text');
  const steps = [
    ['$ free -h', 'Mem: 6 GB', ''],
    ['$ docker compose ls', '11 stacks', 'debian@homelab'],
    ['$ tail server.log', 'DNS     OK', 'VPN     OK'],
    ['$ ls', 'guia-homelab.md', 'README.md'],
  ];
  const zoom = window.PF?.pista([
    [0, 1, 'salida'],
    [0.7, 1.04],
    [3, 1.04],
    [4, 1],
    [8.4, 1],
    [9, 1.04],
    [10.6, 1],
  ]);
  let onScreen = false,
    storyFrame = 0,
    scene = -1;
  function renderStory() {
    const pos = audio.currentTime;
    const running = !audio.paused && !audio.ended;
    const active = running || (pos > 0 && !audio.ended);
    const index = active ? phrases.reduce((v, s, i) => (pos >= Number(s.dataset.start) ? i : v), 0) : -1;
    if (scene !== index) {
      scene = index;
      notebook.classList.toggle('inStory', active);
      if (active) {
        screen.forEach((node, n) => (node.textContent = steps[index][n]));
        spoken.textContent = phrases[index].textContent;
      }
    }
    spoken.hidden = !active;
    tell.setAttribute('aria-pressed', String(running));
    $('span[data-i]', tell).textContent = t(running ? 'stopTell' : 'tell');
    setSignal(signal, audio.ended ? 0 : pos / Number(seek.max));
    $('time', tell).textContent = time(Math.round(Math.max(0, +seek.max - (audio.ended ? 0 : pos))));
    if (!running || reduce.matches) notebook.style.transform = '';
    updateFrame();
  }
  function storyTick() {
    storyFrame = 0;
    if (!onScreen || document.hidden || audio.paused || reduce.matches) return;
    const seconds = audio.currentTime;
    const point = cord.getPointAtLength(cableLength * ((seconds / 2.1) % 1));
    packet.setAttribute('cx', point.x);
    packet.setAttribute('cy', point.y);
    notebook.style.transform = 'scale(' + (zoom ? zoom(seconds) : 1) + ')';
    storyFrame = requestAnimationFrame(storyTick);
  }
  function updateFrame() {
    cancelAnimationFrame(storyFrame);
    packet.style.opacity = !audio.paused && !reduce.matches ? '1' : '0';
    if (onScreen && !document.hidden && !audio.paused && !reduce.matches)
      storyFrame = requestAnimationFrame(storyTick);
  }
  tell.addEventListener('click', () => (audio.paused ? startMedia(audio) : audio.pause()));
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateFrame();
  }).observe(notebook);
  document.addEventListener('visibilitychange', updateFrame);
  reduce.addEventListener('change', renderStory);
  tell.hidden = false;

  /* Los enlaces directos y el contenido sin JavaScript siguen siendo visibles. */
  const scenes = $$('.block .head, .feature .fMedia, .grid .cMedia, .log li, .lab .topo, .contact h2');
  const entrance = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        entrance.unobserve(target);
        if (!reduce.matches && !target.matches(':focus-within')) target.classList.add('arrive');
      }
    },
    { rootMargin: '0px 0px -3% 0px' },
  );
  scenes.forEach((el) => entrance.observe(el));
  const history = $('.log');
  const stripe = $('.reading');
  const lead = $('.patchLead');
  const leadTrack = window.PF.pista([
    [0, 0, 'salida'],
    [0.56, 0.64],
    [1, 1],
  ]);
  function updateReading() {
    const location = lead.getBoundingClientRect();
    const progressLead = Math.min(1, Math.max(0, (innerHeight - location.top) / (innerHeight * 0.66)));
    lead.style.setProperty('--remaining', reduce.matches ? 0 : 1 - leadTrack(progressLead));
    const height = root.scrollHeight - innerHeight;
    stripe.style.transform = 'scaleX(' + (height > 0 ? Math.min(1, Math.max(0, scrollY / height)) : 0) + ')';
    const bounds = history.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight * 0.8 - bounds.top) / bounds.height));
    history.style.setProperty('--history', reduce.matches ? 1 : progress);
  }

  new ResizeObserver(scheduleSection).observe(document.body);
  applyLang(saved || (LANGS.includes(guess) ? guess : 'es'));
  audio.controls = video.controls = false;
  play.hidden = watch.hidden = false;
  origins.forEach((button) => (button.disabled = false));
})();
