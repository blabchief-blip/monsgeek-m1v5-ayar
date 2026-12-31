<p align="center"><img src="docs/banner.png" alt="M1 V5 Ayar, an open source configurator for the MonsGeek M1 V5 VIA keyboard" width="100%"></p>

<h3 align="center"><b>English</b> &nbsp;|&nbsp; <a href="README.tr.md">Türkçe</a></h3>

# M1 V5 Ayar: MonsGeek M1 V5 VIA configurator

A free, open source alternative to MonsGeek Driver and the VIA app for changing the settings of the **MonsGeek M1 V5 VIA** mechanical keyboard (ANSI, `342D:E4C5`). Remap keys, assign shortcuts and macros, set the RGB lighting and paint each key its own colour. It runs in Chrome or Edge through WebHID, with nothing to install and no account. The downloaded copy needs no internet connection. *Ayar* means "settings" in Turkish.

**[▶ Try the live demo](https://blabchief-blip.github.io/monsgeek-m1v5-ayar/?demo&dil=en)**: no keyboard needed.

Have an M1 V5 VIA? [Open the app](https://blabchief-blip.github.io/monsgeek-m1v5-ayar/?dil=en) in Chrome or Edge and connect it, or [download the ZIP](https://github.com/blabchief-blip/monsgeek-m1v5-ayar/archive/refs/heads/main.zip) to use it offline.

The interface is available in English and Turkish; switch with the button at the top right. **Key labels and saved texts assume the Turkish Q layout** in both languages.

![Lighting screen](docs/en-isik.png)

## Features

- **Keys:** remapping, shortcuts, saved texts (macros) for Turkish Q, the knob, the Fn layer
- **Lighting:** live preview of the 46 effects, colour, brightness, speed
- **Per-key colours:** paint keys on screen or type up to 4 letters, then follow the guide to transfer them to the keyboard
- **Dance to music:** the light follows the sound being played or the colours on your screen
- **My keyboard:** key tester that also spots double-typing keys, heat map, printable Fn guide
- **Profiles**, undo, and an automatic backup on first connection

| | |
|---|---|
| ![Painting keys](docs/en-boyama.png) | ![Key tester](docs/en-tus-testi.png) |

## Usage

1. [Download the ZIP](https://github.com/blabchief-blip/monsgeek-m1v5-ayar/archive/refs/heads/main.zip), unzip it and connect the keyboard by cable.
2. Open `index.html` in Chrome or Edge and click **Connect keyboard**.

If the keyboard does not respond, set the switch under Caps Lock to the middle position and press Fn+U. To try the app without a keyboard, use the [live demo](https://blabchief-blip.github.io/monsgeek-m1v5-ayar/?demo&dil=en) or add `?demo` to the address.

## Warnings

- Tested only on the M1 V5 VIA ANSI. The HE/TMR and non-VIA versions use a different protocol.
- The app does not flash firmware, but key and macro changes are written to the keyboard's memory immediately. Use it at your own risk.
- Per-key colour transfer uses an undocumented recording mode of the official firmware. It erases the previous key colours, and the keyboard does not type while recording.
- By factory default, Fn + the key below Esc erases the keyboard's memory. You can disable it in the "While Fn is held" view.
- **Be careful with profile files from other people.** Macros type on your computer by themselves when you press their key, so they can also run commands. The app shows any new macros in the file and asks before loading them; do not approve content you do not recognise.
- Macros are stored as plain text on the keyboard and in the profile files you save. Do not put passwords in them, and check a file before sharing it.

## Privacy

The app does not send any data. The online version is only loaded from GitHub Pages; the downloaded copy does not connect to the internet at all. Settings stay in the browser's local storage. The heat map only counts presses per key; it does not record what you type or in which order. In music mode, sound and screen content are processed in the page and never saved.

## Making Chrome remember the permission

The keyboard reports no serial number, so Chrome asks for permission each time you open the app. The enterprise policy `WebHidAllowDevicesForUrls` can avoid this, but if you add `file:///` to it, **every** local HTML file you open in Chrome can change the keyboard's keys without asking. Do not use it unless you are sure what you are doing.

## Development

```
node --test test.js
```

`via.js` talks to the keyboard, `veri.js` holds the layout and names, `dil.js` holds the English translations, and `isik.js` draws the on-screen light; the other files are the screens. `sahte.js` is the fake keyboard used by the tests and the demo. Code comments and names are in Turkish.

This project is not affiliated with MonsGeek or Akko; trademarks belong to their owners. Key and effect numbers were learned from sources published by QMK, VIA and MonsGeek.

## License

[MIT](LICENSE)
