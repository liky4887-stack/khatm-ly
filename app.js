(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ALG = { name: "ECDSA", namedCurve: "P-256" }, SIG = { name: "ECDSA", hash: "SHA-256" };
  var enc = new TextEncoder(), dec = new TextDecoder();

  // ---------- crypto helpers ----------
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
  function parseLink(h) {
    var m = /^v=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(h);
    if (!m) return null;
    try {
      var arr = JSON.parse(dec.decode(b64uDec(m[1]))), sig = b64uDec(m[2]);
      if (!validArr(arr) || sig.length !== 64) return null;
      return { arr: arr, sig: sig, raw: h };
    } catch (e) { return null; }
  }
  function linkHash(arr, sig) { return "v=" + b64uEnc(enc.encode(JSON.stringify(arr))) + "." + b64uEnc(sig); }
  function getJson(url) { return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(url); return r.json(); }); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function copy(text, note) {
    var done = function () { if (note) { note.hidden = false; setTimeout(function () { note.hidden = true; }, 1800); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done); else done();
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function show(id) {
    ["home", "result", "issue"].forEach(function (v) { $(v).hidden = v !== id; });
    $("tab-verify").className = id === "issue" ? "" : "on"; $("tab-issue").className = id === "issue" ? "on" : "";
    window.scrollTo(0, 0);
  }

  // ---------- verification ----------
  function verifyLink(p) {
    return Promise.all([getJson("issuers.json").catch(function () { return null; }), getJson("revoked.json").catch(function () { return null; })]).then(function (r) {
      var reg = r[0], rev = r[1], a = p.arr, issuerId = a[1];
      var out = { arr: a, reg: reg, rev: rev, issuer: null, state: "", detail: "" };
      if (!reg || !Array.isArray(reg.issuers)) { out.state = "unknown"; out.detail = "تعذر تحميل سجل الجهات. اتصل بالإنترنت مرة واحدة ثم أعد المحاولة."; return out; }
      var iss = reg.issuers.filter(function (x) { return x.id === issuerId; })[0];
      if (!iss) { out.state = "unknown"; out.detail = "جهة الإصدار «" + issuerId + "» غير موجودة في سجل الجهات، فلا يمكن الحكم على الأصالة."; return out; }
      out.issuer = iss;
      return crypto.subtle.importKey("jwk", pubOf(iss.jwk), ALG, false, ["verify"]).then(function (k) { return crypto.subtle.verify(SIG, k, p.sig, msgBytes(a)); }).then(function (ok) {
        if (!ok) { out.state = "tampered"; out.detail = "البيانات لا تطابق التوقيع. تم تغيير الوثيقة أو أن التوقيع غير صحيح."; return out; }
        var rv = rev && Array.isArray(rev.revoked) ? rev.revoked.filter(function (x) { return x.issuer === issuerId && x.serial === a[6]; })[0] : null;
        if (rv) { out.state = "revoked"; out.detail = "التوقيع سليم لكن الجهة ألغت هذه الوثيقة." + (rv.reason ? " السبب: " + rv.reason : ""); return out; }
        if (!rev) out.detail = "تنبيه: تعذر تحميل قائمة الإلغاء، لم يُتحقق من الإلغاء.";
        out.state = "valid"; return out;
      }).catch(function () { out.state = "tampered"; out.detail = "تعذر فحص التوقيع."; return out; });
    });
  }
  var VERDICT = {
    valid: ["ok", "موثّقة: الوثيقة أصلية", "التوقيع سليم، الجهة مسجّلة، والوثيقة غير ملغاة", "check"],
    tampered: ["bad", "تحذير: تم التلاعب بالوثيقة", "لا تعتمد عليها", "x"],
    revoked: ["bad", "الوثيقة ملغاة", "الجهة ألغت هذه الوثيقة", "x"],
    unknown: ["warn", "جهة إصدار غير معروفة", "لا يمكن الحكم على الأصالة", "q"]
  };
  var NS = "http://www.w3.org/2000/svg";
  function sealSvg(kind) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 120 120"); s.setAttribute("class", "seal"); s.setAttribute("aria-hidden", "true");
    function mk(n, at) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); s.appendChild(e); return e; }
    mk("circle", { class: "halo", cx: 60, cy: 60, r: 56, fill: "currentColor", opacity: ".18" });
    mk("circle", { class: "ring", cx: 60, cy: 60, r: 48, stroke: "currentColor" });
    var d = kind === "check" ? "M38 62l15 15 30-34" : kind === "x" ? "M42 42l36 36M78 42L42 78" : "M50 48c0-8 20-8 20 2 0 8-10 8-10 18M60 82v1";
    mk("path", { class: "mark", d: d, stroke: "currentColor" });
    return s;
  }
  function addHistory(p, state) {
    try {
      var h = JSON.parse(localStorage.getItem("khatm-hist") || "[]").filter(function (x) { return x.k !== p.raw; });
      h.unshift({ k: p.raw, n: p.arr[3].slice(0, 40), s: state, t: today() }); localStorage.setItem("khatm-hist", JSON.stringify(h.slice(0, 6)));
    } catch (e) {}
  }
  function renderResult(p) {
    show("result");
    var vd = $("verdict"); vd.textContent = ""; vd.appendChild(el("div", null, "spin")); $("facts").textContent = ""; $("meta").textContent = ""; $("tamper").hidden = true;
    var started = Date.now();
    verifyLink(p).then(function (o) {
      return new Promise(function (r) { setTimeout(function () { r(o); }, Math.max(0, 450 - (Date.now() - started))); });
    }).then(function (o) {
      var V = VERDICT[o.state]; addHistory(p, o.state);
      vd.textContent = ""; var box = el("div", null, "verdict " + V[0]); box.appendChild(sealSvg(V[3]));
      box.appendChild(el("h1", V[1])); box.appendChild(el("p", o.detail || V[2]));
      if (o.state === "valid" && o.issuer && o.issuer.demo) { var c = el("span", "الجهة تجريبية: عرض توضيحي وليس وثيقة حقيقية", "chip demo"); c.style.marginTop = "10px"; box.appendChild(c); }
      vd.appendChild(box);
      var a = o.arr, f = $("facts"), claimed = o.state === "valid" || o.state === "revoked", pre = claimed ? "" : "(غير موثّق) ";
      function row(k, v) { var r = el("div", null, "fact"); r.appendChild(el("dt", k)); r.appendChild(el("dd", v)); f.appendChild(r); }
      row("صاحب الوثيقة", pre + a[3]); row("العنوان / المؤهل", pre + a[4]); row("نوع الوثيقة", pre + a[2]); row("تاريخ الوثيقة", a[5]); row("الرقم المرجعي", a[6]);
      row("الجهة المُصدِرة", o.issuer ? o.issuer.name + " (" + a[1] + ")" : a[1] + " (غير مسجّلة)");
      var m = "issued " + a[7]; if (o.issuer) m += " · key " + o.issuer.fingerprint; if (o.reg && o.reg.updated) m += " · registry " + o.reg.updated; if (o.rev && o.rev.updated) m += " · revocations " + o.rev.updated;
      $("meta").textContent = m;
      $("share").onclick = function () { copy(baseUrl() + "#" + p.raw, $("copied")); };
      if (o.state === "valid") {
        $("tamper").hidden = false;
        $("tamper").onclick = function () { var b = p.arr.slice(), n = b[3]; b[3] = n.slice(0, -1) + (n.slice(-1) === "ا" ? "ب" : "ا"); location.hash = linkHash(b, p.sig); };
      }
    });
  }

  // ---------- home ----------
  var stream = null, scanning = false;
  function homeErr(m) { var e = $("home-err"); if (m) { e.textContent = m; e.hidden = false; } else e.hidden = true; }
  function goText(v) {
    var i = v.indexOf("#v="), h = i >= 0 ? v.slice(i + 1) : v.replace(/^#/, "");
    if (!parseLink(h)) { homeErr("الرمز أو الرابط غير صالح أو تالف."); return false; }
    homeErr(""); stopScan(); location.hash = h; return true;
  }
  function stopScan() { scanning = false; if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } $("scanbox").hidden = true; }
  function startScan() {
    homeErr("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return homeErr("الكاميرا غير متاحة هنا. استخدم «مسح من صورة» أو الصق الرابط.");
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (s) {
      stream = s; var v = $("video"); v.srcObject = s; $("scanbox").hidden = false; v.play(); scanning = true;
      var cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
      (function tick() {
        if (!scanning) return;
        if (v.readyState === v.HAVE_ENOUGH_DATA) {
          cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0);
          var d = cx.getImageData(0, 0, cv.width, cv.height), r = jsQR(d.data, d.width, d.height);
          if (r && r.data && goText(r.data)) return;
        }
        requestAnimationFrame(tick);
      })();
    }).catch(function () { homeErr("لم نتمكن من فتح الكاميرا. اسمح بالوصول أو استخدم «مسح من صورة»."); });
  }
  function scanImage(file) {
    var img = new Image(); img.onload = function () {
      var cv = document.createElement("canvas"), sc = Math.min(1, 1600 / Math.max(img.width, img.height));
      var pw = Math.round(img.width * sc), ph = Math.round(img.height * sc), pad = 48; cv.width = pw + pad * 2; cv.height = ph + pad * 2;
      var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, pad, pad, pw, ph);
      var d = cx.getImageData(0, 0, cv.width, cv.height), r = jsQR(d.data, d.width, d.height, { inversionAttempts: "attemptBoth" });
      URL.revokeObjectURL(img.src);
      if (!r) return homeErr("لم نجد رمز QR في الصورة. جرّب صورة أوضح.");
      goText(r.data);
    }; img.onerror = function () { homeErr("تعذر قراءة الصورة."); }; img.src = URL.createObjectURL(file);
  }
  function initHome() {
    show("home"); stopScan();
    var ex = $("examples");
    if (!ex.firstChild) {
      var L = window.DEMO_LINKS || {};
      [["valid", "وثيقة صحيحة", "ok"], ["revoked", "وثيقة ملغاة", "bad"], ["tampered", "وثيقة تم التلاعب بها", "bad"], ["unknown", "جهة غير معروفة", "warn"]].forEach(function (x) {
        if (!L[x[0]]) return; var a = el("a", null, "exitem"); a.href = L[x[0]]; a.appendChild(el("span", null, "dot " + x[2])); a.appendChild(el("span", "مثال: " + x[1])); ex.appendChild(a);
      });
      $("pasteform").addEventListener("submit", function (e) { e.preventDefault(); goText($("paste").value.trim()); });
      $("scan").onclick = startScan;
      $("scanfile").onchange = function (e) { if (e.target.files[0]) scanImage(e.target.files[0]); e.target.value = ""; };
    }
    try {
      var h = JSON.parse(localStorage.getItem("khatm-hist") || "[]"), box = $("hist"); box.textContent = ""; $("histcard").hidden = !h.length;
      var lab = { valid: "موثّقة", tampered: "متلاعب بها", revoked: "ملغاة", unknown: "غير معروفة" };
      h.forEach(function (x) { var a = el("a", null); a.href = "#" + x.k; a.appendChild(el("span", x.n)); a.appendChild(el("small", (lab[x.s] || "") + " · " + x.t)); box.appendChild(a); });
    } catch (e) {}
  }

  // ---------- issue ----------
  var key = null;
  function kerr(m) { var e = $("k-err"); if (m) { e.textContent = m; e.hidden = false; } else e.hidden = true; }
  function setKey(k) {
    key = k; kerr("");
    $("k-info").hidden = false; $("work").hidden = false;
    $("k-who").textContent = k.name + " (" + k.issuer + ")"; $("k-fp").textContent = k.fp;
    var w = $("k-reg-warn"); w.hidden = true;
    getJson("issuers.json").then(function (reg) {
      var f = (reg.issuers || []).filter(function (x) { return x.id === k.issuer; })[0];
      if (!f) { w.textContent = "هذه الجهة غير مسجّلة في issuers.json، فستظهر وثائقها «جهة غير معروفة». أضف سطر السجل عبر الجهة المشرفة على السجل."; w.hidden = false; }
      else if (f.fingerprint !== k.fp) { w.textContent = "تحذير: بصمة المفتاح لا تطابق المسجّلة لهذا المعرّف، فستفشل الوثائق في التحقق."; w.hidden = false; }
    }).catch(function () {});
    ["d-date", "b-date"].forEach(function (i) { if (!$(i).value) $(i).value = today(); });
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
  function download(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type || "application/json" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function signArr(arr) { return crypto.subtle.importKey("jwk", key.jwk, ALG, false, ["sign"]).then(function (k) { return crypto.subtle.sign(SIG, k, msgBytes(arr)); }); }
  function qrImg(text, cell) { var q = qrcode(0, "M"); q.addData(text); q.make(); var d = document.createElement("div"); d.innerHTML = q.createImgTag(cell, 0); var i = d.firstChild; i.setAttribute("alt", "رمز QR للتحقق"); return i; }

  function setMode(m) {
    ["one", "batch", "revoke"].forEach(function (x) { $("m-" + x).hidden = x !== m; });
    document.querySelectorAll(".subtabs button").forEach(function (b) { b.className = b.dataset.mode === m ? "on" : ""; });
    $("step-out").hidden = true; $("batch-out").hidden = true;
  }
  function initIssue() {
    show("issue");
    if ($("k-gen").dataset.bound) return; $("k-gen").dataset.bound = 1;
    $("k-gen").onclick = genKey;
    $("k-file").onchange = function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { try { loadKeyObj(JSON.parse(t)); } catch (x) { kerr("ملف المفتاح غير صالح."); } }); };
    $("k-demo").onclick = function () { fetch("docs/demo/demo-issuer-private.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(loadKeyObj).catch(function () { kerr("ملف المفتاح التجريبي غير متاح هنا."); }); };
    $("k-dl").onclick = function () { if (key) download(key.issuer + "-private-key.json", JSON.stringify({ issuer: key.issuer, name: key.name, jwk: key.jwk }, null, 1)); };
    $("k-copy").onclick = function () { if (key) copy(JSON.stringify({ id: key.issuer, name: key.name, fingerprint: key.fp, jwk: pubOf(key.jwk) }, null, 1), $("k-copied")); };
    document.querySelectorAll(".subtabs button").forEach(function (b) { b.onclick = function () { setMode(b.dataset.mode); }; });

    $("docform").addEventListener("submit", function (e) {
      e.preventDefault(); var er = $("d-err"); er.hidden = true; var v = function (id) { return $(id).value.trim(); };
      if (!key) { er.textContent = "اختر مفتاح الجهة أولاً."; er.hidden = false; return; }
      var arr = [1, key.issuer, v("d-type"), v("d-name"), v("d-title"), v("d-date"), v("d-serial"), today()];
      if (!validArr(arr) || !arr[3] || !arr[4] || !arr[5] || !arr[6]) { er.textContent = "أكمل كل الحقول المطلوبة."; er.hidden = false; return; }
      signArr(arr).then(function (sig) {
        var h = linkHash(arr, sig), link = baseUrl() + "#" + h;
        $("qr").textContent = ""; $("qr").appendChild(qrImg(link, 5));
        $("c-issuer").textContent = key.name; $("c-kind").textContent = arr[2]; $("c-name").textContent = arr[3]; $("c-title").textContent = arr[4];
        $("c-sm").textContent = "التاريخ " + arr[5] + " · الرقم " + arr[6];
        $("o-link").value = link; $("o-open").href = "#" + h;
        $("o-copy").onclick = function () { copy(link, $("o-copied")); }; $("o-print").onclick = function () { window.print(); };
        $("step-out").hidden = false; $("batch-out").hidden = true; $("step-out").scrollIntoView({ behavior: "smooth" });
      });
    });

    $("b-go").onclick = function () {
      var er = $("b-err"); er.hidden = true;
      if (!key) { er.textContent = "اختر مفتاح الجهة أولاً."; er.hidden = false; return; }
      var rows = $("b-text").value.split(/\r?\n/).map(function (l) { return l.split(/[,\t،]/).map(function (x) { return x.trim(); }); }).filter(function (r) { return r.length >= 3 && r[0]; });
      if (!rows.length) { er.textContent = "اكتب سطراً واحداً على الأقل: الاسم، العنوان، الرقم المرجعي."; er.hidden = false; return; }
      if (rows.length > 60) { er.textContent = "الحد الأقصى 60 وثيقة في الدفعة."; er.hidden = false; return; }
      var type = $("b-type").value, date = $("b-date").value || today(), seen = {}, arrs = [];
      for (var i = 0; i < rows.length; i++) {
        var a = [1, key.issuer, type, rows[i][0], rows[i][1], date, rows[i][2], today()];
        if (!validArr(a) || !a[4] || !a[6]) { er.textContent = "السطر " + (i + 1) + " غير صالح."; er.hidden = false; return; }
        if (seen[a[6]]) { er.textContent = "الرقم المرجعي مكرر في السطر " + (i + 1) + ": " + a[6]; er.hidden = false; return; }
        seen[a[6]] = 1; arrs.push(a);
      }
      Promise.all(arrs.map(signArr)).then(function (sigs) {
        var grid = $("b-grid"); grid.textContent = ""; var csv = "\ufeffname,title,serial,link\r\n";
        arrs.forEach(function (a, i) {
          var link = baseUrl() + "#" + linkHash(a, sigs[i]), m = el("div", null, "mini");
          m.appendChild(qrImg(link, 4)); m.appendChild(el("b", a[3])); m.appendChild(el("span", a[6])); grid.appendChild(m);
          csv += [a[3], a[4], a[6], link].map(function (x) { return '"' + x.replace(/"/g, '""') + '"'; }).join(",") + "\r\n";
        });
        $("b-csv").onclick = function () { download("khatm-batch.csv", csv, "text/csv;charset=utf-8"); }; $("b-print").onclick = function () { window.print(); };
        $("batch-out").hidden = false; $("step-out").hidden = true; $("batch-out").scrollIntoView({ behavior: "smooth" });
      });
    };

    $("r-go").onclick = function () {
      var s = $("r-serial").value.trim(); if (!s || !key) return;
      var line = JSON.stringify({ issuer: key.issuer, serial: s, reason: $("r-reason").value.trim() });
      $("r-out").textContent = line; $("r-out").hidden = false; $("r-copy").hidden = false; $("r-copy").onclick = function () { copy(line); };
    };
  }

  // ---------- router ----------
  function route() {
    var h = location.hash.replace(/^#/, "");
    if (h !== "" && !/^v=/.test(h)) { if (h === "issue") return initIssue(); }
    if (/^v=/.test(h)) { var p = parseLink(h); if (p) return renderResult(p); initHome(); homeErr("الرابط غير صالح أو تالف."); return; }
    initHome();
  }
  window.addEventListener("hashchange", route);
  route();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
