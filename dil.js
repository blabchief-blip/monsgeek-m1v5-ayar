// Arayüz dili. Kaynaktaki Türkçe metin anahtardır; İngilizcesi aşağıdaki sözlükten gelir.
// {0} yerine değer, {0|key|keys} yerine değer ve tekil/çoğul sözcük konur.
(function (g) {
  const EN = {
    // Sayfa
    'M1 V5 Ayar': 'M1 V5 Settings', 'Bağlı değil': 'Not connected', 'Geri al': 'Undo', Profiller: 'Profiles', Kaydet: 'Save',
    'Profili dosyaya kaydet': 'Save current settings to a file', 'Dosyadan profil yükle': 'Load profile from a file', 'İlk bağlantıdaki ayarlara dön': 'Restore settings from first connection',
    'Şu anki ayarlara ad ver': 'Name the current settings', 'Profil adı': 'Profile name',
    'Klavyeni bağla': 'Connect your keyboard', 'Klavyeyi bağla': 'Connect keyboard',
    "Kabloyu tak, sonra açılan pencerede MonsGeek Keyboard'u seç. Mevcut ayarların önce yedeklenir.":
      'Plug in the cable, then pick MonsGeek Keyboard in the window that opens. Your current settings are backed up first.',
    Bölüm: 'Section', Tuşlar: 'Keys', Işık: 'Light', Klavyem: 'My keyboard', Katman: 'Layer', Normal: 'Normal', 'Fn basılıyken': 'While Fn is held', Klavye: 'Keyboard',
    'Değiştirmek istediğin tuşa tıkla': 'Click the key you want to change', 'Düğme hareketi': 'Knob action', 'Sola çevir': 'Turn left', 'Sağa çevir': 'Turn right', Bas: 'Press',
    'Bu kısayol klavyedeki tüm ayarları siler. Kapatmak için "Kapalı" görevini seç.': 'This shortcut erases every setting on the keyboard. Choose "Off" to disable it.',
    'Görev ara': 'Search actions', 'Görev grubu': 'Action group', 'Birlikte basılacak tuşlar': 'Keys to hold', 'Kısayolun tuşu': 'Shortcut key',
    'Buraya tıkla, tuşa bas': 'Click here, press a key', 'Yazılacak metin': 'Text to type', 'Seçili tuşa ata': 'Assign to selected key',
    'Tuşa basınca yazılacak metin, örneğin e-posta adresin': 'Text to type when the key is pressed, such as your email address',
    'Bilgisayarın Türkçe Q\'ya ayarlı ve Caps Lock kapalıyken doğru yazar. Şifre yazma, klavyeyi kullanan herkes görebilir.':
      'Only types correctly when your computer\'s keyboard layout is set to Turkish Q and Caps Lock is off. Do not store passwords: anyone who uses this keyboard can type or view them.',
    Efekt: 'Effect', Renk: 'Colour', Parlaklık: 'Brightness', Hız: 'Speed', 'Daha koyu ton için parlaklığı azalt': 'Lower the brightness for a darker shade',
    'Bu efekt basınca yanar. Klavyende bir tuşa bas, burada da görürsün.': 'This effect lights up on key presses. Press a key on your keyboard to see it here too.',
    'Müzik ya da ekranla dans ettir': 'Dance to music or screen', 'Tuşları tek tek boya': 'Paint keys one by one',
    Görünüm: 'View', 'Tuş testi': 'Key test', 'Isı haritası': 'Heat map', 'Fn rehberi': 'Fn guide', Denendi: 'Tested', 'Çift basıyor': 'Double-typed', 'Şu an basılı': 'Pressed now',
    'Baştan başla': 'Start over', Az: 'Few', Çok: 'Many', 'Sayıları sıfırla': 'Reset counts', 'Fn kısayolların': 'Your Fn shortcuts', Yazdır: 'Print',
    'Yalnızca hangi tuşa kaç kez bastığın sayılır; sırası ve yazdıkların tutulmaz, veri bu bilgisayardan çıkmaz. Sayım yalnızca uygulama açık ve klavye kabloyla bağlıyken yapılır.':
      'Only presses per key are counted. What you type and its order are never saved, and the data never leaves this computer. Counting only works while the app is open and the keyboard is connected with a cable.',
    'Müzikle dans': 'Dance to music', 'Klavyen dans ediyor': 'Your keyboard is dancing', 'Işığın kaynağı': 'Light source', 'Sese göre': 'Sound', 'Ekran rengine göre': 'Screen colour', Durdur: 'Stop',
    'Işık stüdyosu': 'Light studio', 'Işık rengi': 'Light colour', 'Hazır düzenler': 'Presets', Çık: 'Back', 'Klavyeye aktar': 'Save to keyboard',

    // Bağlantı ve bildirimler
    'Klavye okunuyor…': 'Reading the keyboard…', 'Demo, klavye bağlı değil': 'Demo, no keyboard connected', Bağlı: 'Connected',
    'Klavye yanıt vermiyor': 'The keyboard is not responding',
    'Kabloyu tak, Caps Lock altındaki anahtarı ortaya al, Fn+U bas. Sonra yeniden dene.': 'Plug in the cable, set the switch under Caps Lock to the middle, and press Fn+U. Then try again.',
    'Bağlantı kesildi': 'Disconnected', 'Kabloyu yeniden tak. Klavye görününce kendiliğinden bağlanır.': 'Plug the cable back in. The app reconnects when the keyboard appears.',
    'İlk yedek tarayıcıda saklanamadı. Profiller menüsünden dosyaya kaydet.': 'The first backup could not be stored in the browser. Save it to a file from the Profiles menu.',
    'Klavyeye ulaşılamadı. Kabloyu çıkarıp yeniden tak.': 'Could not reach the keyboard. Unplug the cable and plug it back in.',
    'Chrome veya Edge gerekiyor': 'Chrome or Edge is required', "Bu uygulama Chrome veya Edge'de çalışır. Sayfayı orada aç.": 'This app works in Chrome or Edge. Open the page there.',
    'Profil yüklendi. Vazgeçersen Geri al.': 'Profile loaded. Use Undo to go back.', 'İlk bağlantıdaki ayarlara dönüldü. Vazgeçersen Geri al.': 'Settings from first connection restored. Use Undo to go back.',
    'Klavyeyle bağlantı kesildi.': 'The connection to the keyboard was lost.', 'Klavye bu komutu desteklemiyor.': 'The keyboard does not support this command.',
    'Klavye yanıt vermedi. Kabloyu tak, Caps Lock altındaki anahtarı ortaya al, Fn+U bas.': 'The keyboard did not respond. Plug in the cable, set the switch under Caps Lock to the middle, and press Fn+U.',
    'Önce klavyeden yedek alınmalı.': 'The keyboard must be backed up first.', 'Değişiklik klavyede doğrulanamadı.': 'The change could not be verified on the keyboard.',
    'Bu göreve izin verilmiyor.': 'This action is not allowed.', 'Geçersiz ışık değeri.': 'Invalid light value.',
    'Bu dosya bu klavyeye ait geçerli bir profil değil.': 'This file is not a valid profile for this keyboard.',
    'Bu profilde tanınmayan bir görev var, güvenlik için yüklenmedi.': 'This profile contains an unknown action, so it was not loaded for safety.',
    'Hazır metinler klavyeye sığmıyor. Metni kısalt ya da kullanmadığın birini sil.': 'The saved texts do not fit on the keyboard. Shorten the text or delete one you do not use.',

    // Tuşlar
    'Fn tuşunu değiştirirsen Fn kısayollarına ulaşamayabilirsin. Devam edilsin mi?': 'If you change the Fn key, you may lose access to the Fn shortcuts. Continue?',
    'Ayar düğmesi': 'Knob', '{0} tuşu, görevi: {1}': '{0} key, action: {1}', '{0} tuşu': '{0} key', 'Şu anki görevi: {0}': 'Current action: {0}', 'Bu adla bir görev yok.': 'No action has this name.',
    'Harf / Rakam': 'Letters / Numbers', Türkçe: 'Turkish', 'Devre dışı': 'Disable', 'Medya / Işık': 'Media / Light', Fare: 'Mouse', Sistem: 'System', Kapalı: 'Off', Kısayol: 'Shortcut', 'Hazır metin': 'Saved text',
    'Başka programın makrosu': 'Macro from another program', '{0}, boş': '{0}, empty', 'Metin {0}': 'Text {0}', 'Metin {0} sil': 'Delete text {0}', Sil: 'Delete',
    'Henüz hazır metin yok. Yukarıya metni yaz, seçili tuşa ata.': 'No saved text yet. Type the text above and assign it to the selected key.',
    '16 hazır metin yeri de dolu. Kullanmadığın birini sil.': 'All 16 saved text slots are in use. Delete one you do not need.', 'Hazır metin silindi. Vazgeçersen Geri al.': 'Saved text deleted. Use Undo to go back.',
    '"{0}" karakteri klavyeden yazılamıyor.': 'The keyboard cannot type the character "{0}".',
    'İçeriği okunamayan kayıt (tuş kombinasyonu olabilir)': 'Unreadable entry (it may be a key combination)', '… ve {0} tane daha': '… and {0} more',
    'Bu dosyada {0} yeni hazır metin (makro) var. Atandığı tuşa basınca bilgisayarına kendiliğinden yazı yazar ve komut çalıştırabilir:':
      'This file contains {0|new saved text (macro)|new saved texts (macros)}. When its key is pressed, a saved text types on your computer by itself and can run commands:',
    'Yalnızca güvendiğin birinin dosyasını yükle. Devam edilsin mi?': 'Only load files from someone you trust. Continue?',

    // Profiller
    '{0} · yüklü': '{0} · loaded', '{0} profilini sil': 'Delete profile {0}', '"{0}" yüklendi. Vazgeçersen Geri al.': '"{0}" loaded. Use Undo to go back.', '"{0}" kaydedildi.': '"{0}" saved.',
    'Tarayıcı profili saklayamadı. Dosyaya kaydetmeyi dene.': 'The browser could not store the profile. Try saving it to a file.',
    '"{0}" profili silinsin mi? Klavyedeki ayarlar değişmez.': 'Delete the profile "{0}"? The settings on the keyboard will not change.',

    // Işık
    'Bu efekt tüm renkleri sırayla gösterir. Seçtiğin renk ne kadar soluksa ışıklar da o kadar soluk yanar.': 'This effect shows all colours in turn. The paler the colour you pick, the paler the lights.',
    'Renk beyazken bu efekt de beyaz yanar. Gökkuşağı için canlı bir renk seç.': 'With white selected, this effect is white too. Pick a vivid colour to get the rainbow.',
    'Bilgisayarında bir şey çal. Baslar parlatır, melodi rengi değiştirir. Klavyende tüm tuşlar birlikte yanar.':
      'Play something on your computer. Bass makes the light brighter and the melody changes its colour. All keys on your keyboard light up together.',
    'Klavyen ekranındaki baskın rengi alır.': 'Your keyboard takes the dominant colour of your screen.',
    'Klavyen ekranındaki baskın rengi alır. Ses paylaşılmadı; müzik için durdurup yeniden başlat ve "Sistem sesini paylaş"ı aç.':
      'Your keyboard takes the dominant colour of your screen. No sound was shared; for music, stop, start again and turn on the option to share system audio.',

    // Stüdyo
    Oyun: 'Gaming', 'Türkçe harfler': 'Turkish letters', 'F tuşları': 'F keys', Temizle: 'Clear', 'Işıkla yaz': 'Spell a word', 'Tuşlara yazı yaz, en çok 4 harf': 'Write on the keys, up to 4 letters',
    '{0} basış': '{0|press|presses}', '{0} tuşu, {1} basış kaldı': '{0} key, {1|press|presses} left', '{0} tuşu, {1}': '{0} key, {1}',
    'Işıkla boya': 'Paint with light', 'Renk seç, tuşlara tıkla ya da basılı tutup sürükle. Bir tuşa aynı renkle yeniden tıklarsan söner.': 'Pick a colour, then click keys or drag across them. Click a key again with the same colour to turn it off.',
    'Aktarırken renkleri klavyendeki tuşlara basarak kaydedersin: boyadığın her tuşa, renginin altındaki sayı kadar bas. Toplam {0} basış.': 'After you click Save to keyboard, you\'ll press each painted key on your keyboard as many times as shown under its colour: {0|press|presses} in total.',
    'Klavye hazırlanıyor': 'Preparing the keyboard', 'Bir saniye.': 'One moment.', 'Klavyedeki ayar düğmesine bas': 'Press the knob on the keyboard',
    'Klavyenin sağ üstündeki yuvarlak düğme. Tüm ışıklar söner, klavyedeki eski tuş renkleri silinir.': 'The round knob at the top right of the keyboard. All lights go out and the old key colours are erased.',
    'Hepsi tamam, ayar düğmesine bir kez daha bas': 'All done, press the knob once more', 'Renkler klavyeye kaydedilir ve tuşlar yeniden yazı yazar.': 'The colours are saved to the keyboard and the keys type again.',
    'Ekranda beyaz görünen tuşlara, klavyende üstlerindeki sayı kadar bas': 'On your keyboard, press each highlighted key the number of times shown',
    '{0} tuş, {1} basış kaldı. Köşedeki küçük işaret hangi tuş olduğunu gösterir. Klavye bu sırada yazmaz. İstediğin an bitirmek için klavyenin sağ üstündeki yuvarlak düğmeye bas; o ana kadarki renkler kaydedilir.':
      '{0|key|keys}, {1|press|presses} left. The small label in each key\'s corner shows which key it is. Your keys won\'t type while you do this. To finish at any time, press the round knob at the top right of your keyboard; any colours you\'ve set so far will be saved.',
    'Klavyende bir harfe bas': 'Press a letter on your keyboard', 'Son aktarma yarıda kalmış. Klavyenin yazıp yazmadığına bakıp düzelteceğim.': 'The last transfer was interrupted. This checks whether the keyboard is typing and fixes it.',
    'Ayar düğmesine bir kez bas': 'Press the knob once', 'Klavye hâlâ renk kaydında, bu yüzden yazmıyor. Düğme kaydı bitirir.': 'The keyboard is still recording colours, so it does not type. The knob ends the recording.',
    'Yarım kaydedildi': 'Partly saved', '{0} tuş istediğin renkte değil. Aynı düzeni yeniden aktarabilirsin.': '{0|key does|keys do} not have the colour you chose. You can save the same design again.',
    'Renkler klavyende': 'The colours are on your keyboard', 'Uygulama kapalıyken de kalır. Klavyen ekrandan farklı görünüyorsa yeniden aktar.': 'They stay when the app is closed. If your keyboard looks different from the screen, save them again.',
    'Boyamaya dön': 'Back to painting', Vazgeç: 'Cancel', Bitir: 'Done',
    'Bu klavyenin yazılımında tuş tuş renk modu yok.': 'The firmware of this keyboard has no per-key colour mode.', 'Klavyen normale döndü. Renkleri yeniden aktarabilirsin.': 'Your keyboard is back to normal. You can save the colours again.',
    Sönük: 'Off', Kırmızı: 'Red', Yeşil: 'Green', Mavi: 'Blue', Sarı: 'Yellow', Mor: 'Purple', Camgöbeği: 'Cyan', Beyaz: 'White',

    // Klavyem
    'Tüm basış sayıları sıfırlansın mı?': 'Reset all press counts?', 'Her tuşa bir kez bas': 'Press every key once', '{0} tuş kaldı': '{0|key|keys} left', 'Bütün tuşlar çalışıyor': 'All keys work',
    'Tek basışta iki kez algılanan: {0}. Bir daha dene; tekrarlarsa tuş anahtarını (switch) değiştir.': '{0} registered twice from a single press. Press it once more; if it keeps happening, the switch under the key may need replacing.',
    "Bastığın tuş burada yanar, denenen tuşlar yeşil kalır. Tek basışta iki kez algılanan olursa kırmızı olur. Çıkmak için Esc'ye iki kez bas.":
      'The key you press lights up here, and tested keys stay green. A key that registers twice from one press turns red. Press Esc twice to leave.',
    'Henüz sayım yok': 'Nothing counted yet', 'En çok: {0}.': 'Most used: {0}.', '{0} tarihinden beri.': 'Since {0}.',
    'Saymayı başlat, klavyeni her zamanki gibi kullan. Çok bastığın tuşlar burada ısınır.': 'Start counting and use your keyboard as usual. The keys you press most heat up here.',
    'Saymayı durdur': 'Stop counting', 'Saymayı başlat': 'Start counting', 'Düğmeyi sağa çevir': 'Turn the knob right', 'Düğmeyi sola çevir': 'Turn the knob left',

    // Görev adları
    'Normal ile aynı': 'Same as Normal', 'Özel tuş düzeni': 'Extra key layout', 'Geri sil': 'Backspace', Boşluk: 'Space', Menü: 'Menu', 'Sol Ctrl': 'Left Ctrl', 'Sol Shift': 'Left Shift', 'Sol Alt': 'Left Alt', 'Sol Win': 'Left Win',
    'Sağ Ctrl': 'Right Ctrl', 'Sağ Shift': 'Right Shift', 'Sağ Win': 'Right Win', 'Sağ {0}': 'Right {0}', 'Bilgisayarı kapat': 'Power off', Uyku: 'Sleep', Uyandır: 'Wake up',
    'Sesi kapat': 'Mute', 'Sesi aç': 'Volume up', 'Sesi kıs': 'Volume down', 'Sonraki parça': 'Next track', 'Önceki parça': 'Previous track', 'Oynat / Duraklat': 'Play / Pause', 'Müzik uygulaması': 'Music app',
    'E-posta': 'Email', 'Hesap makinesi': 'Calculator', Dosyalar: 'Files', 'Web araması': 'Web search', 'Web tarayıcısı': 'Web browser', 'Tarayıcıda geri': 'Browser back', 'Tarayıcıda ileri': 'Browser forward',
    'Yüklemeyi durdur': 'Stop loading', 'Sayfayı yenile': 'Refresh page', 'Sık kullanılanlar': 'Favourites', 'Ekranı aydınlat': 'Screen brighter', 'Ekranı karart': 'Screen dimmer',
    'İmleç yukarı': 'Pointer up', 'İmleç aşağı': 'Pointer down', 'İmleç sola': 'Pointer left', 'İmleç sağa': 'Pointer right', 'Sol tık': 'Left click', 'Sağ tık': 'Right click', 'Orta tık': 'Middle click',
    'Fare geri': 'Mouse back', 'Fare ileri': 'Mouse forward', 'Tekerlek yukarı': 'Wheel up', 'Tekerlek aşağı': 'Wheel down', 'Tekerlek sola': 'Wheel left', 'Tekerlek sağa': 'Wheel right',
    'Win tuşunu kilitle': 'Lock the Win key', 'Çoklu tuş algılama (NKRO)': 'Detect many keys at once (NKRO)', 'Klavye belleğini sil': 'Erase keyboard memory', 'Klavye ışığını aç / kapat': 'Key light on\u00a0/\u00a0off', 'Sonraki efekt': 'Next effect', 'Önceki efekt': 'Previous effect',
    'Sonraki renk': 'Next colour', 'Önceki renk': 'Previous colour', 'Rengi canlandır': 'More vivid', 'Rengi soldur': 'Less vivid', 'Klavye ışığını artır': 'Key light brighter', 'Klavye ışığını azalt': 'Key light dimmer',
    'Efekti hızlandır': 'Faster effect', 'Efekti yavaşlat': 'Slower effect', 'Pil durumu': 'Battery level', 'Kablosuz alıcı (2.4G)': 'Wireless receiver (2.4G)', 'Renk kaydı': 'Colour recording', 'WASD ile okların yerini değiştir': 'Swap WASD and arrows', 'Sağ Ctrl / Menü değiştir': 'Swap Right Ctrl / Menu',
    // Tuş üstü kısa adlar
    Kapat: 'Power', Sessiz: 'Mute', 'Ses +': 'Vol +', 'Ses −': 'Vol −', Sonraki: 'Next', Önceki: 'Prev', Oynat: 'Play', Müzik: 'Music', Hesap: 'Calc', Dosya: 'Files', Ara: 'Search', 'Ekran +': 'Scr +', 'Ekran −': 'Scr −',
    Özel: 'Extra', Kilit: 'Lock', Çoklu: 'Multi', Sıfırla: 'Reset', Canlı: 'Vivid', Soluk: 'Pale', 'Işık +': 'Light +', 'Işık −': 'Light −', 'Hız +': 'Fast', 'Hız −': 'Slow', Pil: 'Battery',

    // Hazır kısayollar
    Kopyala: 'Copy', Yapıştır: 'Paste', Kes: 'Cut', Yinele: 'Redo', 'Tümünü seç': 'Select all', Bul: 'Find', 'Ekran alıntısı': 'Snipping tool', 'Masaüstünü göster': 'Show desktop', 'Bilgisayarı kilitle': 'Lock computer',
    'Emoji paneli': 'Emoji panel', 'Pano geçmişi': 'Clipboard history', 'Görev yöneticisi': 'Task manager', 'Pencereyi kapat': 'Close window', 'Sekmeyi kapat': 'Close tab', 'Kapanan sekmeyi aç': 'Reopen closed tab', 'Pencere değiştir': 'Switch window',

    // Efektler
    'Tek renk': 'Solid colour', 'Harfler ve diğerleri': 'Letters and others', 'Yukarıdan aşağı geçiş': 'Gradient, top to bottom', 'Soldan sağa geçiş': 'Gradient, left to right', 'Nefes alma': 'Breathing',
    'Şerit (doygunluk)': 'Band (saturation)', 'Şerit (parlaklık)': 'Band (brightness)', 'Fırıldak (doygunluk)': 'Pinwheel (saturation)', 'Fırıldak (parlaklık)': 'Pinwheel (brightness)', 'Sarmal (doygunluk)': 'Spiral (saturation)', 'Sarmal (parlaklık)': 'Spiral (brightness)',
    'Tüm klavye renk döngüsü': 'Whole-board colour cycle', 'Gökkuşağı, yatay': 'Rainbow, horizontal', 'Gökkuşağı, dikey': 'Rainbow, vertical', 'Gökkuşağı, ok biçimli': 'Rainbow, chevron', 'Dışarıdan içeri': 'Outside in', 'Çift merkezli': 'Two centres',
    'Gökkuşağı fırıldak': 'Rainbow pinwheel', 'Gökkuşağı sarmal': 'Rainbow spiral', 'Çift fener': 'Dual beacon', 'Gökkuşağı fener': 'Rainbow beacon', 'Gökkuşağı fırıldaklar': 'Rainbow pinwheels', 'Yağmur damlaları': 'Raindrops',
    'Renkli damlalar': 'Coloured drops', 'Ton değiştiren nefes': 'Hue breathing', 'Ton sarkacı': 'Hue pendulum', 'Ton dalgası': 'Hue wave', 'Piksel yağmuru': 'Pixel rain', 'Piksel akışı': 'Pixel flow', 'Piksel fraktal': 'Pixel fractal',
    'Yazdıkça ısınan': 'Typing heat', 'Dijital yağmur': 'Digital rain', 'Basınca yanan, sade': 'Reactive, simple', 'Basınca yanan': 'Reactive', 'Basınca yanan, geniş': 'Reactive, wide', 'Basınca yanan, çoklu geniş': 'Reactive, multi wide',
    'Basınca artı': 'Reactive cross', 'Basınca çoklu artı': 'Reactive multi cross', 'Basınca yıldız': 'Reactive star', 'Basınca çoklu yıldız': 'Reactive multi star', Dalga: 'Splash', 'Çoklu dalga': 'Multi splash',
    'Tek renk dalga': 'Solid splash', 'Tek renk çoklu dalga': 'Solid multi splash', 'Tuş tuş renk': 'Per-key colours',
  };

  const DIL_ANAHTARI = 'm1v5-dil';
  function ilkDil() {
    if (typeof document === 'undefined') return 'tr'; // testler
    const istenen = new URLSearchParams(location.search).get('dil');
    if (istenen === 'tr' || istenen === 'en') return istenen;
    try {
      const kayitli = localStorage.getItem(DIL_ANAHTARI);
      if (kayitli === 'tr' || kayitli === 'en') return kayitli;
    } catch {}
    return navigator.languages.some((l) => l.startsWith('tr')) ? 'tr' : 'en';
  }

  const dil = { kod: ilkDil(), eksik: new Set(), get yerel() { return this.kod === 'tr' ? 'tr' : 'en-GB'; } };
  function T(metin, ...degerler) {
    let m = metin;
    if (dil.kod === 'en') {
      m = EN[metin] ?? metin;
      if (!(metin in EN) && /[çğıöşüÇĞİÖŞÜ]|\{\d/.test(metin) && metin.length > 1) dil.eksik.add(metin);
    }
    if (!degerler.length) return m;
    return m.replace(/\{(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, i, tekil, cogul) =>
      tekil === undefined ? degerler[i] : `${degerler[i]} ${String(degerler[i]) === '1' ? tekil : cogul}`);
  }

  function sayfayiCevir() {
    document.documentElement.lang = dil.kod;
    document.title = T(document.title);
    const gez = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (n) =>
      n.data.trim() && n.parentElement.tagName !== 'SCRIPT' ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT);
    while (gez.nextNode()) {
      const n = gez.currentNode, m = n.data.trim();
      n.data = n.data.replace(m, () => T(m));
    }
    for (const ad of ['placeholder', 'aria-label', 'title'])
      for (const e of document.querySelectorAll(`[${ad}]`)) e.setAttribute(ad, T(e.getAttribute(ad)));
  }

  function dilDegistir() {
    const yeni = dil.kod === 'tr' ? 'en' : 'tr', adres = new URL(location.href);
    try { localStorage.setItem(DIL_ANAHTARI, yeni); } catch {}
    adres.searchParams.set('dil', yeni); // depolama kapalıysa da çalışsın
    location.replace(adres);
  }

  Object.assign(g, { EN, T, dil, dilDegistir });
  if (typeof document !== 'undefined') sayfayiCevir();
})(globalThis);
