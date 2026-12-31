'use strict';
// Tuşlar sekmesindeki "Kısayol" ve "Makro" grupları ile adlı profiller.

// Tarayıcıda saklanan küçük veriler; demo gerçek kayıtlara dokunmaz.
const depo = {
  oku(ad, yoksa) {
    try { return JSON.parse(localStorage.getItem((DEMO ? 'demo-' : '') + ad)) ?? yoksa; } catch { return yoksa; }
  },
  yaz(ad, deger) {
    try {
      if (deger === null) localStorage.removeItem((DEMO ? 'demo-' : '') + ad);
      else localStorage.setItem((DEMO ? 'demo-' : '') + ad, JSON.stringify(deger));
      return true;
    } catch { return false; }
  },
};
const PROFIL_ANAHTARI = 'm1v5-profiller';
const OZEL_GRUPLAR = { Kısayol: kisayolCiz, 'Hazır metin': makroCiz };
const el = (ad, ozellik = {}, ...cocuk) => {
  const e = Object.assign(document.createElement(ad), ozellik);
  e.append(...cocuk);
  return e;
};

/* ---------- kısayol ---------- */

let kisayol = { mod: new Set(['Ctrl']), kod: null };

function gorevKur() {
  for (const isim of Object.keys(OZEL_GRUPLAR))
    $('gruplar').append(el('button', { textContent: T(isim), onclick: () => { grup = isim; $('ara').value = ''; ciz(); } }));
  for (const mod of Object.keys(DEGISTIRICILER))
    $('kisayol-mod').append(el('button', {
      textContent: mod,
      onclick: () => { kisayol.mod.has(mod) ? kisayol.mod.delete(mod) : kisayol.mod.add(mod); kisayolCiz(seciliKod()); },
    }));

  $('kisayol-tus').onkeydown = (e) => {
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) return; // sayfada gezinme bozulmasın
    e.preventDefault();
    e.stopPropagation();
    const kod = tusKodu(e.code);
    if (kod === null) return;
    const basili = [['Ctrl', e.ctrlKey], ['Shift', e.shiftKey], ['Alt', e.altKey], ['Win', e.metaKey]].filter(([, b]) => b).map(([a]) => a);
    if (basili.length) kisayol.mod = new Set(basili);
    kisayol.kod = kod;
    kisayolCiz(seciliKod());
  };
  $('kisayol-ata').onclick = () => ata(kisayolKodu([...kisayol.mod], kisayol.kod));
  $('makro-ata').onclick = () => makroAta($('makro-metin').value);
  $('makro-metin').oninput = () => { $('makro-ata').disabled = !$('makro-metin').value; };
  $('profil-formu').onsubmit = (e) => { e.preventDefault(); profilKaydet($('profil-adi').value.trim()); };
  profilleriCiz();
}

function kisayolCiz(kod) {
  for (const b of $('kisayol-mod').children) b.setAttribute('aria-pressed', kisayol.mod.has(b.textContent));
  $('kisayol-tus').value = kisayol.kod ? ad(kisayol.kod) : '';
  $('kisayol-ata').disabled = !kisayol.kod || !kisayol.mod.size;
  $('gorevler').replaceChildren(...HAZIR_KISAYOLLAR.map((h) => kisayolDugmesi(h, kod)));
}

function kisayolDugmesi([isim, k], kod) {
  const b = el('button', { className: 'gorev', onclick: () => ata(k) }, T(isim), el('small', { textContent: ad(k) }));
  b.dataset.kod = k;
  b.setAttribute('aria-pressed', k === kod);
  return b;
}

const kisayolAra = (aranan) => HAZIR_KISAYOLLAR.filter(([isim]) => sade(T(isim)).includes(sade(aranan)));

/* ---------- makro ---------- */

const makroMetni = (bayt) => {
  const m = makroOku(bayt);
  return m === null ? T('Başka programın makrosu') : m.replace(/\n/g, ' ⏎ ');
};

// "Makro 2" yerine içeriğini de gösterir.
function gorevAdi(kod) {
  const no = kod - 0x7700;
  if (no < 0 || no > 15) return ad(kod);
  const bayt = makroBol(via.durum.makro)[no];
  return bayt.length ? `${ad(kod)}, "${makroMetni(bayt)}"` : T('{0}, boş', ad(kod));
}

