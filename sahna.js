/* Bobur izidan: sahna dvigateli. Sahnaning butun mazmuni malumot/<sahna>.json da, bu fayl faqat ko'rsatadi. */
(function () {
  'use strict';
  var SAHNA = 'andijon-darvoza', KALIT = 'bobur-izidan.' + SAHNA, TIL = 'eduhakimov.lang';
  var $ = function (s) { return document.querySelector(s); };
  var D, X, H = { kadr: 0, max: 0, tanlov: null, daraja: 'a2', javob: {} }, til = 'uz', kamera, korilgan = {}, ochiqNuqta = -1, tarjima = false, yurish = 0;
  var TINCH = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- xotira: maxfiy rejimda ham sahifa ishlayveradi ---------- */
  function ol(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function qoy(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function saqla() { qoy(KALIT, JSON.stringify(H)); }

  var UI = {
    uz: { orqaga: 'Orqaga', oldinga: 'Davom etish', natija: 'Tarixda nima bo\'lgan?', oyin: 'O\'yin: bizning taxminimiz', manbada: '"Boburnoma"da', varaq: 'varaq', manba: 'Manbani ochish', tarixchi: 'Tarixchi nimaga shubha qiladi', siz: 'Siz tanlagan yo\'l', boshqa: 'Boshqa yo\'lni sinash', yana: 'Boshidan boshlash', togri: 'To\'g\'ri.', xato: 'Unday emas.', bilasiz: 'Sinovda', dan: 'savoldan', tugri: 'tasi to\'g\'ri', qol: 'Avval javob bering', nuq: 'Uchala belgini oching', shartli: 'Shartli sxema: darvoza, Namozgoh va Chorbog\'ning aniq o\'rni manbada yozilmagan.', yakuniy: 'Sahna lug\'ati', mazmun: 'mazmuni', yop: 'Yopish', qayta: 'Sinovni qayta ishlash' },
    en: { orqaga: 'Back', oldinga: 'Continue', natija: 'What really happened?', oyin: 'Game: our guess', manbada: 'In Babur\'s book', varaq: 'folio', manba: 'Open the source', tarixchi: 'What historians question', siz: 'Your choice', boshqa: 'Try another way', yana: 'Start again', togri: 'Correct.', xato: 'Not quite.', bilasiz: 'Your score:', dan: 'of', tugri: 'correct', qol: 'Answer first', nuq: 'Open all three marks', shartli: 'Not a real plan: the source does not say exactly where the gate, the praying place and the garden were.', yakuniy: 'Words from this scene', mazmun: 'meaning', yop: 'Close', qayta: 'Take the quiz again' }
  };
  var IZOH = {
    darvoza: { uz: 'Bobur Andijon qal\'asi darvozasi oldida. "Boburnoma" qo\'lyozmasi, 1598. Milliy muzey, Dehli.', en: 'Babur near the gate of Andijan. Baburnama manuscript, 1598. National Museum, New Delhi.' },
    quva: { uz: 'Samarqand qo\'shini Quva ko\'prigida. "Boburnoma" qo\'lyozmasi, 1598. Milliy muzey, Dehli.', en: 'The Samarkand army at the Quva bridge. Baburnama manuscript, 1598. National Museum, New Delhi.' },
    xarita: { uz: 'Bugungi relyef va daryo o\'zani. Balandlik: Mapzen Terrain Tiles. Daryo: Natural Earth.', en: 'Modern terrain and river course. Elevation: Mapzen Terrain Tiles. River: Natural Earth.' }
  };
  var JOY = { andijon: ['Andijon', 'Andijan'], axsi: ['Axsi', 'Akhsi'], margilon: ['Marg\'ilon', 'Margilan'], osh: ['O\'sh', 'Osh'], toshkent: ['Toshkent', 'Tashkent'], oratepa: ['O\'ratepa', 'Uratepa'], xojand: ['Xo\'jand', 'Khujand'] };

  function qoch(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '\u201d'); }
  function tipo(s, t) {   // to'g'ri tutuq belgilari va qo'shtirnoqlar
    s = s.replace(/(^|[\s(])"/g, '$1\u201c').replace(/"/g, '\u201d');
    return (t || til) === 'uz' ? s.replace(/([oOgG])'/g, '$1\u02bb').replace(/'/g, '\u02bc') : s.replace(/'/g, '\u2019');
  }
  function T(o, t) { t = t || til; return qoch(tipo(o[t] || o.en || o.uz, t)); }
  function u(k) { return qoch(tipo(UI[til][k])); }
  function matnOl(o) {
    if (til === 'uz' || !(o.a2 || o.b1)) { return T(o); }
    return qoch(tipo(o[H.daraja])).replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, function (_, k, s) {
      return '<button type="button" class="lugat" data-soz="' + k + '">' + (s || k) + '</button>';
    });
  }

  /* ---------- manzara ---------- */
  var Q = {};   // qatlam: {el, eni, boyi}
  function qatlam(nom, eni, boyi, ich, zaxira) {   // zaxira: rasm yuqori va pastdan necha birlik davom etadi
    var d = document.createElement('div'); d.style.width = eni + 'px'; d.style.height = boyi + 'px'; d.innerHTML = ich;
    $('#qatlam').appendChild(d); Q[nom] = { el: d, eni: eni, boyi: boyi, z: zaxira || 0 };
  }
  function rasm(src, uslub) { return '<img alt="" style="' + (uslub || '') + '" decoding="async" data-src="' + src + '">'; }
  function sxema() {
    var uy = '', i, x, y, q = [[250, 260], [310, 225], [380, 200], [455, 215], [520, 245], [235, 330], [300, 305], [370, 285], [445, 300], [520, 325], [245, 410], [560, 400], [570, 470], [285, 465]];
    for (i = 0; i < q.length; i++) { x = q[i][0]; y = q[i][1]; uy += '<path d="M' + x + ' ' + y + 'h42v26h-42z" fill="#8a6a5c"/><path d="M' + (x - 3) + ' ' + y + 'l8 -11h32l8 11z" fill="#c29a78"/><path d="M' + (x + 17) + ' ' + (y + 11) + 'h8v15h-8z" fill="#3b2740"/>'; }
    function daraxt(x, y, r) { return '<ellipse cx="' + x + '" cy="' + (y + r) + '" rx="' + r * .9 + '" ry="' + r * .3 + '" fill="#0004"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#barg)"/>'; }
    var bog = ''; for (i = 0; i < 4; i++) { for (var j = 0; j < 3; j++) { if ((i === 1 || i === 2) && j === 1) { continue; } bog += daraxt(610 + i * 56, 612 + j * 44, 15); } }
    var dv = 'M200 190L420 130L600 200L650 345L566 560L380 600L205 505L155 335Z', bur = '';
    [[200, 190], [310, 160], [420, 130], [510, 165], [600, 200], [608, 453], [566, 560], [472, 580], [380, 600], [292, 552], [205, 505], [180, 420], [155, 335], [177, 262]].forEach(function (p) {
      bur += '<path d="M' + (p[0] - 15) + ' ' + (p[1] - 24) + 'h30v44h-30z" fill="url(#minora)"/><path d="M' + (p[0] - 17) + ' ' + (p[1] - 32) + 'h8v8h5v-8h8v8h5v-8h8v14h-34z" fill="#b79ad0"/>';
    });
    var tog = ''; [[905, 215, 1.2], [845, 200, .8], [965, 235, 1]].forEach(function (p) { var k = p[2] * 90; tog += '<path d="M' + (p[0] - k) + ' ' + p[1] + 'L' + p[0] + ' ' + (p[1] - k * 1.15) + 'L' + (p[0] + k) + ' ' + p[1] + 'Z" fill="url(#tog)"/><path d="M' + (p[0] - k * .28) + ' ' + (p[1] - k * .83) + 'L' + p[0] + ' ' + (p[1] - k * 1.15) + 'L' + (p[0] + k * .28) + ' ' + (p[1] - k * .83) + 'L' + (p[0] + k * .08) + ' ' + (p[1] - k * .7) + 'L' + (p[0] - k * .08) + ' ' + (p[1] - k * .8) + 'Z" fill="#f0dfe6"/>'; });
    return '<svg viewBox="0 0 1000 800" style="overflow:visible"><defs><linearGradient id="yer" x2="1" y2="1"><stop stop-color="#1c2a30"/><stop offset=".5" stop-color="#33422f"/><stop offset="1" stop-color="#5d5630"/></linearGradient><linearGradient id="minora"><stop stop-color="#8d70ad"/><stop offset="1" stop-color="#4d3a70"/></linearGradient><linearGradient id="tog" x2="1" y2="1"><stop stop-color="#a387b8"/><stop offset="1" stop-color="#4a3868"/></linearGradient><radialGradient id="barg" cx=".35" cy=".3"><stop stop-color="#8fbf5e"/><stop offset="1" stop-color="#23502f"/></radialGradient></defs>' +
      '<rect x="-1500" y="-1500" width="4000" height="4000" fill="#1c2a30"/><path d="M-1500 -200H2500V2500H-1500Z" fill="url(#yer)"/>' + tog +
      '<path d="' + dv + '" fill="#9a7d62" stroke="#c4aa7e" stroke-width="66" stroke-linejoin="round"/><path d="' + dv + '" fill="#6d5a4f" stroke="#2c5a72" stroke-width="34" stroke-linejoin="round"/>' + uy +
      '<path d="M340 420L480 405L520 540L385 575L318 520Z" fill="#7b4a3c" stroke="#d99a5b" stroke-width="7" stroke-linejoin="round"/><path d="M385 520v-52q35 -46 70 0v52z" fill="#c9774a"/><path d="M402 520v-36q18 -28 36 0v36z" fill="#2e1a30"/><circle cx="420" cy="440" r="13" fill="#4fa3a6"/>' +
      '<path d="' + dv + '" fill="none" stroke="#6a5290" stroke-width="16" stroke-linejoin="round"/>' + bur +
      '<path d="M632 295h40v84h-40z" fill="#5d4585"/><path d="M640 379v-46q12 -24 24 0v46z" fill="#1a1230"/><path d="M632 287h9v8h7v-8h9v8h6v-8h9v14h-40z" fill="#b79ad0"/>' +
      '<path d="M582 580h250v148h-250z" fill="#486b35" stroke="#c4aa7e" stroke-width="5"/><path d="M582 654h250M707 580v148" stroke="#5fb0bd" stroke-width="7"/>' + bog +
      '<path d="M802 470h108v-62h-108z" fill="#b99b6b"/><path d="M910 470v-74h-14v74z" fill="#e6c98f"/><path d="M896 450v-22q-13 -12 -13 11v11z" fill="#3f7f86"/>' +
      '<g fill="none" stroke-linecap="round"><path id="y-kel" d="M707 580C700 510 735 440 708 372"/><path class="iz-yol" id="y-qala" d="M708 372C680 365 600 390 545 435S470 520 432 528"/><path class="iz-yol" id="y-tog" d="M708 372C760 390 800 390 830 360S850 270 885 228"/><path class="iz-yol" id="y-kut" d="M708 372C725 385 735 400 730 425"/><path id="y-bor" d="M708 372C740 395 760 420 792 432"/></g></svg>';
  }
  function kamHolat(q, k, butun) {
    var m = $('#manzara'), sw = m.clientWidth, toliq = m.clientHeight, sh = toliq - (butun || q.erkin ? $('#rasm-izoh').offsetHeight * .75 : 0), bal = q.boyi + 2 * q.z, s = Math.min(sw / k[2], sh / k[3]);
    if (!butun && !q.erkin) { s = Math.max(s, sw / q.eni, sh / bal); }
    var tx = sw / 2 - (k[0] + k[2] / 2) * s, ty = sh / 2 - (k[1] + k[3] / 2) * s;
    if (q.erkin) { return { s: s, x: tx, y: ty }; }
    if (q.eni * s >= sw) { tx = Math.min(0, Math.max(sw - q.eni * s, tx)); }
    if (bal * s >= sh - 1) { ty = Math.min(q.z * s, Math.max(sh - (q.boyi + q.z) * s, ty)); }
    return { s: s, x: tx, y: ty };
  }
  function kameraQoy(nom, k, butun) {
    var q = Q[nom], yangi = !q.el.classList.contains('bor');
    [].forEach.call(q.el.querySelectorAll('img[data-src]'), function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
    var birinchi = !document.querySelector('#qatlam>.bor');
    if (yangi) { q.el.style.transition = birinchi ? 'none' : 'opacity .7s'; }   // yangi rasm joyida paydo bo'ladi, uchib kelmaydi
    kamera = { nom: nom, k: k, butun: butun }; var h = kamHolat(q, k, butun);
    for (var n in Q) { Q[n].el.classList.toggle('bor', n === nom); }
    q.el.style.transform = 'translate(' + h.x + 'px,' + h.y + 'px) scale(' + h.s + ')';
    if (yangi) { void q.el.offsetWidth; setTimeout(function () { q.el.style.transition = ''; }, 750); }
    [].forEach.call($('#belgilar').children, function (b) {
      b.style.transform = 'translate(' + (h.x + b._x * h.s) + 'px,' + (h.y + b._y * h.s) + 'px)';
    });
  }
  function belgi(tag, cls, x, y, ich) {
    var b = document.createElement(tag); b.className = cls; b._x = x; b._y = y; b.innerHTML = ich; $('#belgilar').appendChild(b); return b;
  }
  /* otliq: sxema ustida yo'l bo'ylab yuradi */
  var NS = 'http://www.w3.org/2000/svg', otliq;
  function otliqYasa() {
    var s = Q.sxema.el.querySelector('svg');
    otliq = document.createElementNS(NS, 'g');
    otliq.innerHTML = '<circle r="37" fill="#130f24" opacity=".5" cy="5"/><clipPath id="doira"><circle r="31"/></clipPath><image href="rasm/bobur-belgi.webp" x="-31" y="-31" width="62" height="62" clip-path="url(#doira)"/><circle r="32" fill="none" stroke="#e9b44c" stroke-width="5"/>';
    s.appendChild(otliq);
  }
  function yur(yollar) {   // [[id, teskari?, ms], ...]
    var men = ++yurish, i = 0;
    function qadam() {
      if (i >= yollar.length || men !== yurish) { return; }
      var y = yollar[i++], p = $('#y-' + y[0]), L = p.getTotalLength(), t0;
      function nuq(f) { var q = p.getPointAtLength(L * (y[1] ? 1 - f : f)); otliq.setAttribute('transform', 'translate(' + q.x + ' ' + q.y + ')'); }
      if (TINCH || !y[2]) { nuq(1); qadam(); return; }
      requestAnimationFrame(function kadr(t) {
        if (men !== yurish) { return; }
        t0 = t0 || t; var f = Math.min(1, (t - t0) / y[2]); nuq(f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2);
        if (f < 1) { requestAnimationFrame(kadr); } else { setTimeout(qadam, 350); }
      });
    }
    qadam();
  }
  function yolBelgi(id) {
    [].forEach.call(document.querySelectorAll('.iz-yol'), function (p) {
      var men = p.id === 'y-' + id;
      p.setAttribute('stroke', id === '*' || men ? '#e9b44c' : 'none'); p.setAttribute('stroke-width', men ? 11 : 6); p.setAttribute('stroke-dasharray', '2 17');
    });
    $('#y-bor').setAttribute('stroke', id === 'tarix' ? '#f0603a' : 'none'); $('#y-bor').setAttribute('stroke-width', 9);
    if (id === 'tarix') { $('#y-qala').setAttribute('stroke', '#f0603a'); $('#y-qala').setAttribute('stroke-width', 9); $('#y-qala').removeAttribute('stroke-dasharray'); }
  }
  var SX = [['Mirzo darvozasi', 'Mirza\'s Gate', 685, 318, 'ikki'], ['Ark', 'Citadel', 330, 480, 'chap'], ['Namozgoh', 'Praying place', 925, 500, 'chap'], ['Chorbog\'', 'Garden', 572, 690, 'chap'], ['O\'zgand tog\'lariga', 'To the Uzgen hills', 985, 92, 'chap']];

  function manzara(k) {
    var b = $('#belgilar'); b.innerHTML = ''; ochiqNuqta = -1;
    if (k.tasvir === 'xarita') {
      (k.nishon || []).forEach(function (n) {
        var p = X.joy[n], el = belgi('div', 'joy' + (n === 'andijon' ? ' asosiy' : '') + (k.zarba === n ? ' zarba' : ''), p[0], p[1], '<i></i><span>' + qoch(tipo(JOY[n][til === 'uz' ? 0 : 1])) + '</span>');
        el.setAttribute('aria-hidden', 'true');
      });
      [].forEach.call(document.querySelectorAll('.yol'), function (p) { p.classList.remove('bor'); void p.getBoundingClientRect(); p.classList.toggle('bor', (k.yol || []).indexOf(p.getAttribute('data-yol')) >= 0); });
    }
    if (k.tasvir === 'sxema') {
      SX.forEach(function (s) { belgi('div', 'joy ' + s[4], s[2], s[3], '<span>' + qoch(tipo(s[til === 'uz' ? 0 : 1])) + '</span>').setAttribute('aria-hidden', 'true'); });
      if (k.otliq === 'tarix') { yolBelgi('tarix'); yur([['kel', 0, 0], ['bor', 0, 2200], ['bor', 1, 1800], ['qala', 0, 2600]]); }
      else if (H.tanlov) { yolBelgi(H.tanlov); yur([['kel', 0, 0], [H.tanlov, 0, 0]]); }
      else { yolBelgi('*'); yur([['kel', 0, 1700]]); }
    } else { yurish++; }
    if (k.nuqtalar) {
      k.nuqtalar.forEach(function (n, i) {
        var el = belgi('button', 'nuqta' + (korilgan[i] ? ' korildi' : ''), n.joy[0], n.joy[1], i + 1);
        el.type = 'button'; el.setAttribute('aria-label', (i + 1) + '. ' + (n.nom[til])); el.setAttribute('aria-pressed', 'false');
        el.onclick = function () { nuqtaOch(k, i); };
      });
    }
    $('#rasm-izoh').innerHTML = k.tasvir === 'sxema' ? u('shartli') : T(IZOH[k.tasvir]);
    kameraQoy(k.tasvir, k.kamera, k.butun);
  }
  function nuqtaOch(k, i) {
    ochiqNuqta = i; korilgan[i] = 1; var n = k.nuqtalar[i];
    [].forEach.call(document.querySelectorAll('[data-nuqta]'), function (b, j) { b.setAttribute('aria-pressed', j === i); });
    [].forEach.call(document.querySelectorAll('.nuqta'), function (b, j) { b.setAttribute('aria-pressed', j === i); if (korilgan[j]) { b.classList.add('korildi'); } });
    kameraQoy(k.tasvir, n.kamera); $('#nuqta-matn').innerHTML = '<p class="asosiy-matn">' + matnOl(n.matn) + '</p>'; boshqaruv();
  }

  /* ---------- varaq ---------- */
  function varaqcha(k) {
    if (!k.manba) { return ''; }
    var q = k.iqtibos;
    return '<div class="varaqcha"><span class="belgi">' + u('manbada') + ', ' + u('varaq') + ' ' + qoch(k.manba.replace(/^f\. /, '')) + '</span>' +
      (q ? '<p class="asl" lang="en">' + qoch(tipo('"' + q.asl + '"', 'en')) + '</p>' + (til === 'uz' ? '<p>' + T({ uz: q.uz }) + '</p>' : '') : '') +
      '<span class="kichik">' + qoch(D.manbalar[D.asosiy_manba].nom) + '</span><br><a href="' + D.manbalar[D.asosiy_manba].havola + '" target="_blank" rel="noopener">' + u('manba') + '</a></div>';
  }
  function yordam(m) {
    if (til !== 'en' || !m) { return ''; }
    return '<div class="yordam">' + ('speechSynthesis' in window ? '<button type="button" data-ish="oqi">Listen</button>' : '') + '<button type="button" data-ish="tarjima" aria-expanded="' + tarjima + '">' + (tarjima ? 'Hide Uzbek' : 'Show in Uzbek') + '</button></div>' +
      (tarjima ? '<p class="tarjima" lang="uz">' + T(m, 'uz') + '</p>' : '');
  }
  function chiz(yangi) {
    var k = D.kadrlar[H.kadr], h = '<h1>' + T(k.sarlavha) + '</h1>';
    document.documentElement.lang = til; document.title = tipo((til === 'uz' ? 'Bobur izidan: ' : 'In Babur\'s footsteps: ') + D.nom[til]);
    $('#nom').textContent = til === 'uz' ? 'Bobur izidan' : 'In Babur\u2019s footsteps';
    $('#daraja').hidden = til !== 'en';
    [].forEach.call(document.querySelectorAll('[data-til]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-til') === til); });
    [].forEach.call(document.querySelectorAll('[data-daraja]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-daraja') === H.daraja); });
    $('#iz').innerHTML = D.kadrlar.map(function (_, i) { return '<i' + (i <= H.kadr ? ' class="otdi"' : '') + '></i>'; }).join('');
    $('#iz').setAttribute('aria-valuemax', D.kadrlar.length); $('#iz').setAttribute('aria-valuenow', H.kadr + 1);

    if (k.tur === 'tanlov' && H.tanlov) {
      var v = k.variantlar.filter(function (a) { return a.id === H.tanlov; })[0];
      h = '<h1>' + T(v.nom) + '</h1><div class="taxmin"><span class="belgi">' + u('oyin') + '</span><p class="asosiy-matn">' + matnOl(v.natija) + '</p>' + yordam(v.natija) + '</div><div class="yordam"><button type="button" data-ish="boshqa">' + u('boshqa') + '</button></div>';
    } else {
      if (k.tur === 'tarix' && H.tanlov) {
        var t = D.kadrlar.filter(function (a) { return a.tur === 'tanlov'; })[0].variantlar.filter(function (a) { return a.id === H.tanlov; })[0];
        h += '<p class="kichik">' + u('siz') + ': ' + T(t.nom).toLowerCase() + '.</p>';
      }
      if (k.matn) { h += '<p class="asosiy-matn">' + matnOl(k.matn) + '</p>' + yordam(k.matn); }
      if (k.tur === 'nuqtalar') {
        h += '<div class="yordam" id="nuqta-tugma">' + k.nuqtalar.map(function (n, i) { return '<button type="button" data-nuqta="' + i + '" aria-pressed="false">' + (i + 1) + '. ' + T(n.nom) + '</button>'; }).join('') + '</div><div id="nuqta-matn" class="quti"></div>';
      }
      if (k.tur === 'tanlov') { h += '<div class="tanlov">' + k.variantlar.map(function (a) { return '<button type="button" data-tanla="' + a.id + '">' + T(a.nom) + '</button>'; }).join('') + '</div>'; }
      if (k.izoh) { h += '<p class="kichik">' + T(k.izoh) + '</p>'; }
      if (k.tur === 'sinov') { h += sinov(k); }
      if (k.tur !== 'tanlov') { h += varaqcha(k); }
      if (k.tarixchi) { h += '<div class="savolli"><span class="belgi">' + u('tarixchi') + '</span>' + matnOl(k.tarixchi) + '</div>'; }
      if (k.tur === 'yakun') { h += yakun(k); }
    }
    $('#matn').innerHTML = h; sozYop();
    if (yangi !== false) { manzara(k); $('#varaq').scrollTop = 0; if (window.innerWidth < 900 && window.scrollY) { window.scrollTo(0, 0); } }
    else if (k.tur === 'nuqtalar' && ochiqNuqta >= 0) { nuqtaOch(k, ochiqNuqta); }
    boshqaruv();
  }
  function tayyor(k) {
    if (k.tur === 'tanlov') { return !!H.tanlov; }
    if (k.tur === 'nuqtalar') { return H.max > H.kadr || k.nuqtalar.every(function (_, i) { return korilgan[i]; }); }
    if (k.tur === 'sinov') { return k.savollar.every(function (_, i) { return H.javob[i] && H.javob[i].tugadi; }); }
    return true;
  }
  function boshqaruv() {
    var k = D.kadrlar[H.kadr], ok = tayyor(k), n = '';
    if (H.kadr) { n += '<button type="button" class="orqaga" data-ish="orqaga">' + u('orqaga') + '</button>'; }
    var s = k.tur === 'sinov' && !ok ? joriySavol(k) : -1;
    if (s >= 0 && H.javob[s] && H.javob[s].tugadi) { n += '<button type="button" class="oldinga" data-ish="keyingi" data-i="' + s + '">' + u('oldinga') + '</button>'; }
    else if (k.tur === 'yakun') { n += '<button type="button" class="oldinga" data-ish="yana">' + u('yana') + '</button>'; }
    else if (k.tur !== 'tanlov' || ok) {
      n += '<button type="button" class="oldinga" data-ish="oldinga"' + (ok ? '' : ' disabled') + '>' + (ok ? (k.tugma ? T(k.tugma) : k.tur === 'tanlov' ? u('natija') : u('oldinga')) : u(k.tur === 'nuqtalar' ? 'nuq' : 'qol')) + '</button>';
    }
    $('#boshqaruv').innerHTML = n;
  }

  /* ---------- sinov ---------- */
  function joriySavol(k) { var i = 0; while (i < k.savollar.length - 1 && H.javob[i] && H.javob[i].otdi) { i++; } return i; }
  function sinov(k) {
    var i = joriySavol(k);
    var s = k.savollar[i], j = H.javob[i] || (H.javob[i] = { b: [], tugadi: false }), h = '<p class="kichik">' + (i + 1) + ' / ' + k.savollar.length + '</p><p class="asosiy-matn"><strong>' + T(s.savol) + '</strong></p>';
    if (s.tur === 'bitta') {
      h += '<div class="tanlov">' + s.variant.map(function (v, n) {
        return '<button type="button" data-javob="' + n + '"' + (j.tugadi ? ' disabled' : '') + ' class="' + (j.tugadi ? (n === s.javob ? 'togri' : n === j.b[0] ? 'xato' : '') : '') + '">' + T(v) + '</button>';
      }).join('') + '</div>';
    } else if (s.tur === 'tartib') {
      h += '<div class="tanlov">' + s.aralash.map(function (n) {
        var o = j.b.indexOf(n);
        return '<button type="button" data-javob="' + n + '"' + (o >= 0 || j.tugadi ? ' disabled' : '') + ' class="' + (o >= 0 ? 'togri' : j.yomon === n ? 'xato' : '') + '">' + (o >= 0 ? '<b>' + (o + 1) + '</b>' : '') + T(s.variant[n]) + '</button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="saralash">' + s.variant.map(function (v, n) {
        return '<div><span>' + T(v) + '</span><div class="guruh">' + s.yorliq.map(function (y, m) {
          var bos = j.b[n] === m;
          return '<button type="button" data-javob="' + n + '-' + m + '"' + (j.tugadi ? ' disabled' : '') + ' aria-pressed="' + bos + '" class="' + (j.tugadi && bos ? (v.j === m ? 'togri' : 'xato') : '') + '">' + T(y) + '</button>';
        }).join('') + '</div></div>';
      }).join('') + '</div>';
    }
    if (j.tugadi) {
      h += '<div class="savolli"><strong>' + (j.ok ? u('togri') : s.tur === 'tartib' ? '' : u('xato')) + '</strong> ' + T(s.izoh) + '</div>';
    }
    return h;
  }
  function javobBer(q) {
    var k = D.kadrlar[H.kadr], i = joriySavol(k);
    var s = k.savollar[i], j = H.javob[i];
    if (s.tur === 'bitta') { j.b = [+q]; j.ok = +q === s.javob; j.tugadi = true; }
    else if (s.tur === 'tartib') {
      if (+q === j.b.length) { j.b.push(+q); j.yomon = null; } else { j.yomon = +q; j.xatobor = true; }
      if (j.b.length === s.variant.length) { j.tugadi = true; j.ok = !j.xatobor; }
    } else {
      var p = q.split('-'); j.b[+p[0]] = +p[1];
      if (s.variant.every(function (_, n) { return j.b[n] === 0 || j.b[n] === 1; })) { j.tugadi = true; j.ok = s.variant.every(function (v, n) { return v.j === j.b[n]; }); }
    }
    saqla(); chiz(false);
  }
  function yakun(k) {
    var n = 0, jami = 0; D.kadrlar.forEach(function (a) { if (a.tur === 'sinov') { a.savollar.forEach(function (_, i) { jami++; if (H.javob[i] && H.javob[i].ok) { n++; } }); } });
    var ball = til === 'uz' ? jami + ' ' + u('dan') + ' ' + n + ' ' + u('tugri') : n + ' ' + u('dan') + ' ' + jami + ' ' + u('tugri');
    return '<div class="savolli">' + T(k.bahs) + '</div><p><strong>' + u('bilasiz') + ' ' + ball + '.</strong></p><div class="yordam"><button type="button" data-ish="qayta">' + u('qayta') + '</button></div><p class="belgi">' + u('yakuniy') + '</p><ul class="lugatcha">' +
      Object.keys(D.lugat).map(function (w) { return '<li><b lang="en">' + w + '</b><span>' + T(D.lugat[w], 'uz') + '</span></li>'; }).join('') + '</ul>';
  }

  /* ---------- lug'at va ovoz ---------- */
  function oqi(m) { try { speechSynthesis.cancel(); var g = new SpeechSynthesisUtterance(m); g.lang = 'en-GB'; g.rate = H.daraja === 'a2' ? .82 : .95; speechSynthesis.speak(g); } catch (e) { } }
  function sozOch(b) {
    var k = b.getAttribute('data-soz'), l = D.lugat[k], s = $('#soz'), r = b.getBoundingClientRect();
    s.innerHTML = '<b lang="en">' + k + '</b><p>' + T(l, 'uz') + '</p><p class="kichik" lang="en">' + qoch(tipo(l.izoh, 'en')) + '</p><button type="button" data-ish="soz-oqi" data-s="' + k + '">Listen</button> <button type="button" data-ish="soz-yop">' + u('yop') + '</button>';
    s.hidden = false; s._b = b;
    s.style.left = Math.max(16, Math.min(r.left - 20, window.innerWidth - s.offsetWidth - 16)) + 'px';
    s.style.top = (r.bottom + 10 + s.offsetHeight > window.innerHeight ? Math.max(10, r.top - s.offsetHeight - 10) : r.bottom + 10) + 'px';
  }
  function sozYop() { $('#soz').hidden = true; }

  /* ---------- boshqaruv ---------- */
  function ot(n) { if (window.speechSynthesis) { speechSynthesis.cancel(); } H.kadr = Math.max(0, Math.min(D.kadrlar.length - 1, n)); H.max = Math.max(H.max, H.kadr); saqla(); chiz(); $('#matn').focus({ preventScroll: true }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button,a') : null;
    if (!b || !D) { if (!e.target.closest || !e.target.closest('#soz')) { sozYop(); } return; }
    var g = function (n) { return b.getAttribute(n); }, k = D.kadrlar[H.kadr], ish = g('data-ish');
    if (b.classList.contains('lugat')) { sozOch(b); return; }
    if (g('data-kadr') !== null) { e.preventDefault(); ot(0); }
    else if (g('data-til')) { til = g('data-til'); qoy(TIL, til); chiz(); }
    else if (g('data-daraja')) { H.daraja = g('data-daraja'); saqla(); chiz(false); }
    else if (g('data-nuqta') !== null) { nuqtaOch(k, +g('data-nuqta')); }
    else if (g('data-tanla')) { H.tanlov = g('data-tanla'); saqla(); chiz(false); yolBelgi(H.tanlov); yur([[H.tanlov, 0, 2300]]); if (window.innerWidth < 900) { window.scrollTo(0, 0); } $('#matn').focus({ preventScroll: true }); }
    else if (g('data-javob') !== null) { javobBer(g('data-javob')); }
    else if (ish === 'oldinga') { ot(H.kadr + 1); }
    else if (ish === 'orqaga') { ot(H.kadr - 1); }
    else if (ish === 'yana') { H = { kadr: 0, max: 0, tanlov: null, daraja: H.daraja, javob: {} }; korilgan = {}; ot(0); }
    else if (ish === 'qayta') { H.javob = {}; ot(H.kadr - 1); }
    else if (ish === 'boshqa') { H.tanlov = null; saqla(); chiz(); }
    else if (ish === 'keyingi') { H.javob[+g('data-i')].otdi = true; saqla(); chiz(false); }
    else if (ish === 'tarjima') { tarjima = !tarjima; chiz(false); }
    else if (ish === 'oqi') { oqi($('.asosiy-matn').textContent); }
    else if (ish === 'soz-oqi') { oqi(g('data-s')); }
    else if (ish === 'soz-yop') { var a = $('#soz')._b; sozYop(); if (a) { a.focus(); } }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { sozYop(); } });
  document.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('[data-tanla]'); if (b) { yolBelgi(b.getAttribute('data-tanla')); } });
  document.addEventListener('scroll', sozYop, true);
  window.addEventListener('resize', function () { if (kamera) { kameraQoy(kamera.nom, kamera.k, kamera.butun); } });

  function json(y) { return fetch(y).then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }); }
  Promise.all([json('malumot/' + SAHNA + '.json'), json('malumot/xarita.json')]).then(function (r) {
    D = r[0]; X = r[1];
    try { var o = JSON.parse(ol(KALIT)); if (o && o.javob && D.kadrlar[o.kadr]) { H = o; } } catch (e) { }
    var so = (location.search.match(/[?&]lang=(uz|en)/) || [])[1]; til = so || (ol(TIL) === 'en' ? 'en' : 'uz');
    qatlam('xarita', X.eni, X.boyi, rasm('rasm/xarita-keng.webp', 'top:-280px;height:1088px') + rasm('rasm/xarita.webp') + '<svg viewBox="0 0 ' + X.eni + ' ' + X.boyi + '"><path d="' + X.daryo + '" fill="none" stroke="#6cc4dd" stroke-width="2" stroke-linejoin="round"/>' +
      '<path class="yol" data-yol="janub" style="--u:760" stroke="#f0603a" d="M-30 470C20 452 50 446 83 443C130 420 160 380 197 362C320 385 470 330 578 313L637 298"/>' +
      '<path class="yol" data-yol="shimol" style="--u:760" stroke="#a9bf5a" d="M133 107C110 190 130 290 190 340C240 335 330 300 400 245C450 215 490 200 522 201"/></svg>', 280);
    qatlam('darvoza', 1000, 1563, rasm('rasm/darvoza-1598.webp'));
    qatlam('quva', 900, 1457, rasm('rasm/quva-1598.webp'));
    qatlam('sxema', 1000, 800, sxema()); Q.sxema.erkin = true; otliqYasa(); chiz();
  }).catch(function (e) {
    $('#matn').innerHTML = '<h1>Sahna yuklanmadi</h1><p>Internetni tekshiring va sahifani yangilang.</p>'; if (window.console) { console.error(e); }
  });
})();
