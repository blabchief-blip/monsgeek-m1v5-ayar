const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// MonsGeek'in VIA tanımı depoya konmadı. İndirip bu adla buraya koyarsan iki test onunla da karşılaştırır.
const RESMI = __dirname + '/M1-V5-ANSI-VIA.json';
const resmiYoksa = { skip: !fs.existsSync(RESMI) && 'M1-V5-ANSI-VIA.json yok' };
require('./dil.js');
require('./sahte.js');
require('./via.js');
require('./veri.js');
require('./isik.js');
require('./kisayol.js');
require('./olcum.js');

const kur = async (yedekli = true) => {
  const k = new SahteKlavye();
  const via = new Via(k, { timeout: 60 });
  if (yedekli) await via.yedekle();
  return { k, via };
};

test('yedekten önce yazma reddedilir', async () => {
  const { k, via } = await kur(false);
  await assert.rejects(via.tusYaz(0, 3, 0, 0x29), /yedek/i);
  await assert.rejects(via.dugmeYaz(0, true, 0xa9), /yedek/i);
  await assert.rejects(via.isikYaz('parlaklik', 10), /yedek/i);
  await assert.rejects(via.profilYukle({}), /yedek/i);
  assert.equal(k.yazmaSayisi, 0);
});

test('yedek klavyedeki her değeri okur', async () => {
  const { k, via } = await kur(false);
  const y = await via.yedekle();
  assert.deepEqual(y.tuslar, k.tuslar);
  assert.equal(y.tuslar.length, 450);
  assert.deepEqual(y.dugme, k.dugmeler);
  assert.deepEqual(y.isik, { parlaklik: 255, efekt: 13, hiz: 204, renk: [0, 0] });
  assert.equal(y.kimlik, '342D:E4C5');
});

test('tuş yazılır, doğrulanır, geri alınır', async () => {
  const { k, via } = await kur();
  await via.tusYaz(0, 3, 0, 0x29);
  assert.equal(k.tus(0, 3, 0), 0x29);
  assert.equal(await via.geriAl(), true);
  assert.equal(k.tus(0, 3, 0), 0x39);
});

test('art arda değişiklikler ters sırayla döner', async () => {
  const { k, via } = await kur();
  await Promise.all([via.tusYaz(0, 3, 0, 0x29), via.tusYaz(0, 3, 0, 0x04)]);
  assert.equal(k.tus(0, 3, 0), 0x04);
  await via.geriAl();
  assert.equal(k.tus(0, 3, 0), 0x29);
  await via.geriAl();
  assert.equal(k.tus(0, 3, 0), 0x39);
  assert.equal(await via.geriAl(), false);
});

test('ayar düğmesi yazılır ve geri alınır', async () => {
  const { k, via } = await kur();
  await via.dugmeYaz(0, true, 0x4e);
  assert.deepEqual(k.dugmeler[0], [0xaa, 0x4e]);
  await via.geriAl();
  assert.deepEqual(k.dugmeler[0], [0xaa, 0xa9]);
});

test('bootloader ve bellek silme yeni tuşa yazılamaz', async () => {
  const { k, via } = await kur();
  await assert.rejects(via.tusYaz(0, 0, 0, 0x7c00), /izin/i);
  await assert.rejects(via.tusYaz(0, 0, 0, 0x7c03), /izin/i);
  await assert.rejects(via.dugmeYaz(0, false, 0x7c03), /izin/i);
  assert.equal(k.yazmaSayisi, 0);
});

test('fabrikadaki bellek silme kısayolu kapatılıp geri alınabilir', async () => {
  const { k, via } = await kur();
  await via.tusYaz(1, 1, 0, 0);
  assert.equal(k.tus(1, 1, 0), 0);
  await via.geriAl();
  assert.equal(k.tus(1, 1, 0), 0x7c03);
});

test('yabancı yanıt yok sayılır', async () => {
  const { k, via } = await kur();
  k.yabanciYanit = true;
  await via.tusYaz(0, 3, 0, 0x29);
  assert.equal(k.tus(0, 3, 0), 0x29);
});

test('yanıt vermeyen klavye hataya düşer, değişmiş sayılmaz', async () => {
  const { k, via } = await kur();
  k.sessiz = true;
  await assert.rejects(via.tusYaz(0, 3, 0, 0x29), /yanıt vermedi/i);
  assert.equal(via.durum.tuslar[45], 0x39);
  k.sessiz = false;
  assert.equal(await via.geriAl(), false);
});

