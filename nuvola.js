/* Matrix Lynq — account e salvataggio online.
   L'app salva sempre prima sul dispositivo: qui si tiene allineata la copia online.
   I dati sono divisi in parti (base, log, task, diario per anno), ognuna con una versione.
   Se due dispositivi cambiano cose diverse si tengono entrambe: vedi unisci3(). */
(function () {
'use strict';
const C = window.ML_CONF || {}, BASE = String(C.url || '').replace(/\/+$/, ''), CHIAVE = C.chiave || '';
const attiva = !!(BASE && CHIAVE), K_ACC = 'matrixlynq:accesso', K_META = 'matrixlynq:nuvola', K_PKCE = 'matrixlynq:pkce';
const leggi = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const scrivi = (k, v) => { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); };

// ---- confronto e unione -------------------------------------------------
const oggetto = x => !!x && typeof x === 'object' && !Array.isArray(x);
const canon = x => Array.isArray(x) ? `[${x.map(canon).join()}]` : oggetto(x) ? `{${Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join()}}` : JSON.stringify(x === undefined ? null : x);
const uguali = (a, b) => a === b || (a !== undefined && b !== undefined && canon(a) === canon(b));
const chiaveDi = (via, l) => l.every(x => oggetto(x) && x.id != null) ? x => String(x.id) : via === 'perche' ? x => String(x.t) : null;
function testi(b, m, t) { // stessa pagina di diario scritta da due parti: si tengono tutti e due i testi
  if (m.includes(t)) return m; if (t.includes(m)) return t;
  return `${t}\n\n${m}`;
}
// b = com'era all'ultimo allineamento, m = qui, t = online
function unisci3(b, m, t, via = '') {
  if (uguali(m, t)) return m;
  if (uguali(b, m)) return t;
  if (uguali(b, t)) return m;
  if (m === undefined) return t;   // una modifica vince su una cancellazione
  if (t === undefined) return m;
  if (oggetto(m) && oggetto(t)) {
    const o = {}, B = oggetto(b) ? b : {};
    for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = unisci3(B[k], m[k], t[k], via ? `${via}.${k}` : k); if (v !== undefined) o[k] = v; }
    return o;
  }
  if (Array.isArray(m) && Array.isArray(t)) {
    const B = Array.isArray(b) ? b : [], foglia = via.split('.').pop();
    if (foglia === 'favs' || foglia === 'habitIds') return [...t.filter(x => m.includes(x) || !B.includes(x)), ...m.filter(x => !t.includes(x) && !B.includes(x))];
    const id = chiaveDi(foglia, [...m, ...t]);
    if (id) {
      const mm = new Map(m.map(x => [id(x), x])), tt = new Map(t.map(x => [id(x), x])), bb = new Map(B.map(x => [id(x), x]));
      const mosso = canon(m.map(id).filter(i => bb.has(i))) !== canon(B.map(id).filter(i => mm.has(i)));
      const out = [];
      for (const i of new Set(mosso ? [...mm.keys(), ...tt.keys()] : [...tt.keys(), ...mm.keys()])) { const v = unisci3(bb.get(i), mm.get(i), tt.get(i), `${via}.${i}`); if (v !== undefined) out.push(v); }
      return out;
    }
    return m;
  }
  if (typeof m === 'number' && typeof t === 'number') {
    if (/(^|\.)updatedAt$/.test(via)) return Math.max(m, t);
    if (/^(ore|focus)\./.test(via)) return typeof b === 'number' ? Math.max(0, m + t - b) : Math.max(m, t); // contatori: si sommano le aggiunte
  }
  if (typeof m === 'string' && typeof t === 'string' && /^\d{4}-\d\d-\d\d\.(thoughts|day|good|tomorrow)$/.test(via)) return testi(b, m, t);
  return m;
}

// ---- lo storico diviso in parti -------------------------------------------
const SOLO_QUI = ['v', 'sess', 'tocco', 'basta'];  // restano su questo dispositivo
function dividi(S) {
  S = JSON.parse(JSON.stringify(S));
  const p = { base: {}, log: S.log || {}, task: { tasks: S.tasks || [] } };
  for (const k of Object.keys(S)) if (!SOLO_QUI.includes(k) && !['log', 'tasks', 'journal'].includes(k)) p.base[k] = S[k];
  for (const [g, e] of Object.entries(S.journal || {})) if (/^20[2-9]\d-/.test(g)) (p['diario-' + g.slice(0, 4)] ||= {})[g] = e;
  return p;
}
function ricomponi(p, S) {
  const o = {}; for (const k of SOLO_QUI) if (S && S[k] !== undefined) o[k] = S[k];
  Object.assign(o, p.base, { log: p.log || {}, tasks: (p.task && p.task.tasks) || [], journal: {} });
  for (const k of Object.keys(p)) if (k.startsWith('diario-')) Object.assign(o.journal, p[k]);
  return o;
}

