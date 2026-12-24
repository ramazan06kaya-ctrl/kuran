{
'use strict';
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ik = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IK = {
  ev:'<path d="M4 11 12 4l8 7v9H4zM10 20v-6h4v6"/>',
  lst:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  mus:'<path d="M5 4h14v16H5zM5 8h14M9 4v4M15 4v4M8.500 12h7M8.500 16h7"/>',
  ktp:'<path d="M12 6c-2-1.600-5-2-8-2v14c3 0 6 .400 8 2 2-1.600 5-2 8-2V4c-3 0-6 .400-8 2zM12 6v14"/>',
  krs:'<path d="M4 5h7v14H4zM13 5h7v14h-7zM6.500 9h2M6.500 12h2M15.500 9h2M15.500 12h2"/>',
  tfs:'<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>',
  ara:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 5 5"/>',
  kon:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  kok:'<path d="M12 3v8M12 11c0 5-3 6-6 9M12 11c0 5 3 6 6 9M12 11v10"/>',
  imi:'<path d="M7 4h10v16l-5-4-5 4z"/>',
  byz:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>',
  git:'<path d="M12 4v16M6 14l6 6 6-6"/>',
  ust:'<path d="M12 20V4M6 10l6-6 6 6"/>',
  ay:'<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5 7.500 7.500 0 1 0 19 14.500z"/>',
  kpy:'<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',
  klm:'<path d="M4 18 9 6l5 12M6 14h6M17 9v9M14.500 9h5"/>',
  not:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  dnl:'<path d="M5 14v-2a7 7 0 0 1 14 0v2M4 14h3v6H4zM17 14h3v6h-3z"/>',
  ses:'<path d="M4 10v4h4l5 4V6L8 10zM16 9.500a4 4 0 0 1 0 5M18.500 7a8 8 0 0 1 0 10"/>'
};

// ---- Eserler. y: dil, c: renk
const BOS = 'Metni henüz eklenmedi';
const ME = {
  ozek:{ad:'Ali Özek ve heyet', alt:'QuranEnc yayını', y:'tr', c:'#0b7a86'},
  elmalili:{ad:'Elmalılı Hamdi Yazır', alt:'Özgün metin, 1935', y:'tr', c:'#14509f'},
  rowwad:{ad:'Rowad Tercüme Merkezi', alt:'QuranEnc yayını', y:'tr', c:'#b93820'},
  piris:{ad:'Şaban Britch', alt:'QuranEnc yayını', y:'tr', c:'#7b3f98'},
  '~ozturk':{ad:'Yaşar Nuri Öztürk', alt:BOS, y:'tr', c:'#3b7a2a', tz:'tr.ozturk', bos:1},   // metni programla gelmez: yeri hazırdır, kişi kendi dosyasını ekler
  pickthall:{ad:'M. Pickthall', alt:'İngilizce, 1930', y:'en', c:'#4f6175'},
  yusufali:{ad:'Abdullah Yusuf Ali', alt:'İngilizce, 1934', y:'en', c:'#8a5a12'}
};
const TE = {
  elmalili:{ad:'Elmalılı, Hak Dini Kur\'an Dili', alt:'Türkçe, 1935-1938', y:'tr', c:'#14509f'},
  muhtasar:{ad:'Muhtasar Tefsir', alt:'Türkçe, Tefsir Merkezi', y:'tr', c:'#0b7a86'},
  celaleyn:{ad:'Celâleyn Tefsiri', alt:'Arapça, 15. yüzyıl', y:'ar', c:'#b93820'},
  nesefi:{ad:'Nesefî, Medârikü\'t-Tenzîl', alt:'Arapça, 14. yüzyıl', y:'ar', c:'#7b3f98'},
  ibnkesir:{ad:'İbn Kesîr Tefsiri', alt:'Arapça, 14. yüzyıl', y:'ar', c:'#8a5a12'},
  kurtubi:{ad:'Kurtubî, el-Câmi\'', alt:'Arapça, 13. yüzyıl', y:'ar', c:'#4f6175'}
};

// ---- Kullanıcının seçimleri (bu tarayıcıda)
const DEF = {s:1, a:1, me:['ozek','elmalili','rowwad'], ar:true, ok:false, ap:34, mp:17, hat:'tr', kip:'kart', vur:'yok', ref:'ozek',
  t1:'elmalili', t2:'muhtasar', iki:true, q:'', qk:['ozek','elmalili','rowwad','piris'], qm:'hepsi', qs:0, sir:'mus', yer:'', son:null, tema:'auto', dar:false};
let S = {...DEF};
try { S = {...DEF, ...JSON.parse(localStorage.getItem('kk1') || '{}')} } catch (e) {}
const kyd = () => { try { localStorage.setItem('kk1', JSON.stringify(S)) } catch (e) {} };

// ---- Veri. g: âyetin Kur'an'daki genel sırası (1-6236)
let M, AR;
const OFF = [0], D = {}, wait = {};
const getJ = p => PAKET('v/' + p);
const yukle = (k, p) => D[k] ? Promise.resolve(D[k]) : wait[k] ||= getJ(p).then(j => D[k] = j).finally(() => delete wait[k]);
const meal = k => yukle('m:' + k, `d/${k}.json`);
const hatYukle = () => S.hat === 'md' ? yukle('arm', 'd/ar-medine.json') : Promise.resolve();
const G = (s, a) => OFF[s - 1] + a;
const SA = g => { let s = 1; while (OFF[s] < g) s++; return [s, g - OFF[s - 1]] };
const adi = g => { const [s, a] = SA(g); return `${M.su[s - 1][0]} ${s}:${a}` };
const bul = (l, g) => { let i = l.length - 1; while (i && l[i] > g) i--; return i + 1 };   // sayfa ve cüz numarası
const arM = g => (S.hat === 'md' && D.arm ? D.arm : AR)[g - 1];
const mM = (k, g) => {                                                                     // meal; birlikte verilen âyetler ↑n ile işaretli
  let t = D['m:' + k]?.[g - 1] || '', n = '';
  if (t[0] === '↑') { const [s] = SA(g), b = +t.slice(1); t = D['m:' + k][G(s, b) - 1]; n = b }
  return {t, n};
};
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const diyanet = g => { const [s, a] = SA(g); return `https://kuran.diyanet.gov.tr/tefsir/sure/${s}/ayet/${a}` };

let tz, tt = 0;
const tost = (t, is) => {
  const e = $('tst'); tt = Date.now(); e.textContent = t; e.hidden = false; clearTimeout(tz);
  if (is) { const b = document.createElement('button'); b.type = 'button'; b.textContent = is[0]; b.onclick = () => { e.hidden = true; is[1]() }; e.append(b) }
  tz = setTimeout(() => e.hidden = true, is ? 8000 : 3200);
};
const kopya = async t => { try { await navigator.clipboard.writeText(t); tost('Panoya kopyalandı') } catch (e) { tost('Tarayıcı kopyalamaya izin vermedi') } };
const opt = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('');
const sOpt = v => opt(M.su.map((x, i) => [i + 1, `${i + 1}. ${x[0]}`]), v);
const aOpt = (s, v) => opt(Array.from({length: M.su[s - 1][2]}, (_, i) => [i + 1, i + 1]), v);
const dolu = (n, f) => Array.from({length: n}, (_, i) => f(i));

// ---- Arama için harf sadeleştirme. sade: harf sayısı değişmez. arS: hareke ve elif düşer, m konumları tutar
const HR = {'â':'a','î':'i','û':'u','ê':'e','ô':'o','ı':'i','ş':'s','ğ':'g','ü':'u','ö':'o','ç':'c','’':"'",'‘':"'",'´':"'",'`':"'"};
const sad1 = c => { const l = c === 'İ' || c === 'I' ? 'i' : c.toLowerCase(); return HR[l] ?? l[0] };
const sade = s => { let r = ''; for (let i = 0; i < s.length; i++) r += sad1(s[i]); return r };
const DUS = /[\u0610-\u061a\u0621-\u0623\u0625\u0627\u0640\u064b-\u065f\u0670\u0671\u06d6-\u06ed\u08ca-\u08ff\u200c-\u200f]/;
const ISR = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed\u08ca-\u08ff]/;
const arS = (s, m) => {
  let r = '';
  for (let i = 0; i < s.length; i++) {
    let c = s[i];
    if (DUS.test(c)) continue;
    if (c === 'ؤ') c = 'و';
    if (c === 'ى' || c === 'ی' || c === 'ئ') c = 'ي';
    if (c === 'و' || c === 'ي') {                       // صلوة, زكوة, تورية: okunuşu elif olan harf
      let j = i + 1, dg = s[i - 1] === '\u0670';
      for (; j < s.length && ISR.test(s[j]); j++) if (s[j] === '\u0670') dg = true;
      if (dg && s[j] === 'ة') continue;
      if (c === 'ي' && r.endsWith('ي')) continue;
    }
    if (c === ' ' && (!r || r.endsWith(' '))) continue;
    r += c; m && m.push(i);
  }
  return r;
};
const arQ = q => arS(q).trim().replace(/(صل|زك|حي|نج|من|مشك|غد)وة/g, '$1ة');
const vurgu = (t, qs, ar) => {
  qs = qs.filter(Boolean);
  if (!qs.length) return esc(t);
  const mp = [], n = ar ? arS(t, mp) : sade(t), b = new Uint8Array(t.length);
  for (const q of qs) for (let i = n.indexOf(q); i >= 0; i = n.indexOf(q, i + 1)) {
    let x = ar ? mp[i] : i, y = ar ? mp[i + q.length - 1] : i + q.length - 1;
    if (ar) { while (x && t[x - 1] !== ' ') x--; while (y < t.length - 1 && t[y + 1] !== ' ') y++ }
    b.fill(1, x, y + 1);
  }
  let o = '', on = 0;
  for (let i = 0; i < t.length; i++) { if (b[i] !== on) { o += b[i] ? '<mark>' : '</mark>'; on = b[i] } o += esc(t[i]) }
  return o + (on ? '</mark>' : '');
};
// "2:255", "Bakara 255", "sayfa 41", "cüz 30" gibi yazımları âyete çevirir. ad: yalnız sure adı yazılmış
const refC = q => {
  const n = sade(q.trim()); let m;
  if (m = n.match(/^(\d{1,3})\s*[:/.\- ]\s*(\d{1,3})$/)) { const s = +m[1], a = +m[2]; if (s >= 1 && s <= 114 && a >= 1 && a <= M.su[s - 1][2]) return {g: G(s, a)} }
  if (m = n.match(/^(?:sayfa\s*(\d+)|(\d+)\.?\s*sayfa)$/)) { const p = +(m[1] || m[2]); if (p >= 1 && p <= 604) return {g: M.pf[p - 1], v: 'mushaf'} }
  if (m = n.match(/^(?:cuz\s*(\d+)|(\d+)\.?\s*cuz)$/)) { const p = +(m[1] || m[2]); if (p >= 1 && p <= 30) return {g: M.jf[p - 1]} }
  const d = x => sade(x).replace(/[^a-z]/g, '');
  if (m = n.match(/^([^\d]+?)\s*(\d{1,3})?$/)) {
    const sozcuk = /\s(suresi|sure)$/.test(m[1]), h = d(m[1].replace(/\s(suresi|sure)$/, '')), i = M.su.findIndex(x => d(x[0]) === h);
    if (i >= 0) { const a = +(m[2] || 1); if (a >= 1 && a <= M.su[i][2]) return {g: G(i + 1, a), ad: !m[2] && !sozcuk} }
  }
  return null;
};