test('kapatılınca bekleyen istek hemen hata verir', async () => {
  const k = new SahteKlavye();
  const via = new Via(k, { timeout: 60000 });
  k.sessiz = true;
  const i = via.istek([1]);
  via.kapat();
  await assert.rejects(i, /bağlantı/i);
  await assert.rejects(via.istek([1]), /bağlantı/i);
});

test('klavyede tutmayan yazma hata verir', async () => {
  const { k, via } = await kur();
  k.yazmaYut = true;
  await assert.rejects(via.tusYaz(0, 3, 0, 0x29), /doğrulanamadı/i);
  assert.equal(via.durum.tuslar[45], 0x39);
});

test('desteklenmeyen komut hata verir', async () => {
  const { via } = await kur();
  await assert.rejects(via.istek([0x77]), /desteklemiyor/i);
});

test('geçersiz profil tek bayt yazmadan reddedilir', async () => {
  const { k, via } = await kur();
  const g = structuredClone(via.durum);
  const bozuk = [
    null, {}, 'x', { surum: 1, kimlik: '0000:0000' },
    { ...g, surum: 2 },
    { ...g, tuslar: [1] },
    { ...g, tuslar: Array(450).fill(0x7c00) },
    { ...g, tuslar: g.tuslar.with(3, 70000) },
    { ...g, tuslar: g.tuslar.with(3, '41') },
    { ...g, dugme: [[1, 2]] },
    { ...g, dugme: [[0x7c00, 1], [1, 1], [1, 1], [1, 1], [1, 1]] },
    { ...g, isik: { ...g.isik, efekt: 46 } },
    { ...g, isik: { ...g.isik, renk: [0] } },
    { ...g, isik: undefined },
  ];
  for (const p of bozuk) await assert.rejects(via.profilYukle(p), /profil/i);
  assert.equal(k.yazmaSayisi, 0);
});

test('profil yalnızca farkları yazar ve tek adımda geri alınır', async () => {
  const { k, via } = await kur();
  const p = structuredClone(via.durum);
  p.tuslar[45] = 0x29;
  p.tuslar[46] = 0x05;
  await via.profilYukle(p);
  assert.equal(k.yazmaSayisi, 2);
  assert.equal(k.tus(0, 3, 0), 0x29);
  await via.geriAl();
  assert.equal(k.tus(0, 3, 0), 0x39);
  assert.equal(k.tus(0, 3, 1), 0x04);
});

test('yarıda kalan profil geri alınabilir', async () => {
  const { k, via } = await kur();
  const p = structuredClone(via.durum);
  p.tuslar[45] = 0x29;
  p.tuslar[46] = 0x05;
  const asil = k.sendReport.bind(k);
  k.sendReport = (id, v) => {
    if (v[0] === 5 && v[3] === 1) k.sessiz = true;
    return asil(id, v);
  };
  await assert.rejects(via.profilYukle(p), /yanıt vermedi/i);
  k.sendReport = asil;
  k.sessiz = false;
  assert.equal(await via.geriAl(), true);
  assert.equal(k.tus(0, 3, 0), 0x39);
});

test('hızlı sürükleme: son değer kazanır, bir kez kaydedilir, tek adımda döner', async () => {
  const { k, via } = await kur();
  for (let i = 1; i <= 50; i++) via.isikYaz('parlaklik', i);
  await via.isikKaydet();
  assert.deepEqual(k.isik[1], [50]);
  assert.deepEqual(k.kayitliIsik[1], [50]);
  assert.equal(k.kayitSayisi, 1);
  assert.ok(k.yazmaSayisi < 10, `ara değerler birikti: ${k.yazmaSayisi}`);
  await via.geriAl();
  assert.deepEqual(k.kayitliIsik[1], [255]);
});

test('ışık hatası sonraki işlemi kilitlemez', async () => {
  const { k, via } = await kur();
  k.sessiz = true;
  await assert.rejects(via.isikYaz('hiz', 3), /yanıt vermedi/i);
  k.sessiz = false;
  await via.isikYaz('hiz', 4);
  await via.isikKaydet();
  assert.deepEqual(k.kayitliIsik[3], [4]);
});

test('yerleşim resmi dosyadaki her tuşu bir kez içerir', resmiYoksa, () => {
  const j = require('./M1-V5-ANSI-VIA.json');
  const beklenen = j.layouts.keymap.flat().filter((x) => typeof x === 'string').map((x) => x.split('\n')[0]);
  assert.deepEqual(YERLESIM.map((t) => `${t.satir},${t.sutun}`).sort(), beklenen.sort());
});

