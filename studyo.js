'use strict';
// Işık stüdyosu: tuşlar ekranda boyanır, sonra klavyeye aktarılır.
//
// Firmware tuş renklerini bilgisayardan almaz; yalnızca kayıt modunda tuşa basıldıkça rengi ilerletir.
// Bu yüzden ayar düğmesi geçici olarak "Renk kaydı" görevini alır ve uygulama basışları klavyeden
// okuyup her tuşta kaç basış kaldığını gösterir.
const RENK_KAYDI = 0x7e53, RENK_EFEKTI = 45, DUGME_YERI = 14;
const RENK_ANAHTARI = 'm1v5-tus-renkleri', DUGME_ANAHTARI = 'm1v5-ayar-dugmesi', KAYIT_ANAHTARI = 'm1v5-kayitta';
const RGB = TUS_RENKLERI.map(({ renk }) => [1, 3, 5].map((i) => parseInt(renk.slice(i, i + 2), 16) / 255));
const ISIKLI = YERLESIM.map((t) => ({ n: t.satir * 15 + t.sutun, x: t.x + t.w / 2, y: t.y + 0.5, w: t.w, satir: t.satir, tus: t }))
  .filter((t) => t.n !== DUGME_YERI);
const HAZIRLAR = [
  ['Oyun', { 0: 1, 32: 1, 46: 1, 47: 1, 48: 1, 73: 2, 87: 2, 88: 2, 89: 2 }],
  ['Türkçe harfler', { 41: 1, 42: 1, 55: 1, 56: 1, 69: 1, 70: 1 }],
  ['F tuşları', Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, 3]))],
  ['Temizle', {}],
];

// asama: sec (boya) -> hazir (yazılıyor) -> basla (düğme bekleniyor) -> bas (basışlar) -> son
// Uygulama kayıt sırasında kapandıysa: kurtar (kayıt sürüyor mu diye bir harf bekler) -> kapat (düğme beklenir) -> sec
let studyo = null;
let tasarim = {}, klavyedeki = {}; // { satır * 15 + sütun: TUS_RENKLERI sırası }
let motor, izleniyor = false;
const basislar = []; // basınca yanan efektlerin ekran karşılığı için

const sakin = matchMedia('(prefers-reduced-motion: reduce)');
const basincaMi = (e) => e === 31 || (e > 32 && e < 45);
const isikSekmesinde = () => $('sekme-isik').getAttribute('aria-selected') === 'true';
const fnYeri = () => via.durum.tuslar.slice(0, 90).indexOf(0x5221);
const toplamBasis = () => Object.values(tasarim).reduce((a, b) => a + b, 0) + (tasarim[fnYeri()] ? 1 : 0);

