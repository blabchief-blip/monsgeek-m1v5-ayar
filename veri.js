// M1 V5 yerleşimi, Türkçe görev adları ve ışık efektleri.
(function (g) {
  // [satır, sütun, x, y, genişlik]; M1-V5-ANSI-VIA.json dosyasından üretildi.
  // prettier-ignore
  const YERLESIM = [[0,0,0,0,1],[0,1,1.5,0,1],[0,2,2.5,0,1],[0,3,3.5,0,1],[0,4,4.5,0,1],[0,5,5.75,0,1],[0,6,6.75,0,1],[0,7,7.75,0,1],[0,8,8.75,0,1],[0,9,10,0,1],[0,10,11,0,1],[0,11,12,0,1],[0,12,13,0,1],[0,13,14.25,0,1],[0,14,15.75,0,1],[1,0,0,1.25,1],[1,1,1,1.25,1],[1,2,2,1.25,1],[1,3,3,1.25,1],[1,4,4,1.25,1],[1,5,5,1.25,1],[1,6,6,1.25,1],[1,7,7,1.25,1],[1,8,8,1.25,1],[1,9,9,1.25,1],[1,10,10,1.25,1],[1,11,11,1.25,1],[1,12,12,1.25,1],[1,13,13,1.25,2.25],[1,14,15.75,1.25,1],[2,0,0,2.25,1.5],[2,1,1.5,2.25,1],[2,2,2.5,2.25,1],[2,3,3.5,2.25,1],[2,4,4.5,2.25,1],[2,5,5.5,2.25,1],[2,6,6.5,2.25,1],[2,7,7.5,2.25,1],[2,8,8.5,2.25,1],[2,9,9.5,2.25,1],[2,10,10.5,2.25,1],[2,11,11.5,2.25,1],[2,12,12.5,2.25,1],[2,13,13.5,2.25,1.75],[2,14,15.75,2.25,1],[3,0,0,3.25,1.75],[3,1,1.75,3.25,1],[3,2,2.75,3.25,1],[3,3,3.75,3.25,1],[3,4,4.75,3.25,1],[3,5,5.75,3.25,1],[3,6,6.75,3.25,1],[3,7,7.75,3.25,1],[3,8,8.75,3.25,1],[3,9,9.75,3.25,1],[3,10,10.75,3.25,1],[3,11,11.75,3.25,1],[3,13,12.75,3.25,2.5],[3,14,15.75,3.25,1],[4,0,0,4.25,2.25],[4,2,2.25,4.25,1],[4,3,3.25,4.25,1],[4,4,4.25,4.25,1],[4,5,5.25,4.25,1],[4,6,6.25,4.25,1],[4,7,7.25,4.25,1],[4,8,8.25,4.25,1],[4,9,9.25,4.25,1],[4,10,10.25,4.25,1],[4,11,11.25,4.25,1],[4,12,12.25,4.25,2],[4,14,15.75,4.25,1],[4,13,14.5,4.5,1],[5,0,0,5.25,1.25],[5,1,1.25,5.25,1.25],[5,2,2.5,5.25,1.25],[5,6,3.75,5.25,6.5],[5,9,10.25,5.25,1],[5,10,11.25,5.25,1],[5,11,12.25,5.25,1],[5,12,13.5,5.5,1],[5,13,14.5,5.5,1],[5,14,15.5,5.5,1]]
    .map(([satir, sutun, x, y, w]) => ({ satir, sutun, x, y, w }));

  const ADLAR = {
    0x0000: 'Kapalı', 0x0001: 'Normal ile aynı', 0x5221: 'Fn', 0x5223: 'Fn (Mac)', 0x5224: 'Özel tuş düzeni',
    0x28: 'Enter', 0x29: 'Esc', 0x2a: 'Geri sil', 0x2b: 'Tab', 0x2c: 'Boşluk', 0x39: 'Caps Lock',
    0x46: 'Print Screen', 0x47: 'Scroll Lock', 0x48: 'Pause', 0x49: 'Insert', 0x4a: 'Home', 0x4b: 'Page Up',
    0x4c: 'Delete', 0x4d: 'End', 0x4e: 'Page Down', 0x4f: '→', 0x50: '←', 0x51: '↓', 0x52: '↑', 0x53: 'Num Lock',
    0x65: 'Menü', 0xe0: 'Sol Ctrl', 0xe1: 'Sol Shift', 0xe2: 'Sol Alt', 0xe3: 'Sol Win',
    0xe4: 'Sağ Ctrl', 0xe5: 'Sağ Shift', 0xe6: 'Alt Gr', 0xe7: 'Sağ Win',
    // Türkçe Q
    0x0c: 'I', 0x2d: '*', 0x2e: '-', 0x2f: 'Ğ', 0x30: 'Ü', 0x31: ',', 0x33: 'Ş', 0x34: 'İ', 0x35: '"',
    0x36: 'Ö', 0x37: 'Ç', 0x38: '.', 0x64: '< > |',
    0xa5: 'Bilgisayarı kapat', 0xa6: 'Uyku', 0xa7: 'Uyandır',
    0xa8: 'Sesi kapat', 0xa9: 'Sesi aç', 0xaa: 'Sesi kıs', 0xab: 'Sonraki parça', 0xac: 'Önceki parça',
    0xad: 'Durdur', 0xae: 'Oynat / Duraklat', 0xaf: 'Müzik uygulaması', 0xb1: 'E-posta', 0xb2: 'Hesap makinesi',
    0xb3: 'Dosyalar', 0xb4: 'Web araması', 0xb5: 'Web tarayıcısı', 0xb6: 'Tarayıcıda geri', 0xb7: 'Tarayıcıda ileri',
    0xb8: 'Yüklemeyi durdur', 0xb9: 'Sayfayı yenile', 0xba: 'Sık kullanılanlar', 0xbd: 'Ekranı aydınlat', 0xbe: 'Ekranı karart',
    0xc1: 'Mission Control',
    0xcd: 'İmleç yukarı', 0xce: 'İmleç aşağı', 0xcf: 'İmleç sola', 0xd0: 'İmleç sağa', 0xd1: 'Sol tık', 0xd2: 'Sağ tık',
    0xd3: 'Orta tık', 0xd4: 'Fare geri', 0xd5: 'Fare ileri', 0xd9: 'Tekerlek yukarı', 0xda: 'Tekerlek aşağı',
    0xdb: 'Tekerlek sola', 0xdc: 'Tekerlek sağa',
    0x700b: 'Win tuşunu kilitle', 0x7013: 'Çoklu tuş algılama (NKRO)', 0x7c00: 'Bootloader', 0x7c03: 'Klavye belleğini sil',
    0x7820: 'Klavye ışığını aç / kapat', 0x7821: 'Sonraki efekt', 0x7822: 'Önceki efekt', 0x7823: 'Sonraki renk', 0x7824: 'Önceki renk',
    0x7825: 'Rengi canlandır', 0x7826: 'Rengi soldur', 0x7827: 'Klavye ışığını artır', 0x7828: 'Klavye ışığını azalt',
    0x7829: 'Efekti hızlandır', 0x782a: 'Efekti yavaşlat',
    0x7e00: 'Bluetooth 1', 0x7e01: 'Bluetooth 2', 0x7e02: 'Bluetooth 3', 0x7e03: 'Bluetooth 4', 0x7e04: 'Bluetooth 5',
    0x7e05: 'Kablosuz alıcı (2.4G)', 0x7e06: 'USB', 0x7e07: 'Pil durumu', 0x7e53: 'Renk kaydı',
    0x7e1f: 'Siri (Mac)', 0x7e20: 'WASD ile okların yerini değiştir', 0x7e21: 'Sağ Ctrl / Menü değiştir',
  };
  const aralik = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  for (const k of aralik(0x04, 0x1d)) ADLAR[k] ??= String.fromCharCode(61 + k);
  for (const k of aralik(0x1e, 0x27)) ADLAR[k] = String((k - 0x1d) % 10);
  for (const k of aralik(0x3a, 0x45)) ADLAR[k] = 'F' + (k - 0x39);
  for (const k of aralik(0x68, 0x73)) ADLAR[k] = 'F' + (k - 0x5b);
  for (const k of aralik(0x59, 0x62)) ADLAR[k] = 'Num ' + ((k - 0x58) % 10);
  Object.assign(ADLAR, { 0x54: 'Num /', 0x55: 'Num *', 0x56: 'Num -', 0x57: 'Num +', 0x58: 'Num Enter', 0x63: 'Num ,' });

  // Klavye resmine sığan kısa adlar.
  const KISA = {
    0x0001: '', 0x0000: '—', 0x2a: '⌫', 0x2c: '', 0x39: 'Caps', 0x46: 'PrtSc', 0x49: 'Ins', 0x4b: 'PgUp', 0x4c: 'Del', 0x4e: 'PgDn',
    0xe0: 'Ctrl', 0xe1: 'Shift', 0xe2: 'Alt', 0xe3: 'Win', 0xe4: 'Ctrl', 0xe5: 'Shift', 0xe7: 'Win',
    0xa5: 'Kapat', 0xa8: 'Sessiz', 0xa9: 'Ses +', 0xaa: 'Ses −', 0xab: 'Sonraki', 0xac: 'Önceki', 0xae: 'Oynat', 0xaf: 'Müzik',
    0xb2: 'Hesap', 0xb3: 'Dosya', 0xb4: 'Ara', 0xb5: 'Web', 0xbd: 'Ekran +', 0xbe: 'Ekran −',
    0x5224: 'Özel', 0x700b: 'Kilit', 0x7013: 'Çoklu', 0x7c03: 'Sıfırla',
    0x7820: 'Işık', 0x7821: 'Efekt', 0x7825: 'Canlı', 0x7826: 'Soluk', 0x7827: 'Işık +', 0x7828: 'Işık −', 0x7829: 'Hız +', 0x782a: 'Hız −',
    0x7e00: 'BT 1', 0x7e01: 'BT 2', 0x7e02: 'BT 3', 0x7e03: 'BT 4', 0x7e04: 'BT 5', 0x7e05: '2.4G', 0x7e07: 'Pil', 0x7e20: 'WASD', 0x7e21: 'Menü',
  };

  const degistiriciler = (kod) => {
    const sag = (a) => (kod & 0x1000 ? T('Sağ {0}', a) : a);
    return [['Ctrl', 0x100], ['Shift', 0x200], ['Alt', 0x400], ['Win', 0x800]].filter(([, b]) => kod & b).map(([a]) => sag(a));
  };
  const ad = (kod) => (ADLAR[kod] && T(ADLAR[kod])) ?? (kod >= 0x7700 && kod < 0x7710 ? T('Metin {0}', kod - 0x76ff) : null) ??
    (kod > 0x100 && kod < 0x2000 && ADLAR[kod & 0xff] && kod & 0xf00 ? [...degistiriciler(kod), T(ADLAR[kod & 0xff])].join(' + ') : null) ?? '0x' + kod.toString(16).toUpperCase().padStart(4, '0');
  const taninanKod = (kod) => !ad(kod).startsWith('0x');
  const kisaAd = (kod) => T(KISA[kod] ?? ad(kod));

  const TURKCE = [0x2f, 0x30, 0x33, 0x34, 0x0c, 0x36, 0x37, 0x64, 0x35, 0x2d, 0x2e, 0x31, 0x38];
  const GRUPLAR = [
    { ad: 'Harf / Rakam', kodlar: [...aralik(0x04, 0x27).filter((k) => k !== 0x0c), ...aralik(0x54, 0x63)] },
    { ad: 'Türkçe', kodlar: TURKCE },
    { ad: 'Medya / Işık', kodlar: [0xa9, 0xaa, 0xa8, 0xae, 0xab, 0xac, 0xad, 0xaf, 0xbd, 0xbe, ...aralik(0x7820, 0x782a)] },
    { ad: 'Fare', kodlar: [...aralik(0xd1, 0xd5), ...aralik(0xd9, 0xdc), ...aralik(0xcd, 0xd0)] },
    {
      ad: 'Sistem',
      kodlar: [
        0x29, 0x2b, 0x39, 0x28, 0x2a, 0x2c, 0x4c, 0x49, 0x4a, 0x4d, 0x4b, 0x4e, 0x52, 0x51, 0x50, 0x4f, 0x46, 0x47, 0x48, 0x53, 0x65,
        ...aralik(0xe0, 0xe7), 0x5221, ...aralik(0x3a, 0x45), ...aralik(0x68, 0x73),
        0xb2, 0xb3, 0xb5, 0xb1, 0xb4, 0xb6, 0xb7, 0xb9, 0xa6, 0xa5, 0x700b, ...aralik(0x7e00, 0x7e07),
      ],
    },
    { ad: 'Devre dışı', kodlar: [0x0000, 0x0001] },
  ];

  const sade = (s) =>
    s.toLocaleLowerCase('tr').replace(/[ıçğöşü]/g, (h) => 'icgosu'['ıçğöşü'.indexOf(h)]);
  const ara = (metin) => {
    const m = metin.trim().toLocaleLowerCase('tr');
    const kodlar = GRUPLAR.flatMap((x) => x.kodlar);
    const tam = kodlar.filter((k) => ad(k).toLocaleLowerCase('tr') === m);
    return [...new Set([...tam, ...kodlar.filter((k) => sade(ad(k)).includes(sade(m)))])];
  };

  const EFEKTLER = [
    'Kapalı', 'Tek renk', 'Harfler ve diğerleri', 'Yukarıdan aşağı geçiş', 'Soldan sağa geçiş', 'Nefes alma',
    'Şerit (doygunluk)', 'Şerit (parlaklık)', 'Fırıldak (doygunluk)', 'Fırıldak (parlaklık)', 'Sarmal (doygunluk)', 'Sarmal (parlaklık)',
    'Tüm klavye renk döngüsü', 'Gökkuşağı, yatay', 'Gökkuşağı, dikey', 'Gökkuşağı, ok biçimli', 'Dışarıdan içeri', 'Çift merkezli',
    'Gökkuşağı fırıldak', 'Gökkuşağı sarmal', 'Çift fener', 'Gökkuşağı fener', 'Gökkuşağı fırıldaklar', 'Yağmur damlaları',
    'Renkli damlalar', 'Ton değiştiren nefes', 'Ton sarkacı', 'Ton dalgası', 'Piksel yağmuru', 'Piksel akışı', 'Piksel fraktal',
    'Yazdıkça ısınan', 'Dijital yağmur', 'Basınca yanan, sade', 'Basınca yanan', 'Basınca yanan, geniş', 'Basınca yanan, çoklu geniş',
    'Basınca artı', 'Basınca çoklu artı', 'Basınca yıldız', 'Basınca çoklu yıldız', 'Dalga', 'Çoklu dalga',
    'Tek renk dalga', 'Tek renk çoklu dalga', 'Tuş tuş renk', // resmi dosyada "Close All"; firmware'in renk kaydı modu
  ].map((isim, no) => [isim, no]);
  const RENKSIZ = new Set([0, 24, 28, 29, 32, 45]); // bu efektler seçilen rengi kullanmaz

  // Klavye rengi ton ve doygunluk (0-255) olarak tutar; parlaklık ayrıdır.
  function renktenHs(hex) {
    const [r, gr, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const ust = Math.max(r, gr, b), fark = ust - Math.min(r, gr, b);
    if (!fark) return [0, 0];
    const h = ust === r ? ((gr - b) / fark + 6) % 6 : ust === gr ? (b - r) / fark + 2 : (r - gr) / fark + 4;
    return [Math.round((h / 6) * 255), Math.round((fark / ust) * 255)];
  }
  function hsdenRenk([h, s]) {
    const kanal = (n) => {
      const k = (n + (h / 255) * 6) % 6;
      return Math.round(255 * (1 - (s / 255) * Math.max(0, Math.min(k, 4 - k, 1))));
    };
    return '#' + [5, 3, 1].map((n) => kanal(n).toString(16).padStart(2, '0')).join('');
  }

  // Kayıt modunda bir tuşa her basış onu bu sıradaki sonraki renge geçirir; kayıt hep sönük başlar.
  const TUS_RENKLERI = [
    { ad: 'Sönük', renk: '#000000' }, { ad: 'Kırmızı', renk: '#ff2020' }, { ad: 'Yeşil', renk: '#20e040' },
    { ad: 'Mavi', renk: '#2850ff' }, { ad: 'Sarı', renk: '#ffe020' }, { ad: 'Mor', renk: '#b030ff' },
    { ad: 'Camgöbeği', renk: '#20e8b0' }, { ad: 'Beyaz', renk: '#ffffff' },
  ];

  const AYAR_DUGMESI = 14; // kaydı başlatıp bitirir, ışığı yok

  // Kayıt sırasında klavyedeki basışları izler. hedef: { satır * 15 + sütun: renk sırası }
  class BoyaSayaci {
    #basis = {};
    #onceki = new Set();
    constructor(hedef, fn = -1) {
      this.hedef = hedef;
      this.#basis[fn] = -1; // firmware Fn'in ilk basışını renk saymaz
    }
    guncelle(basili) {
      for (const n of basili) if (n !== AYAR_DUGMESI && !this.#onceki.has(n)) this.#basis[n] = (this.#basis[n] ?? 0) + 1;
      this.#onceki = basili;
    }
    geriAl(n) {
      this.#basis[n] = (this.#basis[n] ?? 0) - 1;
    }
    renk(n) {
      return Math.max(0, this.#basis[n] ?? 0) % 8;
    }
    kalan(n) {
      const hedef = this.hedef[n] ?? 0, b = this.#basis[n] ?? 0;
      if (b < 0) return hedef && hedef + 1;
      return (hedef - (b % 8) + 8) % 8;
    }
    get bitti() {
      return [...new Set([...Object.keys(this.hedef), ...Object.keys(this.#basis)])].every((n) => !this.kalan(+n));
    }
  }

  // 3x5 noktalı harfler, F1-F12'den alt harf sırasına kadar 12 sütuna oturur.
  const YAZI_SATIRLARI = [
    aralik(1, 12), aralik(16, 27), aralik(31, 42), [...aralik(46, 56), 58], [...aralik(62, 72), 73],
  ];
  // prettier-ignore
  const HARFLER = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', Ç: '011100100011010', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', Ğ: '111000011101011', H: '101101111101101', I: '111010010010111', İ: '010000010010010',
    J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '111101101101111',
    Ö: '101000111101111', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', Ş: '011100010110010',
    T: '111010010010010', U: '101101101101111', Ü: '101000101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 0: '010101101101010', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '010101010101010', 9: '010101011001110',
  };
  // En çok 4 harf. Dört harf bitişik durur, araları renk ayırır; daha kısa yazıda harf arası boşluk kalır.
  function yaziDuzeni(metin, renk) {
    const harfler = [...metin.toLocaleUpperCase('tr')].filter((h) => HARFLER[h]).slice(0, 4);
    const adim = harfler.length === 4 ? 3 : 4, bas = Math.floor((12 - (harfler.length * adim - (adim - 3))) / 2);
    const duzen = {};
    harfler.forEach((h, i) => [...HARFLER[h]].forEach((nokta, k) => {
      if (nokta === '1') duzen[YAZI_SATIRLARI[Math.floor(k / 3)][bas + i * adim + (k % 3)]] = adim === 3 && i % 2 ? (renk === 1 ? 2 : 1) : renk;
    }));
    return duzen;
  }

  // Firmware'in üst sınırı 104 (keyboard.json, max_brightness); 0-255 değerlerini bu kademelere aşağı yuvarlar.
  const adimdanParlaklik = (a) => Math.min(255, Math.ceil((a * 256) / 104));
  const parlakliktanAdim = (v) => Math.min(103, Math.round((v * 104) / 255));

  Object.assign(g, { YERLESIM, GRUPLAR, EFEKTLER, RENKSIZ, ad, kisaAd, ara, renktenHs, hsdenRenk, adimdanParlaklik, parlakliktanAdim, TUS_RENKLERI, BoyaSayaci, yaziDuzeni, sade, taninanKod });
})(globalThis);
