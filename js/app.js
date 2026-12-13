/* =====================================================================
   JULEKALENDER – LOGIKK
   Du trenger normalt ikke å endre noe her. Innholdet ligger i js/innhold.js.

   Testing:
     ?test=1            alle gaver åpne
     ?dato=2026-12-10   lat som om det er 10. desember
     ?nullstill=1       glem hvilke gaver som er åpnet (på denne enheten)
     ?intro=0           hopp over introen
   ===================================================================== */
(function () {
  'use strict';

  const K = Object.assign({ aar: 2026, blandet: true, lydEffekter: true, intro: 'alltid', rammer: [] }, window.KONFIG || {});
  const LUKER = window.LUKER || {};
  const AAR = Number(K.aar) || 2026;
  const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];

  const params = new URLSearchParams(location.search);
  const TEST = params.has('test');
  const TESTDATO = params.get('dato');
  const reduserBevegelse = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tid (Europe/Oslo) ---------- */
  const osloFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Oslo', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
  });

  function osloNaa() {
    if (TESTDATO) {
      const d = TESTDATO.split('-').map(Number);
      if (d[0] && d[1] && d[2]) return { aar: d[0], maaned: d[1], dag: d[2], time: 12, minutt: 0 };
    }
    const p = {};
    for (const del of osloFmt.formatToParts(new Date())) p[del.type] = del.value;
    return { aar: +p.year, maaned: +p.month, dag: +p.day, time: +p.hour % 24, minutt: +p.minute };
  }

  // Norge er UTC+1 i desember (ingen sommertid), så midnatt norsk tid = 23:00 UTC dagen før.
  function aapningstid(dag) { return Date.UTC(AAR, 11, dag, 0, 0, 0) - 3600000; }

  function naaMs() {
    if (TESTDATO) {
      const n = osloNaa();
      return Date.UTC(n.aar, n.maaned - 1, n.dag, n.time, n.minutt) - 3600000;
    }
    return Date.now();
  }

  function erAapen(dag) {
    if (TEST) return true;
    const n = osloNaa();
    if (n.aar !== AAR) return n.aar > AAR;
    return n.maaned === 12 && n.dag >= dag;
  }

  function tidTil(ms) {
    if (ms <= 0) return 'nå';
    const min = Math.ceil(ms / 60000);
    const dager = Math.floor(min / 1440);
    const timer = Math.floor((min % 1440) / 60);
    const minutter = min % 60;
    const deler = [];
    if (dager) deler.push(dager === 1 ? '1 dag' : dager + ' dager');
    if (timer) deler.push(timer === 1 ? '1 time' : timer + ' timer');
    if (!dager && minutter) deler.push(minutter === 1 ? '1 minutt' : minutter + ' minutter');
    if (!deler.length) return 'under ett minutt';
    if (deler.length === 1) return deler[0];
    return deler.slice(0, -1).join(', ') + ' og ' + deler[deler.length - 1];
  }

  function kortTid(ms) {
    if (ms <= 0) return 'nå';
    const min = Math.ceil(ms / 60000);
    const d = Math.floor(min / 1440), t = Math.floor((min % 1440) / 60), m = min % 60;
    if (d >= 3) return d + ' d';
    if (d >= 1) return d + ' d ' + t + ' t';
    if (t >= 1) return m ? t + ' t ' + m + ' min' : t + ' t';
    return m + ' min';
  }

  /* ---------- Lagring ---------- */
  function lagerNoekkel() { return 'julekalender-' + AAR + (TEST || TESTDATO ? '-test' : ''); }
  if (params.has('nullstill')) { try { localStorage.removeItem(lagerNoekkel()); localStorage.removeItem(lagerNoekkel() + '-kuponger'); } catch (e) {} }
  let aapnet = new Set();
  try { aapnet = new Set(JSON.parse(localStorage.getItem(lagerNoekkel()) || '[]')); } catch (e) {}
  function lagre() { try { localStorage.setItem(lagerNoekkel(), JSON.stringify([...aapnet])); } catch (e) {} }

  /* ---------- Små hjelpere ---------- */
  const $ = (s, r) => (r || document).querySelector(s);

  function el(tag, attrs) {
    const e = document.createElement(tag);
    const barn = Array.prototype.slice.call(arguments, 2);
    for (const k of Object.keys(attrs || {})) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const b of barn.flat(Infinity)) {
      if (b == null || b === false) continue;
      e.append(b.nodeType ? b : document.createTextNode(String(b)));
    }
    return e;
  }

  function avsnitt(tekst) {
    return String(tekst || '').split(/\n\s*\n/).filter(Boolean).map(function (t) {
      const ut = [];
      t.split('\n').forEach(function (l, i) { if (i) ut.push(el('br')); ut.push(l); });
      return el('p', {}, ut);
    });
  }

  // Fast "tilfeldighet" så siden ser lik ut hver gang
  function frø(n) { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); }

  /* ---------- Topp og hilsen ---------- */
  function settOppTopp() {
    if (K.tittel) { $('#tittel').textContent = K.tittel; document.title = K.tittel; }
    if (K.eyebrow) $('#eyebrow').textContent = K.eyebrow;
    const u = $('#undertittel');
    if (K.undertittel) u.textContent = K.undertittel; else u.hidden = true;
    const fra = $('#fra');
    if (K.fra) fra.textContent = K.fra; else fra.hidden = true;
    $('#til-gavene').addEventListener('click', function () {
      const n = osloNaa();
      const maal = (n.aar === AAR && n.maaned === 12 && lukeEl[n.dag]) ? lukeEl[n.dag] : $('#luker');
      maal.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  function oppdaterHilsen() {
    const n = osloNaa();
    const navn = K.navn ? ', ' + K.navn : '';
    const hei = n.time < 5 ? 'God natt' : n.time < 10 ? 'God morgen' : n.time < 12 ? 'God formiddag' : n.time < 17 ? 'God ettermiddag' : 'God kveld';
    const iDesember = n.aar === AAR && n.maaned === 12;
    let tekst, knapp = 'Se gavene ↓';
    if (n.aar > AAR || (iDesember && n.dag > 24)) {
      tekst = hei + navn + '! Alle gavene er åpne nå. God jul! 🎄';
    } else if (iDesember && n.dag === 24) {
      tekst = hei + navn + '! Det er julaften, og den siste gaven venter på deg. 🎄';
      knapp = 'Til dagens gave ↓';
    } else if (iDesember) {
      tekst = hei + navn + '! Det er ' + n.dag + '. desember, og dagens gave er klar.';
      knapp = aapnet.has(n.dag) ? 'Se gavene ↓' : 'Til dagens gave ↓';
    } else {
      tekst = hei + navn + '! Første gave åpner om ' + tidTil(aapningstid(1) - naaMs()) + '.';
    }
    $('#hilsen').textContent = tekst;
    $('#til-gavene').textContent = knapp;
  }

  /* ---------- Gavene ---------- */
  const REKKEFOELGE = K.blandet
    ? [7, 14, 3, 21, 10, 1, 18, 5, 23, 12, 8, 16, 2, 20, 11, 6, 15, 24, 9, 19, 4, 13, 22, 17]
    : Array.from({ length: 24 }, function (_, i) { return i + 1; });
  const TEMAER = ['groenn', 'burgunder', 'krem', 'groenn', 'burgunder'];
  const STANDARD_IKON = {
    tekst: '💌', bilde: '📷', galleri: '🖼️', video: '🎬', lyd: '🎧', spotify: '🎵',
    kupong: '🎟️', quiz: '❓', hint: '🎁', aktivitet: '🎄', tidslinje: '📜', grunn: '❤️', kode: '💻'
  };
  const LAAS_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';

  function ikonFor(dag) {
    const l = LUKER[dag];
    if (l && l.ikon) return l.ikon;
    const f = l && Array.isArray(l.innhold) && l.innhold[0];
    return (f && STANDARD_IKON[f.type]) || '✨';
  }

  const lukeEl = {};

  function byggGaver() {
    const holder = $('#luker');
    holder.innerHTML = '';
    REKKEFOELGE.forEach(function (dag, i) {
      const vri = ((frø(dag) - .5) * 5).toFixed(2);
      const skala = (0.9 + frø(dag + 50) * 0.12).toFixed(3);
      const tema = dag === 24 ? 'gull' : TEMAER[(dag * 3 + i) % TEMAER.length];
      const knapp = el('button', { class: 'gave', type: 'button', 'data-dag': dag, style: '--i:' + i },
        el('div', { class: 'gave-indre', 'data-tema': tema, style: '--vri:' + vri + 'deg;--skala:' + skala },
          el('div', { class: 'gave-skygge' }),
          el('div', { class: 'gave-eske' },
            el('span', { class: 'tall' }, dag),
            el('span', { class: 'laas', html: LAAS_SVG }),
            el('span', { class: 'nedtelling' })),
          el('div', { class: 'gave-inne' },
            el('div', { class: 'glod' }),
            el('div', { class: 'straaler' }),
            el('span', { class: 'ikon' }, ikonFor(dag))),
          el('div', { class: 'gave-lokk' },
            el('div', { class: 'sloyfe' }, el('span', { class: 'knute' })))
        )
      );
      knapp.addEventListener('click', function () { klikkGave(dag, knapp); });
      lukeEl[dag] = knapp;
      holder.append(knapp);
    });
    oppdaterTilstand();
  }

  function oppdaterTilstand() {
    const n = osloNaa();
    const naa = naaMs();
    for (let dag = 1; dag <= 24; dag++) {
      const e = lukeEl[dag];
      const aapen = erAapen(dag);
      const harAapnet = aapnet.has(dag);
      const erIDag = n.aar === AAR && n.maaned === 12 && n.dag === dag;
      e.classList.toggle('laast', !aapen);
      e.classList.toggle('aapnet', harAapnet);
      e.classList.toggle('i-dag', aapen && !harAapnet && erIDag);
      if (!aapen) $('.nedtelling', e).textContent = kortTid(aapningstid(dag) - naa);
      e.setAttribute('aria-label', aapen
        ? (harAapnet ? 'Gave ' + dag + ', åpnet' : 'Gave ' + dag + ', klar til å åpnes')
        : 'Gave ' + dag + ', låst til ' + dag + '. desember');
    }
  }

  function klikkGave(dag, e) {
    if (!erAapen(dag)) {
      e.classList.remove('rist'); void e.offsetWidth; e.classList.add('rist');
      const ms = aapningstid(dag) - naaMs();
      toast('Tålmodighet! Gave ' + dag + ' åpner ' + dag + '. desember' + (ms > 0 ? ', om ' + tidTil(ms) : '') + '. ❄️');
      return;
    }
    if (!aapnet.has(dag)) {
      aapnet.add(dag); lagre();
      e.classList.add('aapnet'); e.classList.remove('i-dag');
      e.setAttribute('aria-label', 'Gave ' + dag + ', åpnet');
      klokkelyd();
      if (!reduserBevegelse) {
        setTimeout(function () { utbrudd(e); }, 550);
        setTimeout(function () { visLuke(dag); }, 1250);
      } else {
        visLuke(dag);
      }
      oppdaterHilsen();
    } else {
      visLuke(dag);
    }
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(tekst) {
    const t = $('#toast');
    t.textContent = tekst;
    t.classList.add('vis');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('vis'); }, 4000);
  }

  /* ---------- Modal ---------- */
  const modal = $('#modal');

  function visModal(dagTekst, tittel, blokker) {
    $('#modal-dag').textContent = dagTekst;
    $('#modal-tittel').textContent = tittel;
    const holder = $('#modal-innhold');
    holder.innerHTML = '';
    if (!blokker.length) {
      holder.append(el('div', { class: 'tom' }, el('div', { class: 'ikon' }, '🎁'), el('p', {}, 'Her kommer det noe snart …')));
    }
    for (const b of blokker) holder.append(lagBlokk(b));
    modal.hidden = false;
    document.body.classList.add('modal-aapen');
    $('.modal-kort').scrollTop = 0;
    $('.lukk').focus({ preventScroll: true });
  }

  function visLuke(dag) {
    const luke = LUKER[dag] || {};
    visModal(dag + '. desember', luke.tittel || 'Gave ' + dag, Array.isArray(luke.innhold) ? luke.innhold : []);
  }

  function lukkModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-aapen');
    $('#modal-innhold').innerHTML = '';
  }

  modal.addEventListener('click', function (ev) { if (ev.target.closest('[data-lukk]')) lukkModal(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !modal.hidden) lukkModal(); });

  /* ---------- Innholdsblokker ---------- */
  function polaroid(b) {
    const fig = el('figure', { class: 'polaroid', style: b.vri != null ? '--rot:' + b.vri + 'deg' : null });
    fig.append(el('img', {
      onload: function (e) {   // stående bilder får ramme etter høyden, så ingenting kuttes på lave skjermer
        const i = e.target, forhold = i.naturalWidth / i.naturalHeight;
        if (forhold < 0.8) { fig.classList.add('hoy'); fig.style.setProperty('--forhold', forhold); }
      },
      src: b.src, alt: b.alt || b.tekst || '', loading: 'lazy'
    }));
    if (b.tekst) fig.append(el('figcaption', {}, b.tekst));
    return fig;
  }

  function spotifyEmbed(url) {
    try {
      const u = new URL(url);
      const m = u.pathname.match(/\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
      if (!m) return null;
      return { src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2] + '?theme=0', hoeyde: (m[1] === 'track' || m[1] === 'episode') ? 152 : 352 };
    } catch (e) { return null; }
  }

  function bildetekst(b) { return b.tekst ? el('p', { class: 'bildetekst' }, b.tekst) : null; }

  // Enkel fargelegging av kode: strenger, nøkkelord og // kommentarer
  function fargeleggLinje(linje) {
    const esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    const i = linje.indexOf('//');
    const kode = i >= 0 ? linje.slice(0, i) : linje;
    const kom = i >= 0 ? linje.slice(i) : '';
    const ut = esc(kode).replace(/("[^"]*"|'[^']*')|\b(if|else|return|true|false|const|let|var|function|while|for)\b/g, function (m, str, nok) {
      return str ? '<span class="k-str">' + str + '</span>' : '<span class="k-nok">' + nok + '</span>';
    });
    return ut + (kom ? '<span class="k-kom">' + esc(kom) + '</span>' : '');
  }

  const RENDERERE = {
    tekst: function (b) { return el('div', { class: 'blokk blokk-tekst' + (b.haandskrift ? ' haandskrift' : '') + (b.dikt ? ' dikt' : '') }, avsnitt(b.tekst)); },
    bilde: function (b) { return el('div', { class: 'blokk blokk-bilde' }, polaroid(b)); },
    galleri: function (b) { return el('div', { class: 'blokk galleri' }, (b.bilder || []).map(polaroid)); },
    video: function (b) {
      return el('div', { class: 'blokk blokk-video' },
        el('video', { src: b.src, controls: true, playsinline: true, poster: b.plakat || null, preload: 'metadata' }),
        bildetekst(b));
    },
    lyd: function (b) { return el('div', { class: 'blokk blokk-lyd' }, el('audio', { src: b.src, controls: true, preload: 'metadata' }), bildetekst(b)); },
    spotify: function (b) {
      const s = spotifyEmbed(b.url);
      return el('div', { class: 'blokk blokk-spotify' },
        s ? el('iframe', { src: s.src, height: s.hoeyde, loading: 'lazy', title: 'Spotify', allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture' })
          : el('p', {}, 'Ugyldig Spotify-lenke: ' + (b.url || '')),
        bildetekst(b));
    },
    kupong: function (b) {
      const k = el('div', { class: 'blokk kupong' },
        el('div', { class: 'etikett' }, b.etikett || 'Kupong'),
        el('h3', {}, b.tittel || ''),
        b.tekst ? el('p', {}, b.tekst) : null,
        b.gyldig ? el('div', { class: 'gyldig' }, b.gyldig) : null);
      if (b.loesInn) kupongLoesInn(k, b);
      return k;
    },
    hint: function (b) {
      return el('div', { class: 'blokk hint' },
        el('div', { class: 'ikon' }, '🎁'),
        el('div', {}, el('div', { class: 'etikett' }, b.etikett || 'Hint til julegaven'), avsnitt(b.tekst)));
    },
    aktivitet: function (b) {
      return el('div', { class: 'blokk aktivitet' },
        el('div', { class: 'hode' }, b.etikett || 'Dagens aktivitet'),
        el('div', { class: 'kropp' },
          el('h3', {}, b.tittel || ''),
          avsnitt(b.tekst),
          (b.tid || b.sted) ? el('div', { class: 'detaljer' },
            b.tid ? el('span', {}, '🕯️ ' + b.tid) : null,
            b.sted ? el('span', {}, '📍 ' + b.sted) : null) : null));
    },
    tidslinje: function (b) {
      return el('ol', { class: 'blokk tidslinje' }, (b.punkter || []).map(function (p) {
        return el('li', {}, el('div', { class: 'dato' }, p.dato || ''), avsnitt(p.tekst));
      }));
    },
    grunn: function (b) {
      return el('div', { class: 'blokk grunn' },
        el('div', { class: 'etikett' }, b.etikett || (b.nummer ? 'Grunn nr. ' + b.nummer : 'Én grunn til at jeg er glad i deg')),
        el('div', { class: 'hjerte' }, '❤️'),
        el('p', {}, b.tekst || ''));
    },
    kode: function (b) {
      const linjer = Array.isArray(b.linjer) ? b.linjer : String(b.kode || '').replace(/^\n+|\n+$/g, '').split('\n');
      return el('div', { class: 'blokk blokk-kode' },
        el('div', { class: 'kode' },
          el('div', { class: 'kode-topp' }, el('span'), el('span'), el('span'), b.fil ? el('em', {}, b.fil) : null),
          el('pre', {}, el('code', { html: linjer.map(fargeleggLinje).join('\n') }))),
        bildetekst(b));
    },
    quiz: lagQuiz
  };

  /* ---------- Kupong som kan løses inn (stemples og huskes på enheten) ---------- */
  function kuponger() {
    try { return JSON.parse(localStorage.getItem(lagerNoekkel() + '-kuponger') || '{}') || {}; } catch (e) { return {}; }
  }
  function lagreKupong(id, ms) {
    const alle = kuponger(); alle[id] = ms;
    try { localStorage.setItem(lagerNoekkel() + '-kuponger', JSON.stringify(alle)); } catch (e) {}
  }
  function stempelTid(ms) {
    const d = new Date(ms);
    const dato = new Intl.DateTimeFormat('nb-NO', { timeZone: 'Europe/Oslo', day: 'numeric', month: 'long' }).format(d);
    const tid = new Intl.DateTimeFormat('nb-NO', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit', hour12: false }).format(d).replace('.', ':');
    return dato + ' kl. ' + tid;
  }

  function kupongLoesInn(k, b) {
    const id = String(b.id || b.tittel || 'kupong');
    const knappTekst = b.knapp || 'Løs inn kupongen';
    const bunn = el('div', { class: 'kupong-bunn' });
    k.append(bunn);

    function vis(ms, ny) {
      k.classList.add('losnet');
      bunn.replaceChildren(
        el('div', { class: 'stempel' + (ny ? ' ny' : '') },
          el('span', { class: 'st-hoved' }, 'Løst inn'),
          el('span', { class: 'st-tid' }, stempelTid(ms))),
        el('p', { class: 'kupong-etter' }, b.etterTekst || 'Vis denne til meg, så setter vi av tid. 💆'));
    }

    const lagret = kuponger()[id];
    if (lagret) { vis(lagret, false); return; }

    const knapp = el('button', { type: 'button', class: 'loes-inn' }, knappTekst);
    let angre = 0;
    knapp.addEventListener('click', function () {
      if (!knapp.classList.contains('sikker')) {      // første trykk: be om bekreftelse, så hun ikke løser inn ved et uhell
        knapp.classList.add('sikker');
        knapp.textContent = 'Sikker? Trykk én gang til';
        angre = setTimeout(function () { knapp.classList.remove('sikker'); knapp.textContent = knappTekst; }, 4000);
        return;
      }
      clearTimeout(angre);
      const na = Date.now();
      lagreKupong(id, na);
      vis(na, true);
      klokkelyd();
      utbrudd(bunn.querySelector('.stempel'));
    });
    bunn.append(knapp);
  }

  function lagBlokk(b) {
    const r = b && RENDERERE[b.type];
    const node = r ? r(b) : el('div', { class: 'blokk blokk-tekst' }, el('p', {}, 'Ukjent innholdstype: ' + (b && b.type)));
    if (b && b.skrap) skrapelodd(node, b.skrap);
    return node;
  }

  /* ---------- Skrapelodd: gullfolie over innholdet som gnis bort ---------- */
  function skrapelodd(blokk, opt) {
    const o = typeof opt === 'object' ? opt : {};
    const tekst = typeof opt === 'string' ? opt : (o.tekst || 'Skrap her');
    const under = o.under || 'Gni bort gullet med fingeren';
    const andel = o.andel || 0.55;
    // Legg folien over selve mediet (video/bilde), ikke over bildeteksten
    const maal = blokk.querySelector('video, .polaroid, iframe, audio') || blokk;
    const wrap = el('div', { class: 'skrap' });
    maal.parentNode.insertBefore(wrap, maal);
    wrap.append(maal);
    const c = el('canvas', { class: 'skrap-lag', role: 'button', tabindex: '0', 'aria-label': tekst + '. ' + under + ', eller trykk Enter for å avsløre.' });
    wrap.append(c);
    const ctx = c.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, begynt = false, ferdig = false, nede = false, sist = null, teller = 0;

    function tegnFolie() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#b8882f'); g.addColorStop(0.22, '#f3d98b'); g.addColorStop(0.48, '#c9962f');
      g.addColorStop(0.72, '#f8dfa0'); g.addColorStop(1, '#a67a2e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Børstet struktur
      for (let i = 0; i < 220; i++) {
        ctx.globalAlpha = 0.05 + frø(i) * 0.09;
        ctx.fillStyle = i % 2 ? '#fff8e6' : '#6b4a12';
        ctx.fillRect(frø(i * 7 + 1) * w - 40, frø(i * 3 + 2) * h, 40 + frø(i + 5) * 160, 1 + frø(i + 9) * 1.5);
      }
      // Glitter
      ctx.globalAlpha = 1;
      for (let i = 0; i < 70; i++) {
        const x = frø(i * 11 + 3) * w, y = frø(i * 13 + 4) * h, r = 1.5 + frø(i + 6) * 3.5;
        ctx.fillStyle = 'rgba(255, 250, 230, ' + (0.35 + frø(i + 8) * 0.5) + ')';
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
      }
      // Tekst
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const stor = Math.max(20, Math.min(34, w / 10)), liten = Math.max(13, Math.min(17, w / 20));
      ctx.font = '700 ' + stor + 'px "Playfair Display", Georgia, serif';
      ctx.fillStyle = 'rgba(255, 246, 220, .55)'; ctx.fillText(tekst, w / 2, h / 2 - 11);
      ctx.fillStyle = 'rgba(74, 48, 8, .9)'; ctx.fillText(tekst, w / 2, h / 2 - 13);
      ctx.font = '600 ' + liten + 'px Nunito, system-ui, sans-serif';
      ctx.fillStyle = 'rgba(74, 48, 8, .78)'; ctx.fillText(under, w / 2, h / 2 + 16);
      // En stor glitterstjerne over teksten (tegnet, så den ser lik ut overalt)
      const sx = w / 2, sy = h / 2 - 13 - stor * 1.25, sr = stor * 0.7;
      ctx.fillStyle = 'rgba(255, 250, 230, .92)';
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy); ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
      ctx.quadraticCurveTo(sx, sy, sx - sr, sy); ctx.quadraticCurveTo(sx, sy, sx, sy - sr); ctx.fill();
    }

    function tilpass() {
      const r = wrap.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      if (begynt) return;                 // ikke slett det hun har skrapt
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      tegnFolie();
    }

    function pos(e) {
      const r = c.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) };
    }

    function skrap(a, b) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(36, w / 9);
      ctx.strokeStyle = '#000';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    function andelBorte() {
      const m = document.createElement('canvas');
      m.width = 40; m.height = Math.max(8, Math.round(40 * h / w));
      const mc = m.getContext('2d');
      mc.drawImage(c, 0, 0, m.width, m.height);
      const d = mc.getImageData(0, 0, m.width, m.height).data;
      let borte = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 110) borte++;
      return borte / (d.length / 4);
    }

    function avsloer() {
      if (ferdig) return;
      ferdig = true;
      c.classList.add('ferdig');
      c.removeAttribute('tabindex');
      setTimeout(function () { c.remove(); }, 900);
      const v = wrap.querySelector('video');
      if (v) v.play().catch(function () {});
      utbrudd(wrap);
    }

    c.addEventListener('pointerdown', function (e) {
      if (ferdig) return;
      e.preventDefault();
      try { c.setPointerCapture(e.pointerId); } catch (x) {}
      nede = true; begynt = true; sist = pos(e);
      skrap(sist, sist);
    });
    c.addEventListener('pointermove', function (e) {
      if (!nede || ferdig) return;
      e.preventDefault();
      const n = pos(e);
      skrap(sist, n); sist = n;
      if (++teller % 12 === 0 && andelBorte() >= andel) avsloer();
    });
    function slipp() {
      if (!nede) return;
      nede = false;
      if (!ferdig && andelBorte() >= andel) avsloer();
    }
    c.addEventListener('pointerup', slipp);
    c.addEventListener('pointercancel', slipp);
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); avsloer(); }
    });

    if (window.ResizeObserver) new ResizeObserver(tilpass).observe(wrap);
    requestAnimationFrame(tilpass);
    const v = maal.tagName === 'VIDEO' ? maal : null;
    if (v) v.addEventListener('loadedmetadata', function () { requestAnimationFrame(tilpass); });
  }

  function lagQuiz(b) {
    const spm = Array.isArray(b.spoersmaal) ? b.spoersmaal : [];
    const riktige = new Set();
    const wrap = el('div', { class: 'blokk quiz' });
    const status = el('p', { class: 'status' });

    function ferdig() {
      status.textContent = b.gratulasjon || 'Riktig! Du kjenner oss godt. ✨';
      klokkelyd();
      if (Array.isArray(b.belonning) && b.belonning.length) {
        const bel = el('div', { class: 'belonning' }, b.belonning.map(lagBlokk));
        wrap.append(bel);
        setTimeout(function () { bel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 50);
      }
    }

    spm.forEach(function (s, i) {
      const alt = el('div', { class: 'alt' });
      (s.alternativer || []).forEach(function (a, j) {
        const knapp = el('button', { type: 'button' }, a);
        knapp.addEventListener('click', function () {
          if (j + 1 === Number(s.riktig)) {
            knapp.classList.add('riktig');
            riktige.add(i);
            for (const k of alt.querySelectorAll('button')) k.disabled = true;
            if (riktige.size === spm.length) ferdig();
          } else {
            knapp.classList.remove('feil'); void knapp.offsetWidth; knapp.classList.add('feil');
            knapp.disabled = true;
          }
        });
        alt.append(knapp);
      });
      wrap.append(el('div', { class: 'spm' }, el('p', {}, (spm.length > 1 ? (i + 1) + '. ' : '') + (s.spoersmaal || '')), alt));
    });
    wrap.append(status);
    if (!spm.length) ferdig();
    return wrap;
  }

  /* ---------- Bilderammer ---------- */
  function byggRammer() {
    const rammer = Array.isArray(K.rammer) ? K.rammer.filter(function (r) { return r && r.src; }) : [];
    const holder = $('#rammer'), rad = $('#rammer-rad');
    if (!rammer.length) { holder.hidden = true; return; }
    holder.hidden = false;
    rad.innerHTML = '';
    rammer.forEach(function (r, i) {
      const vri = ((frø(i + 7) - .5) * 7).toFixed(2);
      const knapp = el('button', { class: 'ramme', type: 'button', style: '--vri:' + vri + 'deg', 'aria-label': r.tekst ? 'Bilde: ' + r.tekst : 'Bilde ' + (i + 1) },
        el('span', { class: 'snor v' }), el('span', { class: 'snor h' }),
        el('span', { class: 'lys' }),
        el('figure', {}, el('img', { src: r.src, alt: r.tekst || '', loading: 'lazy' })),
        r.tekst ? el('div', { class: 'ramme-tekst' }, r.tekst) : null
      );
      knapp.addEventListener('click', function () {
        visModal('Oss', r.tekst || 'Bilde', [{ type: 'bilde', src: r.src, tekst: r.tekst || '' }]);
      });
      rad.append(knapp);
    });
  }

  /* ---------- Scenen: fjell, landsby, forgrunn, nisse ---------- */
  function byggScene() {
    const G = 350; // bakkenivå i landsbyen (viewBox 1600 x 420)
    const vinduer = [];

    function hus(x, w, h, vegg, tak, kol, rad, pipe) {
      const y = G - h, takH = Math.round(w * 0.4);
      let o = '';
      if (pipe) {
        const px = x + Math.round(w * 0.66);
        o += '<rect x="' + px + '" y="' + (y - takH * 0.85) + '" width="13" height="' + (takH * 0.85 + 4) + '" fill="#241a16"/>';
        for (let i = 0; i < 3; i++) {
          o += '<circle class="royk" cx="' + (px + 6) + '" cy="' + (y - takH * 0.85 - 6) + '" r="' + (5 + i * 2) + '" fill="#aab8cc" style="--d:' + (i * 1.9 + frø(x) * 2).toFixed(1) + 's"/>';
        }
      }
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + vegg + '"/>';
      o += '<rect x="' + x + '" y="' + y + '" width="' + Math.round(w * 0.1) + '" height="' + h + '" fill="rgba(255,255,255,.06)"/>';
      o += '<rect x="' + (x + w - Math.round(w * 0.12)) + '" y="' + y + '" width="' + Math.round(w * 0.12) + '" height="' + h + '" fill="rgba(0,0,0,.2)"/>';
      o += '<polygon points="' + (x - 10) + ',' + y + ' ' + (x + w / 2) + ',' + (y - takH) + ' ' + (x + w + 10) + ',' + y + '" fill="' + tak + '"/>';
      o += '<polyline points="' + (x - 10) + ',' + (y + 1) + ' ' + (x + w / 2) + ',' + (y - takH + 1) + ' ' + (x + w + 10) + ',' + (y + 1) + '" fill="none" stroke="#e3ebf6" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>';
      const vw = 15, vh = 19, gx = 16, gy = 13;
      const totalW = kol * vw + (kol - 1) * gx;
      for (let r = 0; r < rad; r++) for (let c = 0; c < kol; c++) {
        const vx = x + (w - totalW) / 2 + c * (vw + gx), vy = y + 12 + r * (vh + gy);
        if (vy + vh > G - 8) continue;
        vinduer.push([vx, vy, vw, vh]);
      }
      o += '<rect x="' + (x + w - 30) + '" y="' + (G - 28) + '" width="18" height="28" rx="2" fill="#15100c"/>';
      return o;
    }

    function gran(x, h, farge) {
      const w = h * 0.62;
      let o = '<rect x="' + (x - 4) + '" y="' + (G - 10) + '" width="8" height="12" fill="#1b1410"/>';
      for (let i = 2; i >= 0; i--) {
        const top = G - h + i * (h * 0.26), th = h * 0.44, tw = w * (0.5 + i * 0.25);
        o += '<polygon points="' + (x - tw / 2) + ',' + (top + th) + ' ' + x + ',' + top + ' ' + (x + tw / 2) + ',' + (top + th) + '" fill="' + farge + '"/>';
        o += '<polyline points="' + (x - tw / 2 + 5) + ',' + (top + th - 2) + ' ' + x + ',' + (top + 5) + ' ' + (x + tw / 2 - 5) + ',' + (top + th - 2) + '" fill="none" stroke="#dfe8f5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>';
      }
      return o;
    }

    function kirke(x) {
      const w = 76, h = 104, y = G - h, tw = 36, th = 168, ty = G - th;
      let o = '';
      o += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#3b3330"/>';
      o += '<polygon points="' + (x - 8) + ',' + y + ' ' + (x + w / 2) + ',' + (y - 36) + ' ' + (x + w + 8) + ',' + y + '" fill="#1c1f2b"/>';
      o += '<polyline points="' + (x - 8) + ',' + (y + 1) + ' ' + (x + w / 2) + ',' + (y - 35) + ' ' + (x + w + 8) + ',' + (y + 1) + '" fill="none" stroke="#e3ebf6" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>';
      const tx = x + w - 6;
      o += '<rect x="' + tx + '" y="' + ty + '" width="' + tw + '" height="' + th + '" fill="#45393a"/>';
      o += '<rect x="' + (tx + tw - 8) + '" y="' + ty + '" width="8" height="' + th + '" fill="rgba(0,0,0,.22)"/>';
      o += '<polygon points="' + (tx - 4) + ',' + ty + ' ' + (tx + tw / 2) + ',' + (ty - 62) + ' ' + (tx + tw + 4) + ',' + ty + '" fill="#1c1f2b"/>';
      o += '<polyline points="' + (tx - 4) + ',' + (ty + 1) + ' ' + (tx + tw / 2) + ',' + (ty - 60) + ' ' + (tx + tw + 4) + ',' + (ty + 1) + '" fill="none" stroke="#e3ebf6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
      o += '<path d="M' + (tx + tw / 2) + ',' + (ty - 64) + ' v-16 M' + (tx + tw / 2 - 5) + ',' + (ty - 74) + ' h10" stroke="#e4b45a" stroke-width="2.5" stroke-linecap="round"/>';
      vinduer.push([x + 14, y + 26, 14, 30, 7]);
      vinduer.push([x + 40, y + 26, 14, 30, 7]);
      vinduer.push([tx + 11, ty + 40, 14, 26, 7]);
      vinduer.push([tx + 11, ty + 90, 14, 26, 7]);
      o += '<rect x="' + (x + w / 2 - 12) + '" y="' + (G - 34) + '" width="24" height="34" rx="12" fill="#15100c"/>';
      return o;
    }

    function lykt(x) {
      let o = '<rect x="' + (x - 2) + '" y="' + (G - 78) + '" width="4" height="78" fill="#1b1a1f"/>';
      o += '<rect x="' + (x - 7) + '" y="' + (G - 90) + '" width="14" height="14" rx="2" fill="#1b1a1f"/>';
      o += '<circle cx="' + x + '" cy="' + (G - 83) + '" r="26" fill="#ffcf7a" opacity=".3" filter="url(#glod)"/>';
      o += '<rect x="' + (x - 5) + '" y="' + (G - 88) + '" width="10" height="10" rx="1" fill="#ffe3a1"/>';
      return o;
    }

    let s = '<svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs><filter id="glod" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>';
    s += '<linearGradient id="snoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6edf7"/><stop offset="1" stop-color="#b7c7dc"/></linearGradient></defs>';
    // bakken
    s += '<path d="M0,' + G + ' C200,' + (G - 12) + ' 400,' + (G + 8) + ' 600,' + (G - 5) + ' S1000,' + (G + 8) + ' 1200,' + (G - 9) + ' S1500,' + (G + 6) + ' 1600,' + (G - 3) + ' L1600,420 L0,420 Z" fill="url(#snoG)"/>';
    // bakre trær
    [60, 300, 560, 1010, 1230, 1470].forEach(function (x, i) { s += gran(x, 95 + (i % 3) * 18, '#0b2e1d'); });
    // hus
    s += hus(80, 118, 84, '#3b2a2a', '#1c1f2b', 2, 1, true);
    s += hus(236, 92, 70, '#2e3a4a', '#171a26', 2, 1, false);
    s += hus(372, 128, 92, '#4a3328', '#1c1f2b', 3, 2, true);
    s += hus(548, 100, 76, '#2f4a3a', '#141a1e', 2, 1, true);
    s += kirke(700);
    s += hus(870, 124, 88, '#5a2f2f', '#1c1f2b', 3, 2, true);
    s += hus(1040, 96, 72, '#3b2a2a', '#171a26', 2, 1, false);
    s += hus(1176, 140, 96, '#2e3a4a', '#1c1f2b', 3, 2, true);
    s += hus(1360, 104, 78, '#4a3328', '#141a1e', 2, 1, true);
    s += hus(1500, 96, 72, '#2f4a3a', '#1c1f2b', 2, 1, false);
    // lykter
    s += lykt(338) + lykt(840) + lykt(1340);
    // vindusglød
    s += '<g filter="url(#glod)" opacity=".6">';
    vinduer.forEach(function (v) { s += '<rect x="' + (v[0] - 5) + '" y="' + (v[1] - 5) + '" width="' + (v[2] + 10) + '" height="' + (v[3] + 10) + '" rx="6" fill="#ffb347"/>'; });
    s += '</g>';
    // vinduer
    vinduer.forEach(function (v, i) {
      s += '<g class="vindu-g" style="--d:' + (frø(i + 3) * 2.2).toFixed(2) + 's">';
      s += '<rect class="vindu" x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '" rx="' + (v[4] || 2) + '" fill="#ffd58a" style="--f:' + (frø(i + 11) * 3).toFixed(2) + 's"/>';
      if (!v[4]) s += '<path d="M' + (v[0] + v[2] / 2) + ',' + v[1] + ' v' + v[3] + ' M' + v[0] + ',' + (v[1] + v[3] / 2) + ' h' + v[2] + '" stroke="#3a2a1a" stroke-width="1.5"/>';
      s += '</g>';
    });
    // fremre trær
    [180, 470, 640, 960, 1130, 1420].forEach(function (x, i) { s += gran(x, 120 + (i % 2) * 30, '#0f3b25'); });
    // snøfonn foran
    s += '<path d="M0,' + (G + 6) + ' C150,' + (G - 6) + ' 300,' + (G + 14) + ' 480,' + (G + 2) + ' S800,' + (G + 16) + ' 1000,' + (G + 4) + ' S1300,' + (G + 18) + ' 1600,' + (G + 2) + ' L1600,420 L0,420 Z" fill="#e3ebf6" opacity=".9"/>';
    s += '</svg>';
    $('#lag-landsby').innerHTML = s;

    // Fjell
    let f = '<svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">';
    f += '<defs><linearGradient id="fj1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22396a"/><stop offset="1" stop-color="#101f42"/></linearGradient>';
    f += '<linearGradient id="fj2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#172c55"/><stop offset="1" stop-color="#0b1731"/></linearGradient></defs>';
    const r1 = [[0, 200], [110, 140], [210, 175], [330, 95], [450, 160], [540, 130], [650, 190], [770, 100], [880, 165], [980, 135], [1090, 200], [1190, 150], [1300, 180], [1390, 110], [1500, 170], [1600, 140]];
    const r2 = [[0, 240], [160, 205], [300, 230], [430, 185], [600, 235], [740, 200], [900, 240], [1040, 195], [1200, 230], [1350, 205], [1500, 235], [1600, 215]];
    function ridge(p, fill) { return '<polygon points="' + p.map(function (q) { return q[0] + ',' + q[1]; }).join(' ') + ' 1600,300 0,300" fill="' + fill + '"/>'; }
    function topper(p, h) {
      let o = '';
      for (let i = 1; i < p.length - 1; i++) {
        if (p[i][1] < p[i - 1][1] && p[i][1] < p[i + 1][1] && p[i][1] < h) {
          const x = p[i][0], y = p[i][1];
          const l = p[i - 1], r = p[i + 1];
          const sl = (l[1] - y) / (l[0] - x), sr = (r[1] - y) / (r[0] - x);
          const bx = 44, by = Math.min(48, Math.abs(sl) * bx, Math.abs(sr) * bx);
          o += '<polygon points="' + (x - bx) + ',' + (y + Math.abs(sl) * bx) + ' ' + (x - bx * 0.72) + ',' + (y + Math.abs(sl) * bx * 0.55) + ' ' + (x - bx * 0.45) + ',' + (y + Math.abs(sl) * bx * 0.75) + ' ' + (x - bx * 0.2) + ',' + (y + Math.abs(sl) * bx * 0.35) + ' ' + x + ',' + y + ' ' + (x + bx * 0.22) + ',' + (y + Math.abs(sr) * bx * 0.4) + ' ' + (x + bx * 0.48) + ',' + (y + Math.abs(sr) * bx * 0.7) + ' ' + (x + bx * 0.74) + ',' + (y + Math.abs(sr) * bx * 0.5) + ' ' + (x + bx) + ',' + (y + Math.abs(sr) * bx) + '" fill="#d7e2f1" opacity=".92"/>';
        }
      }
      return o;
    }
    f += ridge(r1, 'url(#fj1)') + topper(r1, 170) + ridge(r2, 'url(#fj2)') + topper(r2, 210);
    f += '</svg>';
    $('#lag-fjell').innerHTML = f;

    // Forgrunn: to store grantrær i kantene og en snøfonn
    function stortTre(h) {
      let o = '<svg viewBox="0 0 220 340" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" class="tre ' + h + '">';
      const x = 110, G2 = 340, H = 330, w = 200;
      o += '<rect x="' + (x - 8) + '" y="' + (G2 - 20) + '" width="16" height="22" fill="#1b1410"/>';
      for (let i = 3; i >= 0; i--) {
        const top = G2 - H + i * (H * 0.22), th = H * 0.4, tw = w * (0.42 + i * 0.19);
        o += '<polygon points="' + (x - tw / 2) + ',' + (top + th) + ' ' + x + ',' + top + ' ' + (x + tw / 2) + ',' + (top + th) + '" fill="#07241a"/>';
        o += '<polyline points="' + (x - tw / 2 + 8) + ',' + (top + th - 3) + ' ' + x + ',' + (top + 8) + ' ' + (x + tw / 2 - 8) + ',' + (top + th - 3) + '" fill="none" stroke="#dfe8f5" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>';
      }
      return o + '</svg>';
    }
    $('#lag-forgrunn').innerHTML = stortTre('tre-v') + stortTre('tre-h') +
      '<svg class="snofonn" viewBox="0 0 1600 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0,60 L0,30 C200,8 380,44 600,24 S1000,40 1200,18 S1480,42 1600,22 L1600,60 Z" fill="#dfe8f5"/></svg>';

    // Julenissen med Rudolf
    $('#slede').innerHTML =
      '<svg viewBox="0 0 330 120" xmlns="http://www.w3.org/2000/svg" fill="#050d1c" stroke="#050d1c" stroke-width="0">' +
      '<g>' + rein(0) + rein(80) + '</g>' +
      '<path d="M206,64 Q150,54 104,60 M206,64 Q140,44 24,56" fill="none" stroke-width="1.6"/>' +
      '<path d="M196,94 Q188,94 188,86 Q188,80 196,80 L306,80 Q320,80 318,94 L306,94" fill="none" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M206,80 L206,60 Q206,48 218,48 L272,48 L272,58 L298,58 Q308,58 308,66 L308,80 Z"/>' +
      '<ellipse cx="248" cy="52" rx="15" ry="11"/>' +
      '<circle cx="248" cy="37" r="8.5"/>' +
      '<path d="M241,31 L247,19 L256,29 Z"/>' +
      '<circle cx="286" cy="47" r="12"/>' +
      '</svg>';

    function rein(dx) {
      return '<g transform="translate(' + dx + ',0)">' +
        '<ellipse cx="70" cy="68" rx="24" ry="11"/>' +
        '<path d="M52,62 L40,44 L52,42 L62,60 Z"/>' +
        '<ellipse cx="40" cy="42" rx="11" ry="6.5"/>' +
        '<path d="M30,41 L21,44 L30,47 Z"/>' +
        '<path d="M42,36 L37,23 M38,29 L31,25 M38,27 L42,20 M46,36 L49,23 M48,29 L55,25 M48,27 L45,20" fill="none" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M56,77 L46,92 M61,77 L68,93 M82,77 L92,91 M86,77 L79,93" fill="none" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M94,63 L102,56 L99,67 Z"/>' +
        (dx === 0 ? '<circle class="nese" cx="21" cy="44" r="2.8" fill="#ff3b3b" stroke="none"/>' : '') +
        '</g>';
    }
  }

  let sledeTimer;
  function planleggNisse(forsteMs) {
    const s = $('#slede');
    if (!s || reduserBevegelse) return;
    clearTimeout(sledeTimer);
    sledeTimer = setTimeout(function fly() {
      s.classList.remove('flyr'); void s.offsetWidth; s.classList.add('flyr');
      sledeTimer = setTimeout(fly, 20000 + 25000 + Math.random() * 20000);
    }, forsteMs);
  }

  /* ---------- Parallax ---------- */
  function settOppParallax() {
    if (reduserBevegelse) return;
    const lag = Array.prototype.slice.call(document.querySelectorAll('[data-dybde]'));
    let mx = 0, my = 0, sy = window.scrollY, tx = 0, ty = 0, ticking = false;
    function tegn() {
      ticking = false;
      tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06;
      for (const l of lag) {
        const d = parseFloat(l.dataset.dybde) || 0;
        l.style.transform = 'translate3d(' + (tx * d * 70).toFixed(2) + 'px,' + (ty * d * 36 + sy * d * 0.4).toFixed(2) + 'px,0)';
      }
      if (Math.abs(mx - tx) > 0.002 || Math.abs(my - ty) > 0.002) be();
    }
    function be() { if (!ticking) { ticking = true; requestAnimationFrame(tegn); } }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2; be();
    }, { passive: true });
    window.addEventListener('scroll', function () { sy = window.scrollY; be(); }, { passive: true });
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null || e.beta == null) return;
      mx = Math.max(-1, Math.min(1, e.gamma / 35)); my = Math.max(-1, Math.min(1, (e.beta - 50) / 35)); be();
    }, { passive: true });
    be();
  }

  /* ---------- Intro ---------- */
  function visIntro() {
    const intro = $('#intro');
    const modus = params.get('intro') === '0' ? 'aldri' : (K.intro || 'alltid');
    const n = osloNaa();
    const iDag = n.aar + '-' + n.maaned + '-' + n.dag;
    let vis = modus !== 'aldri' && !reduserBevegelse;
    if (vis && modus === 'daglig') { try { vis = localStorage.getItem('julekalender-intro') !== iDag; } catch (e) {} }
    if (!vis) { intro.remove(); document.body.classList.add('klar'); planleggNisse(6000); return; }

    const tekst = String(K.introtekst || '24 dager med kjærlighet – bare til deg ❤️');
    const linjer = tekst.split(/\s[–—-]\s/);
    const holder = $('#intro-tekst');
    let forsinkelse = 0.5;
    linjer.forEach(function (l, li) {
      const linje = el('span', { class: 'intro-linje intro-linje-' + (li === 0 ? '1' : '2') });
      l.split(/\s+/).filter(Boolean).forEach(function (ord) {
        const erHjerte = /^[❤♥\u{1F49C}-\u{1F49F}\u{1F90D}-\u{1F90F}\u{1F9E1}\u{1F499}-\u{1F49B}]️?$/u.test(ord);
        linje.append(el('span', { class: 'ord' + (erHjerte ? ' hjerte' : ''), style: '--d:' + forsinkelse.toFixed(2) + 's' }, ord));
        forsinkelse += li === 0 ? 0.42 : 0.3;
      });
      if (li > 0) forsinkelse += 0.2;
      holder.append(linje);
    });
    intro.hidden = false;

    let lukket = false;
    function lukk() {
      if (lukket) return; lukket = true;
      try { localStorage.setItem('julekalender-intro', iDag); } catch (e) {}
      klokkelyd();
      intro.classList.add('ut');
      document.body.classList.add('klar');
      planleggNisse(5000);
      setTimeout(function () { intro.remove(); }, 1300);
    }
    intro.addEventListener('click', lukk);
    document.addEventListener('keydown', function h(ev) { if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape') { lukk(); document.removeEventListener('keydown', h); } });
  }

  /* ---------- Partikler: snø, hjerter og gullstøv ---------- */
  function tegnHjerte(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    ctx.closePath();
    ctx.fill();
  }
  function tegnGnist(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s); ctx.closePath(); ctx.fill();
  }

  function startPartikler() {
    const c = $('#sno');
    if (!c) return;
    if (reduserBevegelse) { c.remove(); return; }
    const ctx = c.getContext('2d');
    let W = 0, H = 0, flak = [], hjerter = [], gnister = [], vind = 0, maal = 0;

    function lagFlak(fraTopp) {
      const d = Math.random();
      return { x: Math.random() * W, y: fraTopp ? -10 : Math.random() * H, d: d, r: 0.8 + d * 3.2, fart: 0.35 + d * 1.25, sving: Math.random() * Math.PI * 2, svingFart: 0.004 + Math.random() * 0.012, a: 0.3 + d * 0.6 };
    }
    function lagHjerte(fraBunn) {
      return { x: Math.random() * W, y: fraBunn ? H + 20 : Math.random() * H, s: 7 + Math.random() * 9, fart: 0.25 + Math.random() * 0.35, sving: Math.random() * Math.PI * 2, svingFart: 0.006 + Math.random() * 0.01, a: 0.18 + Math.random() * 0.22 };
    }
    function lagGnist() {
      return { x: Math.random() * W, y: Math.random() * H, s: 1.2 + Math.random() * 2.2, fase: Math.random() * Math.PI * 2, fart: 0.08 + Math.random() * 0.14, puls: 0.02 + Math.random() * 0.03 };
    }
    function resize() {
      W = c.width = window.innerWidth; H = c.height = window.innerHeight;
      const antall = Math.min(260, Math.max(70, Math.round(W * H / 6500)));
      flak = Array.from({ length: antall }, function () { return lagFlak(false); });
      hjerter = Array.from({ length: Math.max(4, Math.round(W / 160)) }, function () { return lagHjerte(false); });
      gnister = Array.from({ length: Math.max(14, Math.round(W / 40)) }, lagGnist);
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();

    let sist = performance.now();
    function tegn(naa) {
      const dt = Math.min(2.5, (naa - sist) / 16.67); sist = naa;
      if (Math.random() < 0.005) maal = (Math.random() - 0.5) * 0.9;
      vind += (maal - vind) * 0.01;
      ctx.clearRect(0, 0, W, H);

      // gullstøv
      ctx.fillStyle = '#ffe08a';
      for (const g of gnister) {
        g.fase += g.puls * dt; g.y -= g.fart * dt; g.x += Math.sin(g.fase * 0.7) * 0.15 * dt;
        if (g.y < -5) { g.y = H + 5; g.x = Math.random() * W; }
        ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(g.fase));
        tegnGnist(ctx, g.x, g.y, g.s * (0.8 + 0.4 * Math.sin(g.fase)));
      }
      // hjerter
      ctx.fillStyle = '#ff7a8a';
      for (const h of hjerter) {
        h.sving += h.svingFart * dt; h.y -= h.fart * dt; h.x += Math.sin(h.sving) * 0.35 * dt;
        if (h.y < -30) Object.assign(h, lagHjerte(true));
        ctx.globalAlpha = h.a;
        tegnHjerte(ctx, h.x, h.y, h.s);
      }
      // snø
      ctx.fillStyle = '#fff';
      for (const f of flak) {
        f.sving += f.svingFart * dt;
        f.y += f.fart * dt;
        f.x += (Math.sin(f.sving) * (0.25 + f.d * 0.5) + vind * (0.3 + f.d)) * dt;
        if (f.y > H + 6) Object.assign(f, lagFlak(true));
        if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tegn);
    }
    requestAnimationFrame(tegn);
  }

  /* ---------- Utbrudd når en gave åpnes ---------- */
  const konfettiC = $('#konfetti');
  const kctx = konfettiC ? konfettiC.getContext('2d') : null;
  let biter = [], utbruddAktivt = false;

  function utbrudd(e) {
    if (!kctx) return;
    const eske = $('.gave-eske', e) || e;
    const r = eske.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.1;
    konfettiC.width = window.innerWidth; konfettiC.height = window.innerHeight;
    const gull = ['#e4b45a', '#f8dfa0', '#fff3cf', '#c9962f'];
    for (let i = 0; i < 110; i++) {
      const type = i % 9 === 0 ? 'hjerte' : (i % 3 === 0 ? 'sno' : 'gull');
      const v = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, s = 4 + Math.random() * 9;
      biter.push({
        type: type, x: cx + (Math.random() - 0.5) * r.width * 0.5, y: cy,
        vx: Math.cos(v) * s, vy: Math.sin(v) * s - 2, g: type === 'sno' ? 0.08 : 0.2,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        s: type === 'hjerte' ? 7 + Math.random() * 7 : (type === 'sno' ? 1.5 + Math.random() * 2.5 : 3 + Math.random() * 5),
        f: type === 'hjerte' ? '#ff6b7f' : (type === 'sno' ? '#ffffff' : gull[i % gull.length]),
        liv: 1, fall: 0.008 + Math.random() * 0.01
      });
    }
    if (!utbruddAktivt) { utbruddAktivt = true; requestAnimationFrame(tegnUtbrudd); }
  }

  function tegnUtbrudd() {
    kctx.clearRect(0, 0, konfettiC.width, konfettiC.height);
    biter = biter.filter(function (b) { return b.liv > 0; });
    for (const b of biter) {
      b.vx *= 0.985; b.vy += b.g; b.x += b.vx; b.y += b.vy; b.rot += b.vr; b.liv -= b.fall;
      kctx.save();
      kctx.globalAlpha = Math.max(0, b.liv);
      kctx.translate(b.x, b.y); kctx.rotate(b.rot);
      kctx.fillStyle = b.f;
      if (b.type === 'hjerte') tegnHjerte(kctx, 0, -b.s / 2, b.s);
      else if (b.type === 'sno') { kctx.beginPath(); kctx.arc(0, 0, b.s, 0, Math.PI * 2); kctx.fill(); }
      else tegnGnist(kctx, 0, 0, b.s);
      kctx.restore();
    }
    if (biter.length) requestAnimationFrame(tegnUtbrudd);
    else { utbruddAktivt = false; kctx.clearRect(0, 0, konfettiC.width, konfettiC.height); }
  }

  /* ---------- Klokkelyd (lages i nettleseren, trenger ingen fil) ---------- */
  let ac = null;
  function klokkelyd() {
    if (K.lydEffekter === false) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { return; }
    const t = ac.currentTime;
    [[880, 0, .10], [1318.5, .07, .07], [1760, .14, .045]].forEach(function (p) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = p[0];
      g.gain.setValueAtTime(0, t + p[1]);
      g.gain.linearRampToValueAtTime(p[2], t + p[1] + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + p[1] + 1.6);
      o.connect(g).connect(ac.destination);
      o.start(t + p[1]); o.stop(t + p[1] + 1.7);
    });
  }

  /* ---------- Bakgrunnsmusikk ---------- */
  function settOppMusikk() {
    const lyd = $('#musikk'), knapp = $('#musikk-knapp');
    if (!K.musikk || !lyd || !knapp) return;
    lyd.volume = 0.35;
    lyd.addEventListener('loadedmetadata', function () { knapp.hidden = false; }, { once: true });
    lyd.addEventListener('error', function () { knapp.hidden = true; });
    lyd.preload = 'metadata';
    lyd.src = K.musikk;
    knapp.addEventListener('click', function () {
      if (lyd.paused) { lyd.play().catch(function () {}); } else { lyd.pause(); }
    });
    lyd.addEventListener('play', function () { knapp.setAttribute('aria-pressed', 'true'); });
    lyd.addEventListener('pause', function () { knapp.setAttribute('aria-pressed', 'false'); });
  }

  /* ---------- Lysslynge ---------- */
  function tegnLysslynge() {
    const holder = $('#lysslynge');
    if (!holder) return;
    const W = window.innerWidth;
    const n = Math.max(8, Math.round(W / 62));
    const farger = ['#ffd27a', '#ff6b6b', '#fff1cc', '#8ef0ac', '#ffb347'];
    let sti = '', paerer = '';
    for (let i = 0; i <= n; i++) {
      const x = (W * i) / n;
      const y = 10 + Math.sin((Math.PI * i) / n) * 18;
      sti += (i ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
      if (i > 0 && i < n) {
        const f = farger[i % farger.length];
        paerer +=
          '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + (y + 8).toFixed(1) + '" stroke="#2b3a2b" stroke-width="2"/>' +
          '<rect x="' + (x - 3).toFixed(1) + '" y="' + (y + 6).toFixed(1) + '" width="6" height="6" rx="1.5" fill="#2b3a2b"/>' +
          '<ellipse class="paere" cx="' + x.toFixed(1) + '" cy="' + (y + 20).toFixed(1) + '" rx="5.5" ry="8.5" fill="' + f + '" style="--f:' + f + ';--d:' + ((i * 0.41) % 2.6).toFixed(2) + 's"/>';
      }
    }
    holder.innerHTML = '<svg width="' + W + '" height="84" viewBox="0 0 ' + W + ' 84" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + sti + '" fill="none" stroke="#2b3a2b" stroke-width="2.5" stroke-linecap="round"/>' + paerer + '</svg>';
  }

  /* ---------- Testmerke ---------- */
  function visTestmerke() {
    if (!TEST && !TESTDATO) return;
    const n = osloNaa();
    document.body.append(el('div', { class: 'testmodus' },
      TEST ? 'Testmodus: alle gaver åpne' : 'Testdato: ' + n.dag + '. ' + MND[n.maaned - 1] + ' ' + n.aar));
  }

  /* ---------- Start ---------- */
  settOppTopp();
  byggScene();
  byggGaver();
  byggRammer();
  oppdaterHilsen();
  tegnLysslynge();
  startPartikler();
  settOppParallax();
  settOppMusikk();
  visTestmerke();
  visIntro();

  let resizeTimer;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(tegnLysslynge, 150); }, { passive: true });
  setInterval(function () { oppdaterHilsen(); oppdaterTilstand(); }, 30000);
})();