function studyoKur() {
  motor = new Isik($('isik-ic'), $('masa'), ISIKLI);
  const saklanan = depo.oku(RENK_ANAHTARI, {}), temiz = (o) => Object.fromEntries(
    Object.entries(o && typeof o === 'object' ? o : {}).filter(([n, r]) => ISIKLI.some((t) => t.n === +n) && Number.isInteger(r) && r > 0 && r < 8));
  tasarim = temiz(saklanan?.tasarim);
  klavyedeki = temiz(saklanan?.klavyedeki);

  TUS_RENKLERI.slice(1).forEach(({ ad, renk }, i) => {
    const b = document.createElement('button'), adet = document.createElement('span');
    b.className = 'ampul';
    b.style.setProperty('--renk', renk);
    adet.textContent = T('{0} basış', i + 1);
    b.append(document.createElement('b'), T(ad), document.createElement('br'), adet);
    b.onclick = () => { studyo.renk = i + 1; studyoCiz(); };
    $('ampuller').append(b);
    const g = document.createElement('i');
    g.style.setProperty('--renk', renk);
    $('giris-isiklari').append(g);
  });
  for (const [isim, duzen] of HAZIRLAR) {
    const b = Object.assign(document.createElement('button'), { className: 'dugme', textContent: T(isim) });
    b.classList.toggle('sakin', isim === 'Temizle');
    b.onclick = () => hazirUygula(duzen);
    $('hazirlar').append(b);
  }

  const yazi = Object.assign(document.createElement('input'), { id: 'yazi', maxLength: 4, placeholder: 'Luna', autocomplete: 'off' });
  yazi.setAttribute('aria-label', T('Tuşlara yazı yaz, en çok 4 harf'));
  yazi.oninput = () => hazirUygula(yaziDuzeni(yazi.value, studyo.renk));
  $('hazirlar').append(el('label', { className: 'yazi-alani' }, T('Işıkla yaz'), yazi));

  $('studyo-ac').onclick = () => studyoAc();
  $('aktar').onclick = () => (studyo.asama === 'son' ? asamaGec('sec') : aktar());
  $('studyo-cik').onclick = () => (studyo.asama === 'basla' ? vazgec() : studyoKapat());

  const k = $('klavye');
  k.addEventListener('pointerdown', (e) => {
    const t = tusBul(e);
    if (!studyo || !t || e.button) return;
    if (DEMO && studyo.asama !== 'sec' && studyo.asama !== 'son') {
      if (!sahte.kayitta) dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA' }));
      sahte.bas(t.satir * 15 + t.sutun);
      setTimeout(() => sahte.birak(), 45);
    }
    if (studyo.asama !== 'sec') return;
    e.target.releasePointerCapture?.(e.pointerId);
    studyo.sil = tasarim[t.satir * 15 + t.sutun] === studyo.renk;
    boya(t);
  });
  k.addEventListener('pointerover', (e) => {
    if (studyo?.asama === 'sec' && e.buttons & 1) boya(tusBul(e));
  });
  k.addEventListener('pointermove', (e) => {
    if (studyo?.asama !== 'sec') return;
    const t = tusBul(e), h = e.target;
    const oranX = e.offsetX / h.offsetWidth, oranY = e.offsetY / h.offsetHeight;
    motor.imlec = { x: t ? t.x + oranX * t.w : oranX * 16.75, y: t ? t.y + oranY : oranY * 6.5, renk: RGB[studyo.renk] };
    motor.uyan();
  });
  k.addEventListener('pointerleave', () => { motor.imlec = null; motor.uyan(); });

  addEventListener('keydown', () => { if (studyo) studyo.yaziGeldi = performance.now(); }, true);
  addEventListener('beforeunload', (e) => {
    if (aktariyor()) e.preventDefault();
  });
}

const tusBul = (e) => YERLESIM.find((t) => t.el === e.target);

const renkleriSakla = () => depo.yaz(RENK_ANAHTARI, { tasarim, klavyedeki });

/* ---------- ekrandaki ışık ---------- */

function isigiAyarla() {
  motor.imlec = null;
  klavyemTuslari();
  if (muzik) {
    motor.parlaklik = 1;
    motor.yumusak = 0;
    motor.canli = true;
    motor.kaynak = () => muzik.renk.map((v) => v * muzik.parlaklik);
  } else if (!studyo && seciliSekme() === 'klavyem') {
    motor.parlaklik = 1;
    motor.yumusak = sakin.matches ? 0 : 70;
    motor.canli = false;
    motor.kaynak = klavyemRengi;
  } else if (studyo) {
    motor.parlaklik = 1;
    motor.yumusak = sakin.matches ? 0 : 90;
    motor.canli = true;
    motor.kaynak = (t) => RGB[gorunenRenk(t.n)];
  } else {
    const e = +$('efekt').value;
    const ayar = { renk: renktenHs($('renk').value), hiz: +$('hiz').value };
    // Tuş atarken ışık geri planda kalır, yazılar okunur.
    motor.parlaklik = ($('parlaklik').value / 103) * (isikSekmesinde() ? 1 : 0.5);
    motor.canli = isikSekmesinde() && !sakin.matches && e !== RENK_EFEKTI;
    motor.yumusak = e === RENK_EFEKTI ? 120 : 0;
    const { canli } = motor;
    motor.kaynak = e === RENK_EFEKTI
      ? (t) => RGB[klavyedeki[t.n] ?? 0]
      : (t, zaman) => efektRengi(e, t, canli ? zaman : 3000, ayar, canli ? basislar : []);
  }
  motor.uyan();
  izle();
}

