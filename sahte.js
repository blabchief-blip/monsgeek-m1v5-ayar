// Testlerin ve ?demo sayfasının kullandığı, bellekte yaşayan klavye.
(function (g) {
  const FABRIKA = {"surum":1,"kimlik":"342D:E4C5","tuslar":[41,58,59,60,61,62,63,64,65,66,67,68,69,76,168,53,30,31,32,33,34,35,36,37,38,39,45,46,42,74,43,20,26,8,21,23,28,24,12,18,19,47,48,49,75,57,4,22,7,9,10,11,13,14,15,51,52,49,40,78,225,100,29,27,6,25,5,17,16,54,55,56,229,82,77,224,227,226,0,0,0,44,0,0,230,21025,228,80,81,79,1,179,177,180,181,175,174,172,171,1,1,1,1,30753,1,31747,1,1,1,1,1,1,1,1,1,1,30762,30761,1,1,1,1,32288,32256,32257,32258,32261,32262,73,1,70,1,1,1,1,1,1,1,1,1,1,1,1,1,30752,1,1,1,1,1,1,1,1,1,178,1,28691,1,168,170,169,1,21028,30759,1,1,28683,1,0,0,0,32263,0,0,1,1,32289,30757,30760,30758,41,58,59,60,61,62,63,64,65,66,67,68,69,76,168,53,30,31,32,33,34,35,36,37,38,39,45,46,42,74,43,20,26,8,21,23,28,24,12,18,19,47,48,49,75,57,4,22,7,9,10,11,13,14,15,51,52,49,40,78,225,100,29,27,6,25,5,17,16,54,55,56,229,82,77,224,226,227,0,0,0,44,0,0,231,21027,228,80,81,79,1,190,189,193,32287,1,1,172,174,171,168,170,169,30753,1,31747,1,1,1,1,1,1,1,1,1,1,30762,30761,1,1,1,1,32288,32256,32257,32258,32261,32262,73,1,70,1,1,1,1,1,1,1,1,1,1,1,1,1,30752,1,1,1,1,1,1,1,1,1,178,1,28691,1,168,170,169,1,21028,30759,1,1,1,1,0,0,0,32263,0,0,1,1,32289,30757,30760,30758,31744,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,32341,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,1,1,1,1,1],"dugme":[[170,169],[170,169],[170,169],[170,169],[170,169]],"isik":{"parlaklik":255,"efekt":13,"hiz":204,"renk":[0,0]}};

  class SahteKlavye {
    constructor() {
      const p = structuredClone(FABRIKA);
      this.tuslar = p.tuslar;
      this.dugmeler = p.dugme;
      this.isik = { 1: [p.isik.parlaklik], 2: [p.isik.efekt], 3: [p.isik.hiz], 4: p.isik.renk };
      this.kayitliIsik = structuredClone(this.isik);
      this.makro = Array(2398).fill(0);
      this.yazmaSayisi = 0;
      this.kayitSayisi = 0;
      this.basili = new Set(); // satır * 15 + sütun
      this.kayitta = false;
      this.renkler = {}; // tuş tuş renk kaydı
      this.fnIlk = true;
      this.dinleyiciler = new Set();
      this.sessiz = false; // kablo çekilmiş gibi: hiç yanıt yok
      this.yazmaYut = false; // yazmayı onaylar ama uygulamaz
      this.yuvarla = false; // gerçek klavye gibi parlaklığı aşağı yuvarlar (200 -> 198, 255 -> 252)
      this.yabanciYanit = false; // önce başka uygulamanın yanıtı gelir
    }
    tus(k, s, t) {
      return this.tuslar[k * 90 + s * 15 + t];
    }
    // Fiziksel basışı ve firmware'in renk kaydını taklit eder.
    bas(n) {
      this.basili.add(n);
      const kod = this.tuslar[n];
      if (kod === 0x7e53) {
        if (this.isik[2][0] !== 45) return;
        this.kayitta = !this.kayitta;
        if (this.kayitta) [this.renkler, this.fnIlk] = [{}, true];
      } else if (this.kayitta) {
        if (kod === 0x5221 && this.fnIlk) this.fnIlk = false;
        else if (!(this.renkler[n] = ((this.renkler[n] ?? 0) + 1) % 8)) delete this.renkler[n];
      }
    }
    birak() {
      this.basili.clear();
    }
    addEventListener(_, f) {
      this.dinleyiciler.add(f);
    }
    removeEventListener(_, f) {
      this.dinleyiciler.delete(f);
    }
    yolla(b) {
      const data = new DataView(Uint8Array.from(b).buffer);
      for (const f of this.dinleyiciler) f({ reportId: 0, data });
    }
    async sendReport(_, veri) {
      const b = [...veri];
      if (b.length !== 32) throw new Error("rapor 32 bayt olmalı");
      if (this.sessiz) return;
      const yaz = (f) => {
        this.yazmaSayisi++;
        if (!this.yazmaYut) f();
      };
      switch (b[0]) {
        case 0x01:
          b[2] = 12;
          break;
        case 0x02:
          for (const n of this.basili) {
            const s = Math.floor(n / 15), t = n % 15;
            b[3 + s * 2 + (t < 8 ? 1 : 0)] |= 1 << t % 8;
          }
          break;
        case 0x04: {
          const kod = this.tus(b[1], b[2], b[3]);
          b[4] = kod >> 8;
          b[5] = kod & 255;
          break;
        }
        case 0x05:
          yaz(() => (this.tuslar[b[1] * 90 + b[2] * 15 + b[3]] = b[4] * 256 + b[5]));
          break;
        case 0x07:
          yaz(() => {
            const v = this.yuvarla && b[2] === 1 ? Math.floor((Math.floor((b[3] * 104) / 256) * 255) / 104) : b[3];
            this.isik[b[2]] = b[2] === 4 ? [b[3], b[4]] : [v];
          });
          break;
        case 0x08:
          this.isik[b[2]].forEach((v, i) => (b[3 + i] = v));
          break;
        case 0x09:
          this.kayitSayisi++;
          this.kayitliIsik = structuredClone(this.isik);
          break;
        case 0x0d:
          [b[1], b[2]] = [this.makro.length >> 8, this.makro.length & 255];
          break;
        case 0x0e:
          for (let i = 0; i < b[3]; i++) b[4 + i] = this.makro[b[1] * 256 + b[2] + i];
          break;
        case 0x0f:
          yaz(() => { for (let i = 0; i < b[3]; i++) this.makro[b[1] * 256 + b[2] + i] = b[4 + i]; });
          break;
        case 0x12:
          for (let i = 0; i < b[3]; i++) {
            const o = b[1] * 256 + b[2] + i;
            const kod = this.tuslar[o >> 1];
            b[4 + i] = o % 2 ? kod & 255 : kod >> 8;
          }
          break;
        case 0x14: {
          const kod = this.dugmeler[b[1]][b[3]];
          b[4] = kod >> 8;
          b[5] = kod & 255;
          break;
        }
        case 0x15:
          yaz(() => (this.dugmeler[b[1]][b[3]] = b[4] * 256 + b[5]));
          break;
        default:
          b[0] = 0xff;
      }
      (g.setImmediate ?? setTimeout)(() => {
        if (this.yabanciYanit) this.yolla([0x01, 0, 12, ...Array(29).fill(0)]);
        this.yolla(b);
      });
    }
  }
  g.SahteKlavye = SahteKlavye;
})(globalThis);
