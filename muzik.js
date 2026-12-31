'use strict';
// Müzikle dans: bilgisayardaki sese ya da ekran rengine göre klavye ışığını canlı değiştirir.
// Klavye bu sırada kalıcı bellek yazmaz; durunca kayıtlı ışığına döner.
const ODUNC_ANAHTARI = 'm1v5-odunc-isik';
let muzik = null; // { kaynak: ses | ekran, akis, renk, parlaklik, tavan }

function muzikKur() {
  $('muzik-ac').onclick = muzikAc;
  $('muzik-dur').onclick = () => muzikDur();
  for (const b of $('muzik-kaynak').children) b.onclick = () => { muzik.kaynak = b.dataset.kaynak; muzikCiz(); };
}

async function muzikAc() {
  const v = via;
  let akis = null;
  if (!DEMO) {
    try {
      akis = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 15 },
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false },
        systemAudio: 'include',
      });
    } catch (e) {
      if (e.name !== 'NotAllowedError') hataBildir(e);
      return; // pencere kapatıldıysa sessizce vazgeç
    }
  }
  if (via !== v || !v) return akis?.getTracks().forEach((t) => t.stop());
  const sesli = DEMO || akis.getAudioTracks().length > 0;
  try {
    await isikBosalt();
  } catch (e) {
    akis?.getTracks().forEach((t) => t.stop());
    return hataBildir(e);
  }
  if (via !== v) return akis?.getTracks().forEach((t) => t.stop());
  depo.yaz(ODUNC_ANAHTARI, v.durum.isik);
  muzik = { kaynak: sesli ? 'ses' : 'ekran', sesli, akis, renk: [1, 1, 1], parlaklik: 0.2, tavan: Math.max(60, v.durum.isik.parlaklik) };
  akis?.getVideoTracks()[0]?.addEventListener('ended', () => muzikDur());
  document.documentElement.classList.add('studyo', 'muzik');
  $('muzik-panel').hidden = false;
  for (const id of ['dil', 'geri', 'profiller']) $(id).hidden = true;
  $('klavye').inert = true;
  isigiAyarla();
  muzikCiz();
  $('muzik-dur').focus({ preventScroll: true });
  muzik.calan = muzikCal(v, muzik);
}

async function muzikCal(v, m) {
  const ses = new SesRengi(), spektrum = new Uint8Array(512);
  const tuval = Object.assign(document.createElement('canvas'), { width: 32, height: 18 }).getContext('2d', { willReadFrequently: true });
  let olcer, baglam, video;
  try {
    if (m.akis?.getAudioTracks().length) {
      baglam = new AudioContext();
      olcer = baglam.createAnalyser();
      olcer.fftSize = 1024;
      olcer.smoothingTimeConstant = 0.55;
      baglam.createMediaStreamSource(m.akis).connect(olcer);
    }
    if (m.akis) {
      video = Object.assign(document.createElement('video'), { srcObject: m.akis, muted: true });
      video.play().catch(() => {});
    }
    await v.isikYaz('efekt', 1);
    let ekran = [0, 0, 0.2];
    while (muzik === m && via === v) {
      await vurus();
      if (muzik !== m || via !== v) break;
      const t = performance.now();
      let ton, doygunluk, parlaklik;
      if (m.kaynak === 'ses') {
        if (olcer) olcer.getByteFrequencyData(spektrum);
        else demoSes(spektrum, t);
        const r = ses.guncelle(spektrum, t);
        [ton, doygunluk, parlaklik] = [r.ton, 1, r.parlaklik];
        if (r.vurus && !sakin.matches) motor.dalga({ x: 8.4, y: 3.3 }, m.renk, 17);
      } else {
        const hedef = video ? ekranRengi(tuval, video) : [Math.sin(t / 2600), Math.sin(t / 3100 + 2), Math.sin(t / 3700 + 4)].map((x) => x / 2 + 0.5);
        ekran = ekran.map((x, i) => x + (hedef[i] - x) * 0.12);
        const ust = Math.max(...ekran, 0.001);
        const [h, s] = renktenHs('#' + ekran.map((x) => Math.round((x / ust) * 255).toString(16).padStart(2, '0')).join(''));
        [ton, doygunluk, parlaklik] = [h / 255, Math.min(1, (s / 255) * 1.5), 0.12 + 0.88 * ust];
      }
      const hs = [Math.round(ton * 255), Math.round(doygunluk * 255)];
      m.renk = [1, 3, 5].map((i) => parseInt(hsdenRenk(hs).slice(i, i + 2), 16) / 255);
      m.parlaklik = parlaklik;
      motor.uyan();
      v.isikYaz('renk', hs).catch(() => {});
      await v.isikYaz('parlaklik', Math.round(parlaklik * m.tavan));
    }
  } catch (e) {
    if (via === v) hataBildir(e);
    if (muzik === m) setTimeout(muzikDur); // muzikDur bu işlevin bitmesini bekler
  } finally {
    m.akis?.getTracks().forEach((t) => t.stop());
    baglam?.close();
  }
}

