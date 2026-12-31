// Ekrandaki klavyenin ışığı: efekt formülleri ve ışığın tuş aralarından masaya yayılması.
(function (g) {
  const ORTA = { x: 8.375, y: 3.25 };
  const kesir = (v) => v - Math.floor(v);
  const sinir = (v) => Math.max(0, Math.min(1, v));
  const rasgele = (a, b) => kesir(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

  function hsv(h, s, v) {
    h = kesir(h) * 6;
    const k = (n) => { const m = (n + h) % 6; return v * (1 - s * Math.max(0, Math.min(m, 4 - m, 1))); };
    return [k(5), k(3), k(1)];
  }

  // Firmware'deki efektlerin ekran karşılığı; hız ve renk klavyedekiyle aynı değerlerden gelir.
  // basislar: [{ n, x, y, t }] klavyede basılan tuşlar ve zamanı (ms)
  function efektRengi(e, tus, zaman, { renk: [h8, s8], hiz }, basislar) {
    const h = h8 / 255, s = s8 / 255;
    const t = (zaman * (hiz / 4 + 1)) / 65536;
    const dx = tus.x - ORTA.x, dy = tus.y - ORTA.y;
    const aci = Math.atan2(dy, dx) / (2 * Math.PI), uzak = Math.hypot(dx, dy);
    const serit = (v) => sinir(1 - 2.6 * Math.abs(kesir(v) - 0.5));
    const adim = Math.floor(t * 6), sans = rasgele(tus.n, adim);
    switch (e) {
      case 1: return hsv(h, s, 1);
      case 2: return hsv(tus.satir > 0 && tus.satir < 5 && tus.x > 1.8 && tus.x < 13 ? h : h + hiz / 255, s, 1);
      case 3: return hsv(h + tus.y / 13, s, 1);
      case 4: return hsv(h + tus.x / 17, s, 1);
      case 5: return hsv(h, s, Math.abs(Math.sin(t * Math.PI)));
      case 6: return hsv(h, s * serit(tus.x / 17 - t), 1);
      case 7: return hsv(h, s, serit(tus.x / 17 - t));
      case 8: return hsv(h, s * serit(aci - t), 1);
      case 9: return hsv(h, s, serit(aci - t));
      case 10: return hsv(h, s * serit(aci + uzak / 12 - t), 1);
      case 11: return hsv(h, s, serit(aci + uzak / 12 - t));
      case 12: return hsv(t, s, 1);
      case 13: return hsv(tus.x / 17 - t, s, 1);
      case 14: return hsv(tus.y / 7 - t, s, 1);
      case 15: return hsv((tus.x + Math.abs(dy)) / 17 - t, s, 1);
      case 16: return hsv(uzak / 12 + t, s, 1);
      case 17: return hsv(Math.hypot(Math.abs(dx) - 4.2, dy) / 9 + t, s, 1);
      case 18: return hsv(aci + t, s, 1);
      case 19: return hsv(uzak / 12 - t - aci, s, 1);
      case 20: case 21: case 22: {
        const a = t * 2 * Math.PI, kat = e === 20 ? 0.07 : e === 21 ? 0.12 : 0.09;
        const yan = e === 22 ? Math.abs(dx) - 4.2 : dx;
        return hsv((yan * Math.cos(a) + dy * Math.sin(a)) * kat + (e === 20 ? h : t), s, 1);
      }
      case 23: return sans > 0.88 ? hsv(rasgele(adim, tus.n), 1, 1) : hsv(h, s, 1);
      case 24: return hsv(rasgele(tus.n, Math.floor(t * 3 + rasgele(tus.n, 7))), 1, 1);
      case 25: return hsv(h + 0.05 * Math.sin(t * Math.PI), s, 1);
      case 26: return hsv(h + 0.05 * Math.sin(t * Math.PI + tus.x / 6), s, 1);
      case 27: return hsv(h + 0.05 * Math.sin(t * 2 * Math.PI - tus.x / 2.5), s, 1);
      case 28: return sans > 0.8 ? hsv(rasgele(adim, tus.n), 1, 1) : [0, 0, 0];
      case 29: { const p = Math.floor(tus.x + tus.satir * 17 - t * 24); return rasgele(p, 3) > 0.5 ? hsv(rasgele(p, 9), 1, 1) : [0, 0, 0]; }
      case 30: return rasgele(Math.floor(Math.abs(dx) - t * 8), tus.satir) > 0.6 ? hsv(h, s, 1) : [0, 0, 0];
      case 32: { const k = Math.floor(tus.x); return hsv(0.33, 1, sinir(1 - 1.5 * kesir(t * (0.6 + rasgele(k, 1)) + rasgele(k, 5) - tus.y / 7))); }
    }
    if (e < 31 || e > 44) return [0, 0, 0];

    // Basınca yanan efektler (31 ve 33-44): klavyede gerçekten basılan tuşlardan beslenir.
    let c = [0, 0, 0];
    for (const b of basislar) {
      const gecen = Math.max(0, zaman - b.t) / 1000, sonum = Math.exp(-gecen * (0.8 + hiz / 90));
      const bx = tus.x - b.x, by = tus.y - b.y, d = Math.hypot(bx, by), dalga = Math.exp(-((d - gecen * (4 + hiz / 14)) ** 2));
      const artı = Math.min(Math.abs(bx), Math.abs(by)) < 0.6, capraz = artı || Math.abs(Math.abs(bx) - Math.abs(by)) < 0.6;
      const v = e === 31 ? sonum * Math.exp(-d) * 1.2 : e <= 34 ? (b.n === tus.n ? sonum : 0)
        : e <= 36 ? sonum * sinir(1.2 - d / 3) : e <= 38 ? (artı ? sonum * sinir(1.2 - d / 5) : 0)
        : e <= 40 ? (capraz ? sonum * dalga : 0) : sonum * dalga * 1.4;
      const r = e === 31 ? hsv(0.66 * (1 - sinir(v)), 1, 1) : e === 41 || e === 42 ? hsv(d / 9 + gecen, 1, 1) : hsv(h, s, 1);
      c = c.map((o, i) => sinir(o + r[i] * sinir(v)));
    }
    return c;
  }

  // Tuş ışıklarını düşük çözünürlükte toplar; tarayıcı büyütürken yumuşatır.
  class Isik {
    #ic; #dis; #simdi; #parla; #dalgalar = []; #onceki = 0; #kare = 0;
    constructor(ic, dis, tuslar) {
      this.tuslar = tuslar;
      this.kaynak = () => [0, 0, 0]; // (tuş, zaman) -> [r, g, b]
      this.parlaklik = 1;
      this.yumusak = 0; // renk geçiş süresi, ms
      this.imlec = null; // { x, y, renk }
      this.canli = false;
      this.#simdi = tuslar.map(() => [0, 0, 0]);
      this.#parla = tuslar.map(() => 0);
      this.#ic = this.#hazirla(ic, 26, 16.92, 6.67, 0.085, 0.085);
      this.#dis = this.#hazirla(dis, 9, 27.9, 15.82, 5.58, 4.66);
    }
    #hazirla(tuval, olcek, en, boy, ox, oy) {
      tuval.width = Math.round(en * olcek);
      tuval.height = Math.round(boy * olcek);
      return { c: tuval.getContext('2d'), olcek, ox, oy };
    }
    // Tuşun ışığı bir an parlar, istenirse çevreye dalga yayar.
    vur(n, renk = null) {
      const i = this.tuslar.findIndex((t) => t.n === n);
      if (i < 0) return;
      this.#parla[i] = 1;
      if (renk) this.dalga(this.tuslar[i], renk);
      this.uyan();
    }
    dalga({ x, y }, renk, hiz = 13) {
      if (this.#dalgalar.length < 24) this.#dalgalar.push({ x, y, renk, hiz, t: performance.now() });
      this.uyan();
    }
    uyan() {
      if (!this.#kare) this.#kare = requestAnimationFrame(this.#ciz);
    }
    #leke({ c, olcek, ox, oy }, x, y, r, renk, a) {
      if (a < 0.004) return;
      const px = (x + ox) * olcek, py = (y + oy) * olcek, pr = r * olcek;
      const [kr, kg, kb] = renk.map((v) => Math.round(255 * v));
      const d = c.createRadialGradient(px, py, 0, px, py, pr);
      d.addColorStop(0, `rgb(${kr} ${kg} ${kb} / ${Math.min(1, a)})`);
      d.addColorStop(0.35, `rgb(${kr} ${kg} ${kb} / ${Math.min(1, a) * 0.42})`);
      d.addColorStop(1, `rgb(${kr} ${kg} ${kb} / 0)`);
      c.fillStyle = d;
      c.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    }
    #ciz = (zaman) => {
      this.#kare = 0;
      const dt = Math.min(60, zaman - this.#onceki);
      this.#onceki = zaman;
      this.#dalgalar = this.#dalgalar.filter((d) => zaman - d.t < 1400);
      for (const k of [this.#ic, this.#dis]) {
        k.c.globalCompositeOperation = 'source-over';
        k.c.clearRect(0, 0, k.c.canvas.width, k.c.canvas.height);
        k.c.globalCompositeOperation = 'lighter';
      }
      let oynuyor = this.canli || this.#dalgalar.length > 0;
      const oran = this.yumusak ? 1 - Math.exp(-dt / this.yumusak) : 1;
      this.tuslar.forEach((t, i) => {
        const hedef = this.kaynak(t, zaman), c = this.#simdi[i];
        for (let j = 0; j < 3; j++) {
          c[j] += (hedef[j] - c[j]) * oran;
          if (Math.abs(hedef[j] - c[j]) > 0.004) oynuyor = true;
        }
        this.#parla[i] *= Math.exp(-dt / 130);
        if (this.#parla[i] > 0.01) oynuyor = true;
        let [r, gg, b] = c;
        for (const d of this.#dalgalar) {
          const s = (zaman - d.t) / 1000, u = Math.hypot(t.x - d.x, t.y - d.y);
          const v = Math.exp(-(((u - s * d.hiz) / 0.9) ** 2)) * Math.exp(-s * 2.4) * 0.9;
          r += d.renk[0] * v; gg += d.renk[1] * v; b += d.renk[2] * v;
        }
        const ust = Math.max(r, gg, b);
        if (ust < 0.01) return;
        const renk = [r / ust, gg / ust, b / ust], a = Math.min(1.6, ust) * this.parlaklik * (1 + this.#parla[i] * 0.9);
        const en = Math.max(1, t.w * 0.72);
        for (let p = 0; p < Math.ceil(t.w / 1.6); p++) {
          const x = t.x + (Math.ceil(t.w / 1.6) > 1 ? (p + 0.5 - Math.ceil(t.w / 1.6) / 2) * 1.5 : 0);
          this.#leke(this.#ic, x, t.y, 1.15 * Math.min(en, 1.5), renk, a);
          this.#leke(this.#dis, x, t.y, 4.6, renk, a * 0.062);
        }
      });
      if (this.imlec) {
        this.#leke(this.#ic, this.imlec.x, this.imlec.y, 2.3, this.imlec.renk, 0.85);
        this.#leke(this.#dis, this.imlec.x, this.imlec.y, 6, this.imlec.renk, 0.2);
      }
      if (oynuyor) this.uyan();
    };
  }

  Object.assign(g, { efektRengi, Isik });
})(globalThis);