test('yerleşimde 82 tuş ve düğme var, hiçbiri çakışmaz', () => {
  assert.equal(new Set(YERLESIM.map((t) => t.satir * 15 + t.sutun)).size, 83);
  assert.equal(EFEKTLER.length, 46);
  for (const a of YERLESIM)
    for (const b of YERLESIM)
      if (a !== b)
        assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + 1 <= b.y || b.y + 1 <= a.y, 'tuşlar çakışıyor');
});

test('tuş adları Türkçe Q ve anlaşılır', () => {
  const beklenen = {
    0x33: 'Ş', 0x34: 'İ', 0x0c: 'I', 0x2f: 'Ğ', 0x30: 'Ü', 0x36: 'Ö', 0x37: 'Ç', 0x35: '"', 0x31: ',', 0x38: '.',
    0x2d: '*', 0x2e: '-', 0x64: '< > |', 0x1e: '1', 0x27: '0', 0x3a: 'F1', 0x45: 'F12', 0x5221: 'Fn', 0x0000: 'Kapalı',
    0x0001: 'Normal ile aynı', 0xa9: 'Sesi aç', 0x7e55: '0x7E55',
  };
  for (const [kod, isim] of Object.entries(beklenen)) assert.equal(ad(+kod), isim);
});

test('görev listesi güvenli, adlı ve tekrarsız', () => {
  const kodlar = GRUPLAR.flatMap((g) => g.kodlar);
  assert.deepEqual(GRUPLAR.map((g) => g.ad), ['Harf / Rakam', 'Türkçe', 'Medya / Işık', 'Fare', 'Sistem', 'Devre dışı']);
  assert.ok(!kodlar.includes(0x7c00) && !kodlar.includes(0x7c03));
  for (const g of GRUPLAR) assert.equal(new Set(g.kodlar).size, g.kodlar.length);
  for (const k of kodlar) assert.ok(!ad(k).startsWith('0x'), `adsız görev ${k.toString(16)}`);
});

test('arama Türkçe harf ve büyük/küçük ayırmaz', () => {
  assert.ok(ara('sesi ac').includes(0xa9));
  assert.ok(ara('SESİ AÇ').includes(0xa9));
  assert.ok(ara('ş').includes(0x33));
  assert.deepEqual(ara('yokboyleseygorev'), []);
});

test('efektler resmi dosyayla aynı numaralarda', resmiYoksa, () => {
  const j = require('./M1-V5-ANSI-VIA.json');
  const resmi = j.menus[0].content[0].content[1].options.map((o) => o[1]);
  assert.deepEqual(EFEKTLER.map((e) => e[1]), resmi);
  assert.equal(new Set(EFEKTLER.map((e) => e[0])).size, 46);
});

test('renk dönüşümü gidip gelir', () => {
  assert.deepEqual(renktenHs('#ff0000'), [0, 255]);
  assert.deepEqual(renktenHs('#ffffff'), [0, 0]);
  assert.equal(hsdenRenk([0, 255]), '#ff0000');
  assert.equal(hsdenRenk([85, 255]), '#00ff00');
  for (const hs of [[20, 200], [128, 90], [240, 255]]) {
    const [h, s] = renktenHs(hsdenRenk(hs));
    assert.ok(Math.abs(h - hs[0]) <= 1 && Math.abs(s - hs[1]) <= 1);
  }
});

test('klavye parlaklığı yuvarlasa da geri al ışığı kısmaz', async () => {
  const { k, via } = await kur();
  k.yuvarla = true;
  via.isikYaz('parlaklik', 200);
  await via.isikKaydet();
  assert.equal(via.durum.isik.parlaklik, 198);
  for (let i = 0; i < 5; i++) {
    via.isikYaz('parlaklik', 60);
    await via.isikKaydet();
    await via.geriAl();
    assert.deepEqual(k.kayitliIsik[1], [198]);
  }
});

test('klavye dışarıdan değişmişse ilk yedeğe dönüş gerçekten yazar', async () => {
  const { k, via } = await kur();
  k.tuslar[45] = 0x29;
  k.dugmeler[0][1] = 0x4e;
  k.isik[2] = [5];
  await via.profilYukle(via.ilk);
  assert.equal(k.tus(0, 3, 0), 0x39);
  assert.equal(k.dugmeler[0][1], 0xa9);
  assert.deepEqual(k.kayitliIsik[2], [13]);
});

test('geri al dışarıda yapılan başka değişikliğe dokunmaz', async () => {
  const { k, via } = await kur();
  await via.tusYaz(0, 3, 0, 0x29);
  k.isik[1] = [90];
  k.tuslar[46] = 0x05;
  await via.geriAl();
  assert.equal(k.tus(0, 3, 0), 0x39);
  assert.equal(k.tus(0, 3, 1), 0x05);
  assert.deepEqual(k.isik[1], [90]);
});