function ekranRengi(c, video) {
  if (video.readyState < 2) return [0, 0, 0.1];
  c.drawImage(video, 0, 0, 32, 18);
  const p = c.getImageData(0, 0, 32, 18).data;
  let r = 0, g = 0, b = 0, w = 0.001;
  for (let i = 0; i < p.length; i += 4) {
    const a = 0.05 + (Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2])) / 255; // renkli noktalar ağır basar
    r += p[i] * a; g += p[i + 1] * a; b += p[i + 2] * a; w += a;
  }
  return [r, g, b].map((x) => x / w / 255);
}

function demoSes(s, t) {
  const v = Math.exp(-((t % 520) / 130)), melodi = 60 + 50 * Math.sin(t / 1900);
  for (let i = 0; i < s.length; i++) s[i] = Math.min(255, (i < 8 ? 235 * v : 0) + 120 * Math.exp(-(((i - melodi) / 22) ** 2)) + 12);
}

async function muzikDur() {
  if (!muzik) return;
  const { calan } = muzik;
  muzik = null;
  const v = via;
  document.documentElement.classList.remove('studyo', 'muzik');
  $('muzik-panel').hidden = true;
  motor.kaynak = () => [0, 0, 0];
  if (!v) return;
  for (const id of ['dil', 'geri', 'profiller']) $(id).hidden = false;
  try {
    await calan; // yolda kalan son renk, geri konan ışığın üstüne yazılmasın
    await v.isikBirak();
    depo.yaz(ODUNC_ANAHTARI, null);
  } catch (e) {
    if (via === v) hataBildir(e);
  }
  if (via !== v) return;
  ciz();
  $('muzik-ac').focus({ preventScroll: true });
}

// Uygulama müzik sırasında kapandıysa klavye son renkte kalmıştır.
async function isigiKurtar(v) {
  const isik = depo.oku(ODUNC_ANAHTARI, null);
  if (!isik) return;
  await v.isikGeriKoy(isik);
  depo.yaz(ODUNC_ANAHTARI, null);
}

function muzikCiz() {
  for (const b of $('muzik-kaynak').children) {
    b.setAttribute('aria-pressed', b.dataset.kaynak === muzik.kaynak);
    b.disabled = b.dataset.kaynak === 'ses' && !muzik.sesli;
  }
  $('muzik-metin').textContent = T(muzik.kaynak === 'ses'
    ? 'Bilgisayarında bir şey çal. Baslar parlatır, melodi rengi değiştirir. Klavyende tüm tuşlar birlikte yanar.'
    : muzik.sesli ? 'Klavyen ekranındaki baskın rengi alır.'
      : 'Klavyen ekranındaki baskın rengi alır. Ses paylaşılmadı; müzik için durdurup yeniden başlat ve "Sistem sesini paylaş"ı aç.');
}
