// Telefon uygulaması katmanı: metinler sıkıştırılmış dosyalardan açılır, hepsi telefona kaydedilir, internetsiz çalışır
const PAKET = async p => { const r = await fetch(p.replace('/', '-').replace('.json', '.bin')); if (!r.ok) throw Error(p); return JSON.parse(new TextDecoder().decode(fzstd.decompress(new Uint8Array(await r.arrayBuffer())))) };
const VERI = 'kuran-metin-4d6407aa18', DOSYA = ["d-ar-medine.bin", "d-ar.bin", "d-elmalili.bin", "d-kelimeler.bin", "d-kokler.bin", "d-meta.bin", "d-okunus.bin", "d-ozek.bin", "d-pickthall.bin", "d-piris.bin", "d-rowwad.bin", "d-yusufali.bin", "x-celaleyn-1.bin", "x-celaleyn-2.bin", "x-elmalili-1.bin", "x-elmalili-2.bin", "x-elmalili-3.bin", "x-elmalili-4.bin", "x-elmalili-5.bin", "x-elmalili-6.bin", "x-ibnkesir-1.bin", "x-ibnkesir-10.bin", "x-ibnkesir-11.bin", "x-ibnkesir-12.bin", "x-ibnkesir-13.bin", "x-ibnkesir-14.bin", "x-ibnkesir-15.bin", "x-ibnkesir-2.bin", "x-ibnkesir-3.bin", "x-ibnkesir-4.bin", "x-ibnkesir-5.bin", "x-ibnkesir-6.bin", "x-ibnkesir-7.bin", "x-ibnkesir-8.bin", "x-ibnkesir-9.bin", "x-kurtubi-1.bin", "x-kurtubi-10.bin", "x-kurtubi-11.bin", "x-kurtubi-12.bin", "x-kurtubi-13.bin", "x-kurtubi-14.bin", "x-kurtubi-15.bin", "x-kurtubi-16.bin", "x-kurtubi-17.bin", "x-kurtubi-18.bin", "x-kurtubi-19.bin", "x-kurtubi-2.bin", "x-kurtubi-20.bin", "x-kurtubi-3.bin", "x-kurtubi-4.bin", "x-kurtubi-5.bin", "x-kurtubi-6.bin", "x-kurtubi-7.bin", "x-kurtubi-8.bin", "x-kurtubi-9.bin", "x-muhtasar-1.bin", "x-nesefi-1.bin", "x-nesefi-2.bin", "x-nesefi-3.bin", "x-nesefi-4.bin", "x-nesefi-5.bin", "amiri-quran.woff2", "inter-latin-ext-wght-normal.woff2", "inter-latin-wght-normal.woff2", "kuran-naskh.woff2", "literata-latin-ext-opsz-normal.woff2", "literata-latin-opsz-normal.woff2", "noto-naskh-arabic-arabic-wght-normal.woff2", "noto-naskh-arabic-latin-wght-normal.woff2"];
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const uygulama = navigator.standalone || matchMedia('(display-mode: standalone)').matches;

// Claude dışında: dosya paylaşma penceresiyle (iPhone) ya da indirmeyle, ses telefonun kendi Türkçe sesiyle
window.claude = {use: async n => {
  if (n === 'downloads') return {save: async ({filename, data}) => {
    const d = new File([data], filename, {type: data.type});
    if (iOS && navigator.canShare?.({files: [d]})) { try { await navigator.share({files: [d]}) } catch (e) { if (e.name !== 'AbortError') throw e } return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(d); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  }};
  if (n !== 'tts' || !window.speechSynthesis) return null;
  const bul = () => speechSynthesis.getVoices().filter(v => /^tr/i.test(v.lang)).sort((a, b) => b.localService - a.localService)[0];
  let v = bul(); if (!v) { await new Promise(r => { speechSynthesis.addEventListener?.('voiceschanged', r, {once: true}); setTimeout(r, 2500) }); v = bul() }
  if (!v) return null; let bit = null;
  return {
    speak: l => new Promise(r => {
      const q = l.flatMap(x => x.text.match(/[^.!?;:]+[.!?;:]*\s*/g) || [x.text]); let i = 0; bit = r;
      const son = () => { if (bit === r) bit = null; r() }, s = () => { if (bit !== r || i >= q.length) return son(); const u = new SpeechSynthesisUtterance(q[i++]); u.voice = v; u.lang = v.lang; u.onend = s; u.onerror = son; speechSynthesis.speak(u) };
      speechSynthesis.cancel(); s();
    }),
    stop: () => { const r = bit; bit = null; speechSynthesis.cancel(); r?.() }
  };
}};

// Ana Ekran'a ekleme önerisi: yalnız tarayıcıda açılınca görünür
{
  const k = document.getElementById('kur'), kapat = () => { k.hidden = true; try { localStorage.setItem('kk1-kur', 1) } catch (e) {} }; let gor = false; try { gor = localStorage.getItem('kk1-kur') } catch (e) {}
  k.querySelector('.kpa').onclick = kapat;
  if (!uygulama && !gor) {
    if (iOS) k.hidden = false;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); const b = k.querySelector('.yuk'); k.querySelector('span').textContent = 'Telefonunuza uygulama olarak ekleyebilirsiniz.'; b.hidden = false; b.onclick = async () => { kapat(); e.prompt() }; k.hidden = false });
  }
}

// Bütün metinleri sırayla telefona kaydeder. Yarıda kalırsa sonraki açılışta kaldığı yerden sürer
const kaydet = async () => {
  const e = document.getElementById('cvr'); if (!window.caches || !e) return;
  if (iOS && !uygulama) { e.textContent = "Ana Ekran'a ekleyince internet olmadan da açılır"; return }   // iPhone'da uygulamanın deposu Safari'ninkinden ayrıdır
  try {
    const c = await caches.open(VERI), eks = []; for (const f of DOSYA) if (!await c.match(f)) eks.push(f);
    for (let i = 0; i < eks.length; i++) { e.textContent = `Metinler telefona kaydediliyor, %${Math.round(100 * (DOSYA.length - eks.length + i) / DOSYA.length)}`; const r = await fetch(eks[i]); if (!r.ok) throw 0; if (!await c.match(eks[i])) await c.put(eks[i], r) }
    e.textContent = 'İnternet olmadan da açılır'; navigator.storage?.persist?.();
  } catch (x) { e.textContent = 'Metinlerin tamamı henüz kaydedilmedi, internete bağlıyken yeniden açın' }
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => setTimeout(kaydet, 2500)).catch(() => {});