test('yazma ulaşıp yanıtı kaybolursa geri alınabilir ve yeniden atanabilir', async () => {
  const { k, via } = await kur();
  const asil = k.sendReport.bind(k);
  let yazildi = false;
  k.sendReport = (id, v) => {
    if (yazildi) k.sessiz = true;
    if (v[0] === 5) yazildi = true;
    return asil(id, v);
  };
  await assert.rejects(via.tusYaz(0, 3, 0, 0x29), /yanıt vermedi/i);
  k.sendReport = asil;
  k.sessiz = false;
  assert.equal(k.tus(0, 3, 0), 0x29);
  assert.equal(await via.geriAl(), true);
  assert.equal(k.tus(0, 3, 0), 0x39);
});

test('klavyede önceden bulunan tehlikeli görev kendi yedeğini geçersiz kılmaz', async () => {
  const { k, via } = await kur(false);
  k.tuslar[20] = 0x7c00;
  const y = await via.yedekle();
  assert.equal(profilGecerli(y), true);
  await via.tusYaz(0, 1, 5, 0x22);
  await via.profilYukle(y);
  assert.equal(k.tus(0, 1, 5), 0x7c00);
  await assert.rejects(via.tusYaz(0, 0, 0, 0x7c00), /izin/i);
});

test('geri alma geçmişi yeniden bağlanınca sürer', async () => {
  const k = new SahteKlavye();
  const gecmis = [];
  const bir = new Via(k, { timeout: 60, gecmis });
  await bir.yedekle();
  await bir.tusYaz(0, 3, 0, 0x29);
  bir.kapat();
  const iki = new Via(k, { timeout: 60, gecmis });
  await iki.yedekle();
  assert.equal(iki.geriAlinabilir, true);
  await iki.geriAl();
  assert.equal(k.tus(0, 3, 0), 0x39);
});

test('sıradaki ışık kaydı ile geri al birbirini geçmez', async () => {
  const { k, via } = await kur();
  const p = structuredClone(via.durum);
  p.tuslar[45] = 0x29;
  via.profilYukle(p);
  via.isikYaz('hiz', 9);
  via.isikKaydet();
  await via.geriAl();
  assert.deepEqual(k.kayitliIsik[3], [204]);
  assert.equal(k.tus(0, 3, 0), 0x29);
});

test('yanıt yoksa çözüm de söylenir', async () => {
  const { k, via } = await kur();
  k.sessiz = true;
  await assert.rejects(via.istek([1]), /Caps Lock altındaki anahtarı ortaya al, Fn\+U/);
});

test('parlaklık adımları klavyenin yuvarlamasından sonra aynı kalır', async () => {
  const { k, via } = await kur();
  k.yuvarla = true;
  for (let a = 0; a <= 103; a++) {
    await via.isikYaz('parlaklik', adimdanParlaklik(a));
    assert.equal(parlakliktanAdim(k.isik[1][0]), a);
  }
  assert.equal(parlakliktanAdim(255), 103);
});

test('basılı tuşlar matristen okunur', async () => {
  const { k, via } = await kur();
  k.basili.add(3 * 15 + 1);
  k.basili.add(5 * 15 + 14);
  k.basili.add(14);
  assert.deepEqual([...(await via.basiliTuslar())].sort((a, b) => a - b), [14, 46, 89]);
});

test('geçici görev geri alma geçmişine girmez', async () => {
  const { k, via } = await kur();
  await via.tusYaz(0, 0, 14, 0x7e53, { gecmis: false });
  assert.equal(k.tus(0, 0, 14), 0x7e53);
  assert.equal(via.geriAlinabilir, false);
});

test('boyama sayacı kalan basışı gösterir ve fazla basınca döner', () => {
  const s = new BoyaSayaci({ 46: 1, 47: 7 });
  assert.deepEqual([s.kalan(46), s.kalan(47), s.kalan(48)], [1, 7, 0]);
  s.guncelle(new Set([46]));
  s.guncelle(new Set([46])); // basılı tutmak tek basıştır
  assert.equal(s.kalan(46), 0);
  s.guncelle(new Set());
  s.guncelle(new Set([46, 48]));
  assert.deepEqual([s.kalan(46), s.kalan(48)], [7, 7]);
  assert.equal(s.bitti, false);
  assert.equal(s.renk(46), 2);
});

test('Fn tuşunun ilk basışı sayılmaz', () => {
  const s = new BoyaSayaci({ 85: 1 }, 85);
  assert.equal(s.kalan(85), 2);
  s.guncelle(new Set([85]));
  s.guncelle(new Set());
  assert.equal(s.kalan(85), 1);
  s.guncelle(new Set([85]));
  assert.equal(s.bitti, true);
});

