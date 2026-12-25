/* =========================================================
   Matrix Lynq — tutte le funzioni dell'app
   I dati restano nel browser di questo dispositivo (localStorage).
   ========================================================= */
'use strict';
(() => {

// ---------------------------------------------------------
// Strumenti
// ---------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const pct = v => v == null ? '—' : Math.round(v * 100) + '%';
const clip = (s, n) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// date (sempre in ora locale)
const p2 = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const daysBetween = (a, b) => Math.round((parseKey(dkey(b)) - parseKey(dkey(a))) / 864e5); // b - a
const addMonths = (d, n) => { const x = new Date(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const WD = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const WD1 = ['D', 'L', 'M', 'M', 'G', 'V', 'S'];
const WDF = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmtLong = d => `${cap(WDF[d.getDay()])} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
const fmtDate = d => `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
const fmtShort = d => `${d.getDate()} ${MESI[d.getMonth()].slice(0, 3)}`;
const relDay = k => { if (!k) return ''; const n = daysBetween(parseKey(k), today0()); return n === 0 ? 'oggi' : n === 1 ? 'ieri' : n < 7 ? `${n} giorni fa` : fmtShort(parseKey(k)); };
const ALL = [0, 1, 2, 3, 4, 5, 6], FERIALI = [1, 2, 3, 4, 5], WEEKEND = [0, 6], WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const daysLabel = days => sameSet(days, ALL) ? 'Ogni giorno' : sameSet(days, FERIALI) ? 'Giorni feriali' : sameSet(days, WEEKEND) ? 'Weekend' : WEEK_ORDER.filter(d => days.includes(d)).map(d => WD[d]).join(', ');

// ---------------------------------------------------------
// Icone (disegnate a mano, tratto sottile)
// ---------------------------------------------------------
const P = {
  home: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.5 1.5L8 4.5M3.5 12l1.5 1.5L8 10.5M3.5 18l1.5 1.5L8 16.5"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  journal: '<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 7h7M8 11h7M8 15h4"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  chart: '<path d="M4 19V5M4 19h16"/><path d="m7 15 4-4 3 3 5-6"/>',
  chat: '<path d="M5 18.5V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8z"/><path d="M9 9h6M9 12h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M3.8 7.3l2.3 1.3M17.9 15.4l2.3 1.3M3.8 16.7l2.3-1.3M17.9 8.6l2.3-1.3"/>',
  dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevL: '<path d="m15 5-7 7 7 7"/>',
  chevR: '<path d="m9 5 7 7-7 7"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  flame: '<path d="M12 21c-3.5 0-6-2.4-6-5.6 0-3.6 3-5.4 3.5-9.4 2.2 1.3 3.5 3.4 3.6 5.2 1-.6 1.7-1.8 1.9-3.2 2 1.6 3 4.2 3 7.2 0 3.4-2.5 5.8-6 5.8z"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/>',
  restore: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  brain: '<path d="M12 5a3 3 0 0 0-5.8 1A3 3 0 0 0 4 9.5a3 3 0 0 0 1 5.4A3 3 0 0 0 9 19a3 3 0 0 0 3-1.5M12 5a3 3 0 0 1 5.8 1A3 3 0 0 1 20 9.5a3 3 0 0 1-1 5.4A3 3 0 0 1 15 19a3 3 0 0 1-3-1.5M12 5v12.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  quote: '<path d="M10 7H6.5A1.5 1.5 0 0 0 5 8.5V12h4.5v.5c0 2.2-1.2 3.8-3.5 4.5M19 7h-3.5A1.5 1.5 0 0 0 14 8.5V12h4.5v.5c0 2.2-1.2 3.8-3.5 4.5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  // icone delle abitudini
  sun: '<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/><circle cx="12" cy="12" r="3.5"/>',
  lotus: '<path d="M12 19c-4 0-7-2-8-5 3 0 5 1 8 5zM12 19c4 0 7-2 8-5-3 0-5 1-8 5zM12 19c-2-3-2-8 0-12 2 4 2 9 0 12z"/>',
  dumbbell: '<path d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12"/>',
  run: '<circle cx="15" cy="4.5" r="1.7"/><path d="M6 20.5l3.5-5 3 2V21M5 11.5l3-3.5 4.5 1 2 3.5 3.5 1M12.5 9l-2.5 5"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  apple: '<path d="M12 7.5c-2-2-7-1.5-7 4 0 4 3 8.5 5 8.5 1 0 1.3-.6 2-.6s1 .6 2 .6c2 0 5-4.5 5-8.5 0-5.5-5-6-7-4z"/><path d="M12 7.5c0-2 1-3.5 3-4.5"/>',
  focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 1h13v-3"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="m4 4 16 16"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  video: '<rect x="3.5" y="6.5" width="11.5" height="11" rx="2.5"/><path d="m15 10.8 5.5-3v8.4l-5.5-3"/>',
  shield: '<path d="M12 3.5 5.500 6v5.200c0 4.300 2.700 7.600 6.500 9.300 3.800-1.700 6.500-5 6.500-9.300V6L12 3.500Z"/><path d="M9.800 11.500v-1a2.200 2.200 0 0 1 4.400 0v1M9 11.500h6v4H9z"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>',
  left: '<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500V12l3 2"/>',
  refresh: '<path d="M19.500 12a7.500 7.500 0 0 1-13 5.100M4.500 12a7.500 7.500 0 0 1 13-5.100"/><path d="M17.800 3.500v3.600h-3.600M6.200 20.500v-3.600h3.600"/>',
  cloud: '<path d="M7 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700-.8A4.400 4.400 0 0 1 17 18.500Z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  // icone aggiunte nella 1.9
  alarm: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 1.5M4.5 5.5 7 3.5M19.5 5.5 17 3.5"/>',
  bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l3.5-7h6L18 16M9.5 9l3.5 7 2.5-7-1-3H17M8 6.500h3"/>',
  cup: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10h1.500a2.5 2.5 0 0 1 0 5H17M9 2.500V5M13 2.500V5"/>',
  pill: '<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m9.2 9.2 5.6 5.6"/>',
  shower: '<path d="M4.5 21V6.500a3.7 3.7 0 0 1 7.5 0V8"/><path d="M8 11.500a4 4 0 0 1 8 0zM9 15v1.500M12 15v3M15 15v1.500M9 19.500v.5M15 19.500v.5"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  camera: '<rect x="3" y="6.5" width="12" height="11" rx="2"/><path d="m15 11 6-3.500v9L15 13"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c3.2 3 3.2 14 0 17M12 3.500c-3.2 3-3.2 14 0 17"/>',
  paw: '<path d="M12 12c-2.8 0-5 2.6-5 5 0 1.7 1.2 2.5 2.5 2.5 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c1.3 0 2.5-.8 2.5-2.5 0-2.4-2.2-5-5-5z"/><circle cx="5.2" cy="11.5" r="1.6"/><circle cx="9.3" cy="6.8" r="1.7"/><circle cx="14.7" cy="6.8" r="1.7"/><circle cx="18.8" cy="11.5" r="1.6"/>',
  house: '<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 10v10h12V10M10 20v-5h4v5"/>',
  leaf: '<path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15z"/><path d="M4 21c1.5-5.5 5-9 10-11.5"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0M15.5 5.200a3.2 3.2 0 0 1 0 5.600M17.5 14.500A6 6 0 0 1 21 20"/>',
  nosmoke: '<path d="M3 13.500h13v3.500H3zM19.5 13.500V17M16.5 10c0-2 3-1.5 3-4.500M4 4l16 16"/>',
  timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.500l2 1.500M9.5 3h5M12 3v3.5"/>',
  chevD: '<path d="m5 9 7 7 7-7"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  feather: '<path d="M4 20 15 9M7 17v-4C7 7.5 12 4 20 4c0 8-3.5 13-9 13z"/>'
};
const HABIT_ICONS = ['sun', 'lotus', 'dumbbell', 'run', 'drop', 'apple', 'focus', 'book', 'pen', 'phone', 'moon', 'heart', 'money', 'music', 'star', 'target', 'spark', 'brain', 'alarm', 'bike', 'cup', 'pill', 'shower', 'code', 'camera', 'globe', 'paw', 'house', 'leaf', 'people', 'nosmoke', 'chat'];
const ICON_NAME = { sun: 'sole', lotus: 'meditazione', dumbbell: 'pesi', run: 'corsa', drop: 'acqua', apple: 'cibo', focus: 'concentrazione', book: 'libro', pen: 'penna', phone: 'telefono spento', moon: 'luna', heart: 'cuore', money: 'soldi', music: 'musica', star: 'stella', target: 'bersaglio', spark: 'scintilla', brain: 'mente', alarm: 'sveglia', bike: 'bici', cup: 'tazza', pill: 'pillola', shower: 'doccia', code: 'codice', camera: 'video', globe: 'mondo', paw: 'zampa', house: 'casa', leaf: 'foglia', people: 'persone', nosmoke: 'non fumare', chat: 'messaggi' };
// icona automatica: dal nome dell'abitudine. Vince la prima parola riconosciuta; le parole generiche (seconda lista) solo se non c'è altro
const ICON_WORDS = [
  ['dumbbell', 'palestr|allena|workout|pes[oi](?![a-z])|flession|addominal|plank|squat|trazion|crossfit|gym|muscol|calisthen'],
  ['run', 'corsa|correre|corro|cammin|passeggi|passi(?![a-z])|jogging|running|tapis|maraton'],
  ['bike', 'bici|ciclis|cyclette|spinning|pedal'],
  ['lotus', 'medit|respir|yoga|mindful|stretching|pilates|allungament|rilass'],
  ['drop', 'acqua|idrat|litr[oi]'],
  ['cup', 'caffe|colazion|tisana|te verde'],
  ['apple', 'mangi|frutt|verdur|diet|pranz|cen[ae](?![a-z])|cucin|insalat|protein|zuccher|digiun|calori|dolci|past[oi](?![a-z])|cibo|spuntin'],
  ['pill', 'vitamin|integrator|medicin|pillol|creatin|farmac|omega|magnesio|pastigli'],
  ['shower', 'docci|lavar|denti|skincare|viso|crema|barba|igiene'],
  ['globe', 'ingles|spagnol|frances|tedesc|lingu|duolingo|giappones|cines[ei]|vocabol'],
  ['book', 'legg(?!er[oai](?![a-z]))|libr|pagin|esam|ripass|compit|capitol|univers'],
  ['pen', 'diario|journal|appunt'],
  ['code', 'programma(?:re|zion)|codic|coding|python|sito(?![a-z])|app(?![a-z])'],
  ['chat', 'telefonar|chiamar|chiama(?![a-z])|messagg|e-?mail|rispond'],
  ['phone', 'social|telefon|instagram|tiktok|scroll|schermo|cellular|notifich'],
  ['people', 'famigli|mamma|papa(?![a-z])|figli|genitor|nonn[aoi]|fidanzat|ragazza|moglie|marito|amic'],
  ['camera', 'video|reel|contenut|foto|montaggi|youtube'],
  ['moon', 'dormi|sonno|a letto|nanna|coricar'],
  ['alarm', 'svegli|alzar|puntual'],
  ['money', 'risparm|soldi|spes[ae](?![a-z])|budget|invest|denar|bollett|da parte'],
  ['music', 'music|chitarr|pianofort|cantare|canto|suonar|violin'],
  ['heart', 'gratitud|grat[oa](?![a-z])|grazie|ringrazi|gentil|amore|volontari|pregar|preghier'],
  ['house', 'puli[rtz]|casa(?![a-z])|rifare il letto|riordin|ordine|lavatric|piatti|stanza'],
  ['leaf', 'natur|piante|giardin|aria aperta|orto(?![a-z])'],
  ['paw', 'cane(?![a-z])|gatt[oa]|cuccio|animal'],
  ['nosmoke', 'fum(?!ett)|sigarett|svap'],
  ['brain', 'memori|scacchi|terapia|psicolog|imparar'],
  ['target', 'obiettiv|traguard|pianific|agenda|organizz'],
  ['focus', 'concentr|focus|deep work|profondo|produttiv'],
  ['sun', 'sole(?![a-z])']
];
const ICON_WORDS_2 = [['drop', 'bere(?![a-z])|bevi'], ['book', 'studi|lezion|corso(?![a-z])'], ['pen', 'scriv'], ['focus', 'lavor|progett'], ['dumbbell', 'esercizi|sport'], ['sun', 'mattin'], ['moon', 'sera(?![a-z])|serale']];
const piano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
function autoIcon(name) {
  const t = piano(name);
  for (const list of [ICON_WORDS, ICON_WORDS_2]) {
    let best = null, at = 1e9;
    for (const [ic, w] of list) { const m = new RegExp(`(?:^|[^a-z])(?:${w})`).exec(t); if (m && m.index < at) { at = m.index; best = ic; } }
    if (best) return best;
  }
  return null;
}
// durata scritta nel nome: "Leggere 20 minuti", "Lavoro profondo 90 min", "mezz'ora di corsa"
function minutiDa(name) {
  const t = piano(name); let m;
  if ((m = /(\d{1,3})\s*(?:min|m(?![a-z])|')/.exec(t))) return Math.min(180, +m[1]);
  if ((m = /(\d)\s*or[ae](?![a-z])/.exec(t))) return Math.min(180, +m[1] * 60);
  if (/mezz'?\s*ora/.test(t)) return 30;
  if (/(?:^|[^a-z])un'?\s*ora(?![a-z])/.test(t)) return 60;
  return 0;
}
const icon = name => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.star}</svg>`;
const CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';

// umore
const MOODS = ['', 'Pessima', 'Pesante', 'Così così', 'Buona', 'Spaziale'];
const MOOD_COL = ['', 'var(--mood-1)', 'var(--mood-2)', 'var(--mood-3)', 'var(--mood-4)', 'var(--mood-5)'];
const face = (lvl, cls = '') => {
  const mouth = { 1: 'M8.5 16.6q3.5-3.2 7 0', 2: 'M8.6 16.1q3.4-1.6 6.8 0', 3: 'M8.7 15.5h6.6', 4: 'M8.5 14.6q3.5 2.4 7 0', 5: 'M8 13.8q4 4.6 8 0z' }[lvl] || 'M8.7 15.5h6.6';
  return `<svg class="face ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r=".9" fill="currentColor" stroke="none"/><path d="${mouth}"${lvl === 5 ? ' fill="currentColor" fill-opacity=".25"' : ''}/></svg>`;
};

// ---------------------------------------------------------
// Dati
// ---------------------------------------------------------
const STORE = 'matrixlynq:v1';
const VERSIONE = '3.0';
const HORIZONS = [
  { id: '1m', label: '1 mese', months: 1, where: 'Es. Mi alleno 3 volte a settimana senza saltare. Ho finito il libro che ho iniziato.', how: 'Es. Più costante: mi sveglio senza rimandare la sveglia e chiudo la giornata con il diario.' },
  { id: '3m', label: '3 mesi', months: 3, where: 'Es. Ho perso 4 kg. Ho lanciato la prima versione del mio progetto.', how: 'Es. Concentrato: ogni mattina lavoro senza distrazioni.' },
  { id: '6m', label: '6 mesi', months: 6, where: 'Es. Il progetto porta le prime entrate. Corro 10 km.', how: 'Es. Sicuro di me, parlo con chiunque senza paura.' },
  { id: '1a', label: '1 anno', months: 12, where: 'Es. Ho un\'entrata stabile, vivo da solo, ho le giornate organizzate come voglio io.', how: 'Es. Calmo sotto pressione, in forma, una persona di cui gli altri si fidano.' },
  { id: '5a', label: '5 anni', months: 60, where: 'Es. Guido un\'azienda solida con un piccolo team. Ho una casa mia e tempo per le persone che amo.', how: 'Es. Un leader generoso, sano, che mantiene sempre la parola.' }
];
const HZ = Object.fromEntries(HORIZONS.map(h => [h.id, h]));
const WHEN = { '': 'In qualsiasi momento', mattina: 'Mattina', pomeriggio: 'Pomeriggio', sera: 'Sera' };
const WHEN_ORDER = { mattina: 0, '': 1, pomeriggio: 2, sera: 3 };
const PRI = ['Bassa', 'Normale', 'Alta', 'Urgente'];
const SUGGEST = [
  { name: 'Sveglia alle 6:30', icon: 'sun', days: FERIALI, when: 'mattina' },
  { name: 'Meditazione 10 min', icon: 'lotus', days: ALL, when: 'mattina' },
  { name: 'Allenamento', icon: 'dumbbell', days: [1, 3, 5], when: 'pomeriggio' },
  { name: 'Bere 2 litri d’acqua', icon: 'drop', days: ALL, when: '' },
  { name: 'Lavoro profondo 90 min', icon: 'focus', days: FERIALI, when: 'mattina' },
  { name: 'Leggere 10 pagine', icon: 'book', days: ALL, when: 'sera' },
  { name: 'Niente social prima delle 10', icon: 'phone', days: ALL, when: 'mattina' },
  { name: 'A letto entro le 23:30', icon: 'moon', days: ALL, when: 'sera' },
  { name: 'Camminata 30 minuti', icon: 'run', days: ALL, when: '' },
  { name: 'Mangiare sano', icon: 'apple', days: ALL, when: '' },
  { name: 'Scrivere il diario', icon: 'pen', days: ALL, when: 'sera' },
  { name: 'Mettere da parte qualcosa', icon: 'money', days: ALL, when: '' }
];

const blankGoal = () => ({ where: '', how: '', why: '', steps: [], habitIds: [], startedAt: null, updatedAt: null });
const blank = () => ({
  v: 1, onboarded: false,
  profile: { name: '', threshold: 70 },
  habits: [], log: {}, tasks: [], journal: {},
  goals: Object.fromEntries(HORIZONS.map(h => [h.id, blankGoal()])),
  favs: [],
  notif: { quote: true, quoteTime: '08:00', streak: true, streakTime: '21:00', late: true, nudge: true, nudgeTime: '15:30' },
  lastIgnite: '',
  routines: [],   // routine da seguire un passo alla volta
  light: {},      // giorni leggeri: giorno -> abitudini essenziali scelte quel giorno
  focus: {},      // minuti di concentrazione per giorno
  sess: null,     // timer o routine in corso
  tocco: 0,       // ultima spunta presa dal widget
  basta: '',      // sera in cui "E queste?" è stato chiuso
  accesi: null,   // giorni con la fiamma accesa: l'età del gatto (non torna mai indietro)
  gatto: null,    // premi indossati
  perche: [],     // i perché delle uscite da Focus: [{ t, p }]
  misura: null,   // le risposte alle domande e quello che ne esce (vedi misura.js)
  ore: {},        // quando si fanno davvero le abitudini: id -> { mattina, pomeriggio, sera }
  verifica: '',   // giorno dell'ultima proposta del gatto
  no: {}          // proposte rifiutate
});
function normalize(d) {
  const b = blank();
  const out = { ...b, ...d, profile: { ...b.profile, ...(d.profile || {}) }, notif: { ...b.notif, ...(d.notif || {}) }, goals: {} };
  for (const h of HORIZONS) out.goals[h.id] = { ...blankGoal(), ...((d.goals || {})[h.id] || {}) };
  delete out.coach;
  for (const k of ['habits', 'tasks', 'favs', 'routines']) if (!Array.isArray(out[k])) out[k] = [];
  if (!Array.isArray(out.perche)) out.perche = [];
  if (!out.sess || !Array.isArray(out.sess.steps) || !out.sess.steps[out.sess.i]) out.sess = null;
  for (const k of ['accesi', 'gatto']) if (!out[k] || typeof out[k] !== 'object' || Array.isArray(out[k])) out[k] = null;
  if (!out.misura || typeof out.misura !== 'object') out.misura = null;
  for (const k of ['log', 'journal', 'light', 'focus', 'ore', 'no']) if (!out[k] || typeof out[k] !== 'object') out[k] = {};
  return out;
}
let S;
try { const raw = localStorage.getItem(STORE); S = raw ? normalize(JSON.parse(raw)) : blank(); } catch (e) { S = blank(); }
let storageOk = true;
function save() {
  try { if (S.accesi) segnaAcceso(dkey(today0())); localStorage.setItem(STORE, JSON.stringify(S)); storageOk = true; nativeSyncSoon(); nuvolaSoon(); }
  catch (e) { if (storageOk) toast('Attenzione: il browser non permette di salvare i dati'); storageOk = false; }
}

// stato dell'interfaccia (non salvato)
const ui = { toccato: 0, notifStatus: null, qShift: 0, qPick: null, qTheme: 'vere', qQuery: '', qLimit: 40, qFresh: false, flash: null, taskTab: 'open', diaryDate: dkey(today0()), diaryQuery: '', horizon: '1m', range: 30, lastRoute: null, day: dkey(today0()) };

// ---------------------------------------------------------
// Calcoli: abitudini
// ---------------------------------------------------------
const thr = () => (S.profile.threshold || 70) / 100;
const activeHabits = () => S.habits.filter(h => !h.archived);
const sortHabits = list => list.slice().sort((a, b) => (WHEN_ORDER[a.when || ''] - WHEN_ORDER[b.when || '']) || a.name.localeCompare(b.name, 'it'));
const isDone = (hid, k) => !!(S.log[hid] && S.log[hid][k]);
function setDone(hid, k, v) { if (!S.log[hid]) S.log[hid] = {}; segnaOra(hid, k, !!v); if (v) S.log[hid][k] = 1; else delete S.log[hid][k]; if (S.accesi && k !== dkey(today0())) segnaAcceso(k); save(); }
// a che ora si fa davvero: serve al gatto per proporre il momento giusto
function segnaOra(hid, k, v) {
  if (k !== dkey(today0()) || isDone(hid, k) === v) return;
  const h = new Date().getHours(), m = h < 12 ? 'mattina' : h < 18 ? 'pomeriggio' : 'sera', o = S.ore[hid] || (S.ore[hid] = {}); o[m] = Math.max(0, (o[m] || 0) + (v ? 1 : -1));
}
const scheduledOn = (h, d) => h.days.includes(d.getDay()) && dkey(d) >= h.createdAt;
const todayHabits = () => sortHabits(activeHabits().filter(h => scheduledOn(h, today0())));
function dayStats(d) {
  let s = 0, c = 0, ess = 0, essOk = 0; const k = dkey(d), L = S.light[k];
  for (const h of activeHabits()) if (scheduledOn(h, d)) {
    const ok = isDone(h.id, k); s++; if (ok) c++;
    if (L && L.includes(h.id)) { ess++; if (ok) essOk++; }
  }
  const pct = s ? c / s : null, goal = goalOf(s), full = !!s && pct >= thr();
  // giorno leggero: bastano le essenziali scelte quel giorno (o la soglia normale, se la raggiungi lo stesso)
  if (ess) { const lit = full || essOk === ess; return { s, c, pct, light: true, lit, goal: ess, got: essOk, need: lit ? 0 : Math.min(ess - essOk, goal - c) }; }
  return { s, c, pct, light: false, lit: full, goal, got: c, need: full ? 0 : Math.max(0, goal - c) };
}
// tasso di un'abitudine negli ultimi n giorni (oggi conta solo se già fatta)
function habitRate(h, n = 30) {
  const t = today0(); let s = 0, c = 0;
  for (let i = 0; i < n; i++) {
    const d = addDays(t, -i); if (!scheduledOn(h, d)) continue;
    const done = isDone(h.id, dkey(d)); if (i === 0 && !done) continue;
    s++; if (done) c++;
  }
  return { s, c, pct: s ? c / s : null };
}
function periodStats(n = 30) {
  let s = 0, c = 0, perfect = 0, valid = 0; const t = today0();
  for (const h of activeHabits()) { const r = habitRate(h, n); s += r.s; c += r.c; }
  for (let i = 0; i < n; i++) {
    const st = dayStats(addDays(t, -i)); if (!st.s) continue;
    if (st.c === st.s) perfect++;
    if (st.lit) valid++;
  }
  return { s, c, pct: s ? c / s : null, perfect, valid };
}
const firstDay = () => { const hs = activeHabits(); return hs.length ? hs.map(h => h.createdAt).sort()[0] : dkey(today0()); };
// serie: giorni di fila con almeno la soglia (es. 70%) delle abitudini fatte. Oggi non la spezza finché è in corso.
function streakInfo() {
  const t = today0(), tk = dkey(t); let run = 0, best = 0;
  for (let d = parseKey(firstDay()); d <= t; d = addDays(d, 1)) {
    const st = dayStats(d); if (!st.s) continue;
    if (st.lit) { run++; best = Math.max(best, run); } else if (dkey(d) !== tk) run = 0;
  }
  return { cur: run, best };
}
function habitStreak(h) {
  const t = today0(), tk = dkey(t); let run = 0, best = 0;
  for (let d = parseKey(h.createdAt); d <= t; d = addDays(d, 1)) {
    if (!h.days.includes(d.getDay())) continue;
    const k = dkey(d);
    if (isDone(h.id, k)) { run++; best = Math.max(best, run); } else if (k !== tk) run = 0;
  }
  return { cur: run, best };
}

// ---------------------------------------------------------
// Serie e traguardi: la fiamma
// ---------------------------------------------------------
const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 250, 365, 500, 730, 1000];
const MS_NAME = { 3: 'Scintilla', 7: 'Prima settimana', 14: 'Due settimane', 21: 'Abitudine nata', 30: 'Un mese di fuoco', 50: 'Cinquanta', 75: 'Inarrestabile', 100: 'Cento giorni', 150: 'Brace viva', 200: 'Duecento', 250: 'Fuoco che non si spegne', 365: 'Un anno intero', 500: 'Leggenda', 730: 'Due anni', 1000: 'Mille giorni' };
const goalOf = s => s ? Math.ceil(thr() * s - 1e-9) : 0;
// la fiamma cambia colore con i giorni di fila
const TIERS = [
  { min: 1, name: 'Fiamma arancio', short: 'arancio' },
  { min: 7, name: 'Fiamma d\'oro', short: 'd\'oro' },
  { min: 30, name: 'Fiamma rubino', short: 'rubino' },
  { min: 100, name: 'Fiamma blu', short: 'blu' },
  { min: 365, name: 'Fiamma viola', short: 'viola' }
];
const tierOf = d => TIERS.reduce((t, x, i) => d >= x.min ? i + 1 : t, 0);
const isTierDay = d => TIERS.some((x, i) => i > 0 && x.min === d);
function fireState() {
  const t = today0(), st = dayStats(t), sk = streakInfo();
  const { lit, goal, need, got, light } = st;
  const next = MILESTONES.find(m => m > sk.cur) || null;
  const prev = MILESTONES.filter(m => m <= sk.cur).pop() || 0;
  const state = !activeHabits().length ? 'off' : lit ? 'lit' : !st.s ? 'rest' : sk.cur > 0 ? 'risk' : 'off';
  const tier = tierOf(sk.cur), nextTier = TIERS.find(x => x.min > sk.cur) || null;
  return { cur: sk.cur, best: sk.best, lit, goal, need, got, light, s: st.s, c: st.c, next, prev, state, tier, nextTier };
}
// ---------------------------------------------------------
// Il gatto cresce: conta i giorni accesi in tutto, non quelli di fila. Se salti un giorno ti aspetta.
// ---------------------------------------------------------
const ETA = [
  { min: 0, nome: 'Cucciolo', foto: 'c-', frase: 'È appena arrivato. Cresce un po\' ogni giorno che accendi la fiamma.' },
  { min: 7, nome: 'Gattino', foto: 'g-', frase: 'Una settimana insieme: le zampe si allungano.' },
  { min: 21, nome: 'Giovane', foto: 'r-', frase: 'Tre settimane insieme: ormai si fida di te.' },
  { min: 60, nome: 'Grande', foto: '', frase: 'Sessanta giorni insieme: è diventato grande con te.' },
  { min: 180, nome: 'Leggenda', foto: '', frase: 'Centottanta giorni insieme: gli occhi sono diventati d\'oro.' }
];
const PREMI = [
  { id: 'occhiali', nome: 'Occhiali da sole', giorni: 3, posto: 'viso', val: 'nero' },
  { id: 'sciarpa', nome: 'Sciarpa', giorni: 7, posto: 'collo', val: 'sciarpa' },
  { id: 'aurora', nome: 'Cielo d\'aurora', giorni: 14, posto: 'cielo', val: 'aurora' },
  { id: 'papillon', nome: 'Papillon', giorni: 21, posto: 'collo', val: 'papillon' },
  { id: 'cappello', nome: 'Cappellino', giorni: 30, posto: 'testa', val: 'cappello' },
  { id: 'alba', nome: 'Cielo dell\'alba', giorni: 45, posto: 'cielo', val: 'alba' },
  { id: 'mantello', nome: 'Mantello', giorni: 60, posto: 'collo', val: 'mantello' },
  { id: 'rubino', nome: 'Occhiali rubino', giorni: 80, posto: 'viso', val: 'rubino' },
  { id: 'corona', nome: 'Corona', giorni: 100, posto: 'testa', val: 'corona' },
  { id: 'galassia', nome: 'Cielo galassia', giorni: 150, posto: 'cielo', val: 'galassia' },
  { id: 'aureola', nome: 'Aureola', giorni: 250, posto: 'testa', val: 'aureola' },
];
function segnaAcceso(k) { const st = dayStats(parseKey(k)); if (st.lit) S.accesi[k] = 1; else if (st.s) delete S.accesi[k]; }
function giorniInsieme() {
  if (!S.accesi) { S.accesi = {}; const t = today0(); if (S.habits.length) for (let d = parseKey(firstDay()); d <= t; d = addDays(d, 1)) if (dayStats(d).lit) S.accesi[dkey(d)] = 1; }
  return Object.keys(S.accesi).length;
}
const stadioDi = n => ETA.reduce((t, x, i) => n >= x.min ? i : t, 0);
// 0 = cucciolo, 1 = grande: cresce un pochino ogni giorno, non a scatti
const etaDi = n => { const p = [[0, 0], [7, .35], [21, .65], [60, 1]]; for (let i = 1; i < p.length; i++) if (n < p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (n - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return 1; };
function gattoS() {
  const n = giorniInsieme();
  if (!S.gatto || !S.gatto.su) { S.gatto = { su: {}, visti: n }; for (const p of PREMI) if (p.giorni <= n && p.posto !== 'cielo') S.gatto.su[p.posto] = p.val; }
  return S.gatto;
}
function addosso() { const n = giorniInsieme(), su = gattoS().su, out = {}; for (const p of PREMI) if (su[p.posto] === p.val && p.giorni <= n) out[p.posto] = p.val; return out; }
const aspetto = () => { const n = giorniInsieme(), i = stadioDi(n), su = addosso(); return { eta: +etaDi(n).toFixed(3), stadio: ETA[i].foto, leggenda: i === 4, su: { testa: su.testa || '', viso: su.viso || '', collo: su.collo || '' } }; };
function vestiGatto() { MLCat.veste(aspetto()); const c = addosso().cielo; if (c) document.documentElement.dataset.cielo = c; else delete document.documentElement.dataset.cielo; }
const premioImg = (p, chiuso) => `<span class="pr-img${chiuso ? ' chiuso' : ''}"><img src="gatto/premio-${p.id}.webp" alt="" width="200" height="200" loading="lazy" draggable="false">${chiuso ? icon('lock') : ''}</span>`;
const manca = n => n === 1 ? 'manca 1 giorno' : `mancano ${n} giorni`;
function gattoHtml() {
  const n = giorniInsieme(), i = stadioDi(n), poi = ETA[i + 1], su = addosso(), prossimo = PREMI.find(p => p.giorni > n);
  return `<article class="card span-12 cresce">
      ${cardHead('Il tuo gatto', `${plural(n, 'giorno', 'giorni')} insieme`)}
      <ol class="eta">${ETA.map((x, j) => `<li class="${j < i ? 'fatto' : j === i ? 'ora' : ''}"${j === i ? ' aria-current="step"' : ''}><span><img src="gatto/${x.foto}${j === 4 ? 'leggenda' : 'hello'}.webp" alt="" width="420" height="574" loading="lazy" draggable="false"></span><b>${x.nome}</b><small>${x.min ? `${x.min} giorni` : 'Inizio'}</small></li>`).join('')}</ol>
      ${poi ? `<div class="fire-row"><div class="fire-row-t"><span>Prossima età: ${poi.nome}</span><b>${n} su ${poi.min}</b></div>${barHtml((n - ETA[i].min) / (poi.min - ETA[i].min))}</div>` : ''}
      <p class="muted">${ETA[i].frase} ${i < 4 ? 'Se salti un giorno non torna indietro: ti aspetta.' : ''}</p>
      ${NATIVE && window.MLVideo && i > 0 ? `<button type="button" class="btn sm" data-act="video" data-v="crescita">${icon('video')} Video di com'è cresciuto</button>` : ''}
    </article>
    <article class="card span-12">
      ${cardHead('I premi', prossimo ? `${prossimo.nome}: ${manca(prossimo.giorni - n)}` : 'li hai tutti')}
      <div class="premi">${PREMI.map(p => { const ok = p.giorni <= n, on = su[p.posto] === p.val; return `<button type="button" class="premio${ok ? '' : ' chiuso'}${on ? ' on' : ''}" data-act="premio" data-id="${p.id}">${premioImg(p, !ok)}<b>${p.nome}</b><small>${on ? 'Addosso' : ok ? 'Sbloccato' : `${p.giorni} giorni`}</small></button>`; }).join('')}</div>
    </article>`;
}
// provare un premio, anche prima di averlo: il gatto vero lo indossa nel foglio
function premioFoglio(id) {
  const p = PREMI.find(x => x.id === id); if (!p) return; const n = giorniInsieme(), ok = p.giorni <= n, su = addosso(), on = su[p.posto] === p.val, f = fireState();
  const prova = { ...aspetto().su, ...(p.posto === 'cielo' ? {} : { [p.posto]: p.val }) };
  openModal(`<div class="sheet-grip" aria-hidden="true"></div><div class="premio-prova"${p.posto === 'cielo' ? ` data-cielo="${p.val}"` : ''}><div class="cat-btn">${CIELO}${MLCat.svg(p.posto === 'viso' ? 'hello' : f.lit ? 'happy' : 'hello', f.cur, prova)}${NEBBIA}</div></div>
    <div class="premio-t"><h2>${p.nome}</h2><p>${ok ? (on ? 'Ce l\'ha adesso.' : 'È tuo. Vuoi metterglielo?') : `Si sblocca con ${p.giorni} giorni insieme: ${manca(p.giorni - n)}.`}</p>
    ${ok ? `<button type="button" class="btn ${on ? '' : 'gold '}largo" data-act="premioMetti" data-id="${p.id}">${on ? 'Toglilo' : 'Mettilo'}</button>` : ''}<button type="button" class="btn ghost largo" data-act="closeModal">${ok ? 'Chiudi' : 'Va bene'}</button></div>`, { cls: 'sheet', label: p.nome });
}
// l'app iPhone tiene le foto del suo gatto (com'è cresciuto, cosa indossa) per i widget, il timer fuori dall'app e l'apertura
let fotoT = 0, fotoInCorso = false;
function fotoGatto() {
  if (!NATIVE || !window.MLFotoOk) return;
  clearTimeout(fotoT); fotoT = setTimeout(async () => {
    const f = fireState(), a = aspetto(), firma = `${MLCat.firma()}|${f.cur}|${f.tier}|${VERSIONE}`; if (firma === window.MLFoto || fotoInCorso) return;
    const k = .84 + .16 * a.eta, W = { w: 300, h: 318, quadro: { alto: 2.98 * k, largo: 2.72 * k, y: 1.39 * k } }, A = { w: 420, h: 574 }, V = { w: 180, h: 180, quadro: { alto: 2.05 * (.72 + .28 * a.eta), largo: 1, y: (a.eta * .52 + 1.36) } };
    const pose = { hello: ['saluta', .7], cheer: ['tifo', .72], happy: ['abbraccia', 1.6, 1], party: ['esulta', .75, 1], worried: ['protegge', 4.6, 1], sad: ['triste', 2], sleep: ['dorme', 2], focus: ['studia', 2] };
    const lista = [...Object.entries(pose).filter(([m]) => m !== 'party').map(([m, p]) => ['gatto-' + m, p, W, m]), ...Object.entries(pose).map(([m, p]) => ['app-' + m, p, A, m]), ['volto-focus', pose.focus, V], ['volto-happy', ['abbraccia', 5.2, 1], V]];
    fotoInCorso = true; let ok = true;
    for (const [nome, p, mis, m] of lista) {
      let att = 0; while (!(MLCat.libero() && Date.now() - ui.toccato > 1200) && att++ < 240) await new Promise(r => setTimeout(r, 250));
      const g = MLCat.motore, ab = MLCat.vestito(); if (!g || !ab || !MLCat.libero()) { ok = false; break; }
      try { native({ type: 'foto', nome, data: g.scatta(p[0], p[1], { ...mis, fiamma: !!p[2], prima: () => g.vesti({ ...ab, ...a, giorni: m === 'sad' ? 0 : f.cur }) }).split(',')[1] }); } catch (e) { ok = false; break; } finally { g.vesti(ab); g.ridisegna(); }
      await new Promise(r => setTimeout(r, 260));
    }
    fotoInCorso = false; if (!ok || firma !== `${MLCat.firma()}|${fireState().cur}|${fireState().tier}|${VERSIONE}`) setTimeout(fotoGatto, 20000); if (ok) { window.MLFoto = firma; native({ type: 'fotoFine', firma }); }
  }, 3500);
}
// il video da condividere: lo disegna video.js, lo salva l'app iPhone
function creaVideo(tipo) {
  if (!window.MLVideo || !MLCat.motore) return toast('Il gatto non è ancora pronto: riprova tra un attimo');
  const f = fireState(), n = giorniInsieme(), i = stadioDi(n), cresce = tipo === 'crescita';
  if ($('.ignite')) $('.ignite').remove(); closeModal(true);
  const ms = MILESTONES.filter(m => m <= f.cur).pop();
  MLVideo.crea({ n: cresce ? n : f.cur, etichetta: cresce ? (n === 1 ? 'giorno insieme' : 'giorni insieme') : f.cur === 1 ? 'giorno di fila' : 'giorni di fila',
    titolo: cresce ? `Da cucciolo a ${ETA[i].nome.toLowerCase()}` : MILESTONES.includes(f.cur) ? MS_NAME[f.cur] : ms ? 'La fiamma è accesa' : 'Si comincia', etaDa: cresce ? 0 : null, giorni: f.cur, nome: `matrix-lynq-${cresce ? n : f.cur}-giorni` });
}
let flameN = 0;
const FLAME_D = [
  'M60 147C31 147 14 126 14 101 14 72 35 58 40 27 52 37 60 51 60 65 66 59 70 49 70 38 92 56 106 78 106 103 106 127 88 147 60 147Z',
  'M60 147C42 147 31 133 31 117 31 97 45 89 50 71 58 81 62 91 62 101 68 97 72 89 72 83 82 95 89 107 89 119 89 135 77 147 60 147Z',
  'M60 147C50 147 44 139 44 129 44 117 52 111 57 100 63 108 69 117 69 128 70 139 67 147 60 147Z'
];
function flameSvg() {
  const id = 'fl' + (++flameN);
  return `<svg class="flame" viewBox="0 0 120 150" aria-hidden="true"><defs>
    <linearGradient id="${id}a" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="f-s1"/><stop offset=".55" class="f-s2"/><stop offset="1" class="f-s3"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="f-s2"/><stop offset="1" class="f-s4"/></linearGradient>
    <radialGradient id="${id}c" cx=".5" cy=".78" r=".62"><stop offset="0" class="f-s5"/><stop offset="1" class="f-s4"/></radialGradient></defs>
    <g class="f-outer"><path fill="url(#${id}a)" d="${FLAME_D[0]}"/></g><g class="f-mid"><path fill="url(#${id}b)" d="${FLAME_D[1]}"/></g><g class="f-core"><path fill="url(#${id}c)" d="${FLAME_D[2]}"/></g></svg>`;
}
const embers = n => `<span class="embers" aria-hidden="true">${[...Array(n)].map((_, i) => `<i style="--x:${((i * 37) % 44) - 22}px;--dx:${((i * 53) % 30) - 15}px;--d:${((i * 0.37) % 2.4).toFixed(2)}s;--s:${3 + (i % 3)}px"></i>`).join('')}</span>`;
const FIRE_LIT = ['Fiamma accesa. Domani tienila viva.', 'Fatto. Oggi hai mantenuto la parola con te stesso.', 'Un giorno in più. È così che si costruisce tutto.', 'Accesa. Adesso nessuno te la toglie.', 'Ecco chi sei quando non molli.', 'Oggi hai vinto tu, non la pigrizia.', 'Un altro mattone. Il muro sale.'];
const IGNITE_LINES = ['Oggi non hai trattato. Hai fatto.', 'La fiamma è accesa. Tienila così.', 'Ogni giorno che non molli conta il doppio.', 'Disciplina accesa. Domani si rifà.', 'Questo è il prezzo del te che vuoi diventare. L\'hai pagato.', 'Un altro giorno vinto. Non fermarti adesso.'];
function fireMsg(f) {
  if (!activeHabits().length) return 'Crea la prima abitudine e accendi la fiamma.';
  if (f.state === 'lit') return MILESTONES.includes(f.cur) ? `Traguardo raggiunto: ${MS_NAME[f.cur]}. Adesso punta al prossimo.` : FIRE_LIT[dayNum(dkey(today0())) % FIRE_LIT.length];
  if (f.state === 'rest') return 'Oggi niente in programma: la serie resta accesa.';
  const n = f.need === 1 ? '1 abitudine' : `${f.need} abitudini`;
  if (f.state === 'risk') return f.next && f.cur + 1 === f.next ? `Oggi tocchi ${f.next} giorni. Ti ${f.need === 1 ? 'manca' : 'mancano'} ${n}: prenditeli.` : `Ti ${f.need === 1 ? 'manca' : 'mancano'} ${n} per tenere accesa la serie. Non spegnerla oggi.`;
  return `Fai ${n} e accendi la fiamma. Da qui si riparte.`;
}
function catMood(f) {
  if (!activeHabits().length) return 'hello';
  if (f.state === 'lit') return MILESTONES.includes(f.cur) || isTierDay(f.cur) ? 'party' : 'happy';
  if (f.state === 'rest') return 'sleep';
  if (f.state === 'risk') return new Date().getHours() >= 18 ? 'worried' : 'cheer';
  return f.best > 0 && f.c === 0 ? 'sad' : 'cheer';
}
const pick = (arr, k = 0) => arr[(dayNum(dkey(today0())) + k) % arr.length];
// il tono scelto nelle domande; quello severo si fa da parte nelle giornate no
function tonoOra(mood) { const m = S.misura; if (!m) return ''; const u = (S.journal[dkey(today0())] || {}).mood || 0; return (m.tono === 'severo' && u && u <= 2) || (m.passato === 'colpa' && mood === 'sad') ? 'dolce' : m.tono; }
function catLine(f, mood) {
  if (S.misura && f.need + f.cur > 0) { const u = f.need === 1, n1 = u ? '1 abitudine' : `${f.need} abitudini`, l = MLMisura.dice(tonoOra(mood), mood, { n: n1, N: cap(n1), m: u ? 'manca' : 'mancano', uno: u, gg: f.cur === 1 ? '1 giorno' : `${f.cur} giorni`, cur: f.cur, best: f.best, fatte: f.c, tutto: f.s && f.c === f.s }); if (l) return pick(l); }
  const n = f.need === 1 ? '1 abitudine' : `${f.need} abitudini`, m = f.need === 1 ? 'manca' : 'mancano';
  const gg = x => x === 1 ? '1 giorno' : `${x} giorni`;
  if (mood === 'hello') return 'Ciao! Io tengo d\'occhio la fiamma, tu crea la prima abitudine. Ci stai?';
  if (mood === 'sleep') return pick(['Oggi riposo. La serie resta accesa: ci vediamo domani.', 'Giorno libero. Ricarica le pile, domani si riparte.']);
  if (mood === 'party') return MILESTONES.includes(f.cur) ? `Traguardo: ${MS_NAME[f.cur]}! ${gg(f.cur)} di fila!` : `Nuovo colore: ${TIERS[f.tier - 1].name}!`;
  if (mood === 'happy') {
    if (f.s && f.c === f.s) return pick(['Giornata perfetta: tutte le abitudini fatte!', 'Tutto fatto. Oggi sei inarrestabile.']);
    const lines = [`Fiamma accesa! ${gg(f.cur)} di fila.`, 'Fatto. Domani la teniamo viva insieme.', 'Ecco cosa succede quando non molli.', 'Un giorno in più. È così che si costruisce tutto.'];
    if (f.nextTier) lines.push(`Ancora ${gg(f.nextTier.min - f.cur)} e la fiamma diventa ${f.nextTier.short}.`);
    return pick(lines);
  }
  if (mood === 'worried') return pick([`La fiamma trema! Ti ${m} ${n} prima di mezzanotte.`, `Non lasciarmi al buio: ${n} e salviamo ${gg(f.cur)} di fila.`, `${gg(f.cur)} non si buttano così. Ancora ${n}, adesso.`]);
  if (mood === 'sad') return pick([`La serie si è spenta. Succede ai migliori: ripartiamo oggi, ti ${m} ${n}.`, `Il record è ${gg(f.best)}. Lo battiamo? Si comincia con ${n}.`]);
  // cheer
  if (f.cur > 0) {
    if (f.next && f.cur + 1 === f.next) return `Oggi tocchi ${gg(f.next)}: ${MS_NAME[f.next]}! Ti ${m} ${n}.`;
    if (f.nextTier && f.cur + 1 === f.nextTier.min) return `Ancora ${n} e la fiamma diventa ${f.nextTier.short}!`;
    return pick([`Dai! Ti ${m} ${n} e la serie sale a ${f.cur + 1}.`, `${gg(f.cur)} di fila. Non fermarti oggi: ti ${m} ${n}.`, `Una alla volta. Ti ${m} ${n} per accendere la fiamma.`]);
  }
  if (f.c > 0) return `Così! Ancora ${n} e la fiamma si accende.`;
  return pick([`Accendiamo la fiamma? Ti ${m} ${n}.`, `Il primo giorno è quello che conta di più. ${cap(n)} e si parte.`]);
}
// una frase corta dell'archivio, di un tema: la stessa per tutto il giorno
function fraseBreve(tema, k = 0) {
  const l = QUOTES.filter(q => q.theme === tema && q.text.length <= 90); if (!l.length) return null;
  return l[((dayNum(dkey(today0())) * 31 + k * 17) % l.length + l.length) % l.length];
}
// cosa dice il gatto adesso: di solito la situazione della fiamma, nei momenti giusti una frase o una proposta
function catSays(f, mood) {
  const h = new Date().getHours(), tk = dkey(today0()), umore = (S.journal[tk] || {}).mood || 0;
  const con = (q, b) => q ? { t: q.text, by: q.author, b } : null;
  if (umore && umore <= 2 && !f.lit && leggeroOk(f)) return { t: 'Giornata pesante? Capita. Oggi bastano due o tre cose, e la fiamma resta accesa.', b: ['Giorno leggero', 'leggero'] };
  if (umore && umore <= 2 && f.lit) { const x = con(fraseBreve('gratitudine')); if (x) return x; }
  if (eQuesteOra() && !f.need) { const n = avanzi().length; return { t: n === 1 ? 'Resta una cosa da sistemare, poi hai finito.' : `Restano ${n} cose da sistemare, poi hai finito.`, b: ['Vediamole', 'eqVai'] }; }
  if (S.misura && S.misura.perche && !f.lit && (mood === 'sad' || mood === 'worried') && dayNum(tk) % 2 === 0) return { t: `“${S.misura.perche}” L'hai scritto tu.` };
  if (f.s && !f.c && h >= (S.misura && S.misura.subito ? 9 : 14) && h < 19) { const x = con(fraseBreve('azione'), ['Inizio con 5 minuti', 'cinque']); if (x) return x; }
  if (mood === 'sad' && dayNum(tk) % 2) { const x = con(fraseBreve('ripartire')); if (x) return x; }
  if (f.light && f.need) return { t: `Oggi si va leggeri: ${f.need === 1 ? 'manca una cosa sola' : `mancano ${f.need} cose`}. Il resto può aspettare.` };
  return { t: catLine(f, mood) };
}
const bubbleHtml = s => `<div class="bubble"><p id="catSay" aria-live="polite">${esc(s.t)}</p>${s.by ? `<small>${esc(s.by)}</small>` : ''}${s.b ? `<button type="button" class="btn sm" data-act="${s.b[1]}">${s.b[0]}</button>` : ''}</div>`;
const CAT_POKE = ['Miao! Continua così.', 'Purr... mi piace quando non molli.', 'Ehi, mi fai il solletico!', 'Io guardo la fiamma, tu pensa alle abitudini.', 'Un passo al giorno. Anche piccolo.', 'Sai cosa ci rende forti? Tornare ogni giorno.', 'Miao. Vuol dire: sei sulla strada giusta.', 'Se ti stanchi, riposa. Ma non mollare.', 'Più giorni accendi, più la fiamma cambia colore.', 'Dal 7° giorno mi metto la sciarpa. Dal 100° la corona.'];
function weekFlames(f) {
  const t = today0(), tk = dkey(t), week = [];
  for (let i = 6; i >= 0; i--) week.push(addDays(t, -i));
  return `<div class="fire-week" role="img" aria-label="La fiamma degli ultimi 7 giorni">${week.map(d => {
    const k = dkey(d), st = dayStats(d), isT = k === tk;
    const cls = !st.s ? 'rest' : st.lit ? 'lit' : isT ? 'todo' : 'miss';
    const tip = `${cap(WDF[d.getDay()])} ${fmtShort(d)}: ${cls === 'lit' ? 'fiamma accesa' : cls === 'rest' ? 'riposo' : cls === 'todo' ? 'da accendere' : 'spenta'}`;
    return `<span class="fw ${cls}${isT ? ' today' : ''}" title="${tip}"><small>${WD1[d.getDay()]}</small><i>${icon('flame')}</i></span>`;
  }).join('')}</div>`;
}
// il cielo dietro al gatto e la nebbia davanti ai suoi piedi: il colore lo sceglie styles.css in base alla fiamma
const CIELO = '<span class="scena" aria-hidden="true"></span>', NEBBIA = '<span class="nebbia" aria-hidden="true"></span>';
function heroCard() {
  const f = fireState(), mood = catMood(f);
  const today = f.s ? `<div class="fire-row"><div class="fire-row-t"><span>${f.light ? 'Oggi, giorno leggero' : 'Oggi'}</span><b>${f.lit ? `${f.c} su ${f.s} fatte` : `${Math.min(f.got, f.goal)} su ${f.goal} per accenderla`}</b></div>${barHtml(f.lit ? f.c / f.s : f.goal ? f.got / f.goal : 0)}</div>` : '';
  const ms = f.next ? `<div class="fire-row"><div class="fire-row-t"><span>Prossimo traguardo: ${MS_NAME[f.next]}</span><b>${f.cur} su ${f.next}</b></div>${barHtml((f.cur - f.prev) / (f.next - f.prev))}</div>` : '';
  const ask = NATIVE && ui.notifStatus === 'notDetermined' ? `<div class="fire-ask"><span>Vuoi che il gatto ti richiami quando la serie è a rischio?</span><button class="btn sm gold" data-act="notifAsk">${icon('bell')} Attiva le notifiche</button></div>` : '';
  const tierLbl = f.cur ? TIERS[f.tier - 1].name : 'Fiamma spenta';
  const rec = f.best > f.cur ? `record ${plural(f.best, 'giorno', 'giorni')}` : f.cur > 2 ? 'sei al tuo record' : '';
  const dice = catSays(f, mood), prossima = f.lit ? null : todayHabits().find(h => !isDone(h.id, dkey(today0())) && (!f.light || S.light[dkey(today0())].includes(h.id)));
  // il bottone che brilla: la proposta del gatto, oppure la prossima cosa da fare
  const via = dice.b ? `<button type="button" class="btn gold largo" data-act="${dice.b[1]}">${dice.b[0]}</button>` : prossima ? `<button type="button" class="btn gold largo" data-act="focusSu" data-h="${prossima.id}">${icon('play')}<span class="un">${esc(prossima.name)}</span></button>` : '';
  const m = periodStats(30);
  return `<article class="span-12 hero is-${f.state}">
    <div class="hero-stage">
      <button type="button" class="cat-btn" data-act="catPoke" aria-label="Accarezza il gatto">${CIELO}${MLCat.svg(mood, f.cur)}${NEBBIA}</button>
    </div>
    <div class="hero-info">
      <div class="trio"><a href="#/serie" class="tr-f"><small>Serie</small><b>${f.cur}<i>${f.cur === 1 ? 'giorno' : 'giorni'}</i></b></a><div><small>${f.light ? 'Oggi, leggero' : 'Oggi'}</small><b>${f.s ? `${f.c}<i>su ${f.s}</i>` : '—'}</b></div><a href="#/progressi"><small>30 giorni</small><b>${m.pct == null ? '—' : `${Math.round(m.pct * 100)}<i>%</i>`}</b></a></div>
      ${bubbleHtml({ ...dice, b: null })}
      ${via}
      <div class="card fiamma-c">
        <a class="hero-num" href="#/serie" aria-label="${f.cur} ${f.cur === 1 ? 'giorno' : 'giorni'} di fila, apri la serie"><span class="hero-fl">${flameSvg()}</span><span class="hero-lbl">${tierLbl}<small>${rec ? cap(rec) : f.cur ? 'Tienila accesa ogni giorno' : 'Accendila oggi'}</small></span><span class="hero-go">${icon('right')}</span></a>
        ${weekFlames(f)}
        ${focusRiga()}${today}${ms}${etaRiga()}${ask}
      </div>
    </div>
  </article>`;
}
function etaRiga() {
  const n = giorniInsieme(), i = stadioDi(n), poi = ETA[i + 1], pr = PREMI.find(p => p.giorni > n); if (!activeHabits().length || (!poi && !pr)) return '';
  const primaPremio = pr && (!poi || pr.giorni < poi.min), meta = primaPremio ? pr.giorni : poi.min, da = Math.max(ETA[i].min, ...PREMI.filter(p => p.giorni <= n).map(p => p.giorni), 0);
  return `<a class="fire-row" href="#/serie"><span class="fire-row-t"><span>${ETA[i].nome}. ${primaPremio ? `Prossimo premio: ${pr.nome}` : `Presto sarà ${poi.nome}`}</span><b>${n} su ${meta}</b></span>${barHtml((n - da) / (meta - da))}</a>`;
}
function tiersHtml() {
  const f = fireState();
  return `<div class="tier-grid">${TIERS.map((x, i) => {
    const got = f.best >= x.min, now = f.cur && f.tier === i + 1, left = x.min - f.cur;
    return `<div class="tier ${got ? 'got' : ''} ${now ? 'now' : ''}"><span class="tier-fl hot tier-${i + 1}">${flameSvg()}</span><b>${x.name}</b><small>${now ? 'La tua fiamma adesso' : got ? 'Sbloccata' : `da ${plural(x.min, 'giorno', 'giorni')}${f.cur ? `, ne mancano ${left}` : ''}`}</small></div>`;
  }).join('')}</div>`;
}
function monthFlames() {
  const t = today0(), tk = dkey(t), start = addDays(t, -((t.getDay() + 6) % 7) - 28), cells = [];
  for (let d = new Date(start); d <= t; d = addDays(d, 1)) {
    const k = dkey(d), st = dayStats(d), isT = k === tk;
    const cls = !st.s ? 'rest' : st.lit ? 'lit' : isT ? 'todo' : 'miss';
    cells.push(`<span class="mf ${cls}${isT ? ' today' : ''}" title="${cap(WDF[d.getDay()])} ${fmtShort(d)}">${cls === 'lit' ? icon('flame') : `<em>${d.getDate()}</em>`}</span>`);
  }
  return `<div class="mf-grid">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => `<span class="mf-h">${x}</span>`).join('')}${cells.join('')}</div>`;
}
function viewSerie() {
  const f = fireState(), mood = catMood(f), sk = streakInfo();
  const tierLbl = f.cur ? TIERS[f.tier - 1].name : 'Fiamma spenta';
  return `
  ${pageHead('La tua serie', 'Ogni giorno in cui fai abbastanza abitudini la fiamma si accende. Più giorni di fila, più cambia colore.')}
  <section class="grid">
    <article class="card span-12 serie-top is-${f.state}">
      <div class="serie-cat"><button type="button" class="cat-btn" data-act="catPoke" aria-label="Accarezza il gatto">${CIELO}${MLCat.svg(mood, f.cur)}${NEBBIA}</button></div>
      <div class="serie-fire"><span class="serie-fl">${flameSvg()}${f.state === 'lit' ? embers(10) : ''}</span><p class="serie-num"><b>${f.cur}</b><span>${f.cur === 1 ? 'giorno di fila' : 'giorni di fila'}</span></p><p class="serie-tier">${tierLbl}</p><p class="bubble flat" id="catSay" aria-live="polite">${esc(catLine(f, mood))}</p></div>
      <div class="figs band serie-figs">${fig(sk.best, 'record')}${fig(f.next ? f.next - f.cur : '—', f.next ? `giorni a ${MS_NAME[f.next]}` : 'traguardi tutti presi')}${fig(f.nextTier ? f.nextTier.min - f.cur : '—', f.nextTier ? `giorni alla ${f.nextTier.name.toLowerCase()}` : 'colori tutti sbloccati')}</div>
      ${NATIVE && window.MLVideo && f.cur ? `<button type="button" class="btn largo" data-act="video" data-v="serie">${icon('video')} Crea il video</button>` : ''}
    </article>
    ${gattoHtml()}
    <article class="card span-12">
      ${cardHead('I colori della fiamma', 'si sbloccano con i giorni di fila')}
      ${tiersHtml()}
    </article>
    <article class="card span-7">
      ${cardHead('Ultime 5 settimane', '<span class="mf-legend"><i class="lit"></i>accesa <i class="miss"></i>spenta <i class="rest"></i>riposo</span>')}
      ${monthFlames()}
    </article>
    <article class="card span-5">
      ${cardHead('Come funziona')}
      <ul class="how">
        <li>La fiamma di oggi si accende quando fai almeno il <b>${Math.round(thr() * 100)}%</b> delle abitudini in programma. La soglia si cambia in Impostazioni.</li>
        <li>Se è una giornata no puoi scegliere un <b>giorno leggero</b>: due o tre abitudini essenziali bastano. Vale al massimo ${leggeriMax()} volte in 7 giorni.</li>
        <li>I giorni senza abitudini in programma sono riposo: la serie non si spezza.</li>
        <li>Se salti un giorno la serie riparte da zero e la fiamma torna arancio. Il record resta.</li>
        <li>La medaglia del gatto conta i giorni di fila. La sua età e i premi invece contano <b>tutti</b> i giorni accesi: quelli non li perdi mai.</li>
      </ul>
    </article>
    <article class="card span-12">
      ${cardHead('Traguardi', `record: ${plural(sk.best, 'giorno', 'giorni')}`)}
      ${milestonesHtml()}
    </article>
  </section>`;
}
function milestonesHtml() {
  const f = fireState();
  return `<div class="ms-grid">${MILESTONES.slice(0, 12).map(m => {
    const got = f.best >= m, nx = m === f.next && !got, p = nx ? (f.cur - f.prev) / (m - f.prev) : 0;
    return `<div class="ms ${got ? 'got' : ''} ${nx ? 'next' : ''}"><span class="ms-ring" style="--p:${clamp01(p).toFixed(3)}"><span class="ms-in">${icon('flame')}<b>${m}</b></span></span><span class="ms-n">${MS_NAME[m]}</span><small>${got ? 'Raggiunto' : nx ? (m - f.cur === 1 ? 'Manca 1 giorno' : `Mancano ${m - f.cur} giorni`) : `${m} giorni`}</small></div>`;
  }).join('')}</div>`;
}
// festa quando la fiamma di oggi si accende (una volta al giorno)
function festaSe(primaAccesa) {
  const f = fireState();
  if (!primaAccesa && f.lit && S.lastIgnite !== dkey(today0())) ignite(f);
  else { MLCat.bravo(); if (f.s && f.c === f.s) toast('Giornata perfetta! Tutte le abitudini fatte'); }
}
function ignite(f) {
  const tk = dkey(today0());
  if (S.lastIgnite === tk) return;
  S.lastIgnite = tk; save();
  native({ type: 'haptic', kind: 'success' });
  const isMs = MILESTONES.includes(f.cur), newTier = isTierDay(f.cur);
  // età nuova e premi nuovi: glieli mette subito
  const gt = gattoS(), gi = giorniInsieme(), st = stadioDi(gi), eraN = Math.min(gt.visti ?? gi, gi), cresciuto = st > stadioDi(eraN), nuovi = PREMI.filter(p => p.giorni > eraN && p.giorni <= gi);
  nuovi.forEach(p => { gt.su[p.posto] = p.val; }); gt.visti = gi; save(); vestiGatto();
  const el = document.createElement('div');
  el.className = 'ignite' + (isMs || newTier || cresciuto || nuovi.length ? ' is-ms' : '') + (isMs + newTier + cresciuto + (nuovi.length > 0) > 1 ? ' fitto' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Serie accesa'); el.dataset.act = 'igClose';
  el.innerHTML = `<div class="ig-glow" aria-hidden="true"></div><div class="ig-box">
    <div class="ig-stage">${CIELO}<div class="ig-flame is-lit">${flameSvg()}${embers(14)}</div><div class="ig-cat">${MLCat.svg('party', f.cur)}</div>${NEBBIA}</div>
    <p class="ig-num"><b id="igNum">${Math.max(0, f.cur - 1)}</b></p>
    <p class="ig-lbl">${f.cur === 1 ? 'giorno di fila' : 'giorni di fila'}</p>
    ${isMs ? `<p class="ig-ms"><span>Traguardo sbloccato</span><b>${MS_NAME[f.cur]}</b></p>` : ''}
    ${newTier ? `<p class="ig-tier"><span class="ig-sw hot">${flameSvg()}</span><span><small>Nuovo colore sbloccato</small><b>${TIERS[f.tier - 1].name}</b></span></p>` : ''}
    ${cresciuto ? `<p class="ig-ms"><span>Il gatto è cresciuto</span><b>Adesso è ${ETA[st].nome}</b></p>` : ''}
    ${nuovi.length ? `<div class="ig-premi">${nuovi.slice(-3).map(p => `<p class="ig-premio">${premioImg(p)}<span><small>Nuovo premio</small><b>${p.nome}</b></span></p>`).join('')}</div>` : ''}
    ${!isMs && !newTier && !cresciuto && !nuovi.length ? `<p class="ig-line">${IGNITE_LINES[dayNum(tk) % IGNITE_LINES.length]}</p>` : ''}
    <button type="button" class="btn gold" data-act="igClose">Continua</button>${NATIVE && window.MLVideo && (isMs || cresciuto) ? `<button type="button" class="btn ghost" data-act="video" data-v="${isMs ? 'serie' : 'crescita'}">${icon('video')} Crea il video</button>` : ''}</div>`;
  document.body.appendChild(el);
  if (cresciuto) { MLCat.guarda(); MLCat.cresci(etaDi(ETA[st - 1].min)); }
  const n = el.querySelector('#igNum');
  setTimeout(() => { n.textContent = f.cur; n.classList.add('pop'); if (isMs) native({ type: 'haptic', kind: 'heavy' }); }, reduceMotion() ? 0 : 950);
  setTimeout(() => { const b = el.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, 60);
}

// ---------------------------------------------------------
// App iPhone: widget e notifiche (solo dentro l'app nativa)
// ---------------------------------------------------------
const NATIVE = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lynq);
const native = msg => { if (NATIVE) { try { window.webkit.messageHandlers.lynq.postMessage(msg); } catch (e) {} } };
const PUSH_LINES = [
  'La serie non si tiene da sola. Tocca a te, oggi.',
  'Nessuno verrà a farlo al posto tuo. Alzati e accendila.',
  'Hai promesso a te stesso di non mollare. Mantieni la parola.',
  'Cinque minuti adesso valgono più di un\'ora domani.',
  'Non serve la voglia. Serve iniziare.',
  'Il te di domani ti ringrazia per quello che fai stasera.',
  'Stanco? Fallo stanco. È lì che si diventa forti.',
  'Un giorno saltato diventa due. Non aprire quella porta.',
  'Chi vuoi essere tra un anno lo decidi stasera.',
  'Non trattare con la pigrizia. Vince sempre lei, se tratti.',
  'Piccolo, ma fatto. Questo è il segreto.',
  'Gli altri mollano adesso. Tu no.',
  'La disciplina è ricordarti cosa vuoi davvero.',
  'Hai già fatto la parte difficile: iniziare. Non buttarla.',
  'Ogni giorno acceso è una prova che ce la fai.',
  'Non conta come ti senti. Conta cosa fai.',
  'Se fosse facile lo farebbero tutti. Fallo tu.',
  'La fiamma si spegne a mezzanotte. Hai ancora tempo.',
  'Oggi è un mattone. Mettilo.',
  'Il risultato arriva a chi si presenta ogni giorno.'
];
function nativeSync() {
  if (!NATIVE) return;
  const t = today0(), tk = dkey(t), f = fireState(), days = [];
  for (let i = 0; i < 14; i++) {
    const d = addDays(t, i), k = dkey(d), q = quoteOfDay(k), sc = sortHabits(activeHabits().filter(h => scheduledOn(h, d)));
    days.push({ date: k, quote: q ? q.text : '', author: q ? q.author : '', habits: sc.length, goal: goalOf(sc.length), ids: sc.map(h => h.id), nudge: (fraseBreve('azione', i) || {}).text || '' });
  }
  native({ type: 'summary', data: {
    today: tk, streak: f.cur, best: f.best, lit: f.lit, need: f.need, scheduled: f.s, done: f.c, goal: f.goal,
    next: f.next || 0, nextName: f.next ? MS_NAME[f.next] : '', tier: f.tier, tierName: f.cur ? TIERS[f.tier - 1].name : 'Fiamma spenta', mood: catMood(f), missing: todayHabits().filter(h => !isDone(h.id, tk) && (!f.light || S.light[tk].includes(h.id))).map(h => h.name),
    items: activeHabits().map(h => ({ id: h.id, name: h.name, icon: h.icon, when: h.when || '' })), doneIds: todayHabits().filter(h => isDone(h.id, tk)).map(h => h.id), light: f.light ? S.light[tk] : [], goalFull: goalOf(f.s),
    name: S.profile.name || '', notif: S.notif, days, lines: ((S.misura && MLMisura.TONI[S.misura.tono]) || {}).push || PUSH_LINES
  } });
  // la fiamma può aver aperto o chiuso le app
  if (FOCUS) focusChiedi('stato');
}
const nativeSyncSoon = debounce(nativeSync, 400);
// porta nello storico le spunte fatte dal widget (solo abitudini e giorni che esistono)
function prendiTocchi(list) {
  let n = 0, ult = 0; const tk = dkey(today0());
  for (const x of Array.isArray(list) ? list : []) {
    if ((x.t || 0) <= (S.tocco || 0)) continue; // già preso
    ult = Math.max(ult, x.t);
    const h = S.habits.find(y => y.id === x.id);
    if (!h || !/^\d{4}-\d\d-\d\d$/.test(x.day) || x.day > tk || isDone(h.id, x.day) === !!x.v) continue;
    setDone(h.id, x.day, !!x.v); n++;
  }
  if (ult) { S.tocco = ult; save(); }
  if (S.tocco) native({ type: 'tocchiOk', t: S.tocco });
  return n;
}
// l'app iPhone chiama queste funzioni
window.MLNative = {
  // tocchi sulla barra di vetro disegnata da iOS
  barra: v => { if (v === 'altro') ACTIONS.more(); else if (v === 'piu') ACTIONS.fab(); else if (route() === v) window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); else go(v); },
  notifStatus: st => { const was = ui.notifStatus; ui.notifStatus = st; if (was !== st && ['impostazioni', 'home'].includes(route())) render(); nativeSyncSoon(); },
  // spunte fatte dal widget senza aprire l'app
  tocchi: list => { const prima = fireState().lit; if (prendiTocchi(list)) { render(); festaSe(prima); } },
  focus: () => { focusChiedi('stato'); nuvolaVai(); },
  accesso: url => accessoRitorno(url),
  open: r => { if (VIEWS[r]) { if (r === 'frasi') { ui.qShift = 0; ui.qPick = null; } go(r); } }
};

// ---------------------------------------------------------
// Calcoli: task, diario, obiettivi
// ---------------------------------------------------------
// età alla Lunatask: se il giorno scelto è passato conta da quel giorno, altrimenti dalla creazione
function taskAge(t) {
  const tk = dkey(today0());
  const from = t.when && t.when <= tk ? t.when : t.createdAt;
  return Math.max(0, daysBetween(parseKey(from), today0()));
}
const taskRank = t => (t.status === 'doing' ? 100 : 0) + (t.pri ?? 1) * 10;
const sortTasks = list => list.slice().sort((a, b) => (taskRank(b) - taskRank(a)) || (taskAge(b) - taskAge(a)));
const openTasksSorted = () => { const tk = dkey(today0()); return sortTasks(S.tasks.filter(t => t.status !== 'done' && (!t.when || t.when <= tk))); };
const hasEntry = k => { const e = S.journal[k]; return !!(e && (e.mood || e.day || e.thoughts || e.good || e.tomorrow)); };
const wordCount = s => (String(s || '').trim().match(/\S+/g) || []).length;
const wordsLbl = n => n === 1 ? '1 parola' : `${n} parole`;
const hasText = k => { const e = S.journal[k]; return !!(e && (e.day || e.thoughts || e.good || e.tomorrow)); };
function writingStreak() {
  let t = today0(), n = 0;
  if (!hasEntry(dkey(t))) t = addDays(t, -1);
  while (hasEntry(dkey(t))) { n++; t = addDays(t, -1); }
  return n;
}
const stepsProg = g => { const total = g.steps.length, done = g.steps.filter(s => s.done).length; return { total, done, pct: total ? done / total : null }; };
const goalTarget = (id) => { const g = S.goals[id]; const start = g.startedAt ? parseKey(g.startedAt) : today0(); return addMonths(start, HZ[id].months); };
const goalFilled = g => !!(g.where.trim() || g.how.trim() || g.steps.length);
// legame abitudini ↔ umore
function moodInsights(days = 90) {
  const t = today0(), res = [];
  for (const h of activeHabits()) {
    const a = [], b = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(t, -i), k = dkey(d), m = S.journal[k] && S.journal[k].mood;
      if (!m || !scheduledOn(h, d)) continue;
      (isDone(h.id, k) ? a : b).push(m);
    }
    if (a.length >= 3 && b.length >= 3) { const ma = avg(a), mb = avg(b); res.push({ h, ma, mb, diff: ma - mb, rel: (ma - mb) / mb }); }
  }
  return res.sort((x, y) => y.rel - x.rel);
}

// ---------------------------------------------------------
// Pezzi grafici
// ---------------------------------------------------------
const clamp01 = v => Math.max(0, Math.min(1, v || 0));
const barHtml = v => `<span class="bar" aria-hidden="true"><i style="--v:${clamp01(v).toFixed(3)}"></i></span>`;
const pageHead = (title, lead = '', actions = '') => `<header class="head"><div class="head-text"><h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div>${actions ? `<div class="head-actions">${actions}</div>` : ''}</header>`;
const cardHead = (title, aside = '') => `<div class="card-head"><h2>${title}</h2>${aside ? `<div class="card-aside">${aside}</div>` : ''}</div>`;
const empty = (title, text, btn = '') => `<div class="empty"><p class="empty-t">${title}</p><p>${text}</p>${btn ? `<div class="empty-a">${btn}</div>` : ''}</div>`;
const fig = (value, label) => `<div class="fig"><span class="fig-v">${value}</span><span class="fig-l">${label}</span></div>`;

// grafici SVG (si ridisegnano quando cambia la larghezza); colori solo da CSS
let CHARTS = [];
const chart = (id, fn) => CHARTS.push([id, fn]);
function runCharts() { for (const [id, fn] of CHARTS) { const el = document.getElementById(id); if (el) fn(el); } }
function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = ((x0 + x1) / 2).toFixed(1); d += ` C${cx},${y0.toFixed(1)} ${cx},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`; }
  return d;
}
function axisLabels(labels, x, H, W, L, R, centered) {
  const n = labels.length, step = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((W - L - R) / 72))));
  let g = '';
  labels.forEach((l, i) => { if (i === n - 1 || (i % step === 0 && n - 1 - i >= step * .7)) g += `<text class="ax" x="${x(i)}" y="${H - 6}" text-anchor="${i === n - 1 ? 'end' : i === 0 && !centered ? 'start' : 'middle'}">${esc(l.short)}</text>`; });
  return g;
}
function drawLine(el, { labels, series, height }) {
  const W = Math.max(260, el.clientWidth || 600), H = height || (W < 500 ? 170 : 210), L = 40, R = 14, T = 12, B = 26, n = labels.length;
  const x = i => L + (W - L - R) * (n === 1 ? .5 : i / (n - 1)), y = v => T + (H - T - B) * (1 - v);
  let g = `<defs><linearGradient id="${el.id}-f" x1="0" y1="0" x2="0" y2="1"><stop class="st-a" offset="0"/><stop class="st-b" offset="1"/></linearGradient></defs>`;
  [0, .5, 1].forEach(v => g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`);
  for (const s of series) {
    const runs = []; let run = [];
    s.values.forEach((v, i) => { if (v == null) { if (run.length) runs.push(run); run = []; } else run.push([x(i), y(v)]); });
    if (run.length) runs.push(run);
    for (const r of runs) {
      if (r.length < 2) continue;
      const d = smooth(r);
      if (s.area) g += `<path d="${d} L${r[r.length - 1][0]},${y(0)} L${r[0][0]},${y(0)} Z" fill="url(#${el.id}-f)"/>`;
      g += `<path class="ln ${s.cls}" d="${d}"/>`;
    }
    const big = n <= 31;
    s.values.forEach((v, i) => { if (v != null && (big || i === n - 1)) g += `<circle class="pt ${s.cls}" cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 4.2 : 2.4}"><title>${esc(labels[i].full)}, ${esc(s.name.toLowerCase())}: ${s.fmt(v)}</title></circle>`; });
  }
  g += axisLabels(labels, x, H, W, L, R, false);
  el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.setAttribute('height', H); el.innerHTML = g;
}
function drawBars(el, { labels, values, height }) {
  const W = Math.max(260, el.clientWidth || 600), H = height || 170, L = 40, R = 8, T = 10, B = 26, n = values.length, bw = (W - L - R) / n;
  const y = v => T + (H - T - B) * (1 - v);
  let g = '';
  [0, .5, 1].forEach(v => g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`);
  values.forEach((v, i) => {
    const last = i === n - 1, h = v == null ? 2 : Math.max(2, (H - T - B) * v);
    const cls = v == null ? 'b-none' : last ? 'b-last' : v < .5 ? 'b-low' : 'b-ok';
    g += `<rect class="${cls}" x="${L + i * bw + bw * .18}" y="${y(0) - h}" width="${Math.max(2, bw * .64)}" height="${h}" rx="2"><title>${esc(labels[i].full)}: ${pct(v)}</title></rect>`;
  });
  g += axisLabels(labels, i => L + i * bw + bw / 2, H, W, L, R, true);
  el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.setAttribute('height', H); el.innerHTML = g;
}
function dayLabels(n) {
  const t = today0(), out = [];
  for (let i = n - 1; i >= 0; i--) { const d = addDays(t, -i); out.push({ d, short: i === 0 ? 'Oggi' : `${d.getDate()}/${d.getMonth() + 1}`, full: i === 0 ? 'Oggi' : `${WD[d.getDay()]} ${fmtShort(d)}` }); }
  return out;
}
const completionSeries = labels => ({ name: 'Abitudini fatte', cls: 's-habit', area: true, fmt: pct, values: labels.map(l => dayStats(l.d).pct) });
const moodSeries = labels => ({ name: 'Umore', cls: 's-mood', fmt: v => MOODS[Math.round(v * 4) + 1], values: labels.map(l => { const e = S.journal[dkey(l.d)]; return e && e.mood ? (e.mood - 1) / 4 : null; }) });

// matrice abitudini × giorni: la firma dell'app
const cellCls = (done, isT) => done ? 'c-done' + (isT ? ' is-today' : '') : isT ? 'c-today' : 'c-miss';
function matrixHtml(past = 20, future = 6) {
  const t = today0(), tk = dkey(t), hs = sortHabits(activeHabits());
  if (!hs.length) return empty('Nessuna abitudine', 'Crea la prima abitudine: qui ogni giorno diventa una casella da riempire.', `<button class="btn gold" data-act="newHabit">${icon('plus')} Nuova abitudine</button>`);
  const cols = []; for (let i = -past; i <= future; i++) cols.push(addDays(t, i));
  let h = `<div class="matrix-wrap" id="mx" data-keep-scroll><table class="matrix"><thead><tr><th class="name-h"></th>${cols.map(d => `<th class="${dkey(d) === tk ? 'today' : ''}" scope="col"><span class="wd">${WD1[d.getDay()]}</span>${d.getDate()}</th>`).join('')}<th class="rate-h" scope="col">30 gg</th></tr></thead><tbody>`;
  for (const hb of hs) {
    h += `<tr><td class="name"><div class="row"><span class="ic">${icon(hb.icon)}</span><span class="t"><span>${esc(hb.name)}</span><small>${daysLabel(hb.days)}</small></span></div></td>`;
    for (const d of cols) {
      const k = dkey(d);
      if (!scheduledOn(hb, d)) { h += '<td><span class="cell c-off"></span></td>'; continue; }
      if (k > tk) { h += '<td><span class="cell c-up"></span></td>'; continue; }
      const done = isDone(hb.id, k), isT = k === tk, when = isT ? 'oggi' : fmtShort(d);
      h += `<td><button class="cell ${cellCls(done, isT)}" data-act="toggleHabit" data-h="${hb.id}" data-d="${k}" title="${esc(hb.name)}, ${when}" aria-label="${esc(hb.name)}, ${when}: ${done ? 'fatta' : 'da fare'}" aria-pressed="${done}">${done ? CHECK : ''}</button></td>`;
    }
    h += `<td class="rate">${pct(habitRate(hb, 30).pct)}</td></tr>`;
  }
  return h + `</tbody></table></div>
  <div class="legend"><span><i class="cell c-done">${CHECK}</i>Fatta</span><span><i class="cell c-miss"></i>Saltata</span><span><i class="cell c-today"></i>Da fare oggi</span><span><i class="cell c-up"></i>In arrivo</span><span><i class="cell c-off"></i>Non prevista</span><span>Puoi toccare anche i giorni passati per correggerli.</span></div>`;
}
function scrollMatrixToToday() {
  const mw = $('#mx'); if (!mw || mw.dataset.restored) return;
  const th = mw.querySelector('th.today'); if (!th) return;
  mw.scrollLeft = Math.max(0, th.offsetLeft + th.offsetWidth * (mw.clientWidth < 600 ? 2 : 7) - mw.clientWidth);
}

// ---------------------------------------------------------
// Frasi motivazionali (archivio in quotes.js)
// ---------------------------------------------------------
function qid(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
const THEMES = window.ML_THEMES || {};
const QUOTES = (window.ML_QUOTES || []).map(([text, author, theme]) => ({ id: qid(text), text, author: author || '', theme }));
const VERE = QUOTES.filter(q => q.author);
const QBY = Object.fromEntries(QUOTES.map(q => [q.id, q]));
// una frase diversa ogni giorno: passo primo con il totale, così non si ripete per mesi
const dayNum = k => { const [y, m, d] = k.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
function quoteOfDay(k = dkey(today0()), shift = 0) {
  // solo citazioni vere, con il loro autore
  const n = VERE.length; if (!n) return null;
  // due giorni su tre dai temi scelti nelle domande
  const temi = S.misura && S.misura.temi, L = temi && temi.length && dayNum(k) % 3 ? VERE.filter(q => temi.includes(q.theme)) : VERE, l = L.length ? L : VERE;
  return l[((dayNum(k) * 137 + shift * 163) % l.length + l.length) % l.length];
}
const isFav = id => S.favs.includes(id);
const quoteBy = q => q.author ? esc(q.author) : '';
const favBtn = (q, big = false) => big
  ? `<button class="btn fav" data-act="quoteFav" data-id="${q.id}" aria-pressed="${isFav(q.id)}">${icon('star')}${isFav(q.id) ? 'Tra le preferite' : 'Salva tra le preferite'}</button>`
  : `<button class="icon-btn fav" data-act="quoteFav" data-id="${q.id}" aria-pressed="${isFav(q.id)}" aria-label="${isFav(q.id) ? 'Togli dalle preferite' : 'Salva tra le preferite'}" title="${isFav(q.id) ? 'Togli dalle preferite' : 'Salva tra le preferite'}">${icon('star')}</button>`;

// ---------------------------------------------------------
// Navigazione
// ---------------------------------------------------------
// Focus c'è solo dove l'app può davvero chiudere le altre app (iPhone, con il permesso di Apple)
const FOCUS = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lynqFocus);
const NAV = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'serie', label: 'Serie', icon: 'flame' },
  { id: 'abitudini', label: 'Abitudini', icon: 'list' },
  ...(FOCUS ? [{ id: 'focus', label: 'Focus', icon: 'shield' }] : []),
  { id: 'task', label: 'Task', icon: 'check' },
  { id: 'diario', label: 'Diario', icon: 'journal' },
  { id: 'obiettivi', label: 'Obiettivi', icon: 'target' },
  { id: 'progressi', label: 'Progressi', icon: 'chart' },
  { id: 'frasi', label: 'Frasi', icon: 'quote' },
  { id: 'impostazioni', label: 'Impostazioni', icon: 'gear' }
];
const TAB_MAIN = ['home', 'abitudini', FOCUS ? 'focus' : 'task', 'diario'];
function buildNav() {
  $('#nav').innerHTML = NAV.map(n => `<a href="#/${n.id}" data-nav="${n.id}">${icon(n.icon)}${n.label}</a>`).join('');
  $('#tabbar').innerHTML = NAV.filter(n => TAB_MAIN.includes(n.id)).map(n => `<a href="#/${n.id}" data-nav="${n.id}">${icon(n.icon)}${n.label}</a>`).join('') + `<button type="button" data-act="more" data-nav="altro">${icon('dots')}Altro</button>`;
}
// Nell'app per iPhone la barra e il + sono di vetro vero, disegnati da iOS: qui gli si dice solo quale voce è scelta e quando sparire
const BARRA = NATIVE && window.MLBarra;
let barraPrima = '';
function barra() {
  if (!BARRA) return;
  const r = route(), su = !document.body.classList.contains('no-scroll') && !$('.ignite');
  const m = { type: 'barra', voce: TAB_MAIN.includes(r) ? r : 'altro', su, piu: r !== 'impostazioni' }, k = JSON.stringify(m);
  if (k !== barraPrima) { barraPrima = k; native(m); }
}
if (BARRA) {
  document.documentElement.classList.add('nativa');
  new MutationObserver(barra).observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] });
}
const route = () => { const r = location.hash.replace(/^#\/?/, '').split('/')[0] || 'home'; return VIEWS[r] ? r : 'home'; };
let enterT;
function render() {
  const r = route(), same = r === ui.lastRoute, main = $('#main');
  const kept = {};
  if (same) $$('[data-keep-scroll]').forEach(el => { if (el.id) kept[el.id] = el.scrollLeft; });
  CHARTS = [];
  main.innerHTML = VIEWS[r]();
  for (const [id, x] of Object.entries(kept)) { const el = document.getElementById(id); if (el) { el.scrollLeft = x; el.dataset.restored = '1'; } }
  $$('[data-nav]').forEach(a => { const on = a.dataset.nav === r || (a.dataset.nav === 'altro' && !TAB_MAIN.includes(r)); a.classList.toggle('active', on); if (a.tagName === 'A') { if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
  vestiGatto(); fotoGatto();
  const fs = fireState(); document.documentElement.dataset.tier = Math.max(1, fs.tier); document.documentElement.dataset.fiamma = fs.state;
  $('#sideStreak').innerHTML = `<span class="side-fl is-${fs.state}">${icon('flame')}</span>${fs.cur}<span>${fs.cur === 1 ? 'giorno' : 'giorni'}</span>`;
  const fab = $('#fab'); if (fab) fab.hidden = r === 'impostazioni';
  barra(); runCharts(); scrollMatrixToToday(); autoGrow();
  if (ui.flash) { $$(ui.flash).forEach(el => el.classList.add('just')); ui.flash = null; }
  if (!same) {
    window.scrollTo(0, 0); ui.lastRoute = r;
    main.classList.remove('entering'); void main.offsetWidth; main.classList.add('entering');
    clearTimeout(enterT); enterT = setTimeout(() => main.classList.remove('entering'), 700);
  }
  document.title = r === 'home' ? 'Matrix Lynq' : `${NAV.find(n => n.id === r).label} | Matrix Lynq`;
}
function autoGrow(el) {
  (el ? [el] : $$('textarea')).forEach(t => { if (CSS.supports && CSS.supports('field-sizing', 'content')) return; t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 2, 84) + 'px'; });
}

// ---------------------------------------------------------
// Pagina: HOME
// ---------------------------------------------------------
function viewHome() {
  const t = today0(), tk = dkey(t), m = periodStats(30), hs = todayHabits(), sk = streakInfo(), st = dayStats(t);
  const hr = new Date().getHours(), sal = hr < 5 ? 'Buonanotte' : hr < 12 ? 'Buongiorno' : hr < 18 ? 'Buon pomeriggio' : 'Buonasera';
  const name = S.profile.name ? esc(S.profile.name) : '';
  const entry = S.journal[tk] || {};
  const tasks = openTasksSorted().slice(0, 4);
  const q = quoteOfDay(tk, ui.qShift);
  if (!(S.misura && S.misura.semplice)) chart('homeTrend', el => { const l = dayLabels(30); drawLine(el, { labels: l, series: [completionSeries(l)] }); });
  const dayTitle = `${cap(WDF[t.getDay()])} ${t.getDate()} ${MESI[t.getMonth()]}`;
  return `
  <header class="head home-head"><div class="head-text"><p class="home-date">${dayTitle}</p><h1>${sal}${name ? `, ${name}` : ''}</h1></div><div class="home-dx"><a class="vetro-b serie-p is-${fireState().state}" href="#/serie" aria-label="La tua serie: ${plural(sk.cur, 'giorno', 'giorni')}">${icon('flame')}<b>${sk.cur}</b></a><a class="vetro-b io" href="#/impostazioni" aria-label="Impostazioni">${name ? cap(name).charAt(0) : icon('gear')}</a></div><div class="head-actions"><button class="btn" data-act="newTask">${icon('plus')} Task</button><button class="btn gold" data-act="newHabit">${icon('plus')} Abitudine</button></div></header>
  <section class="grid">
    ${q ? `<article class="span-12 card quote-day cima">
      <blockquote class="${ui.qFresh ? 'fresh' : ''}${q.text.length > 95 ? ' lunga' : ''}"><p>${esc(q.text)}</p><footer>${quoteBy(q)}</footer></blockquote>
      <div class="q-actions"><button class="btn sm" data-act="homeQuoteNext">Un'altra</button>${favBtn(q)}<a class="link" href="#/frasi">Tutte le frasi</a></div>
    </article>` : ''}
    ${heroCard()}
    ${misuraCard()}
    ${filoCard(hs)}
    <div class="span-6 stack">
    ${eQuesteOra() ? eQuesteCard() : `<article class="card">
      ${cardHead('Prossimi task', `<a class="link" href="#/task">Tutti i task</a>`)}
      <form class="quick-add" data-form="quickTask"><input name="name" maxlength="120" placeholder="Aggiungi un task e premi Invio" aria-label="Nuovo task" autocomplete="off" enterkeyhint="done"></form>
      ${tasks.length ? `<div class="rows">${tasks.map(taskRow).join('')}</div>` : empty('Niente da fare', 'Scrivi qui sopra la prossima cosa importante.')}
    </article>`}

    <article class="card">
      ${cardHead('Come ti senti oggi?')}
      <div class="moods sm">${[1, 2, 3, 4, 5].map(v => `<button class="mood ${entry.mood === v ? 'on' : ''}" style="--mc:${MOOD_COL[v]}" data-act="fabMood" data-v="${v}" aria-label="${MOODS[v]}" aria-pressed="${entry.mood === v}" title="${MOODS[v]}">${face(v)}<span class="ml">${MOODS[v]}</span></button>`).join('')}</div>
      <a class="write-cta" href="#/diario" data-act="diaryOpen" data-k="${tk}"><span class="ic">${icon('pen')}</span><span><b>${hasText(tk) ? 'Continua a scrivere' : 'Scrivi la tua pagina di oggi'}</b><small>${hasText(tk) ? wordsLbl(wordCount((S.journal[tk] || {}).thoughts)) : 'Quello che pensi, quello che vuoi'}</small></span>${icon('right')}</a>
      ${S.misura && S.misura.semplice ? '' : `<div class="sec">${visionBlock()}</div>`}
    </article>
    </div>

    ${S.misura && S.misura.semplice ? '' : `<article class="card span-12">
      ${cardHead('Matrice delle abitudini', `<div class="figs inline">${fig(st.s ? pct(st.pct) : '—', 'oggi')}${fig(pct(m.pct), 'ultimi 30 giorni')}${fig(sk.best, 'record')}</div>`)}
      ${matrixHtml(20, 6)}
    </article>
    <article class="card span-12">
      ${cardHead('Andamento', 'abitudini fatte negli ultimi 30 giorni')}
      <svg class="chart" id="homeTrend" role="img" aria-label="Percentuale di abitudini fatte ogni giorno negli ultimi 30 giorni"></svg>
    </article>`}
  </section>`;
}
// ---------------------------------------------------------
// Il filo di oggi: le abitudini dalla mattina alla sera, fino alla fiamma
// ---------------------------------------------------------
const MOMENTI = [['mattina', 'Mattina'], ['', 'Quando vuoi'], ['pomeriggio', 'Pomeriggio'], ['sera', 'Sera']];
const momentoOra = () => { const h = new Date().getHours(); return h >= 5 && h < 13 ? 'mattina' : h >= 13 && h < 18 ? 'pomeriggio' : 'sera'; };
// l'anello intorno al gatto: tanti pezzi quante abitudini servono per accendere la fiamma
function anello(goal, got) {
  const n = Math.max(1, goal), gap = n > 1 ? 1.6 : 0;
  return `<svg class="anello" viewBox="0 0 100 100" aria-hidden="true">${[...Array(n)].map((_, i) => `<circle cx="50" cy="50" r="46" pathLength="${n * 10}" stroke-dasharray="${10 - gap} ${n * 10}" stroke-dashoffset="${-(i * 10 + gap / 2)}"${i < got ? ' class="on"' : ''}/>`).join('')}</svg>`;
}
function filoCard(hs) {
  const tk = dkey(today0()), f = fireState(), ora = momentoOra(), fatte = hs.filter(h => isDone(h.id, tk)).length, L = f.light ? S.light[tk] : null;
  const testa = cardHead('Il filo di oggi', hs.length ? `<span class="today-count${fatte === hs.length ? ' all' : ''}">${fatte} su ${hs.length}</span>` : '');
  if (!hs.length) return `<article class="card span-6 today-card">${testa}${activeHabits().length ? empty('Oggi niente in programma', 'Goditi la giornata: la serie resta accesa.') : empty('Nessuna abitudine', 'Aggiungi la prima: piccola e facile.', `<button class="btn gold" data-act="newHabit">${icon('plus')} Nuova abitudine</button>`)}</article>`;
  let righe = '', prima = false, primo = true;
  for (const [w, nome] of MOMENTI) {
    const lista = hs.filter(h => (h.when || '') === w); if (!lista.length) continue;
    const mancano = lista.filter(h => !isDone(h.id, tk)).length;
    righe += `<div class="filo-h${primo ? ' primo' : ''}${prima ? ' su' : ''}${w === ora ? ' ora' : ''}"><h3>${nome}</h3>${w === ora ? '<span class="filo-ora">adesso</span>' : ''}${mancano > 1 ? `<button type="button" class="link" data-act="passi" data-w="${w}">Un passo alla volta</button>` : ''}</div>`;
    for (const h of lista) {
      const ok = isDone(h.id, tk), s = habitStreak(h).cur, ess = L && L.includes(h.id);
      const sotto = L ? (ess ? 'Essenziale oggi' : ok ? 'In più' : 'Oggi può aspettare') : s ? `${plural(s, 'giorno', 'giorni')} di fila` : 'Si comincia oggi';
      righe += `<div class="nodo${ok ? ' done' : ''}${prima ? ' su' : ''}${L ? (ess ? ' ess' : ' extra') : ''}"><button type="button" class="nodo-b" data-act="toggleHabit" data-h="${h.id}" data-d="${tk}" aria-pressed="${ok}"><span class="nodo-c">${icon(h.icon)}${ok ? `<i>${CHECK}</i>` : ''}</span><span class="t"><span>${esc(h.name)}</span><small>${sotto}</small></span></button>${ok ? '' : `<button type="button" class="icon-btn" data-act="focusSu" data-h="${h.id}" title="Concentrati con il gatto" aria-label="Timer con il gatto: ${esc(h.name)}">${icon('timer')}</button>`}</div>`;
      prima = ok; primo = false;
    }
  }
  const foto = f.lit ? 'happy' : { party: 'happy', hello: 'cheer' }[catMood(f)] || catMood(f), extra = f.s - f.c;
  const titolo = f.lit ? 'Fiamma accesa' : 'Qui si accende la fiamma';
  const testo = f.lit ? (extra ? `La luce è arrivata. ${extra === 1 ? 'L\'altra è' : `Le altre ${extra} sono`} in più.` : 'Tutto il filo è acceso. Giornata perfetta.')
    : f.light ? `Giorno leggero: ${f.need === 1 ? 'manca' : 'mancano'} ${f.need} ${f.need === 1 ? 'essenziale' : 'essenziali'}.`
    : f.got ? `${f.need === 1 ? 'Ne manca 1' : `Ne mancano ${f.need}`}: ne servono ${f.goal} su ${f.s}.` : `Ne servono ${f.goal} su ${f.s}, in qualsiasi ordine.`;
  const miei = S.routines.filter(x => routinePassi(x).length);
  const piede = [
    f.light && !f.lit ? '<button type="button" class="link" data-act="leggeroVia">Torna al giorno normale</button>' : '',
    !f.light && leggeroOk(f) ? '<button type="button" class="link" data-act="leggero">Giornata no? Giorno leggero</button>' : '',
    '<a class="link" href="#/abitudini">Gestisci le abitudini</a>'
  ].filter(Boolean).join('');
  return `<article class="card span-6 today-card">${testa}
    ${miei.length ? `<div class="chips filo-rt">${miei.map(x => `<button type="button" class="chip" data-act="routineVia" data-id="${x.id}">${icon(autoIcon(x.name) || 'list')}${esc(x.name)}<span class="count">${routinePassi(x).length}</span></button>`).join('')}</div>` : ''}
    <div class="filo${f.lit ? ' acceso' : ''}">${righe}
      <div class="filo-fine${prima ? ' su' : ''}"><span class="filo-gatto">${anello(f.lit ? 1 : f.goal, f.lit ? 1 : f.got)}<img src="gatto/${foto}.webp" alt="" width="420" height="574" draggable="false"></span><span class="t"><b>${titolo}</b><small>${testo}</small></span></div>
    </div>
    <p class="card-foot filo-piede">${piede}</p>
  </article>`;
}

// ---------------------------------------------------------
// Giorno leggero: due o tre abitudini essenziali tengono viva la fiamma
// ---------------------------------------------------------
const leggeriMax = () => (S.misura && S.misura.leggeri) || 2;
const leggeriUsati = () => { let n = 0; for (let i = 1; i < 7; i++) if (dayStats(addDays(today0(), -i)).light) n++; return n; };
const leggeroOk = f => !f.light && !f.lit && f.goal > 2 && leggeriUsati() < leggeriMax();
function openLeggero() {
  const f = fireState(), tk = dkey(today0()), hs = todayHabits(); if (!leggeroOk(f)) return;
  const max = Math.min(3, f.goal - 1), ult = S.light[Object.keys(S.light).sort().pop()] || [];
  // parte da quelle già fatte, poi da quelle dell'ultima volta, poi da quelle con la serie più lunga
  const peso = h => (isDone(h.id, tk) ? 1e6 : 0) + (ult.includes(h.id) ? 1e5 : 0) + habitStreak(h).cur;
  const scelte = hs.slice().sort((a, b) => peso(b) - peso(a)).slice(0, Math.min(2, max)).map(h => h.id);
  openModal(`<form data-form="leggero" data-max="${max}">
    <div class="modal-head"><h2>Giorno leggero</h2><button type="button" class="icon-btn" data-act="closeModal" aria-label="Chiudi">${icon('x')}</button></div>
    <p>Le giornate no capitano. Scegli ${max > 2 ? 'due o tre abitudini' : 'due abitudini'} che contano davvero: se fai quelle, la fiamma resta accesa.</p>
    <div class="suggest uno">${hs.map(h => `<label><input type="checkbox" name="h" value="${h.id}" ${scelte.includes(h.id) ? 'checked' : ''}><span class="ic">${icon(h.icon)}</span>${esc(h.name)}${isDone(h.id, tk) ? '<small>già fatta</small>' : ''}</label>`).join('')}</div>
    <p class="hint">Si può usare ${leggeriMax()} volte in 7 giorni${leggeriUsati() === leggeriMax() - 1 ? ', questa è l\'ultima' : ''}: così la fiamma resta vera.</p>
    <div class="modal-actions"><span class="sp"></span><button type="button" class="btn ghost" data-act="closeModal">Annulla</button><button type="submit" class="btn gold">Oggi vado leggero</button></div>
  </form>`);
}

// ---------------------------------------------------------
// "E queste?": la sera, i task rimasti uno alla volta
// ---------------------------------------------------------
const SERA = 19;
// decide un task della sera, con la possibilità di tornare indietro
function eqDecidi(id, fn, msg) {
  const t = findTask(id); if (!t) return;
  const prima = S.tasks.slice(), copia = { ...t };
  fn(t); save();
  const c = $('.eq-c'), poi = () => { render(); toast(eQuesteOra() ? msg : `${msg}. Testa libera, a domani`, () => { S.tasks = prima; for (const k of Object.keys(t)) delete t[k]; Object.assign(t, copia); }); };
  if (c && !reduceMotion()) { c.classList.add('via'); setTimeout(poi, 180); } else poi();
}
// quelli di oggi o già scaduti, non quelli scritti da poco (li hai appena pensati)
const avanzi = () => openTasksSorted().filter(t => !(t.ts && Date.now() - t.ts < 3 * 36e5));
const eQuesteOra = () => new Date().getHours() >= SERA && S.basta !== dkey(today0()) && avanzi().length > 0;
function eQuesteCard() {
  const l = avanzi(), t = l[0], eta = taskAge(t), n = t.moved || 0;
  const sotto = n >= 3 ? `L'hai già spostata ${n} volte. Forse è troppo grande, o non ti serve più.` : n ? `Già spostata ${n === 1 ? 'una volta' : `${n} volte`}.` : eta ? `È qui da ${plural(eta, 'giorno', 'giorni')}.` : 'Era per oggi.';
  return `<article class="card eq" id="eQueste">
    ${cardHead('E queste?', l.length > 1 ? `<span class="count">ne restano ${l.length}</span>` : 'l\'ultima')}
    <div class="eq-c" data-task="${t.id}"><p class="eq-n">${esc(t.name)}</p><p class="eq-s">${sotto}</p></div>
    <div class="eq-a"><button type="button" class="btn gold" data-act="eqFatto" data-id="${t.id}">${CHECK} Fatto</button><button type="button" class="btn" data-act="eqDomani" data-id="${t.id}">${icon('right')} Domani</button><button type="button" class="btn" data-act="eqTogli" data-id="${t.id}">${icon('x')} Togli</button></div>
    <p class="card-foot filo-piede"><button type="button" class="link" data-act="eqBasta">Basta per stasera</button><button type="button" class="link" data-act="taskEdit" data-id="${t.id}">Modifica</button></p>
  </article>`;
}

// ---------------------------------------------------------
// Routine: più passi in fila, uno alla volta
// ---------------------------------------------------------
const MINUTI = [5, 10, 15, 20, 25, 30, 45, 60, 90];
const minOpzioni = (v, vuoto) => `<option value="0">${vuoto}</option>${[...new Set([...MINUTI, v])].filter(Boolean).sort((a, b) => a - b).map(m => `<option value="${m}" ${m === v ? 'selected' : ''}>${m} minuti</option>`).join('')}`;
const minAbitudine = h => h.min || minutiDa(h.name);
const passoDa = h => ({ h: h.id, n: h.name, ic: h.icon, m: minAbitudine(h), nota: h.note || '' });
// i passi di oggi: salta le abitudini archiviate, non previste o già fatte
function routinePassi(x) {
  const t = today0(), tk = dkey(t);
  return x.steps.map(p => {
    if (!p.h) return p.n ? { h: null, n: p.n, ic: autoIcon(p.n) || 'spark', m: p.m || 0, nota: '' } : null;
    const h = S.habits.find(y => y.id === p.h);
    return h && !h.archived && scheduledOn(h, t) && !isDone(h.id, tk) ? { ...passoDa(h), m: p.m || 0 } : null;
  }).filter(Boolean);
}
const passiTesto = n => `${n} ${n === 1 ? 'passo' : 'passi'}`;
function routineCard() {
  return `<article class="card" id="routine" style="margin-top:16px">${cardHead('Le tue routine', `<button type="button" class="btn sm" data-act="routineNuova">${icon('plus')} Nuova routine</button>`)}
    ${S.routines.length ? `<div class="rows">${S.routines.map(x => { const min = x.steps.reduce((a, p) => a + (p.m || 0), 0); return `<div class="arch-row"><span class="ic">${icon(autoIcon(x.name) || 'list')}</span><span class="t">${esc(x.name)}<small>${passiTesto(x.steps.length)}${min ? `, ${min} minuti` : ''}</small></span><button type="button" class="btn sm" data-act="routineVia" data-id="${x.id}">${icon('play')} Inizia</button><button type="button" class="icon-btn" data-act="routineModifica" data-id="${x.id}" aria-label="Modifica ${esc(x.name)}">${icon('edit')}</button></div>`; }).join('')}</div>`
      : '<p class="muted">Metti in fila più cose, per esempio Studio o Prima di dormire. Il gatto te le mostra una alla volta e segna le abitudini da solo.</p>'}
  </article>`;
}
function openRoutine(id) {
  const x = S.routines.find(y => y.id === id);
  ui.rt = x ? JSON.parse(JSON.stringify(x)) : { id: '', name: '', steps: [] };
  openModal(`<form data-form="routine">
    <div class="modal-head"><h2>${x ? 'Modifica routine' : 'Nuova routine'}</h2><button type="button" class="icon-btn" data-act="closeModal" aria-label="Chiudi">${icon('x')}</button></div>
    <label class="field"><span>Nome</span><input id="rtNome" name="name" maxlength="40" value="${esc(ui.rt.name)}" placeholder="Es. Studio" autocomplete="off" autofocus></label>
    <div id="rtCorpo">${rtCorpo()}</div>
    <div class="modal-actions">${x ? `<button type="button" class="btn ghost danger" data-act="routineElimina" data-id="${x.id}">${icon('trash')} Elimina</button>` : ''}<span class="sp"></span><button type="button" class="btn ghost" data-act="closeModal">Annulla</button><button type="submit" class="btn gold">Salva</button></div>
  </form>`);
}
function rtCorpo() {
  const st = ui.rt.steps, nome = p => p.h ? (S.habits.find(h => h.id === p.h) || {}).name || '' : p.n, ico = p => p.h ? (S.habits.find(h => h.id === p.h) || {}).icon : autoIcon(p.n) || 'spark';
  const libere = sortHabits(activeHabits()).filter(h => !st.some(p => p.h === h.id));
  return `<div class="field"><span>Passi, in ordine</span>${st.length ? `<ol class="rows rt-passi">${st.map((p, i) => `<li><span class="ic">${icon(ico(p))}</span><span class="t">${esc(nome(p))}</span><select data-rtmin="${i}" aria-label="Durata: ${esc(nome(p))}">${minOpzioni(p.m || 0, 'No timer')}</select><button type="button" class="icon-btn" data-act="rtSu" data-i="${i}" aria-label="Sposta su: ${esc(nome(p))}"${i ? '' : ' disabled'}>${icon('up')}</button><button type="button" class="icon-btn" data-act="rtVia" data-i="${i}" aria-label="Togli: ${esc(nome(p))}">${icon('x')}</button></li>`).join('')}</ol>` : '<p class="hint">Ancora vuota. Aggiungi qui sotto.</p>'}</div>
    ${libere.length ? `<div class="field"><span>Aggiungi un'abitudine</span><div class="chips">${libere.map(h => `<button type="button" class="chip" data-act="rtAbitudine" data-id="${h.id}">${icon(h.icon)}${esc(h.name)}</button>`).join('')}</div></div>` : ''}
    <div class="field"><label for="rtTesto">Oppure scrivi un passo</label><div class="qs-task"><input id="rtTesto" name="testo" maxlength="80" placeholder="Es. Telefono in un'altra stanza" autocomplete="off" enterkeyhint="done"><button type="button" class="btn" data-act="rtTesto" aria-label="Aggiungi il passo">${icon('plus')}</button></div></div>`;
}
const rtRidisegna = () => { const el = $('#rtCorpo'); if (el) el.innerHTML = rtCorpo(); };

// ---------------------------------------------------------
// Concentrati con il gatto: timer e routine in corso (S.sess)
// fase: corre (timer), pausa, libero (passo senza timer), pronto (timer finito, c'è un altro passo), fine
// ---------------------------------------------------------
function openFocus(hid, min) {
  const tk = dkey(today0()), hs = todayHabits().filter(h => !isDone(h.id, tk)), h = hs.find(x => x.id === hid);
  if (S.sess) return sessApri();
  openModal(`<form data-form="focus"${min ? ` data-min="${min}"` : ''}><div class="sheet-grip" aria-hidden="true"></div>
    <div class="modal-head"><h2>Concentrati con il gatto</h2><button type="button" class="icon-btn" data-act="closeModal" aria-label="Chiudi">${icon('x')}</button></div>
    <div class="field"><span>Su cosa</span><div class="suggest uno fc-cosa">${hs.map(x => `<label><input type="radio" name="h" value="${x.id}" ${h === x ? 'checked' : ''}><span class="ic">${icon(x.icon)}</span>${esc(x.name)}</label>`).join('')}<label><input type="radio" name="h" value="" ${h ? '' : 'checked'}><span class="ic">${icon('spark')}</span>Altro</label></div>
      <input name="nome" maxlength="60" placeholder="Scrivi cosa fai (facoltativo)" aria-label="Cosa fai" autocomplete="off"${h ? ' hidden' : ''}></div>
    <div class="field"><span>Quanti minuti</span><div class="pri-pick fc-min"></div></div>
    <div class="modal-actions"><button type="submit" class="btn gold largo">Comincia</button></div>
  </form>`, { cls: 'sheet' });
  focusScelta($('form[data-form="focus"]'));
}
function focusScelta(f) {
  const h = S.habits.find(x => x.id === f.elements.h.value), m = +f.dataset.min || (h && minAbitudine(h)) || 25;
  f.elements.nome.hidden = !!h;
  $('.fc-min', f).innerHTML = [...new Set([5, 10, 15, 25, 45, 60, m])].sort((a, b) => a - b).map(x => `<label><input type="radio" name="m" value="${x}" ${x === m ? 'checked' : ''} aria-label="${x} minuti"><span>${x}</span></label>`).join('');
}
const sessP = () => S.sess.steps[S.sess.i];
const sessResta = () => Math.max(0, S.sess.fase === 'corre' ? S.sess.endAt - Date.now() : S.sess.left || 0);
const orologio = ms => { const s = Math.ceil(ms / 1000); return `${p2(Math.floor(s / 60))}:${p2(s % 60)}`; };
function sessInizia(nome, steps) {
  if (!steps.length) return toast('Per oggi qui hai già fatto tutto');
  if (S.sess) { toast('Prima finisci quello che hai iniziato'); return sessApri(); }
  S.sess = { nome, steps, i: 0, fase: '', endAt: 0, left: 0, ms: 0, day: dkey(today0()) };
  if (ui.notifStatus === 'notDetermined' && steps.some(p => p.m)) native({ type: 'notifAsk' });
  sessEntra(); sessApri();
}
function sessEntra() {
  const s = S.sess, p = sessP();
  if (p.m) { s.left = p.m * 6e4; sessCorri(); } else { s.fase = 'libero'; s.left = s.endAt = 0; save(); }
}
function sessCorri() {
  const s = S.sess, p = sessP(), poi = s.steps[s.i + 1];
  s.endAt = Date.now() + s.left; s.fase = 'corre'; save();
  native({ type: 'timer', at: s.endAt, da: s.endAt - Math.max(p.m * 6e4, s.left), nome: p.n, poi: poi ? poi.n : '', title: `Finito: ${p.n}`, body: poi ? `Adesso: ${poi.n}` : p.h ? 'L\'abitudine è già segnata. Ben fatto.' : 'Ben fatto.' });
}
function sessPausa() { const s = S.sess; s.left = sessResta(); s.fase = 'pausa'; s.endAt = 0; save(); native({ type: 'timerOff', pausa: Math.round(s.left / 1000) }); }
// chiude il passo: se è fatto segna l'abitudine, nel giorno in cui è finito
function sessPasso(fatto, scaduto) {
  const s = S.sess, p = sessP(), quando = scaduto ? s.endAt : Date.now(), k = dkey(new Date(quando)), prima = fireState().lit;
  if (p.m) { const ms = p.m * 6e4 - (scaduto ? 0 : sessResta()); s.ms += ms; S.focus[k] = (S.focus[k] || 0) + Math.round(ms / 6e4); }
  p.st = fatto ? 'fatto' : 'salto'; s.endAt = s.left = 0;
  native({ type: 'timerOff' });
  const segna = fatto && p.h && S.habits.some(h => h.id === p.h) && !isDone(p.h, k);
  if (segna) setDone(p.h, k, true);
  if (s.i === s.steps.length - 1) s.fase = 'fine';
  else { s.i++; if (scaduto) s.fase = 'pronto'; else sessEntra(); }
  save(); render(); sessDisegna();
  if (scaduto) native({ type: 'haptic', kind: 'success' });
  if (segna && k === dkey(today0())) festaSe(prima);
}
function sessBatti() {
  const s = S.sess; if (!s) return;
  if (s.fase === 'corre' && Date.now() >= s.endAt) return sessPasso(true, true);
  const t = sessResta(), testo = orologio(t);
  $$('[data-tempo]').forEach(el => { if (el.textContent !== testo) el.textContent = testo; });
  const a = $('.sess-anello circle.on'); if (a && sessP().m) a.style.strokeDashoffset = (t / (sessP().m * 6e4)).toFixed(4);
}
function sessDisegna() {
  const s = S.sess, el = $('.sess');
  let pil = $('.sess-pillola');
  if (!s || el) { if (pil) pil.remove(); }
  else {
    if (!pil) { pil = document.createElement('button'); pil.type = 'button'; pil.className = 'sess-pillola'; pil.dataset.act = 'sessApri'; document.body.append(pil); }
    const conta = ['corre', 'pausa'].includes(s.fase);
    pil.innerHTML = `${icon(sessP().ic)}${conta ? `<b data-tempo>${orologio(sessResta())}</b>` : ''}<span>${s.fase === 'fine' ? 'Finito' : esc(sessP().n)}</span>`;
    pil.setAttribute('aria-label', `Torna al timer: ${sessP().n}`);
  }
  if (!s || !el) return;
  const p = sessP(), n = s.steps.length, f = s.fase, fatti = s.steps.filter(x => x.st === 'fatto').length, min = Math.round(s.ms / 6e4), oggi = S.focus[dkey(today0())] || 0;
  $('.sess-top', el).innerHTML = `<button type="button" class="icon-btn" data-act="sessRiduci" aria-label="Torna all'app, il timer continua">${icon('chevD')}</button><span>${esc(s.nome)}</span>${f === 'fine' ? '<span class="sess-n"></span>' : `<button type="button" class="link sess-n" data-act="sessFerma">Esci</button>`}`;
  $('.sess-seg', el).innerHTML = n > 1 ? s.steps.map((x, i) => `<i class="${x.st || (i === s.i ? 'ora' : '')}"></i>`).join('') : '';
  const umore = f === 'fine' ? (fireState().lit ? 'happy' : 'cheer') : f === 'pronto' ? 'cheer' : 'focus', cat = $('.sess-cat', el);
  if (cat.dataset.u !== umore) { cat.dataset.u = umore; const c = cat.querySelector('.cat'); if (c) { c.outerHTML = MLCat.svg(umore, fireState().cur); } else cat.innerHTML = MLCat.svg(umore, fireState().cur); MLCat.guarda(); }
  $('.sess-anello', el).classList.toggle('vuoto', !p.m || f === 'pronto');
  const B = (act, testo, cls = '') => `<button type="button" class="btn ${cls}" data-act="${act}">${testo}</button>`;
  let testo, tasti;
  if (f === 'fine') {
    testo = `<h2>${n > 1 ? (fatti === n ? `${esc(s.nome)}: tutto fatto` : `${fatti} ${fatti === 1 ? 'passo fatto' : 'passi fatti'} su ${n}`) : p.st === 'fatto' ? 'Fatto' : 'Va bene così'}</h2><p>${min ? `${plural(min, 'minuto', 'minuti')} solo tuoi${oggi > min ? `, ${oggi} in tutto oggi` : ''}.` : 'Una cosa alla volta, e la giornata va.'}</p>`;
    tasti = B('sessFine', 'Chiudi', 'gold largo');
  } else if (f === 'pronto') {
    testo = `<p>Adesso${p.m ? `, ${p.m} minuti` : ''}</p><h2>${esc(p.n)}</h2>`;
    tasti = B('sessEntra', p.m ? 'Comincia' : 'Ci sono', 'gold largo') + B('sessSalta', 'Salta', 'ghost');
  } else {
    testo = `${p.m ? `<p class="sess-t" role="timer" data-tempo>${orologio(sessResta())}</p>` : ''}<h2>${esc(p.n)}</h2>${p.nota ? `<p>${esc(p.nota)}</p>` : f === 'pausa' ? '<p>In pausa. Ti aspetto.</p>' : ''}`;
    tasti = !p.m ? B('sessFatto', 'Fatto', 'gold largo') + (n > 1 ? B('sessSalta', 'Salta', 'ghost') : '')
      : (f === 'corre' ? B('sessPausa', `${icon('pause')} Pausa`, 'largo') : B('sessCorri', `${icon('play')} Riprendi`, 'gold largo')) + B('sessPiu', '+5 minuti', 'ghost') + B('sessFatto', 'Ho finito prima', 'ghost') + (n > 1 ? B('sessSalta', 'Salta', 'ghost') : '');
  }
  $('.sess-testo', el).innerHTML = testo; $('.sess-tasti', el).innerHTML = tasti;
  sessBatti();
}
const sfondo = fermo => $$('.app, #tabbar, #fab').forEach(x => { x.inert = fermo; });
function sessApri() {
  if (!S.sess) return;
  if (!$('.sess')) {
    const el = document.createElement('div'); el.className = 'sess'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Concentrati con il gatto');
    el.innerHTML = `<div class="sess-top"></div><div class="sess-seg" aria-hidden="true"></div><div class="sess-mezzo"><div class="sess-anello">${CIELO}<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle class="on" cx="50" cy="50" r="48" pathLength="1" stroke-dasharray="1 1"/></svg><button type="button" class="sess-cat cat-btn" data-act="catPoke" aria-label="Accarezza il gatto"></button>${NEBBIA}</div><div class="sess-testo"></div></div><div class="sess-tasti"></div>`;
    document.body.append(el); document.body.classList.add('no-scroll'); sfondo(true);
  }
  sessDisegna();
  const b = $('.sess-tasti .btn'); if (b) setTimeout(() => b.focus({ preventScroll: true }), 40);
}
function sessRiduci() { const el = $('.sess'); if (el) el.remove(); document.body.classList.remove('no-scroll'); sfondo(false); sessDisegna(); }
function sessChiudi() { if (S.sess) { native({ type: 'timerOff' }); S.sess = null; save(); } sessRiduci(); }
// riaprendo l'app: se il tempo è finito mentre era chiusa segna l'abitudine; quello che è rimasto a metà un altro giorno si butta
function sessRiprendi() {
  const s = S.sess; if (!s) { native({ type: 'timerOff' }); return; } const tk = dkey(today0());
  if (s.fase === 'corre' && dkey(new Date(s.endAt)) < tk) { const p = sessP(), k = dkey(new Date(s.endAt)); if (p.h && S.habits.some(h => h.id === p.h)) setDone(p.h, k, true); S.focus[k] = (S.focus[k] || 0) + p.m; S.sess = null; save(); return; }
  if (s.fase !== 'corre' && s.day !== tk) { S.sess = null; save(); native({ type: 'timerOff' }); return; }
  setTimeout(sessApri, 0);
}

// ---------------------------------------------------------
// Pagina: FOCUS. Chiude le app scelte sull'iPhone, per un tempo o finché la fiamma non è accesa.
// Le regole e il blocco stanno nell'app iPhone (Condivisi/RegoleFocus.swift): qui si chiede e si mostra.
// ---------------------------------------------------------
let FS = null, focusAttesa = false, focusCoda = Promise.resolve();
const FOCUS_NO = { permesso: 'Senza il permesso di iOS non posso chiudere le app', bloccato: 'Le app si cambiano quando sono aperte', scelta: 'Prima scegli le app da chiudere', sveglie: 'iOS non ha accettato il blocco: riprova', no: 'Adesso non si può' };
const oraDi = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
function focusChiedi(f, x = {}) {
  if (!FOCUS) return Promise.resolve(null);
  return focusCoda = focusCoda.then(async () => {
    let n; try { n = await window.webkit.messageHandlers.lynqFocus.postMessage({ f, ...x }); } catch (e) { console.warn('Focus', e); if (f !== 'stato') toast('Qualcosa non ha funzionato: riprova'); return null; }
    const prima = FS, cambia = !prima || ['permesso', 'app', 'categorie', 'siti', 'fiamma', 'ora', 'uscite', 'blocco', 'fine', 'mancano', 'pausa', 'annullabile'].some(k => prima[k] !== n[k]); FS = n;
    if (n.errore && FOCUS_NO[n.errore]) toast(FOCUS_NO[n.errore]);
    if (prima && prima.blocco === 'fiamma' && !n.blocco && fireState().lit) setTimeout(() => toast('Fiamma accesa: le tue app sono aperte'), $('.ignite') ? 0 : 900);
    if (cambia && (route() === 'focus' || (route() === 'home' && (!prima || prima.blocco !== n.blocco || prima.mancano !== n.mancano))) && !focusScrive()) render();
    if (n.richiesta) { go('focus'); setTimeout(focusUscita, 350); }
    return n;
  });
}
const focusScrive = () => { const a = document.activeElement; return !!(a && a.matches('#main input:not([type=radio]):not([type=time]), #main textarea')); };
const focusQuante = s => { const p = [s.app && plural(s.app, 'app', 'app'), s.categorie && plural(s.categorie, 'categoria', 'categorie'), s.siti && plural(s.siti, 'sito', 'siti')].filter(Boolean); return p.length > 1 ? `${p.slice(0, -1).join(', ')} e ${p[p.length - 1]}` : p[0] || ''; };
// quanto può durare "Adesso": le ultime due cambiano con l'ora
function focusDurate() {
  const ora = Date.now(), a = (h, m) => new Date().setHours(h, m, 0, 0), l = [['25', '25 min', ora + 25 * 6e4], ['60', '1 ora', ora + 36e5], ['120', '2 ore', ora + 72e5]];
  if (new Date().getHours() < 6) return l;
  if (a(21, 0) - ora > 30 * 6e4) l.push(['sera', 'Fino alle 21', a(21, 0)]); else if (a(23, 59) - ora > 30 * 6e4) l.push(['notte', 'Fino a mezzanotte', a(23, 59)]);
  return l;
}
// riga in Home: solo quando la fiamma tiene chiuse le app
function focusRiga() { return FS && FS.blocco === 'fiamma' ? `<a class="fire-row focus-riga" href="#/focus">${icon('lock')}<span>Le tue app si aprono con la fiamma</span></a>` : ''; }
function viewFocus() {
  const s = FS || {}, pronto = s.permesso === 'si', q = focusQuante(s), ora = Date.now(), f = fireState(), pausa = s.pausa > ora, chiuse = s.blocco && !pausa;
  if (!FS) focusChiedi('stato');
  let umore = 'hello', titolo = 'Faccio la guardia io', testo = 'Scegli le app che ti rubano tempo. Le chiudo quando devi fare altro.', bottoni = '', tempo = '';
  if (!FS) testo = '';
  else if (!pronto) bottoni = `<button type="button" class="btn gold largo" data-act="focusInizia">Comincia</button><p class="muted focus-nota">${s.permesso === 'no' ? 'Il permesso è spento. Se la richiesta non compare, accendilo in Impostazioni dell\'iPhone, Tempo di utilizzo.' : 'iOS ti chiede il permesso. I nomi delle app che scegli non li vedo nemmeno io.'}</p>`;
  else if (!q) bottoni = '<button type="button" class="btn gold largo" data-act="focusScegli">Scegli le app</button>';
  else if (pausa) { umore = 'worried'; titolo = 'Aperte per poco'; tempo = s.pausa; testo = 'Fai quello che ti serve, poi le richiudo.'; }
  else if (s.blocco === 'adesso') { umore = 'focus'; titolo = 'App chiuse'; tempo = s.fine; testo = `Si riaprono alle ${oraDi(s.fine)}. Io resto qui con te.`; }
  else if (s.blocco === 'fiamma') { umore = 'cheer'; titolo = s.mancano === 1 ? 'Ti manca 1 abitudine' : `Ti mancano ${s.mancano} abitudini`; testo = 'Accendi la fiamma e le tue app si riaprono fino a domani.'; }
  else { umore = f.lit ? 'happy' : 'hello'; titolo = 'Le tue app sono aperte'; testo = s.fiamma && f.lit ? `Fiamma accesa: oggi te le sei guadagnate.` : s.fiamma && f.s ? `Alle ${p2(Math.floor(s.ora / 60))}:${p2(s.ora % 60)} si chiudono, finché non accendi la fiamma.` : 'Quando vuoi concentrarti, le chiudo io.'; }
  if (chiuse) {
    const resta = s.usciteMax - s.uscite;
    bottoni = `${s.blocco === 'fiamma' ? '<a class="btn gold largo" href="#/home">Vai alle abitudini</a>' : ''}${s.annullabile ? '<button type="button" class="btn largo" data-act="focusAnnulla">Ho sbagliato, annulla</button>' : resta > 0 ? '<button type="button" class="btn ghost largo" data-act="focusUscita">Mi serve davvero</button>' : '<p class="muted focus-nota">Le uscite di oggi sono finite.</p>'}`;
  }
  const scelto = ui.focusDur || '25', L = focusDurate(), fermo = !!s.blocco;
  return `
  ${pageHead('Focus', 'Chiudi le app che ti distraggono. Le scegli tu, sul tuo iPhone.')}
  <section class="grid">
    <article class="card span-12 focus-top is-${chiuse ? 'chiuse' : 'aperte'}">
      <div class="serie-cat"><button type="button" class="cat-btn" data-act="catPoke" aria-label="Accarezza il gatto">${CIELO}${MLCat.svg(umore, f.cur)}${NEBBIA}</button></div>
      <div class="focus-t"><h2>${titolo}</h2>${tempo ? `<p class="focus-tempo" data-focus-fine="${tempo}" role="timer">${focusOrologio(tempo)}</p>` : ''}<p class="muted">${testo}</p>${bottoni}</div>
    </article>
    ${pronto && q ? `
    <article class="card span-6 focus-c">
      ${cardHead('Le app scelte')}
      <div class="set-row"><div class="t"><b>${q}</b><span>${fermo ? 'Si cambiano quando le app sono aperte.' : 'I nomi li vede solo il tuo iPhone.'}</span></div><button type="button" class="btn sm" data-act="focusScegli"${fermo ? ' disabled' : ''}>Cambia</button></div>
    </article>
    ${s.blocco === 'adesso' ? '' : `<article class="card span-6">
      ${cardHead('Adesso')}
      <form data-form="focusAdesso"><div class="pri-pick focus-dur" role="radiogroup" aria-label="Per quanto tempo">${L.map(([id, n]) => `<label><input type="radio" name="d" value="${id}" ${id === scelto || (!L.some(x => x[0] === scelto) && id === '25') ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
      <button type="submit" class="btn ${s.blocco ? '' : 'gold '}largo">${icon('lock')} Chiudi le app</button></form>
    </article>`}
    <article class="card span-12 focus-c">
      ${cardHead('Finché non accendo la fiamma')}
      <div class="set-row"><div class="t"><b>Ogni giorno, prima le abitudini</b><span>${s.fiamma ? (s.blocco === 'fiamma' ? 'Se lo spegni adesso, vale da domani.' : 'Quando la fiamma è accesa le app si riaprono fino al giorno dopo.') : s.blocco === 'fiamma' ? 'Spento: da domani le app restano aperte.' : `Le app restano chiuse finché non hai fatto le abitudini del giorno.${!f.lit && f.need && new Date().getHours() * 60 + new Date().getMinutes() >= s.ora ? ` Se lo accendi si chiudono subito: ${f.need === 1 ? 'ti manca 1 abitudine' : `ti mancano ${f.need} abitudini`}.` : ''}`}</span></div>
        <div class="set-ctl"><button type="button" class="switch" role="switch" aria-checked="${!!s.fiamma}" aria-label="Finché non accendo la fiamma" data-act="focusFiamma"><i></i></button></div></div>
      <div class="set-row"><div class="t"><b>Si chiudono alle</b><span>${s.blocco === 'fiamma' ? 'L\'ora si cambia quando le app sono aperte.' : 'Nei giorni senza abitudini non si chiude niente.'}</span></div><div class="set-ctl"><input type="time" class="time" max="22:00" data-focus-ora value="${p2(Math.floor(s.ora / 60))}:${p2(s.ora % 60)}" aria-label="A che ora si chiudono"${s.blocco === 'fiamma' ? ' disabled' : ''}></div></div>
    </article>` : ''}
    <article class="card span-12">
      ${cardHead('Come funziona', pronto && q ? `uscite di oggi: ${s.uscite} su ${s.usciteMax}` : '')}
      <ul class="how">
        <li>Se apri un'app chiusa, al suo posto trovi il gatto.</li>
        <li><b>Mi serve davvero</b>: aspetti 30 secondi, scrivi il perché e si aprono per 5 minuti. Al massimo 3 volte al giorno.</li>
        <li>Se è un'emergenza, il permesso si toglie sempre da Impostazioni dell'iPhone, Tempo di utilizzo.</li>
      </ul>
      ${S.perche.length ? `<p class="sub-h focus-ph">I tuoi ultimi perché</p><ul class="focus-perche">${S.perche.slice(-5).reverse().map(x => `<li><span>${esc(x.p)}</span><small>${fmtShort(new Date(x.t))}, ${oraDi(x.t)}</small></li>`).join('')}</ul>` : ''}
    </article>
  </section>`;
}
const focusOrologio = t => { const s = Math.max(0, Math.ceil((t - Date.now()) / 1000)), h = Math.floor(s / 3600); return h ? `${h}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}` : `${p2(Math.floor(s / 60))}:${p2(s % 60)}`; };
// l'uscita lenta: 30 secondi a schermo acceso e un perché
let uscita = null;
function focusUscita() {
  if (!FS || !FS.blocco || FS.pausa > Date.now()) return;
  if (FS.uscite >= FS.usciteMax) return toast('Le uscite di oggi sono finite');
  if ($('.sess')) sessRiduci();
  openModal(`<div class="sheet-grip" aria-hidden="true"></div><form data-form="focusEsci" class="focus-esci"><div class="focus-attesa"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="on" cx="50" cy="50" r="46" pathLength="1"/></svg><b>30</b></div>
    <h2>Ti serve davvero?</h2><p>Aspetta con me e scrivi il perché. Poi si aprono per 5 minuti.</p>${S.misura && S.misura.perche ? `<p class="mio-perche">“${esc(S.misura.perche)}”</p>` : ''}
    <textarea name="p" rows="2" maxlength="160" placeholder="Mi serve per..." aria-label="Perché ti serve"></textarea>
    <button type="submit" class="btn largo" disabled>Aprile per 5 minuti</button><button type="button" class="btn gold largo" data-act="closeModal">Lascia stare, resto qui</button><small>${plural(FS.usciteMax - FS.uscite, 'uscita rimasta', 'uscite rimaste')} oggi</small></form>`, { cls: 'sheet', label: 'Uscita da Focus' });
  uscita = { da: Date.now() }; clearInterval(uscita.t);
  const id = setInterval(() => { const m = $('.focus-esci'); if (!m) { clearInterval(id); return; }
    if (document.hidden) uscita.da = Date.now(); // conta solo se resti qui
    const r = Math.max(0, 30 - (Date.now() - uscita.da) / 1000); $('.focus-attesa b', m).textContent = Math.ceil(r); $('.focus-attesa .on', m).style.strokeDashoffset = r / 30; focusPuo(m, r); }, 200);
}
const focusPuo = (m, r) => { $('button[type=submit]', m).disabled = r > 0 || m.elements.p.value.trim().length < 3; };
// conti alla rovescia della pagina; a zero richiede lo stato
setInterval(() => { if (!FOCUS || document.hidden) return; const el = $('[data-focus-fine]');
  if (el) { const t = +el.dataset.focusFine; el.textContent = focusOrologio(t); if (t <= Date.now() && !focusAttesa) { focusAttesa = true; setTimeout(() => focusChiedi('stato').then(() => { focusAttesa = false; }), 700); } }
  if (FS && FS.annullabile && FS.da && Date.now() - FS.da > 60000) { FS.annullabile = false; if (route() === 'focus' && !focusScrive()) render(); } }, 500);

function visionBlock() {
  const id = ['1a', '6m', '3m', '1m', '5a'].find(i => S.goals[i].where.trim());
  if (!id) return `<p class="sub-h">La tua visione</p><p class="sub" style="margin-bottom:14px">Scrivi dove vuoi essere tra 1 mese, 1 anno, 5 anni. Rileggerlo ogni giorno cambia le scelte di ogni giorno.</p><a class="btn sm" href="#/obiettivi">Scrivi la tua visione</a>`;
  const g = S.goals[id], p = stepsProg(g), left = daysBetween(today0(), goalTarget(id));
  return `<p class="sub-h">La tua visione tra ${HZ[id].label}</p>
    <p class="vision">${esc(clip(g.where, 170))}</p>
    ${p.total ? `<p class="vision-when" style="margin-bottom:8px">${p.done} su ${p.total} passi fatti, ${left > 0 ? `mancano ${plural(left, 'giorno', 'giorni')}` : 'tempo scaduto'}</p>${barHtml(p.pct)}` : `<p class="vision-when">${left > 0 ? `Mancano ${plural(left, 'giorno', 'giorni')}` : 'Tempo scaduto'}</p>`}
    <p style="margin-top:14px"><a class="link" href="#/obiettivi" data-act="horizon" data-id="${id}">Apri gli obiettivi</a></p>`;
}

// ---------------------------------------------------------
// Pagina: ABITUDINI
// ---------------------------------------------------------
function viewHabits() {
  const hs = sortHabits(activeHabits()), arch = S.habits.filter(h => h.archived), t = today0();
  const week = []; for (let i = 6; i >= 0; i--) week.push(addDays(t, -i));
  const unused = SUGGEST.filter(s => !S.habits.some(h => h.name.toLowerCase() === s.name.toLowerCase()));
  return `
  ${pageHead('Abitudini', 'Piccole azioni ripetute ogni giorno. Tocca un giorno per segnarlo come fatto.', `<button class="btn gold" data-act="newHabit">${icon('plus')} Nuova abitudine</button>`)}
  ${hs.length ? `<section class="habit-grid">${hs.map(h => habitCard(h, week)).join('')}</section>` : `<article class="card">${empty('Ancora nessuna abitudine', 'Parti da una o due, facili. Puoi aggiungerne altre dopo.', `<button class="btn gold" data-act="newHabit">${icon('plus')} Crea la tua</button>`)}</article>`}
  ${hs.length ? routineCard() : ''}
  ${unused.length ? `<article class="card" style="margin-top:16px">${cardHead('Idee da aggiungere con un tocco')}<div class="chips">${unused.map(s => `<button class="chip" data-act="addSuggest" data-name="${esc(s.name)}">${icon(s.icon)}${esc(s.name)}</button>`).join('')}</div></article>` : ''}
  ${arch.length ? `<article class="card" style="margin-top:16px">${cardHead('Archiviate', `<span class="count">${arch.length}</span>`)}<div class="rows">${arch.map(h => `<div class="arch-row"><span class="ic">${icon(h.icon)}</span><span class="t">${esc(h.name)}<small>${daysLabel(h.days)}</small></span><button class="btn sm" data-act="restoreHabit" data-id="${h.id}">${icon('restore')} Ripristina</button><button class="icon-btn" data-act="deleteHabit" data-id="${h.id}" title="Elimina per sempre" aria-label="Elimina per sempre ${esc(h.name)}">${icon('trash')}</button></div>`).join('')}</div></article>` : ''}`;
}
function habitCard(h, week) {
  const s = habitStreak(h), r = habitRate(h, 30), tk = dkey(today0());
  return `<article class="card habit-card">
    <div class="top"><span class="ic lg">${icon(h.icon)}</span><div class="t"><h3>${esc(h.name)}</h3><small>${daysLabel(h.days)}, ${WHEN[h.when || ''].toLowerCase()}</small></div><button class="icon-btn" data-act="editHabit" data-id="${h.id}" title="Modifica" aria-label="Modifica ${esc(h.name)}">${icon('edit')}</button></div>
    <div class="week">${week.map(d => { const k = dkey(d), isT = k === tk; let cell;
      if (!scheduledOn(h, d)) cell = '<span class="cell c-off"></span>';
      else { const done = isDone(h.id, k); cell = `<button class="cell ${cellCls(done, isT)}" data-act="toggleHabit" data-h="${h.id}" data-d="${k}" aria-label="${esc(h.name)}, ${isT ? 'oggi' : fmtShort(d)}" aria-pressed="${done}">${done ? CHECK : ''}</button>`; }
      return `<div class="d ${isT ? 'today' : ''}">${WD1[d.getDay()]}${cell}</div>`; }).join('')}</div>
    <div class="figs">${fig(s.cur, 'serie')}${fig(s.best, 'record')}${fig(pct(r.pct), 'ultimi 30 giorni')}</div>
    ${h.note ? `<p class="why">${esc(h.note)}</p>` : ''}
  </article>`;
}
function openHabitModal(id, preset) {
  const h = id ? S.habits.find(x => x.id === id) : { name: '', icon: 'star', days: ALL.slice(), when: '', note: '', ...(preset || {}) };
  if (!h) return;
  openModal(`<form data-form="habit" data-id="${id || ''}">
    <div class="modal-head"><h2>${id ? 'Modifica abitudine' : 'Nuova abitudine'}</h2><button type="button" class="icon-btn" data-act="closeModal" aria-label="Chiudi">${icon('x')}</button></div>
    <label class="field"><span>Nome</span><input name="name" maxlength="60" required value="${esc(h.name)}" placeholder="Es. Leggere 10 pagine" autocomplete="off"${id ? '' : ' data-autoicona'} autofocus></label>
    <div class="field"><span>Icona${id ? '' : ' <em id="icoNota">(si sceglie da sola mentre scrivi)</em>'}</span><div class="icon-pick">${HABIT_ICONS.map(i => `<label title="${cap(ICON_NAME[i])}"><input type="radio" name="icon" value="${i}" ${h.icon === i ? 'checked' : ''} aria-label="Icona ${ICON_NAME[i]}"><span>${icon(i)}</span></label>`).join('')}</div></div>
    <div class="field"><span>In quali giorni</span><div class="days-pick">${WEEK_ORDER.map(d => `<label><input type="checkbox" name="days" value="${d}" ${h.days.includes(d) ? 'checked' : ''}><span>${WD[d]}</span></label>`).join('')}</div>
      <div class="presets"><button type="button" class="chip" data-act="dayPreset" data-v="all">Ogni giorno</button><button type="button" class="chip" data-act="dayPreset" data-v="work">Lun–Ven</button><button type="button" class="chip" data-act="dayPreset" data-v="we">Weekend</button></div></div>
    <div class="two">
      <label class="field"><span>Quando</span><select name="when">${Object.entries(WHEN).map(([v, l]) => `<option value="${v}" ${(h.when || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field"><span>Quanto dura <em>(per il timer)</em></span><select name="min">${minOpzioni(h.min || 0, 'Decido ogni volta')}</select></label>
    </div>
    <label class="field"><span>Perché la faccio <em>(facoltativo)</em></span><input name="note" maxlength="140" value="${esc(h.note || '')}" placeholder="Es. Per avere più energia durante il giorno"></label>
    <div class="modal-actions">${id ? `<button type="button" class="btn ghost danger" data-act="deleteHabit" data-id="${id}">${icon('trash')} Elimina</button><button type="button" class="btn ghost" data-act="archiveHabit" data-id="${id}">${icon('archive')} Archivia</button>` : ''}<span class="sp"></span><button type="button" class="btn ghost" data-act="closeModal">Annulla</button><button type="submit" class="btn gold">Salva</button></div>
  </form>`);
}

// ---------------------------------------------------------
// Pagina: TASK
// ---------------------------------------------------------
function taskRow(t) {
  const tk = dkey(today0()), age = taskAge(t), meta = [`<span>${esc(t.area || 'Personale')}</span>`];
  if (t.status === 'done') meta.push(`<span>fatto ${relDay(t.doneAt)}</span>`);
  else if (t.when && t.when > tk) meta.push(`<span>dal ${fmtShort(parseKey(t.when))}</span>`);
  else if (t.status === 'doing') meta.push('<span class="st">in corso</span>');
  else if (age >= 1) meta.push(`<span>fermo da ${plural(age, 'giorno', 'giorni')}</span>`);
  else meta.push('<span>nuovo</span>');
  const stale = t.status === 'todo' && age >= 14 && (!t.when || t.when <= tk);
  if (stale) meta.push('<span class="warn">dividilo, rimandalo o toglilo</span>');
  const p = t.pri ?? 1;
  return `<div class="task ${t.status}" data-task="${t.id}">
    <button class="chk" data-act="taskDone" data-id="${t.id}" aria-label="${t.status === 'done' ? 'Segna come da fare' : 'Segna come fatto'}: ${esc(t.name)}">${t.status === 'done' ? CHECK : ''}</button>
    <button class="t" data-act="taskEdit" data-id="${t.id}"><span>${esc(t.name)}</span><small>${meta.join('')}</small></button>
    ${p !== 1 ? `<span class="pri p${p}">${PRI[p]}</span>` : ''}
    ${t.status !== 'done' ? `<button class="icon-btn" data-act="taskStart" data-id="${t.id}" title="${t.status === 'doing' ? 'Metti in pausa' : 'Inizia ora'}" aria-label="${t.status === 'doing' ? 'Metti in pausa' : 'Inizia'}: ${esc(t.name)}">${icon(t.status === 'doing' ? 'pause' : 'play')}</button>` : `<button class="icon-btn" data-act="taskDelete" data-id="${t.id}" title="Elimina" aria-label="Elimina: ${esc(t.name)}">${icon('trash')}</button>`}
  </div>`;
}
function viewTasks() {
  const tk = dkey(today0()), open = S.tasks.filter(t => t.status !== 'done');
  const doing = sortTasks(open.filter(t => t.status === 'doing'));
  const ready = sortTasks(open.filter(t => t.status !== 'doing' && (!t.when || t.when <= tk)));
  const later = open.filter(t => t.status !== 'doing' && t.when && t.when > tk).sort((a, b) => a.when.localeCompare(b.when));
  const done = S.tasks.filter(t => t.status === 'done').sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '') || (b.doneTs || 0) - (a.doneTs || 0));
  const areas = [...new Set(S.tasks.map(t => t.area).filter(Boolean))];
  const sec = (title, list, extra = '') => list.length ? `<div class="task-sec"><h3><span>${title}</span><span class="count">${list.length}</span></h3>${extra}<div class="rows">${list.map(taskRow).join('')}</div></div>` : '';
  let body;
  if (ui.taskTab === 'done') body = done.length ? sec('Completati', done.slice(0, 80)) : empty('Ancora niente di completato', 'Quando chiudi un task lo trovi qui.');
  else body = (doing.length + ready.length + later.length)
    ? sec('In corso', doing, doing.length > 3 ? `<p class="notice" style="margin-bottom:10px">Hai ${doing.length} task in corso. Chiudine uno prima di iniziarne un altro: si finisce prima.</p>` : '') + sec('Da fare', ready) + sec('Programmati', later)
    : empty('Tutto fatto', 'Scrivi qui sopra la prossima cosa importante.');
  return `
  ${pageHead('Task', 'In cima trovi sempre quello che conta: prima i task in corso, poi per priorità e, a parità, il più vecchio. Un task con una data sparisce e ricompare quel giorno.')}
  <section class="grid"><article class="card span-12">
    <form class="quick-add" data-form="quickTask">
      <input id="taskInput" name="name" maxlength="120" placeholder="Cosa devi fare? Scrivi e premi Invio" aria-label="Nuovo task" autocomplete="off">
      <select name="pri" aria-label="Priorità">${PRI.map((p, i) => `<option value="${i}" ${i === 1 ? 'selected' : ''}>${p}</option>`).join('')}</select>
      <input name="area" list="areas" placeholder="Area" aria-label="Area">
      <datalist id="areas">${['Personale', 'Lavoro', 'Salute', 'Casa', ...areas].filter((v, i, a) => a.indexOf(v) === i).map(a => `<option value="${esc(a)}">`).join('')}</datalist>
      <button class="btn gold" type="submit">${icon('plus')} Aggiungi</button>
    </form>
    <div style="margin-top:18px" class="seg" role="tablist" aria-label="Filtro task"><button role="tab" aria-selected="${ui.taskTab === 'open'}" class="${ui.taskTab === 'open' ? 'on' : ''}" data-act="taskTab" data-v="open">Da fare<span class="count">${open.length}</span></button><button role="tab" aria-selected="${ui.taskTab === 'done'}" class="${ui.taskTab === 'done' ? 'on' : ''}" data-act="taskTab" data-v="done">Fatti<span class="count">${done.length}</span></button></div>
    ${body}
  </article></section>`;
}
function openTaskModal(id) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  const areas = [...new Set(['Personale', 'Lavoro', 'Salute', 'Casa', ...S.tasks.map(x => x.area).filter(Boolean)])];
  openModal(`<form data-form="task" data-id="${t.id}">
    <div class="modal-head"><h2>Modifica task</h2><button type="button" class="icon-btn" data-act="closeModal" aria-label="Chiudi">${icon('x')}</button></div>
    <label class="field"><span>Cosa devi fare</span><input name="name" maxlength="120" required value="${esc(t.name)}" autofocus></label>
    <label class="field"><span>Note <em>(facoltativo)</em></span><textarea name="note" maxlength="2000" placeholder="Dettagli, link, primo passo…">${esc(t.note || '')}</textarea></label>
    <div class="field"><span>Priorità</span><div class="pri-pick">${PRI.map((p, i) => `<label><input type="radio" name="pri" value="${i}" ${(t.pri ?? 1) === i ? 'checked' : ''}><span>${p}</span></label>`).join('')}</div></div>
    <div class="two">
      <label class="field"><span>Area</span><input name="area" list="areas2" maxlength="40" value="${esc(t.area || '')}" placeholder="Personale"><datalist id="areas2">${areas.map(a => `<option value="${esc(a)}">`).join('')}</datalist></label>
      <label class="field"><span>Quando farlo <em>(facoltativo)</em></span><input type="date" name="when" class="${t.when ? '' : 'vuoto'}" oninput="this.classList.toggle('vuoto', !this.value)" value="${t.when || ''}"><span class="hint">Il task ricompare in lista quel giorno.</span></label>
    </div>
    <label class="field"><span>Stato</span><select name="status"><option value="todo" ${t.status === 'todo' ? 'selected' : ''}>Da fare</option><option value="doing" ${t.status === 'doing' ? 'selected' : ''}>In corso</option><option value="done" ${t.status === 'done' ? 'selected' : ''}>Fatto</option></select></label>
    <div class="modal-actions"><button type="button" class="btn ghost danger" data-act="taskDelete" data-id="${t.id}">${icon('trash')} Elimina</button><span class="sp"></span><button type="button" class="btn ghost" data-act="closeModal">Annulla</button><button type="submit" class="btn gold">Salva</button></div>
  </form>`);
}

// ---------------------------------------------------------
// Pagina: DIARIO
// ---------------------------------------------------------
const PROMPTS = [
  'Cosa ti è passato per la testa oggi?', 'Cosa ti ha fatto arrabbiare, e perché?', 'Di cosa sei orgoglioso oggi?',
  'Cosa ti ha dato energia e cosa te l\'ha tolta?', 'Se oggi fosse un film, che titolo avrebbe?', 'Cosa diresti al te di un anno fa?',
  'Qual è la cosa che stai rimandando e cosa ti blocca?', 'Chi ti ha fatto stare bene oggi?'
];
function viewDiary() {
  const t = today0(), tk = dkey(t);
  if (ui.diaryDate > tk) ui.diaryDate = tk;
  const k = ui.diaryDate, d = parseKey(k), e = S.journal[k] || {};
  const st = dayStats(d), done = activeHabits().filter(h => scheduledOn(h, d) && isDone(h.id, k));
  const prompt = PROMPTS[(d.getDate() + d.getMonth()) % PROMPTS.length];
  const keys = Object.keys(S.journal).filter(hasEntry);
  const last30 = [...Array(30)].map((_, i) => S.journal[dkey(addDays(t, -i))]).filter(x => x && x.mood).map(x => x.mood);
  const am = last30.length ? Math.round(avg(last30)) : 0;
  const q = (field, label, hint, ph) => `<div class="q"><label for="j-${field}">${label}</label>${hint ? `<div class="hint">${hint}</div>` : ''}<textarea id="j-${field}" class="write" data-jfield="${field}" placeholder="${esc(ph)}">${esc(e[field] || '')}</textarea></div>`;
  return `
  ${pageHead('Diario', 'Ogni giorno una pagina tutta tua: come ti senti e tutto quello che hai in testa. Si salva da solo mentre scrivi.')}
  <section class="grid">
    <article class="card span-8">
      <div class="day-nav">
        <h2 class="date">${fmtLong(d)}</h2>
        <button class="icon-btn" data-act="diaryShift" data-v="-1" aria-label="Giorno prima">${icon('chevL')}</button>
        <button class="icon-btn" data-act="diaryShift" data-v="1" aria-label="Giorno dopo" ${k >= tk ? 'disabled' : ''}>${icon('chevR')}</button>
        ${k !== tk ? `<button class="btn sm" data-act="diaryOpen" data-k="${tk}">Torna a oggi</button>` : ''}
        <label class="btn sm ghost" style="position:relative;overflow:hidden">${icon('calendar')} Scegli un giorno<input type="date" id="diaryPick" max="${tk}" value="${k}" style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Scegli un giorno"></label>
      </div>
      <p class="q" style="margin-top:0"><label>Come ti senti?</label></p>
      <div class="moods" style="margin-top:10px">${[1, 2, 3, 4, 5].map(v => `<button class="mood ${e.mood === v ? 'on' : ''}" style="--mc:${MOOD_COL[v]}" data-act="setMood" data-v="${v}" aria-pressed="${e.mood === v}">${face(v)}<span class="ml">${MOODS[v]}</span></button>`).join('')}</div>
      ${st.s ? `<p class="day-habits"><b>${st.c} su ${st.s} abitudini</b>${done.length ? `: ${done.map(h => esc(h.name)).join(', ')}` : ''}</p>` : ''}
      <div class="free">
        <div class="free-head"><label for="j-thoughts">La tua pagina</label><button type="button" class="btn sm ghost" data-act="diaryFocus">${icon('expand')} Tutto schermo</button></div>
        <p class="hint">Scrivi quello che pensi, quello che vuoi, quello che ti pesa. Lungo quanto vuoi: è solo tuo. Spunto: ${prompt}</p>
        <textarea id="j-thoughts" class="write free-write" data-jfield="thoughts" placeholder="Inizia a scrivere…">${esc(e.thoughts || '')}</textarea>
        <p class="free-count" id="wordCount">${wordsLbl(wordCount(e.thoughts))}</p>
      </div>
      <details class="guided"${e.day || e.good || e.tomorrow ? ' open' : ''}><summary>${icon('chevR')} Domande guida <em>(facoltative)</em></summary>
      ${q('day', 'Com\'è andata la giornata?', 'Cosa è successo, cosa è andato bene e cosa no.', 'Racconta la tua giornata…')}
      ${q('good', 'Una cosa bella di oggi', 'Anche piccola: allenarla cambia il modo in cui vedi le giornate.', 'Oggi sono grato per…')}
      ${q('tomorrow', 'Domani voglio…', 'Una o due cose. Domattina le ritrovi qui.', 'Domani voglio…')}
      </details>
      <div class="form-foot">
        <span class="saved ${e.updatedAt ? 'ok' : ''}" id="savedLbl">${e.updatedAt ? `${icon('check')} Salvato ${savedTime(e.updatedAt)}` : 'Si salva da solo mentre scrivi'}</span>
        ${hasEntry(k) ? `<button class="btn sm ghost danger" data-act="diaryClear">${icon('trash')} Cancella questa pagina</button>` : ''}
      </div>
    </article>
    <div class="span-4 stack">
      <article class="card">
        <div class="figs">${fig(keys.length, keys.length === 1 ? 'pagina scritta' : 'pagine scritte')}${fig(writingStreak(), 'giorni di fila')}</div>
        <div class="sec"><p class="sub-h">Umore medio, ultimi 30 giorni</p>${am ? `<span class="mood-avg" style="color:${MOOD_COL[am]}">${face(am)}${MOODS[am]}</span>` : '<span class="dim">Ancora nessun umore segnato</span>'}</div>
        ${yesterdayPlan()}
      </article>
      <article class="card">
        ${cardHead('Le tue pagine', `<span class="count">${keys.length}</span>`)}
        <div class="search">${icon('search')}<input id="diarySearch" placeholder="Cerca nel diario…" value="${esc(ui.diaryQuery)}" aria-label="Cerca nel diario" autocomplete="off"></div>
        <div class="entries" id="entries">${entriesHtml()}</div>
      </article>
    </div>
  </section>`;
}
function yesterdayPlan() {
  if (ui.diaryDate !== dkey(today0())) return '';
  const y = S.journal[dkey(addDays(today0(), -1))];
  return y && y.tomorrow ? `<div class="sec"><p class="sub-h">Ieri hai scritto per oggi</p><p>${esc(clip(y.tomorrow, 200))}</p></div>` : '';
}
const savedTime = ts => { const d = new Date(ts); return dkey(d) === dkey(new Date()) ? `alle ${p2(d.getHours())}:${p2(d.getMinutes())}` : `il ${fmtShort(d)}`; };
function entriesHtml() {
  const q = ui.diaryQuery.trim().toLowerCase();
  const keys = Object.keys(S.journal).filter(hasEntry).sort().reverse().filter(k => { if (!q) return true; const e = S.journal[k]; return [e.thoughts, e.day, e.good, e.tomorrow, fmtLong(parseKey(k))].join(' ').toLowerCase().includes(q); });
  if (!keys.length) return `<p class="muted" style="padding:10px 0">${q ? 'Nessuna pagina trovata.' : 'Ancora nessuna pagina. Inizia da oggi.'}</p>`;
  return keys.slice(0, 120).map(k => { const e = S.journal[k], pk = parseKey(k), text = e.thoughts || e.day || e.good || e.tomorrow || 'Solo umore'; return `<button class="entry ${k === ui.diaryDate ? 'on' : ''}" data-act="diaryOpen" data-k="${k}"><span style="color:${e.mood ? MOOD_COL[e.mood] : 'var(--ink-3)'}">${face(e.mood || 3)}</span><span class="t"><b>${cap(WD[pk.getDay()])} ${fmtShort(pk)}${pk.getFullYear() !== today0().getFullYear() ? ' ' + pk.getFullYear() : ''}</b><span>${esc(clip(text, 140))}</span></span></button>`; }).join('');
}
function journalSet(k, field, value) {
  const e = S.journal[k] || (S.journal[k] = {});
  if (value === '' || value == null) delete e[field]; else e[field] = value;
  e.updatedAt = Date.now();
  if (!hasEntry(k)) delete S.journal[k];
  save();
}

// ---------------------------------------------------------
// Pagina: OBIETTIVI
// ---------------------------------------------------------
function viewGoals() {
  const id = HZ[ui.horizon] ? ui.horizon : '1m', hz = HZ[id], g = S.goals[id], p = stepsProg(g);
  const target = goalTarget(id), left = daysBetween(today0(), target);
  const hs = sortHabits(activeHabits());
  return `
  ${pageHead('Obiettivi', 'Scrivi dove vuoi essere e come vuoi essere tra 1 mese, 3 mesi, 6 mesi, 1 anno e 5 anni. Poi dividilo in passi concreti.')}
  <div class="hz-tabs" role="tablist" aria-label="Orizzonti">${HORIZONS.map(h => { const gg = S.goals[h.id], pp = stepsProg(gg), tg = goalTarget(h.id); return `<button role="tab" class="hz ${h.id === id ? 'on' : ''} ${goalFilled(gg) ? 'filled' : ''}" data-act="horizon" data-id="${h.id}" aria-selected="${h.id === id}">
      <span class="lbl">${h.label}</span><span class="when">${fmtShort(tg)} ${tg.getFullYear()}</span>
      <span class="st">${pp.total ? `${pp.done} su ${pp.total} passi` : goalFilled(gg) ? 'Scritto' : 'Da scrivere'}</span>
      ${pp.total ? barHtml(pp.pct) : ''}</button>`; }).join('')}</div>
  <section class="grid">
    <article class="card span-8">
      <div class="goal-head"><h2>Tra ${hz.label}</h2><div class="countdown"><b>${left > 0 ? left : 0}</b><span>${left > 0 ? `giorni, entro il ${fmtDate(target)}` : `scaduto il ${fmtDate(target)}`}</span></div></div>
      <div class="q"><label for="g-where">Dove voglio essere</label><div class="hint">Cosa avrai, cosa avrai fatto, dove sarai. Scrivilo come se fosse già vero.</div><textarea id="g-where" class="write" data-gfield="where" data-hz="${id}" maxlength="3000" placeholder="${esc(hz.where)}">${esc(g.where)}</textarea></div>
      <div class="q"><label for="g-how">Come voglio essere</label><div class="hint">Che persona sarai: carattere, energia, abitudini, come ti senti.</div><textarea id="g-how" class="write" data-gfield="how" data-hz="${id}" maxlength="3000" placeholder="${esc(hz.how)}">${esc(g.how)}</textarea></div>
      <div class="q"><label for="g-why">Perché è importante per me</label><div class="hint">Rileggilo quando la motivazione cala. Lo ritrovi anche nella pagina Frasi.</div><textarea id="g-why" class="write" data-gfield="why" data-hz="${id}" maxlength="2000" placeholder="Perché lo voglio davvero…">${esc(g.why)}</textarea></div>
      <div class="form-foot">
        <span class="saved ${g.updatedAt ? 'ok' : ''}" id="savedLbl">${g.updatedAt ? `${icon('check')} Salvato ${savedTime(g.updatedAt)}` : 'Si salva da solo mentre scrivi'}</span>
        ${goalFilled(g) ? `<button class="btn sm ghost" data-act="goalRestart" title="Il conto alla rovescia riparte da oggi">${icon('restore')} Riparti da oggi</button>` : ''}
      </div>
    </article>
    <div class="span-4 stack">
      <article class="card">
        ${cardHead('Passi concreti', p.total ? `<span class="count">${p.done} su ${p.total}</span>` : '')}
        ${p.total ? barHtml(p.pct) : ''}
        ${g.steps.length ? `<div class="steps rows">${g.steps.map(s => `<div class="step ${s.done ? 'done' : ''}"><button class="chk" data-act="stepToggle" data-id="${s.id}" aria-label="${s.done ? 'Segna da fare' : 'Segna fatto'}: ${esc(s.text)}">${s.done ? CHECK : ''}</button><span class="t">${esc(s.text)}</span><button class="icon-btn" data-act="stepDelete" data-id="${s.id}" aria-label="Elimina passo: ${esc(s.text)}">${icon('x')}</button></div>`).join('')}</div>` : '<p class="steps-empty">Cosa devi fare per arrivarci? Scrivi il primo passo.</p>'}
        <form class="quick-add" data-form="addStep" data-hz="${id}"><input name="text" maxlength="160" placeholder="Aggiungi un passo e premi Invio" aria-label="Nuovo passo" autocomplete="off"></form>
      </article>
      <article class="card">
        ${cardHead('Abitudini che mi portano lì')}
        ${hs.length ? `<div class="chips">${hs.map(h => `<button class="chip" data-act="goalHabit" data-id="${h.id}" aria-pressed="${g.habitIds.includes(h.id)}">${icon(h.icon)}${esc(h.name)}</button>`).join('')}</div>
          <p class="sub" style="margin-top:14px">${g.habitIds.length ? `Costanza di queste abitudini negli ultimi 30 giorni: <b>${pct(linkedRate(g))}</b>` : 'Tocca le abitudini collegate a questo obiettivo.'}</p>` : '<p class="muted">Crea prima qualche abitudine.</p>'}
      </article>
    </div>
  </section>`;
}
function linkedRate(g) { let s = 0, c = 0; for (const id of g.habitIds) { const h = S.habits.find(x => x.id === id && !x.archived); if (!h) continue; const r = habitRate(h, 30); s += r.s; c += r.c; } return s ? c / s : null; }

// ---------------------------------------------------------
// Pagina: PROGRESSI
// ---------------------------------------------------------
// il quadrante: un arco di luce che si riempie, con il numero grande in mezzo
function quadrante(p, sotto) {
  const v = p == null ? 0 : Math.max(0, Math.min(1, p));
  return `<div class="quadrante" role="img" aria-label="Abitudini fatte: ${pct(p)}, ${sotto}"><svg viewBox="0 0 200 172" aria-hidden="true"><defs><linearGradient id="qdG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="var(--fire-1)"/><stop offset=".55" stop-color="var(--signal)"/><stop offset="1" stop-color="#fff6e2"/></linearGradient></defs><path d="M39.9 160.1A85 85 0 1 1 160.1 160.1" pathLength="100"/>${v ? `<path class="on" d="M39.9 160.1A85 85 0 1 1 160.1 160.1" pathLength="100" stroke-dasharray="${(v * 100).toFixed(1)} 200"/>` : ''}</svg><p><b>${p == null ? '—' : Math.round(v * 100)}${p == null ? '' : '<i>%</i>'}</b><small>${sotto}</small></p></div>`;
}
function viewProgress() {
  const n = ui.range, labels = dayLabels(n), m = periodStats(n);
  const moods = labels.map(l => S.journal[dkey(l.d)]).filter(e => e && e.mood).map(e => e.mood);
  const pages = labels.filter(l => hasEntry(dkey(l.d))).length;
  const tasksDone = S.tasks.filter(x => x.status === 'done' && x.doneAt >= dkey(labels[0].d)).length;
  const rates = activeHabits().map(h => ({ h, r: habitRate(h, n) })).sort((a, b) => (b.r.pct ?? -1) - (a.r.pct ?? -1));
  const ins = moodInsights(Math.max(n, 60));
  chart('progTrend', el => drawLine(el, { labels, series: [completionSeries(labels), moodSeries(labels)] }));
  chart('progBars', el => drawBars(el, { labels, values: labels.map(l => dayStats(l.d).pct) }));
  return `
  ${pageHead('Progressi', `Gli ultimi ${n} giorni, in numeri.`, `<div class="seg" role="tablist" aria-label="Periodo">${[7, 30, 90].map(v => `<button role="tab" aria-selected="${n === v}" class="${n === v ? 'on' : ''}" data-act="range" data-v="${v}">${v} giorni</button>`).join('')}</div>`)}
  <section class="grid">
    <article class="card span-12 quadro">
      ${quadrante(m.pct, `${m.c} su ${m.s} abitudini`)}
      <div class="figs band">
        ${fig(m.valid, `giorni validi, almeno il ${S.profile.threshold}%`)}
        ${fig(m.perfect, 'giorni perfetti')}
        ${fig(moods.length ? MOODS[Math.round(avg(moods))] : '—', moods.length ? `umore medio su ${plural(moods.length, 'giorno', 'giorni')}` : 'umore medio, segnalo nel diario')}
        ${fig(tasksDone, `task chiusi, ${plural(pages, 'pagina', 'pagine')} di diario`)}
      </div>
    </article>
    <article class="card span-12 serie-link is-${fireState().state}">
      <a href="#/serie"><span class="hero-fl">${flameSvg()}</span><span><b>La tua serie: ${plural(fireState().cur, 'giorno', 'giorni')}</b><small>Traguardi, colori della fiamma e calendario</small></span>${icon('right')}</a>
    </article>
    <article class="card span-12">
      ${cardHead('Abitudini e umore', '<div class="chart-legend"><span><i></i>Abitudini fatte</span><span><i class="lg-mood"></i>Umore</span></div>')}
      <svg class="chart" id="progTrend" role="img" aria-label="Andamento di abitudini e umore"></svg>
    </article>
    <article class="card span-7">
      ${cardHead('Ogni abitudine', `ultimi ${n} giorni`)}
      ${rates.length ? `<div class="rows">${rates.map(({ h, r }) => `<div class="rate-row"><span class="ic">${icon(h.icon)}</span><div><div class="nm">${esc(h.name)}</div>${barHtml(r.pct)}</div><b>${pct(r.pct)}</b></div>`).join('')}</div>` : '<p class="muted">Nessuna abitudine.</p>'}
    </article>
    <article class="card span-5">
      ${cardHead('Cosa ti fa stare meglio', 'abitudini e umore')}
      ${ins.length ? `<div class="rows">${ins.slice(0, 5).map(x => `<div class="insight"><span class="delta ${x.diff < 0 ? 'neg' : ''}">${x.rel >= 0 ? '+' : '−'}${Math.abs(Math.round(x.rel * 100))}%</span><p>Nei giorni in cui fai <b>${esc(x.h.name)}</b> il tuo umore è ${x.diff >= 0 ? 'più alto' : 'più basso'} del ${Math.abs(Math.round(x.rel * 100))}%.</p></div>`).join('')}</div>`
        : '<p class="muted">Segna l\'umore nel diario per almeno 1 o 2 settimane: qui vedrai quali abitudini ti fanno stare meglio.</p>'}
    </article>
    <article class="card span-7">
      ${cardHead('Completamento giornaliero', `ultimi ${n} giorni`)}
      <svg class="chart" id="progBars" role="img" aria-label="Percentuale di abitudini fatte ogni giorno"></svg>
    </article>
    <article class="card span-5">
      ${cardHead('Calendario', 'ultime 17 settimane')}
      ${heatmap(17)}
    </article>
  </section>`;
}
function heatmap(weeks) {
  const t = today0(), end = addDays(t, 6 - ((t.getDay() + 6) % 7)), start = addDays(end, -(weeks * 7 - 1));
  let cells = '';
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    let cls, tip = fmtShort(d);
    if (d > t) cls = 'hf';
    else { const s = dayStats(d); cls = !s.s ? 'hn' : s.pct === 0 ? 'h0' : s.pct < .4 ? 'h1' : s.pct < .7 ? 'h2' : s.pct < 1 ? 'h3' : 'h4'; if (s.s) tip += `: ${s.c} su ${s.s}`; }
    cells += `<i class="${cls}" title="${tip}"></i>`;
  }
  return `<div class="heat-wrap"><div class="heat-days" aria-hidden="true"><span>L</span><span></span><span>M</span><span></span><span>V</span><span></span><span>D</span></div><div class="heat" role="img" aria-label="Calendario delle ultime ${weeks} settimane">${cells}</div></div>
  <div class="heat-legend"><span>Meno</span><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>Di più</span></div>`;
}

// ---------------------------------------------------------
// Pagina: FRASI
// ---------------------------------------------------------
function quoteList() {
  const qq = ui.qQuery.trim().toLowerCase();
  let list = ui.qTheme === 'fav' ? S.favs.map(id => QBY[id]).filter(Boolean) : ui.qTheme === 'all' ? QUOTES : ui.qTheme === 'vere' ? VERE : QUOTES.filter(x => x.theme === ui.qTheme);
  if (qq) list = list.filter(x => (x.text + ' ' + x.author).toLowerCase().includes(qq));
  return list;
}
function quoteListHtml() {
  const list = quoteList(), shown = list.slice(0, ui.qLimit);
  if (!list.length) return `<p class="muted" style="padding:12px 0">${ui.qTheme === 'fav' && !ui.qQuery ? 'Nessuna preferita. Tocca la stella accanto a una frase per salvarla qui.' : 'Nessuna frase trovata.'}</p>`;
  return `<p class="hint" id="qCount" style="margin:6px 0 4px">${list.length === 1 ? '1 frase' : `${list.length} frasi`}</p>
    <ul class="rows">${shown.map(x => `<li class="q-row"><button class="q-text" data-act="quotePick" data-id="${x.id}"><span>${esc(x.text)}</span>${x.author ? `<span class="q-by">${quoteBy(x)}</span>` : ''}</button>${favBtn(x)}</li>`).join('')}</ul>
    ${list.length > shown.length ? `<div class="more-wrap"><button class="btn" data-act="quoteMore">Mostra altre ${Math.min(40, list.length - shown.length)}</button></div>` : ''}`;
}
function viewQuotes() {
  const q = (ui.qPick && QBY[ui.qPick]) || quoteOfDay(dkey(today0()), ui.qShift);
  if (!q) return pageHead('Frasi', 'Archivio delle frasi non trovato. Controlla che il file quotes.js sia nella stessa cartella dell\'app.');
  const why = ['1m', '3m', '6m', '1a', '5a'].map(id => ({ id, g: S.goals[id] })).find(x => x.g.why.trim());
  const favN = S.favs.filter(id => QBY[id]).length;
  const themeChip = (v, label, n) => `<button class="chip" data-act="quoteTheme" data-v="${v}" aria-pressed="${ui.qTheme === v}">${label}${n != null ? `<span class="count">${n}</span>` : ''}</button>`;
  const counts = {}; QUOTES.forEach(x => { counts[x.theme] = (counts[x.theme] || 0) + 1; });
  return `
  ${pageHead('Frasi', `${QUOTES.length} frasi per partire, tenere duro e ripartire: grandi autori del passato, proverbi e frasi scritte per Matrix Lynq. In home ne trovi una nuova ogni giorno.`)}
  <section class="grid">
    <article class="card span-12 qh-card">
      <p class="qh-meta">${ui.qPick ? 'Frase scelta' : ui.qShift ? 'Un\'altra frase' : 'La frase di oggi'}, ${esc((THEMES[q.theme] || '').toLowerCase())}</p>
      <blockquote class="qh ${ui.qFresh ? 'fresh' : ''}"><p>${esc(q.text)}</p>${q.author ? `<footer>${quoteBy(q)}</footer>` : ''}</blockquote>
      <div class="qh-actions"><button class="btn gold" data-act="quoteNext">Un'altra frase</button>${favBtn(q, true)}<button class="btn ghost" data-act="quoteCopy" data-id="${q.id}">${icon('copy')} Copia</button></div>
      ${why ? `<p class="why-line"><span>Il tuo perché, tra ${HZ[why.id].label}</span>${esc(clip(why.g.why, 240))}</p>` : ''}
    </article>
    <article class="card span-12">
      ${cardHead('Tutte le frasi')}
      <div class="q-tools">
        <div class="search">${icon('search')}<input id="quoteSearch" placeholder="Cerca una parola o un autore…" value="${esc(ui.qQuery)}" aria-label="Cerca tra le frasi" autocomplete="off"></div>
        <div class="chips">${themeChip('vere', 'Citazioni vere', VERE.length)}${themeChip('all', 'Tutte', QUOTES.length)}${themeChip('fav', 'Preferite', favN)}${Object.entries(THEMES).map(([k, l]) => themeChip(k, l, counts[k] || 0)).join('')}</div>
      </div>
      <div id="qList">${quoteListHtml()}</div>
    </article>
  </section>`;
}

// ---------------------------------------------------------
// Pagina: IMPOSTAZIONI
// ---------------------------------------------------------
function notifCard() {
  if (!NATIVE) return '';
  const n = S.notif, st = ui.notifStatus;
  const row = (key, title, text, timeKey) => `<div class="set-row"><div class="t"><b>${title}</b><span>${text}</span></div><div class="set-ctl">${timeKey ? `<input type="time" class="time" data-ntime="${timeKey}" value="${n[timeKey]}" aria-label="Orario: ${title}"${n[key] ? '' : ' disabled'}>` : ''}<button type="button" class="switch" role="switch" aria-checked="${!!n[key]}" data-act="notifToggle" data-k="${key}" aria-label="${title}"><i></i></button></div></div>`;
  const head = st === 'granted' ? ''
    : st === 'denied' ? `<div class="notice notif-off"><span>Le notifiche sono spente nelle impostazioni dell'iPhone.</span><button type="button" class="btn sm" data-act="notifSettings">Apri le impostazioni</button></div>`
    : `<div class="set-row"><div class="t"><b>Attiva le notifiche</b><span>La frase del giorno al mattino e un richiamo quando la serie è a rischio.</span></div><button type="button" class="btn gold" data-act="notifAsk">${icon('bell')} Attiva</button></div>`;
  return `<article class="card span-12">
      ${cardHead('Notifiche', st === 'granted' ? 'attive' : '')}
      ${head}
      <div class="rows">
        ${row('quote', 'La frase del giorno', 'Ogni mattina una frase per partire forte.', 'quoteTime')}
        ${row('nudge', 'Spinta del pomeriggio', 'Solo se a quell\'ora non hai ancora fatto niente: una frase per cominciare.', 'nudgeTime')}
        ${row('streak', 'Richiamo della serie', 'Se non hai ancora acceso la fiamma, ti dice cosa manca.', 'streakTime')}
        ${row('late', 'Ultima chiamata', 'Alle 22:45, se la serie sta per spegnersi.', null)}
      </div>
      ${st === 'granted' ? `<p style="margin-top:14px"><button type="button" class="btn sm" data-act="notifTest">${icon('bell')} Prova una notifica</button></p>` : ''}
    </article>`;
}
function viewSettings() {
  const counts = `${plural(activeHabits().length, 'abitudine', 'abitudini')}, ${plural(S.tasks.length, 'task', 'task')}, ${plural(Object.keys(S.journal).filter(hasEntry).length, 'pagina', 'pagine')} di diario`;
  return `
  ${pageHead('Impostazioni')}
  <section class="grid">
    <article class="card span-6">
      ${cardHead('Profilo')}
      <form data-form="profile" class="quick-add"><input name="name" maxlength="40" value="${esc(S.profile.name)}" placeholder="Il tuo nome" aria-label="Il tuo nome"><button class="btn gold" type="submit">Salva</button></form>
      <div class="set-row sec">
        <div class="t"><b>Giorno valido: <span id="thrLbl">${S.profile.threshold}%</span></b><span>Un giorno conta per la serie se fai almeno questa parte delle abitudini.</span></div>
        <input type="range" min="50" max="100" step="5" value="${S.profile.threshold}" id="thrRange" aria-label="Soglia del giorno valido" style="max-width:220px">
      </div>
    </article>
    <article class="card span-6">
      ${cardHead('I tuoi dati', counts)}
      <div class="rows">
        <div class="set-row"><div class="t"><b>Salva una copia</b><span>Scarica un file con tutti i tuoi dati. Fallo ogni tanto.</span></div><button class="btn" data-act="exportData">${icon('download')} Esporta</button></div>
        <div class="set-row"><div class="t"><b>Recupera una copia</b><span>Carica un file salvato prima. Sostituisce i dati attuali.</span></div><button class="btn" data-act="importData">${icon('upload')} Importa</button></div>
        ${NUV.accesso() ? '' : `<div class="set-row"><div class="t"><b>Dati di esempio</b><span>Riempie l'app con 75 giorni finti per provarla.</span></div><button class="btn" data-act="loadDemo">${icon('spark')} Carica esempio</button></div>`}
        <div class="set-row"><div class="t"><b>Cancella tutto</b><span>Elimina ogni dato e riparte da zero.</span></div><button class="btn danger" data-act="resetAll">${icon('trash')} Cancella</button></div>
      </div>
    </article>
    ${accountCard()}
    ${misuraSet()}
    ${notifCard()}
    <article class="card span-12">
      ${cardHead('Come funziona', `Matrix Lynq ${VERSIONE}`)}
      <p class="muted" style="max-width:75ch">${NUV.attiva ? 'I dati si salvano su questo dispositivo e online, nel tuo account: solo tu li puoi leggere dall\'app. Senza internet funziona tutto lo stesso.' : 'I dati restano solo su questo dispositivo: nessuno li vede e non servono account. Conviene comunque esportare una copia ogni tanto.'}</p>
      <ul class="how" style="margin-top:14px">
        <li><b>Il filo di oggi</b>: ogni abitudine fatta accende un pezzo di filo. L'anello intorno al gatto dice quante ne servono per la fiamma.</li>
        <li><b>Concentrati con il gatto</b>: l'orologio accanto a un'abitudine, oppure il pulsante +. Quando il tempo finisce, l'abitudine si segna da sola.</li>
        <li><b>Un passo alla volta</b>: segui le abitudini di un momento della giornata, o una routine tua creata nella pagina Abitudini.</li>
        <li><b>E queste?</b>: dalle ${SERA} il gatto ti mostra i task rimasti, uno alla volta.</li>
        <li><b>Giorno leggero</b>: nelle giornate no scegli due o tre abitudini essenziali e la fiamma resta accesa.</li>
      </ul>
    </article>
  </section>`;
}

const VIEWS = { ...(FOCUS ? { focus: viewFocus } : {}), home: viewHome, serie: viewSerie, abitudini: viewHabits, task: viewTasks, diario: viewDiary, obiettivi: viewGoals, progressi: viewProgress, frasi: viewQuotes, impostazioni: viewSettings };

// ---------------------------------------------------------
// Benvenuto (primo avvio)
// ---------------------------------------------------------
// Prima volta: il gatto fa le domande, mostra il piano, poi si crea l'account.
// Le risposte restano salvate: se la pagina si ricarica (per esempio tornando da Google) si riprende da lì.
const K_DM = 'matrixlynq:domande';
let DM = null; try { DM = JSON.parse(localStorage.getItem(K_DM) || 'null'); } catch (e) {}
const dmTieni = () => { try { if (DM && !DM.rifai) localStorage.setItem(K_DM, JSON.stringify(DM)); } catch (e) {} };
const dmVia = () => { DM = null; try { localStorage.removeItem(K_DM); } catch (e) {} };
const LOGO = '<div class="welcome-logo"><span class="brand-mark" aria-hidden="true"><i class="on"></i><i></i><i class="on"></i><i></i><i class="on"></i><i></i><i class="on"></i><i class="on"></i><i class="on"></i></span><span class="brand-name">Matrix Lynq</span></div>';
function showWelcome() {
  if (DM && DM.fase === 'domande') return dmApri();
  openModal(`<div class="welcome dm-inizio"><div class="welcome-cat">${MLCat.svg('hello')}</div>${LOGO}<h2>L'app che si costruisce intorno a te.</h2><p>Nove domande veloci e il gatto prepara le tue abitudini, i tuoi orari e il suo modo di parlarti.</p>
    <button type="button" class="btn gold largo" data-act="dmVia">Comincia</button>${NUV.attiva ? '<button type="button" class="btn ghost largo" data-act="accModo" data-m="entra">Ho già un account</button>' : ''}</div>`, { cls: 'welcome dm-ov', locked: true });
}
function dmApri() { // la cornice resta ferma, cambia solo la domanda: il gatto non si ricarica
  openModal(`<div class="welcome dm"><div class="dm-top"><button type="button" class="icon-btn" data-act="dmIndietro" aria-label="Indietro">${icon('left')}</button><div class="dm-barra" role="progressbar" aria-label="Domande" aria-valuemin="0" aria-valuemax="9"><i></i></div>${DM.rifai ? `<button type="button" class="icon-btn" data-act="dmChiudi" aria-label="Chiudi">${icon('x')}</button>` : '<span class="dm-n"></span>'}</div>
    <div class="dm-gatto"><div class="welcome-cat">${MLCat.svg('hello')}</div><p class="bubble" aria-live="polite"></p></div><div class="dm-q"></div></div>`, { cls: 'welcome dm-ov', locked: true });
  dmMostra();
}
function dmMostra(verso = 1) {
  const D = MLMisura.DOMANDE, d = D[DM.i], r = DM.r, box = $('.dm-q'); if (!box) return dmApri();
  $('.dm-barra i').style.width = `${(DM.i + 1) / D.length * 100}%`; $('.dm-barra').setAttribute('aria-valuenow', DM.i + 1); const n = $('.dm-n'); if (n) n.textContent = `${DM.i + 1} di ${D.length}`;
  $('.dm-gatto p').textContent = typeof d.gatto === 'function' ? d.gatto(r.nome || 'amico') : d.gatto;
  const v = r[d.id], su = x => d.tipo === 'piu' ? (v || []).includes(x) : v === x;
  box.innerHTML = `<form data-form="dm" novalidate><h2 id="dmQ">${d.q}</h2>${d.nota ? `<p class="dm-nota">${d.nota}</p>` : ''}${d.tipo === 'testo'
    ? `<${d.max > 60 ? 'textarea rows="3"' : 'input'} class="dm-testo" name="v" maxlength="${d.max}" placeholder="${esc(d.id === 'perche' ? MLMisura.ESEMPI[(r.cosa || [])[0]] || d.ph : d.ph)}" aria-labelledby="dmQ" ${d.id === 'nome' ? 'autocomplete="given-name" enterkeyhint="next"' : ''}${d.max > 60 ? `>${esc(v || '')}</textarea>` : ` value="${esc(v || '')}">`}`
    : `<div class="dm-op" role="${d.tipo === 'piu' ? 'group' : 'radiogroup'}" aria-labelledby="dmQ">${d.op.map(([id, ic, t, s], i) => `<button type="button" role="${d.tipo === 'piu' ? 'checkbox' : 'radio'}" aria-checked="${su(id)}" data-act="dmScegli" data-n="${i}"><span class="ic">${icon(ic)}</span><span class="dm-t"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button>`).join('')}</div>`}
    ${d.tipo === 'una' ? '' : `<button type="submit" class="btn gold largo">Continua</button>`}${d.salta ? '<button type="button" class="btn ghost largo" data-act="dmSalta">Preferisco non scriverlo</button>' : ''}</form>`;
  box.classList.remove('va', 'torna'); void box.offsetWidth; box.classList.add(verso > 0 ? 'va' : 'torna');
  $('.modal').scrollTop = 0; dmPuo();
  const c = $('.dm-testo', box); if (c && !(NATIVE && d.id === 'nome')) setTimeout(() => c.focus(), 60);
}
function dmPuo() { const d = MLMisura.DOMANDE[DM.i], b = $('.dm-q button[type=submit]'); if (!b) return; const c = $('.dm-testo'); b.disabled = d.tipo === 'piu' ? !(DM.r[d.id] || []).length : !c.value.trim(); }
function dmAvanti() { if (DM.i < MLMisura.DOMANDE.length - 1) { DM.i++; dmTieni(); dmMostra(); } else { DM.fase = 'piano'; DM.via = null; dmTieni(); dmPiano(); } }
function dmPiano() {
  const r = DM.r, p = MLMisura.piano(r, DM.rifai ? activeHabits() : null), ho = h => S.habits.some(x => !x.archived && x.name.toLowerCase() === h.name.toLowerCase()), l = p.abitudini.filter(h => !ho(h)); DM.via ||= [];
  const quando = h => `${h.when ? WHEN[h.when] : 'Quando vuoi'}, ${daysLabel(h.days).toLowerCase()}`;
  openModal(`<div class="welcome dm dm-piano"><div class="dm-gatto"><div class="welcome-cat">${MLCat.svg('happy')}</div><p class="bubble">${r.nome ? esc(r.nome) + ', ecco' : 'Ecco'} la tua app.</p></div>
    <h2>${DM.rifai ? 'Il piano nuovo' : 'Il tuo piano'}</h2>
    ${l.length ? `<p class="dm-nota">${DM.rifai ? 'Le abitudini che hai già restano. Scegli quali aggiungere.' : 'Togli quello che non ti va. Potrai cambiare tutto quando vuoi.'}</p><div class="suggest uno dm-ab">${l.map(h => `<label><input type="checkbox" name="s" value="${h.k}" ${DM.via.includes(h.k) || (DM.rifai && !DM.toccati) ? '' : 'checked'}><span class="ic">${icon(h.icon)}</span><span class="dm-t"><b>${esc(h.name)}</b><small>${quando(h)}</small></span></label>`).join('')}</div>` : ''}
    <ul class="dm-perche">${MLMisura.motivi(r, p).map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join('')}</ul>
    ${p.focus && FOCUS ? `<div class="notice">${icon('shield')}<span>Il telefono ti ruba tempo: con <b>Focus</b> chiudo io le app che scegli tu. Lo trovi nella barra in basso.</span></div>` : ''}
    <button type="button" class="btn gold largo" data-act="dmFine">${DM.rifai ? 'Applica' : NUV.attiva && !NUV.accesso() ? 'Va bene, salviamolo' : 'Va bene, si parte'}</button><button type="button" class="btn ghost largo" data-act="dmRivedi">Cambia le risposte</button></div>`, { cls: 'welcome dm-ov', locked: true });
}
// il piano diventa l'app
function dmApplica() {
  const r = DM.r, p = MLMisura.piano(r), k = dkey(today0()), via = new Set(DM.via || []);
  const prendi = $$('.dm-ab input:checked').map(x => x.value);
  for (const h of p.abitudini) if (prendi.includes(h.k) && !via.has(h.k)) S.habits.push({ id: uid(), k: h.k, name: h.name, icon: h.icon, days: h.days, when: h.when, note: '', createdAt: k, archived: false });
  S.misura = { ...r, temi: p.temi, semplice: p.semplice, subito: p.subito, leggeri: p.leggeri, consigli: p.consigli, focus: p.focus, il: k }; S.verifica = k; S.no = {}; S.ore = {};
  S.profile.name = r.nome || S.profile.name; S.profile.threshold = p.soglia; S.notif = { ...S.notif, ...p.notif };
  if (r.perche && !S.goals['3m'].why) { S.goals['3m'].why = r.perche; S.goals['3m'].updatedAt = Date.now(); S.goals['3m'].startedAt ||= k; }
  S.onboarded = true;
}
function dmFine() {
  const rifai = DM.rifai; dmApplica();
  if (rifai) { DM = null; save(); closeModal(true); go('home'); render(); return toast('Fatto: l\'app segue le nuove risposte'); }
  DM.fase = 'account'; dmTieni(); save(); render();
  if (NUV.attiva && !NUV.accesso()) return accessoApri('crea');
  dmVia(); closeModal(true); go('home'); toast(S.profile.name ? `Si parte, ${S.profile.name}!` : 'Si parte!'); nuvolaVai();
}

// ---------------------------------------------------------
// Account: Apple, Google, email e password. Poi si resta dentro.
// ---------------------------------------------------------
const NUV = window.MLNuvola;
const nuvolaSoon = debounce(() => nuvolaVai(), 1200);
const nuvolaVai = () => NUV.attiva && NUV.accesso() ? NUV.sincronizza() : Promise.resolve('fuori');
const ACC_NO = { rete: 'Non riesco a collegarmi. Controlla internet e riprova.', invalid_credentials: 'Email o password sbagliate.', user_already_exists: 'Questa email ha già un account: tocca “Accedi”.', email_exists: 'Questa email ha già un account: tocca “Accedi”.', weak_password: 'Password troppo semplice: almeno 8 caratteri, meglio una frase.', otp_expired: 'Codice sbagliato o scaduto.', email_address_invalid: 'Questa email non sembra giusta.', validation_failed: 'Controlla email e password.', email_address_not_authorized: 'Per ora posso scrivere solo agli indirizzi di prova.', over_email_send_rate_limit: 'Troppe email in poco tempo: riprova tra un po\'.', over_request_rate_limit: 'Troppi tentativi: aspetta un minuto.', same_password: 'È la password che avevi già.', access_denied: 'Accesso annullato.', flow_state_expired: 'È passato troppo tempo: riprova.', flow_state_not_found: 'È passato troppo tempo: riprova.', bad_code_verifier: 'Riprova dallo stesso dispositivo.', identity_already_exists: 'Questo accesso è già collegato a un altro account.' };
const accNo = e => ACC_NO[e && e.codice] || 'Qualcosa non ha funzionato: riprova.';
let acc = { modo: 'crea', email: '' };
const LOGHI = { google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.500 12.300c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-8Z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200V17A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.800 14.200a6.600 6.600 0 0 1 0-4.300V7H2.200a11 11 0 0 0 0 10l3.600-2.800Z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400Z"/></svg>', apple: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.700 12.700c0-2.300 1.900-3.400 2-3.500-1.100-1.600-2.800-1.800-3.400-1.800-1.400-.1-2.800.8-3.500.8s-1.800-.8-3-.8c-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.200.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7 2-1.100 2.800-2.200c.9-1.300 1.200-2.500 1.300-2.600-.1 0-2.500-1-2.500-3.700ZM14.400 5.800c.6-.8 1-1.800.9-2.800-.9 0-2 .6-2.700 1.400-.6.7-1.100 1.700-1 2.700 1.100.1 2.100-.5 2.800-1.300Z"/></svg>' };
function accessoApri(modo, x = {}) {
  acc = { ...acc, ...x, modo, errore: x.errore || '' }; const crea = modo === 'crea', e = esc(acc.email || ''), chi = ['apple', 'google'].filter(k => NUV.conf[k]);
  const email = `<label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="200" value="${e}" required></label>`;
  const pw = (nuova, n = 'Password') => `<label class="field"><span>${n}</span><span class="acc-pw"><input name="password" type="password" autocomplete="${nuova ? 'new' : 'current'}-password" minlength="${nuova ? 8 : 1}" maxlength="72" required><button type="button" class="icon-btn" data-act="accOcchio" aria-label="Mostra la password" aria-pressed="false">${icon('eye')}</button></span>${nuova ? '<small>Almeno 8 caratteri.</small>' : ''}</label>`;
  const cod = `<label class="field"><span>Codice</span><input class="acc-cod" name="codice" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="••••••" required></label>`;
  const M = {
    crea: [acc.esistente ? 'Salviamo il tuo gatto?' : 'Salva il tuo piano', acc.esistente ? 'Con un account ritrovi abitudini, serie e diario anche se cambi telefono. I dati che hai restano dove sono.' : 'Così ritrovi tutto anche se cambi telefono, e lo vedi pure dal computer.', email + pw(true), 'Crea l\'account'],
    entra: ['Ciao di nuovo', NUV.accesso() ? `Il tuo account è ${esc(NUV.accesso().email)}. Rientra per continuare a salvare online.` : 'Riprendiamo da dove avevi lasciato.', email + pw(false), 'Accedi'],
    codice: ['Guarda la posta', `Ho mandato un codice a <b>${e}</b>. Se non lo vedi, controlla lo spam.`, cod, 'Conferma'],
    dimenticata: ['Password dimenticata', 'Scrivi la tua email: ti mando un codice per sceglierne una nuova.', email, 'Mandami il codice'],
    nuova: ['Scegli la password nuova', acc.dentro ? '' : `Se <b>${e}</b> ha un account, è arrivato un codice.`, (acc.dentro ? '' : cod) + pw(true, 'Password nuova'), 'Salva la password']
  }[modo];
  const sotto = crea ? '<button type="button" class="link" data-act="accModo" data-m="entra">Ho già un account: accedi</button>'
    : modo === 'entra' ? `<button type="button" class="link" data-act="accModo" data-m="dimenticata">Password dimenticata?</button>${NUV.accesso() ? '' : `<button type="button" class="link" data-act="accModo" data-m="${S.onboarded ? 'crea' : 'inizio'}">${S.onboarded ? 'Crea un account nuovo' : 'Torna indietro'}</button>`}`
    : modo === 'codice' ? '<button type="button" class="link" data-act="accRimanda">Rimandami il codice</button><button type="button" class="link" data-act="accModo" data-m="crea">Ho sbagliato email</button>' : acc.dentro ? '' : '<button type="button" class="link" data-act="accModo" data-m="entra">Torna indietro</button>';
  const libero = acc.libero || !navigator.onLine;
  openModal(`<div class="welcome acc"><div class="welcome-cat">${MLCat.svg(modo === 'codice' ? 'cheer' : 'hello')}</div><h2>${M[0]}</h2>${M[1] ? `<p>${M[1]}</p>` : ''}
    ${(crea || modo === 'entra') && chi.length ? `<div class="acc-chi">${chi.map(k => `<button type="button" class="btn largo acc-${k}" data-act="accChi" data-chi="${k}">${LOGHI[k]} Continua con ${cap(k)}</button>`).join('')}</div><div class="acc-o"><span>oppure</span></div>` : ''}
    <form data-form="accesso" novalidate>${M[2]}<p class="acc-err" role="alert">${esc(acc.errore)}</p><button type="submit" class="btn gold largo">${M[3]}</button></form>
    <div class="acc-sotto">${sotto}${libero && S.onboarded ? `<button type="button" class="link" data-act="accDopo">${acc.libero ? 'Chiudi' : 'Sei senza internet: continua per ora'}</button>` : ''}</div></div>`, { cls: 'welcome dm-ov', locked: true });
}
async function accessoInvia(f) {
  const v = n => f.elements[n] ? f.elements[n].value.trim() : '', b = $('button[type=submit]', f), male = t => { $('.acc-err', f).textContent = t; }; if (b.disabled) return;
  if (f.elements.email) { acc.email = v('email'); if (!/^\S+@\S+\.\S+$/.test(acc.email)) return male('Scrivi la tua email.'); }
  const pw = f.elements.password ? f.elements.password.value : ''; if (f.elements.password && acc.modo !== 'entra' && pw.length < 8) return male('La password deve avere almeno 8 caratteri.'); if (f.elements.password && !pw) return male('Scrivi la password.');
  if (f.elements.codice && v('codice').replace(/\D/g, '').length < 6) return male('Scrivi il codice che trovi nell\'email.');
  male(''); b.disabled = true; b.classList.add('gira');
  try {
    if (acc.modo === 'crea') { if (await NUV.auth.registra(acc.email, pw) === 'codice') return accessoApri('codice'); }
    else if (acc.modo === 'entra') await NUV.auth.entra(acc.email, pw);
    else if (acc.modo === 'codice') await NUV.auth.codice('signup', acc.email, v('codice'));
    else if (acc.modo === 'dimenticata') { await NUV.auth.dimenticata(acc.email); return accessoApri('nuova'); }
    else { if (!acc.dentro) { await NUV.auth.codice('recovery', acc.email, v('codice')); acc.dentro = true; } await NUV.auth.nuovaPassword(pw); toast('Password cambiata'); }
    await accessoDentro();
  } catch (e) {
    if (e.codice === 'email_not_confirmed') { NUV.auth.rimanda(acc.email).catch(() => {}); return accessoApri('codice', { errore: 'Prima conferma l\'email: ti ho mandato un codice.' }); }
    if (acc.modo === 'nuova' && acc.dentro) accessoApri('nuova', { errore: accNo(e) }); else male(accNo(e));
  } finally { b.disabled = false; b.classList.remove('gira'); }
}
// appena dentro: prende i dati online e li unisce a quelli di qui
async function accessoDentro() {
  openModal(`<div class="welcome acc acc-prendo"><div class="welcome-cat">${MLCat.svg('cheer')}</div><h2>Un attimo</h2><p>Sto mettendo al sicuro i tuoi dati.</p></div>`, { cls: 'welcome dm-ov', locked: true });
  const nuovo = !S.onboarded || !!DM, r = await NUV.sincronizza(); acc = { modo: 'crea', email: '' };
  if (!S.onboarded && r !== 'ok') { showWelcome(); return toast('Non riesco a leggere i tuoi dati: controlla internet', null); }
  if (!S.onboarded) { DM = { fase: 'domande', i: 0, r: {} }; dmTieni(); return dmApri(); } // account vuoto: si comincia dalle domande
  dmVia(); closeModal(true); go('home'); render(); nativeSync();
  toast(r === 'ok' ? (nuovo ? `Tutto salvato, ${S.profile.name || 'si parte'}` : 'Tutto salvato online') : 'Sei dentro. Salvo online appena torna internet');
}
async function accessoRitorno(url) { try { if (await NUV.auth.ritorno(url)) await accessoDentro(); } catch (e) { accessoApri(NUV.accesso() ? 'entra' : S.onboarded || DM ? 'crea' : 'entra', { errore: accNo(e) }); } }
async function accessoCon(chi, collega) {
  const ritorno = NATIVE ? 'matrixlynq://accesso' : location.origin + location.pathname;
  try { const url = collega ? await NUV.auth.collega(chi, ritorno) : await NUV.auth.indirizzo(chi, ritorno); if (NATIVE) native({ type: 'accedi', url }); else location.href = url; } catch (e) { toast(accNo(e)); }
}
function nuvolaAvvia() {
  NUV.avvia({
    prendi: () => { flushJournal(); return S; }, vuoto: () => ({ ...blank(), onboarded: false }),
    nuovo: () => !S.onboarded || (!!DM && !Object.values(S.log).some(o => Object.keys(o || {}).length)),
    metti: x => {
      const sess = S.sess; S = normalize({ ...x, v: 1 }); S.sess = sess || null;
      try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {}
      nativeSyncSoon();
      const a = document.activeElement, scrive = a && a.matches && a.matches('#main input:not([type=checkbox]):not([type=radio]), #main textarea, .focus-write textarea');
      if (scrive) { ui.daDisegnare = true; const c = a.dataset.jfield, t = c && ((S.journal[ui.diaryDate] || {})[c] || ''); if (c && a.value !== t) { const fine = a.value.length - a.selectionEnd; a.value = t; a.selectionStart = a.selectionEnd = Math.max(0, t.length - fine); } }
      else render();
    }
  }, ev => { const el = $('#nuvStato'); if (el) el.textContent = nuvolaDice(); if (ev === 'scaduta') { toast('Rientra nel tuo account per salvare online'); if (route() === 'home' || route() === 'impostazioni') render(); } });
  const q = location.search, torna = NUV.attiva && /[?&](code|error)=/.test(q); const url = location.href;
  if (torna) history.replaceState(null, '', location.pathname + (location.hash.includes('error') || !location.hash ? '#/home' : location.hash));
  if (torna) accessoRitorno(url);
  else if (!S.onboarded) { if (NUV.accesso() && !NUV.accesso().scaduta) accessoDentro(); else if (DM && DM.fase === 'piano') dmPiano(); else showWelcome(); }
  else if (NUV.attiva && !NUV.accesso()) accessoApri('crea', { esistente: !DM });
  else { dmVia(); nuvolaVai(); }
  if (!NUV.attiva) return;
  setInterval(() => { if (!document.hidden && navigator.onLine) nuvolaVai(); }, 8000);
  document.addEventListener('visibilitychange', () => nuvolaVai()); window.addEventListener('online', () => nuvolaVai());
  document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (ui.daDisegnare && !(a && a.matches('input, textarea'))) { ui.daDisegnare = false; render(); } }, 60));
}
const nuvolaDice = () => { const s = NUV.stato(); return s.errore ? (s.errore === 'rete' ? 'Senza internet: salvo online appena torna.' : 'Non riesco a salvare online: riprovo da solo.') : NUV.daSalvare() ? 'Sto salvando...' : s.quando ? `Tutto salvato online alle ${oraDi(s.quando)}.` : 'Collegato.'; };
function accountCard() {
  if (!NUV.attiva) return ''; const a = NUV.accesso(); if (!a) return '';
  const nomi = { email: 'email e password', google: 'Google', apple: 'Apple' }, altri = ['google', 'apple'].filter(k => NUV.conf[k] && !(a.con || []).includes(k));
  if (a.scaduta) return `<article class="card span-12">${cardHead('Il tuo account')}<div class="notice"><span>Il collegamento è scaduto. I dati restano qui, ma non si salvano online.</span><button type="button" class="btn sm gold" data-act="accModo" data-m="entra" data-libero="1">Rientra</button></div></article>`;
  return `<article class="card span-12">${cardHead('Il tuo account')}<div class="rows">
    <div class="set-row"><div class="t"><b class="acc-mail">${esc(a.email || 'Account')}</b><span id="nuvStato" role="status">${nuvolaDice()}</span></div><button type="button" class="btn" data-act="accEsci">Esci</button></div>
    ${altri.length ? `<div class="set-row"><div class="t"><b>Un altro modo per entrare</b><span>Oggi entri con ${(a.con || []).map(k => nomi[k] || k).join(' e ') || 'il tuo account'}. Collegane un altro: se ne perdi uno, entri con l'altro.</span></div><div class="set-ctl">${altri.map(k => `<button type="button" class="btn" data-act="accCollega" data-chi="${k}">${LOGHI[k]} ${cap(k)}</button>`).join('')}</div></div>` : ''}
    <div class="set-row"><div class="t"><b>Password</b><span>Ti mando un codice via email e ne scegli una nuova.</span></div><button type="button" class="btn" data-act="accPassword">Cambia</button></div>
    <div class="set-row"><div class="t"><b>Elimina account</b><span>Cancella per sempre l'account e tutti i dati, online e qui.</span></div><button type="button" class="btn danger" data-act="accElimina">${icon('trash')} Elimina</button></div></div></article>`;
}
async function accountVia(come) { // esce o elimina, poi l'app riparte pulita
  sessChiudi(); dmVia(); await come(); S = blank(); try { localStorage.removeItem(STORE); } catch (e) {} nativeSync(); setTimeout(() => { location.hash = '#/home'; location.reload(); }, 150);
}

// ---------------------------------------------------------
// L'app che si adatta: proposta ogni 7 giorni, consigli dei primi giorni, risposte nelle Impostazioni
// ---------------------------------------------------------
function propostaOra() {
  const m = S.misura; if (!m || daysBetween(parseKey(S.verifica || m.il), today0()) < 7) return null;
  return MLMisura.proposta({ r: m, no: S.no, abitudini: activeHabits().map(h => ({ id: h.id, k: h.k, name: h.name, when: h.when || '', days: h.days, ...habitRate(h, 14), ore: S.ore[h.id] })) });
}
function misuraCard() {
  const m = S.misura, sc = NUV.accesso(); if (sc && sc.scaduta) return `<div class="span-12 notice"><span>Rientra nel tuo account: adesso i dati si salvano solo qui.</span><button type="button" class="btn sm gold" data-act="accModo" data-m="entra" data-libero="1">Rientra</button></div>`;
  if (!m) return ''; const p = propostaOra();
  if (p) return `<article class="card span-12 mis"><p class="mis-t">${icon('spark')} La proposta della settimana</p><p class="mis-q">${esc(p.testo)}</p><div class="mis-b"><button type="button" class="btn gold" data-act="misSi">${p.si}</button><button type="button" class="btn ghost" data-act="misNo">No, va bene così</button></div></article>`;
  const g = daysBetween(parseKey(m.il), today0());
  if (m.focus && FOCUS && FS && !focusQuante(FS) && !m.focusVisto) return `<article class="card span-12 mis"><p class="mis-t">${icon('shield')} Per te</p><p class="mis-q">Il telefono ti porta via tempo. Scegli le app e le chiudo io.</p><div class="mis-b"><a class="btn gold" href="#/focus">Apri Focus</a><button type="button" class="btn ghost" data-act="misFocusNo">Non ora</button></div></article>`;
  if (m.consigli && g < MLMisura.CONSIGLI.length && m.letto !== g) return `<article class="card span-12 mis"><p class="mis-t">${icon('star')} Consiglio di oggi</p><p class="mis-q">${MLMisura.CONSIGLI[g]}</p><div class="mis-b"><button type="button" class="btn" data-act="misLetto" data-g="${g}">Capito</button></div></article>`;
  return '';
}
function misuraSet() {
  const m = S.misura, T = MLMisura.DOMANDE.find(d => d.id === 'tono').op;
  return `<article class="card span-12">${cardHead('L\'app su misura')}<div class="rows">
    <div class="set-row"><div class="t"><b>${m ? 'Le tue risposte' : 'Fai le nove domande'}</b><span>${m ? 'Se è cambiato qualcosa, rispondi di nuovo. Abitudini, serie e diario restano.' : 'Il gatto adatta orari, fiamma e modo di parlare a te. Abitudini, serie e diario restano.'}</span></div><button type="button" class="btn${m ? '' : ' gold'}" data-act="dmRifai">${m ? 'Rifai le domande' : 'Comincia'}</button></div>
    ${m ? `<div class="set-row"><div class="t"><b>Come ti parla il gatto</b></div><div class="pri-pick" role="radiogroup" aria-label="Come ti parla il gatto">${T.map(([id, , n]) => `<label><input type="radio" name="tono" value="${id}" data-tono ${m.tono === id ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>
    <div class="set-row"><div class="t"><b>Home corta</b><span>Solo quello che serve oggi, senza grafici.</span></div><button type="button" class="switch" role="switch" aria-checked="${!!m.semplice}" aria-label="Home corta" data-act="misSemplice"><i></i></button></div>` : ''}</div></article>`;
}
const AZIONI_NUOVE = {
  dmVia: () => { DM = { fase: 'domande', i: 0, r: {} }; dmTieni(); dmApri(); },
  dmIndietro: () => { if (DM.i > 0) { DM.i--; dmTieni(); dmMostra(-1); } else if (DM.rifai) ACTIONS.dmChiudi(); else { dmVia(); showWelcome(); } },
  dmChiudi: () => { DM = null; closeModal(true); },
  dmScegli: d => {
    const q = MLMisura.DOMANDE[DM.i], v = q.op[+d.n][0]; native({ type: 'haptic', kind: 'light' });
    if (q.tipo === 'piu') { let l = (DM.r[q.id] || []).slice(); l = l.includes(v) ? l.filter(x => x !== v) : [...l, v].slice(-q.max); DM.r[q.id] = l; $$('.dm-op button').forEach((b, i) => b.setAttribute('aria-checked', l.includes(q.op[i][0]))); dmTieni(); return dmPuo(); }
    if (ui.dmT) return; DM.r[q.id] = v; dmTieni(); $$('.dm-op button').forEach((b, i) => b.setAttribute('aria-checked', i === +d.n)); ui.dmT = setTimeout(() => { ui.dmT = 0; if (DM) dmAvanti(); }, 260);
  },
  dmSalta: () => { DM.r.perche = ''; dmAvanti(); },
  dmRivedi: () => { DM.fase = 'domande'; DM.i = 0; dmTieni(); dmApri(); },
  dmFine: () => dmFine(),
  dmRifai: () => { const m = S.misura || {}; DM = { rifai: true, fase: 'domande', i: 0, r: { nome: S.profile.name, ...Object.fromEntries(MLMisura.DOMANDE.filter(d => m[d.id] !== undefined).map(d => [d.id, m[d.id]])) } }; dmApri(); },
  accModo: d => d.m === 'inizio' ? showWelcome() : accessoApri(d.m, { dentro: false, libero: d.libero ? true : acc.libero }),
  accOcchio: (d, el) => { const i = el.parentElement.querySelector('input'), su = i.type === 'password'; i.type = su ? 'text' : 'password'; el.setAttribute('aria-pressed', su); el.setAttribute('aria-label', su ? 'Nascondi la password' : 'Mostra la password'); },
  accChi: d => accessoCon(d.chi), accCollega: d => accessoCon(d.chi, true),
  accRimanda: () => NUV.auth.rimanda(acc.email).then(() => toast('Codice mandato di nuovo'), e => toast(accNo(e))),
  accDopo: () => { acc = { modo: 'crea', email: '' }; closeModal(true); },
  accPassword: () => { const e = NUV.accesso().email; NUV.auth.dimenticata(e).then(() => accessoApri('nuova', { email: e, dentro: false, libero: true }), x => toast(accNo(x))); },
  accEsci: async () => { await NUV.sincronizza(); const perde = NUV.daSalvare(); confirmBox('Uscire dall\'account?', perde ? 'Attenzione: le ultime modifiche non sono ancora online e uscendo le perdi. Collegati a internet e riprova.' : 'I tuoi dati restano nell\'account. Su questo dispositivo vengono tolti, e li ritrovi quando rientri.', perde ? 'Esci lo stesso' : 'Esci', () => accountVia(() => NUV.auth.esci()), perde); },
  accElimina: () => confirmBox('Eliminare l\'account?', 'Cancello per sempre l\'account, le abitudini, la serie, il gatto e il diario, da tutti i dispositivi. Non si può annullare. Se vuoi tenerli, prima salva una copia con “Esporta”.', 'Elimina per sempre', () => accountVia(() => NUV.auth.elimina()).catch(e => toast(accNo(e)))),
  misSi: () => {
    const p = propostaOra(), h = p && S.habits.find(x => x.id === p.id); if (!p) return render();
    if (p.tipo === 'corta') h.name = p.nome; else if (p.tipo === 'togli') h.archived = true; else if (p.tipo === 'sposta') h.when = p.quando; else S.habits.push({ id: uid(), ...p.ab, note: '', createdAt: dkey(today0()), archived: false });
    S.verifica = dkey(today0()); S.ore = {}; save(); render(); toast({ corta: 'Fatto: più piccola', togli: 'Messa da parte. La trovi tra le archiviate', sposta: 'Spostata', nuova: 'Aggiunta' }[p.tipo]);
  },
  misNo: () => { const p = propostaOra(); if (p) S.no[p.k] = (S.no[p.k] || 0) + 1; S.verifica = dkey(today0()); S.ore = {}; save(); render(); toast('Va bene, resta così'); },
  misLetto: d => { S.misura.letto = +d.g; save(); render(); },
  misFocusNo: () => { S.misura.focusVisto = true; save(); render(); },
  misSemplice: () => { S.misura.semplice = !S.misura.semplice; save(); render(); }
};

// ---------------------------------------------------------
// Finestre, conferme, avvisi
// ---------------------------------------------------------
let lastFocus = null;
function openModal(html, { cls = '', locked = false } = {}) {
  const root = $('#modal-root');
  if (!root.innerHTML) lastFocus = document.activeElement;
  root.innerHTML = `<div class="overlay ${cls}" data-overlay><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  root.dataset.locked = locked ? '1' : '';
  document.body.classList.add('no-scroll');
  const f = root.querySelector('[autofocus]') || root.querySelector('button, input');
  if (f && !(cls === 'sheet')) setTimeout(() => f.focus(), 40);
  autoGrow();
}
function closeModal(force) {
  const root = $('#modal-root');
  if (root.dataset.locked === '1' && !force) return;
  const wasFocus = !!root.querySelector('.focus-write');
  root.innerHTML = ''; root.dataset.locked = '';
  if (!$('.sess')) document.body.classList.remove('no-scroll');
  if (wasFocus) { flushJournal(); render(); }
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}
let pendingConfirm = null;
function confirmBox(title, text, okLabel, onOk, danger = true) {
  pendingConfirm = onOk;
  openModal(`<div class="modal-head"><h2>${title}</h2></div><p>${text}</p><div class="modal-actions"><button type="button" class="btn" data-act="closeModal">Annulla</button><button type="button" class="btn ${danger ? 'danger' : 'gold'}" data-act="confirmOk">${okLabel}</button></div>`, { cls: 'avviso' });
}
const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function fallbackCopy(txt, done) {
  const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { toast('Non riesco a copiare: seleziona il testo a mano'); }
  document.body.removeChild(ta);
}
let toastT;
let annullaFn = null;
function toast(msg, annulla) {
  const el = $('#toast'); el.textContent = msg; annullaFn = annulla || null;
  if (annulla) el.insertAdjacentHTML('beforeend', '<button type="button" data-act="annulla">Annulla</button>');
  el.classList.toggle('con-tasto', !!annulla); el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => { el.classList.remove('show', 'con-tasto'); annullaFn = null; }, annulla ? 5000 : 2400);
}

// ---------------------------------------------------------
// Azioni (clic)
// ---------------------------------------------------------
const go = r => { if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; };
const findTask = id => S.tasks.find(t => t.id === id);
const ACTIONS = {
  ...AZIONI_NUOVE,
  closeModal: () => closeModal(),
  confirmOk: () => { const fn = pendingConfirm; pendingConfirm = null; closeModal(true); if (fn) fn(); },
  more: () => openModal(`<div class="sheet-grip" aria-hidden="true"></div><div class="more-grid">${NAV.filter(n => !TAB_MAIN.includes(n.id)).map(n => `<a href="#/${n.id}" data-act="closeModal" class="${n.id === 'serie' ? 'is-serie' : ''}"><span class="ic">${icon(n.icon)}</span>${n.label}${n.id === 'serie' ? `<small>${plural(fireState().cur, 'giorno', 'giorni')}</small>` : ''}</a>`).join('')}</div>`, { cls: 'sheet' }),
  fab: () => {
    const e = S.journal[dkey(today0())] || {};
    openModal(`<div class="sheet-grip" aria-hidden="true"></div><div class="quick-sheet">
      <form class="qs-task" data-form="quickTask" data-close="1"><input name="name" maxlength="120" placeholder="Nuovo task: scrivi e premi Invio" aria-label="Nuovo task" autocomplete="off" enterkeyhint="done"><button class="btn gold" type="submit" aria-label="Aggiungi il task">${icon('plus')}</button></form>
      <div class="qs-grid">
        <button type="button" class="qs-largo" data-act="focusSu"><span class="ic">${icon('timer')}</span><span>Concentrati con il gatto<small>Lui resta con te finché non hai finito</small></span></button>
        <button type="button" data-act="fabGo" data-r="diario"><span class="ic">${icon('journal')}</span>Scrivi nel diario</button>
        <button type="button" data-act="fabHabit"><span class="ic">${icon('list')}</span>Nuova abitudine</button>
        <button type="button" data-act="fabGo" data-r="obiettivi"><span class="ic">${icon('target')}</span>Obiettivi</button>
        <button type="button" data-act="fabGo" data-r="frasi"><span class="ic">${icon('quote')}</span>Una frase</button>
      </div>
      <p class="qs-t">Come ti senti adesso?</p>
      <div class="moods sm">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="mood ${e.mood === v ? 'on' : ''}" style="--mc:${MOOD_COL[v]}" data-act="fabMood" data-v="${v}" aria-label="${MOODS[v]}" aria-pressed="${e.mood === v}">${face(v)}<span class="ml">${MOODS[v]}</span></button>`).join('')}</div>
    </div>`, { cls: 'sheet' });
  },
  fabGo: d => { closeModal(); if (d.r === 'diario') ui.diaryDate = dkey(today0()); go(d.r); },
  fabHabit: () => { closeModal(); openHabitModal(); },
  fabMood: d => { journalSet(dkey(today0()), 'mood', +d.v); closeModal(); render(); toast(`Umore di oggi: ${MOODS[+d.v]}`); },
  catPoke: (d, el) => {
    if (!el.querySelector('.cat')) return;
    MLCat.accarezza();
    ui.poke = (ui.poke || 0) + 1;
    const say = $('#catSay'); if (say) {
      const q = ui.poke % 3 === 0 && fraseBreve(['costanza', 'fiducia', 'mente', 'coraggio'][(ui.poke / 3) % 4], ui.poke), b = say.closest('.bubble');
      say.textContent = q ? q.text : CAT_POKE[(ui.poke + dayNum(dkey(today0()))) % CAT_POKE.length];
      b.querySelectorAll('small, .btn').forEach(x => x.remove());
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    }
    native({ type: 'haptic', kind: 'light' });
  },

  toggleHabit: d => {
    const tk = dkey(today0()), litBefore = fireState().lit;
    const now = !isDone(d.h, d.d); setDone(d.h, d.d, now);
    if (now) { ui.flash = `[data-act="toggleHabit"][data-h="${d.h}"][data-d="${d.d}"]`; native({ type: 'haptic', kind: 'light' }); }
    render();
    if (now && d.d === tk) festaSe(litBefore);
  },
  annulla: () => { const fn = annullaFn; annullaFn = null; $('#toast').classList.remove('show', 'con-tasto'); if (fn) { fn(); save(); render(); } },
  // giorno leggero
  leggero: () => openLeggero(),
  leggeroVia: () => { delete S.light[dkey(today0())]; save(); render(); toast('Giorno normale: vale la soglia di sempre'); },
  // E queste?
  eqVai: () => { const el = $('#eQueste'); if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }); },
  eqFatto: d => eqDecidi(d.id, t => { t.status = 'done'; t.doneAt = dkey(today0()); t.doneTs = Date.now(); }, 'Fatto'),
  eqDomani: d => eqDecidi(d.id, t => { t.when = dkey(addDays(today0(), 1)); t.status = 'todo'; t.moved = (t.moved || 0) + 1; }, 'Spostato a domani'),
  eqTogli: d => eqDecidi(d.id, t => { S.tasks = S.tasks.filter(x => x !== t); }, 'Tolto'),
  eqBasta: () => { S.basta = dkey(today0()); save(); render(); toast('Va bene. Ci pensiamo domani'); },
  // timer e routine
  focusSu: d => { if ($('#modal-root').innerHTML) closeModal(); openFocus(d.h); },
  cinque: () => { const h = todayHabits().find(x => !isDone(x.id, dkey(today0()))); if (h) openFocus(h.id, 5); },
  passi: d => { const tk = dkey(today0()); sessInizia(MOMENTI.find(m => m[0] === d.w)[1], todayHabits().filter(h => (h.when || '') === d.w && !isDone(h.id, tk)).map(passoDa)); },
  routineVia: d => { const x = S.routines.find(y => y.id === d.id); if (x) sessInizia(x.name, routinePassi(x)); },
  routineNuova: () => openRoutine(),
  routineModifica: d => openRoutine(d.id),
  routineElimina: d => { const x = S.routines.find(y => y.id === d.id); if (!x) return;
    confirmBox('Eliminare la routine?', `“${esc(x.name)}” verrà cancellata. Le abitudini e il loro storico restano.`, 'Elimina', () => { S.routines = S.routines.filter(y => y !== x); save(); render(); toast('Routine eliminata'); }); },
  rtAbitudine: d => { const h = S.habits.find(x => x.id === d.id); ui.rt.steps.push({ h: h.id, m: minAbitudine(h) }); rtRidisegna(); },
  rtTesto: () => { const i = $('#rtTesto'), v = i.value.trim(); if (!v) return i.focus(); ui.rt.steps.push({ n: v, m: minutiDa(v) }); rtRidisegna(); $('#rtTesto').focus(); },
  rtSu: d => { const a = ui.rt.steps, i = +d.i; [a[i - 1], a[i]] = [a[i], a[i - 1]]; rtRidisegna(); },
  rtVia: d => { ui.rt.steps.splice(+d.i, 1); rtRidisegna(); },
  sessApri: () => sessApri(),
  sessRiduci: () => sessRiduci(),
  sessPausa: () => { sessPausa(); sessDisegna(); },
  sessCorri: () => { sessCorri(); sessDisegna(); },
  sessEntra: () => { sessEntra(); sessDisegna(); },
  sessPiu: () => { const s = S.sess; sessP().m += 5; if (s.fase === 'corre') { s.left = sessResta() + 3e5; sessCorri(); } else { s.left += 3e5; save(); } sessDisegna(); },
  sessFatto: () => sessPasso(true),
  sessSalta: () => sessPasso(false),
  sessFerma: () => confirmBox('Uscire?', 'Quello che hai già fatto resta segnato. Il tempo di questo passo si perde.', 'Esci', () => sessChiudi(), false),
  sessFine: () => sessChiudi(),
  focusInizia: async () => { const n = await focusChiedi('permesso'); if (n && n.permesso === 'si' && !focusQuante(n)) await focusChiedi('scegli'); },
  focusScegli: () => focusChiedi('scegli'),
  focusAnnulla: () => focusChiedi('annulla').then(n => { if (n && !n.errore) toast('Annullato: le app sono aperte'); }),
  focusUscita: () => focusUscita(),
  focusFiamma: () => { if (!FS) return; const on = !FS.fiamma; native({ type: 'haptic', kind: 'light' }); focusChiedi('fiamma', { on, ora: FS.ora }).then(n => { if (n && !n.errore && !on && n.blocco === 'fiamma') toast('Spento da domani'); }); },
  premio: d => premioFoglio(d.id),
  premioMetti: d => { const p = PREMI.find(x => x.id === d.id); if (!p || p.giorni > giorniInsieme()) return; const su = gattoS().su, on = addosso()[p.posto] === p.val; if (on) delete su[p.posto]; else su[p.posto] = p.val; save(); native({ type: 'haptic', kind: 'light' }); closeModal(); render(); toast(on ? `${p.nome}: tolto` : `${p.nome}: messo`); },
  video: d => creaVideo(d.v),
  igClose: () => { const el = $('.ignite'); if (!el || el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), reduceMotion() ? 0 : 240); },
  diaryFocus: () => {
    const k = ui.diaryDate, e = S.journal[k] || {};
    openModal(`<div class="focus-write"><div class="fw-head"><span>${fmtLong(parseKey(k))}</span><span class="fw-count" id="wordCount2">${wordsLbl(wordCount(e.thoughts))}</span><button type="button" class="btn sm gold" data-act="closeModal">Fine</button></div><textarea class="write focus-area" data-jfield="thoughts" aria-label="La tua pagina" placeholder="Scrivi tutto quello che hai in testa…" autofocus>${esc(e.thoughts || '')}</textarea></div>`, { cls: 'focus' });
    const ta = $('.focus-area'); if (ta) { const v = ta.value.length; setTimeout(() => { ta.focus(); ta.setSelectionRange(v, v); }, 60); }
  },
  notifAsk: () => native({ type: 'notifAsk' }),
  notifSettings: () => native({ type: 'openSettings' }),
  notifToggle: d => { S.notif[d.k] = !S.notif[d.k]; save(); if (S.notif[d.k] && ui.notifStatus === 'notDetermined') native({ type: 'notifAsk' }); render(); toast(S.notif[d.k] ? 'Notifica attivata' : 'Notifica spenta'); },
  notifTest: () => { const q = quoteOfDay(); native({ type: 'notifTest', title: 'Matrix Lynq', body: q ? q.text + (q.author ? `\n${q.author}` : '') : PUSH_LINES[0] }); toast('Tra 5 secondi arriva una notifica'); },
  newHabit: () => openHabitModal(),
  editHabit: d => openHabitModal(d.id),
  addSuggest: d => {
    const s = SUGGEST.find(x => x.name === d.name); if (!s) return;
    S.habits.push({ id: uid(), name: s.name, icon: s.icon, days: s.days.slice(), when: s.when, note: '', createdAt: dkey(today0()), archived: false });
    save(); render(); toast(`Aggiunta: ${s.name}`);
  },
  dayPreset: (d, el) => { const set = d.v === 'all' ? ALL : d.v === 'work' ? FERIALI : WEEKEND; $$('input[name="days"]', el.closest('form')).forEach(c => { c.checked = set.includes(+c.value); }); },
  archiveHabit: d => { const h = S.habits.find(x => x.id === d.id); if (!h) return; h.archived = true; save(); closeModal(); render(); toast('Abitudine archiviata: la trovi in fondo alla pagina Abitudini'); },
  restoreHabit: d => { const h = S.habits.find(x => x.id === d.id); if (!h) return; h.archived = false; save(); render(); toast('Abitudine ripristinata'); },
  deleteHabit: d => { const h = S.habits.find(x => x.id === d.id); if (!h) return;
    confirmBox('Eliminare l\'abitudine?', `“${esc(h.name)}” e tutto il suo storico verranno cancellati per sempre. Se vuoi solo metterla in pausa, usa Archivia.`, 'Elimina', () => {
      S.habits = S.habits.filter(x => x.id !== h.id); delete S.log[h.id];
      for (const x of S.routines) x.steps = x.steps.filter(p => p.h !== h.id);
      for (const g of Object.values(S.goals)) g.habitIds = g.habitIds.filter(x => x !== h.id);
      save(); render(); toast('Abitudine eliminata');
    }); },

  newTask: () => { go('task'); setTimeout(() => { const i = $('#taskInput'); if (i) i.focus(); }, 60); },
  taskDone: (d, el) => { const t = findTask(d.id); if (!t) return;
    if (t.status === 'done') { t.status = 'todo'; delete t.doneAt; delete t.doneTs; save(); render(); toast('Task riaperto'); return; }
    t.status = 'done'; t.doneAt = dkey(today0()); t.doneTs = Date.now(); save();
    const row = el.closest('.task');
    if (row && !reduceMotion()) { el.classList.add('just'); el.innerHTML = CHECK; row.classList.add('done'); setTimeout(() => row.classList.add('leaving'), 160); setTimeout(render, 380); }
    else render();
    toast('Fatto! Un passo in più'); },
  taskStart: d => { const t = findTask(d.id); if (!t) return; t.status = t.status === 'doing' ? 'todo' : 'doing'; if (t.status === 'doing' && t.when && t.when > dkey(today0())) t.when = null; save(); render(); },
  taskEdit: d => openTaskModal(d.id),
  taskDelete: d => { const t = findTask(d.id); if (!t) return;
    confirmBox('Eliminare il task?', `“${esc(t.name)}” verrà cancellato.`, 'Elimina', () => { S.tasks = S.tasks.filter(x => x.id !== t.id); save(); render(); toast('Task eliminato'); }); },
  taskTab: d => { ui.taskTab = d.v; render(); },

  quickMood: d => { journalSet(dkey(today0()), 'mood', +d.v); ui.diaryDate = dkey(today0()); toast(`Umore di oggi: ${MOODS[+d.v]}`); go('diario'); },
  setMood: d => { const k = ui.diaryDate, cur = S.journal[k] && S.journal[k].mood; journalSet(k, 'mood', cur === +d.v ? null : +d.v); render(); },
  diaryShift: d => { const nk = dkey(addDays(parseKey(ui.diaryDate), +d.v)); if (nk > dkey(today0())) return; ui.diaryDate = nk; render(); },
  diaryOpen: (d, el, e) => { ui.diaryDate = d.k; if (el.tagName === 'A') { e.preventDefault(); } go('diario'); },
  diaryClear: () => confirmBox('Cancellare questa pagina?', `Il diario di ${fmtLong(parseKey(ui.diaryDate)).toLowerCase()} verrà cancellato.`, 'Cancella', () => { delete S.journal[ui.diaryDate]; save(); render(); toast('Pagina cancellata'); }),

  horizon: d => { ui.horizon = d.id; if (route() === 'obiettivi') render(); },
  stepToggle: d => { const s = S.goals[ui.horizon].steps.find(x => x.id === d.id); if (!s) return; s.done = !s.done; if (s.done) { toast('Passo completato'); ui.flash = `[data-act="stepToggle"][data-id="${s.id}"]`; } S.goals[ui.horizon].updatedAt = Date.now(); save(); render(); },
  stepDelete: d => { const g = S.goals[ui.horizon]; g.steps = g.steps.filter(x => x.id !== d.id); save(); render(); },
  goalHabit: d => { const g = S.goals[ui.horizon]; g.habitIds = g.habitIds.includes(d.id) ? g.habitIds.filter(x => x !== d.id) : [...g.habitIds, d.id]; save(); render(); },
  goalRestart: () => confirmBox('Ripartire da oggi?', `Il conto alla rovescia di “tra ${HZ[ui.horizon].label}” ripartirà da oggi. Quello che hai scritto resta.`, 'Riparti', () => { S.goals[ui.horizon].startedAt = dkey(today0()); save(); render(); toast('Conto alla rovescia ripartito'); }, false),

  range: d => { ui.range = +d.v; render(); },
  homeQuoteNext: () => { ui.qShift++; ui.qPick = null; ui.qFresh = true; render(); ui.qFresh = false; },
  quoteNext: () => { ui.qShift++; ui.qPick = null; ui.qFresh = true; render(); ui.qFresh = false; },
  quotePick: d => { ui.qPick = d.id; ui.qFresh = true; render(); ui.qFresh = false; window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); },
  quoteFav: d => {
    const on = isFav(d.id); S.favs = on ? S.favs.filter(x => x !== d.id) : [d.id, ...S.favs]; save();
    const y = window.scrollY; render(); window.scrollTo(0, y);
    toast(on ? 'Tolta dalle preferite' : 'Salvata tra le preferite');
  },
  quoteCopy: d => {
    const q = QBY[d.id]; if (!q) return; const txt = `“${q.text}”${q.author ? ` (${q.author})` : ''}`;
    const done = () => toast('Frase copiata');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done)); else fallbackCopy(txt, done);
  },
  quoteTheme: d => { ui.qTheme = d.v; ui.qLimit = 40; const l = $('#qList'); if (l) { l.innerHTML = quoteListHtml(); $$('[data-act="quoteTheme"]').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === d.v)); } else render(); },
  quoteMore: () => { ui.qLimit += 40; const l = $('#qList'); if (l) l.innerHTML = quoteListHtml(); },

  exportData: () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `matrix-lynq-copia-${dkey(today0())}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Copia scaricata');
  },
  importData: () => $('#importFile').click(),
  loadDemo: () => confirmBox('Caricare i dati di esempio?', 'I dati attuali verranno sostituiti da 75 giorni di esempio. Se vuoi tenerli, prima esporta una copia.', 'Carica esempio', () => { loadDemo(); go('home'); toast('Dati di esempio caricati'); }, false),
  resetAll: () => confirmBox('Cancellare tutto?', 'Abitudini, task, diario e obiettivi verranno cancellati da ' + (NUV.accesso() ? 'tutti i tuoi dispositivi' : 'questo dispositivo') + '. Non si può annullare.', 'Cancella tutto', () => { sessChiudi(); S = blank(); save(); dmVia(); go('home'); showWelcome(); })
};

// ---------------------------------------------------------
// Moduli (invio)
// ---------------------------------------------------------
const FORMS = {
  dm: f => { const d = MLMisura.DOMANDE[DM.i]; if (d.tipo === 'testo') { const v = f.elements.v.value.trim(); if (!v) return; DM.r[d.id] = v; } else if (!(DM.r[d.id] || []).length) return; dmAvanti(); },
  accesso: f => { accessoInvia(f); },
  focusAdesso: f => { const id = f.elements.d.value, x = focusDurate().find(y => y[0] === id); if (!x) return render(); ui.focusDur = id; if (NATIVE && ui.notifStatus === 'notDetermined') native({ type: 'notifAsk' }); native({ type: 'haptic', kind: 'heavy' }); focusChiedi('adesso', { fino: x[2] }).then(n => { if (n && !n.errore) window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }); },
  focusEsci: async f => { const p = f.elements.p.value.trim(); if (p.length < 3 || !uscita || Date.now() - uscita.da < 29500) return; const n = await focusChiedi('esci'); closeModal(true); if (n && !n.errore) { S.perche = [...S.perche, { t: Date.now(), p: p.slice(0, 160) }].slice(-100); save(); render(); toast('Aperte per 5 minuti'); } },
  habit: (f, fd) => {
    const name = String(fd.get('name') || '').trim(), days = fd.getAll('days').map(Number);
    if (!name) return toast('Scrivi un nome');
    if (!days.length) return toast('Scegli almeno un giorno');
    const data = { name, icon: fd.get('icon') || 'star', days, when: fd.get('when') || '', note: String(fd.get('note') || '').trim(), min: +fd.get('min') || 0 };
    const id = f.dataset.id;
    if (id) { const h = S.habits.find(x => x.id === id); if (h) Object.assign(h, data); }
    else S.habits.push({ id: uid(), createdAt: dkey(today0()), archived: false, ...data });
    save(); closeModal(); render(); toast(id ? 'Abitudine aggiornata' : 'Abitudine creata');
  },
  quickTask: (f, fd) => {
    const name = String(fd.get('name') || '').trim(); if (!name) return;
    const pri = fd.has('pri') ? +fd.get('pri') : 1;
    const area = String(fd.get('area') || '').trim() || 'Personale';
    S.tasks.push({ id: uid(), name, note: '', area, pri, status: 'todo', when: null, createdAt: dkey(today0()), ts: Date.now() });
    if (f.dataset.close) { closeModal(); save(); render(); toast('Task aggiunto'); return; }
    save(); render(); toast('Task aggiunto');
    const again = $(`form[data-form="quickTask"] input[name="name"]`); if (again) again.focus();
  },
  task: (f, fd) => {
    const t = findTask(f.dataset.id); if (!t) return;
    const name = String(fd.get('name') || '').trim(); if (!name) return toast('Scrivi cosa devi fare');
    const status = fd.get('status');
    if (status === 'done' && t.status !== 'done') { t.doneAt = dkey(today0()); t.doneTs = Date.now(); }
    if (status !== 'done') { delete t.doneAt; delete t.doneTs; }
    Object.assign(t, { name, note: String(fd.get('note') || ''), pri: +fd.get('pri'), area: String(fd.get('area') || '').trim() || 'Personale', when: fd.get('when') || null, status });
    save(); closeModal(); render(); toast('Task aggiornato');
  },
  addStep: (f, fd) => {
    const text = String(fd.get('text') || '').trim(); if (!text) return;
    const g = S.goals[f.dataset.hz]; g.steps.push({ id: uid(), text, done: false });
    if (!g.startedAt) g.startedAt = dkey(today0()); g.updatedAt = Date.now();
    save(); render(); const i = $('form[data-form="addStep"] input'); if (i) i.focus();
  },
  leggero: (f, fd) => {
    const ids = fd.getAll('h'), max = +f.dataset.max; if (ids.length < 2 || ids.length > max) return toast(max > 2 ? 'Scegline due o tre' : 'Scegline due');
    const prima = fireState().lit; S.light[dkey(today0())] = ids; save(); closeModal(); render();
    if (fireState().lit) festaSe(prima); else toast('Oggi si va leggeri');
  },
  focus: (f, fd) => {
    const h = S.habits.find(x => x.id === fd.get('h')), m = +fd.get('m') || 25; closeModal();
    if (h) { sessInizia(h.name, [{ ...passoDa(h), m }]); return; }
    const n = String(fd.get('nome') || '').trim(); sessInizia(n || 'Concentrazione', [{ h: null, n: n || 'Concentrazione', ic: autoIcon(n) || 'focus', m, nota: '' }]);
  },
  routine: (f, fd) => {
    if (String(fd.get('testo') || '').trim() && document.activeElement && document.activeElement.id === 'rtTesto') return ACTIONS.rtTesto();
    const x = ui.rt; x.name = String(fd.get('name') || '').trim();
    if (!x.name) { toast('Dai un nome alla routine'); return $('#rtNome').focus(); }
    if (!x.steps.length) return toast('Aggiungi almeno un passo');
    if (x.id) S.routines = S.routines.map(y => y.id === x.id ? x : y); else S.routines.push({ ...x, id: uid() });
    save(); closeModal(); render(); toast('Routine salvata');
  },
  profile: (f, fd) => { S.profile.name = String(fd.get('name') || '').trim(); save(); render(); toast('Profilo salvato'); }
};

// ---------------------------------------------------------
// Eventi
// ---------------------------------------------------------
document.addEventListener('click', e => {
  if (e.target.matches && e.target.matches('[data-overlay]')) { closeModal(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACTIONS[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'BUTTON' && el.getAttribute('type') !== 'submit') e.preventDefault();
  fn(el.dataset, el, e);
});
document.addEventListener('submit', e => {
  const f = e.target, fn = FORMS[f.dataset.form]; if (!fn) return;
  e.preventDefault(); fn(f, new FormData(f));
});
const showSaved = ts => { const l = $('#savedLbl'); if (l) { l.classList.add('ok'); l.innerHTML = `${icon('check')} Salvato ${savedTime(ts)}`; } };
let pendingJournal = null;
const saveJournalNow = () => { if (!pendingJournal) return; const [k, field, v] = pendingJournal; pendingJournal = null; journalSet(k, field, v); showSaved(Date.now()); };
const saveJournalDeb = debounce(saveJournalNow, 350);
const saveJournalField = (k, field, v) => { pendingJournal = [k, field, v]; saveJournalDeb(); };
const flushJournal = () => saveJournalNow();
const saveGoalField = debounce((hz, field, v) => { const g = S.goals[hz]; g[field] = v; g.updatedAt = Date.now(); if (!g.startedAt && v.trim()) g.startedAt = dkey(today0()); save(); showSaved(g.updatedAt); }, 350);
document.addEventListener('input', e => {
  const el = e.target;
  if (el.tagName === 'TEXTAREA') autoGrow(el);
  if (el.matches('.dm-testo')) return dmPuo();
  if ('autoicona' in el.dataset) {
    const f = el.closest('form'), ic = f.dataset.manuale ? null : autoIcon(el.value) || 'star';
    if (ic) { const x = f.querySelector(`input[name="icon"][value="${ic}"]`); if (x && !x.checked) { x.checked = true; if (ic === 'star') return; const sp = x.nextElementSibling; sp.classList.remove('just'); void sp.offsetWidth; sp.classList.add('just'); } }
  }
  if (el.id === 'rtNome') ui.rt.name = el.value;
  if (el.dataset.jfield) {
    const l = $('#savedLbl'); if (l) { l.classList.remove('ok'); l.textContent = 'Sto salvando…'; }
    if (el.dataset.jfield === 'thoughts') { const w = wordsLbl(wordCount(el.value)); $$('#wordCount, #wordCount2').forEach(x => { x.textContent = w; }); }
    saveJournalField(ui.diaryDate, el.dataset.jfield, el.value.trim() ? el.value : '');
  }
  else if (el.dataset.gfield) { const l = $('#savedLbl'); if (l) { l.classList.remove('ok'); l.textContent = 'Sto salvando…'; } saveGoalField(el.dataset.hz, el.dataset.gfield, el.value); }
  else if (el.id === 'diarySearch') { ui.diaryQuery = el.value; $('#entries').innerHTML = entriesHtml(); }
  else if (el.id === 'quoteSearch') { ui.qQuery = el.value; ui.qLimit = 40; $('#qList').innerHTML = quoteListHtml(); }
  else if (el.id === 'thrRange') { $('#thrLbl').textContent = el.value + '%'; }
});
document.addEventListener('change', e => {
  if (e.target.matches('.dm-ab input')) { DM.toccati = true; DM.via = $$('.dm-ab input').filter(x => !x.checked).map(x => x.value); return dmTieni(); }
  if (e.target.matches('[data-tono]')) { S.misura.tono = e.target.value; save(); return toast('Va bene, da adesso parlo così'); }
  if (e.target.matches('[data-focus-ora]')) { const [h, m] = e.target.value.split(':').map(Number); if (FS && Number.isFinite(h) && Number.isFinite(m)) focusChiedi('fiamma', { on: FS.fiamma, ora: Math.min(1320, h * 60 + m) }).then(() => { if (h * 60 + m > 1320) toast('Al massimo alle 22:00'); render(); }); return; }
  const el = e.target;
  if (el.name === 'icon' && el.closest('form')) { el.closest('form').dataset.manuale = '1'; const n = $('#icoNota'); if (n) n.textContent = '(scelta da te)'; }
  if (el.dataset.rtmin) { ui.rt.steps[+el.dataset.rtmin].m = +el.value; }
  if (el.name === 'h' && el.closest('[data-form="focus"]')) focusScelta(el.closest('form'));
  if (el.id === 'thrRange') { S.profile.threshold = +el.value; save(); toast(`Giorno valido: almeno ${el.value}%`); }
  else if (el.dataset.ntime && /^\d\d:\d\d$/.test(el.value)) { S.notif[el.dataset.ntime] = el.value; save(); toast(`Orario salvato: ${el.value}`); }
  else if (el.id === 'diaryPick' && el.value) { ui.diaryDate = el.value > dkey(today0()) ? dkey(today0()) : el.value; render(); }
  else if (el.id === 'importFile' && el.files[0]) {
    const file = el.files[0], r = new FileReader();
    r.onload = () => {
      el.value = '';
      let d; try { d = JSON.parse(r.result); } catch (err) { return toast('Il file non è una copia valida'); }
      if (!d || !Array.isArray(d.habits) || !d.goals) return toast('Il file non è una copia di Matrix Lynq');
      confirmBox('Recuperare questa copia?', `I dati attuali verranno sostituiti con quelli del file “${esc(file.name)}”.`, 'Recupera', () => { sessChiudi(); S = normalize(d); S.sess = null; S.onboarded = true; save(); go('home'); toast('Copia recuperata'); }, false);
    };
    r.readAsText(file);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('.ignite')) { ACTIONS.igClose(); return; }
  if (e.key === 'Escape' && $('#modal-root').innerHTML) { closeModal(); return; }
  if (e.key === 'Escape' && $('.sess')) sessRiduci();
});
window.addEventListener('hashchange', () => { flushJournal(); render(); });
window.addEventListener('pagehide', flushJournal);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushJournal(); });
window.addEventListener('resize', debounce(runCharts, 120));
// se l'app resta aperta oltre la mezzanotte, si aggiorna da sola
const dayCheck = () => { const k = dkey(today0()); if (k !== ui.day) { if (ui.diaryDate === ui.day) ui.diaryDate = k; ui.day = k; nativeSyncSoon(); if (!document.activeElement || !['TEXTAREA', 'INPUT'].includes(document.activeElement.tagName)) render(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { dayCheck(); sessBatti(); } });
// alle SERA la Home cambia (compare "E queste?"), anche se resta aperta
let oraPrima = new Date().getHours();
setInterval(() => { const o = new Date().getHours(); if (o === oraPrima) return; oraPrima = o; const a = document.activeElement; if (route() === 'home' && !$('#modal-root').innerHTML && !(a && ['TEXTAREA', 'INPUT'].includes(a.tagName))) render(); }, 30000);
setInterval(dayCheck, 60000);
window.addEventListener('storage', e => { if (e.key === STORE && e.newValue) { try { S = normalize(JSON.parse(e.newValue)); render(); } catch (err) {} } });

// ---------------------------------------------------------
// Dati di esempio
// ---------------------------------------------------------
function loadDemo() {
  let seed = 20261203; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const t = today0(), DAYS = 75, sk = dkey(addDays(t, -DAYS));
  const d = blank(); d.onboarded = true; d.favs = S.favs.slice(); d.profile = { ...S.profile, name: S.profile.name || 'Sara' };
  const defs = [
    ['Sveglia alle 6:30', 'sun', FERIALI, 'mattina', .84, 'Le mattine decidono la giornata'],
    ['Meditazione 10 min', 'lotus', ALL, 'mattina', .72, ''],
    ['Allenamento', 'dumbbell', [1, 3, 5], 'pomeriggio', .74, 'Per avere energia e sentirmi forte'],
    ['Bere 2 litri d’acqua', 'drop', ALL, '', .82, ''],
    ['Lavoro profondo 90 min', 'focus', FERIALI, 'mattina', .7, 'Qui si costruisce il futuro'],
    ['Leggere 10 pagine', 'book', ALL, 'sera', .64, ''],
    ['Niente social prima delle 10', 'phone', ALL, 'mattina', .58, ''],
    ['A letto entro le 23:30', 'moon', ALL, 'sera', .66, '']
  ];
  d.habits = defs.map(x => ({ id: uid(), name: x[0], icon: x[1], days: x[2].slice(), when: x[3], note: x[5], createdAt: sk, archived: false }));
  const TXT = {
    1: ['Giornata storta dall\'inizio. Ho dormito poco e tutto mi pesava.', 'Non ho fatto quasi niente di quello che volevo. Domani si riparte.'],
    2: ['Stanco, poca concentrazione. Ho chiuso il minimo indispensabile.', 'Giornata lenta, troppe distrazioni al telefono.'],
    3: ['Giornata normale, niente di speciale. Ho fatto le cose principali.', 'Un po\' a rilento la mattina, meglio il pomeriggio.'],
    4: ['Bella giornata: allenamento fatto e lavoro avanzato bene.', 'Mi sono sentito concentrato. Ho chiuso due task importanti.'],
    5: ['Giornata spaziale! Tutto fatto, energia alle stelle.', 'Una di quelle giornate in cui senti che stai costruendo qualcosa di grande.']
  };
  const THOUGHTS = ['Devo smettere di aspettare il momento giusto. Il momento giusto è adesso.', 'Ho capito che quando mi alleno la testa gira meglio.', 'Mi rendo conto che il telefono mi ruba un sacco di tempo la mattina.', 'Sto pensando a come far crescere il progetto senza perdere le mie routine.', 'Oggi ho parlato con una persona che mi ha dato una bella idea.'];
  const GOOD = ['Una lunga chiacchierata con un amico.', 'Il caffè al sole stamattina.', 'Ho finito un capitolo del libro.', 'Un complimento inaspettato sul lavoro.', 'La camminata al tramonto.'];
  const TOM = ['Svegliarmi alle 6:30 e allenarmi prima di pranzo.', 'Chiudere il task più vecchio della lista.', 'Niente telefono fino alle 10.', 'Lavorare 90 minuti senza interruzioni.'];
  for (let i = DAYS; i >= 1; i--) {
    const day = addDays(t, -i), k = dkey(day), wave = Math.sin(i / 6) * .12 + (rnd() - .5) * .22 + (i <= 6 ? .1 : 0);
    let sch = 0, done = 0, trained = false;
    d.habits.forEach((h, j) => {
      if (!h.days.includes(day.getDay())) return; sch++;
      if (rnd() < defs[j][4] + wave) { (d.log[h.id] || (d.log[h.id] = {}))[k] = 1; done++; if (h.icon === 'dumbbell') trained = true; }
    });
    if (rnd() < .82) {
      const mood = Math.max(1, Math.min(5, Math.round(1.1 + (sch ? done / sch : .5) * 3 + (trained ? .7 : 0) + (rnd() - .5) * 1.3)));
      const e = { mood, day: pick(TXT[mood]), updatedAt: day.getTime() + 21 * 3600e3 };
      if (rnd() < .55) e.thoughts = pick(THOUGHTS);
      if (rnd() < .7) e.good = pick(GOOD);
      if (rnd() < .5) e.tomorrow = pick(TOM);
      d.journal[k] = e;
    }
  }
  const tk = dkey(t);
  d.habits.forEach(h => { if (['sun', 'lotus', 'drop'].includes(h.icon) && h.days.includes(t.getDay())) (d.log[h.id] || (d.log[h.id] = {}))[tk] = 1; });
  const T = (name, area, pri, ago, extra = {}) => ({ id: uid(), name, note: '', area, pri, status: 'todo', when: null, createdAt: dkey(addDays(t, -ago)), ...extra });
  d.tasks = [
    T('Chiamare il commercialista', 'Lavoro', 3, 9),
    T('Preparare il piano della settimana', 'Personale', 2, 2),
    T('Finire la pagina Obiettivi di Matrix Lynq', 'Lavoro', 2, 4, { status: 'doing' }),
    T('Rispondere alle email in sospeso', 'Lavoro', 1, 5),
    T('Prenotare la visita dal dentista', 'Salute', 1, 16),
    T('Sistemare l\'armadio', 'Casa', 0, 21),
    T('Comprare le scarpe da corsa nuove', 'Salute', 1, 1, { when: dkey(addDays(t, 3)) }),
    T('Pagare la bolletta della luce', 'Casa', 2, 6, { status: 'done', doneAt: dkey(addDays(t, -1)), doneTs: Date.now() - 864e5 }),
    T('Scrivere la presentazione del progetto', 'Lavoro', 2, 12, { status: 'done', doneAt: dkey(addDays(t, -2)), doneTs: Date.now() - 2 * 864e5 }),
    T('Allungare la corsa a 8 km', 'Salute', 1, 8, { status: 'done', doneAt: dkey(addDays(t, -4)), doneTs: Date.now() - 4 * 864e5 })
  ];
  const step = (text, done = false) => ({ id: uid(), text, done });
  const hid = n => d.habits.find(h => h.name === n).id;
  Object.assign(d.goals['1m'], { where: 'Mi alleno 3 volte a settimana senza saltare e ho finito la prima versione di Matrix Lynq.', how: 'Costante. Mi sveglio senza rimandare la sveglia e chiudo ogni giornata con il diario.', why: 'Voglio dimostrare a me stesso che quando decido una cosa la porto fino in fondo.', steps: [step('Fissare gli allenamenti nel calendario', true), step('Finire la dashboard dell\'app', true), step('Scrivere il diario 20 sere su 30'), step('Due settimane senza social prima delle 10')], habitIds: [hid('Allenamento'), hid('Lavoro profondo 90 min')], startedAt: dkey(addDays(t, -10)), updatedAt: Date.now() });
  Object.assign(d.goals['3m'], { where: 'Matrix Lynq è online e 50 persone la usano ogni giorno. Ho perso 4 kg.', how: 'Concentrato: ogni mattina 90 minuti di lavoro profondo, senza distrazioni.', why: 'Perché voglio costruire qualcosa di mio.', steps: [step('Scegliere dove pubblicare l\'app'), step('Far provare l\'app a 10 amici'), step('Allenarmi 36 volte')], habitIds: [hid('Lavoro profondo 90 min')], startedAt: dkey(addDays(t, -20)), updatedAt: Date.now() });
  Object.assign(d.goals['6m'], { where: 'L\'app porta le prime entrate. Corro 10 km in meno di 55 minuti.', how: 'Sicuro di me, parlo del mio progetto con chiunque.', startedAt: dkey(addDays(t, -20)), steps: [step('Definire il prezzo del piano Premium')], updatedAt: Date.now() });
  Object.assign(d.goals['1a'], { where: 'Ho un\'entrata stabile dai miei progetti e organizzo le mie giornate come voglio io.', how: 'Calmo sotto pressione, in forma, una persona di cui gli altri si fidano.', why: 'La libertà di scegliere come passare il mio tempo.', startedAt: dkey(addDays(t, -20)), steps: [step('Lanciare 2 progetti dell\'ecosistema'), step('Mettere da parte 6 mesi di spese')], updatedAt: Date.now() });
  Object.assign(d.goals['5a'], { where: 'Guido un\'azienda solida con un piccolo team. Ho una casa mia e tempo per le persone che amo.', how: 'Un leader generoso, sano, che mantiene sempre la parola.', startedAt: dkey(addDays(t, -20)), updatedAt: Date.now() });
  sessChiudi(); S = d; save();
}

// ---------------------------------------------------------
// Avvio
// ---------------------------------------------------------
buildNav();
const accesaPrima = fireState().lit, daWidget = prendiTocchi(window.MLTocchi);
sessRiprendi();
render();
nuvolaAvvia();
nativeSync();
if (daWidget) festaSe(accesaPrima);
setInterval(sessBatti, 250);
document.addEventListener('pointerdown', () => { ui.toccato = Date.now(); }, { passive: true, capture: true });

// installazione sul telefono: funziona anche senza internet (solo da un indirizzo web, non da file)
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
// chiede al browser di non cancellare i dati quando manca spazio
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
