// Klavyeden ve sesten ölçülenler: tuş testi, ısı rengi, müzik rengi.
(function (g) {
  const TITREME_MS = 35; // insan bu kadar hızlı iki kez basamaz

  class TusTesti {
    constructor() { this.sifirla(); }
    sifirla() {
      this.sayilar = {};
      this.titreme = {};
      this.birakma = {};
      this.basili = new Set();
    }
    guncelle(basili, zaman) {
      for (const n of basili) {
        if (this.basili.has(n)) continue;
        this.sayilar[n] = this.basis(n) + 1;
        if (zaman - (this.birakma[n] ?? -Infinity) < TITREME_MS) this.titreme[n] = (this.titreme[n] ?? 0) + 1;
      }
      for (const n of this.basili) if (!basili.has(n)) this.birakma[n] = zaman;
      this.basili = basili;
    }
    basis(n) { return this.sayilar[n] ?? 0; }
    get denenen() { return Object.keys(this.sayilar).length; }
    get supheli() { return Object.keys(this.titreme).map(Number); }
  }

  const SICAKLIK = [[0.08, 0.12, 0.55], [0.1, 0.55, 0.8], [0.95, 0.75, 0.15], [1, 0.12, 0.05]];
  function isiRengi(sayi, enCok) {
    if (!sayi) return [0, 0, 0];
    const v = Math.sqrt(sayi / enCok) * (SICAKLIK.length - 1), i = Math.min(SICAKLIK.length - 2, Math.floor(v));
    return SICAKLIK[i].map((a, k) => a + (SICAKLIK[i + 1][k] - a) * (v - i));
  }

  // Spektrumu tek bir renge çevirir: baslar parlaklığı, tiz-bas dengesi tonu, vuruşlar ton sıçramasını belirler.
  class SesRengi {
    #ortalama = 0; #seviye = 0; #ton = 0; #kayma = 0; #sonVurus = -Infinity;
    guncelle(spektrum, zaman) {
      const ort = (a, b) => { let t = 0; for (let i = a; i < b; i++) t += spektrum[i]; return t / (b - a) / 255; };
      const bas = ort(1, 7), genel = ort(1, 180);
      const vurus = bas > 0.35 && bas > this.#ortalama * 1.3 && zaman - this.#sonVurus > 220;
      this.#ortalama += (bas - this.#ortalama) * 0.06;
      if (vurus) {
        this.#sonVurus = zaman;
        this.#kayma += 0.13;
      }
      let agirlik = 0, toplam = 0;
      for (let i = 1; i < 180; i++) { agirlik += Math.log2(i) * spektrum[i]; toplam += spektrum[i]; }
      if (toplam) this.#ton += (agirlik / toplam / Math.log2(180) - this.#ton) * 0.08;
      this.#seviye = Math.max(this.#seviye * 0.93, vurus ? 1 : Math.min(1, bas * 0.75 + genel * 0.5));
      return { ton: (((this.#ton * 0.8 + this.#kayma) % 1) + 1) % 1, parlaklik: 0.1 + 0.9 * this.#seviye, vurus };
    }
  }

  Object.assign(g, { TusTesti, isiRengi, SesRengi });
})(globalThis);