test('boyama baştan sona: sahte klavyede renkler tasarımla aynı', async () => {
  const { k, via } = await kur();
  const hedef = { 46: 1, 32: 3, 85: 2 };
  await via.isikYaz('efekt', 45);
  await via.tusYaz(0, 0, 14, 0x7e53, { gecmis: false });
  const s = new BoyaSayaci(hedef, 85);
  k.bas(14);
  assert.equal(k.kayitta, true);
  while (!s.bitti) {
    const n = Object.keys(hedef).map(Number).find((x) => s.kalan(x));
    k.bas(n);
    s.guncelle(await via.basiliTuslar());
    k.birak();
    s.guncelle(await via.basiliTuslar());
  }
  k.bas(14);
  assert.equal(k.kayitta, false);
  assert.deepEqual(k.renkler, hedef);
});

test('renk adları firmware sırasıyla', () => {
  assert.deepEqual(TUS_RENKLERI.map((r) => r.ad), ['Sönük', 'Kırmızı', 'Yeşil', 'Mavi', 'Sarı', 'Mor', 'Camgöbeği', 'Beyaz']);
  assert.equal(EFEKTLER[45][0], 'Tuş tuş renk');
  assert.equal(ad(0x7e53), 'Renk kaydı');
});

test('her efekt her tuşta geçerli bir renk verir', () => {
  const tuslar = YERLESIM.map((t) => ({ n: t.satir * 15 + t.sutun, x: t.x + t.w / 2, y: t.y + 0.5, satir: t.satir }));
  const basislar = [{ n: 46, x: 2.3, y: 3.7, t: 900 }];
  for (let e = 0; e < 45; e++)
    for (const zaman of [0, 1000, 123456])
      for (const t of tuslar) {
        const c = efektRengi(e, t, zaman, { renk: [20, 200], hiz: 204 }, basislar);
        assert.ok(c.length === 3 && c.every((v) => v >= 0 && v <= 1), `efekt ${e}: ${c}`);
      }
  assert.deepEqual(efektRengi(0, tuslar[0], 0, { renk: [0, 255], hiz: 0 }, []), [0, 0, 0]);
  assert.deepEqual(efektRengi(1, tuslar[0], 0, { renk: [0, 255], hiz: 0 }, []), [1, 0, 0]);
});

test('basınca yanan efektler yalnızca basışla ışır', () => {
  const t = { n: 46, x: 2.3, y: 3.7, satir: 3 };
  const a = { renk: [0, 255], hiz: 128 };
  assert.deepEqual(efektRengi(33, t, 1000, a, []), [0, 0, 0]);
  assert.ok(efektRengi(33, t, 1000, a, [{ n: 46, x: 2.3, y: 3.7, t: 990 }])[0] > 0.8);
});

test('yazı düzeni: dört harf yan yana, komşu harfler farklı renkte', () => {
  const tuslar = new Set(YERLESIM.map((t) => t.satir * 15 + t.sutun));
  const d = yaziDuzeni('oyun', 1);
  assert.ok(Object.keys(d).every((n) => tuslar.has(+n) && +n !== 14));
  assert.deepEqual([d[1], d[4], d[5], d[17]], [1, 2, undefined, undefined]); // O: F1, Y: F4, harflerin içi boş
  assert.equal(yaziDuzeni('oyun', 3)[4], 1);
});

test('yazı düzeni: kısa yazı ortalanır, Türkçe harf ve rakam bilir, bilinmeyen atlanır', () => {
  assert.deepEqual(new Set(Object.values(yaziDuzeni('ab', 3))), new Set([3]));
  assert.ok(!yaziDuzeni('ab', 3)[1]); // kenara yaslanmaz
  for (const h of 'ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789') assert.ok(Object.keys(yaziDuzeni(h, 1)).length >= 4, h);
  assert.deepEqual(yaziDuzeni('', 1), {});
  assert.deepEqual(yaziDuzeni('€', 1), {});
  assert.deepEqual(yaziDuzeni('ABCDEFG', 1), yaziDuzeni('ABCD', 1));
});

test('kısayol kodu ve adı', () => {
  assert.equal(kisayolKodu(['Ctrl', 'Shift'], 0x16), 0x0316);
  assert.equal(ad(0x0316), 'Ctrl + Shift + S');
  assert.equal(ad(0x0a16), 'Shift + Win + S');
  assert.equal(ad(0x1134), 'Sağ Ctrl + İ');
  assert.equal(ad(0x7702), 'Metin 3');
  assert.equal(tusKodu('KeyS'), 0x16);
  assert.equal(tusKodu('Quote'), 0x34);
  assert.equal(tusKodu('F5'), 0x3e);
  assert.equal(tusKodu('ControlLeft'), null);
  for (const [, kod] of HAZIR_KISAYOLLAR) assert.ok(!ad(kod).startsWith('0x'));
});