// ---- Kullanıcının eklediği metinler: bu tarayıcıda (IndexedDB), hesaba bağlanınca kişinin özel alanında (db) da durur
const idb = () => new Promise((r, j) => { const q = indexedDB.open('kk', 1); q.onupgradeneeded = () => q.result.createObjectStore('m', {keyPath: 'id'}); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error) });
const idx = async (md, f) => { const d = await idb(); return new Promise((r, j) => { const q = f(d.transaction('m', md).objectStore('m')); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error) }) };
const REN = ['#9a3b63', '#5b4bb3', '#a34d00', '#2e6f95', '#3c6e47'];
const sayac = () => document.querySelector('.krm p').textContent = `Mushaf, ${Object.values(ME).filter(m => !m.bos).length} meal ve ${Object.keys(TE).length} tefsir bir arada. Âyet âyet ya da bütün sure hâlinde karşılaştırın.`;
const ekle = x => {
  const n = [...Object.keys(ME), ...Object.keys(TE)].filter(k => k[0] === '~' && !ME[k]?.tz).length;
  const v = ME[x.id]?.tz ? {...ME[x.id], alt: 'Sizin eklediğiniz', bos: 0, own: 1} : {ad: x.ad, alt: 'Sizin eklediğiniz', y: /[\u0600-\u06ff]{3}/.test(x.r.slice(0, 200).join('')) ? 'ar' : 'tr', c: REN[n % 5], own: 1};
  if (x.tur === 'tefsir') TE[x.id] = v; else ME[x.id] = v;
  D['m:' + x.id] = x.r; delete D['n:' + x.id]; sayac();
};
const cikar = id => {
  if (ME[id]?.tz) ME[id] = {...ME[id], alt: BOS, bos: 1, own: 0}; else { delete ME[id]; delete TE[id] }
  delete D['m:' + id]; delete D['n:' + id]; delete S.gor?.[id]; S.me = S.me.filter(k => k !== id); S.qk = S.qk.filter(k => k !== id); kyd(); sayac();
};
const secKoy = x => {                                    // yeni gelen metni karşılaştırmada ve aramada seçili yapar
  if (x.tur === 'tefsir') S.t2 = x.id; else { S.me = Object.keys(ME).filter(k => k === x.id || S.me.includes(k)); if (!S.qk.includes(x.id)) S.qk = [...S.qk, x.id] }
  (S.gor ||= {})[x.id] = 1; kyd();
};
// Hesapta: metin/liste altında künyeler, metin/<kimlik> altında parçalar. Künye en son yazılır, yarım kalan metin görünmez
let sira = Promise.resolve();
const sirala = f => sira = sira.then(f, f);
const mKol = k => db.collection(`data/users/${uid}/metin/${k}`);
const yerYaz = x => idx('readwrite', s => s.put(x)).then(() => true, () => false);
const agir = t => t.length + 5 * (t.match(/[^\x00-\x7f]/g)?.length || 0) + 4;   // kayıtta kaplayabileceği en çok bayt
const mGonder = async x => {
  if (!db) return false;
  const p = [[]]; let b = 0;
  for (const t of x.r) { const n = agir(t); if (b + n > 18e4 && p.at(-1).length) { p.push([]); b = 0 } p.at(-1).push(t); b += n }
  try {
    const e = await mKol('liste').doc(x.id).get(), eski = e.exists ? e.data().n : 0;
    for (let i = 0; i < p.length; i++) await mKol(x.id).doc('p' + i).set({t: x.t, r: p[i]});
    await mKol('liste').doc(x.id).set({ad: x.ad, tur: x.tur, n: p.length, t: x.t});
    for (let i = p.length; i < eski; i++) await mKol(x.id).doc('p' + i).delete();
    x.h = 1; delete x.p; if (D['m:' + x.id] === x.r) await yerYaz(x); return true;
  } catch (e) { return false }
};
const metinSakla = async x => {
  ekle(x); secKoy(x); const y = await yerYaz(x), h = await sirala(() => mGonder(x));
  if (!h && !y) tost('Eklendi, ancak tarayıcı saklamaya izin vermedi'); else if (!h && db) tost('Hesaba kaydedilemedi, metin bu tarayıcıda duruyor');
};
const metinSil = id => {
  const m = ME[id] || TE[id], x = {id, ad: m.ad, tur: TE[id] ? 'tefsir' : 'meal', r: D['m:' + id]}; cikar(id);
  idx('readwrite', s => s.delete(id)).catch(() => {});
  sirala(async () => {
    if (!db) return;
    try { const e = await mKol('liste').doc(id).get(); if (!e.exists) return; await mKol('liste').doc(id).delete(); for (let i = 0; i < e.data().n; i++) await mKol(id).doc('p' + i).delete() }
    catch (e) { tost('Hesaptaki kopya silinemedi, sayfayı yenileyip yeniden deneyin') }
  });
  tost(`${m.ad} kaldırıldı`, ['Geri al', () => { metinSakla({...x, t: Date.now(), p: 1}); ciz() }]);
};
const mEsle = async () => {                              // hesaptaki metinleri bu tarayıcıyla eşitler
  try {
    const sn = await mKol('liste').get(), kes = !sn.metadata?.fromCache, yer = new Map((await idx('readonly', s => s.getAll()).catch(() => [])).map(x => [x.id, x])); let dg = false;
    for (const d of sn.docs) {
      const v = d.data(), y = yer.get(d.id); if (y && (y.p || y.t === v.t)) { if (!D['m:' + d.id]) { ekle(y); dg = true } continue }
      const r = []; for (let i = 0; i < v.n; i++) { const q = await mKol(d.id).doc('p' + i).get(); if (!q.exists || q.data().t !== v.t) break; r.push(...q.data().r) }
      if (r.length !== 6236) continue;
      const x = {id: d.id, ad: String(v.ad), tur: v.tur, t: v.t, h: 1, r}; ekle(x); if (!S.gor?.[x.id]) secKoy(x); await yerYaz(x); dg = true;
    }
    for (const y of yer.values()) {
      if (y.p) await mGonder(y);
      else if (y.h && kes && !sn.docs.some(d => d.id === y.id)) { cikar(y.id); await idx('readwrite', s => s.delete(y.id)).catch(() => {}); dg = true }
    }
    if (dg) yerinde();
  } catch (e) {}
};
const cozumle = ham => {
  const r = Array(6236).fill(''); let n = 0;
  const koy = (s, a, t) => { s = +s; a = +a; if (s >= 1 && s <= 114 && a >= 1 && a <= M.su[s - 1][2] && t != null && String(t).trim()) { const g = G(s, a) - 1; if (!r[g]) n++; r[g] = String(t).trim() } };
  if (/^\s*[[{]/.test(ham)) {
    let j = JSON.parse(ham);
    if (!Array.isArray(j)) j = j.quran || j.verses || j.data || j.ayahs || j.surahs || [];
    if (typeof j[0] === 'string' && j.length === 6236) j.forEach((t, i) => koy(...SA(i + 1), t));
    else {
      const al = (o, l) => { for (const k of l) if (o[k] != null) return o[k] };
      const gez = (o, s) => {
        if (!o || typeof o !== 'object') return;
        const s2 = al(o, ['sure', 'sura', 'surah', 'chapter', 'sure_no', 'surah_number', 'surah_id']) ?? s, l = al(o, ['ayahs', 'verses', 'ayetler']);
        if (Array.isArray(l)) return l.forEach(x => gez(x, s2 ?? o.id ?? o.number));
        koy(s2, al(o, ['ayet', 'aya', 'ayah', 'verse', 'ayet_no', 'verse_number', 'ayah_number', 'n', 'id']), al(o, ['meal', 'text', 'metin', 'translation', 'tefsir']));
      };
      j.forEach(o => gez(o));
    }
  } else for (const l of ham.split(/\r?\n/)) {
    const m = l.match(/^\s*"?(\d{1,3})"?\s*([|;,\t:])\s*"?(\d{1,3})"?\s*[|;,\t]\s*(.+)$/); if (!m) continue;
    let t = m[4].trim(); if (m[2] !== '|' && /^".*"$/.test(t)) t = t.slice(1, -1).replace(/""/g, '"');   // tırnak yalnız CSV'de biçim işaretidir
    koy(m[1], m[3], t);
  }
  return {r, n};
};

// ---- Yer imi ve notlar: kişinin hesabında (db), bağlantı yoksa bu tarayıcıda. p: henüz hesaba gönderilmedi
let IS = {}, db = null, uid = null;
try { IS = JSON.parse(localStorage.getItem('kk1-i') || '{}') } catch (e) {}
const isY = () => { try { localStorage.setItem('kk1-i', JSON.stringify(IS)) } catch (e) {} };
const isL = () => Object.keys(IS).filter(g => IS[g].y || IS[g].n).map(Number).sort((a, b) => a - b);
const isGonder = async g => {
  const x = IS[g]; if (!db || !x) return;
  const d = db.doc(`data/users/${uid}/a${g}`);
  try {
    if (x.y || x.n) await d.set({g: +g, y: !!x.y, n: x.n || '', t: x.t}); else await d.delete();
    if (IS[g] === x) { if (x.y || x.n) delete x.p; else delete IS[g] }
    isY();
  } catch (e) { tost('Hesaba kaydedilemedi, bu tarayıcıda duruyor') }
};
const isle = (g, o) => { IS[g] = {...IS[g], ...o, t: Date.now(), p: 1}; isY(); isGonder(g) };
const baglan = async () => {
  try {
    if (!window.claude?.use) return;
    const [u, d] = await Promise.all([claude.use('user'), claude.use('db')]);
    if (!u || !d || !(uid = await u.id())) return;
    const sn = await d.collection('data/users/' + uid).get();
    if (sn.metadata?.fromCache && !sn.docs.length) { db = d; return }
    const y = {}; sn.docs.forEach(x => { const v = x.data(); if (v?.g) y[v.g] = {y: !!v.y, n: String(v.n || ''), t: v.t} });
    const bek = Object.keys(IS).filter(g => IS[g].p); for (const g of bek) y[g] = IS[g];
    IS = y; db = d; isY(); for (const g of bek) await isGonder(g);
    if (V === 'isaretler' || V === 'pano') ciz();
  } catch (e) {}
};

// ---- Claude yetenekleri: yoksa düğmeleri hiç görünmez
let sample = null, dl = null, tts = null, ctl = null, okunan = null;
const AIH = `<div class="yz" hidden><b>Yapay zekâ açıklaması</b><small>Kaynak metin değildir ve hata içerebilir. Dinî hüküm için ehline danışın.</small><div class="cv"></div><div class="sat"><button class="btn" data-dur>Durdur</button></div></div>`;
const KUR = 'Yalnızca verilen metne dayan. Metinde olmayan bilgi, hadis ya da hüküm ekleme, mezhebî yargı bildirme. Düz metin yaz, Markdown işareti kullanma. Türkçe yaz.\n\n';
const sor = async (kutu, istek) => {
  if (!sample) return;
  ctl?.abort(); const c = ctl = new AbortController(), o = kutu.querySelector('.cv'), b = kutu.querySelector('[data-dur]');
  kutu.hidden = false; b.hidden = false; b.onclick = () => c.abort(); o.textContent = 'Hazırlanıyor…'; kutu.scrollIntoView({block: 'nearest'});
  try {
    const r = await sample(istek, {signal: c.signal, cache: {gcTime: 864e5}, onText: ({text}) => o.textContent = text});
    o.textContent = r.text + (r.truncated ? '\n\n(Uzunluk sınırı nedeniyle kesildi.)' : '');
  } catch (e) {
    o.textContent = e.text || {not_granted: 'Claude kullanımına izin verilmedi.', rate_limited: 'Kullanım sınırına gelindi, biraz sonra yeniden deneyin.', cancelled: 'Durduruldu.', refused: 'Bu istek yanıtlanmadı.'}[e.code] || 'Yanıt alınamadı, yeniden deneyin.';
  }
  b.hidden = true;
};
const parca = (t, n) => {                                // uzun metni cümle sonlarından böler
  const o = [];
  while (t.length > n) {
    let i = -1; for (const m of t.slice(0, n).matchAll(/[.!?؟:»]\s/g)) i = m.index + 1;
    if (i < n * .4) i = t.lastIndexOf(' ', n); if (i < 1) i = n;
    o.push(t.slice(0, i).trim()); t = t.slice(i).trim();
  }
  if (t) o.push(t); return o;
};
const sesli = async (b, t) => {
  if (!tts) return; if (okunan === b) { tts.stop(); return }
  okunan?.setAttribute('aria-pressed', false); okunan = b; b.setAttribute('aria-pressed', true);
  const l = parca(t.replace(/«?﴾…﴿\s*»?|\[s\. \d+\]/g, ' ').replace(/\s+/g, ' ').trim(), 1500);
  try { await tts.speak(l.map(text => ({text, language: 'tr'}))) }
  catch (e) { if (e?.code === 'not_granted') document.body.classList.remove('ses'); else if (e?.code === 'rate_limited') tost('Ses sınırına gelindi, biraz sonra yeniden deneyin') }
  if (okunan === b) okunan = null; b.setAttribute('aria-pressed', false);
};

// ---- Bölümler ve yönlendirme
let V = 'pano';
const NV = [['pano','Pano','ev','#d8452b'],['mushaf','Mushaf','mus','#12848f'],['sureler','Sureler ve cüzler','lst','#0b7a86'],['oku','Mealli okuma','ktp','#2463c7'],['karsilastir','Meal karşılaştırma','krs','#7b3f98'],
  ['tefsir','Tefsir karşılaştırma','tfs','#b93820'],['ara','Arama','ara','#2463c7'],['konular','Konular ve peygamberler','kon','#8a5a12'],['kokler','Arapça kökler','kok','#0b7a86'],['isaretler','Yer imleri ve notlar','imi','#d8452b'],['kaynaklar','Kaynaklar, metin ekle','byz','#4f6175']];
const AYLI = ['mushaf', 'oku', 'karsilastir', 'tefsir'];
$('nav').innerHTML = NV.map(([k, t, i, c]) => `<a href="#${k}" data-v="${k}" style="--m:${c}" title="${t}"><em>${ik(IK[i])}</em><span>${t}</span></a>`).join('');
$('sek').insertAdjacentHTML('afterbegin', [['mushaf', 'Mushaf', 'mus'], ['oku', 'Mealli', 'ktp'], ['karsilastir', 'Karşılaştır', 'krs'], ['tefsir', 'Tefsir', 'tfs']].map(([k, t, i]) => `<a href="#${k}" data-v="${k}">${ik(IK[i])}${t}</a>`).join(''));   // telefonda alt menü
const yol = (v, g) => { const [s, a] = g ? SA(g) : [S.s, S.a]; return `#${v}-${s}-${a}` };
const git = (v, g) => { const h = yol(v, g); if (location.hash === h) yonlen(); else location.hash = h };
const yonlen = () => {
  const m = location.hash.slice(1).match(/^([a-z]+)(?:-(\d+)-(\d+))?$/) || [];
  V = NV.some(n => n[0] === m[1]) ? m[1] : 'pano';
  if (m[2]) { S.s = Math.min(114, Math.max(1, +m[2])); S.a = Math.min(M.su[S.s - 1][2], Math.max(1, +m[3])) }
  if (AYLI.includes(V)) S.son = G(S.s, S.a);
  kyd(); if (innerWidth <= 900) document.body.classList.remove('mac');
  ciz();
};
let no = 0;
const ciz = async () => {
  const n = ++no;
  document.querySelectorAll('#nav a,#sek a').forEach(a => { a.dataset.v === V ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (AYLI.includes(a.dataset.v)) a.href = yol(a.dataset.v) });
  try { await GR[V](() => n === no) }
  catch (e) { console.error(e); if (n === no) $('main').innerHTML = '<p class="bos">Bu bölüm yüklenemedi. Bağlantınızı denetleyip menüden yeniden açın.</p>' }
};

const yerinde = async () => { const y = scrollY; await ciz(); requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y))) };   // kaydırma yerini koruyarak çizer