function makroCiz(kod) {
  $('makro-ata').disabled = !$('makro-metin').value;
  const satirlar = makroBol(via.durum.makro).flatMap((bayt, no) => {
    if (!bayt.length) return [];
    const b = el('button', { className: 'gorev', onclick: () => ata(0x7700 + no) }, makroMetni(bayt), el('small', { textContent: T('Metin {0}', no + 1) }));
    b.setAttribute('aria-pressed', kod === 0x7700 + no);
    const sil = el('button', { className: 'dugme', textContent: T('Sil'), onclick: () => makroSil(no) });
    sil.setAttribute('aria-label', T('Metin {0} sil', no + 1));
    return [el('div', { className: 'makro-satir' }, b, sil)];
  });
  $('gorevler').replaceChildren(...(satirlar.length ? satirlar : [el('p', { className: 'bos', textContent: T('Henüz hazır metin yok. Yukarıya metni yaz, seçili tuşa ata.') })]));
}

function makroAta(metin) {
  if (!fnOnayi()) return;
  const t = secili, k = katman, h = hareket;
  yap(async () => {
    const bayt = makroDerle(metin);
    let no, yeniMi = false;
    await via.makroYaz((bellek) => {
      const yuvalar = makroBol(bellek);
      no = yuvalar.findIndex((y) => String(y) === String(bayt));
      if (no < 0) {
        // Boş ama bir tuşa atanmış yuva, o tuşu da değiştirirdi; önce hiç kullanılmayan aranır.
        const bos = yuvalar.flatMap((y, i) => (y.length ? [] : [i]));
        no = bos.find((i) => ![...via.durum.tuslar, ...via.durum.dugme.flat()].includes(0x7700 + i)) ?? bos[0] ?? -1;
        if (no < 0) throw new Error('16 hazır metin yeri de dolu. Kullanmadığın birini sil.');
        yuvalar[no] = bayt;
        yeniMi = true;
      }
      return makroBirlestir(yuvalar);
    });
    await tusaYaz(t, k, h, 0x7700 + no, yeniMi ? 'birlestir' : true);
    $('makro-metin').value = '';
  });
}

const makroSil = (no) => yap(() => via.makroYaz((bellek) => {
  const yuvalar = makroBol(bellek);
  yuvalar[no] = [];
  return makroBirlestir(yuvalar);
}), 'Hazır metin silindi. Vazgeçersen Geri al.');

/* ---------- adlı profiller ---------- */

const profiller = () => [depo.oku(PROFIL_ANAHTARI, [])].flat().filter((p) => typeof p?.ad === 'string' && profilGecerli(p.profil));

// Parlaklık karşılaştırılmaz: klavye onu yuvarladığı için kaydedilenle birebir tutmayabilir.
const ayniAyar = (a, b) => ['tuslar', 'dugme', 'makro'].every((k) => JSON.stringify(a[k] ?? []) === JSON.stringify(b[k] ?? [])) &&
  ['efekt', 'hiz', 'renk'].every((k) => String(a.isik[k]) === String(b.isik[k]));

function profilleriCiz() {
  $('profil-listesi').replaceChildren(...profiller().map(({ ad: isim, profil }) => {
    const yuklu = via?.durum && ayniAyar(profil, via.durum);
    const sil = el('button', { className: 'profil-sil', textContent: T('Sil'), onclick: () => profilSil(isim) });
    sil.setAttribute('aria-label', T('{0} profilini sil', isim));
    return el('div', { className: 'profil-satir' + (yuklu ? ' yuklu' : '') }, el('button', {
      textContent: yuklu ? T('{0} · yüklü', isim) : isim,
      onclick: (e) => {
        menudenSec(e);
        yap(async () => { await isikBosalt(); await via.profilYukle(profil); }, T('"{0}" yüklendi. Vazgeçersen Geri al.', isim));
      },
    }), sil);
  }));
}

function profilKaydet(isim) {
  if (!isim) return $('profil-adi').focus();
  yap(async () => {
    await isikBosalt();
    await dugmeyiKurtar(via);
    const profil = await via.yedekle();
    const yeni = [...profiller().filter((p) => p.ad !== isim), { ad: isim, profil }].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    if (!depo.yaz(PROFIL_ANAHTARI, yeni)) throw new Error('Tarayıcı profili saklayamadı. Dosyaya kaydetmeyi dene.');
    $('profil-adi').value = '';
    profilleriCiz();
  }, T('"{0}" kaydedildi.', isim));
}

function profilSil(isim) {
  if (!confirm(T('"{0}" profili silinsin mi? Klavyedeki ayarlar değişmez.', isim))) return;
  depo.yaz(PROFIL_ANAHTARI, profiller().filter((p) => p.ad !== isim));
  profilleriCiz();
  $('profil-adi').focus();
}
