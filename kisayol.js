// Kısayol kodları ve makrolar. Metin Türkçe Q tuşlarına derlenir: firmware'in kendi harf tablosu
// ABD düzenine göredir ve Türkçe Windows'ta i, ş, ğ gibi harfleri yanlış yazar.
(function (g) {
  const DEGISTIRICILER = { Ctrl: 1, Shift: 2, Alt: 4, Win: 8 };
  const kisayolKodu = (adlar, kod) => (adlar.reduce((a, d) => a | DEGISTIRICILER[d], 0) << 8) | kod;

  const ISARETLER = {
    Enter: 0x28, Escape: 0x29, Backspace: 0x2a, Tab: 0x2b, Space: 0x2c, Minus: 0x2d, Equal: 0x2e, BracketLeft: 0x2f, BracketRight: 0x30,
    Backslash: 0x31, Semicolon: 0x33, Quote: 0x34, Backquote: 0x35, Comma: 0x36, Period: 0x37, Slash: 0x38, PrintScreen: 0x46,
    Insert: 0x49, Home: 0x4a, PageUp: 0x4b, Delete: 0x4c, End: 0x4d, PageDown: 0x4e, ArrowRight: 0x4f, ArrowLeft: 0x50, ArrowDown: 0x51,
    ArrowUp: 0x52, IntlBackslash: 0x64,
  };
  // Tarayıcının KeyboardEvent.code değerinden klavye koduna; değiştirici tuşlarda null.
  function tusKodu(code) {
    const m = /^(?:Key([A-Z])|Digit(\d)|F(\d{1,2}))$/.exec(code);
    if (!m) return ISARETLER[code] ?? null;
    if (m[1]) return m[1].charCodeAt(0) - 61;
    if (m[2]) return m[2] === '0' ? 0x27 : 0x1d + +m[2];
    return +m[3] <= 12 ? 0x39 + +m[3] : 0x5b + +m[3];
  }

  const C = DEGISTIRICILER.Ctrl << 8, S = DEGISTIRICILER.Shift << 8, A = DEGISTIRICILER.Alt << 8, W = DEGISTIRICILER.Win << 8;
  const HAZIR_KISAYOLLAR = [
    ['Kopyala', C | 0x06], ['Yapıştır', C | 0x19], ['Kes', C | 0x1b], ['Geri al', C | 0x1d], ['Yinele', C | 0x1c], ['Tümünü seç', C | 0x04],
    ['Kaydet', C | 0x16], ['Bul', C | 0x09], ['Ekran alıntısı', W | S | 0x16], ['Masaüstünü göster', W | 0x07], ['Bilgisayarı kilitle', W | 0x0f],
    ['Emoji paneli', W | 0x38], ['Pano geçmişi', W | 0x19], ['Görev yöneticisi', C | S | 0x29], ['Pencereyi kapat', A | 0x3d],
    ['Sekmeyi kapat', C | 0x1a], ['Kapanan sekmeyi aç', C | S | 0x17], ['Pencere değiştir', A | 0x2b],
  ];

  /* ---- makrolar ---- */

  const YUVA = 16, SHIFT = 0xe1, ALTGR = 0xe6, BOSLUK = 0x2c;
  const TUSLAR = new Map(); // karakter -> [değiştirici, tuş, ölü tuş mu]
  for (const h of 'abcdefghjklmnopqrstuvwxyz') TUSLAR.set(h, [0, h.charCodeAt(0) - 93]).set(h.toUpperCase(), [SHIFT, h.charCodeAt(0) - 93]);
  for (const [k, b, t] of [['ı', 'I', 0x0c], ['i', 'İ', 0x34], ['ğ', 'Ğ', 0x2f], ['ü', 'Ü', 0x30], ['ş', 'Ş', 0x33], ['ö', 'Ö', 0x36], ['ç', 'Ç', 0x37]])
    TUSLAR.set(k, [0, t]).set(b, [SHIFT, t]);
  [...'1234567890'].forEach((r, i) => TUSLAR.set(r, [0, 0x1e + i]));
  for (const [h, d, t, olu] of [
    [' ', 0, BOSLUK], ['\n', 0, 0x28], ['\t', 0, 0x2b], ['*', 0, 0x2d], ['-', 0, 0x2e], [',', 0, 0x31], ['.', 0, 0x38], ['"', 0, 0x35], ['<', 0, 0x64],
    ['!', SHIFT, 0x1e], ["'", SHIFT, 0x1f], ['^', SHIFT, 0x20, true], ['+', SHIFT, 0x21], ['%', SHIFT, 0x22], ['&', SHIFT, 0x23], ['/', SHIFT, 0x24],
    ['(', SHIFT, 0x25], [')', SHIFT, 0x26], ['=', SHIFT, 0x27], ['?', SHIFT, 0x2d], ['_', SHIFT, 0x2e], [';', SHIFT, 0x31], [':', SHIFT, 0x38],
    ['é', SHIFT, 0x35], ['>', SHIFT, 0x64],
    ['@', ALTGR, 0x14], ['€', ALTGR, 0x08], ['₺', ALTGR, 0x17], ['#', ALTGR, 0x20], ['$', ALTGR, 0x21], ['{', ALTGR, 0x24], ['[', ALTGR, 0x25],
    [']', ALTGR, 0x26], ['}', ALTGR, 0x27], ['\\', ALTGR, 0x2d], ['|', ALTGR, 0x2e], ['~', ALTGR, 0x30, true], ['`', ALTGR, 0x31, true],
  ]) TUSLAR.set(h, [d, t, olu]);
  const KARAKTERLER = new Map([...TUSLAR].map(([h, [d, t]]) => [d << 8 | t, h]));

  // Klavyedeki biçim: 1,1,tuş = bas-çek; 1,2,tuş = bas; 1,3,tuş = bırak. Makrolar 0 ile ayrılır.
  function makroDerle(metin) {
    const cikti = [];
    let basili = 0;
    const gec = (d) => {
      if (d === basili) return;
      if (basili) cikti.push(1, 3, basili);
      if (d) cikti.push(1, 2, d);
      basili = d;
    };
    for (const h of metin.replace(/\r\n?/g, '\n')) {
      const t = TUSLAR.get(h);
      if (!t) throw new Error(T('"{0}" karakteri klavyeden yazılamıyor.', h));
      gec(t[0]);
      cikti.push(1, 1, t[1]);
      if (t[2]) { gec(0); cikti.push(1, 1, BOSLUK); } // ölü tuş ancak boşlukla kendi işaretini yazar
    }
    gec(0);
    return cikti;
  }

  // Bu uygulamanın yazmadığı biçimdeyse null.
  function makroOku(bayt) {
    let metin = '', basili = 0;
    for (let i = 0; i < bayt.length; i += 3) {
      const [on, is, t] = bayt.slice(i, i + 3);
      if (on !== 1 || t === undefined) return null;
      if (is === 2 && !basili && (t === SHIFT || t === ALTGR)) basili = t;
      else if (is === 3 && basili === t) basili = 0;
      else if (is === 1) {
        const h = KARAKTERLER.get(basili << 8 | t);
        if (!h) return null;
        metin += h;
        if (TUSLAR.get(h)[2]) {
          if (bayt.slice(i + 3, i + 9).join() !== [1, 3, basili, 1, 1, BOSLUK].join()) return null;
          i += 6;
          basili = 0;
        }
      } else return null;
    }
    return basili ? null : metin;
  }

  function makroBol(bellek) {
    const yuvalar = [];
    let bas = 0;
    while (yuvalar.length < YUVA) {
      const son = bellek.indexOf(0, bas);
      yuvalar.push(bellek.slice(bas, son < 0 ? undefined : son));
      bas = son < 0 ? bellek.length : son + 1;
    }
    return yuvalar;
  }
  // Makro bilgisayara kendi kendine yazı yazar; başkasından gelen dosyada içeriği görülmeden yüklenmemeli.
  function makroUyarisi(gelen, simdiki) {
    const varolan = new Set(makroBol(simdiki).map(String));
    const yeni = makroBol(gelen).filter((m) => m.length && !varolan.has(String(m)));
    if (!yeni.length) return null;
    const satirlar = yeni.map((m) => {
      const metin = makroOku(m);
      return '• ' + (metin === null ? T('İçeriği okunamayan kayıt (tuş kombinasyonu olabilir)') : metin.replace(/\n/g, ' ⏎ ').slice(0, 120));
    });
    if (satirlar.length > 8) satirlar.splice(8, Infinity, T('… ve {0} tane daha', satirlar.length - 8));
    return [
      T('Bu dosyada {0} yeni hazır metin (makro) var. Atandığı tuşa basınca bilgisayarına kendiliğinden yazı yazar ve komut çalıştırabilir:', yeni.length),
      satirlar.join('\n'),
      T('Yalnızca güvendiğin birinin dosyasını yükle. Devam edilsin mi?'),
    ].join('\n\n');
  }
  const makroBirlestir = (yuvalar) => yuvalar.flatMap((y) => [...y, 0]);

  Object.assign(g, { DEGISTIRICILER, HAZIR_KISAYOLLAR, kisayolKodu, tusKodu, makroDerle, makroOku, makroBol, makroBirlestir, makroUyarisi });
})(globalThis);