// ---- Ortak parçalar
const arac = (g, cik) => `<div class="ar2" data-g="${g}">${cik === 'karsilastir' ? '' : `<a href="${yol('karsilastir', g)}" title="Mealleri karşılaştır">${ik(IK.krs)}<span>Karşılaştır</span></a>`}${cik === 'tefsir' ? '' : `<a href="${yol('tefsir', g)}" title="Tefsir">${ik(IK.tfs)}<span>Tefsir</span></a>`}
<button data-i="klm" title="Kelimeler ve kökler">${ik(IK.klm)}<span>Kelimeler</span></button><button data-i="imi" aria-pressed="${!!IS[g]?.y}" title="Yer imi">${ik(IK.imi)}<span>Yer imi</span></button><button data-i="not" title="Not">${ik(IK.not)}<span>Not</span></button><button data-i="kpy" title="Kopyala">${ik(IK.kpy)}<span>Kopyala</span></button><a href="https://quran.com/tr/${SA(g).join('/')}" target="_blank" rel="noopener" title="Quran.com'da dinle">${ik(IK.dnl)}<span>Dinle</span></a></div>`;
const kel = t => esc(t).split(' ').map(w => `<span>${w}\u200c</span>`).join(' ');   // Safari motoru, sonu harekeli sözcükte satırı kaydırıyor; her sözcük ayrı ve sonu birleştirmez işaretle yazılınca satır düz kalır
const arB = (g, h) => `<div class="ar" lang="ar">${h ?? esc(arM(g))}</div>`;
const mealK = (k, g, f) => { const m = ME[k], x = mM(k, g); return `<div class="mm ml${f ? ' f' : ''}" style="--c:${m.c}"${m.y === 'en' ? ' lang="en"' : ''}><small>${esc(m.ad)}${x.n ? `, ${x.n}. âyetle birlikte` : ''}</small>${esc(x.t) || '<i>Bu âyet dosyada yok</i>'}</div>` };
const mSec = () => Object.entries(ME).map(([k, m]) => m.bos ? `<button class="kt yok" style="--c:${m.c}" data-ekm="${k}">${esc(m.ad)}<small>metni ekle</small></button>` : `<button class="kt" style="--c:${m.c}" data-me="${k}" aria-pressed="${S.me.includes(k)}">${esc(m.ad)}</button>`).join('');
const tanzil = (m, s, a) => `https://tanzil.net/#trans/${m.tz}/${s}:${a}`;
const yerB = sure => Object.entries(ME).filter(([, m]) => m.bos).map(([k, m]) => `<section class="yer" style="--c:${m.c}"><div><b>${esc(m.ad)}</b><span>Metni henüz eklenmedi. Ekleyince diğer meallerin yanında yer alır.</span></div><a class="btn" target="_blank" rel="noopener" href="${tanzil(m, S.s, sure ? 1 : S.a)}">${sure ? 'Bu sureyi' : 'Bu âyeti'} Tanzil'de oku</a><button class="btn p" data-ekm="${k}">Metni ekle</button></section>`).join('');
const sec = () => S.me.filter(k => ME[k] && !ME[k].bos);
const trM = () => S.me.includes('ozek') ? 'ozek' : sec().find(k => ME[k].y === 'tr') || 'ozek';   // tek meal gösterilen yerlerde bugünkü Türkçe öncelikli
const aySec = () => `<label class="gn">Sure<select id="ss">${sOpt(S.s)}</select></label><label>Âyet<select id="sa">${aOpt(S.s, S.a)}</select></label>`;
const ayBag = v => { $('ss').onchange = e => git(v, G(+e.target.value, 1)); $('sa').onchange = e => git(v, G(S.s, +e.target.value)) };
const hatS = () => `<label>Arapça yazı<select id="ht">${opt([['tr', 'Türkiye mushafı'], ['md', 'Medine mushafı']], S.hat)}</select></label>`;
const hatB = () => $('ht').onchange = async e => { S.hat = e.target.value; kyd(); boy(); const y = scrollY; await hatYukle(); await ciz(); scrollTo(0, y) };
const komsu = v => { const g = G(S.s, S.a); return `<div class="gez">${g > 1 ? `<a class="btn" href="${yol(v, g - 1)}">← ${esc(adi(g - 1))}</a>` : '<span></span>'}${g < 6236 ? `<a class="btn" href="${yol(v, g + 1)}">${esc(adi(g + 1))} →</a>` : ''}</div>` };
const sKart = i => { const x = M.su[i - 1]; return `<a href="${yol('oku', G(i, 1))}" class="${x[4] ? 'md' : ''}"><span class="no">${i}</span><span><b>${esc(x[0])}</b><small>${esc(x[1])}</small><small>${x[4] ? 'Medenî' : 'Mekkî'}, ${x[2]}\u00a0âyet, s.\u00a0${bul(M.pf, G(i, 1))}</small></span><span class="nsh" lang="ar">${esc(x[5])}</span></a>` };
const satir = (g, h, ek = '') => `<div class="sn"><div class="sb"><a href="${yol('oku', g)}">${esc(adi(g))}</a><a href="${yol('karsilastir', g)}">Karşılaştır</a><a href="${yol('tefsir', g)}">Tefsir</a></div>${arB(g, h)}${ek}</div>`;
const mP = (k, g) => `<p class="ml">${esc(mM(k, g).t)}</p>`;
const GUN = ['2:286','13:28','94:5','39:53','3:139','2:186','16:90','49:13','17:23','31:18','2:153','14:7','29:69','20:114','2:255','59:10','25:63','41:34','3:159','4:58','5:8','7:199','8:46','9:51','10:62','11:88','18:46','21:87','23:118','24:35','33:41'];
const stem = w => sade(w).slice(0, 5), KEL = /[\p{L}'’]+/gu;

// ---- Ekranlar
const GR = {
async pano(ok) {
  const k = trM(); await Promise.all([meal(k), hatYukle()]); if (!ok()) return;
  const d = new Date(), g = G(...GUN[Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) / 864e5) % GUN.length].split(':').map(Number)), so = S.son || 1, yi = isL().length;
  $('main').innerHTML = `<div class="dev"><section class="gun"><h3>Günün âyeti, ${esc(adi(g))}</h3>${arB(g)}<p class="ml">${esc(mM(k, g).t)} <small>(${esc(ME[k].ad)})</small></p><div class="sat"><a class="btn" href="${yol('karsilastir', g)}">Mealleri karşılaştır</a><a class="btn" href="${yol('tefsir', g)}">Tefsirini oku</a></div></section>
<section class="kal"><span>${S.son ? 'Kaldığınız yer' : 'Okumaya başlayın'}</span><b class="n">${esc(adi(so))}</b><span>${bul(M.jf, so)}. cüz, mushafta ${bul(M.pf, so)}. sayfa</span><div class="cz2"><i style="width:${(so / 62.36).toFixed(1)}%"></i></div><a class="btn" href="${yol('mushaf', so)}">Mushaftan devam et</a><a class="btn" href="${yol('oku', so)}">Mealli devam et</a><span>${yi ? `${yi} yer imi ve not kayıtlı. <a href="#isaretler">Aç</a>` : 'Henüz yer imi yok.'}</span></section></div>
<div class="bas"><h2>Sık okunan sureler</h2><a class="btn" href="#sureler">114 surenin tamamı</a></div><div class="sur">${[1, 2, 18, 36, 44, 48, 55, 56, 67, 78, 93, 94, 97, 103, 108, 112, 113, 114].map(sKart).join('')}</div>`;
},