test('makro metni Türkçe Q tuşlarına derlenir ve geri okunur', () => {
  assert.deepEqual(makroDerle('ı'), [1, 1, 0x0c]);
  assert.deepEqual(makroDerle('i'), [1, 1, 0x34]);
  assert.deepEqual(makroDerle('İ'), [1, 2, 0xe1, 1, 1, 0x34, 1, 3, 0xe1]);
  assert.deepEqual(makroDerle('@'), [1, 2, 0xe6, 1, 1, 0x14, 1, 3, 0xe6]);
  // Art arda büyük harfte Shift bir kez basılır
  assert.equal(makroDerle('AB').length, 3 + 3 + 3 + 3);
  const metin = 'Merhaba, ĞÜŞİÖÇ ğüşıöç!\nadres@example.com #1 {a}[b] 50% ~ ^ \\ "x" <y>';
  assert.equal(makroOku(makroDerle(metin)), metin);
  assert.throws(() => makroDerle('selam 😀'), /😀/);
  assert.equal(makroOku([1, 4, 0x31, 0x30, 0x7c]), null); // başka programın yazdığı makro
});

test('makro belleği yuvalara bölünür ve birleşir', () => {
  const y = makroBol([65, 0, 0, 66, 67, 0]);
  assert.equal(y.length, 16);
  assert.deepEqual(y.slice(0, 4), [[65], [], [66, 67], []]);
  assert.deepEqual(makroBol(makroBirlestir(y)), y);
});

test('makro yazılır, doğrulanır, geri alınır ve profille taşınır', async () => {
  const { k, via } = await kur();
  const y = makroBol(via.durum.makro);
  y[2] = makroDerle('Merhaba dünya, bu birden çok parçaya bölünen uzun bir metin.');
  await via.makroYaz(makroBirlestir(y));
  assert.equal(makroOku(makroBol(k.makro)[2]), 'Merhaba dünya, bu birden çok parçaya bölünen uzun bir metin.');
  const p = structuredClone(via.durum);
  await via.geriAl();
  assert.deepEqual(makroBol(k.makro)[2], []);
  await via.profilYukle(p);
  assert.equal(makroBol(k.makro)[2].length, y[2].length);
  const eski = structuredClone(p);
  delete eski.makro; // makrosuz eski profil makrolara dokunmaz
  await via.profilYukle(eski);
  assert.equal(makroBol(k.makro)[2].length, y[2].length);
  await assert.rejects(via.makroYaz(Array(3000).fill(65)), /sığmıyor/);
  await assert.rejects(via.profilYukle({ ...p, makro: [300] }), /profil/i);
});

test('ödünç ışık kaydedilmeden geri verilir', async () => {
  const { k, via } = await kur();
  k.yuvarla = true;
  await via.isikYaz('efekt', 1);
  await via.isikYaz('parlaklik', 40);
  await via.isikYaz('renk', [9, 9]);
  await via.isikBirak();
  assert.deepEqual([k.isik[2], k.isik[4]], [[13], [0, 0]]);
  assert.ok(k.isik[1][0] >= 252);
  assert.equal(k.kayitSayisi, 0);
  assert.equal(via.geriAlinabilir, false);
});

test('tuş testi denenenleri sayar, çift basmayı yakalar', () => {
  const t = new TusTesti();
  t.guncelle(new Set([5]), 0);
  t.guncelle(new Set(), 60);
  t.guncelle(new Set([5]), 75); // 15 ms sonra yeniden: titreme
  t.guncelle(new Set(), 130);
  t.guncelle(new Set([5, 6]), 400);
  assert.equal(t.denenen, 2);
  assert.equal(t.basis(5), 3);
  assert.deepEqual(t.supheli, [5]);
  t.sifirla();
  assert.equal(t.denenen, 0);
});

test('ısı rengi soğuktan sıcağa gider', () => {
  assert.deepEqual(isiRengi(0, 10), [0, 0, 0]);
  const [az, cok] = [isiRengi(1, 100), isiRengi(100, 100)];
  assert.ok(az[2] > az[0] && cok[0] > cok[2]);
  assert.ok([...az, ...cok].every((v) => v >= 0 && v <= 1));
});

