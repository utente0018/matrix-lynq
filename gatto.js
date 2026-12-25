// Il gatto di Matrix Lynq: è il gatto 3D di Autolynq, adattato (dalla 1.6).
// Il modello sta in gatto3d.js (un file solo, senza internet); qui si decide dove sta e cosa fa.
// Ce n'è uno solo e si sposta: Home, pagina Serie, benvenuto, festa. Così la Home può ridisegnarsi
// a ogni spunta senza che lui riparta da capo.
// Umori: hello (saluta), cheer (fa il tifo), happy (tiene in braccio la fiamma), party (esulta),
// worried (ripara la fiamma che trema), sad (serie spenta), sleep (giorno di riposo),
// focus (timer: seduto con gli occhiali da sole).
// Se il 3D non parte, resta la foto dello stesso gatto (cartella gatto/).
(function () {
  'use strict';
  const LABEL = { hello: 'Il gatto ti saluta', cheer: 'Il gatto fa il tifo per te', happy: 'Il gatto tiene in braccio la fiamma accesa', party: 'Il gatto fa festa', worried: 'Il gatto ripara la fiamma che trema', sad: 'Il gatto è triste: la serie si è spenta', sleep: 'Il gatto dorme: oggi è riposo', focus: 'Il gatto resta con te, con gli occhiali da sole' };
  // arrivo: cosa fa quando cambia umore; base: come resta; giro: cosa fa ogni tanto; posa: per chi ha "riduci movimento"
  const UMORI = {
    hello: { arrivo: 'saluta', base: 'riposo', giro: ['figo', 'saluta', 'pensa'], posa: ['saluta', 0.7] },
    cheer: { arrivo: 'tifo', base: 'riposo', giro: ['tifo', 'figo', 'saluta'], posa: ['tifo', 0.4] },
    happy: { arrivo: 'coccola', base: 'abbraccia', fiamma: true, giro: ['figo', 'coccola'], posa: ['abbraccia', 1.6] },
    party: { arrivo: 'esulta', base: 'abbraccia', fiamma: true, giro: ['figo', 'esulta', 'coccola'], posa: ['esulta', 0.75] },
    worried: { arrivo: 'protegge', base: 'protegge', fiamma: true, giro: [], posa: ['protegge', 4.6] },
    sad: { arrivo: 'triste', base: 'triste', giro: [], posa: ['triste', 2] },
    sleep: { arrivo: 'dorme', base: 'dorme', giro: [], posa: ['dorme', 2] },
    focus: { arrivo: 'studia', base: 'studia', giro: [], posa: ['studia', 2] }
  };
  const script = document.currentScript, versione = script && (script.src.split('?')[1] || '');
  const fermo = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // com'è il gatto adesso (lo decide app.js): eta 0 cucciolo .. 1 grande, stadio, leggenda, su = premi indossati
  let aspetto = { eta: 1, stadio: '', leggenda: false, su: {} };
  const firma = a => [a.eta.toFixed(3), a.leggenda ? 1 : 0, a.su.testa || '', a.su.viso || '', a.su.collo || ''].join(',');
  // nell'app iPhone la foto ferma è quella del suo gatto (la scatta() l'app stessa); altrimenti quella della sua età
  const foto = (m, su) => `gatto/${aspetto.stadio}${m}.webp`;
  // days = giorni di fila, sulla medaglia; su = premi da provare al posto di quelli indossati
  function svg(mood, days = 0, su = null) {
    const m = UMORI[mood] ? mood : 'hello';
    const mia = !su && window.MLFoto && String(window.MLFoto).split('|')[0] === firma(aspetto), f = foto(m);
    return `<span class="cat cat--${m}" data-umore="${m}" data-giorni="${days}"${su ? ` data-su="${su.testa || ''},${su.viso || ''},${su.collo || ''}"` : ''} role="img" aria-label="${LABEL[m]}"><img src="${mia ? `mio/app-${m}.png?${encodeURIComponent(window.MLFoto)}` : f}"${mia ? ` onerror="this.onerror=null;this.src='${f}'"` : ''} alt="" width="420" height="574" draggable="false"></span>`;
  }

  let g = null, casa = null, qui = null, umore = '', giro = 0, stato = 'attesa', primo = true, prove = 0, tela = null, tocchi = 0, vestito = '', bloccato = false, anima = 0;

  // i colori della fiamma arrivano dal CSS (cambiano con il livello)
  const px = document.createElement('canvas'); px.width = px.height = 1; const cx = px.getContext('2d', { willReadFrequently: true });
  const rgb = v => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#ff8a26'; cx.fillStyle = v; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3).map(x => x / 255); };
  const colori = () => { const s = getComputedStyle(document.documentElement); return [1, 2, 3, 4, 5].map(i => rgb(s.getPropertyValue('--fire-' + i).trim())); };

  // il posto più in vista: la festa, poi il timer, poi una finestra, poi la pagina
  const posto = () => document.querySelector('.ignite:not(.out) .cat') || document.querySelector('.sess .cat') || document.querySelector('#modal-root .cat') || document.querySelector('#main .cat');

  // quello che indossa nel posto dov'è adesso (in una prova può essere diverso)
  const addosso = p => { const d = p && p.dataset.su; if (d == null) return aspetto; const [testa, viso, collo] = d.split(','); return { ...aspetto, su: { testa, viso, collo } }; };
  const abito = p => ({ giorni: +p.dataset.giorni || 0, ...addosso(p) });
  function sistema() {
    if (!g || bloccato) return;
    const p = posto();
    if (!p) { if (casa.isConnected) casa.remove(); qui = null; return; }
    const m = p.dataset.umore, u = UMORI[m], nuovo = p !== qui, cambia = m !== umore;
    const ab = abito(p), v = JSON.stringify(ab) + document.documentElement.dataset.tier;
    if (!nuovo && !cambia) { if (v !== vestito && !anima) { vestito = v; g.vesti({ ...ab, colori: colori() }); g.ridisegna(); } return; }
    vestito = v; qui = p; p.append(casa); p.classList.add('ha-3d');
    if (!anima) g.vesti({ ...ab, colori: colori() });
    const festa = !!p.closest('.ignite');
    g.casa(festa ? 'esulta' : u.base, !!u.fiamma);
    if (fermo()) { g.istante(u.posa[0], u.posa[1], { fiamma: !!u.fiamma }); umore = m; return; }
    if (primo) { g.fai('entra', u.arrivo); primo = false; }
    else if (cambia) g.fai(festa ? 'esulta' : u.arrivo);
    umore = m; g.ridisegna();
  }

  function spegni() {
    if (g) { try { g.spegni(); } catch (e) {} }
    if (casa) casa.remove();
    document.querySelectorAll('.cat.ha-3d').forEach(c => c.classList.remove('ha-3d'));
    g = casa = qui = null; umore = ''; stato = 'spento';
  }

  async function accendi() {
    if (stato === 'accendo' || g || !posto()) return;
    stato = 'accendo';
    try {
      if (!window.MLGatto3D) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'gatto3d.js' + (versione ? '?' + versione : ''); s.onload = ok; s.onerror = no; document.head.append(s); });
      const p = posto(); if (!p) { stato = 'attesa'; return; }
      casa = document.createElement('span'); casa.className = 'cat-3d'; casa.setAttribute('aria-hidden', 'true');
      const canvas = document.createElement('canvas'), tocco = document.createElement('span'); tocco.className = 'cat-tocco'; tela = canvas; casa.append(canvas, tocco); p.append(casa);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); spegni(); if (prove++ < 4) setTimeout(() => { if (!document.hidden) accendi(); }, 600); });
      g = await window.MLGatto3D(canvas, { tocco, strati: innerWidth < 700 ? 14 : 18, carezza: () => window.MLCat.accarezza() });
      stato = 'acceso'; qui = null; sistema();
    } catch (e) { console.warn('Il gatto 3D non è partito, resta la foto.', e); spegni(); stato = 'rotto'; }
  }

  const guarda = () => { if (g) sistema(); else if (stato === 'attesa' && document.readyState !== 'loading') accendi(); };
  function avvia() {
    const o = new MutationObserver(guarda);
    ['main', 'modal-root'].forEach(id => { const el = document.getElementById(id); if (el) o.observe(el, { childList: true }); });
    o.observe(document.body, { childList: true });
    // prima l'app, poi il gatto: i suoi calcoli non devono rallentare l'apertura
    setTimeout(accendi, 800);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !g && stato === 'spento') accendi(); });
    // chi trascina il gatto per girarlo non lo sta accarezzando
    document.addEventListener('click', e => { if (g && g.trascinato && e.target.closest && e.target.closest('.cat')) { e.preventDefault(); e.stopPropagation(); } }, true);
    setInterval(() => {
      if (!g || !qui || bloccato || document.hidden || fermo()) return;
      const u = UMORI[umore]; if (!u || !u.giro.length || g.gesto !== u.base) return;
      g.fai(u.giro[giro++ % u.giro.length]);
    }, 10000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();

  window.MLCat = {
    svg, guarda, moods: Object.keys(UMORI),
    // una carezza sì e una no si mette gli occhiali da sole (mai quando è triste, dorme o ripara la fiamma)
    accarezza() { if (!g || !qui || bloccato || fermo() || g.gesto === 'ride' || g.gesto === 'figo') return; g.fai(UMORI[umore] && UMORI[umore].giro.length && tocchi++ % 2 ? 'figo' : 'ride'); },
    bravo() { if (g && qui && !bloccato && !fermo() && g.gesto !== 'esulta') g.fai('bravo'); },
    // l'app dice com'è cresciuto e cosa indossa
    veste(a) { aspetto = a; if (g) sistema(); },
    get aspetto() { return aspetto; }, firma: () => firma(aspetto), colori,
    // cresce davanti a te: dalle proporzioni di prima a quelle nuove
    cresci(da, dopo = 900) {
      if (!g || !qui || fermo()) return; const a = aspetto.eta, ab = { ...abito(qui), colori: colori() }, id = ++anima; g.vesti({ ...ab, eta: da });
      let t0 = 0; const passo = t => { if (id !== anima || !g) return; t0 = t0 || t + dopo; const u = Math.max(0, Math.min(1, (t - t0) / 1500)), e = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 9) : 1; g.vesti({ ...ab, eta: da + (a - da) * e }); if (u < 1) requestAnimationFrame(passo); else { anima = 0; vestito = ''; sistema(); } }; requestAnimationFrame(passo);
    },
    // foto e video: mentre qualcuno usa il gatto, la pagina non gli dà ordini
    blocca(v) { bloccato = v; if (!v) { qui = null; vestito = ''; sistema(); } },
    vestito: () => qui ? { ...abito(qui), colori: colori() } : null,
    libero: () => !!(g && qui && !bloccato && !anima && !document.hidden && stato === 'acceso' && (UMORI[umore] || {}).base === g.gesto),
    get tela() { return tela; },
    get motore() { return g; }, get stato() { return stato; }
  };
})();