function gorunenRenk(n) {
  if (studyo.asama === 'bas') return studyo.sayac.renk(n);
  return (studyo.asama === 'son' ? klavyedeki : tasarim)[n] ?? 0;
}

/* ---------- klavyedeki basışlar ---------- */

const aktariyor = () => studyo && !['sec', 'son'].includes(studyo.asama);
const izlemeli = () => studyo || isi.acik || testte() || (!muzik && isikSekmesinde() && basincaMi(+$('efekt').value));

async function izle() {
  if (izleniyor || !via?.durum || !izlemeli()) return;
  izleniyor = true;
  const v = via;
  let onceki = null;
  try {
    while (via === v && izlemeli()) {
      const basili = await v.basiliTuslar();
      if (via !== v) break;
      const yeni = onceki ? [...basili].filter((n) => !onceki.has(n)) : [];
      if (String([...basili]) !== String([...(onceki ?? [])])) basiliCiz(basili);
      onceki = basili;
      if (studyo?.asama === 'bas') studyo.sayac.guncelle(basili);
      if (yeni.length) basildi(yeni, basili);
      if (onceki) olc(basili, yeni);
      // Aktarırken hiçbir basış kaçmasın diye beklemeden okunur.
      if (aktariyor() || testte()) continue;
      await (isi.acik ? vurus() : new Promise(requestAnimationFrame));
    }
  } catch (e) {
    if (via === v) {
      // Kısa bir takılma aktarmayı bozmasın: kayıt sürerken stüdyo açık kalır ve yeniden okunur.
      const surmeli = aktariyor();
      if (surmeli || isi.acik) setTimeout(izle, surmeli ? 400 : 2000);
      if (surmeli || !isi.acik) hataBildir(e);
      if (studyo && !surmeli) studyoKapat();
    }
  } finally {
    basiliCiz(new Set());
    izleniyor = false;
  }
}

// Klavyede basılan tuş ekranda da aşağı iner.
function basiliCiz(basili) {
  for (const t of YERLESIM) t.el.classList.toggle('basik', basili.has(t.satir * 15 + t.sutun));
}

function basildi(yeni, basili) {
  const t = performance.now();
  while (basislar.length && t - basislar[0].t > 5000) basislar.shift();
  for (const n of yeni) {
    const k = ISIKLI.find((o) => o.n === n);
    if (k) basislar.push({ n, x: k.x, y: k.y, t });
  }
  motor.uyan();
  if (!studyo) return;

  if (yeni.includes(DUGME_YERI)) {
    if (studyo.asama === 'basla') {
      return kaydaGec(basili);
    }
    if (studyo.asama === 'bas') return bitir();
    if (studyo.asama === 'kapat') return kurtarmayiBitir();
  }
  const harf = yeni.find((n) => n !== DUGME_YERI && HARF.test(ad(via.durum.tuslar[n])));
  if (harf !== undefined && ['kurtar', 'basla', 'bas'].includes(studyo.asama)) kaydiAnla(t, harf);
  if (studyo.asama === 'kurtar') return;
  if (studyo.asama === 'bas') {
    for (const n of yeni) motor.vur(n, studyo.sayac.kalan(n) ? null : RGB[studyo.sayac.renk(n)]);
    studyoCiz();
  } else if (studyo.asama === 'sec' && !sakin.matches) {
    for (const n of yeni) motor.vur(n, RGB[studyo.renk]);
  }
}

/* ---------- boyama ---------- */

