'use strict';
// Klavyem sekmesi: tuş testi, ısı haritası ve Fn rehberi.
const ISI_ANAHTARI = 'm1v5-isi';
let klavyemGorunum = 'test'; // test | isi | rehber
const test = new TusTesti();
let isi = { acik: false, sayilar: {}, baslangic: null }, isiKayit = 0;

const seciliSekme = () => sekmeler.find((s) => s.getAttribute('aria-selected') === 'true').id.slice(6);
const testte = () => !studyo && !muzik && seciliSekme() === 'klavyem' && klavyemGorunum === 'test';
const tusAdi = (n) => (n === DUGME_YERI ? T('Ayar düğmesi') : ad(ilk.tuslar[n]));

// Sayfa arka plandayken tarayıcı zamanlayıcıları saniyede bire düşürür; işçiden gelen vuruşlar düşmez.
const vurus = (() => {
  const bekleyen = [];
  let isci;
  const ver = () => { for (const f of bekleyen.splice(0)) f(); if (!bekleyen.length) isci?.postMessage(0); };
  return () => new Promise((f) => {
    bekleyen.push(f);
    try {
      isci ??= new Worker(URL.createObjectURL(new Blob(['let z;onmessage=(e)=>{clearInterval(z);if(e.data)z=setInterval(()=>postMessage(0),e.data)}'])));
      isci.onmessage = ver;
      if (bekleyen.length === 1) isci.postMessage(8);
    } catch {
      setTimeout(ver, 8);
    }
  });
})();

function klavyemKur() {
  const o = depo.oku(ISI_ANAHTARI, null);
  if (o && typeof o === 'object') {
    const sayilar = Object.entries(o.sayilar ?? {}).filter(([n, s]) => YERLESIM.some((t) => t.satir * 15 + t.sutun === +n) && Number.isInteger(s) && s > 0);
    isi = { acik: o.acik === true, sayilar: Object.fromEntries(sayilar), baslangic: Date.parse(o.baslangic) ? o.baslangic : null };
  }
  for (const b of $('klavyem-gorunum').children) b.onclick = () => { klavyemGorunum = b.dataset.gorunum; test.sifirla(); klavyemCiz(); isigiAyarla(); };
  $('test-bastan').onclick = () => { test.sifirla(); klavyemCiz(); motor.uyan(); };
  $('isi-ac').onclick = () => {
    isi.acik = !isi.acik;
    isi.baslangic ??= new Date().toISOString();
    isiSakla();
    klavyemCiz();
    izle();
  };
  $('isi-sil').onclick = () => {
    if (!confirm(T('Tüm basış sayıları sıfırlansın mı?'))) return;
    isi = { acik: isi.acik, sayilar: {}, baslangic: new Date().toISOString() };
    isiSakla();
    klavyemCiz();
    motor.uyan();
  };
  $('yazdir').onclick = () => print();
  addEventListener('pagehide', isiSakla);
  // Test sırasında basılan tuşlar sayfayı yenilemesin, kaydırmasın.
  // Klavyeyle gezen biri burada kalmasın diye art arda iki Esc testten çıkarır.
  let sonEsc = -Infinity;
  addEventListener('keydown', (e) => {
    if (!via || !testte() || e.target.closest?.('#profiller')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.key !== 'Escape' || e.repeat) return void (sonEsc = -Infinity);
    if (e.timeStamp - sonEsc < 1000) { sekmeSec(sekmeler[0]); sekmeler[0].focus(); }
    sonEsc = e.timeStamp;
  }, true);
}

function isiSakla() {
  isiKayit = performance.now();
  depo.yaz(ISI_ANAHTARI, isi);
}

// izle() her okumada çağırır.
function olc(basili, yeni) {
  if (testte()) {
    const once = test.denenen + test.supheli.length;
    test.guncelle(basili, performance.now());
    if (yeni.length || once !== test.denenen + test.supheli.length) klavyemCiz();
    else klavyemTuslari();
    motor.uyan();
  }
  if (isi.acik && yeni.length && !testte() && !studyo) {
    for (const n of yeni) isi.sayilar[n] = (isi.sayilar[n] ?? 0) + 1;
    if (performance.now() - isiKayit > 5000) isiSakla();
    if (seciliSekme() === 'klavyem') klavyemCiz();
  }
}

