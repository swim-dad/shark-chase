# Vendored code (SYNC-30, SEC-14)

The only outside code in Shark Chase. CJ approved both for QR sync (2026-12-08). They are copied here unchanged,
inlined into the page by `build.py` like everything else (nothing loads from another site, TECH-11), and run only
when a QR code is shown or scanned (each sits inside a function that runs on first use).

| File | Package | Version | License | sha256 |
|---|---|---|---|---|
| `qrcode.js` | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) `dist/qrcode.js` (draws a QR code) | 2.0.4 | MIT (`LICENSE-qrcode-generator.txt`) | `79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c` |
| `jsQR.js` | [jsqr](https://github.com/cozmo/jsQR) `dist/jsQR.js` (reads a QR code from a camera frame) | 1.4.0 | Apache-2.0 (`LICENSE-jsQR.txt`) | `bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859` |

`tests/qr_sync.py` checks the hashes, so a changed copy fails the suite. To update one: `npm pack <package>@<version>`,
read the diff, copy the file over, update the version and hash here and in the test, and ask CJ first (SEC-14).
Dependabot doesn't watch these copies.
