/* Matrix Lynq — l'app su misura: le domande, il piano che ne esce, i toni del gatto e la proposta di ogni settimana.
   Solo regole scritte qui: a parità di risposte il piano è sempre lo stesso. Niente schermate: quelle sono in app.js. */
(function () {
'use strict';
const TUTTI = [0, 1, 2, 3, 4, 5, 6], FERIALI = [1, 2, 3, 4, 5];

// ---- le domande -------------------------------------------------------------
const DOMANDE = [
  { id: 'nome', tipo: 'testo', q: 'Come ti chiami?', gatto: 'Ciao! Io sono il tuo gatto. Tengo d\'occhio la tua fiamma.', ph: 'Il tuo nome', max: 40 },
  { id: 'cosa', tipo: 'piu', max: 2, q: 'Cosa vuoi cambiare per primo?', nota: 'Scegline una o due.', gatto: n => `Piacere, ${n}! Costruiamo l'app intorno a te.`, op: [
    ['corpo', 'dumbbell', 'Rimettermi in forma'], ['calma', 'lotus', 'Avere la mente più calma'], ['crescita', 'book', 'Studiare o crescere nel lavoro'], ['costanza', 'flame', 'Essere più costante'], ['telefono', 'phone', 'Stare meno al telefono'], ['sonno', 'moon', 'Dormire meglio'], ['progetto', 'target', 'Portare avanti un mio progetto']] },
  { id: 'settimana', tipo: 'una', q: 'Com\'è la tua settimana?', gatto: 'Così metto le cose nei giorni giusti.', op: [
    ['fissi', 'clock', 'Lavoro a orari fissi'], ['turni', 'refresh', 'Turni che cambiano'], ['studio', 'book', 'Studio'], ['proprio', 'target', 'Lavoro in proprio'], ['famiglia', 'home', 'Famiglia o casa prima di tutto']] },
  { id: 'energia', tipo: 'una', q: 'Quando hai più energia?', gatto: 'La cosa più difficile la mettiamo lì.', op: [
    ['mattina', 'sun', 'La mattina'], ['pomeriggio', 'spark', 'Il pomeriggio'], ['sera', 'moon', 'La sera'], ['', 'refresh', 'Dipende dai giorni']] },
  { id: 'tempo', tipo: 'una', q: 'Quanto tempo vero hai ogni giorno?', nota: 'Quello che hai davvero, non quello che vorresti.', gatto: 'Meglio poco e tutti i giorni.', op: [
    [10, 'clock', '10 minuti'], [30, 'clock', '30 minuti'], [60, 'clock', 'Un\'ora'], [90, 'clock', 'Più di un\'ora']] },
  { id: 'passato', tipo: 'una', q: 'Le altre volte che hai provato, cos\'è successo?', gatto: 'Puoi dirmelo. Così stavolta è diverso.', op: [
    ['mollo', 'flame', 'Parto forte e poi mollo'], ['dimentico', 'bell', 'Me ne dimentico'], ['tempo', 'clock', 'Mi manca il tempo'], ['colpa', 'heart', 'Se salto un giorno mi sento in colpa e smetto'], ['prima', 'star', 'È la prima volta che ci provo'], ['costante', 'check', 'Sono già costante, voglio di più']] },
  { id: 'ruba', tipo: 'una', q: 'Cosa ti porta via più tempo?', gatto: 'Dimmi chi è il nemico.', op: [
    ['telefono', 'phone', 'Il telefono'], ['rimando', 'clock', 'Rimando sempre'], ['troppo', 'list', 'Troppe cose insieme'], ['imprevisti', 'refresh', 'Gli altri e gli imprevisti']] },
  { id: 'tono', tipo: 'una', q: 'Come vuoi che ti parli?', gatto: 'Scegli tu che gatto sono.', op: [
    ['dolce', 'heart', 'Dolce', '“Manca poco. Ne facciamo una insieme?”'], ['diretto', 'chat', 'Diretto', '“Manca 1 abitudine. Cinque minuti e hai finito.”'], ['severo', 'flame', 'Severo', '“Hai detto che lo facevi. Manca 1 abitudine: falla.”']] },
  { id: 'perche', tipo: 'testo', q: 'Perché lo fai?', nota: 'Una frase tua. Te la ricordo io nei giorni difficili.', gatto: 'Questa è la domanda più importante.', ph: 'Perché...', max: 160, salta: true }
];
const ESEMPI = { corpo: 'Es. Voglio avere fiato per giocare con mio figlio.', calma: 'Es. Voglio smettere di svegliarmi già in ansia.', crescita: 'Es. Voglio un lavoro che ho scelto io.', costanza: 'Es. Voglio potermi fidare di me.', telefono: 'Es. Voglio esserci davvero quando sono con gli altri.', sonno: 'Es. Voglio svegliarmi con la testa libera.', progetto: 'Es. Voglio vivere di qualcosa di mio.' };

// ---- le abitudini: id, icona, nome secondo il tempo, giorni, momento, quanto è difficile ----------------
// t = [10 minuti, 30, un'ora, di più]
const A = {
  allenamento: { icon: 'dumbbell', t: ['5 minuti di esercizi', 'Allenamento 15 min', 'Allenamento 30 min', 'Allenamento 45 min'], g: [1, 3, 5], gt: { 0: TUTTI }, dura: 3 },
  camminata: { icon: 'run', t: ['Camminata 5 min', 'Camminata 10 min', 'Camminata 20 min', 'Camminata 30 min'], g: TUTTI, dura: 1 },
  sano: { icon: 'apple', t: 'Un pasto sano', g: TUTTI, q: '', dura: 1 },
  acqua: { icon: 'drop', t: 'Bere 2 litri d\u2019acqua', g: TUTTI, q: '', dura: 0 },
  medita: { icon: 'lotus', t: ['Respirare 5 min', 'Meditazione 10 min', 'Meditazione 10 min', 'Meditazione 15 min'], g: TUTTI, dura: 2 },
  diario: { icon: 'pen', t: 'Scrivere il diario', g: TUTTI, q: 'sera', dura: 1 },
  profondo: { icon: 'focus', t: ['Studio senza telefono 5 min', 'Lavoro profondo 15 min', 'Lavoro profondo 30 min', 'Lavoro profondo 60 min'], ts: ['Studio senza telefono 5 min', 'Studio 15 min', 'Studio 25 min', 'Studio 50 min'], g: FERIALI, dura: 3 },
  leggere: { icon: 'book', t: ['Leggere 2 pagine', 'Leggere 5 pagine', 'Leggere 10 pagine', 'Leggere 20 pagine'], g: TUTTI, q: 'sera', dura: 1 },
  ripasso: { icon: 'edit', t: ['Ripasso 5 min', 'Ripasso 10 min', 'Ripasso 15 min', 'Ripasso 20 min'], g: FERIALI, dura: 2 },
  sveglia: { icon: 'sun', t: 'Sveglia alla stessa ora', g: FERIALI, q: 'mattina', dura: 2, noTurni: true },
  domani: { icon: 'list', t: 'Preparare la giornata di domani', g: TUTTI, q: 'sera', dura: 0 },
  nosocial: { icon: 'phone', t: 'Niente social al risveglio', g: TUTTI, q: 'mattina', dura: 1 },
  fuori: { icon: 'phone', t: 'Telefono fuori dalla camera', g: TUTTI, q: 'sera', dura: 1 },
  letto: { icon: 'moon', t: 'A letto alla stessa ora', g: TUTTI, q: 'sera', dura: 2, noTurni: true },
  schermi: { icon: 'moon', t: 'Niente schermi prima di dormire', g: TUTTI, q: 'sera', dura: 1 },
  progetto: { icon: 'target', t: ['Il mio progetto 5 min', 'Il mio progetto 15 min', 'Il mio progetto 30 min', 'Il mio progetto 60 min'], g: FERIALI, gt: { 0: TUTTI }, dura: 3 },
  passo: { icon: 'pen', t: 'Scrivere il prossimo passo', g: FERIALI, q: 'sera', dura: 0 },
  parte: { icon: 'money', t: 'Mettere da parte qualcosa', g: TUTTI, q: '', dura: 1 }
};
const COSA = {
  corpo: { ab: ['allenamento', 'acqua', 'camminata', 'sano'], temi: ['corpo', 'costanza'] },
  calma: { ab: ['medita', 'diario', 'camminata', 'schermi'], temi: ['gratitudine', 'mente'] },
  crescita: { ab: ['profondo', 'leggere', 'ripasso', 'domani'], temi: ['crescita', 'disciplina'] },
  costanza: { ab: ['domani', 'allenamento', 'sveglia', 'leggere'], temi: ['costanza', 'disciplina'] },
  telefono: { ab: ['nosocial', 'fuori', 'leggere', 'camminata'], temi: ['tempo', 'disciplina'] },
  sonno: { ab: ['schermi', 'letto', 'fuori', 'leggere'], temi: ['corpo', 'gratitudine'] },
  progetto: { ab: ['progetto', 'passo', 'parte', 'leggere'], temi: ['sogni', 'azione'] }
};
const QUANTE = { 10: 2, 30: 3, 60: 4, 90: 5 }, LIV = { 10: 0, 30: 1, 60: 2, 90: 3 };
const SOGLIA = { mollo: 60, dimentico: 70, tempo: 60, colpa: 50, prima: 60, costante: 75 };

function abitudine(id, r) {
  const a = A[id], l = LIV[r.tempo] ?? 1, corto = r.settimana === 'famiglia' ? Math.max(0, l - 1) : l, t = r.settimana === 'studio' && a.ts ? a.ts : a.t;
  const giorni = (a.gt && a.gt[corto]) || a.g;
  return { k: id, name: Array.isArray(t) ? t[corto] : t, icon: a.icon, days: (r.settimana === 'turni' ? TUTTI : giorni).slice(), when: r.settimana === 'turni' || (r.ruba === 'imprevisti' && a.q === undefined) ? '' : a.q !== undefined ? a.q : r.energia || '' };
}
function elenco(r) { // tutte le idee adatte, dalla più importante
  const cosa = (r.cosa || []).filter(c => COSA[c]), liste = cosa.map(c => COSA[c].ab.slice()), out = [];
  if (r.settimana === 'proprio' && !cosa.includes('progetto')) liste.push(['progetto']);
  if (r.ruba === 'telefono' && !cosa.includes('telefono')) liste.push(['nosocial']);
  for (let i = 0; i < 4; i++) for (const l of liste) if (l[i] && !out.includes(l[i]) && !(r.settimana === 'turni' && A[l[i]].noTurni)) out.push(l[i]);
  for (const x of ['acqua', 'camminata', 'domani', 'leggere', 'diario']) if (!out.includes(x)) out.push(x);
  return out;
}
function piano(r, gia) { // gia = le abitudini che ha già, quando rifà le domande
  const tutte = elenco(r); let n = QUANTE[r.tempo] || 3;
  if (r.passato === 'mollo') n = Math.max(2, n - 1);
  if (r.settimana === 'proprio') { const i = tutte.indexOf('progetto'); if (i > 0) { tutte.splice(i, 1); tutte.unshift('progetto'); } }
  const scelte = tutte.slice(0, n);
  // un'abitudine in più di sicuro: prende il posto di una che non lascia scoperto nessun obiettivo, altrimenti si aggiunge
  const metti = id => { if (scelte.includes(id)) return; for (let i = scelte.length - 1; i > 0; i--) { const resto = scelte.filter((_, j) => j !== i); if ((r.cosa || []).every(c => resto.some(x => COSA[c].ab.includes(x)))) { scelte.splice(i, 1); break; } } scelte.push(id); };
  for (const c of r.cosa || []) if (!scelte.some(x => COSA[c].ab.includes(x))) metti(COSA[c].ab.find(x => tutte.includes(x)));
  if (r.ruba === 'telefono' && !scelte.includes('fuori')) metti('nosocial');
  let soglia = SOGLIA[r.passato] || 70; if (n === 2 && soglia <= 60) soglia = 50; // con due abitudini ne basta una
  const m = r.settimana === 'turni' ? '' : r.energia, notif = { quote: true, quoteTime: m === 'mattina' ? '07:00' : m === 'sera' ? '09:00' : '08:00', nudge: true, nudgeTime: m === 'mattina' ? '12:30' : m === 'sera' ? '18:30' : '15:30', streak: true, streakTime: r.passato === 'dimentico' ? '20:00' : m === 'sera' ? '21:30' : '21:00', late: r.tono !== 'dolce' || r.passato === 'dimentico' };
  const ab = scelte.map(id => abitudine(id, r)); if (!ab.some(a => a.days.includes(0)) || !ab.some(a => a.days.includes(6))) ab[ab.length - 1].days = TUTTI.slice(); // qualcosa di piccolo anche nel weekend
  const xg = TUTTI.map(g => ab.filter(a => a.days.includes(g)).length), max = Math.max(...xg);
  return { abitudini: ab, soglia, notif, temi: [...new Set((r.cosa || []).flatMap(c => (COSA[c] || { temi: [] }).temi))], semplice: r.ruba === 'troppo', subito: r.ruba === 'rimando', focus: r.ruba === 'telefono' || (r.cosa || []).includes('telefono'), gia: gia ? gia.length : 0, leggeri: ['tempo', 'colpa'].includes(r.passato) || r.ruba === 'imprevisti' ? 3 : 2, consigli: r.passato === 'prima', bastano: Math.ceil(max * soglia / 100 - 1e-9), su: max };
}
// perché il piano è così, con le parole delle risposte
function motivi(r, p) {
  const M = [], t = { 10: '10 minuti', 30: '30 minuti', 60: 'un\'ora', 90: 'più di un\'ora' }[r.tempo];
  if (p.gia) M.push(['clock', p.gia > p.abitudini.length ? `Hai ${t} al giorno: adesso segui ${p.gia} abitudini, ne basterebbero ${p.abitudini.length}. Puoi metterne da parte qualcuna.` : `Hai ${t} al giorno: ${p.abitudini.length} abitudini in tutto vanno bene.`]);
  else M.push(['clock', r.passato === 'mollo' ? `Hai ${t} e di solito parti forte: cominciamo con ${p.abitudini.length} cose. Tra una settimana ne aggiungiamo una.` : `Hai ${t} al giorno: bastano ${p.abitudini.length} cose.`]);
  if (p.gia) M.push(['flame', p.soglia === 50 ? 'La fiamma si accende con metà delle abitudini del giorno.' : `La fiamma si accende con il ${p.soglia}% delle abitudini del giorno.`]);
  else M.push(['flame', { colpa: `La fiamma si accende con ${p.bastano} su ${p.su}. Un giorno storto non rovina niente.`, costante: `Sei già costante: per la fiamma ne servono ${p.bastano} su ${p.su}.` }[r.passato] || `La fiamma si accende con ${p.bastano} su ${p.su}.`]);
  if (r.settimana === 'turni') M.push(['refresh', 'Hai i turni: niente orari fissi, le fai quando puoi.']);
  else if (r.energia) { const d = p.abitudini.filter(a => a.when === r.energia && A[a.k].dura > 1).sort((a, b) => A[b.k].dura - A[a.k].dura)[0]; if (d) M.push(['sun', `“${d.name}” è la cosa più impegnativa: ${{ mattina: 'la mattina', pomeriggio: 'il pomeriggio', sera: 'la sera' }[r.energia]}, quando hai più energia.`]); }
  if (r.passato === 'dimentico') M.push(['bell', 'Ti ricordo io: tre promemoria al giorno, il primo alle ' + p.notif.quoteTime + '.']);
  if (r.ruba === 'rimando') M.push(['play', 'Se rimandi, ti propongo di cominciare con 5 minuti.']);
  if (r.ruba === 'troppo') M.push(['home', 'La Home resta corta: solo quello che serve oggi.']);
  if (p.leggeri === 3) M.push(['heart', 'Nelle giornate no hai il giorno leggero: fino a 3 volte a settimana.']);
  return M;
}

// ---- come parla il gatto ---------------------------------------------------------
// c = { n: '2 abitudini', m: 'manca/mancano', gg: '5 giorni', cur, best, su }
const TONI = {
  dolce: {
    cheer: c => c.cur ? [`${c.gg} di fila, che bello. Oggi ti ${c.m} ${c.n}: con calma.`, `Ne facciamo una insieme? Ti ${c.m} ${c.n}.`, `Va bene anche piano. Ti ${c.m} ${c.n}.`] : [`Cominciamo piano? Ti ${c.m} ${c.n}.`, `Sono qui con te. ${c.N} e la fiamma si accende.`],
    meta: c => [`Bello, hai cominciato. Ancora ${c.n} e la fiamma si accende.`, `Vedi che ce la fai? Ancora ${c.n}.`],
    worried: c => [`La fiamma è bassa, ma siamo in tempo. Ti ${c.m} ${c.n}.`, `Una cosa piccola prima di dormire? Ti ${c.m} ${c.n}.`],
    sad: c => ['Ieri è andata così, e va bene. Oggi ricominciamo insieme.', `Un giorno saltato non cancella quello che hai fatto. Ti ${c.m} ${c.n}.`],
    happy: c => ['Fiamma accesa. Sono fiero di te.', `${c.gg} di fila. Goditela, te la meriti.`, 'Fatto. Adesso riposati un po\'.'],
    tutto: () => ['Tutto fatto. Vieni qui che ti faccio le fusa.', 'Giornata perfetta. Che bravura.'],
    push: ['La tua fiamma ti aspetta. Basta poco.', 'Hai ancora tempo. Una cosa sola, con calma.', 'Come va? Se ti va, chiudiamo la giornata insieme.', 'Anche cinque minuti contano.', 'Io sono qui. Ne facciamo una?']
  },
  severo: {
    cheer: c => c.cur ? [`${c.gg} di fila e vuoi fermarti adesso? Ti ${c.m} ${c.n}.`, `Meno pensieri. Ti ${c.m} ${c.n}: vai.`, `Il te di domani guarda cosa fai oggi. Ti ${c.m} ${c.n}.`] : [`Hai detto che cambiavi. Ti ${c.m} ${c.n}: comincia.`, `Domani non esiste. ${c.N}, adesso.`],
    meta: c => [`Non basta. Ancora ${c.n}.`, `Bene, ma non hai finito. Ancora ${c.n}.`],
    worried: c => [`Hai detto che lo facevi. Ti ${c.m} ${c.n}: ${c.uno ? 'falla' : 'falle'}.`, `${c.gg} buttati per pigrizia? No. ${c.N}, adesso.`],
    sad: c => [`La serie si è spenta. Niente drammi e niente scuse: ${c.n}, adesso.`, `Il tuo record è ${c.best}. Riprenditelo: si comincia con ${c.n}.`],
    happy: c => ['Fatto. Era il minimo, e l\'hai fatto.', `${c.gg} di fila. Non ti sedere.`, 'Fiamma accesa. Domani alla stessa ora.'],
    tutto: () => ['Tutto fatto. Così si fa.', 'Nessuna scusa oggi. Rispetto.'],
    push: ['La serie sta per spegnersi. Alzati.', 'Hai preso un impegno. Mantienilo.', 'Niente scuse: cinque minuti, adesso.', 'Lo avevi detto tu. Fallo.', 'Chi vuoi essere domani? Dimostralo stasera.']
  }
};
function dice(tono, mood, c) { const T = TONI[tono]; if (!T) return null; const k = mood === 'happy' && c.tutto ? 'tutto' : mood === 'cheer' && !c.cur && c.fatte ? 'meta' : mood; return T[k] ? T[k](c) : null; }

// i primi giorni, per chi non l'ha mai fatto: una spiegazione alla volta
const CONSIGLI = ['Tocca il cerchio accanto a un\'abitudine quando l\'hai fatta. Tutto parte da lì.', 'La fiamma si accende anche se non fai tutto: guarda quante ne servono sotto al gatto.', 'L\'orologio accanto a un\'abitudine fa partire un timer. Io sto con te finché non finisce.', 'Giornata storta? Usa il giorno leggero: ne bastano poche e la fiamma resta accesa.', 'La sera scrivi due righe nel diario. Tra un mese rileggerle ti farà effetto.'];

// ---- la proposta di ogni settimana -------------------------------------------------
// d = { abitudini: [{ id, name, when, days, k, s, c, ore: {mattina,pomeriggio,sera} }] sugli ultimi 14 giorni, r: risposte, no: { chiave: quante volte rifiutata } }
const MOM = { mattina: 'alla mattina', pomeriggio: 'al pomeriggio', sera: 'alla sera' };
const accorcia = n => { const x = n.match(/(\d+)( min| minuti| pagine)/); if (!x) return null; const v = +x[1], pag = x[2] === ' pagine', g = Math.max(pag ? 2 : 5, Math.round(v / 2)); return g < v ? n.replace(x[0], g + x[2]) : null; };
function proposta(d) {
  const hs = d.abitudini.filter(h => h.s >= 3), no = d.no || {}, libera = k => (no[k] || 0) < 2; if (!hs.length) return null;
  const tot = hs.reduce((a, h) => a + h.s, 0), pct = hs.reduce((a, h) => a + h.c, 0) / tot, peggio = hs.slice().sort((a, b) => a.c / a.s - b.c / b.s)[0], pp = peggio.c / peggio.s;
  if (pp <= 0.2) {
    const corta = accorcia(peggio.name);
    if (corta && libera('corta:' + peggio.id)) return { k: 'corta:' + peggio.id, tipo: 'corta', id: peggio.id, nome: corta, testo: `“${peggio.name}” non sta partendo. La facciamo più piccola: “${corta}”?`, si: 'Sì, più piccola' };
    if (d.abitudini.length > 2 && libera('togli:' + peggio.id)) return { k: 'togli:' + peggio.id, tipo: 'togli', id: peggio.id, testo: `“${peggio.name}” in questi giorni non entra. La mettiamo da parte per ora?`, si: 'Sì, mettila da parte' };
  }
  if (pct < 0.5 && d.abitudini.length > 2 && libera('togli:' + peggio.id)) return { k: 'togli:' + peggio.id, tipo: 'togli', id: peggio.id, testo: `Forse sono troppe. Mettiamo da parte “${peggio.name}” e teniamo vive le altre?`, si: 'Sì, meno e meglio' };
  for (const h of hs) {
    const o = h.ore || {}, n = (o.mattina || 0) + (o.pomeriggio || 0) + (o.sera || 0), top = Object.keys(MOM).sort((a, b) => (o[b] || 0) - (o[a] || 0))[0];
    if (n >= 5 && (o[top] || 0) / n >= 0.7 && h.when && h.when !== top && libera('sposta:' + h.id)) return { k: 'sposta:' + h.id, tipo: 'sposta', id: h.id, quando: top, testo: `“${h.name}” la fai quasi sempre ${{ mattina: 'di mattina', pomeriggio: 'di pomeriggio', sera: 'di sera' }[top]}. La sposto ${MOM[top]}?`, si: 'Sì, spostala' };
  }
  if (pct >= 0.85 && d.abitudini.length < 7 && d.r) {
    const id = elenco(d.r).find(x => !d.abitudini.some(h => h.k === x || h.name === abitudine(x, d.r).name) && libera('nuova:' + x));
    if (id) { const a = abitudine(id, d.r); return { k: 'nuova:' + id, tipo: 'nuova', ab: a, testo: `Stai andando forte. Aggiungiamo “${a.name}”?`, si: 'Sì, aggiungila' }; }
  }
  return null;
}
window.MLMisura = { DOMANDE, ESEMPI, A, COSA, piano, motivi, abitudine, dice, TONI, CONSIGLI, proposta };
})();