function boya(t) {
  if (!t) return;
  const n = t.satir * 15 + t.sutun, yeni = studyo.sil ? 0 : studyo.renk;
  if (n === DUGME_YERI || (tasarim[n] ?? 0) === yeni) return;
  if (yeni) tasarim[n] = yeni;
  else delete tasarim[n];
  motor.vur(n, yeni && !sakin.matches ? RGB[yeni] : null);
  renkleriSakla();
  studyoCiz();
}

function hazirUygula(duzen) {
  tasarim = { ...duzen };
  renkleriSakla();
  studyoCiz();
  if (sakin.matches) return motor.uyan();
  // Soldan sağa yanar.
  for (const { n, x } of ISIKLI) if (duzen[n]) setTimeout(() => studyo && motor.vur(n), x * 45);
}

function studyoAc(asama = 'sec') {
  studyo = { asama, yaziGeldi: 0, renk: 1, sil: false, sayac: null };
  katman = 0;
  secili = null;
  document.documentElement.classList.add('studyo');
  $('studyo-panel').hidden = false;
  $('klavye').inert = false;
  for (const id of ['dil', 'geri', 'profiller']) $(id).hidden = true;
  isigiAyarla();
  ciz();
  if (asama === 'sec' && !sakin.matches) RGB.slice(1).forEach((renk, i) => setTimeout(() => studyo && motor.dalga({ x: -1, y: 3.2 }, renk, 20), 120 + i * 85));
  if (asama === 'sec') $('ampuller').firstChild.focus({ preventScroll: true });
}

function studyoKapat() {
  studyo = null;
  motor.canli = false;
  motor.kaynak = () => [0, 0, 0];
  document.documentElement.classList.remove('studyo', 'aktariyor');
  $('studyo-panel').hidden = true;
  $('klavye').inert = isikSekmesinde();
  for (const t of YERLESIM) {
    t.el.classList.remove('isikli', 'sayili', 'cagiran');
    t.el.style.removeProperty('--isik');
  }
  if (!via) return;
  for (const id of ['dil', 'geri', 'profiller']) $(id).hidden = false;
  ciz();
  $('studyo-ac').focus({ preventScroll: true });
}

/* ---------- aktarma ---------- */

function asamaGec(asama) {
  studyo.asama = asama;
  isigiAyarla();
  ciz();
}

async function aktar() {
  const v = via, eskiEfekt = v.durum.isik.efekt;
  asamaGec('hazir');
  try {
    await isikBosalt();
    if (eskiEfekt !== RENK_EFEKTI) {
      await v.isikYaz('efekt', RENK_EFEKTI);
      await v.isikKaydet();
      if (v.durum.isik.efekt !== RENK_EFEKTI) throw new Error('Bu klavyenin yazılımında tuş tuş renk modu yok.');
    }
    const eski = v.durum.tuslar[DUGME_YERI];
    if (eski !== RENK_KAYDI) depo.yaz(DUGME_ANAHTARI, eski);
    await v.tusYaz(0, 0, DUGME_YERI, RENK_KAYDI, { gecmis: false });
    if (via !== v) return;
    studyo.efektDegisti = eskiEfekt !== RENK_EFEKTI;
    asamaGec('basla');
  } catch (e) {
    if (via !== v) return;
    hataBildir(e);
    asamaGec('sec');
  }
}

// Ayar düğmesine eski görevini verir. Klavye o an yanıt vermezse birkaç kez dener.
async function dugmeyiKurtar(v) {
  if (v.durum.tuslar[DUGME_YERI] !== RENK_KAYDI) return;
  const saklanan = depo.oku(DUGME_ANAHTARI, null), ilkHali = v.ilk.tuslar[DUGME_YERI];
  const eski = Number.isInteger(saklanan) ? saklanan : ilkHali !== RENK_KAYDI ? ilkHali : 0xa8;
  for (let deneme = 1; ; deneme++) {
    try {
      return await v.tusYaz(0, 0, DUGME_YERI, eski, { gecmis: false });
    } catch (e) {
      if (deneme === 3 || via !== v) throw e;
      await new Promise((r) => setTimeout(r, 400));
    }
  }
}

