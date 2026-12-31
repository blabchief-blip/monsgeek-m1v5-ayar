# M1 V5 Ayar

MonsGeek M1 V5 **VIA** (ANSI, `342D:E4C5`) klavyesi için sade, Türkçe ayar ekranı. Tarayıcıda çalışır, kurulum ve kütüphane yok.

*A simple, dependency-free WebHID configurator for the MonsGeek M1 V5 VIA (ANSI) keyboard, in Turkish: remapping, shortcuts, macros, lighting, guided per-key colours, music-reactive light, key tester, heat map.*

![Işık ekranı](docs/isik.png)

## Özellikler

- **Tuşlar:** görev atama, kısayollar, Türkçe Q'ya göre makrolar, ayar düğmesi, Fn katmanı
- **Işık:** 46 efektin canlı önizlemesi, renk, parlaklık, hız
- **Tuşları tek tek boya:** ekranda boya ya da 4 harfe kadar yazı yaz, yönergeyle klavyeye aktar
- **Müzikle dans:** ışık, çalan sese veya ekran rengine göre değişir
- **Klavyem:** tuş testi (çift basan tuşları da bulur), ısı haritası, yazdırılabilir Fn rehberi
- **Profiller**, geri alma ve ilk bağlantıda otomatik yedek

| | |
|---|---|
| ![Boyama](docs/boyama.png) | ![Tuş testi](docs/tus-testi.png) |

## Kullanım

1. Depoyu indir, klavyeyi kabloyla bağla.
2. `index.html` dosyasını Chrome veya Edge ile aç, **Klavyeyi bağla** de.

Yanıt vermezse Caps Lock altındaki anahtarı ortaya al ve Fn+U bas. Klavyesiz denemek için adresin sonuna `?demo` ekle.

## Uyarılar

- Yalnızca M1 V5 VIA ANSI ile denendi. HE/TMR ve VIA'sız sürümler farklı protokol kullanır.
- Uygulama firmware yüklemez, ama tuş ve makro değişiklikleri klavyenin belleğine hemen yazılır. Kullanım riski sana aittir.
- Tuş tuş renk aktarımı, resmi firmware'in belgelenmemiş kayıt modunu kullanır. Önceki tuş renklerini siler ve kayıt sırasında klavye yazı yazmaz.
- Fabrika ayarında Fn + `"` klavyenin belleğini siler. "Fn basılıyken" görünümünden kapatılabilir.
- **Başkasının profil dosyasına dikkat et.** Makrolar bastığında bilgisayarına kendiliğinden yazı yazar, yani komut da çalıştırabilir. Uygulama dosyadaki yeni makroları gösterip onay ister; tanımadığın bir içeriği onaylama.
- Makrolar klavyede ve kaydettiğin profil dosyalarında açık metin olarak durur. Şifre koyma, dosyayı paylaşmadan önce içine bak.

## Gizlilik

Uygulama internete bağlanmaz ve veri göndermez. Ayarlar tarayıcının yerel deposunda kalır. Isı haritası yalnızca tuş başına basış sayar, yazılanı ya da sırasını tutmaz. Müzik modundaki ses ve ekran görüntüsü sayfada işlenir, kaydedilmez.

## Chrome'un izni hatırlaması

Klavye seri numarası bildirmediği için Chrome izni her açılışta yeniden ister. Kurumsal `WebHidAllowDevicesForUrls` kuralı bunu aşabilir, ama kurala `file:///` yazarsan Chrome'da açtığın **her** yerel HTML dosyası klavyenin tuşlarını sormadan değiştirebilir. Ne yaptığından emin değilsen kullanma.

## Geliştirme

```
node --test test.js
```

`via.js` klavyeyle konuşur, `veri.js` yerleşim ve adları tutar, `isik.js` ekrandaki ışığı çizer; diğer dosyalar ekranlardır. `sahte.js` testlerin ve demonun kullandığı sahte klavyedir.

MonsGeek veya Akko ile bağlantısı yoktur; markalar sahiplerine aittir. Tuş ve efekt numaraları QMK, VIA ve MonsGeek'in yayımladığı kaynaklardan öğrenildi.

## Lisans

[MIT](LICENSE)