test('ses rengi: sessizlikte sönük, vuruşta parlak ve sınırlar içinde', () => {
  const s = new SesRengi();
  const sessiz = new Uint8Array(512), vurus = new Uint8Array(512).fill(20);
  vurus.fill(250, 0, 12);
  let a;
  for (let i = 0; i < 60; i++) a = s.guncelle(sessiz, i * 16);
  assert.ok(a.parlaklik < 0.2 && !a.vurus);
  const b = s.guncelle(vurus, 1000);
  assert.ok(b.vurus && b.parlaklik > 0.7);
  assert.equal(s.guncelle(vurus, 1016).vurus, false); // üst üste vuruş saymaz
  for (const v of [a.parlaklik, b.parlaklik, b.ton]) assert.ok(v >= 0 && v <= 1);
});

test('makro ve tuş ataması tek geri almada döner; bellek o an okunur', async () => {
  const { k, via } = await kur();
  k.makro.splice(0, 2, 65, 0); // başka program bu arada 1. yuvaya yazdı
  await via.makroYaz((bellek) => {
    const y = makroBol(bellek);
    assert.deepEqual(y[0], [65]);
    y[1] = makroDerle('selam');
    return makroBirlestir(y);
  });
  await via.tusYaz(0, 3, 0, 0x7701, { gecmis: 'birlestir' });
  assert.equal(k.tus(0, 3, 0), 0x7701);
  await via.geriAl();
  assert.equal(k.tus(0, 3, 0), 0x39);
  assert.deepEqual(makroBol(k.makro).slice(0, 2), [[65], []]);
  assert.equal(via.geriAlinabilir, false);
});

test('yarıda kalmış müzikten sonra eski ışık geri konur', async () => {
  const { k, via } = await kur();
  k.isik[2] = [1];
  k.isik[4] = [77, 255];
  await via.isikGeriKoy({ parlaklik: 255, efekt: 13, hiz: 204, renk: [0, 0] });
  assert.deepEqual([k.isik[2], k.isik[4]], [[13], [0, 0]]);
  assert.equal(via.geriAlinabilir, false);
});

test('makro belleği 16 yuva bitince okunmaz', async () => {
  const { k, via } = await kur(false);
  let okuma = 0;
  const asil = k.sendReport.bind(k);
  k.sendReport = (id, v) => { if (v[0] === 0x0e) okuma++; return asil(id, v); };
  await via.yedekle();
  assert.equal(okuma, 1);
});

test('yarıda kesilen makro yazımı belleği geçersiz bırakır, tamamlanan geçerli bırakır', async () => {
  const { k, via } = await kur();
  const uzun = makroBirlestir([makroDerle('Uzun bir metin ki birden çok parçaya bölünsün diye yazıldı.')]);
  const asil = k.sendReport.bind(k);
  let n = 0;
  k.sendReport = (id, v) => { if (v[0] === 0x0f && ++n === 3) k.sessiz = true; return asil(id, v); };
  await assert.rejects(via.makroYaz(uzun), /yanıt vermedi/i);
  assert.notEqual(k.makro.at(-1), 0); // firmware son bayt 0 değilse makro çalıştırmaz
  k.sendReport = asil;
  k.sessiz = false;
  await via.makroYaz(uzun);
  assert.equal(k.makro.at(-1), 0);
  assert.equal(makroOku(makroBol(k.makro)[0]).startsWith('Uzun'), true);
});

test('gökkuşağı efektleri doygunluğu seçili renkten alır, beyazda beyaz yanar', () => {
  const t = { n: 46, x: 2.3, y: 3.7, satir: 3 };
  for (let e = 12; e <= 22; e++) {
    const beyaz = efektRengi(e, t, 1000, { renk: [0, 0], hiz: 204 }, []);
    assert.ok(beyaz.every((v) => v > 0.99), `efekt ${e}: ${beyaz}`);
    assert.ok(Math.min(...efektRengi(e, t, 1000, { renk: [0, 255], hiz: 204 }, [])) < 0.01, `efekt ${e}`);
  }
});

test('tuş üstü adları kısa', () => {
  const fabrika = new SahteKlavye().tuslar;
  for (const kod of new Set(fabrika.slice(0, 180))) assert.ok(kisaAd(kod).length <= 7, `${ad(kod)} -> ${kisaAd(kod)}`);
});

test('ŞOK 29 tuş, camgöbeğiyle 174 basış', () => {
  const d = yaziDuzeni('şok', 6);
  assert.equal(Object.keys(d).length, 29);
  assert.equal(Object.values(d).reduce((a, b) => a + b, 0), 174);
});

