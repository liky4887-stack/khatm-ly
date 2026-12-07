# ختم (Khatm)

وثائق وشهادات موقّعة رقمياً برمز QR، تُفحص داخل المتصفح بدون خادم وبدون إنترنت بعد أول تحميل.
Static web app: Arabic, RTL, mobile first, installable (PWA), offline after first load. No backend, no accounts, no analytics.

## How it works
- Issuer creates an ECDSA P-256 key in the browser (WebCrypto). The private key never leaves the device (download it and keep it safe).
- A document is the array `[1, issuerId, type, holder, title, docDate, serial, issuedDate]`. The signature (SHA-256, raw 64 bytes) covers `JSON.stringify(array)` in UTF-8. The link is `#v=<base64url(array)>.<base64url(signature)>` and goes in the QR.
- Verifier loads `issuers.json` (public keys of registered issuers) and `revoked.json` (revoked serials), verifies the signature, and shows one of: موثّقة / تم التلاعب / ملغاة / جهة غير معروفة.
- Offline: the service worker caches the app and the last copy of both JSON files. Revocation freshness depends on the last time the device was online (the verify page shows the registry and revocation dates).

## Files
`index.html`, `style.css`, `app.js`, `sw.js`, `manifest.json`, `icon.svg`, `issuers.json`, `revoked.json`, `demo-links.js`, `gen-demo.js` (regenerates the demo issuer, registry and example links), `vendor/qrcode.js` (qrcode-generator 2.0.4, MIT, Kazuhiko Arase), `docs/` (pitch, screenshots, browser test, demo key).

## Demo data
The only issuer in `issuers.json` is "جهة تجريبية (مثال)". Its private key is published in `docs/demo/demo-issuer-private.json` ON PURPOSE so anyone can try issuing. It has no real authority. All example documents say "مثال". Before real use, delete the demo issuer and its private key.

## Honest limits
- A valid signature proves the data is unchanged and was signed by the holder of that key. It does NOT prove the issuer is a real university or ministry: that requires a registry run by a trusted authority. The registry in this repo is a demo.
- Revocation is a static list; no key rotation or key escrow (lost key = re-issue).
- No national ID binding. Not assessed as a "qualified" electronic signature under Libya's Law No. 6 of 2022 (not verified which level it requires).
- No blockchain, and none is needed.
- To change issuers or revocations, edit the JSON files and redeploy.

## Test
`node docs/browser-test.js` (needs puppeteer-core and Chrome; paths are set for the build machine). Covered: valid, revoked, tampered, unknown issuer, tamper button, issuing with demo key and a fresh key, HTML-injection payload (rendered as text), malformed link, offline verification after the service worker installs.
