// 3.5 — Yeni oyunlar: Penaltı, Sayı Düellosu, Hazine Şifresi, Günün Kelimesi (Wordle), Hafıza Düellosu, Süreli Kelime Zinciri,
// Kafa Kafaya Bil, Çift Milyoner, Dedektif Mesajı, Haftalık Turnuva.
(() => {
  const N = u => esc(nameOf(u)); const OTHER = u => u === 'arda' ? 'yagmur' : 'arda';
  const ping = (t, b) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' });
  const page = (t, fn) => openPage(t, (body, onClean) => { const ref = R('y3/' + fn.id); let d = {}; const api = { ref, body, get d(){ return d; } };
    body.onclick = e => fn.click && fn.click(e, api); const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.value && body.contains(ae)) return; fn.draw(api); }); onClean(() => { ref.off('value', cb); fn.clean && fn.clean(); }); });

  // ---- Penaltı: atan yön seçer, kaleci yön seçer; 5'er atış ----
  const DIR = ['↖️ Sol üst', '⬅️ Sol alt', '⬆️ Orta', '↗️ Sağ üst', '➡️ Sağ alt'];
  const penalti = { id:'penalti', draw(a){ const d = a.d, r = d.r || [], n = r.length, shooter = n % 2 ? 'yagmur' : 'arda', keeper = OTHER(shooter), sc = { arda:0, yagmur:0 }; r.forEach((x, i) => { if (x.goal) sc[i % 2 ? 'yagmur' : 'arda']++; });
      const over = n >= 10 && sc.arda !== sc.yagmur, cur = d.cur || {};
      a.body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u]}</b></div>`).join('')}</div>
        <div class="pn-goal">${r.slice(-1).map(x => `<div class="pn-res">${x.goal ? '⚽ GOL!' : '🧤 Kurtardı!'}</div>`).join('')}</div>
        ${over ? `<div class="card center"><h3>🏆 ${N(sc.arda > sc.yagmur ? 'arda' : 'yagmur')} kazandı!</h3><button class="btn pink" id="pnN">Yeni maç</button></div>`
        : `<p class="center">Atış ${n + 1} · Atan: <b>${N(shooter)}</b> · Kaleci: <b>${N(keeper)}</b></p>${cur[ME] !== undefined ? `<p class="mut center">Seçimin yapıldı, ${N(PARTNER)} bekleniyor…</p>` : `<div class="pn-grid">${DIR.map((x, i) => `<button class="btn sec" data-pd="${i}">${x}</button>`).join('')}</div><p class="mut small center">${ME === shooter ? 'Şutu nereye çekiyorsun?' : 'Hangi köşeye atlıyorsun?'}</p>`}`}
        <p class="mut small center">${r.map((x, i) => (i % 2 ? '🟪' : '🟦') + (x.goal ? '⚽' : '❌')).join(' ')}</p>`; },
    click(e, a){ const t = e.target; if (t.id === 'pnN') { a.ref.set({}); return; } const p = t.closest('[data-pd]'); if (!p) return;
      a.ref.transaction(v => { v = v || {}; v.cur = v.cur || {}; if (v.cur[ME] !== undefined) return; v.cur[ME] = +p.dataset.pd; const r = v.r || [], sh = r.length % 2 ? 'yagmur' : 'arda';
        if (v.cur.arda !== undefined && v.cur.yagmur !== undefined) { const s = v.cur[sh], k = v.cur[OTHER(sh)]; r.push({ s, k, goal:s !== k }); v.r = r; v.cur = null; } return v; })
        .then(r => { const v = r.snapshot.val() || {}; const rr = v.r || []; if (!v.cur) { const L = rr[rr.length - 1]; if (L) vibrate(L.goal ? [40, 30, 80] : 30); } else ping('⚽ Penaltı', 'Sıra sende!'); }); } };

  // ---- Sayı Düellosu: herkes 1-100 arası gizli sayı; sırayla tahmin, büyük/küçük ----
  const sayi = { id:'sayi', draw(a){ const d = a.d, s = d.s || {}, g = d.g || [], turn = g.length % 2 ? 'yagmur' : 'arda', win = d.win;
      a.body.innerHTML = win ? `<div class="card center"><h3>🏆 ${N(win)} buldu!</h3><p>Sayılar: ${N('arda')} ${s.arda} · ${N('yagmur')} ${s.yagmur}</p><button class="btn pink" id="syN">Yeni oyun</button></div>`
        : s[ME] === undefined ? `<div class="card"><b>1–100 arası gizli sayını seç</b><div class="row2"><input id="syS" type="number" min="1" max="100"><button class="btn pink" id="sySet">Kilitle</button></div></div>`
        : s[PARTNER] === undefined ? `<p class="center mut">Senin sayın ${s[ME]} 🔒 · ${N(PARTNER)} sayısını seçiyor…</p>`
        : `<p class="center">Sıra: <b>${N(turn)}</b> · Onun sayısını bul!</p>${turn === ME ? '<div class="row2"><input id="syG" type="number" min="1" max="100" placeholder="Tahmin"><button class="btn pink" id="syT">Tahmin et</button></div>' : ''}
          ${['arda', 'yagmur'].map(u => `<div class="card"><b>${N(u)}'ın tahminleri</b><div class="small">${g.filter(x => x.by === u).map(x => `${x.v} ${x.r}`).join(' · ') || '—'}</div></div>`).join('')}`; },
    click(e, a){ const t = e.target, d = a.d;
      if (t.id === 'syN') a.ref.set({});
      if (t.id === 'sySet') { const v = Math.round(+$('#syS', a.body).value); if (!(v >= 1 && v <= 100)) return toast('1–100'); a.ref.child('s/' + ME).set(v); ping('🔢 Sayı düellosu', `${nameOf(ME)} sayısını seçti`); }
      if (t.id === 'syT') { const v = Math.round(+$('#syG', a.body).value); if (!(v >= 1 && v <= 100)) return; const target = (d.s || {})[PARTNER]; const r = v === target ? '🎯' : v < target ? '⬆️' : '⬇️';
        const g = (d.g || []).concat({ by:ME, v, r }); a.ref.update(Object.assign({ g }, r === '🎯' ? { win:ME } : {})); if (r === '🎯') { confetti(['🎯', '🎉'], 20); addWin('sayi', ME); } else ping('🔢 Sayı düellosu', 'Sıra sende'); } } };

  // ---- Hazine Şifresi: 4 haneli şifre (rakamlar farklı), ipucu: 🟢 doğru yer, 🟡 var ama yeri yanlış ----
  const sifre = { id:'sifre', draw(a){ const d = a.d, c = d.c, tries = d.t || [];
      if (!c || c.done) { a.body.innerHTML = `${c && c.done ? `<div class="card center"><h3>${c.win ? '🗝️ Sandık açıldı!' : '🔒 Açılamadı'}</h3><p>Şifre: <b>${esc(c.code)}</b></p>${c.msg ? `<p>💌 ${esc(c.msg)}</p>` : ''}</div>` : ''}
        <div class="card"><b>🗝️ Hazine sandığı hazırla</b><input id="sfC" maxlength="4" inputmode="numeric" placeholder="4 haneli şifre (rakamlar farklı)"><input id="sfM" maxlength="200" placeholder="Sandığın içindeki mesaj"><button class="btn pink full" id="sfGo">Kilitle</button></div>`; return; }
      if (c.by === ME) { a.body.innerHTML = `<p class="center mut">${N(PARTNER)} sandığı açmaya çalışıyor (${tries.length}/10)…</p>${tries.map(x => `<div class="sf-row">${esc(x.g)} ${x.h}</div>`).join('')}`; return; }
      a.body.innerHTML = `<p class="center">🗝️ ${N(c.by)}'ın sandığı · 10 hakkın var</p><div class="row2"><input id="sfG" maxlength="4" inputmode="numeric" placeholder="4 rakam"><button class="btn pink" id="sfT">Dene</button></div>${tries.map(x => `<div class="sf-row">${esc(x.g)} ${x.h}</div>`).join('')}<p class="mut small">🟢 doğru rakam doğru yerde · 🟡 rakam var ama yeri yanlış</p>`; },
    click(e, a){ const t = e.target, d = a.d;
      if (t.id === 'sfGo') { const code = $('#sfC', a.body).value.trim(); if (!/^\d{4}$/.test(code) || new Set(code).size !== 4) return toast('4 farklı rakam'); a.ref.set({ c:{ by:ME, code, msg:$('#sfM', a.body).value.trim().slice(0, 200) }, t:[] }); ping('🗝️ Hazine sandığı', `${nameOf(ME)} sana şifreli bir sandık hazırladı!`); }
      if (t.id === 'sfT') { const g = $('#sfG', a.body).value.trim(); if (!/^\d{4}$/.test(g)) return; const code = d.c.code; let h = ''; for (let i = 0; i < 4; i++) h += g[i] === code[i] ? '🟢' : code.includes(g[i]) ? '🟡' : '⚪';
        const tr = (d.t || []).concat({ g, h }); const win = g === code; a.ref.update({ t:tr }); if (win || tr.length >= 10) { a.ref.child('c').update({ done:true, win }); if (win) { confetti(['🗝️', '💰', '✨'], 26); addWin('sifre', ME); } } } } };

  // ---- Günün Kelimesi (Wordle): her gün aynı 5 harfli kelime, 6 hak, sonuçlar karşılaştırılır ----
  const W5 = ['kalem', 'kitap', 'deniz', 'güneş', 'bulut', 'çiçek', 'sevgi', 'masal', 'şarkı', 'dolap', 'kapak', 'tatlı', 'ekmek', 'limon', 'çilek', 'kiraz', 'armut', 'balık', 'kuzey', 'güney', 'orman', 'nehir', 'şehir', 'sokak', 'köprü', 'kulak', 'dudak', 'mutlu', 'hayal', 'bahar', 'tavla', 'resim', 'müzik', 'kahve', 'tabak', 'kaşık', 'çatal', 'bıçak', 'fırın', 'salon', 'perde', 'yatak', 'lamba', 'radyo', 'vapur', 'araba', 'gölge', 'sabah', 'akşam', 'öğlen', 'yarın', 'dünya', 'çadır', 'bavul', 'valiz', 'kumru', 'serçe', 'tilki', 'geyik', 'koyun', 'zebra', 'panda', 'koala', 'tavuk', 'hindi', 'ördek', 'pasta', 'börek', 'simit', 'çorba', 'kalbi', 'duvar', 'kapı'.padEnd(5, 'k'), 'yüzük', 'kolye', 'saçak', 'boyun', 'omuz'.padEnd(5, 'a')].filter(w => w.length === 5 && !['kapık', 'omuza'].includes(w));
  const wordOfDay = () => W5[[...ymd(new Date(now()))].reduce((x, c) => x * 31 + c.charCodeAt(0) >>> 0, 7) % W5.length];
  const kelime = { id:'wordle', draw(a){ const day = ymd(new Date(now())), D = (a.d[day] || {}), me = D[ME] || [], ot = D[PARTNER] || [], w = wordOfDay(), done = me.includes(w) || me.length >= 6;
      const row = g => [...g].map((ch, i) => `<i class="${ch === w[i] ? 'g' : w.includes(ch) ? 'y' : 'x'}">${done ? esc(ch.toLocaleUpperCase('tr')) : ''}</i>`).join('');
      a.body.innerHTML = `<p class="mut small center">Günün 5 harfli kelimesini 6 denemede bul. İkinize aynı kelime gelir.</p><div class="wd-grid">${me.map(g => `<div class="wd-row">${[...g].map((ch, i) => `<i class="${ch === w[i] ? 'g' : w.includes(ch) ? 'y' : 'x'}">${esc(ch.toLocaleUpperCase('tr'))}</i>`).join('')}</div>`).join('')}${[...Array(Math.max(0, 6 - me.length))].map(() => '<div class="wd-row">' + '<i></i>'.repeat(5) + '</div>').join('')}</div>
        ${done ? `<p class="center"><b>${me.includes(w) ? `🎉 ${me.length}/6` : '😔 Kelime: ' + esc(w.toLocaleUpperCase('tr'))}</b></p>` : '<div class="row2"><input id="wdG" maxlength="5" autocapitalize="none" placeholder="5 harf"><button class="btn pink" id="wdT">Dene</button></div>'}
        <div class="card"><b>${N(PARTNER)}</b>${ot.length ? ot.map(g => `<div class="wd-row sm">${row(g).replace(/>[^<]+</g, '><')}</div>`).join('') : '<p class="mut small">Henüz oynamadı</p>'}${ot.includes(w) ? `<p class="small">✅ ${ot.length}/6</p>` : ''}</div>`; },
    click(e, a){ if (e.target.id !== 'wdT') return; const g = $('#wdG', a.body).value.trim().toLocaleLowerCase('tr'); if (g.length !== 5 || !/^[a-zçğıöşü]+$/.test(g)) return toast('5 harfli bir kelime yaz');
      const day = ymd(new Date(now())); const me = ((a.d[day] || {})[ME] || []).concat(g); a.ref.child(`${day}/${ME}`).set(me); if (g === wordOfDay()) { confetti(['🟩', '🎉'], 20); ping('🟩 Günün kelimesi', `${nameOf(ME)} ${me.length}/6 ile buldu!`); } } };

  // ---- Hafıza Düellosu: sırayla iki kart aç, eşleşen puan ----
  const EMO = ['🌸', '🐱', '🍓', '⭐', '🌙', '🎈', '🍀', '🦋', '🎵', '💎', '🍩', '🐢'];
  const hafiza = { id:'hafiza', draw(a){ const d = a.d; if (!d.cards) { a.body.innerHTML = '<p class="center">Sırayla iki kart açın; eşleşen kartlar puan.</p><button class="btn pink full" id="hfN">Başlat</button>'; return; }
      const sc = d.sc || {}, turn = d.turn || 'arda', open = d.open || [], won = d.won || {}; const over = Object.keys(won).length === d.cards.length;
      a.body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div><p class="center small">${over ? '🏁 Bitti!' : 'Sıra: <b>' + N(turn) + '</b>'}</p>
        <div class="hf-grid">${d.cards.map((c, i) => `<button class="hf-c ${won[i] ? 'won ' + won[i] : ''} ${open.includes(i) ? 'open' : ''}" data-hc="${i}">${won[i] || open.includes(i) ? c : ''}</button>`).join('')}</div>${over ? '<button class="btn pink full" id="hfN">Yeni oyun</button>' : ''}`; },
    click(e, a){ const t = e.target; if (t.id === 'hfN') { const c = EMO.concat(EMO).sort(() => Math.random() - .5); a.ref.set({ cards:c, turn:'arda', sc:{ arda:0, yagmur:0 } }); return; }
      const h = t.closest('[data-hc]'); if (!h) return; const i = +h.dataset.hc;
      a.ref.transaction(v => { if (!v || v.turn !== ME) return; const open = v.open || [], won = v.won || {}; if (open.length >= 2 || open.includes(i) || won[i]) return; open.push(i); v.open = open;
        if (open.length === 2) { const [x, y] = open; if (v.cards[x] === v.cards[y]) { won[x] = won[y] = ME; v.won = won; v.sc[ME] = (v.sc[ME] || 0) + 1; v.open = []; } else v.pend = Date.now(); } return v; })
        .then(r => { const v = r.snapshot.val(); if (v && v.pend && (v.open || []).length === 2) setTimeout(() => a.ref.transaction(w => { if (!w || !w.pend) return; w.open = []; w.pend = null; w.turn = OTHER(w.turn); return w; }).then(() => ping('🃏 Hafıza düellosu', 'Sıra sende')), 1100); }); } };

  // ---- Süreli Kelime Zinciri: son harfle başlayan kelime, 10 sn ----
  const zincir = { id:'kzincir', draw(a){ const d = a.d, L = d.w || [], last = L[L.length - 1], turn = L.length % 2 ? OTHER(d.first || 'arda') : (d.first || 'arda'), left = d.at ? Math.max(0, 10 - (Date.now() - d.at) / 1000) : 10;
      a.body.innerHTML = d.lose ? `<div class="card center"><h3>⏰ ${N(d.lose)} süreyi kaçırdı!</h3><p>${L.length} kelimelik zincir</p><button class="btn pink" id="kzN">Yeni tur</button></div>`
        : !L.length ? `<p class="center">Biri bir kelimeyle başlasın; diğeri son harfle devam etsin. Her sıra 10 saniye!</p><div class="row2"><input id="kzW" placeholder="İlk kelime"><button class="btn pink" id="kzS">Başla</button></div>`
        : `<div class="card center"><small class="mut">Son kelime</small><h2>${esc(last.v)}</h2><p>Sıra: <b>${N(turn)}</b> · <b id="kzT">${left.toFixed(0)}</b> sn · "${esc(last.v.slice(-1).toLocaleUpperCase('tr'))}" ile başla</p></div>${turn === ME ? '<div class="row2"><input id="kzW" placeholder="Kelime"><button class="btn pink" id="kzS">Gönder</button></div>' : ''}<p class="small mut">${L.map(x => esc(x.v)).join(' → ')}</p>`;
      clearInterval(zincir.iv); if (L.length && !d.lose) zincir.iv = setInterval(() => { const el = $('#kzT', a.body); const l = Math.max(0, 10 - (Date.now() - d.at) / 1000); if (el) el.textContent = l.toFixed(0); if (l <= 0) { clearInterval(zincir.iv); if (turn === ME) a.ref.update({ lose:ME }); } }, 300); },
    clean(){ clearInterval(zincir.iv); },
    click(e, a){ const t = e.target, d = a.d; if (t.id === 'kzN') { a.ref.set({ first:ME }); return; }
      if (t.id === 'kzS') { const v = $('#kzW', a.body).value.trim().toLocaleLowerCase('tr'); if (v.length < 2) return; const L = d.w || []; const last = L[L.length - 1];
        if (last && v[0] !== last.v.slice(-1)) return toast('Son harfle başlamalı'); if (L.some(x => x.v === v)) return toast('Bu kelime kullanıldı');
        a.ref.update({ w:L.concat({ v, by:ME }), at:Date.now(), first:d.first || ME }); ping('⛓️ Kelime zinciri', `"${v}" — 10 saniyen var!`); } } };

  // ---- Kafa Kafaya Bil: kelime ekranda, karşı taraf görüntülü aramada anlatır; 60 sn ----
  const HU = ['Aslan', 'Pizza', 'Doktor', 'Uçak', 'Futbol', 'Gitar', 'Penguen', 'Dondurma', 'Öğretmen', 'Kar', 'Deniz', 'Telefon', 'Robot', 'Prenses', 'Süper kahraman', 'Kamp', 'Dans', 'Kahve', 'Ayı', 'Bisiklet', 'Doğum günü', 'Tatil', 'Sinema', 'Balık', 'Yağmur', 'Kitap', 'Ressam', 'Astronot', 'Fil', 'Muz', 'Saat', 'Ayna', 'Uyku', 'Şarkıcı', 'Hayalet', 'Korsan', 'Lunapark', 'Kek', 'Kar topu', 'Gözlük', 'Şemsiye', 'Hamburger', 'Tavşan', 'Kedi', 'Köpek', 'Polis', 'İtfaiye', 'Ambulans', 'Satranç', 'Tavla'];
  const kafa = { id:'kafa', draw(a){ const d = a.d; const left = d.t0 ? Math.max(0, 60 - (Date.now() - d.t0) / 1000) : 0;
      a.body.innerHTML = d.t0 && left > 0 ? `<div class="hu-card" id="huW">${esc(d.w || '')}</div><p class="center"><b id="huT">${Math.ceil(left)}</b> sn · ✅ ${d.ok || 0}</p><div class="row2"><button class="btn pink" id="huOk">✅ Bildim</button><button class="btn sec" id="huP">⏭ Pas</button></div><p class="mut small center">Telefonu alnına tut 😄 ${N(PARTNER)} görüntülü aramada anlatsın.</p>`
        : `<div class="card center">${d.t0 ? `<h3>⏰ Süre bitti! ${d.ok || 0} doğru</h3>` : '<h3>🤳 Kafa Kafaya Bil</h3>'}<button class="btn pink full" id="huGo">60 saniye başlat</button><button class="btn sec full" id="huC" style="margin-top:8px">📞 Görüntülü ara</button></div>`;
      clearInterval(kafa.iv); if (d.t0 && left > 0) kafa.iv = setInterval(() => { const el = $('#huT', a.body); const l = Math.max(0, 60 - (Date.now() - d.t0) / 1000); if (el) el.textContent = Math.ceil(l); if (l <= 0) { clearInterval(kafa.iv); kafa.draw(a); } }, 250); },
    clean(){ clearInterval(kafa.iv); },
    click(e, a){ const t = e.target, nx = () => HU[Math.floor(Math.random() * HU.length)];
      if (t.id === 'huGo') a.ref.set({ t0:Date.now(), w:nx(), ok:0, by:ME }); if (t.id === 'huOk') { a.ref.update({ w:nx(), ok:(a.d.ok || 0) + 1 }); vibrate(20); } if (t.id === 'huP') a.ref.update({ w:nx() }); if (t.id === 'huC') startCall('video'); } };

  // ---- Çift Milyoner: bilgi sorularıyla 10 basamak; jokerler: yarı yarıya, partneri ara ----
  const PRIZE = ['1.000', '2.000', '5.000', '10.000', '25.000', '50.000', '100.000', '250.000', '500.000', '1.000.000'];
  const milyoner = { id:'milyoner', async draw(a){ const d = a.d, me = (d[ME] || {});
      if (!me.q) { a.body.innerHTML = `<div class="card center"><h3>💰 Çift Milyoner</h3><p class="small">10 soru, 2 joker. Rekorlar: ${['arda', 'yagmur'].map(u => `${N(u)} ${(d.best || {})[u] ? PRIZE[(d.best || {})[u] - 1] : '—'}`).join(' · ')}</p><button class="btn pink full" id="mlGo">Başla</button></div>${(d.call || {})[ME] && !(d.call[ME].ans) ? `<div class="card"><b>📞 ${N(PARTNER)} seni aradı!</b><p>${esc(d.call[ME].q[0])}</p>${d.call[ME].q.slice(1).map((o, i) => `<button class="sheet-item" data-ca="${i}">${esc(o)}</button>`).join('')}</div>` : ''}`; return; }
      const q = me.q, step = me.step || 0; const call = (d.call || {})[PARTNER];
      a.body.innerHTML = `<div class="ml-ladder">${PRIZE.map((p, i) => `<span class="${i === step ? 'on' : i < step ? 'ok' : ''}">${p}</span>`).join('')}</div><div class="card"><h3>${esc(q[0])}</h3></div>
        ${q.slice(1).map((o, i) => (me.hide || []).includes(i) ? '<button class="sheet-item" disabled>—</button>' : `<button class="sheet-item" data-ml="${i}">${'ABCD'[i]}) ${esc(o)}</button>`).join('')}
        <div class="row2"><button class="btn sec" id="ml50" ${me.j50 ? 'disabled' : ''}>½ Yarı yarıya</button><button class="btn sec" id="mlTel" ${me.jtel ? 'disabled' : ''}>📞 ${N(PARTNER)}'ı ara</button><button class="btn sec" id="mlStop">💼 Çekil</button></div>
        ${call && call.ans !== undefined ? `<p class="center">📞 ${N(PARTNER)}: "Bence <b>${esc(q[1 + call.ans])}</b>"</p>` : me.jtel ? `<p class="mut center">📞 ${N(PARTNER)} düşünüyor…</p>` : ''}`; },
    click(e, a){ const t = e.target, d = a.d, me = d[ME] || {};
      const newQ = async () => { const B = await loadMod('d-bilgi'); const banks = Object.values(B.banks || B).filter(x => x && x.arr); const all = banks.flatMap(b => b.arr); const q = all[Math.floor(Math.random() * all.length)]; const o = q.slice(1).map((x, i) => [x, i]).sort(() => Math.random() - .5); return { q:[q[0], ...o.map(x => x[0])], c:o.findIndex(x => x[1] === 0) }; };
      if (t.id === 'mlGo') { newQ().then(({ q, c }) => a.ref.child(ME).set({ q, c, step:0 })); return; }
      const o = t.closest('[data-ml]'); if (o) { const ok = +o.dataset.ml === me.c; if (!ok) { toast('❌ Yanlış! Doğru: ' + me.q[1 + me.c], 3000); a.ref.child(ME).remove(); return; }
        const step = (me.step || 0) + 1; vibrate(20); if (step >= 10) { confetti(['💰', '🏆'], 40); a.ref.child('best/' + ME).set(10); a.ref.child(ME).remove(); ping('💰 Milyoner!', `${nameOf(ME)} 1.000.000'u kazandı!`); return; }
        if (step > ((d.best || {})[ME] || 0)) a.ref.child('best/' + ME).set(step); newQ().then(({ q, c }) => a.ref.child(ME).update({ q, c, step, hide:null })); a.ref.child('call/' + ME).remove(); return; }
      if (t.id === 'ml50') { const wrong = [0, 1, 2, 3].filter(i => i !== me.c).sort(() => Math.random() - .5).slice(0, 2); a.ref.child(ME).update({ hide:wrong, j50:true }); return; }
      if (t.id === 'mlTel') { a.ref.child(ME + '/jtel').set(true); a.ref.child('call/' + PARTNER).set({ q:me.q }); ping('📞 Milyoner joker!', `${nameOf(ME)} seni arıyor, bir soruya yardım et!`); return; }
      const ca = t.closest('[data-ca]'); if (ca) { a.ref.child(`call/${ME}/ans`).set(+ca.dataset.ca); a.ref.child(`call/${PARTNER}`).set({ ans:+ca.dataset.ca }); toast('📞 Cevabın iletildi'); return; }
      if (t.id === 'mlStop') { toast('💼 ' + PRIZE[(me.step || 1) - 1] + ' ile çekildin'); a.ref.child(ME).remove(); } } };

  // ---- Dedektif Mesajı: sohbetten bir mesaj; kim yazdı, ne zaman? ----
  const dedektif = { id:'dedektif', draw(a){ const d = a.d, sc = d.sc || {};
      const pool = (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => m.type === 'text' && m.text && !m.enc && m.text.length > 12 && m.text.length < 160);
      if (!pool.length) { a.body.innerHTML = '<p class="center mut">Önce sohbeti açıp mesajların yüklenmesini bekle.</p>'; return; }
      if (!dedektif.cur) dedektif.cur = pool[Math.floor(Math.random() * pool.length)]; const m = dedektif.cur;
      a.body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc[u] || 0}</b></div>`).join('')}</div>
        <div class="card"><small class="mut">🕵️ Bu mesajı kim yazdı?</small><h3>"${esc(m.text)}"</h3></div>${dedektif.ans ? `<p class="center">${dedektif.ans}</p><button class="btn pink full" id="ddN">Sonraki</button>` : `<div class="row2"><button class="btn pink" data-dw="arda">${N('arda')}</button><button class="btn pink" data-dw="yagmur">${N('yagmur')}</button></div>`}`; },
    clean(){ dedektif.cur = null; dedektif.ans = null; },
    click(e, a){ const t = e.target; if (t.id === 'ddN') { dedektif.cur = null; dedektif.ans = null; dedektif.draw(a); return; }
      const w = t.closest('[data-dw]'); if (!w) return; const m = dedektif.cur, ok = w.dataset.dw === m.sender; dedektif.ans = `${ok ? '✅ Doğru!' : '❌ Yanlış!'} ${N(m.sender)} yazmış · ${new Date(m.ts).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })}`;
      if (ok) a.ref.child('sc/' + ME).transaction(v => (v || 0) + 1); else dedektif.draw(a); } };

  // ---- Haftalık Turnuva: bu hafta kazanılan oyunlardan puan ----
  const turnuva = { id:'turnuva', draw(a){ const d = a.d, wk = weekKey(new Date(now())), W = d[wk] || {}; const sc = u => Object.values(W[u] || {}).reduce((x, y) => x + y, 0);
      const prev = Object.keys(d).filter(x => x !== wk).sort().reverse().slice(0, 6);
      a.body.innerHTML = `<p class="mut small center">Bu hafta kazandığınız her oyun 1 puan. Pazar gecesi kazanan belli olur; kaybeden bir kupon öder 😏</p>
        <div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${N(u)}</span><b>${sc(u)}</b></div>`).join('')}</div>
        <div class="card"><b>Bu haftanın oyunları</b>${[...new Set([...Object.keys(W.arda || {}), ...Object.keys(W.yagmur || {})])].map(g => `<div class="uy-row"><span>${esc((typeof SCORE_GAMES !== 'undefined' && (SCORE_GAMES.find(x => x[0] === g) || [])[1]) || g)}</span><span>${(W.arda || {})[g] || 0} – ${(W.yagmur || {})[g] || 0}</span></div>`).join('') || '<p class="mut small">Henüz kazanılan oyun yok</p>'}</div>
        ${prev.length ? `<div class="section-title">Geçmiş haftalar</div>${prev.map(x => { const P = d[x] || {}, A = Object.values(P.arda || {}).reduce((s, y) => s + y, 0), Y = Object.values(P.yagmur || {}).reduce((s, y) => s + y, 0); return `<div class="uy-row"><span>${esc(x)}</span><span>${A > Y ? '🏆 ' + N('arda') : Y > A ? '🏆 ' + N('yagmur') : '🤝'} ${A}–${Y}</span></div>`; }).join('')}` : ''}`; } };

  const G = { penalti, sayi, sifre, kelime, hafiza, zincir, kafa, milyoner, dedektif, turnuva };
  const T = { penalti:'⚽ Penaltı Atışı', sayi:'🔢 Sayı Düellosu', sifre:'🗝️ Hazine Şifresi', kelime:'🟩 Günün Kelimesi', hafiza:'🃏 Hafıza Düellosu', zincir:'⛓️ Süreli Kelime Zinciri', kafa:'🤳 Kafa Kafaya Bil', milyoner:'💰 Çift Milyoner', dedektif:'🕵️ Dedektif Mesajı', turnuva:'🏆 Haftalık Turnuva' };
  const API = {}; Object.keys(G).forEach(k => API[k] = () => page(T[k], G[k]));
  LILY.register('y-oyun', API);
})();
