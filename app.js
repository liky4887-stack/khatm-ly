(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ALG = { name: "ECDSA", namedCurve: "P-256" }, SIG = { name: "ECDSA", hash: "SHA-256" };
  var enc = new TextEncoder(), dec = new TextDecoder();

  // ---------- helpers ----------
  function b64uEnc(bytes) { var s = ""; new Uint8Array(bytes).forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function b64uDec(str) { var b = str.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; var bin = atob(b), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  function msgBytes(arr) { return enc.encode(JSON.stringify(arr)); }
  function pubOf(jwk) { return { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y }; }
  function fingerprint(jwk) {
    return crypto.subtle.digest("SHA-256", enc.encode(JSON.stringify([jwk.crv, jwk.x, jwk.y]))).then(function (h) {
      return Array.from(new Uint8Array(h)).map(function (b) { return ("0" + b.toString(16)).slice(-2); }).join("").slice(0, 32);
    });
  }
  function baseUrl() { return location.href.split("#")[0]; }
  function validArr(a) {
    if (!Array.isArray(a) || a.length !== 8 || a[0] !== 1) return false;
    for (var i = 1; i < 8; i++) if (typeof a[i] !== "string" || a[i].length > 200) return false;
    return true;
  }
  function parseLink(h) { // "v=<payload>.<sig>"
    var m = /^v=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(h);
    if (!m) return null;
    try {
      var arr = JSON.parse(dec.decode(b64uDec(m[1])));
      var sig = b64uDec(m[2]);
      if (!validArr(arr) || sig.length !== 64) return null;
      return { arr: arr, sig: sig, raw: h };
    } catch (e) { return null; }
  }
  function getJson(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(url); return r.json(); });
  }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function show(id) {
    ["home", "result", "issue"].forEach(function (v) { $(v).hidden = v !== id; });
    $("tab-verify").className = id === "issue" ? "" : "on"; $("tab-issue").className = id === "issue" ? "on" : "";
    window.scrollTo(0, 0);
  }

  // ---------- verify ----------
  function verifyLink(p) {
    return Promise.all([getJson("issuers.json").catch(function () { return null; }), getJson("revoked.json").catch(function () { return null; })]).then(function (r) {
      var reg = r[0], rev = r[1], a = p.arr, issuerId = a[1];
      var out = { arr: a, reg: reg, rev: rev, issuer: null, state: "", detail: "" };
      if (!reg || !Array.isArray(reg.issuers)) { out.state = "unknown"; out.detail = "تعذر تحميل سجل الجهات. اتصل بالإنترنت مرة واحدة ثم أعد المحاولة."; return out; }
      var iss = reg.issuers.filter(function (x) { return x.id === issuerId; })[0];
      if (!iss) { out.state = "unknown"; out.detail = "جهة الإصدار «" + issuerId + "» غير موجودة في سجل الجهات. لا يمكن الحكم على أصالة الوثيقة."; return out; }
      out.issuer = iss;
      return crypto.subtle.importKey("jwk", pubOf(iss.jwk), ALG, false, ["verify"]).then(function (k) {
        return crypto.subtle.verify(SIG, k, p.sig, msgBytes(a));
      }).then(function (ok) {
        if (!ok) { out.state = "tampered"; out.detail = "البيانات لا تطابق التوقيع. تم تغيير الوثيقة أو أن التوقيع غير صحيح."; return out; }
        var rv = rev && Array.isArray(rev.revoked) ? rev.revoked.filter(function (x) { return x.issuer === issuerId && x.serial === a[6]; })[0] : null;
        if (rv) { out.state = "revoked"; out.detail = "التوقيع سليم لكن الجهة ألغت هذه الوثيقة." + (rv.reason ? " السبب: " + rv.reason : ""); return out; }
        if (!rev) { out.detail = "تنبيه: تعذر تحميل قائمة الإلغاء، لم يُتحقق من الإلغاء."; }
        out.state = "valid"; return out;
      }).catch(function () { out.state = "tampered"; out.detail = "تعذر فحص التوقيع."; return out; });
    });
  }
  var STATES = {
    valid: ["ok", "موثّقة: الوثيقة أصلية ولم تتغير", "التوقيع سليم والجهة مسجّلة والوثيقة غير ملغاة"],
    tampered: ["bad", "تحذير: تم التلاعب بالوثيقة", "لا تعتمد عليها"],
    revoked: ["bad", "ملغاة", "الجهة ألغت هذه الوثيقة"],
    unknown: ["warn", "جهة إصدار غير معروفة", "لا يمكن الحكم على الأصالة"]
  };
  function renderResult(p) {
    show("result");
    var st = $("state"); st.className = "state"; st.textContent = "جارٍ الفحص…"; $("facts").textContent = ""; $("meta").textContent = ""; $("tamper").hidden = true;
    verifyLink(p).then(function (o) {
      var s = STATES[o.state];
      st.className = "state " + s[0]; st.textContent = s[1];
      var sub = el("small", o.detail || s[2]); st.appendChild(sub);
      if (o.state === "valid" && o.issuer && o.issuer.demo) st.appendChild(el("small", "الجهة تجريبية: هذا عرض توضيحي وليس وثيقة حقيقية"));
      var a = o.arr, f = $("facts"), claimed = o.state === "valid" || o.state === "revoked";
      function row(k, v) { f.appendChild(el("dt", k)); f.appendChild(el("dd", v)); }
      var pre = claimed ? "" : "(غير موثّق) ";
      row("صاحب الوثيقة", pre + a[3]); row("العنوان / المؤهل", pre + a[4]); row("نوع الوثيقة", pre + a[2]);
      row("تاريخ الوثيقة", a[5]); row("الرقم المرجعي", a[6]);
      row("الجهة المُصدِرة", o.issuer ? o.issuer.name + " (" + a[1] + ")" : a[1] + " (غير مسجّلة)");
      var m = "تاريخ الإصدار: " + a[7];
      if (o.issuer) m += " · بصمة مفتاح الجهة: " + o.issuer.fingerprint;
      if (o.reg && o.reg.updated) m += " · تحديث سجل الجهات: " + o.reg.updated;
      if (o.rev && o.rev.updated) m += " · تحديث قائمة الإلغاء: " + o.rev.updated;
      $("meta").textContent = m;
      if (o.state === "valid") {
        $("tamper").hidden = false;
        $("tamper").onclick = function () {
          var b = p.arr.slice(); var n = b[3]; b[3] = n.slice(0, -1) + (n.slice(-1) === "ا" ? "ب" : "ا");
          location.hash = "v=" + b64uEnc(enc.encode(JSON.stringify(b))) + "." + b64uEnc(p.sig);
        };
      }
    });
  }

  // ---------- home ----------
  function initHome() {
    show("home");
    var ex = $("examples"); if (ex.firstChild) return;
    var L = window.DEMO_LINKS || {};
    [["valid", "مثال: وثيقة صحيحة"], ["revoked", "مثال: وثيقة ملغاة"], ["tampered", "مثال: وثيقة تم التلاعب بها"], ["unknown", "مثال: جهة غير معروفة"]].forEach(function (x) {
      if (!L[x[0]]) return; var a = el("a", x[1], "btn ghost"); a.href = L[x[0]]; ex.appendChild(a);
    });
    $("pasteform").addEventListener("submit", function (e) {
      e.preventDefault(); var v = $("paste").value.trim(), i = v.indexOf("#v="), er = $("home-err");
      var h = i >= 0 ? v.slice(i + 1) : v.replace(/^#/, "");
      if (!parseLink(h)) { er.textContent = "الرابط غير صالح أو تالف."; er.hidden = false; return; }
      er.hidden = true; location.hash = h;
    });
  }

  // ---------- issue ----------
  var key = null; // {issuer,name,jwk(private),pub,fp}
  function kerr(m) { var e = $("k-err"); if (m) { e.textContent = m; e.hidden = false; } else e.hidden = true; }
  function setKey(k) {
    key = k; kerr("");
    $("k-info").hidden = false; $("step-doc").hidden = false; $("step-out").hidden = true;
    $("k-sum").textContent = "الجهة: " + k.name + " (" + k.issuer + ") · بصمة المفتاح: " + k.fp;
    var w = $("k-reg-warn"); w.hidden = true;
    getJson("issuers.json").then(function (reg) {
      var f = (reg.issuers || []).filter(function (x) { return x.id === k.issuer; })[0];
      if (!f) { w.textContent = "هذه الجهة غير مسجّلة في issuers.json، فستظهر وثائقها «جهة غير معروفة». أضف سطر السجل أدناه عبر الجهة المشرفة على السجل."; w.hidden = false; }
      else if (f.fingerprint !== k.fp) { w.textContent = "تحذير: بصمة المفتاح لا تطابق المسجّلة لهذا المعرّف، فستفشل الوثائق في التحقق."; w.hidden = false; }
    }).catch(function () {});
    if (!$("d-date").value) $("d-date").value = new Date().toISOString().slice(0, 10);
  }
  function genKey() {
    var id = $("k-id").value.trim().toLowerCase(), nm = $("k-name").value.trim();
    if (!/^[a-z0-9][a-z0-9-]{1,29}$/.test(id)) return kerr("المعرّف: حروف إنجليزية صغيرة وأرقام وشرطة، من 2 إلى 30 حرفاً.");
    if (nm.length < 2) return kerr("اكتب اسم الجهة.");
    crypto.subtle.generateKey(ALG, true, ["sign", "verify"]).then(function (kp) { return crypto.subtle.exportKey("jwk", kp.privateKey); }).then(function (jwk) {
      return fingerprint(jwk).then(function (fp) { setKey({ issuer: id, name: nm, jwk: jwk, fp: fp }); });
    });
  }
  function loadKeyObj(o) {
    if (!o || !o.jwk || o.jwk.kty !== "EC" || o.jwk.crv !== "P-256" || !o.jwk.d || typeof o.issuer !== "string") return kerr("ملف المفتاح غير صالح.");
    return crypto.subtle.importKey("jwk", o.jwk, ALG, false, ["sign"]).then(function () { return fingerprint(o.jwk); }).then(function (fp) {
      setKey({ issuer: o.issuer, name: String(o.name || o.issuer).slice(0, 60), jwk: o.jwk, fp: fp });
    }).catch(function () { kerr("ملف المفتاح غير صالح."); });
  }
  function download(name, text) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function initIssue() {
    show("issue");
    if ($("k-gen").dataset.bound) return; $("k-gen").dataset.bound = 1;
    $("k-gen").onclick = genKey;
    $("k-file").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      f.text().then(function (t) { try { return loadKeyObj(JSON.parse(t)); } catch (x) { kerr("ملف المفتاح غير صالح."); } });
    };
    $("k-demo").onclick = function () {
      fetch("docs/demo/demo-issuer-private.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(loadKeyObj).catch(function () { kerr("ملف المفتاح التجريبي غير متاح هنا. حمّله من docs/demo ثم استخدم تحميل ملف."); });
    };
    $("k-dl").onclick = function () { if (key) download(key.issuer + "-private-key.json", JSON.stringify({ issuer: key.issuer, name: key.name, jwk: key.jwk }, null, 1)); };
    $("k-copy").onclick = function () {
      if (!key) return; var entry = JSON.stringify({ id: key.issuer, name: key.name, fingerprint: key.fp, jwk: pubOf(key.jwk) }, null, 1);
      if (navigator.clipboard) navigator.clipboard.writeText(entry); $("k-sum").textContent = "تم نسخ سطر السجل. " + $("k-sum").textContent;
    };
    $("docform").addEventListener("submit", function (e) {
      e.preventDefault(); var er = $("d-err"); er.hidden = true;
      var v = function (id) { return $(id).value.trim(); };
      if (!key) { er.textContent = "اختر مفتاح الجهة أولاً."; er.hidden = false; return; }
      var arr = [1, key.issuer, v("d-type"), v("d-name"), v("d-title"), v("d-date"), v("d-serial"), new Date().toISOString().slice(0, 10)];
      if (!validArr(arr) || !arr[3] || !arr[4] || !arr[5] || !arr[6]) { er.textContent = "أكمل كل الحقول المطلوبة."; er.hidden = false; return; }
      crypto.subtle.importKey("jwk", key.jwk, ALG, false, ["sign"]).then(function (k) { return crypto.subtle.sign(SIG, k, msgBytes(arr)); }).then(function (sig) {
        var h = "v=" + b64uEnc(enc.encode(JSON.stringify(arr))) + "." + b64uEnc(sig), link = baseUrl() + "#" + h;
        var q = qrcode(0, "M"); q.addData(link); q.make();
        $("qr").innerHTML = q.createImgTag(5, 10); $("qr").firstChild.setAttribute("alt", "رمز QR للتحقق");
        var b = $("cert-body"); b.textContent = "";
        b.appendChild(el("div", arr[2])); b.appendChild(el("div", arr[3], "nm")); b.appendChild(el("div", arr[4], "tt"));
        b.appendChild(el("div", "التاريخ: " + arr[5] + " · الرقم: " + arr[6]));
        $("cert-foot").textContent = "الجهة المُصدِرة: " + key.name + " · امسح الرمز للتحقق";
        $("o-link").value = link; $("o-open").href = "#" + h;
        $("o-copy").onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(link); $("o-copied").hidden = false; setTimeout(function () { $("o-copied").hidden = true; }, 1800); };
        $("o-print").onclick = function () { window.print(); };
        $("step-out").hidden = false; $("step-out").scrollIntoView();
      });
    });
  }

  // ---------- router ----------
  function route() {
    var h = location.hash.replace(/^#/, "");
    if (h === "issue") return initIssue();
    if (/^v=/.test(h)) { var p = parseLink(h); if (p) return renderResult(p); initHome(); var e = $("home-err"); e.textContent = "الرابط غير صالح أو تالف."; e.hidden = false; return; }
    initHome();
  }
  window.addEventListener("hashchange", route);
  route();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