// ---- rete ------------------------------------------------------------------
class Errore extends Error { constructor(codice, stato) { super(codice); this.codice = codice; this.stato = stato; } }
async function chiama(via, { metodo = 'GET', corpo, token } = {}) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000); let r, d = null;
  try {
    r = await fetch(BASE + via, { method: metodo, signal: stop.signal, cache: 'no-store', referrerPolicy: 'no-referrer', headers: { apikey: CHIAVE, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(corpo !== undefined ? { 'Content-Type': 'application/json' } : {}) }, body: corpo !== undefined ? JSON.stringify(corpo) : undefined });
    const x = await r.text(); try { d = x ? JSON.parse(x) : null; } catch (e) {}
  } catch (e) { throw new Errore('rete', 0); } finally { clearTimeout(t); }
  if (!r.ok) throw new Errore((d && (d.error_code || d.code || d.error)) || `http_${r.status}`, r.status);
  return d;
}

// ---- accesso -----------------------------------------------------------------
let ascolta = () => {};
const accesso = () => leggi(K_ACC);
function tieni(d) {
  if (!d || !d.access_token) return null;
  const s = { at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000, uid: d.user && d.user.id, email: (d.user && d.user.email) || '', con: ((d.user && d.user.app_metadata && d.user.app_metadata.providers) || []) };
  const p = accesso(); if (!s.uid && p) { s.uid = p.uid; s.email = p.email; s.con = p.con; }
  scrivi(K_ACC, s); return s;
}
let rinnovo = null;
async function sessione(forza) {
  const s = accesso(); if (!s || s.scaduta) return null;
  if (!forza && s.exp - Date.now() > 60000) return s;
  return rinnovo ||= (async () => {
    const fai = async () => {
      const p = accesso(); if (!p || p.scaduta) return null;
      if (p.at !== s.at && p.exp - Date.now() > 60000) return p; // l'ha già rinnovata un'altra scheda
      try { return tieni(await chiama('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: p.rt } })); }
      catch (e) {
        if (e.stato === 400 || e.stato === 401 || e.stato === 403 || e.stato === 404) { const q = accesso(); if (q && q.rt !== p.rt) return q; scrivi(K_ACC, { ...p, at: '', rt: '', scaduta: true }); ascolta('scaduta'); return null; }
        throw e;
      }
    };
    return navigator.locks ? navigator.locks.request('matrixlynq:rinnovo', fai) : fai();
  })().finally(() => { rinnovo = null; });
}
async function conToken(via, o = {}) {
  let s = await sessione(); if (!s) throw new Errore('fuori', 401);
  try { return await chiama(via, { ...o, token: s.at }); }
  catch (e) { if (e.stato !== 401) throw e; s = await sessione(true); if (!s) throw new Errore('fuori', 401); return chiama(via, { ...o, token: s.at }); }
}
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pkce() { const v = b64(crypto.getRandomValues(new Uint8Array(48))); scrivi(K_PKCE, { v, t: Date.now() }); return b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); }
const pulita = e => String(e || '').trim().toLowerCase();
const auth = {
  // torna 'dentro' oppure 'codice' (è partita l'email con il codice)
  async registra(email, password) {
    const d = await chiama('/auth/v1/signup', { metodo: 'POST', corpo: { email: pulita(email), password } });
    if (d && d.access_token) { tieni(d); return 'dentro'; }
    const u = (d && d.user) || d; if (u && Array.isArray(u.identities) && !u.identities.length) throw new Errore('user_already_exists', 422);
    return 'codice';
  },
  async entra(email, password) { return tieni(await chiama('/auth/v1/token?grant_type=password', { metodo: 'POST', corpo: { email: pulita(email), password } })); },
  async codice(tipo, email, codice) { return tieni(await chiama('/auth/v1/verify', { metodo: 'POST', corpo: { type: tipo, email: pulita(email), token: String(codice).replace(/\D/g, '') } })); },
  rimanda: email => chiama('/auth/v1/resend', { metodo: 'POST', corpo: { type: 'signup', email: pulita(email) } }),
  dimenticata: email => chiama('/auth/v1/recover', { metodo: 'POST', corpo: { email: pulita(email) } }),
  nuovaPassword: password => conToken('/auth/v1/user', { metodo: 'PUT', corpo: { password } }),
  async indirizzo(chi, ritorno) { return `${BASE}/auth/v1/authorize?${new URLSearchParams({ provider: chi, redirect_to: ritorno, code_challenge: await pkce(), code_challenge_method: 's256' })}`; },
  async collega(chi, ritorno) { const d = await conToken(`/auth/v1/user/identities/authorize?${new URLSearchParams({ provider: chi, redirect_to: ritorno, code_challenge: await pkce(), code_challenge_method: 's256', skip_http_redirect: 'true' })}`); return d.url; },
  // dopo Google o Apple si torna qui con un codice, che vale solo insieme al segreto salvato su questo dispositivo
  async ritorno(url) {
    const q = new URL(url).searchParams, h = new URLSearchParams(new URL(url).hash.slice(1)), err = q.get('error_code') || q.get('error') || h.get('error_code') || h.get('error');
    if (err) { scrivi(K_PKCE, null); throw new Errore(err, 400); }
    const c = q.get('code'), p = leggi(K_PKCE); if (!c) return null;
    scrivi(K_PKCE, null); if (!p || Date.now() - p.t > 15 * 6e4) throw new Errore('flow_state_expired', 400);
    return tieni(await chiama('/auth/v1/token?grant_type=pkce', { metodo: 'POST', corpo: { auth_code: c, code_verifier: p.v } }));
  },
  async esci() { const s = accesso(); try { if (s && s.at) await chiama('/auth/v1/logout?scope=local', { metodo: 'POST', token: s.at }); } catch (e) {} scrivi(K_ACC, null); scrivi(K_META, null); },
  async elimina() { await conToken('/rest/v1/rpc/elimina_account', { metodo: 'POST', corpo: {} }); scrivi(K_ACC, null); scrivi(K_META, null); }
};

// ---- sincronizzazione ----------------------------------------------------------
// casa = { prendi(): storico di adesso, metti(storico), vuoto(): storico vuoto, nuovo(): true se qui c'è solo il piano appena fatto }
let casa = null, giro = null, ancora = false, stato = { quando: 0, errore: '' };
const daSalvare = () => { const s = accesso(), m = leggi(K_META); if (!s || !casa) return false; if (!m || m.uid !== s.uid) return true; const p = dividi(casa.prendi()); return Object.keys(p).some(k => !uguali(p[k], m.b[k]) && !(m.b[k] === undefined && canon(p[k]) === '{}')); };
async function unGiro() {
  const s = await sessione(); if (!s) return 'fuori';
  let m = leggi(K_META), primo = !m || m.uid !== s.uid; const altro = !!m && m.uid !== s.uid;
  if (primo) m = { uid: s.uid, v: {}, b: {} };
  for (let prova = 0; prova < 6; prova++) {
    const online = await conToken('/rest/v1/dati?select=parte,versione') || [];
    if (primo && altro && !online.length) casa.metti(casa.vuoto(), true); // dati di un'altra persona: qui non si mischiano
    // online sono spariti dati che c'erano: l'account è stato eliminato da un altro dispositivo?
    if (Object.keys(m.v).some(k => !online.some(r => r.parte === k))) { if (!await sessione(true)) return 'fuori'; m = { uid: s.uid, v: {}, b: {} }; }
    const nuove = online.filter(r => r.versione !== m.v[r.parte]).map(r => r.parte);
    if (nuove.length) {
      const righe = await conToken(`/rest/v1/dati?select=parte,dati,versione&parte=in.(${nuove.join()})`) || [];
      const prendiTutto = primo && (altro || casa.nuovo()), qui = casa.prendi(), mie = prendiTutto ? {} : dividi(qui), prima = canon(dividi(qui));
      for (const r of righe) { mie[r.parte] = prendiTutto ? r.dati : primo ? unisci3(undefined, r.dati, mie[r.parte]) : unisci3(m.b[r.parte], mie[r.parte], r.dati); m.b[r.parte] = r.dati; m.v[r.parte] = r.versione; }
      const S = ricomponi(mie, qui); if (canon(dividi(S)) !== prima) casa.metti(S, primo);
      scrivi(K_META, m);
    }
    primo = false;
    let scontro = false; const mie = dividi(casa.prendi());
    for (const k of Object.keys(mie)) {
      if (uguali(mie[k], m.b[k]) || (m.b[k] === undefined && canon(mie[k]) === '{}')) continue;
      const v = await conToken('/rest/v1/rpc/salva', { metodo: 'POST', corpo: { p_parte: k, p_dati: mie[k], p_versione: m.v[k] || 0 } });
      if (v == null) { scontro = true; break; }
      m.v[k] = v; m.b[k] = mie[k]; scrivi(K_META, m);
    }
    // un anno di diario svuotato del tutto: online resta la parte, vuota
    for (const k of Object.keys(m.b)) if (!scontro && !(k in mie) && canon(m.b[k]) !== '{}') { const v = await conToken('/rest/v1/rpc/salva', { metodo: 'POST', corpo: { p_parte: k, p_dati: {}, p_versione: m.v[k] } }); if (v == null) scontro = true; else { m.v[k] = v; m.b[k] = {}; scrivi(K_META, m); } }
    if (!scontro) { scrivi(K_META, m); return 'ok'; }
  }
  throw new Errore('occupato', 409);
}
function sincronizza() {
  if (!attiva || !casa || !accesso()) return Promise.resolve('fuori');
  if (giro) { ancora = true; return giro; }
  const fai = () => navigator.locks ? navigator.locks.request('matrixlynq:giro', unGiro) : unGiro();
  return giro = fai().then(r => { if (r === 'ok') stato = { quando: Date.now(), errore: '' }; return r; }, e => { stato = { ...stato, errore: e.codice || 'errore' }; if (!e.codice) console.error('nuvola', e); return stato.errore; })
    .finally(() => { giro = null; ascolta('stato'); if (ancora) { ancora = false; setTimeout(sincronizza, 50); } });
}

window.MLNuvola = { attiva, conf: C, accesso, auth, sincronizza, daSalvare, stato: () => stato, avvia(c, su) { casa = c; ascolta = su || ascolta; }, dividi, ricomponi, unisci3, uguali };
})();
