// Klavyeyle VIA protokolü üzerinden konuşur ve güvenlik kurallarını uygular. Arayüzü bilmez.
(function (g) {
  const KIMLIK = '342D:E4C5';
  const SATIR = 6, SUTUN = 15, TUS = 450;
  const ISIK = { parlaklik: 1, efekt: 2, hiz: 3, renk: 4 };
  const SON_EFEKT = 45;

  // Bootloader'a geçiren ve belleği silen görevler yalnızca zaten bulundukları yerde kalabilir.
  const TEHLIKELI = new Set([0x7c00, 0x7c03]);
  const sira = (k, s, t) => k * SATIR * SUTUN + s * SUTUN + t;
  const FABRIKADAKI = new Map([[sira(1, 1, 0), 0x7c03], [sira(3, 1, 0), 0x7c03], [sira(4, 0, 0), 0x7c00]]);

  const tamsayi = (n, ust) => Number.isInteger(n) && n >= 0 && n <= ust;
  const kodMu = (kod) => tamsayi(kod, 0xffff);
  const isikGecerli = (ad, d) =>
    ad === 'renk'
      ? Array.isArray(d) && d.length === 2 && d.every((n) => tamsayi(n, 255))
      : ad in ISIK && tamsayi(d, ad === 'efekt' ? SON_EFEKT : 255);
  const kirp = (b) => b.slice(0, b.findLastIndex((v) => v) + 1);
  const ayni = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // Yalnızca biçime bakar; tehlikeli görevleri Via.profilYukle ayrıca denetler.
  function profilGecerli(p) {
    return Boolean(
      p && p.surum === 1 && p.kimlik === KIMLIK &&
      Array.isArray(p.tuslar) && p.tuslar.length === TUS && p.tuslar.every(kodMu) &&
      Array.isArray(p.dugme) && p.dugme.length === 5 &&
      p.dugme.every((d) => Array.isArray(d) && d.length === 2 && d.every(kodMu)) &&
      (p.makro === undefined || (Array.isArray(p.makro) && p.makro.length < 4096 && p.makro.every((b) => tamsayi(b, 255)))) &&
      p.isik && Object.keys(ISIK).every((ad) => isikGecerli(ad, p.isik[ad])));
  }

  const YANITSIZ = 'Klavye yanıt vermedi. Kabloyu tak, Caps Lock altındaki anahtarı ortaya al, Fn+U bas.';

  // Değişiklik biçimi: [tur, adres, deger]
  //   'tus'   adres = 0-449 arası sıra
  //   'dugme' adres = [katman, yön]
  //   'isik'  adres = ISIK içindeki ad
  //   'makro' tüm makro belleği, sondaki sıfırlar atılmış
  class Via {
    #cihaz; #sure; #gecmis; #bekleyen = null; #kapali = false;
    #istekler = Promise.resolve();
    #islemler = Promise.resolve();
    #makroBoyu = 0;
    #isikKuyrugu = {}; #isikIsi = null;
    #kayitliIsik = null; #kayitsizIsik = false; // sürükleme sırasında bellekteki ışık ekrandakinden eskidir

    // gecmis dışarıdan verilirse kablo çıkıp takılınca da geri alınabilir.
    constructor(cihaz, { timeout = 1000, gecmis = [] } = {}) {
      this.#cihaz = cihaz;
      this.#sure = timeout;
      this.#gecmis = gecmis;
      this.durum = null; // klavyeden son okunan hal
      this.ilk = null; // ilk yedek
      cihaz.addEventListener('inputreport', this.#yanit);
    }

    get geriAlinabilir() {
      return this.#gecmis.length > 0;
    }

    kapat() {
      this.#kapali = true;
      this.#cihaz.removeEventListener('inputreport', this.#yanit);
      this.#bekleyen?.ret(new Error('Klavyeyle bağlantı kesildi.'));
    }

    // Klavye isteği aynen geri yansıtır; başka uygulamaların yanıtları bu sayede ayrılır.
    #yanit = ({ data }) => {
      const b = this.#bekleyen;
      if (!b) return;
      const y = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      if (!b.istek.every((v, i) => y[i] === v || (i === 0 && y[0] === 0xff))) return;
      if (y[0] === 0xff) b.ret(new Error('Klavye bu komutu desteklemiyor.'));
      else b.tamam(y);
    };

    istek(baytlar) {
      const p = this.#istekler.then(() => this.#gonder(baytlar));
      this.#istekler = p.catch(() => {});
      return p;
    }

    async #gonder(istek) {
      if (this.#kapali) throw new Error('Klavyeyle bağlantı kesildi.');
      let sayac;
      try {
        return await new Promise((tamam, ret) => {
          this.#bekleyen = { istek, tamam, ret };
          sayac = setTimeout(() => ret(new Error(YANITSIZ)), this.#sure);
          const rapor = new Uint8Array(32);
          rapor.set(istek);
          this.#cihaz.sendReport(0, rapor).catch(ret);
        });
      } finally {
        clearTimeout(sayac);
        this.#bekleyen = null;
      }
    }

    // Kullanıcı işlemleri birbirine karışmasın diye tek sıradan geçer.
    #islem(f) {
      const p = this.#islemler.then(f);
      this.#islemler = p.catch(() => {});
      return p;
    }

    #hazirOl() {
      if (!this.durum) throw new Error('Önce klavyeden yedek alınmalı.');
    }

    /* ---- okuma ---- */

    async #oku(tur, adres) {
      if (tur === 'makro') return (this.durum.makro = kirp(await this.#blokOku(0x0e, this.#makroBoyu, (b) => b.filter((v) => !v).length >= 16)));
      if (tur === 'isik') {
        const y = await this.istek([0x08, 3, ISIK[adres]]);
        return (this.durum.isik[adres] = adres === 'renk' ? [y[3], y[4]] : y[3]);
      }
      if (tur === 'dugme') {
        const [katman, yon] = adres;
        const y = await this.istek([0x14, katman, 0, yon]);
        return (this.durum.dugme[katman][yon] = y[4] * 256 + y[5]);
      }
      const y = await this.istek([0x04, ...this.#matris(adres)]);
      return (this.durum.tuslar[adres] = y[4] * 256 + y[5]);
    }

    // yeter: okunanlar yeterliyse kalan parçalar atlanır
    async #blokOku(komut, boy, yeter = () => false) {
      const bayt = [];
      for (let o = 0; o < boy && !yeter(bayt); o += 28) {
        const n = Math.min(28, boy - o);
        bayt.push(...(await this.istek([komut, o >> 8, o & 255, n])).slice(4, 4 + n));
      }
      return bayt;
    }

    #matris(n) {
      return [Math.floor(n / (SATIR * SUTUN)), Math.floor(n / SUTUN) % SATIR, n % SUTUN];
    }

    async #isikOku() {
      for (const ad of Object.keys(ISIK)) await this.#oku('isik', ad);
      return structuredClone(this.durum.isik);
    }

    // Ayarlar klavyenin kendisinden veya başka uygulamadan değişmiş olabilir.
    async #tazele() {
      const bayt = await this.#blokOku(0x12, TUS * 2);
      const boy = await this.istek([0x0d]);
      this.#makroBoyu = boy[1] * 256 + boy[2];
      const asil = this.durum;
      this.durum = {
        surum: 1,
        kimlik: KIMLIK,
        tuslar: Array.from({ length: TUS }, (_, i) => bayt[i * 2] * 256 + bayt[i * 2 + 1]),
        dugme: Array.from({ length: 5 }, () => [0, 0]),
        isik: {},
        makro: [],
      };
      try {
        for (let k = 0; k < 5; k++) for (const yon of [0, 1]) await this.#oku('dugme', [k, yon]);
        await this.#oku('makro');
        const isik = await this.#isikOku();
        if (!this.#kayitsizIsik) this.#kayitliIsik = isik;
      } catch (e) {
        this.durum = asil; // yarım okunan hal kullanılmasın
        throw e;
      }
    }

    yedekle() {
      return this.#islem(async () => {
        await this.#tazele();
        this.ilk ??= structuredClone(this.durum);
        return structuredClone(this.durum);
      });
    }

    /* ---- yazma ---- */

    async #yaz(tur, adres, deger) {
      if (tur === 'makro') {
        // Firmware belleğin son baytı 0 değilse makro çalıştırmaz. Yazarken bozuk işaretlenir ki
        // kablo çıkarsa yarım makro basılı kalan bir Shift bırakmasın.
        const son = this.#makroBoyu - 1, boy = Math.min(son, Math.max(deger.length, this.durum.makro.length) + 1);
        await this.istek([0x0f, son >> 8, son & 255, 1, 0xff]);
        for (let o = 0; o < boy; o += 28) {
          const n = Math.min(28, boy - o);
          await this.istek([0x0f, o >> 8, o & 255, n, ...Array.from({ length: n }, (_, i) => deger[o + i] ?? 0)]);
        }
        await this.istek([0x0f, son >> 8, son & 255, 1, 0]);
        return;
      }
      if (tur === 'isik') return this.istek([0x07, 3, ISIK[adres], ...[deger].flat()]);
      if (tur === 'dugme') return this.istek([0x15, adres[0], 0, adres[1], deger >> 8, deger & 255]);
      return this.istek([0x05, ...this.#matris(adres), deger >> 8, deger & 255]);
    }

    // Klavye parlaklığı aşağı yuvarlar; eski değere dönerken fark eklenmezse her seferinde biraz kısılır.
    async #parlaklikTuttur(hedef) {
      let yazilan = hedef;
      for (let i = 0; i < 3; i++) {
        const okunan = await this.#oku('isik', 'parlaklik');
        if (okunan >= hedef || yazilan === 255) return;
        yazilan = Math.min(255, yazilan + hedef - okunan);
        await this.#yaz('isik', 'parlaklik', yazilan);
      }
    }

    async #isikKalici() {
      await this.istek([0x09, 3]);
      this.#kayitliIsik = await this.#isikOku();
      this.#kayitsizIsik = false;
    }

    // Yalnızca farkları yazar. Eski değer yazmadan önce geçmişe girer; yarıda kalan iş de geri alınabilir.
    async #uygula(degisiklikler, gecmiseYaz = true) {
      const yapilan = [];
      let isikDegisti = false;
      try {
        for (const [tur, adres, deger] of degisiklikler) {
          const eski = await this.#oku(tur, adres);
          if (ayni(eski, deger)) continue;
          yapilan.push([tur, adres, tur === 'isik' && this.#kayitsizIsik ? this.#kayitliIsik[adres] : eski]);
          await this.#yaz(tur, adres, deger);
          if (adres === 'parlaklik') await this.#parlaklikTuttur(deger);
          const son = await this.#oku(tur, adres);
          if (ayni(son, eski)) yapilan.pop();
          if (tur === 'isik') isikDegisti = true;
          else if (!ayni(son, deger)) throw new Error('Değişiklik klavyede doğrulanamadı.');
        }
        if (isikDegisti) await this.#isikKalici();
      } finally {
        if (gecmiseYaz && yapilan.length) {
          const onceki = gecmiseYaz === 'birlestir' ? this.#gecmis.pop() ?? [] : [];
          this.#gecmis.push([...yapilan.reverse(), ...onceki]);
        }
      }
    }

    #izinli(kod, yer, bul) {
      return kodMu(kod) &&
        (!TEHLIKELI.has(kod) || FABRIKADAKI.get(yer) === kod || bul(this.ilk) === kod || bul(this.durum) === kod);
    }

    // Şu an fiziksel olarak basılı tuşlar: satır * 15 + sütun.
    async basiliTuslar() {
      const y = await this.istek([0x02, 0x03, 0]);
      const basili = new Set();
      for (let s = 0; s < SATIR; s++) {
        const bitler = y[3 + s * 2] * 256 + y[4 + s * 2];
        for (let t = 0; t < SUTUN; t++) if (bitler & (1 << t)) basili.add(s * SUTUN + t);
      }
      return basili;
    }

    tusYaz(katman, satir, sutun, kod, { gecmis = true } = {}) {
      return this.#islem(async () => {
        this.#hazirOl();
        const n = sira(katman, satir, sutun);
        if (!this.#izinli(kod, n, (p) => p.tuslar[n])) throw new Error('Bu göreve izin verilmiyor.');
        await this.#uygula([['tus', n, kod]], gecmis);
      });
    }

    // bellek: yeni içerik ya da klavyedeki güncel içerikten yenisini üreten işlev
    makroYaz(bellek) {
      return this.#islem(async () => {
        this.#hazirOl();
        const yeni = kirp(typeof bellek === 'function' ? bellek([...(await this.#oku('makro'))]) : bellek);
        if (yeni.length >= this.#makroBoyu) throw new Error('Hazır metinler klavyeye sığmıyor. Metni kısalt ya da kullanmadığın birini sil.');
        await this.#uygula([['makro', null, yeni]]);
      });
    }

    dugmeYaz(katman, saga, kod, { gecmis = true } = {}) {
      return this.#islem(async () => {
        this.#hazirOl();
        const yon = saga ? 1 : 0;
        if (!this.#izinli(kod, null, (p) => p.dugme[katman][yon])) throw new Error('Bu göreve izin verilmiyor.');
        await this.#uygula([['dugme', [katman, yon], kod]], gecmis);
      });
    }

    // taninan: dışarıdan gelen dosyada hangi görev kodlarına izin verildiği; verilmezse profil kullanıcının kendisinindir
    profilYukle(p, { taninan = () => true } = {}) {
      return this.#islem(async () => {
        this.#hazirOl();
        const hata = new Error('Bu dosya bu klavyeye ait geçerli bir profil değil.');
        if (!profilGecerli(p)) throw hata;
        await this.#tazele();
        const d = this.durum, fark = [];
        const bilinen = (kod, bul) => {
          if (!taninan(kod) && bul(this.ilk) !== kod && bul(d) !== kod)
            throw new Error('Bu profilde tanınmayan bir görev var, güvenlik için yüklenmedi.');
        };
        p.tuslar.forEach((kod, n) => {
          if (!this.#izinli(kod, n, (o) => o.tuslar[n])) throw hata;
          bilinen(kod, (o) => o.tuslar[n]);
          if (kod !== d.tuslar[n]) fark.push(['tus', n, kod]);
        });
        p.dugme.forEach((yonler, k) => yonler.forEach((kod, yon) => {
          if (!this.#izinli(kod, null, (o) => o.dugme[k][yon])) throw hata;
          bilinen(kod, (o) => o.dugme[k][yon]);
          if (kod !== d.dugme[k][yon]) fark.push(['dugme', [k, yon], kod]);
        }));
        if (p.makro && p.makro.length >= this.#makroBoyu) throw hata;
        if (p.makro && !ayni(kirp(p.makro), d.makro)) fark.unshift(['makro', null, kirp(p.makro)]);
        for (const ad of Object.keys(ISIK)) if (!ayni(p.isik[ad], d.isik[ad])) fark.push(['isik', ad, p.isik[ad]]);
        await this.#uygula(fark);
      });
    }

    // Anında görünür ama kalıcı değildir. Sürüklerken ara değerler atlanır, son değer yazılır.
    async isikYaz(ad, deger) {
      this.#hazirOl();
      if (!isikGecerli(ad, deger)) throw new Error('Geçersiz ışık değeri.');
      this.#isikKuyrugu[ad] = deger;
      this.#isikIsi ??= this.#islem(async () => {
        try {
          if (!this.#kayitsizIsik) {
            this.#kayitliIsik = await this.#isikOku();
            this.#kayitsizIsik = true;
          }
          let siradaki;
          while ((siradaki = Object.keys(this.#isikKuyrugu)[0])) {
            const d = this.#isikKuyrugu[siradaki];
            delete this.#isikKuyrugu[siradaki];
            await this.#yaz('isik', siradaki, d);
            this.durum.isik[siradaki] = d;
          }
        } finally {
          this.#isikKuyrugu = {};
          this.#isikIsi = null;
        }
      });
      return this.#isikIsi;
    }

    // Kaydedilmemiş ışığı bırakır, klavyenin kayıtlı ışığına döner (müzik modu gibi geçici kullanımlar için).
    isikBirak() {
      return this.#islem(async () => {
        if (!this.#kayitsizIsik) return;
        for (const ad of Object.keys(ISIK)) await this.#yaz('isik', ad, this.#kayitliIsik[ad]);
        await this.#parlaklikTuttur(this.#kayitliIsik.parlaklik);
        await this.#isikOku();
        this.#kayitsizIsik = false;
      });
    }

    // Müzik modu yarıda kaldıysa klavye son müzik renginde kalır; eski ışığı geçmişe yazmadan geri koyar.
    isikGeriKoy(isik) {
      return this.#islem(async () => {
        this.#hazirOl();
        if (Object.keys(ISIK).every((ad) => isikGecerli(ad, isik?.[ad])))
          await this.#uygula(Object.keys(ISIK).map((ad) => ['isik', ad, isik[ad]]), false);
      });
    }

    isikKaydet() {
      return this.#islem(async () => {
        this.#hazirOl();
        if (!this.#kayitsizIsik) return;
        const once = this.#kayitliIsik;
        await this.#isikKalici();
        const fark = Object.keys(ISIK).filter((ad) => !ayni(once[ad], this.#kayitliIsik[ad])).map((ad) => ['isik', ad, once[ad]]);
        if (fark.length) this.#gecmis.push(fark);
      });
    }

    geriAl() {
      return this.#islem(async () => {
        this.#hazirOl();
        if (!this.#gecmis.length) return false;
        await this.#uygula(this.#gecmis.at(-1), false);
        this.#gecmis.pop();
        return true;
      });
    }
  }

  g.Via = Via;
  g.profilGecerli = profilGecerli;
})(globalThis);