test('dışarıdan gelen profil tanınmayan görev taşıyamaz, klavyede zaten olan kalabilir', async () => {
  const { k, via } = await kur();
  for (const kod of [0x5201, 0x7c01, 0x7000, 0x7c00, 0x7c03]) {
    const p = structuredClone(via.durum);
    p.tuslar[47] = kod;
    await assert.rejects(via.profilYukle(p, { taninan: taninanKod }), /profil|tanınmayan/i, kod.toString(16));
  }
  assert.equal(k.yazmaSayisi, 0);
  const p = structuredClone(via.durum);
  p.tuslar[47] = 0x0a16; // Shift + Win + S
  p.tuslar[48] = 0x7701;
  await via.profilYukle(p, { taninan: taninanKod }); // 0x7e55 gibi adsız ama fabrikada bulunanlar sorun çıkarmaz
  assert.equal(k.tus(0, 3, 2), 0x0a16);
});

test('profil uyarısı yalnızca yeni makroları gösterir, çözülemeyeni açıkça söyler', () => {
  const eski = makroBirlestir([makroDerle('eski')]);
  const yeni = makroBirlestir([makroDerle('eski'), makroDerle('powershell'), [1, 1, 0x15, 1, 1, 0xe3]]);
  assert.equal(makroUyarisi(eski, eski), null);
  assert.equal(makroUyarisi([], eski), null);
  const u = makroUyarisi(yeni, eski);
  assert.match(u, /2 yeni hazır metin/);
  assert.match(u, /powershell/);
  assert.match(u, /okunamayan/);
  assert.ok(!u.includes('eski'));
});

test('kaynaktaki her Türkçe metnin İngilizcesi var, yer tutucular eşleşiyor', () => {
  const fs = require('node:fs'), eksik = new Set();
  const bak = (m) => { if (!(m in EN)) eksik.add(m); };
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const [govde] = html.slice(html.indexOf('<body>')).split('<script');
  for (const [, m] of govde.replace(/<!--.*?-->/gs, '').matchAll(/>([^<>]+)</g)) if (/[a-zçğıöşü]{2}/i.test(m)) bak(m.trim());
  for (const [, m] of govde.matchAll(/(?:placeholder|aria-label)="([^"]+)"/g)) bak(m);
  const kaynaklar = ['via', 'veri', 'kisayol', 'studyo', 'gorev', 'klavyem', 'muzik'].map((d) => fs.readFileSync(`${__dirname}/${d}.js`, 'utf8'));
  for (const s of [...kaynaklar, html.slice(html.lastIndexOf('<script>'))]) {
    const kod = s.replace(/\/\*.*?\*\//gs, '').replace(/(^|\s)\/\/.*$/gm, '');
    for (const [, tek, cift] of kod.matchAll(/'((?:[^'\\\n]|\\.)*)'|"([^"\n]*)"/g)) {
      const m = tek ?? cift;
      if (m.length > 1 && /[çğıöşüÇĞİÖŞÜ]/.test(m)) bak(m);
    }
    for (const [, m] of kod.matchAll(/\bT\('([^']+)'/g)) bak(m);
  }
  for (const m of [...GRUPLAR.map((x) => x.ad), ...EFEKTLER.map(([x]) => x), ...HAZIR_KISAYOLLAR.map(([x]) => x), ...TUS_RENKLERI.map((x) => x.ad)]) bak(m);
  assert.deepEqual([...eksik].filter((m) => !IZINLI.has(m)), []);
  const yerler = (m) => [...new Set([...m.matchAll(/\{(\d)/g)].map((x) => x[1]))].sort().join();
  for (const [tr, en] of Object.entries(EN)) assert.equal(yerler(en), yerler(tr), tr);
});
const IZINLI = new Set(['M1 V5', 'ıçğöşü']);

test('İngilizcede tuş, kısayol ve makro adları da çevrilir', () => {
  dil.kod = 'en';
  try {
    assert.equal(ad(0x7700), 'Text 1');
    assert.equal(ad(0x2c), 'Space');
    assert.equal(ad(0x0806), 'Win + C');
    assert.equal(T('{0} tuş kaldı', 1), '1 key left');
    assert.equal(T('{0} tuş kaldı', 5), '5 keys left');
    assert.ok(ara('volume').includes(0xa9));
    assert.equal(taninanKod(0x5201), false);
    for (const kod of new Set(new SahteKlavye().tuslar.slice(0, 180))) assert.ok(kisaAd(kod).length <= 9, `${ad(kod)} -> ${kisaAd(kod)}`);
  } finally {
    dil.kod = 'tr';
  }
  assert.equal(ad(0x7700), 'Metin 1');
  assert.equal(T('{0} tuş kaldı', 1), '1 tuş kaldı');
});