function klavyemRengi(t) {
  if (klavyemGorunum === 'test') {
    if (test.basili.has(t.n)) return [1, 1, 1];
    if (test.supheli.includes(t.n)) return [1, 0.1, 0.05];
    return test.basis(t.n) ? [0.05, 0.55, 0.2] : [0, 0, 0];
  }
  if (klavyemGorunum === 'isi') return isiRengi(isi.sayilar[t.n], Math.max(1, ...Object.values(isi.sayilar)));
  return via.durum.tuslar[90 + t.n] === 1 ? [0, 0, 0] : [1, 0.45, 0.1];
}

// Işık taşıp komşu tuşu da renklendirir; asıl bilgi tuşun kendi yüzeyindedir.
function klavyemTuslari() {
  const acik = !studyo && !muzik && seciliSekme() === 'klavyem' && via?.durum;
  for (const t of ISIKLI) {
    const c = acik ? klavyemRengi(t) : [0, 0, 0], { el: e } = t.tus, var_ = Math.max(...c) > 0.02;
    e.classList.toggle('durumlu', var_);
    e.classList.toggle('parlak', acik && klavyemGorunum === 'test' && test.basili.has(t.n)); // beyaz yüzeyde koyu harf
    if (var_) e.style.setProperty('--isik', `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`);
    e.style.setProperty('--yogunluk', klavyemGorunum === 'test' && (test.supheli.includes(t.n) || test.basili.has(t.n)) ? '88%' : '52%');
  }
}

function klavyemCiz() {
  klavyemTuslari();
  for (const b of $('klavyem-gorunum').children) b.setAttribute('aria-pressed', b.dataset.gorunum === klavyemGorunum);
  for (const g of ['test', 'isi', 'rehber']) $(`gorunum-${g}`).hidden = g !== klavyemGorunum;
  if (!via?.durum) return;

  if (klavyemGorunum === 'test') {
    const kalan = YERLESIM.length - test.denenen, { supheli } = test;
    $('test-baslik').textContent = !test.denenen ? T('Her tuşa bir kez bas') : kalan ? T('{0} tuş kaldı', kalan) : T('Bütün tuşlar çalışıyor');
    $('test-metin').textContent = supheli.length
      ? T('Tek basışta iki kez algılanan: {0}. Bir daha dene; tekrarlarsa tuş anahtarını (switch) değiştir.', supheli.map(tusAdi).join(', '))
      : T("Bastığın tuş burada yanar, denenen tuşlar yeşil kalır. Tek basışta iki kez algılanan olursa kırmızı olur. Çıkmak için Esc'ye iki kez bas.");
  } else if (klavyemGorunum === 'isi') {
    const sirali = Object.entries(isi.sayilar).sort((a, b) => b[1] - a[1]), toplam = sirali.reduce((a, [, s]) => a + s, 0);
    $('isi-baslik').textContent = toplam ? T('{0} basış', toplam.toLocaleString(dil.yerel)) : T('Henüz sayım yok');
    $('isi-metin').textContent = toplam
      ? T('En çok: {0}.', sirali.slice(0, 5).map(([n, s]) => `${tusAdi(+n)} (${s.toLocaleString(dil.yerel)})`).join(', ')) +
        (isi.baslangic ? ' ' + T('{0} tarihinden beri.', new Date(isi.baslangic).toLocaleDateString(dil.yerel, { dateStyle: dil.kod === 'tr' ? 'long' : 'medium' })) : '')
      : T('Saymayı başlat, klavyeni her zamanki gibi kullan. Çok bastığın tuşlar burada ısınır.');
    $('isi-ac').textContent = T(isi.acik ? 'Saymayı durdur' : 'Saymayı başlat');
    $('isi-sil').disabled = !toplam;
  } else {
    const { tuslar, dugme } = via.durum;
    const satirlar = YERLESIM.map((t) => t.satir * 15 + t.sutun).filter((n) => tuslar[90 + n] > 1).map((n) => [tusAdi(n), tuslar[90 + n]]);
    dugme[1].forEach((kod, i) => { if (kod > 1 && kod !== dugme[0][i]) satirlar.push([T(i ? 'Düğmeyi sağa çevir' : 'Düğmeyi sola çevir'), kod]); });
    $('rehber-liste').replaceChildren(...satirlar.map(([tus, kod]) =>
      el('div', {}, el('dt', {}, el('kbd', { textContent: 'Fn' }), ' + ', el('kbd', { textContent: tus })), el('dd', { textContent: gorevAdi(kod) }))));
  }
}