async mushaf(ok) {
  await Promise.all([hatYukle(), meal(trM())]); if (!ok()) return;
  const g = G(S.s, S.a), p = bul(M.pf, g), b = M.pf[p - 1], s = (M.pf[p] || 6237) - 1, l = dolu(s - b + 1, i => b + i), sr = [...new Set(l.map(x => SA(x)[0]))];
  const nav = `<div class="gez">${p < 604 ? `<a class="btn" href="${yol('mushaf', M.pf[p])}">← Sonraki sayfa</a>` : '<span></span>'}${p > 1 ? `<a class="btn" href="${yol('mushaf', M.pf[p - 2])}">Önceki sayfa →</a>` : ''}</div>`;
  $('main').innerHTML = `<div class="cub"><label class="gn">Sure<select id="ss">${sOpt(S.s)}</select></label><label>Sayfa<input class="in" id="sp" type="number" min="1" max="604" value="${p}" inputmode="numeric"></label><label>Cüz<select id="sc">${opt(dolu(30, i => [i + 1, i + 1]), bul(M.jf, g))}</select></label>${hatS()}</div>
<section class="mus" id="mus"><header><span>${bul(M.jf, b)}. cüz</span><b>${sr.map(x => esc(M.su[x - 1][0])).join(', ')}</b><span>${p}</span></header><div class="ar mt" lang="ar">${l.map(x => {
    const [u, a] = SA(x), z = M.su[u - 1];
    return `${a === 1 ? `<div class="mss"><span>سُورَةُ ${esc(z[5])}</span><small lang="tr" dir="ltr">${esc(z[0])}, ${z[2]} âyet, ${z[4] ? 'Medenî' : 'Mekkî'}</small></div>${u !== 1 && u !== 9 ? `<div class="bsm">${esc(arM(1))}</div>` : ''}` : ''}<span class="hv${x === g && g !== b ? ' sec' : ''}" role="button" tabindex="0" data-hv="${x}">${kel(arM(x))}<span class="an">\u00a0﴿${ard(a)}﴾</span></span> `;
  }).join('')}</div></section>${nav}<p class="sy ort">Âyete dokununca meali ve araçları açılır. Sayfa düzeni Diyanet mushafıyla aynıdır.</p>`;
  $('ss').onchange = e => git('mushaf', G(+e.target.value, 1)); $('sc').onchange = e => git('mushaf', M.jf[e.target.value - 1]); hatB();
  $('sp').onchange = e => { const n = +e.target.value; if (n >= 1 && n <= 604) git('mushaf', M.pf[n - 1]) };
  let x0, y0; $('mus').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY }, {passive: true});
  $('mus').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) sayfaC(dx > 0 ? 1 : -1) }, {passive: true});
  scrollTo(0, 0);
},

async sureler() {
  const f = () => {
    const q = sade($('sf').value.trim()); let l = dolu(114, i => i + 1).filter(i => { const x = M.su[i - 1]; return (S.yer === '' || x[4] === +S.yer) && (!q || sade(x[0] + ' ' + x[1]).includes(q) || String(i) === q) });
    if (S.sir === 'nuz') l.sort((a, b) => M.su[a - 1][3] - M.su[b - 1][3]); if (S.sir === 'uz') l.sort((a, b) => M.su[b - 1][2] - M.su[a - 1][2]);
    $('sl').innerHTML = l.map(sKart).join('') || '<p class="bos">Bu adla sure bulunamadı.</p>';
  };
  $('main').innerHTML = `<div class="bas"><h2>Sureler ve cüzler</h2></div><div class="cub"><label class="gn">Sure adı, anlamı ya da numarası<input class="in" id="sf" type="search"></label><label>Sıralama<select id="so">${opt([['mus', 'Mushaf sırası'], ['nuz', 'İniş sırası'], ['uz', 'Âyet sayısı']], S.sir)}</select></label><label>İndiği yer<select id="sy">${opt([['', 'Hepsi'], ['0', 'Mekkî'], ['1', 'Medenî']], S.yer)}</select></label></div><div class="sur" id="sl"></div>
<div class="bas ara1"><h2>Cüzler</h2></div><div class="czl">${M.jf.map((g, i) => `<a class="btn" href="${yol('mushaf', g)}"><span>${i + 1}. cüz<small>${esc(adi(g))}, s.\u00a0${bul(M.pf, g)}</small></span></a>`).join('')}</div>
<div class="bas ara1"><div><h2>Secde âyetleri</h2><p>Diyanet mushafındaki 14 secde işareti. Bazı listelerde Nahl 49, İsrâ 107, Neml 25 ve Fussilet 37 olarak geçer. Hac 77 Şâfiî mezhebinde secde âyetidir, Hanefî mezhebinde sayılmaz.</p></div></div><div class="kts">${M.sec.map(g => `<a class="btn" href="${yol('oku', g)}">${esc(adi(g))}</a>`).join('')}</div>`;
  $('sf').oninput = f; $('so').onchange = e => { S.sir = e.target.value; kyd(); f() }; $('sy').onchange = e => { S.yer = e.target.value; kyd(); f() }; f(); scrollTo(0, 0);
},

async oku(ok) {
  const me = sec(); await Promise.all([hatYukle(), ...me.map(meal), S.ok && meal('okunus')]); if (!ok()) return;
  const s = S.s, x = M.su[s - 1];
  $('main').innerHTML = `<div class="cub">${aySec()}${hatS()}<button class="btn" id="oa" aria-pressed="${S.ar}">Arapça</button><button class="btn" id="oo" aria-pressed="${S.ok}">Okunuş</button><label>Arapça boyu<input id="b1" type="range" min="22" max="56" value="${S.ap}"></label><label>Meal boyu<input id="b2" type="range" min="14" max="26" value="${S.mp}"></label></div><div class="kts" role="group" aria-label="Gösterilen mealler">${mSec()}</div>
<div class="sbs"><div><h2>${s}. ${esc(x[0])} Suresi</h2><p>${esc(x[1])}. ${x[4] ? 'Medenî' : 'Mekkî'}, ${x[2]} âyet, iniş sırası ${x[3]}, sayfa ${bul(M.pf, G(s, 1))}</p></div><div class="nsh" lang="ar">سُورَةُ ${esc(x[5])}</div><div class="sat"><a class="btn" href="${yol('tefsir', G(s, 1))}" id="shk">Sure hakkında</a><a class="btn" href="${yol('karsilastir')}" id="tsk">Tabloda karşılaştır</a></div></div>
${s !== 1 && s !== 9 ? `<div class="ar bsm" lang="ar">${esc(arM(1))}</div>` : ''}<div id="ayl">${dolu(x[2], i => {
    const a = i + 1, g = G(s, a), pi = M.pf.indexOf(g), ji = M.jf.indexOf(g);
    return `<article class="ay${a === S.a && a > 1 ? ' sec' : ''}" id="g${g}" data-g="${g}">${pi >= 0 || ji >= 0 || M.sec.includes(g) ? `<small class="sy">${[ji >= 0 && `${ji + 1}. cüzün başı`, pi >= 0 && `Sayfa ${pi + 1}`, M.sec.includes(g) && 'Secde âyeti'].filter(Boolean).join(', ')}</small>` : ''}<div class="u"><span class="no">${a}</span>${S.ar ? arB(g) : '<span></span>'}</div>${S.ok ? `<p class="ok">${esc(D['m:okunus'][g - 1])}</p>` : ''}${me.map((k, j) => mealK(k, g, !j)).join('')}${IS[g]?.n ? `<div class="nt">${esc(IS[g].n)}</div>` : ''}${arac(g)}</article>`;
  }).join('')}</div>
<div class="gez">${s > 1 ? `<a class="btn" href="${yol('oku', G(s - 1, 1))}">← ${esc(M.su[s - 2][0])}</a>` : '<span></span>'}${s < 114 ? `<a class="btn" href="${yol('oku', G(s + 1, 1))}">${esc(M.su[s][0])} →</a>` : ''}</div>`;
  ayBag('oku'); hatB();
  $('oa').onclick = () => { S.ar = !S.ar; kyd(); ciz() }; $('oo').onclick = () => { S.ok = !S.ok; kyd(); ciz() };
  $('b1').oninput = e => { S.ap = +e.target.value; boy(); kyd() }; $('b2').oninput = e => { S.mp = +e.target.value; boy(); kyd() };
  $('tsk').onclick = () => { S.kip = 'tablo'; kyd() }; $('shk').onclick = () => { S.t1 = 'elmalili'; kyd() };
  if (S.a > 1) { const e = $('g' + G(s, S.a)); e.scrollIntoView(); requestAnimationFrame(() => requestAnimationFrame(() => e.scrollIntoView())) } else scrollTo(0, 0);
},