/* Kayıt yarıda kaldıysa düğmenin görevi hemen geri verilmez: kayıt sürüyorsa onu bitirecek tek tuş odur.
   Kaydın sürüp sürmediği klavyeden okunamaz ama anlaşılır: kayıtta basılan harf bilgisayara gelmez. */
const HARF = /^[A-ZÇĞİÖŞÜ]$/;

async function yarimKaydiKurtar(v) {
  if (v.durum.tuslar[DUGME_YERI] !== RENK_KAYDI) depo.yaz(KAYIT_ANAHTARI, null);
  if (!depo.oku(KAYIT_ANAHTARI, false)) return dugmeyiKurtar(v);
  studyoAc('kurtar');
}

// Aynı ipucu, bilgisayar yoğunken kaçan bir düğme basışını da ele verir ve ekranı klavyeyle eşitler.
function kaydiAnla(basildi, harf) {
  const { asama } = studyo;
  setTimeout(() => {
    if (studyo?.asama !== asama || !document.hasFocus()) return; // odak başka penceredeyse yazı buraya gelmez
    const yaziyor = studyo.yaziGeldi > basildi - 150;
    if (asama === 'kurtar') yaziyor ? kurtarmayiBitir() : asamaGec('kapat');
    else if (asama === 'basla' && !yaziyor) kaydaGec(new Set([harf])); // kayıt başlamış, bu basış da renk saydı
    else if (asama === 'bas' && yaziyor) bitir(harf); // kayıt çoktan bitmiş, bu basış renk değil
  }, 250);
}

function kaydaGec(basili) {
  studyo.sayac = new BoyaSayaci(tasarim, fnYeri());
  studyo.sayac.guncelle(basili);
  depo.yaz(KAYIT_ANAHTARI, true);
  asamaGec('bas');
}

async function kurtarmayiBitir() {
  const v = via;
  depo.yaz(KAYIT_ANAHTARI, null);
  asamaGec('hazir');
  try {
    await dugmeyiKurtar(v);
    if (via === v) bildir('Klavyen normale döndü. Renkleri yeniden aktarabilirsin.');
  } catch (e) {
    if (via === v) hataBildir(e);
  }
  if (via === v) asamaGec('sec');
}

async function vazgec() {
  const v = via;
  asamaGec('hazir');
  try {
    await dugmeyiKurtar(v);
    if (studyo.efektDegisti) await v.geriAl();
  } catch (e) {
    if (via === v) hataBildir(e);
  }
  if (via === v) asamaGec('sec');
}

async function bitir(sayilmayan) {
  const v = via, { sayac } = studyo;
  if (sayilmayan !== undefined) sayac.geriAl(sayilmayan);
  klavyedeki = {};
  for (const { n } of ISIKLI) if (sayac.renk(n)) klavyedeki[n] = sayac.renk(n);
  studyo.eksik = ISIKLI.filter(({ n }) => sayac.kalan(n)).length;
  renkleriSakla();
  depo.yaz(KAYIT_ANAHTARI, null);
  asamaGec('son');
  if (!sakin.matches) for (const { n, x, y } of ISIKLI) if (klavyedeki[n]) motor.dalga({ x, y }, RGB[klavyedeki[n]], 16);
  try {
    await dugmeyiKurtar(v);
  } catch (e) {
    if (via === v) hataBildir(e);
  }
}

/* ---------- çizim ---------- */

