<p align="center"><img src="docs/banner-tr.png" alt="M1 V5 Ayar, MonsGeek M1 V5 VIA klavyesi için açık kaynak ayar uygulaması" width="100%"></p>

<h3 align="center"><a href="README.md">English</a> &nbsp;|&nbsp; <b>Türkçe</b></h3>

# M1 V5 Ayar: MonsGeek M1 V5 VIA ayar uygulaması

**MonsGeek M1 V5 VIA** mekanik klavyesinin (ANSI, `342D:E4C5`) ayarlarını değiştirmek için MonsGeek Driver'a ve VIA uygulamasına ücretsiz, açık kaynak bir alternatif. Tuşlara görev, kısayol ve makro ata, RGB ışığı ayarla, her tuşu ayrı renge boya. Chrome veya Edge'de WebHID ile çalışır; kurulum ve hesap gerekmez. İndirilen kopya internetsiz de çalışır.

**[▶ Canlı demoyu dene](https://blabchief-blip.github.io/monsgeek-m1v5-ayar/?demo&dil=tr)**: klavye gerekmez.

M1 V5 VIA klavyen varsa Chrome veya Edge'de [uygulamayı aç](https://blabchief-blip.github.io/monsgeek-m1v5-ayar/?dil=tr) ve klavyeni bağla ya da internetsiz kullanmak için [ZIP dosyasını indir](https://github.com/blabchief-blip/monsgeek-m1v5-ayar/archive/refs/heads/main.zip).

Arayüzü Türkçe ve İngilizcedir, sağ üstteki düğmeyle değişir. Tuş adları ve hazır metinler iki dilde de Türkçe Q'ya göredir.

![Işık ekranı](docs/isik.png)

## Özellikler

- **Tuşlar:** görev atama, kısayollar, Türkçe Q'ya göre hazır metinler (makro), ayar düğmesi, Fn katmanı
- **Işık:** 46 efektin canlı önizlemesi, renk, parlaklık, hız
- **Tuşları tek tek boya:** ekranda boya ya da 4 harfe kadar yazı yaz, yönergeyle klavyeye aktar
- **Müzikle dans:** ışık, çalan sese veya ekran rengine göre değişir
- **Klavyem:** tuş testi (çift basan tuşları da bulur), ısı haritası, yazdırılabilir Fn rehberi
- **Profiller**, geri alma ve ilk bağlantıda otomatik yedek

| | |
|---|---|
| ![Boyama](docs/boyama.png) | ![Tuş testi](docs/tus-testi.png) |

## Kullanım

1. [ZIP dosyasını indir](https://github.com/blabchief-blip/monsgeek-m1v5-ayar/archive/refs/heads/main.zip), klasöre çıkar, klavyeyi kabloyla bağla.
2. `index.html` dosyasını Chrome veya Edge ile aç, **Klavyeyi bağla** de.

Yanıt vermezse Caps Lock altındaki anahtarı ortaya al ve Fn+U bas. Klavyesiz denemek için [canlı demoyu](https://blabchief-blip.github.io/monsgeek-m1v5-ayar/?demo&dil=tr) aç ya da adresin sonuna `?demo` ekle.

## Uyarılar

- Yalnızca M1 V5 VIA ANSI ile denendi. HE/TMR ve VIA'sız sürümler farklı protokol kullanır.
- Uygulama firmware yüklemez, ama tuş ve makro değişiklikleri klavyenin belleğine hemen yazılır. Kullanım riski sana aittir.
- Tuş tuş renk aktarımı, resmi firmware'in belgelenmemiş kayıt modunu kullanır. Önceki tuş renklerini siler ve kayıt sırasında klavye yazı yazmaz.
- Fabrika ayarında Fn + `"` klavyenin belleğini siler. "Fn basılıyken" görünümünden kapatılabilir.
- **Başkasının profil dosyasına dikkat et.** Makrolar bastığında bilgisayarına kendiliğinden yazı yazar, yani komut da çalıştırabilir. Uygulama dosyadaki yeni makroları gösterip onay ister; tanımadığın bir içeriği onaylama.
- Makrolar klavyede ve kaydettiğin profil dosyalarında açık metin olarak durur. Şifre koyma, dosyayı paylaşmadan önce içine bak.

## Gizlilik

Uygulama veri göndermez. Çevrimiçi sürüm yalnızca GitHub Pages'ten yüklenir; indirilen kopya internete hiç bağlanmaz. Ayarlar tarayıcının yerel deposunda kalır. Isı haritası yalnızca tuş başına basış sayar, yazılanı ya da sırasını tutmaz. Müzik modundaki ses ve ekran görüntüsü sayfada işlenir, kaydedilmez.

## Chrome'un izni hatırlaması

Klavye seri numarası bildirmediği için Chrome izni her açılışta yeniden ister. Kurumsal `WebHidAllowDevicesForUrls` kuralı bunu aşabilir, ama kurala `file:///` yazarsan Chrome'da açtığın **her** yerel HTML dosyası klavyenin tuşlarını sormadan değiştirebilir. Ne yaptığından emin değilsen kullanma.

## Geliştirme

```
node --test test.js
```

`via.js` klavyeyle konuşur, `veri.js` yerleşim ve adları, `dil.js` İngilizce çevirileri tutar, `isik.js` ekrandaki ışığı çizer; diğer dosyalar ekranlardır. `sahte.js` testlerin ve demonun kullandığı sahte klavyedir.

MonsGeek veya Akko ile bağlantısı yoktur; markalar sahiplerine aittir. Tuş ve efekt numaraları QMK, VIA ve MonsGeek'in yayımladığı kaynaklardan öğrenildi.

## Lisans

[MIT](LICENSE)
