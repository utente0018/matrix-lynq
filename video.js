// Il video da condividere (dalla 2.2): 1080x1920, 8 secondi, senza musica (la sceglie chi lo pubblica).
// Si disegna un fotogramma alla volta: cielo, gatto vero, nebbia, numero. Così è fluido anche se il telefono è lento.
// Nell'app iPhone ogni fotogramma va a Video.swift, che lo scrive nel file e apre Condividi.
(function () {
  'use strict';
  const W = 1080, H = 1920, FPS = 30, DURATA = 8, SCOPPIO = 2.3;
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), piano = x => 1 - Math.pow(1 - lim(x), 3);
  const elastico = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + Math.pow(2, -9 * x) * Math.sin((x * 9 - 0.75) * 2.0944);
  const immagine = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const dallaPagina = v => { const m = /url\(["']?([^"')]+)/.exec(getComputedStyle(document.documentElement).getPropertyValue(v)); return m && new URL(m[1], location.href.split('#')[0]).href; };
  const LETTERE = '-apple-system, "SF Pro Display", system-ui, sans-serif';
  const posta = m => window.webkit.messageHandlers.lynqVideo.postMessage(m);
  let corso = null;

  // o: { n, etichetta, titolo, etaDa, giorni }; manda(canvas, i, tot) riceve ogni fotogramma
  async function disegna(o, canvas, manda, vivo) {
    const gatto = window.MLCat, g = gatto.motore, ab = gatto.vestito() || { ...gatto.aspetto, giorni: o.giorni, colori: gatto.colori() };
    const [cielo, nebbia] = await Promise.all([immagine(dallaPagina('--cielo')), immagine(dallaPagina('--nebbia'))]);
    canvas.width = W; canvas.height = H; const x = canvas.getContext('2d', { alpha: false }), foglia = gatto.tela;
    // stesse proporzioni della Home: la scena è larga 2,05 volte il posto del gatto
    const base = 1790, B = W * 1.422 / 2.05, terra = base - B * 0.3016 + B * 0.0812, alto = B * 1.5544, GH = Math.round(alto * 1.55), GW = 1000, q = 3.72 * 1.55;
    const f = g.film({ w: GW, h: GH, quadro: { alto: q, largo: 1, y: 1.6 - 1.86 + q / 2 } });
    const oro = x.createLinearGradient(0, 230, 0, 480); oro.addColorStop(0, '#fff3cf'); oro.addColorStop(0.5, '#ffd06a'); oro.addColorStop(1, '#f39a1f');
    const velo = x.createLinearGradient(0, 0, 0, 760); velo.addColorStop(0, 'rgba(0,0,0,.86)'); velo.addColorStop(0.62, 'rgba(0,0,0,.50)'); velo.addColorStop(1, 'rgba(0,0,0,0)');
    const sotto = x.createLinearGradient(0, H - 420, 0, H); sotto.addColorStop(0, 'rgba(0,0,0,0)'); sotto.addColorStop(0.62, 'rgba(0,0,0,.92)'); sotto.addColorStop(1, '#000');
    let r = 11; const caso = () => (r = r * 16807 % 2147483647) / 2147483647;
    const pezzi = Array.from({ length: 90 }, () => ({ a: caso() * Math.PI * 2, v: 520 + caso() * 1150, g: caso() * 7, s: 9 + caso() * 17, c: ['#ffd06a', '#fff0c4', '#f39a1f', '#ffffff'][caso() * 4 | 0], l: 1.5 + caso() * 1.5 }));
    const stelle = Array.from({ length: 34 }, () => [caso() * W, 40 + caso() * 820, 1 + caso() * 2.2, caso() * 6.3, 1.5 + caso() * 3]);
    const testo = (t, y, p, col, peso, al = 1, largo = W - 130) => { x.font = `${peso} ${p}px ${LETTERE}`; const m = x.measureText(t).width; if (m > largo) x.font = `${peso} ${Math.floor(p * largo / m)}px ${LETTERE}`; x.globalAlpha = al; x.fillStyle = col; x.fillText(t, W / 2, y); x.globalAlpha = 1; };
    const tot = DURATA * FPS, cosa = [[0, 'entra', 'riposo'], [SCOPPIO - 0.28, 'esulta', 'abbraccia']]; let k = 0;
    f.casa('riposo', false); g.vesti({ ...ab, giorni: o.giorni, ...(o.etaDa != null ? { eta: o.etaDa, leggenda: false, su: {} } : {}) });
    try {
      for (let i = 0; i < tot; i++) {
        if (!vivo()) return false;
        const t = i / FPS, dopo = t - SCOPPIO;
        if (k < cosa.length && t >= cosa[k][0]) { if (k) f.casa('abbraccia', true); f.fai(cosa[k][1], cosa[k][2]); k++; }
        if (o.etaDa != null && dopo > -0.1 && dopo < 1.7) { const u = lim(dopo / 1.4), e = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 9) : 1; g.vesti({ ...ab, giorni: o.giorni, eta: o.etaDa + (ab.eta - o.etaDa) * e }); }
        f.passo(1 / FPS);
        // la camera si avvicina piano; un colpetto quando scoppia
        const z = 1.0 + 0.085 * piano(t / DURATA) + (dopo > 0 ? 0.025 * Math.exp(-dopo * 5) : 0), CX = W / 2, CY = 1330;
        x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const strato = (im, zz, dx) => { const w = W * 1.422, h = w * im.height / im.width; x.setTransform(zz, 0, 0, zz, CX - CX * zz + dx, CY - CY * zz); x.drawImage(im, CX - w / 2, base - h, w, h); };
        strato(cielo, 1 + (z - 1) * 0.55, 0);
        x.setTransform(1, 0, 0, 1, 0, 0); for (const [sx, sy, sr, sf, sv] of stelle) { x.globalAlpha = 0.25 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * sv + sf), 3); x.fillStyle = '#fff'; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill(); } x.globalAlpha = 1;
        x.setTransform(z, 0, 0, z, CX - CX * z, CY - CY * z); x.drawImage(foglia, 0, 0, foglia.width, foglia.height, CX - GW / 2, terra - GH, GW, GH);
        strato(nebbia, 1 + (z - 1) * 1.35, 14 * Math.sin(t * 0.7));
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.fillStyle = velo; x.fillRect(0, 0, W, 760); x.fillStyle = sotto; x.fillRect(0, H - 420, W, 420);
        // scoppio di luce e coriandoli d'oro
        if (dopo > 0 && dopo < 0.7) { const a = 0.34 * Math.pow(1 - dopo / 0.7, 2), l = x.createRadialGradient(CX, 1050, 30, CX, 1050, 900); l.addColorStop(0, `rgba(255,226,150,${a})`); l.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H); }
        if (dopo > 0) for (const p of pezzi) { if (dopo > p.l) continue; const e = 1 - Math.exp(-dopo * 2.2); x.save(); x.translate(CX + Math.cos(p.a) * p.v * e * 0.62, 1060 + Math.sin(p.a) * p.v * e * 0.62 + 210 * dopo * dopo); x.rotate(p.g + dopo * (3 + p.g)); x.scale(1, Math.cos(dopo * 7 + p.g)); x.globalAlpha = lim((p.l - dopo) * 2.5); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); x.restore(); } x.globalAlpha = 1;
        // il numero conta fino ad arrivare, poi fa un salto
        x.textAlign = 'center'; x.textBaseline = 'alphabetic'; try { x.letterSpacing = '-4px'; } catch (e) {}
        const conta = piano((t - 0.7) / (SCOPPIO - 0.8)), num = Math.round(o.n * conta), appare = lim((t - 0.5) / 0.4);
        // l'alone è un disegno a parte: con l'ombra del testo Safari lo mette nel posto sbagliato
        { const al = appare * (dopo > 0 ? 0.30 + 0.25 * Math.exp(-dopo * 3) : 0.16), l = x.createRadialGradient(0, 0, 10, 0, 0, 330); l.addColorStop(0, `rgba(255,176,60,${al})`); l.addColorStop(0.5, `rgba(255,150,40,${al * 0.35})`); l.addColorStop(1, 'rgba(255,140,30,0)'); x.save(); x.translate(W / 2, 390); x.scale(1.25, 0.8); x.fillStyle = l; x.fillRect(-340, -340, 680, 680); x.restore(); }
        const sc = dopo > 0 ? 0.72 + 0.28 * elastico(dopo / 0.8) : 0.90; x.save(); x.translate(W / 2, 400); x.scale(sc, sc); x.translate(-W / 2, -400); testo(String(num), 490, 290, oro, 800, appare); x.restore();
        try { x.letterSpacing = '-1px'; } catch (e) {}
        x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 18; testo(o.etichetta, 566, 58, '#ffffff', 600, appare);
        if (dopo > 0.12) { const a = piano((dopo - 0.12) / 0.5); testo(o.titolo, 224 + 24 * (1 - a), 64, '#ffe3a0', 700, a); }
        x.shadowBlur = 0; if (t > 1.2) testo('Matrix Lynq', 1822, 42, 'rgba(255,255,255,.72)', 600, lim((t - 1.2) / 0.6));
        // all'inizio esce dal nero
        if (t < 0.35) { x.fillStyle = `rgba(0,0,0,${1 - t / 0.35})`; x.fillRect(0, 0, W, H); }
        await manda(canvas, i, tot);
      }
      return true;
    } finally { f.fine(); g.vesti(ab); }
  }

  function chiudi() { if (corso) corso.vivo = false; const el = document.querySelector('.video'); if (el) el.remove(); document.body.classList.remove('no-scroll'); }
  async function crea(o) {
    if (corso) return; const io = corso = { vivo: true }, el = document.createElement('div'); el.className = 'video'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Video da condividere');
    el.innerHTML = '<canvas></canvas><div class="video-t"><p role="status">Preparo il video</p><span class="bar" aria-hidden="true"><i style="--v:0"></i></span></div><div class="video-b"><button type="button" class="btn ghost largo" data-v="no">Annulla</button></div>';
    document.body.append(el); document.body.classList.add('no-scroll');
    const p = el.querySelector('p'), barra = el.querySelector('i'), tasti = el.querySelector('.video-b'); let pronto = false;
    el.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === 'si') posta({ f: 'condividi' }); else { io.vivo = false; if (!pronto) posta({ f: 'annulla' }).catch(() => {}); chiudi(); } });
    const visibile = window.MLCat; visibile.blocca(true);
    try {
      await posta({ f: 'inizio', w: W, h: H, fps: FPS, nome: o.nome });
      const ok = await disegna(o, el.querySelector('canvas'), async (c, i, tot) => {
        await posta({ f: 'foto', d: c.toDataURL('image/jpeg', 0.9).slice(23) });
        if (i % 3 === 0) { barra.style.setProperty('--v', (i / tot).toFixed(3)); p.textContent = `Preparo il video: ${Math.round(i / tot * 100)}%`; }
      }, () => io.vivo);
      if (!ok) return;
      await posta({ f: 'fine' }); pronto = true; el.classList.add('pronto'); p.textContent = 'Il video è pronto. Aggiungi tu la musica quando lo pubblichi.';
      tasti.innerHTML = '<button type="button" class="btn gold largo" data-v="si">Condividi o salva</button><button type="button" class="btn ghost largo" data-v="no">Chiudi</button>'; posta({ f: 'condividi' });
    } catch (e) { console.warn('Video non riuscito', e); if (io.vivo) { p.textContent = 'Il video non è riuscito. Tieni l\'app aperta e riprova.'; tasti.innerHTML = '<button type="button" class="btn largo" data-v="no">Chiudi</button>'; } posta({ f: 'annulla' }).catch(() => {}); }
    finally { visibile.blocca(false); if (corso === io) corso = null; }
  }
  // c'è solo dove l'app sa salvare il video
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lynqVideo) window.MLVideo = { crea, get attivo() { return !!corso; } };
  window.MLVideoProva = disegna;
})();