async karsilastir(ok) {
  const me = sec(); await Promise.all([hatYukle(), ...me.map(meal)]); if (!ok()) return;
  const g = G(S.s, S.a), tb = S.kip === 'tablo'; if (!me.includes(S.ref)) S.ref = me[0];
  $('main').innerHTML = `<div class="bas"><div><h2>Meal karşılaştırma</h2><p>Karşılaştırılacak mealleri seçin. Tek âyeti kartlarda, bütün sureyi tabloda inceleyebilirsiniz.</p></div><div class="sat"><button class="btn" id="kk" aria-pressed="${!tb}">Tek âyet</button><button class="btn" id="kt" aria-pressed="${tb}">Bütün sure</button></div></div><div class="cub">${aySec()}<label>Kelime vurgusu<select id="vr">${opt([['yok', 'Kapalı'], ['ortak', 'Ortak kelimeler'], ['fark', 'Yalnız o mealde geçenler']], S.vur)}</select></label><label>Ölçü alınan meal<select id="rf">${opt(me.map(k => [k, ME[k].ad]), S.ref)}</select></label></div><div class="kts" role="group" aria-label="Karşılaştırılan mealler">${mSec()}</div><div id="kb"></div>`;
  ayBag('karsilastir'); $('kk').onclick = () => { S.kip = 'kart'; kyd(); ciz() }; $('kt').onclick = () => { S.kip = 'tablo'; kyd(); ciz() }; $('vr').onchange = e => { S.vur = e.target.value; kyd(); ciz() }; $('rf').onchange = e => { S.ref = e.target.value; kyd(); ciz() };
  if (!me.length) { $('kb').innerHTML = '<p class="bos">En az bir meal seçin.</p>' + yerB(); return }
  // Ortak ve farklı kelimeler: ilk beş harfi aynı olan kelimeler aynı sayılır
  const kiyas = g => {
    const L = Object.fromEntries(me.map(k => [k, mM(k, g).t])), K = Object.fromEntries(me.map(k => [k, new Set((L[k].match(KEL) || []).filter(w => w.length > 2).map(stem))]));
    return {
      h: k => { if (S.vur === 'yok') return esc(L[k]); const o = me.filter(j => j !== k && ME[j].y === ME[k].y); return L[k].split(/([\p{L}'’]+)/u).map((w, i) => { if (!(i % 2) || w.length < 3 || !o.length) return esc(w); const n = o.some(j => K[j].has(stem(w))); return S.vur === 'ortak' && n ? `<mark class="o">${esc(w)}</mark>` : S.vur === 'fark' && !n ? `<mark class="f">${esc(w)}</mark>` : esc(w) }).join('') },
      y: k => { const a = K[S.ref], b = K[k]; let n = 0; b.forEach(w => a.has(w) && n++); return Math.round(100 * n / (a.size + b.size - n || 1)) }
    };
  };
  if (!tb) {
    const z = kiyas(g);
    $('kb').innerHTML = `<section class="pn" style="--c:#7b3f98"><header><h3>${esc(adi(g))}<small>${bul(M.jf, g)}. cüz, ${bul(M.pf, g)}. sayfa</small></h3>${arac(g, 'karsilastir')}</header><div class="pb">${arB(g)}</div></section>
<div class="krg k${[0, 1, 2, 3, 2, 2][me.length] ?? 3}">${me.map(k => { const m = ME[k], x = mM(k, g); return `<section class="krt" style="--c:${m.c}"><header><div><b>${esc(m.ad)}</b><small>${esc(m.alt)}${x.n ? `, ${x.n}. âyetle birlikte verilmiş` : ''}</small></div>${m.y === 'tr' && x.t ? `<button data-ses="${k}" aria-label="${esc(m.ad)} mealini sesli oku" title="Sesli oku" aria-pressed="false">${ik(IK.ses)}</button>` : ''}</header><div class="ml"${m.y === 'en' ? ' lang="en"' : ''}>${x.t ? z.h(k) : '<i>Bu âyet dosyada yok</i>'}</div>${k !== S.ref && m.y === ME[S.ref].y ? `<div class="yk" style="--w:${z.y(k)}%"><span>Ölçü mealle ortak kelime</span><i></i><b>%${z.y(k)}</b></div>` : k === S.ref && me.length > 1 ? '<div class="yk"><span>Ölçü alınan meal</span></div>' : ''}</section>` }).join('')}</div>${yerB()}${AIH}
<div class="sat ust1"><button class="btn p" data-ai id="ai">Mealler arasındaki farkları açıkla</button><button class="btn" id="kp">Karşılaştırmayı kopyala</button><button class="btn" data-in id="in">Dosya olarak indir</button></div>${komsu('karsilastir')}
<section class="pn"><header><h3>Bu âyetin diğer mealleri<small>Telif koruması süren mealler yayıncılarının sitelerinde açılır</small></h3></header><div class="pb sat">${[['Diyanet, Kur\'an Yolu', diyanet(g)], ['kuranmeali.com', `https://www.kuranmeali.com/AyetKarsilastirma.php?sure=${S.s}&ayet=${S.a}`], ['Açık Kuran', `https://acikkuran.com/${S.s}/${S.a}`], ['Quran.com', `https://quran.com/tr/${S.s}/${S.a}`]].map(([t, u]) => `<a class="btn" target="_blank" rel="noopener" href="${esc(u)}">${esc(t)}</a>`).join('')}<a class="btn" href="#kaynaklar">Kendi meal dosyamı ekle</a></div></section>`;
    const mt = () => `${adi(g)}\n${arM(g)}\n\n` + me.map(k => `${ME[k].ad}:\n${mM(k, g).t}`).join('\n\n');
    $('kp').onclick = () => kopya(mt()); $('in').onclick = () => indir([g]);
    $('ai').onclick = () => sor($('kb').querySelector('.yz'), KUR + 'Aşağıda bir Kur\'an âyetinin Arapçası ve mealleri var. Mealler arasındaki kelime ve anlam farklarını, farkın hangi Arapça kelimeden doğduğunu göstererek en çok 5 kısa paragrafta açıkla. Hangisinin doğru olduğuna hükmetme.\n\n' + mt());
  } else {
    const s = S.s, N = M.su[s - 1][2], ad = 25; let n = Math.floor((S.a - 1) / ad) * ad;
    $('kb').innerHTML = `${yerB(true)}<div class="scroll" style="--n:${me.length + 1}" tabindex="0" role="region" aria-label="Meal karşılaştırma tablosu"><table><thead><tr><th>Âyet</th><th style="--c:#0f2f69">Arapça asıl metin</th>${me.map(k => `<th style="--c:${ME[k].c}">${esc(ME[k].ad)}<small>${esc(ME[k].alt)}</small></th>`).join('')}</tr></thead><tbody id="tb"></tbody></table></div><div class="gez"><button class="btn" id="on">Önceki ${ad} âyet</button><span id="ara2"></span><button class="btn" id="sn">Sonraki ${ad} âyet</button></div><div class="sat"><button class="btn p" data-in id="in">Sure karşılaştırmasını indir</button><button class="btn" id="kp">Görünen âyetleri kopyala</button></div>`;
    const cz = () => {
      const u = Math.min(N, n + ad);
      $('tb').innerHTML = dolu(u - n, i => { const a = n + i + 1, h = G(s, a), z = kiyas(h); return `<tr><td><button data-tek="${h}" aria-label="${a}. âyeti kartlarda aç">${a}</button></td><td>${arB(h)}</td>${me.map(k => { const x = mM(k, h); return `<td class="ml">${x.n && i ? `<i class="ab">${x.n}. âyetle birlikte verilmiş</i>` : z.h(k)}</td>` }).join('')}</tr>` }).join('');
      $('ara2').textContent = `${n + 1}-${u} / ${N}. âyetler`; $('on').disabled = !n; $('sn').disabled = u >= N;
    };
    cz(); $('on').onclick = () => { n -= ad; cz(); $('kb').scrollIntoView() }; $('sn').onclick = () => { n += ad; cz(); $('kb').scrollIntoView() };
    $('kp').onclick = () => kopya(dolu(Math.min(N, n + ad) - n, i => { const h = G(s, n + i + 1); return `${adi(h)}\n${arM(h)}\n` + me.map(k => `${ME[k].ad}: ${mM(k, h).t}`).join('\n') }).join('\n\n'));
    $('in').onclick = () => indir(dolu(N, i => G(s, i + 1)));
  }
  scrollTo(0, 0);
},

async tefsir(ok) {
  const g = G(S.s, S.a), k = trM(); await Promise.all([hatYukle(), meal(k)]); if (!ok()) return;
  for (const t of ['t1', 't2']) if (!TE[S[t]]) S[t] = DEF[t];
  const l = S.iki ? ['t1', 't2'] : ['t1'];
  $('main').innerHTML = `<div class="bas"><div><h2>Tefsir karşılaştırma</h2><p>Aynı âyetin iki tefsirini karşılıklı okuyun. Kaynağı her sütunun başından değiştirin.</p></div><div class="sat"><button class="btn" id="i1" aria-pressed="${!S.iki}">Tek tefsir</button><button class="btn" id="i2" aria-pressed="${S.iki}">İki tefsir</button></div></div><div class="cub">${aySec()}<a class="btn" target="_blank" rel="noopener" href="${diyanet(g)}">Diyanet Kur'an Yolu tefsirini aç</a></div>
<section class="pn" style="--c:#b93820"><header><h3>${esc(adi(g))}<small>${bul(M.jf, g)}. cüz, ${bul(M.pf, g)}. sayfa</small></h3>${arac(g, 'tefsir')}</header><div class="pb">${arB(g)}<p class="ml tk">${esc(mM(k, g).t)} <span class="sy">(${esc(ME[k].ad)})</span></p></div></section><div class="tfs${S.iki ? '' : ' bir'}">${l.map(t => `<section class="pn" id="${t}"></section>`).join('')}</div>${komsu('tefsir')}`;
  ayBag('tefsir'); $('i1').onclick = () => { S.iki = false; kyd(); ciz() }; $('i2').onclick = () => { S.iki = true; kyd(); ciz() }; scrollTo(0, 0);
  for (const t of l) tCiz(t, g, ok);
},

async ara() {
  const all = {...Object.fromEntries(Object.entries(ME).filter(([, m]) => !m.bos).map(([k, m]) => [k, [m.ad, m.c]])), ar: ['Arapça metin', '#0f2f69'], okunus: ['Okunuş', '#4f6175'], 't:muhtasar': ['Muhtasar Tefsir', TE.muhtasar.c], 't:elmalili': ['Elmalılı tefsiri', TE.elmalili.c]};
  S.qk = S.qk.filter(k => all[k]);
  $('main').innerHTML = `<div class="bas"><div><h2>Arama</h2><p>Şapka, büyük harf ve Türkçe harf farkı gözetilmez. Arapça aramada hareke yazmanız gerekmez.</p></div></div><form class="cub" id="af"><label class="gn">Aranacak kelime ya da ifade<input class="in" id="aq" type="search" value="${esc(S.q)}"></label><label>Eşleşme<select id="am">${opt([['hepsi', 'Bütün kelimeler'], ['ifade', 'Tam ifade']], S.qm)}</select></label><label>Sure<select id="as"><option value="0">Bütün sureler</option>${sOpt(S.qs)}</select></label><button class="btn p">Ara</button></form><div class="kts" role="group" aria-label="Aranacak kaynaklar">${Object.entries(all).map(([k, [t, c]]) => `<button class="kt" style="--c:${c}" data-qk="${esc(k)}" aria-pressed="${S.qk.includes(k)}">${esc(t)}</button>`).join('')}</div><div id="as2"></div>`;
  $('af').onsubmit = e => { e.preventDefault(); S.q = $('aq').value.trim(); S.qm = $('am').value; S.qs = +$('as').value; kyd(); aramaYap() };
  if (S.q) aramaYap(); scrollTo(0, 0);
},

async konular() {
  const R = ['#14509f', '#0b7a86', '#b93820', '#7b3f98', '#8a5a12', '#4f6175', '#0b7a86', '#14509f'];
  $('main').innerHTML = `<div class="bas"><div><h2>Konular ve peygamberler</h2><p>Bir konuya dokunun, ilgili âyetler açılsın. Listeler araştırmaya başlangıç içindir, eksiksiz bir fihrist değildir.</p></div></div><div class="kon">${M.kat.map(([k, t], i) => `<section class="pn" style="--c:${R[i % 8]}"><header><h3>${esc(t)}</h3></header><div class="pb kts">${M.kon.map((x, j) => x[1] === k ? `<button class="kt d" data-kon="${j}">${esc(x[0])}</button>` : '').join('')}</div></section>`).join('')}</div><section class="pn" style="--c:#b93820"><header><h3>Kur'an'da adı geçen peygamberler</h3></header><div class="pb kts">${M.pey.map((x, j) => `<button class="kt d" data-pey="${j}">${esc(x[0])}</button>`).join('')}</div></section>`;
  scrollTo(0, 0);
},

async kokler(ok) {
  const K = await yukle('kok', 'd/kokler.json'); if (!ok()) return;
  $('main').innerHTML = `<div class="bas"><div><h2>Arapça kökler</h2><p>${K.length.toLocaleString('tr')} kök. Köke dokununca geçtiği bütün âyetler açılır.</p></div></div><div class="cub"><label class="gn">Kök harfleri ya da Türkçe anlamı<input class="in" id="kf" type="search" placeholder="رحم ya da merhamet"></label><label>Sıralama<select id="ks">${opt([['c', 'En çok geçen'], ['a', 'Alfabetik']], 'c')}</select></label></div><p id="kn" class="sy"></p><div class="kkl" id="kl"></div>`;
  const f = () => {
    const q = $('kf').value.trim(), a = /[\u0600-\u06ff]/.test(q), n = a ? kokS(q) : sade(q); let l = K.map((x, i) => i).filter(i => !q || (a ? kokS(K[i][0]).startsWith(n) : sade(K[i][1] || '').includes(n)));
    l.sort($('ks').value === 'c' ? (x, y) => K[y][2] - K[x][2] : (x, y) => K[x][0].localeCompare(K[y][0], 'ar'));
    $('kn').textContent = l.length > 150 ? `${l.length.toLocaleString('tr')} kökün ilk 150'si gösteriliyor, aramayla daraltın.` : `${l.length} kök`;
    $('kl').innerHTML = l.slice(0, 150).map(i => `<button data-kok="${i}"><b>${K[i][2].toLocaleString('tr')} kez</b><span class="nsh" lang="ar">${esc(K[i][0])}</span><small>${esc(K[i][1] || '')}</small></button>`).join('');
  };
  $('kf').oninput = f; $('ks').onchange = f; f(); scrollTo(0, 0);
},

async isaretler(ok) {
  const k = trM(); await Promise.all([hatYukle(), meal(k)]); if (!ok()) return; const l = isL();
  $('main').innerHTML = `<div class="bas"><div><h2>Yer imleri ve notlar</h2><p>${db ? 'Kayıtlar hesabınızda durur, yalnız siz görürsünüz.' : 'Kayıtlar şu an bu tarayıcıda duruyor.'}</p></div>${l.length ? '<button class="btn" id="kp">Hepsini kopyala</button>' : ''}</div>${l.map(g => `<div class="sn"><div class="sb"><a href="${yol('oku', g)}">${esc(adi(g))}</a></div>${arB(g)}${mP(k, g)}${IS[g].n ? `<div class="nt tam">${esc(IS[g].n)}</div>` : ''}${arac(g)}</div>`).join('') || '<p class="bos">Okuma ekranında bir âyetin altındaki “Yer imi” ya da “Not” düğmesine dokunun, burada listelensin.</p>'}`;
  if ($('kp')) $('kp').onclick = () => kopya(l.map(g => `${adi(g)}\n${mM(k, g).t}${IS[g].n ? '\nNot: ' + IS[g].n : ''}`).join('\n\n'));
  scrollTo(0, 0);
},

async kaynaklar() {
  const ow = [...Object.entries(ME), ...Object.entries(TE)].filter(([, m]) => m.own), k = (c, b, t) => `<div style="--c:${c}"><b>${b}</b><p>${t}</p></div>`, u = (h, t) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
  $('main').innerHTML = `<div class="bas"><h2>Kaynaklar ve metin ekleme</h2></div>
<section class="pn" style="--c:#b93820"><header><h3>Kendi meal ya da tefsir dosyanızı ekleyin</h3></header><div class="pb"><p>Elinizde bulunan bir meali buraya yüklerseniz karşılaştırmaya, aramaya ve okumaya katılır. ${yerN()}</p>${yerB()}<p>Kabul edilen biçimler: her satırı <b>sure|âyet|metin</b> olan TXT ya da CSV, veya sure, âyet ve metin alanları olan JSON.</p><div class="cub"><label class="gn">Eserin adı<input class="in" id="yad" placeholder="Örnek: Hasan Basri Çantay"></label><label>Türü<select id="yt">${opt([['meal', 'Meal'], ['tefsir', 'Tefsir']], 'meal')}</select></label><label>Dosya<input class="in" id="yd" type="file" accept=".txt,.csv,.tsv,.json"></label><button class="btn p" id="ye">Ekle</button></div>${ow.map(([i, m]) => `<div class="sat"><b>${esc(m.ad)}</b><button class="btn" data-sil="${esc(i)}" aria-label="${esc(m.ad)} metnini kaldır">Kaldır</button></div>`).join('')}</div></section>
<section class="pn"><header><h3>Arapça metin</h3></header><div class="pb ky">${k('#0f2f69', 'Türkiye mushafı', `Diyanet İşleri Başkanlığı mushafının yazısı, sayfa ve cüz düzeni. Kaynak: ${u('https://kuran.diyanet.gov.tr', 'kuran.diyanet.gov.tr')}, açık veri derlemesi ${u('https://github.com/alperenugus/Kuran', 'alperenugus/Kuran')} (CC BY 4.0).`)}${k('#12848f', 'Medine mushafı', `Uthmanî metin, ${u('https://qul.tarteel.ai', 'Quranic Universal Library')}. Harf ve hareke düzeyinde ${u('https://tanzil.net', 'Tanzil')} Uthmani 1.1 metniyle (© Tanzil Project, CC BY 3.0) bütün âyetlerde birebir aynı olduğu denetlendi.`)}${k('#4f6175', 'İki yazının karşılaştırması', 'İki metnin ünsüz harfleri 6.233 âyette aynıdır. Enbiyâ 88, Münâfikûn 10 ve Cin 16\'daki küçük fark iki mushafın yazım geleneğinden doğar.')}${k('#4f6175', 'Türkçe okunuş', 'Latin harfli yaklaşık okunuştur, tecvid ve mahreci tam göstermez.')}</div></section>
<section class="pn" style="--c:#0b7a86"><header><h3>Mealler</h3></header><div class="pb ky">${k(ME.elmalili.c, 'Elmalılı Muhammed Hamdi Yazır', '1935 tarihli özgün metindir, sadeleştirilmiş değildir. Müellif 1942\'de vefat etmiştir.')}${k(ME.ozek.c, 'Ali Özek ve heyet', `${u('https://quranenc.com/tr/browse/turkish_shahin', 'QuranEnc.com')} tarafından serbestçe dağıtılan metin, sürüm 1.0.0.`)}${k(ME.rowwad.c, 'Rowad Tercüme Merkezi', `${u('https://quranenc.com/tr/browse/turkish_rwwad', 'QuranEnc.com')} ve IslamHouse.com yayını.`)}${k(ME.piris.c, 'Şaban Britch', `${u('https://quranenc.com/tr/browse/turkish_shaban', 'QuranEnc.com')}, sürüm 1.1.0.`)}${k(ME['~ozturk'].c, 'Yaşar Nuri Öztürk', ME['~ozturk'].bos ? 'Yayın hakkı sürdüğü için metni programla gelmez. Yeri hazırdır, “Metni ekle” düğmesiyle kendi kullanımınız için ekleyebilirsiniz.' : 'Sizin eklediğiniz metindir, yalnız siz görürsünüz.')}${k(ME.pickthall.c, 'Pickthall ve Yusuf Ali', '1930 ve 1934 tarihli klasik İngilizce tercümeler.')}<p class="sy">QuranEnc ve İngilizce metinler açık ${u('https://github.com/fawazahmed0/quran-api', 'quran-api')} derlemesinden alındı. Bu derlemede âyet sonu noktaları yer almaz, yayıncının sitesinde daha yeni sürüm bulunabilir.</p></div></section>
<section class="pn" style="--c:#7b3f98"><header><h3>Tefsirler</h3></header><div class="pb ky">${k(TE.elmalili.c, 'Elmalılı, Hak Dini Kur\'an Dili', 'Eser özgün diliyledir. Tevbe 34-129, Hûd 62-123 ve Ra\'d 12-43 âyetlerinin tefsiri dijital nüshada eksiktir. Metin bir PDF nüshasından aktarıldı. İçindeki Arapça ibareler aktarılamadığı için yerlerinde ﴾…﴿ işareti vardır, [s. …] basılı sayfa numarasıdır. Eser âyetleri kümeler hâlinde açıklar. Âyet sınırları otomatik belirlendi, yer yer kayma olabilir. Fecr suresinde harf eksikleri vardır. İlmî alıntıdan önce basılı nüshaya bakın.')}${k(TE.muhtasar.c, 'Muhtasar Tefsir', `Tefsir Merkezi'nin kısa tefsirinin Türkçe tercümesi. ${u('https://quranenc.com/tr/browse/turkish_mokhtasar', 'QuranEnc.com')}.`)}${k(TE.celaleyn.c, 'Celâleyn, Nesefî, İbn Kesîr, Kurtubî', `Klasik Arapça tefsirler, açık ${u('https://github.com/spa5k/tafsir_api', 'tafsir_api')} derlemesinden. Bazı kısa âyetlerin ayrı kaydı yoktur.`)}</div></section>
<section class="pn" style="--c:#8a5a12"><header><h3>Neden bazı bilinen mealler ve tefsirler yok?</h3></header><div class="pb"><p>Diyanet'in Kur'an Yolu, Muhammed Esed, Süleyman Ateş, Yaşar Nuri Öztürk, Suat Yıldırım ve Hasan Basri Çantay gibi eserlerin telif koruması sürüyor. Tam metinleri izinsiz konulmadı. Karşılaştırma ve tefsir ekranlarındaki düğmeler aynı âyeti bu eserleri yayımlayan sitelerde açar. Öztürk mealinin yeri hazırdır, metnini siz eklersiniz.</p><p>Kelime ve kök verisi Quranic Arabic Corpus 0.4 (GPL, corpus.quran.com) kaynaklıdır. Kök anlamları ve konu fihristi açık kaynak ${u('https://github.com/emomu/kuran_turkce_meal', 'kuran_turkce_meal')} projesindendir. Yazı tipleri Kuran Naskh (Scheherazade New'den), Amiri Quran, Noto Naskh Arabic, Inter ve Literata, SIL Open Font License 1.1. Metinleri açan fzstd kitaplığı MIT lisanslıdır. ${u('lisanslar.txt', 'Lisans metinleri')}</p></div></section>`;
  $('ye').onclick = async () => {
    const f = $('yd').files[0], ad = $('yad').value.trim(); if (!f || !ad) return tost('Eser adını yazıp bir dosya seçin');
    try {
      const {r, n} = cozumle((await f.text()).replace(/^\ufeff/, '')); if (!n) return tost('Dosyada sure|âyet|metin düzeninde satır bulunamadı');
      metinSakla({id: '~' + Date.now(), ad, tur: $('yt').value, r, t: Date.now(), p: 1}); tost(`${n.toLocaleString('tr')} âyet eklendi`); ciz();
    } catch (e) { tost('Dosya okunamadı, biçimini denetleyin') }
  };
  scrollTo(0, 0);
}
};
const kokS = t => t.replace(/[\s\-ـ]/g, '').replace(/[أإآٱء]/g, 'ا').replace(/[ىی]/g, 'ي');
const sayfaC = y => { const p = bul(M.pf, G(S.s, S.a)) + y; if (p >= 1 && p <= 604) git('mushaf', M.pf[p - 1]) };

// ---- Tefsir sütunu
const tKay = async (k, g) => {                           // âyeti içeren kayıtlar; yoksa surede ondan önceki en yakın kayıt
  if (TE[k].own) { const t = D['m:' + k][g - 1]; return t ? [[g, g, t]] : [] }
  const l = M.x[k], r = [], [s, a] = SA(g);
  for (let i = 0; i < l.length; i++) if (l[i] <= g && (l[i + 1] === undefined || l[i + 1] >= g)) for (const x of await yukle(`x:${k}:${i}`, `x/${k}-${i + 1}.json`)) r.push(x);
  const z = r.filter(x => x[0] <= g && x[1] >= g); if (z.length) return z;
  if (k === 'elmalili' && M.eks[s] && a > M.eks[s]) return [];
  const o = r.filter(x => x[0] <= g && x[0] > OFF[s - 1] && x[3] !== 'G' && (k !== 'elmalili' || x[4])); return o.length ? [[...o.at(-1), 1]] : [];
};
const sayfala = t => {                                   // uzun bölümü okunur sayfalara ayırır
  const o = []; let c = '';
  for (const p of t.split(/\n+/).flatMap(p => parca(p, 2400))) { if (c.length > 1500 && c.length + p.length > 5600) { o.push(c); c = '' } c += (c ? '\n' : '') + p }
  if (c || !o.length) o.push(c); return o;
};
const tCiz = async (t, g, ok) => {
  const e = $(t), k = S[t], m = TE[k], el = k === 'elmalili', ar = m.y === 'ar'; e.style.setProperty('--c', m.c);
  const bas = `<header><select aria-label="Tefsir seç">${opt(Object.entries(TE).map(([i, x]) => [i, `${x.ad} (${x.alt.split(',')[0]})`]), k)}</select></header>`;
  const bag = () => e.querySelector('header select').onchange = v => { S[t] = v.target.value; kyd(); tCiz(t, g, ok) }, yaz = h => { e.innerHTML = bas + h; bag() };
  yaz('<p class="bos">Tefsir yükleniyor…</p>'); let z;
  try { z = await tKay(k, g) } catch (x) { if (ok() && S[t] === k) yaz('<p class="bos">Tefsir yüklenemedi, yeniden seçin.</p>'); return }
  if (!ok() || S[t] !== k) return;
  if (!z.length) return yaz(`<p class="bos">${el ? 'Elmalılı tefsirinin bu bölümü elimizdeki dijital nüshada eksik.' : 'Bu tefsirde âyet için ayrı kayıt yok.'} Başka bir tefsir seçebilir ya da <a href="${diyanet(g)}" target="_blank" rel="noopener">Diyanet Kur'an Yolu tefsirini</a> açabilirsiniz.</p>`);
  const P = []; let son = g;                             // P: gösterilecek sayfalar
  for (const r of z) {
    const a = SA(r[0])[1], b = SA(r[1])[1], gir = el && r[3] === 'G';
    if (!gir) son = Math.max(son, r[1]);
    sayfala(el ? r[4] : r[2]).forEach((x, i) => P.push({b: gir ? `${M.su[SA(g)[0] - 1][0]} suresine giriş` : a === b ? `${a}. âyet` : `${a}-${b}. âyetler`, q: el && !i ? r[2] : '', x, u: r.at(-1) === 1, gir}));
  }
  const asil = P.findIndex(p => !p.gir); let n = SA(g)[1] === 1 ? 0 : Math.max(0, asil);
  const sus = x => esc(x).replace(/\[s\. (\d+)\]/g, '<span class="sy">[s. $1]</span>').replace(/\[\[([\s\S]*?)\]\]/g, '<span class="dn">($1)</span>').replace(/﴾…﴿/g, '<span class="ab" title="Özgün eserdeki Arapça ibare">﴾…﴿</span>').replace(ar ? /﴿([^﴾﴿]{2,600})﴾/g : /(?!)/, '<span class="kv">﴿$1﴾</span>');
  const cz = () => {
    const p = P[n], q = s => e.querySelector(s), metin = p.x || 'Bu bölümün açıklaması dijital nüshada ayrı yer almıyor, komşu âyetlerin bölümüne bakın.';
    yaz(`<div class="tm"><h4>${esc(p.b)}</h4>${p.gir && asil > 0 ? '<button class="btn" data-gec>1. âyetin tefsirine geç</button>' : ''}${p.u ? '<p class="sy">Bu âyetin ayrı kaydı yok, kendisinden önceki en yakın bölüm gösteriliyor.</p>' : ''}${p.q ? `<blockquote class="ml"><small>Meâl-i şerîf</small>${sus(p.q)}</blockquote>` : ''}<div class="${ar ? 'nsh' : 'ml'}"${ar ? ' lang="ar"' : ''}>${metin.split('\n').map(y => `<p>${sus(y)}</p>`).join('')}</div><div class="sat">${k === 'muhtasar' ? '' : `<button class="btn" data-ai>${ar ? 'Bu bölümü Türkçeye çevir' : 'Bugünkü Türkçeyle anlat'}</button>`}${ar ? '' : `<button class="btn" data-ses aria-pressed="false">${ik(IK.ses)}Sesli oku</button>`}</div>${AIH}</div>
<div class="syf"><button class="btn" data-o${n ? '' : ' disabled'}>← Önceki</button>${P.length > 1 ? `<label>Bölüm <select data-b aria-label="Bölüm seç">${opt(P.map((_, i) => [i, i + 1]), n)}</select> / ${P.length}</label>` : '<span></span>'}${n < P.length - 1 ? '<button class="btn" data-s>Sonraki →</button>' : son < 6236 ? `<a class="btn" href="${yol('tefsir', son + 1)}">${esc(adi(son + 1))} →</a>` : '<span></span>'}</div>`);
    const gec = i => { n = i; cz(); e.scrollIntoView() };
    q('[data-o]').onclick = () => gec(n - 1); if (q('[data-s]')) q('[data-s]').onclick = () => gec(n + 1); if (q('[data-b]')) q('[data-b]').onchange = v => gec(+v.target.value); if (q('[data-gec]')) q('[data-gec]').onclick = () => gec(asil);
    if (q('button[data-ses]')) q('button[data-ses]').onclick = v => sesli(v.currentTarget, metin);
    if (q('[data-ai]')) q('[data-ai]').onclick = () => sor(q('.yz'), KUR + (ar ? `Aşağıdaki ${m.ad} bölümünü sadık ve akıcı bir Türkçeye çevir. Metin uzunsa hiçbir ana fikri atlamadan kısalt ve kısalttığını başta belirt.` : 'Aşağıdaki eski Türkçe tefsir bölümünü bugünkü Türkçeyle, anlamına sadık kalarak anlat. ﴾…﴿ işareti eksik Arapça ibaredir, içini tahmin etme.') + `\nÂyet: ${adi(g)}\n${arM(g)}\n\nMetin:\n` + p.x.slice(0, 9000));
  };
  cz();
};

// ---- Arama
let an = 0;
const aramaYap = async () => {
  const b = ++an, o = $('as2'); if (!o) return;
  if (!S.q) { o.innerHTML = '<p class="bos">Aranacak kelimeyi yazın.</p>'; return } if (!S.qk.length) { o.innerHTML = '<p class="bos">En az bir kaynak seçin.</p>'; return }
  o.innerHTML = '<p class="bos">Aranıyor…</p>'; await hatYukle();
  const arq = /[\u0600-\u06ff]/.test(S.q), ayr = f => (S.qm === 'ifade' ? [f(S.q)] : S.q.split(/\s+/).map(f)).filter(Boolean), qa = arq ? ayr(arQ) : [], qt = arq ? [] : ayr(sade), R = new Map();
  const ek = (g, k, h) => { if (S.qs && SA(g)[0] !== S.qs) return; if (!R.has(g)) R.set(g, []); R.get(g).push([k, h]) };
  for (const k of S.qk) {
    if (k === 't:elmalili') {
      if (!qt.length) continue;
      for (let i = 0; i < M.x.elmalili.length; i++) {
        if (b !== an) return; if (!D['x:elmalili:' + i]) o.innerHTML = `<p class="bos">Elmalılı tefsirinde aranıyor, ${i + 1} / ${M.x.elmalili.length}</p>`;
        for (const r of await yukle('x:elmalili:' + i, `x/elmalili-${i + 1}.json`)) {
          const n = r.n ??= sade(r[4]); if (!qt.every(q => n.includes(q))) continue;
          let p = n.indexOf(qt[0]); if (qt.length > 1) for (let q = p; q >= 0; q = n.indexOf(qt[0], q + 1)) { const w = n.slice(Math.max(0, q - 300), q + 300); if (qt.every(z => w.includes(z))) { p = q; break } }
          ek(r[0], 'Elmalılı tefsiri', '…' + vurgu(r[4].slice(Math.max(0, p - 140), p + 240), qt) + '…');
        }
      }
    } else if (k === 't:muhtasar') { if (qt.length) for (const r of await yukle('x:muhtasar:0', 'x/muhtasar-1.json')) if (qt.every(q => (r.n ??= sade(r[2])).includes(q))) ek(r[0], 'Muhtasar Tefsir', vurgu(r[2], qt)) }
    else if (k === 'ar') { if (qa.length) (D.an ??= AR.map(t => arS(t))).forEach((t, i) => { if (qa.every(q => t.includes(q))) ek(i + 1, 'ar', vurgu(arM(i + 1), qa, true)) }) }
    else {
      const m = await meal(k), a = ME[k]?.y === 'ar', q = a ? qa : qt;
      if (q.length) (D['n:' + k] ??= m.map(a ? x => arS(x) : sade)).forEach((t, i) => { if (t[0] !== '↑' && q.every(z => t.includes(z))) ek(i + 1, k === 'okunus' ? 'Okunuş' : ME[k].ad, vurgu(m[i], q, a)) });
    }
  }
  if (b !== an || !$('as2')) return;
  const L = [...R.keys()].sort((a, c) => a - c), sd = {}; L.forEach(g => { const s = SA(g)[0]; sd[s] = (sd[s] || 0) + 1 }); const en = Object.entries(sd).sort((a, c) => c[1] - a[1]);
  o.innerHTML = L.length ? `<p><b>${L.length.toLocaleString('tr')} yerde</b>, ${en.length} surede bulundu. En çok: ${en.slice(0, 5).map(([s, c]) => `${esc(M.su[s - 1][0])} (${c})`).join(', ')}.</p><div id="al"></div><button class="btn" id="dh">Daha fazla göster</button>` : `<p class="bos">Seçili kaynaklarda bulunamadı.${arq && !S.qk.includes('ar') ? ' Arapça arama için “Arapça metin” kaynağını açın.' : ' Daha kısa bir kelime ya da başka bir kaynak deneyin.'}</p>`;
  if (!L.length) return; let n = 0;
  const da = () => { $('al').insertAdjacentHTML('beforeend', L.slice(n, n + 40).map(g => { const r = R.get(g), a = r.find(x => x[0] === 'ar'); return satir(g, a?.[1], r.filter(x => x !== a).map(x => `<p class="ml"><small>${esc(x[0])}</small>${x[1]}</p>`).join('')) }).join('')); n += 40; $('dh').hidden = n >= L.length };
  $('dh').onclick = da; da();
};

// ---- İç içe pencereler
const PN = [];
const pCiz = () => { const p = PN.at(-1), d = $('dlg'); if (!p) { if (d.open) d.close(); return } $('dbs').textContent = p[0]; $('dic').innerHTML = p[1]; $('dic').ondragover = $('dic').ondrop = null; $('dgr').hidden = PN.length < 2; if (!d.open) d.showModal(); $('dic').scrollTop = 0; $('dbs').focus(); p[2]?.() };
const pen = (b, h, f) => { PN.push([b, h, f]); pCiz() }, pGeri = () => { PN.pop(); pCiz() }, pKap = () => { PN.length = 0; pCiz() };
$('dgr').onclick = pGeri; $('dkp').onclick = pKap; $('dlg').addEventListener('cancel', e => { e.preventDefault(); pGeri() }); $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) pKap() });
const ayListe = async (b, L, ust = '') => { const k = trM(); await meal(k); pen(b, `${ust}<p class="sy">${L.length.toLocaleString('tr')} âyet</p><div id="pl"></div><button class="btn" id="pd">Daha fazla göster</button>`, () => { let n = 0; const da = () => { $('pl').insertAdjacentHTML('beforeend', L.slice(n, n + 25).map(g => satir(g, null, mP(k, g))).join('')); n += 25; $('pd').hidden = n >= L.length }; $('pd').onclick = da; da() }) };
const ayAc = async g => { const l = sec().length ? sec() : ['ozek']; await Promise.all(l.map(meal)); pen(adi(g), `${arB(g)}${l.map((k, i) => mealK(k, g, !i)).join('')}${IS[g]?.n ? `<div class="nt">${esc(IS[g].n)}</div>` : ''}${arac(g)}`) };
const kokAc = async i => { const x = (await yukle('kok', 'd/kokler.json'))[i]; ayListe(`Kök: ${x[1] || x[0]}`, x[3], `<div class="ar ort" lang="ar">${esc(x[0])}</div><p>${esc(x[1] || '')}. Kur'an'da ${x[2].toLocaleString('tr')} kez geçer.</p>`) };
const klmAc = async g => { const [W, K] = await Promise.all([yukle('klm', 'd/kelimeler.json'), yukle('kok', 'd/kokler.json')]); pen(`Kelimeler, ${adi(g)}`, `<p>Âyetteki kelimelerin kökleri. Türkçe karşılık kökün genel anlamıdır, kelimenin bu âyetteki meali değildir.</p>${W[g - 1].length ? `<div class="kkl">${W[g - 1].map(w => `<button data-kok="${w[1]}"><b>${esc(K[w[1]]?.[1] || '')}</b><span class="nsh" lang="ar">${esc(w[0])}</span><small>Kök <span lang="ar">${esc(K[w[1]]?.[0] || '')}</span>, ${K[w[1]]?.[2].toLocaleString('tr')} kez</small></button>`).join('')}</div>` : '<p class="bos">Bu âyet, kökü olmayan harflerden oluşur.</p>'}`) };
const notAc = g => {
  const an = 'kk1-t' + g, t = x => { try { x == null ? localStorage.removeItem(an) : localStorage.setItem(an, x) } catch (e) {} }; let tk = ''; try { tk = localStorage.getItem(an) || '' } catch (e) {}
  pen(`Not, ${adi(g)}`, `<label for="nx">Notunuz</label><textarea id="nx">${esc(tk || IS[g]?.n || '')}</textarea><div class="sat"><button class="btn p" id="nk">Kaydet</button>${IS[g]?.n ? '<button class="btn" id="ns">Notu sil</button>' : ''}</div>`, () => {
    $('nx').oninput = e => t(e.target.value);
    const b = async v => { isle(g, {n: v}); t(null); pKap(); await yerinde(); tost(v ? 'Not kaydedildi' : 'Not silindi') };
    $('nk').onclick = () => b($('nx').value.trim()); if ($('ns')) $('ns').onclick = () => b('');
  });
};
const yerN = () => db ? 'Metin hesabınızda size özel alanda saklanır ve diğer cihazlarınızda da açılır. Programı paylaşsanız bile başkası görmez.' : 'Metin bu tarayıcıda saklanır, başka bir yere gönderilmez.';
const metinEkle = id => {
  const m = ME[id];
  pen(`${m.ad} mealini ekleyin`, `<p>Eserin yayın hakkı sürdüğü için metni programın içinde hazır gelmez. Kendi kullanımınız için iki adımda ekleyebilirsiniz.</p>
<ol class="adm"><li><span class="no">1</span><div><b>Metni indirin</b><p>Tanzil.net bu meali ticari olmayan kullanım için sunuyor.</p><a class="btn p" target="_blank" rel="noopener" href="https://tanzil.net/trans/${m.tz}">Tanzil'den indir</a></div></li>
<li><span class="no">2</span><div><b>İndirdiğiniz dosyayı seçin</b><p>Dosyayı bu pencereye de sürükleyebilirsiniz.</p><input class="in" type="file" id="mf" accept=".txt,.csv,.tsv,.json,text/plain" aria-label="${esc(m.ad)} metin dosyası"><p class="ust1">Dosya inmez de yeni sekmede yazı açılırsa tümünü kopyalayıp buraya yapıştırın.</p><textarea id="my" rows="1" aria-label="Kopyaladığınız metin" placeholder="Kopyaladığınız metni buraya yapıştırın"></textarea><p id="mh" class="hta" role="alert"></p></div></li></ol><p class="sy">${yerN()}</p>`, () => {
    const al = async f => {
      const h = t => $('mh').textContent = t; let ham, z; h('');
      try { ham = (typeof f === 'string' ? f : await f.text()).replace(/^\ufeff/, ''); z = cozumle(ham) } catch (e) { return h('Dosya okunamadı. Tanzil\'den indirdiğiniz metin dosyasını seçin.') }
      const k = ham.match(/^#\s*ID:\s*(\S+)/m)?.[1]; if (k && k !== m.tz) return h(`Bu dosya başka bir meale ait görünüyor (${k}). ${m.ad} için ${m.tz} dosyasını seçin.`);
      if (z.n < 100) return h(z.n ? `Bu metinde yalnız ${z.n} âyet var. Dosyanın tamamını seçin.` : 'Bu dosyada âyet metni bulunamadı. Tanzil\'den indirdiğiniz metin dosyasını seçin.');
      metinSakla({id, ad: m.ad, tur: 'meal', r: z.r, t: Date.now(), p: 1}); pKap(); tost(`${m.ad} meali eklendi, ${z.n.toLocaleString('tr')} âyet`); yerinde();
    };
    $('mf').onchange = e => e.target.files[0] && al(e.target.files[0]);
    $('my').addEventListener('paste', e => { const t = e.clipboardData?.getData('text/plain'); if (t) { e.preventDefault(); al(t) } });
    const d = $('dic'); d.ondragover = e => e.preventDefault(); d.ondrop = e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) al(f) };
  });
};
const gitAc = () => pen('Âyete git', `<form id="gf" class="cub"><label class="gn">Sure ve âyet, sayfa ya da cüz<input class="in" id="gi" placeholder="Bakara 255, 2:255, sayfa 41, cüz 30"></label><button class="btn p">Git</button></form>`, () => { $('gi').focus(); $('gf').onsubmit = e => { e.preventDefault(); const r = refC($('gi').value); if (r) { pKap(); git(r.v || (AYLI.includes(V) ? V : 'oku'), r.g) } else tost('Bu yazımla âyet bulunamadı') } });
const indir = async L => {
  const me = sec(), t = L.length > 1 ? `${M.su[SA(L[0])[0] - 1][0]} Suresi` : adi(L[0]);
  const h = `<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><title>${esc(t)} meal karşılaştırması</title><style>body{font:15px/1.6 Georgia,serif;margin:30px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;vertical-align:top;text-align:left}.a{direction:rtl;text-align:right;font-size:24px;line-height:2;font-family:"Scheherazade New","Amiri Quran","Traditional Arabic",serif}</style><h1>${esc(t)}</h1><table><tr><th>Âyet<th>Arapça${me.map(k => '<th>' + esc(ME[k].ad)).join('')}</tr>${L.map(g => `<tr><td>${SA(g).join(':')}<td class="a">${esc(arM(g))}${me.map(k => '<td>' + esc(mM(k, g).t)).join('')}</tr>`).join('')}</table><p style="color:#54627c;font-size:12px">Kur'an-ı Kerim Programı. Programı hazırlayan: ${esc(document.querySelector('meta[name=author]').content)}</p></html>`;
  try { await dl.save({filename: sade(t).replace(/[^a-z0-9]+/g, '-') + '-meal-karsilastirma.html', data: new Blob([h], {type: 'text/html'})}) } catch (e) { tost('İndirme tamamlanmadı') }
};