function studyoCiz() {
  const { asama, sayac } = studyo, toplam = toplamBasis();
  document.documentElement.classList.toggle('aktariyor', asama !== 'sec' && asama !== 'son');

  let kalanBasis = 0, kalanTus = 0;
  for (const { n, tus } of ISIKLI) {
    const no = gorunenRenk(n), kalan = asama === 'bas' ? sayac.kalan(n) : 0;
    if (kalan) { kalanBasis += kalan; kalanTus++; }
    tus.el.classList.toggle('isikli', no > 0);
    tus.el.classList.toggle('sayili', kalan > 0);
    tus.el.style.setProperty('--isik', TUS_RENKLERI[no].renk);
    tus.el.firstChild.textContent = kalan || kisaAd(via.durum.tuslar[n]);
    tus.el.firstChild.dataset.harf = kalan ? kisaAd(via.durum.tuslar[n]) : '';
    tus.el.setAttribute('aria-pressed', false);
    tus.el.setAttribute('aria-label', kalan
      ? T('{0} tuşu, {1} basış kaldı', ad(via.durum.tuslar[n]), kalan) : T('{0} tuşu, {1}', ad(via.durum.tuslar[n]), T(TUS_RENKLERI[no].ad)));
  }
  const bitti = asama === 'bas' && !kalanTus;
  YERLESIM.find((t) => t.satir === 0 && t.sutun === DUGME_YERI).el.classList.toggle('cagiran', asama === 'basla' || asama === 'kapat' || bitti);

  const [baslik, metin, ...degerler] = {
    sec: ['Işıkla boya', 'Renk seç, tuşlara tıkla ya da basılı tutup sürükle. Bir tuşa aynı renkle yeniden tıklarsan söner.'],
    hazir: ['Klavye hazırlanıyor', 'Bir saniye.'],
    basla: ['Klavyedeki ayar düğmesine bas', 'Klavyenin sağ üstündeki yuvarlak düğme. Tüm ışıklar söner, klavyedeki eski tuş renkleri silinir.'],
    bas: bitti
      ? ['Hepsi tamam, ayar düğmesine bir kez daha bas', 'Renkler klavyeye kaydedilir ve tuşlar yeniden yazı yazar.']
      : ['Ekranda beyaz görünen tuşlara, klavyende üstlerindeki sayı kadar bas', '{0} tuş, {1} basış kaldı. Köşedeki küçük işaret hangi tuş olduğunu gösterir. Klavye bu sırada yazmaz. İstediğin an bitirmek için klavyenin sağ üstündeki yuvarlak düğmeye bas; o ana kadarki renkler kaydedilir.', kalanTus, kalanBasis],
    kurtar: ['Klavyende bir harfe bas', 'Son aktarma yarıda kalmış. Klavyenin yazıp yazmadığına bakıp düzelteceğim.'],
    kapat: ['Ayar düğmesine bir kez bas', 'Klavye hâlâ renk kaydında, bu yüzden yazmıyor. Düğme kaydı bitirir.'],
    son: studyo.eksik
      ? ['Yarım kaydedildi', '{0} tuş istediğin renkte değil. Aynı düzeni yeniden aktarabilirsin.', studyo.eksik]
      : ['Renkler klavyende', 'Uygulama kapalıyken de kalır. Klavyen ekrandan farklı görünüyorsa yeniden aktar.'],
  }[asama];
  const aciklama = T(metin, ...degerler) + (asama === 'sec' && toplam ? ' ' + T('Aktarırken renkleri klavyendeki tuşlara basarak kaydedersin: boyadığın her tuşa, renginin altındaki sayı kadar bas. Toplam {0} basış.', toplam) : '');
  if ($('studyo-baslik').textContent !== T(baslik)) $('studyo-baslik').textContent = T(baslik);
  if ($('studyo-metin').textContent !== aciklama) $('studyo-metin').textContent = aciklama;

  $('ampuller').hidden = $('hazirlar').hidden = asama !== 'sec';
  [...$('ampuller').children].forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === studyo.renk));
  $('aktar').hidden = asama !== 'sec' && asama !== 'son';
  $('aktar').textContent = T(asama === 'son' ? 'Boyamaya dön' : 'Klavyeye aktar');
  $('aktar').disabled = asama === 'sec' && !toplam;
  $('studyo-cik').hidden = !['sec', 'basla', 'son'].includes(asama);
  $('studyo-cik').textContent = T({ basla: 'Vazgeç', son: 'Bitir' }[asama] ?? 'Çık');
}
