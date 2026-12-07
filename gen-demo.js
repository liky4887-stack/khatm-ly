// Generates the DEMO issuer key, registry and example links. Run: node gen-demo.js
// The demo private key is published on purpose (docs/demo/demo-issuer-private.json): the demo issuer is labeled "تجريبي" and has no real authority.
const { webcrypto: c } = require('crypto'); const fs = require('fs');
const b64u = b => Buffer.from(b).toString('base64url');
function msg(a){ return new TextEncoder().encode(JSON.stringify(a)); }
(async () => {
  const kp = await c.subtle.generateKey({ name:'ECDSA', namedCurve:'P-256' }, true, ['sign','verify']);
  const priv = await c.subtle.exportKey('jwk', kp.privateKey), pub = await c.subtle.exportKey('jwk', kp.publicKey);
  const pubClean = { kty:pub.kty, crv:pub.crv, x:pub.x, y:pub.y };
  const fp = Buffer.from(await c.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([pub.crv,pub.x,pub.y])))).toString('hex').slice(0,32);
  fs.writeFileSync('docs/demo/demo-issuer-private.json', JSON.stringify({ issuer:'demo-issuer', name:'جهة تجريبية (مثال)', jwk:priv }, null, 1));
  fs.writeFileSync('issuers.json', JSON.stringify({ updated:'2026-12-07', note:'سجل تجريبي. الجهة الوحيدة فيه تجريبية ولا تمثل أي جهة حقيقية.', issuers:[{ id:'demo-issuer', name:'جهة تجريبية (مثال)', demo:true, fingerprint:fp, jwk:pubClean }] }, null, 1));
  fs.writeFileSync('revoked.json', JSON.stringify({ updated:'2026-12-07', revoked:[{ issuer:'demo-issuer', serial:'EX-0002', reason:'مثال: ألغيت لأن البيانات كانت خاطئة' }] }, null, 1));
  const key = await c.subtle.importKey('jwk', priv, { name:'ECDSA', namedCurve:'P-256' }, false, ['sign']);
  async function link(arr){ const s = await c.subtle.sign({ name:'ECDSA', hash:'SHA-256' }, key, msg(arr)); return '#v=' + b64u(JSON.stringify(arr)) + '.' + b64u(s); }
  const ex = {
    valid: [1,'demo-issuer','شهادة جامعية','مثال: سارة محمد','مثال: بكالوريوس علوم الحاسوب','2026-07-15','EX-0001','2026-12-07'],
    revoked: [1,'demo-issuer','خطاب عمل','مثال: علي أحمد','مثال: مهندس برمجيات','2026-09-01','EX-0002','2026-12-07'],
    unknown: [1,'other-issuer','شهادة تدريب','مثال: نور خالد','مثال: دورة تحليل البيانات','2026-10-10','EX-0003','2026-12-07']
  };
  const links = { valid: await link(ex.valid), revoked: await link(ex.revoked) };
  // unknown issuer: signed by demo key but claims another id; tampered: valid link with changed name
  const u = await c.subtle.sign({ name:'ECDSA', hash:'SHA-256' }, key, msg(ex.unknown));
  links.unknown = '#v=' + b64u(JSON.stringify(ex.unknown)) + '.' + b64u(u);
  const t = JSON.parse(JSON.stringify(ex.valid)); t[2+1-1+0]; t[3] = 'مثال: سارة محمود';
  const sv = links.valid.split('.')[1];
  links.tampered = '#v=' + b64u(JSON.stringify(t)) + '.' + sv;
  fs.writeFileSync('demo-links.js', 'window.DEMO_LINKS=' + JSON.stringify(links) + ';\n');
  console.log('fp', fp);
})();