// ---- Olaylar
const boy = () => { const r = document.documentElement.style; r.setProperty('--ap', (innerWidth < 600 ? Math.max(22, S.ap - 5) : S.ap) + 'px'); r.setProperty('--mp', S.mp + 'px'); document.body.classList.toggle('md', S.hat === 'md') };
document.addEventListener('click', async e => {
  const hv = e.target.closest('[data-hv]'); if (hv) return ayAc(+hv.dataset.hv);
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (b.tagName === 'A' && b.hash && V === 'oku') { const a = b.closest('.ay'); if (a) try { history.replaceState(null, '', yol('oku', +a.dataset.g)) } catch (x) {} return }   // geri dönünce aynı âyete gelsin
  if (d.me) { S.me = S.me.includes(d.me) ? S.me.filter(k => k !== d.me) : Object.keys(ME).filter(k => k === d.me || S.me.includes(k)); kyd(); yerinde() }
  else if (d.ekm) metinEkle(d.ekm)
  else if (d.qk) { S.qk = S.qk.includes(d.qk) ? S.qk.filter(k => k !== d.qk) : [...S.qk, d.qk]; b.setAttribute('aria-pressed', S.qk.includes(d.qk)); S.q = $('aq').value.trim(); kyd(); if (S.q) aramaYap() }
  else if (d.tek) { S.kip = 'kart'; kyd(); git('karsilastir', +d.tek) }
  else if (d.kon) { const x = M.kon[d.kon]; ayListe(x[0], x[2]) } else if (d.pey) { const x = M.pey[d.pey]; ayListe(`Hz. ${x[0]}`, x[1]) } else if (d.kok) kokAc(+d.kok)
  else if (d.ses) sesli(b, mM(d.ses, G(S.s, S.a)).t)
  else if (d.sil) { metinSil(d.sil); ciz() }
  else if (d.i) {
    const g = +b.closest('[data-g]').dataset.g;
    if (d.i === 'klm') klmAc(g); else if (d.i === 'not') notAc(g);
    else if (d.i === 'imi') { const y = !IS[g]?.y; isle(g, {y}); document.querySelectorAll(`[data-g="${g}"] [data-i=imi]`).forEach(x => x.setAttribute('aria-pressed', y)); tost(y ? 'Yer imi eklendi' : 'Yer imi kaldırıldı') }
    else { const l = sec(); await Promise.all(l.map(meal)); kopya(`${adi(g)}\n${arM(g)}\n\n` + l.map(k => `${ME[k].ad}: ${mM(k, g).t}`).join('\n\n')) }
  }
});
document.addEventListener('keydown', e => {
  if (e.target.closest?.('[data-hv]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return ayAc(+e.target.dataset.hv) }
  if (!M || e.ctrlKey || e.metaKey || e.altKey || $('dlg').open || e.target.closest?.('input,select,textarea,.scroll')) return;
  const y = {ArrowRight: 1, ArrowLeft: -1}[e.key], g = G(S.s, S.a) + (y || 0);
  if (y && V === 'mushaf') sayfaC(-y); else if (y && g >= 1 && g <= 6236 && (V === 'tefsir' || V === 'karsilastir' && S.kip === 'kart')) git(V, g); else if (e.key === '/') { e.preventDefault(); $('gq').focus() }
});
$('gform').onsubmit = e => {
  e.preventDefault(); const q = $('gq').value.trim(); if (!q || !M) return;
  const metin = () => { S.q = q; if (/[\u0600-\u06ff]/.test(q) && !S.qk.includes('ar')) S.qk = [...S.qk, 'ar']; kyd(); if (location.hash === '#ara') ciz(); else location.hash = '#ara' };
  const r = refC(q); if (!r) return metin();
  git(r.v || 'oku', r.g); if (r.ad) tost(`${M.su[SA(r.g)[0] - 1][0]} suresi açıldı.`, ['Bu kelimeyi metinde ara', metin]);
};
const mac = () => { const a = document.body.classList.toggle('mac'); if (innerWidth > 900) { S.dar = !a; kyd() } };
$('kpt').onclick = mac; $('mac').onclick = mac;
matchMedia('(max-width:900px)').addEventListener('change', e => document.body.classList.toggle('mac', !e.matches && !S.dar));  // ekran döndürülünce menü içeriği örtmesin
document.addEventListener('pointerdown', e => { if (innerWidth <= 900 && document.body.classList.contains('mac') && !e.target.closest('#yan,#mac')) document.body.classList.remove('mac') });
const TM = {auto: 'Görünüm: otomatik', light: 'Görünüm: açık', dark: 'Görünüm: koyu'};
$('hzl').innerHTML = [['git', IK.git, 'Âyete git'], ['mushaf', IK.mus, 'Mushaf'], ['oku', IK.ktp, 'Mealli okuma'], ['karsilastir', IK.krs, 'Mealleri karşılaştır'], ['tefsir', IK.tfs, 'Tefsir'], ['bk', 0, 'Yazıyı büyüt', 'A+'], ['kc', 0, 'Yazıyı küçült', 'A−'], ['tema', IK.ay, TM[S.tema]], ['ust', IK.ust, 'Başa dön']].map(([k, i, t, y], n) => `<button type="button" data-h="${k}" class="${k === 'ust' ? 'bs' : n && k !== 'tema' ? 'gz' : ''}" aria-label="${t}">${i ? ik(i) : y}<span>${t}</span></button>`).join('');
$('tlf').innerHTML = [['git', IK.git, 'Âyete git'], ['tema', IK.ay, TM[S.tema]]].map(([k, i, t]) => `<button type="button" data-h="${k}"><em style="--m:#ffffff2e">${ik(i)}</em><span>${t}</span></button>`).join('');
const basa = () => scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
$('hzl').onclick = $('tlf').onclick = e => {
  const b = e.target.closest('button'); if (!b || !M) return; const h = b.dataset.h;
  if (h === 'git') { if (innerWidth <= 900) document.body.classList.remove('mac'); gitAc() } else if (h === 'ust') basa();
  else if (h === 'bk' || h === 'kc') { const y = h === 'bk' ? 1 : -1; S.mp = Math.min(26, Math.max(14, S.mp + y)); S.ap = Math.min(56, Math.max(22, S.ap + 2 * y)); boy(); kyd() }
  else if (h === 'tema') { S.tema = {auto: 'light', light: 'dark', dark: 'auto'}[S.tema]; const r = document.documentElement; S.tema === 'auto' ? r.removeAttribute('data-theme') : r.setAttribute('data-theme', S.tema); document.querySelectorAll('[data-h=tema]').forEach(x => { x.setAttribute('aria-label', TM[S.tema]); x.querySelector('span').textContent = TM[S.tema] }); tost(TM[S.tema]); kyd() }
  else git(h);
};
$('sek').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) basa() });   // açık bölüme yeniden dokununca başa döner
let sz;
addEventListener('scroll', () => { if (V !== 'oku' || sz) return; sz = setTimeout(() => { sz = 0; if (V !== 'oku') return; const e = document.elementFromPoint(innerWidth / 2, 150)?.closest('.ay'); if (e) { [S.s, S.a] = SA(+e.dataset.g); S.son = +e.dataset.g; kyd() } }, 400) }, {passive: true});
addEventListener('hashchange', () => { if (!M) return; if (Date.now() - tt > 300) $('tst').hidden = true; pKap(); yonlen() }); addEventListener('resize', boy); boy();

// ---- Başlangıç
(async () => {
  const y = $('yuk');
  try {
    [M, AR] = await Promise.all([getJ('d/meta.json'), getJ('d/ar.json')]);
  } catch (e) { $('main').innerHTML = '<p class="bos">Kur\'an metni yüklenemedi. Sayfayı yenileyin.</p>'; return }
  M.su.forEach(x => OFF.push(OFF.at(-1) + x[2]));
  try { (await Promise.race([idx('readonly', s => s.getAll()), new Promise((_, j) => setTimeout(j, 1500))])).forEach(ekle) } catch (e) {}
  yonlen(); baglan().then(() => db && sirala(mEsle));
  if (window.claude?.use) for (const [k, f] of [['sample', x => { sample = x; document.body.classList.add('ai') }], ['downloads', x => { dl = x; document.body.classList.add('dl') }], ['tts', x => { tts = x; document.body.classList.add('ses') }]]) claude.use(k).then(x => x && f(x)).catch(() => {});
})();
}
