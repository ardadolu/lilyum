// Lilyum modül paketi: c-* (30 modül). tools/paketle.py ile üretildi.

// ---- c-alis.js ----
;// Ortak alışkanlıklar (su, kitap, spor… ikinizin günlük işaretleri, seriler) + haftalık meydan okuma
(() => {
  const DEF = [['💧', 'Su içtim (8 bardak)'], ['📚', 'Kitap okudum'], ['🏃', 'Hareket ettim'], ['😴', 'Erken yattım'], ['📵', 'Telefona az baktım']];
  const WEEKLY = ['Bu hafta her gün birbirinize 1 fotoğraf', 'Bu hafta 3 kez görüntülü akşam yemeği', 'Bu hafta birlikte 1 film', 'Bu hafta her gün bir iltifat', 'Bu hafta birlikte 1 yeni tarif', 'Bu hafta 1 mektup yazın', 'Bu hafta her gün 10 dk yürüyüş'];
  function open(){
    openPage('📈 Alışkanlıklar', (body, onClean) => {
      const ref = R('alis'); let d = {}; const today = ymd(new Date(now())), days = [...Array(7)].map((_, i) => ymd(new Date(now() - (6 - i) * 864e5)));
      const streak = (h, u) => { let n = 0, t = new Date(now()); if (!((h.log || {})[ymd(t)] || {})[u]) t = new Date(now() - 864e5); while (((h.log || {})[ymd(t)] || {})[u]) { n++; t = new Date(t.getTime() - 864e5); } return n; };
      const draw = () => { const H = d.habits || {}; if (!Object.keys(H).length) { DEF.forEach(([e, t]) => ref.child('habits').push({ e, t, ts:Date.now() })); return; }
        const wk = weekKey(new Date(now())), ch = (d.weekly || {})[wk] || { t:WEEKLY[parseInt(wk.replace(/\D/g, '').slice(-2)) % WEEKLY.length] };
        body.innerHTML = `<div class="card"><small class="mut">🔥 Haftalık meydan okuma</small><b style="display:block;margin:4px 0">${esc(ch.t)}</b><div class="row2">${['arda', 'yagmur'].map(u => `<button class="btn ${(ch.done || {})[u] ? 'sec' : 'pink'}" data-wk="${u}" ${u !== ME ? 'disabled' : ''}>${(ch.done || {})[u] ? '✅' : '⬜'} ${esc(nameOf(u))}</button>`).join('')}</div>${(ch.done || {}).arda && (ch.done || {}).yagmur ? '<p class="center">🏆 Bu haftayı birlikte tamamladınız!</p>' : ''}</div>
          ${Object.entries(H).sort((a, b) => a[1].ts - b[1].ts).map(([id, h]) => `<div class="card hb"><div class="card-h"><span>${esc(h.e)} ${esc(h.t)}</span><button class="mini-btn" data-rm="${esc(id)}">✕</button></div>
            ${['arda', 'yagmur'].map(u => `<div class="hb-r"><span>${esc(nameOf(u))} <small class="mut">🔥${streak(h, u)}</small></span>${days.map(dd => `<button class="hb-d ${((h.log || {})[dd] || {})[u] ? 'on' : ''}" ${u === ME && dd === today ? `data-tg="${esc(id)}"` : 'disabled'}>${dd === today ? '•' : ''}</button>`).join('')}</div>`).join('')}</div>`).join('')}
          <div class="row2"><input id="hbN" maxlength="40" placeholder="Yeni alışkanlık (ör. 🧘 Meditasyon)"><button class="btn sec" id="hbAdd">Ekle</button></div>`;
        $('#hbAdd', body).onclick = () => { const v = $('#hbN', body).value.trim(); if (!v) return; const m = v.match(/^(\p{Extended_Pictographic}\S*)\s*(.*)$/u); ref.child('habits').push({ e:m ? m[1] : '✅', t:(m ? m[2] : v).slice(0, 40), ts:Date.now() }); }; };
      body.onclick = e => { const tg = e.target.closest('[data-tg]'); if (tg) { const p = `habits/${tg.dataset.tg}/log/${today}/${ME}`; ref.child(p).set(tg.classList.contains('on') ? null : true); vibrate(10); return; }
        const rm = e.target.closest('[data-rm]'); if (rm) { if (rm.dataset.armed) ref.child('habits/' + rm.dataset.rm).remove(); else { rm.dataset.armed = 1; rm.textContent = 'Sil?'; } return; }
        const wkb = e.target.closest('[data-wk]'); if (wkb) { const wk = weekKey(new Date(now())), ch = ((d.weekly || {})[wk]) || {}; ref.child(`weekly/${wk}`).update({ t:ch.t || WEEKLY[parseInt(wk.replace(/\D/g, '').slice(-2)) % WEEKLY.length], ['done/' + ME]:(ch.done || {})[ME] ? null : TS }); } };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-alis', { open });
})();


// ---- c-ay.js ----
;// Aynı Ay: ay evresi + iki şehirde ayın gökyüzündeki yüksekliği (yerel hesap, SunCalc yöntemi) + bulut (Open-Meteo, anahtarsız) + gün doğumu/batımı.
(() => {
  const rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad * 23.4397;
  const toDays = d => d.valueOf() / dayMs - .5 + J1970 - J2000;
  const ra = (l, b) => Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), dec = (l, b) => Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
  const sidereal = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const moonCoords = d => { const L = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.229350 * d), l = L + rad * 6.289 * Math.sin(M), b = rad * 5.128 * Math.sin(F); return { ra:ra(l, b), dec:dec(l, b) }; };
  const moonAlt = (date, lat, lng) => { const lw = rad * -lng, phi = rad * lat, d = toDays(date), c = moonCoords(d), H = sidereal(d, lw) - c.ra; return Math.asin(Math.sin(phi) * Math.sin(c.dec) + Math.cos(phi) * Math.cos(c.dec) * Math.cos(H)) / rad; };
  const phase = date => { const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14), age = (((date - ref) / dayMs) % syn + syn) % syn, f = age / syn, ill = (1 - Math.cos(f * 2 * Math.PI)) / 2;
    const n = f < .03 || f > .97 ? ['🌑', 'Yeni ay'] : f < .22 ? ['🌒', 'Hilal'] : f < .28 ? ['🌓', 'İlk dördün'] : f < .47 ? ['🌔', 'Şişkin ay'] : f < .53 ? ['🌕', 'Dolunay'] : f < .72 ? ['🌖', 'Şişkin ay (küçülen)'] : f < .78 ? ['🌗', 'Son dördün'] : ['🌘', 'Hilal (küçülen)']; return { e:n[0], n:n[1], ill:Math.round(ill * 100), age:Math.round(age) }; };
  async function open(){
    openPage('🌕 Aynı Ay', async (body) => {
      const p = phase(new Date(now())); body.innerHTML = `<div class="moon"><span>${p.e}</span><b>${p.n}</b><small class="mut">%${p.ill} aydınlık · ${p.age}. gün</small></div><div id="ayC"><p class="mut center">Hava bilgisi alınıyor…</p></div>`;
      const cities = ['arda', 'yagmur'].map(u => ({ u, ...USERS[u] }));
      try { const res = await Promise.all(cities.map(c => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lng}&current=cloud_cover&daily=sunrise,sunset&timezone=auto&forecast_days=1`).then(r => r.json())));
        const rows = cities.map((c, i) => { const alt = moonAlt(new Date(now()), c.lat, c.lng), cl = (res[i].current || {}).cloud_cover, sr = ((res[i].daily || {}).sunrise || [])[0], ss = ((res[i].daily || {}).sunset || [])[0], vis = alt > 5 && cl !== undefined && cl < 60; return { c, alt, cl, sr, ss, vis }; });
        const both = rows.every(r => r.vis);
        $('#ayC', body).innerHTML = `${both ? '<div class="dq-card"><p>🌙 Şu an ikiniz de aynı ayı görebiliyorsunuz! Pencereye çıkın 💞</p></div>' : ''}${rows.map(r => `<div class="card"><b>${esc(r.c.sky)} ${esc(r.c.city)}</b><p class="small" style="margin:4px 0">Ay ${r.alt > 0 ? `ufkun ${Math.round(r.alt)}° üstünde` : 'ufkun altında'} · bulut %${r.cl ?? '?'} ${r.vis ? '· ✅ görünür' : ''}</p><small class="mut">☀️ Doğuş ${r.sr ? r.sr.slice(11, 16) : '—'} · Batış ${r.ss ? r.ss.slice(11, 16) : '—'}</small></div>`).join('')}
          <p class="mut small center">Ay ikinizde de görünürken uygulamayı açtığınızda burada haber verilir.</p>`;
        if (both) { confetti(['🌙', '✨'], 12); const k = 'dh_ayni_ay_' + ymd(new Date(now())); if (!lsGet(k, '')) { lsSet(k, '1'); pushTo(PARTNER, { title:'🌕 Aynı Ay', body:'Şu an ikiniz de aynı ayı görebiliyorsunuz — pencereye bak 💞', tag:'ay', url:'./' }); } }
      } catch(e) { $('#ayC', body).innerHTML = '<p class="mut center">Hava bilgisi alınamadı</p>'; }
    });
  }
  LILY.register('c-ay', { open, _t:{ phase, moonAlt } });
})();


// ---- c-bahce.js ----
;// Ortak Bahçe: 4×4 tarla, tohum ek, ikiniz de farklı günlerde sulayın, büyüsün, hasat edin. Hasat Evimiz'de harcanan 🪙 kazandırır.
(() => {
  const SEEDS = [ // [id, emoji, ad, gereken sulama günü, hasatta 🪙, fiyat]
    ['papatya', '🌼', 'Papatya', 2, 6, 2], ['lale', '🌷', 'Lale', 3, 10, 4], ['gul', '🌹', 'Gül', 4, 15, 6], ['aycicegi', '🌻', 'Ayçiçeği', 4, 14, 5],
    ['domates', '🍅', 'Domates', 3, 11, 4], ['cilek', '🍓', 'Çilek', 3, 12, 5], ['havuc', '🥕', 'Havuç', 2, 7, 2], ['misir', '🌽', 'Mısır', 4, 16, 6],
    ['lilyum', '🪷', 'Lilyum', 5, 25, 10], ['kiraz', '🍒', 'Kiraz', 5, 22, 9], ['kabak', '🎃', 'Balkabağı', 6, 30, 12], ['kaktus', '🌵', 'Kaktüs', 3, 9, 3]];
  const SD = Object.fromEntries(SEEDS.map(s => [s[0], s]));
  const STAGE = ['🟫', '🌱', '🌿', '🪴'];
  function open(){
    openPage('🌻 Ortak Bahçe', (body, onClean) => {
      const ref = R('bahce'); let d = {}, coins = 0, sel = null; const today = ymd(new Date(now()));
      const st = p => { const s = SD[p.k]; if (!s) return { pct:0 }; const w = Object.keys(p.w || {}).length, pct = Math.min(1, w / s[3]);
        const lastW = Math.max(p.at || 0, ...Object.values(p.w || {}).map(Number)); const dry = (now() - lastW) > 3 * 864e5 && pct < 1; return { s, w, pct, dry, ready:pct >= 1 }; };
      const draw = () => {
        const P = d.plots || {}, inv = d.kiler || {};
        body.innerHTML = `<div class="card bh-top"><span>🪙 <b>${coins}</b> <small class="mut">(Evimiz'de harca)</small></span><span>🧺 ${Object.values(inv).reduce((a, b) => a + b, 0)} hasat</span></div>
          <div class="bh-grid">${[...Array(16)].map((_, i) => { const p = P[i]; if (!p) return `<button class="bh-c empty" data-i="${i}">＋</button>`;
            const x = st(p); const em = x.ready ? x.s[1] : x.dry ? '🥀' : STAGE[Math.min(3, Math.floor(x.pct * 3) + (x.w ? 1 : 0))];
            const wt = (p.w || {})[today + '_' + ME];
            return `<button class="bh-c ${x.ready ? 'ready' : ''} ${sel === i ? 'sel' : ''}" data-i="${i}"><span>${em}</span><i style="width:${x.pct * 100}%"></i>${wt ? '<b class="bh-d">💧</b>' : ''}</button>`; }).join('')}</div>
          <div id="bhInfo"></div>
          <div class="section-title">Kiler</div><div class="opts">${Object.entries(inv).map(([k, n]) => `<span class="chip">${SD[k] ? SD[k][1] : '❔'} ${n}</span>`).join('') || '<span class="mut small">Henüz hasat yok</span>'}</div>
          <p class="mut small">Kural: Her bitki için her gün biriniz sulayabilir; <b>ikinizin sulaması ayrı sayılır</b>, yani birlikte suladığınızda iki kat hızlı büyür. 3 gün sulanmazsa solar (sulayınca canlanır).</p>`;
        info();
      };
      const info = () => { const el = $('#bhInfo', body); if (!el || sel === null) return; const p = (d.plots || {})[sel];
        if (!p) { el.innerHTML = `<div class="card"><b>Tohum seç</b><div class="bh-seeds">${SEEDS.map(s => `<button data-seed="${s[0]}" ${coins < s[5] ? 'disabled' : ''}><span>${s[1]}</span><b>${s[2]}</b><small>${s[3]} sulama · 🪙${s[5]} → 🪙${s[4]}</small></button>`).join('')}</div></div>`; return; }
        const x = st(p), wt = (p.w || {})[today + '_' + ME];
        el.innerHTML = `<div class="card"><div class="card-h"><b>${x.s[1]} ${x.s[2]}</b><small class="mut">${esc(nameOf(p.by))} ekti</small></div><p class="mut small">${x.w}/${x.s[3]} sulama${x.dry ? ' · 🥀 soldu, sula!' : ''}</p>
          ${x.ready ? `<button class="btn pink full" data-harv="1">🧺 Hasat et (+🪙${x.s[4]})</button>` : `<button class="btn ${wt ? 'sec' : 'pink'} full" data-water="1" ${wt ? 'disabled' : ''}>${wt ? '💧 Bugün suladın' : '💧 Sula'}</button>`}
          <button class="mini-btn" data-dig="1" style="margin-top:8px">Sök</button></div>`; };
      body.onclick = async e => { const t = e.target;
        const c = t.closest('[data-i]'); if (c) { sel = +c.dataset.i; draw(); return; }
        const sd = t.closest('[data-seed]'); if (sd && sel !== null) { const s = SD[sd.dataset.seed];
          if (!(await spendAt('ev/coins', s[5]))) return toast('Yeterli 🪙 yok');
          ref.child('plots/' + sel).set({ k:s[0], by:ME, at:TS }); vibrate(15); toast(s[1] + ' ekildi'); return; }
        if (t.closest('[data-water]') && sel !== null) { ref.child(`plots/${sel}/w/${today}_${ME}`).set(TS); vibrate(10);
          const p = d.plots[sel]; if (!(p.w || {})[today + '_' + PARTNER]) pushTo(PARTNER, { title:'💧 Bahçe', body:`${nameOf(ME)} ${SD[p.k][2]} suladı — sen de sularsan iki kat büyür`, tag:'bahce', url:'./' }, { throttle:'bahce', min:240 }); return; }
        if (t.closest('[data-harv]') && sel !== null) { const was = await takeOnce('bahce/plots/' + sel); if (!was || !SD[was.k]) return; const s = SD[was.k];
          R('ev/coins').transaction(v => (v || 0) + s[4]); ref.child('kiler/' + s[0]).transaction(v => (v || 0) + 1); confetti([s[1], '✨', '🪙'], 24); toast(`🧺 +🪙${s[4]}`); sel = null; return; }
        const dg = t.closest('[data-dig]'); if (dg && sel !== null) { armOnce(dg, () => { ref.child('plots/' + sel).remove(); sel = null; }); return; }
      };
      // İlk açılışta ikinize 20 🪙 başlangıç
      R('ev/start').transaction(v => v ? undefined : TS).then(r => { if (r.committed) R('ev/coins').transaction(v => (v || 0) + 20); });
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); const cb2 = R('ev/coins').on('value', s => { coins = s.val() || 0; draw(); });
      onClean(() => { ref.off('value', cb); R('ev/coins').off('value', cb2); });
    });
  }
  LILY.register('c-bahce', { open, SEEDS });
})();


// ---- c-bulusma.js ----
;// Buluşma: buluşma programı (saat saat plan), buluşma bileti (paylaşılabilir görsel), geri sayım takvimi (her gün bir kutu açılır), buluşma sonrası anı kartı.
(() => {
  const ref = R('bulusma');
  function hub(){
    openPage('🎟️ Buluşma', (body, onClean) => {
      let d = {};
      const draw = () => { const b = d.next || {}, left = b.at ? b.at - now() : 0, days = Math.max(0, Math.ceil(left / 864e5));
        body.innerHTML = `<div class="card bl-top">${b.at ? `<small class="mut">Sıradaki buluşma</small><b>${esc(b.where || 'Buluşma')}</b><span>${new Date(b.at).toLocaleString('tr-TR', { weekday:'long', day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' })}</span><div class="bl-cd">${left > 0 ? `<b>${days}</b> gün kaldı` : '💞 Bugün/geçti'}</div>` : '<p class="mut">Henüz tarih yok</p>'}
          <button class="btn sec full" id="blSet" style="margin-top:8px">${b.at ? 'Tarihi düzenle' : 'Buluşma tarihi koy'}</button></div>
          <div class="games-grid"><button class="game-tile" data-k="prog"><span class="gi">🗓️</span><b>Buluşma Programı</b><small>Saat saat plan</small></button><button class="game-tile" data-k="bilet"><span class="gi">🎟️</span><b>Buluşma Bileti</b><small>Görsel bilet</small></button>
          <button class="game-tile" data-k="takvim"><span class="gi">📆</span><b>Geri Sayım Takvimi</b><small>Her gün bir kutu</small></button><button class="game-tile" data-k="kart"><span class="gi">🖼️</span><b>Buluşma Sonrası Kart</b><small>Anı kartı yap</small></button></div>`;
        $('#blSet', body).onclick = () => openSheet(`<h3>Buluşma</h3><div class="stack"><input id="blW" maxlength="40" placeholder="Nerede? (ör. Ankara)" value="${esc(b.where || '')}"><input type="datetime-local" id="blT"><button class="btn pink full" id="blOk">Kaydet</button></div>`, s => { $('#blOk', s).onclick = () => { const v = $('#blT', s).value; if (!v) { toast('Tarih seç'); return; } ref.child('next').set({ where:$('#blW', s).value.trim().slice(0, 40) || null, at:new Date(v).getTime(), by:ME }); closeSheet(); }; }); };
      body.onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; ({ prog, bilet, takvim, kart })[x.dataset.k](d); };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  function prog(){
    openPage('🗓️ Buluşma Programı', (body, onClean) => { const r2 = ref.child('prog'); let d = {};
      const draw = () => { const it = Object.entries(d).sort((a, b) => (a[1].t || '').localeCompare(b[1].t || ''));
        body.innerHTML = `<div class="row2"><input id="pgT" type="time" style="max-width:110px"><input id="pgW" maxlength="80" placeholder="Ne yapacağız?"></div><button class="btn pink full" id="pgAdd" style="margin-top:6px">Ekle</button>
          <div class="pg">${it.map(([id, x]) => `<div class="pg-i ${x.done ? 'done' : ''}"><b>${esc(x.t || '—')}</b><span>${esc(x.w)}</span><button class="mini-btn" data-dn="${esc(id)}">${x.done ? '✓' : '○'}</button><button class="mini-btn" data-rm="${esc(id)}">✕</button></div>`).join('') || '<p class="mut center">Plan boş</p>'}</div>`;
        $('#pgAdd', body).onclick = () => { const w = $('#pgW', body).value.trim(); if (w) r2.push({ t:$('#pgT', body).value || '', w:w.slice(0, 80), by:ME }); }; };
      body.onclick = e => { const dn = e.target.closest('[data-dn]'); if (dn) r2.child(dn.dataset.dn + '/done').set((d[dn.dataset.dn] || {}).done ? null : true); const rm = e.target.closest('[data-rm]'); if (rm) r2.child(rm.dataset.rm).remove(); };
      const cb = r2.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => r2.off('value', cb)); }, { back:hub });
  }
  function bilet(d){
    const b = d.next || {}; openPage('🎟️ Buluşma Bileti', body => {
      const c = document.createElement('canvas'), W = 900, H = 420; c.width = W; c.height = H; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ff6aa8'); g.addColorStop(1, '#7d5cff'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(0, 0, W, H, 36) : x.rect(0, 0, W, H); x.fill();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(640, 0, 4, H); for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(642, 15 + i * 30, 6, 0, 7); x.fillStyle = '#fff3'; x.fill(); }
      x.fillStyle = '#fff'; x.font = '800 30px system-ui'; x.fillText('LİLYUM HAVAYOLLARI', 50, 70); x.font = '600 22px system-ui'; x.fillText('YOLCU', 50, 130); x.font = '800 40px system-ui'; x.fillText(nameOf(ME).toLocaleUpperCase('tr') + ' → ' + nameOf(PARTNER).toLocaleUpperCase('tr'), 50, 175);
      x.font = '600 22px system-ui'; x.fillText('NEREYE', 50, 240); x.font = '800 36px system-ui'; x.fillText((b.where || USERS[PARTNER].city).toLocaleUpperCase('tr'), 50, 282);
      x.font = '600 22px system-ui'; x.fillText('TARİH', 50, 340); x.font = '800 30px system-ui'; x.fillText(b.at ? new Date(b.at).toLocaleString('tr-TR', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' }) : 'Yakında 💞', 50, 378);
      x.font = '100px serif'; x.textAlign = 'center'; x.fillText('💞', 770, 200); x.font = '800 24px system-ui'; x.fillText('KOLTUK: KALBİM', 770, 300); x.fillText('KAPI: SONSUZ', 770, 340);
      c.toBlob(bl => { const u = URL.createObjectURL(bl); body.innerHTML = `<img src="${u}" alt="Bilet" style="width:100%;border-radius:16px"><div class="row2" style="margin-top:10px"><button class="btn pink" id="btS">Sohbete gönder</button><button class="btn sec" id="btD">Kaydet</button></div>`;
        $('#btS', body).onclick = async () => { toast('Gönderiliyor…', 20000); try { await sendImageFile(new File([bl], 'bilet.png', { type:'image/png' })); } catch(e) {} };
        $('#btD', body).onclick = () => saveMedia(u, 'lilyum-bilet'); }, 'image/png');
    }, { back:hub });
  }
  function takvim(d){
    openPage('📆 Geri Sayım Takvimi', (body, onClean) => { const r2 = ref.child('takvim'); let t = {};
      const draw = () => { const b = d.next || {}; if (!b.at || b.at < now()) { body.innerHTML = '<p class="mut center">Önce gelecekteki bir buluşma tarihi koy.</p>'; return; }
        const start = t.start || ymd(new Date(now())), total = Math.max(1, Math.ceil((b.at - parseD(start).getTime()) / 864e5)), today = Math.floor((today0() - parseD(start)) / 864e5);
        body.innerHTML = `<p class="mut small">Buluşmaya kadar her gün bir kutu açılır. İçlerine birbirinize küçük notlar bırakın!</p><div class="adv">${[...Array(Math.min(60, total))].map((_, i) => { const c = (t.box || {})[i] || {}, can = i <= today, op = c.open;
          return `<button class="adv-b ${op ? 'op' : can ? 'can' : ''}" data-i="${i}" ${can ? '' : 'disabled'}><b>${total - i}</b>${op ? `<small>${esc((c[PARTNER] || c[ME] || '💞').slice(0, 30))}</small>` : ''}</button>`; }).join('')}</div>`; if (!t.start) r2.child('start').set(start); };
      body.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; const i = b.dataset.i, c = (t.box || {})[i] || {};
        openSheet(`<h3>${(d.next ? Math.ceil(((d.next.at - parseD(t.start || ymd(new Date(now()))).getTime()) / 864e5)) - i : '')}. gün kutusu</h3>${c[PARTNER] ? `<div class="dq-card"><small>${esc(nameOf(PARTNER))}</small><p>${esc(c[PARTNER])}</p></div>` : `<p class="mut small">${esc(nameOf(PARTNER))} bu kutuya henüz bir şey koymadı.</p>`}<textarea id="avIn" rows="2" maxlength="140" placeholder="Bu kutuya ona bir not bırak">${esc(c[ME] || '')}</textarea><button class="btn pink full" id="avOk" style="margin-top:6px">Kaydet</button>`, s => { $('#avOk', s).onclick = () => { r2.child(`box/${i}/${ME}`).set($('#avIn', s).value.trim().slice(0, 140) || null); r2.child(`box/${i}/open`).set(true); closeSheet(); }; }); };
      const cb = r2.on('value', s => { t = s.val() || {}; draw(); }); onClean(() => r2.off('value', cb)); }, { back:hub });
  }
  function kart(){
    openPage('🖼️ Buluşma Sonrası Kart', body => {
      body.innerHTML = `<p class="mut small">Buluşmadan 1–4 fotoğraf seç ve bir başlık yaz; anı kartını oluşturup sohbete/anılara gönder.</p><label class="btn pink full">📸 Fotoğrafları seç<input type="file" id="bkF" accept="image/*" multiple hidden></label><input id="bkT" maxlength="40" placeholder="Başlık (ör. Ankara, 12 Aralık)" style="margin-top:8px"><div id="bkOut"></div>`;
      $('#bkF', body).onchange = async e => { const fs = [...e.target.files].slice(0, 4); if (!fs.length) return; const imgs = await Promise.all(fs.map(f => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = URL.createObjectURL(f); })));
        const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff8f2'; x.fillRect(0, 0, W, H);
        const cells = imgs.length === 1 ? [[60, 60, 960, 1000]] : imgs.length === 2 ? [[60, 60, 960, 490], [60, 570, 960, 490]] : imgs.length === 3 ? [[60, 60, 960, 560], [60, 640, 470, 420], [550, 640, 470, 420]] : [[60, 60, 470, 490], [550, 60, 470, 490], [60, 570, 470, 490], [550, 570, 470, 490]];
        imgs.forEach((im, i) => { const [cx, cy, cw, ch] = cells[i], s = Math.max(cw / im.width, ch / im.height), sw = cw / s, sh = ch / s; x.save(); x.beginPath(); x.roundRect ? x.roundRect(cx, cy, cw, ch, 24) : x.rect(cx, cy, cw, ch); x.clip(); x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, cx, cy, cw, ch); x.restore(); });
        x.fillStyle = '#3b2a3a'; x.textAlign = 'center'; x.font = '700 64px "Dancing Script", cursive'; x.fillText($('#bkT', body).value.trim() || 'Birlikte 💞', W / 2, 1180); x.font = '500 30px system-ui'; x.fillText(`${nameOf('arda')} & ${nameOf('yagmur')} · ${fmtDate(new Date(now()))}`, W / 2, 1250);
        c.toBlob(bl => { const u = URL.createObjectURL(bl); $('#bkOut', body).innerHTML = `<img src="${u}" alt="" style="width:100%;border-radius:14px;margin-top:10px"><div class="row2" style="margin-top:8px"><button class="btn pink" id="bkS">Sohbete gönder</button><button class="btn sec" id="bkD">Kaydet</button></div>`;
          $('#bkS', body).onclick = () => sendImageFile(new File([bl], 'bulusma.jpg', { type:'image/jpeg' })); $('#bkD', body).onclick = () => saveMedia(u, 'lilyum-bulusma'); }, 'image/jpeg', .92); };
    }, { back:hub });
  }
  LILY.register('c-bulusma', { open:hub });
})();


// ---- c-defter.js ----
;// Defterlerimiz: ortak not defteri, Biz Sözlüğü, Söz Defteri, Şiir ve Söz Defteri, Ortak Hikâye (sırayla birer cümle)
(() => {
  const BOOKS = { not:['📝', 'Ortak Not Defteri', 'Alışveriş, plan, fikir… ikiniz de yazıp düzenleyin'], sozluk:['📖', 'Biz Sözlüğü', 'Sadece ikinizin bildiği kelimeler ve anlamları'], soz:['🤞', 'Söz Defteri', 'Birbirinize verdiğiniz sözler'], siir:['🪶', 'Şiir ve Söz Defteri', 'Kendi yazdığınız şiir ve cümleler'], hikaye:['📚', 'Ortak Hikâye', 'Sırayla birer cümle ekleyerek hikâye yazın'] };
  function hub(){ openPage('📓 Defterlerimiz', body => { body.innerHTML = `<div class="games-grid">${Object.entries(BOOKS).map(([k, [e, t, s]]) => `<button class="game-tile" data-b="${k}"><span class="gi">${e}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>`; body.onclick = e => { const x = e.target.closest('[data-b]'); if (x) book(x.dataset.b); }; }); }
  function book(k){
    const [e, t, s] = BOOKS[k];
    openPage(e + ' ' + t, (body, onClean) => {
      const ref = R('defter/' + k); let d = {};
      const draw = () => { const items = Object.entries(d.items || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
        if (k === 'hikaye') { const lastBy = items.length ? items[items.length - 1][1].by : null, my = lastBy !== ME;
          body.innerHTML = `<p class="mut small">${s}</p><div class="hk">${items.map(([, x]) => `<span class="hk-${x.by === "arda" ? "arda" : "yagmur"}">${esc(x.t)} </span>`).join('') || '<span class="mut">Bir zamanlar…</span>'}</div>${my ? '<div class="row2"><input id="dfIn" maxlength="200" placeholder="Sıradaki cümle"><button class="btn pink" id="dfAdd">Ekle</button></div>' : `<p class="center mut">Sıra ${esc(nameOf(PARTNER))}'da</p>`}${items.length ? '<button class="btn ghost full" id="dfNew" style="margin-top:8px">Yeni hikâyeye başla (bu hikâye arşive)</button>' : ''}${Object.keys(d.arsiv || {}).length ? `<div class="section-title" style="padding:12px 2px 6px">Eski hikâyeler</div>${Object.values(d.arsiv || {}).map(a => `<details class="card"><summary>${esc(fmtDate(new Date(a.ts)))}</summary><p>${esc(a.t)}</p></details>`).join('')}` : ''}`; }
        else body.innerHTML = `<p class="mut small">${s}</p>${k === 'sozluk' ? '<div class="stack"><input id="dfK" maxlength="40" placeholder="Kelime"><input id="dfIn" maxlength="200" placeholder="Anlamı / hikâyesi"></div><button class="btn pink full" id="dfAdd" style="margin-top:6px">Ekle</button>' : `<div class="row2"><textarea id="dfIn" rows="${k === 'siir' ? 4 : 2}" maxlength="${k === 'siir' ? 1500 : 300}" placeholder="${k === 'soz' ? 'Söz veriyorum ki…' : k === 'siir' ? 'Şiirin…' : 'Yeni not'}"></textarea></div><button class="btn pink full" id="dfAdd" style="margin-top:6px">Ekle</button>`}
          <div class="df-list">${items.slice().reverse().map(([id, x]) => `<div class="df-it ${x.done ? 'done' : ''}">${k === 'not' || k === 'soz' ? `<button class="df-ck" data-ck="${esc(id)}">${x.done ? '✅' : '⬜'}</button>` : ''}<div>${x.k ? `<b>${esc(x.k)}</b> — ` : ''}<span style="white-space:pre-line">${esc(x.t)}</span><small class="mut">${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))}${x.done && k === 'soz' ? ' · tutuldu 💞' : ''}</small></div><button class="mini-btn" data-rm="${esc(id)}">✕</button></div>`).join('') || '<p class="mut center">Henüz boş</p>'}</div>`;
        const add = () => { const v = $('#dfIn', body).value.trim(), kk = $('#dfK', body); if (!v || (kk && !kk.value.trim())) return; ref.child('items').push({ t:v, k:kk ? kk.value.trim() : null, by:ME, ts:TS }); if (k === 'hikaye') pushTo(PARTNER, { title:'📚 Ortak Hikâye', body:`${nameOf(ME)} bir cümle ekledi, sıra sende`, tag:'cift', url:'./' }); };
        const a = $('#dfAdd', body); if (a) a.onclick = add;
        const nw = $('#dfNew', body); if (nw) armConfirm(nw, () => { const t2 = items.map(([, x]) => x.t).join(' '); ref.child('arsiv').push({ t:t2, ts:TS }); ref.child('items').remove(); }); };
      body.onclick = e2 => { const ck = e2.target.closest('[data-ck]'); if (ck) { const x = (d.items || {})[ck.dataset.ck]; ref.child(`items/${ck.dataset.ck}/done`).set(x && x.done ? null : TS); }
        const rm = e2.target.closest('[data-rm]'); if (rm) { if (rm.dataset.armed) ref.child('items/' + rm.dataset.rm).remove(); else { rm.dataset.armed = 1; rm.textContent = 'Sil?'; } } };
      const cb = ref.on('value', s2 => { d = s2.val() || {}; const f = document.activeElement && document.activeElement.id; if (f === 'dfIn' || f === 'dfK') return; draw(); }); onClean(() => ref.off('value', cb));
    }, { back:hub });
  }
  LILY.register('c-defter', { open:hub });
})();


// ---- c-dizi.js ----
;// Dizi Takibi: ortak liste (sezon/bölüm, sıradaki, izlendi, puan; kapak TVMaze/iTunes'tan, anahtarsız), 3-2-1 senkron oynat (sunucu saatine göre), duraklat/devam sinyali, "şu dakikadayım", izlerken sohbet.
(() => {
  let OFF = 0; try { db.ref('.info/serverTimeOffset').on('value', s => { OFF = +s.val() || 0; }); } catch(e) {}
  const snow = () => Date.now() + OFF;
  function open(){
    openPage('📺 Dizi Takibi', (body, onClean) => {
      const ref = R('dizi'); let d = {};
      const draw = () => { const list = Object.entries(d.list || {}).sort((a, b) => (a[1].done ? 1 : 0) - (b[1].done ? 1 : 0) || (b[1].ts || 0) - (a[1].ts || 0));
        body.innerHTML = `<button class="btn pink full" id="dzSync">⏯️ 3-2-1 birlikte oynat</button><div class="row2" style="margin-top:8px"><input id="dzQ" placeholder="Dizi ya da film ara"><button class="btn sec" id="dzGo">Ara</button></div><div id="dzR"></div>
          ${list.map(([id, x]) => `<div class="dz"><img src="${esc(x.img || '')}" alt=""><div><b>${esc(x.name)}</b><small class="mut">${x.kind === 'film' ? 'Film' : `S${x.s || 1} · B${x.e || 1}`}${x.done ? ' · ✅ bitti' : ''}${x.rate ? ' · ' + '★'.repeat(x.rate) : ''}</small>
            <div class="dz-b">${x.kind === 'film' ? '' : `<button data-a="next" data-id="${esc(id)}">+1 bölüm</button><button data-a="season" data-id="${esc(id)}">+1 sezon</button>`}<button data-a="done" data-id="${esc(id)}">${x.done ? 'Geri al' : 'İzlendi'}</button><button data-a="rate" data-id="${esc(id)}">Puan</button><button data-a="chat" data-id="${esc(id)}">💬</button><button data-a="rm" data-id="${esc(id)}">✕</button></div></div></div>`).join('') || '<p class="mut center" style="margin-top:20px">Liste boş — aradığınızı ekleyin</p>'}`;
        $('#dzSync', body).onclick = sync;
        const go = async () => { const q = $('#dzQ', body).value.trim(); if (!q) return; const out = $('#dzR', body); out.innerHTML = '<p class="mut small">Aranıyor…</p>';
          try { const r = await (await fetch('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(q))).json(); const items = r.slice(0, 5).map(x => ({ name:x.show.name, img:x.show.image ? x.show.image.medium.replace('http:', 'https:') : '', kind:'dizi' }));
            let films = []; try { films = (await new Promise((res, rej) => { const cb = '__mv' + Date.now(), sc = document.createElement('script'); window[cb] = j => { delete window[cb]; sc.remove(); res(j.results || []); }; sc.onerror = () => rej(); sc.src = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=movie&limit=4&country=tr&callback=${cb}`; document.head.appendChild(sc); })).map(x => ({ name:x.trackName, img:(x.artworkUrl100 || '').replace('100x100', '300x300'), kind:'film' })); } catch(e) {}
            const all = items.concat(films); out.innerHTML = all.map((x, i) => `<button class="pe-r" data-i="${i}"><img src="${esc(x.img)}" alt=""><span><b>${esc(x.name)}</b><br><small class="mut">${x.kind === 'film' ? 'Film' : 'Dizi'}</small></span></button>`).join('') || '<p class="mut small">Bulunamadı — adı elle eklemek için tekrar yazıp "Ekle"</p>';
            out.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const x = all[+b.dataset.i]; ref.child('list').push(Object.assign({ s:1, e:1, by:ME, ts:TS }, x)); out.innerHTML = ''; $('#dzQ', body).value = ''; };
          } catch(e) { out.innerHTML = '<p class="mut small">Arama yapılamadı</p>'; } };
        $('#dzGo', body).onclick = go; $('#dzQ', body).onkeydown = e => { if (e.key === 'Enter') go(); }; };
      body.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const id = b.dataset.id, x = (d.list || {})[id] || {}, r2 = ref.child('list/' + id);
        ({ next:() => r2.update({ e:(x.e || 1) + 1, ts:TS }), season:() => r2.update({ s:(x.s || 1) + 1, e:1, ts:TS }), done:() => r2.update({ done:x.done ? null : TS }), rm:() => { if (b.dataset.armed) r2.remove(); else { b.dataset.armed = 1; b.textContent = 'Sil?'; } },
           rate:() => { const v = +prompt('Puan (1–5):', x.rate || 5); if (v >= 1 && v <= 5) r2.update({ rate:Math.round(v) }); }, chat:() => watchChat(id, x) })[b.dataset.a](); };
      const cb = ref.on('value', s => { d = s.val() || {}; const f = document.activeElement && document.activeElement.id; if (f === 'dzQ') return; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  // İzlerken sohbet: bölüme özel kısa sohbet + o anki dakika
  function watchChat(id, x){
    openPage('💬 ' + esc(x.name), (body, onClean) => { const key = `${id}_s${x.s || 1}e${x.e || 1}`, ref = R('diziSohbet/' + key); let d = {};
      const draw = () => { const ms = Object.values(d).sort((a, b) => a.ts - b.ts); body.innerHTML = `<p class="mut small">${x.kind === 'film' ? 'Film' : `${x.s || 1}. sezon ${x.e || 1}. bölüm`} — izlerken yazışın, dakikası da yazılır.</p><div class="tm-list">${ms.map(m => `<div class="tm-m ${m.by === ME ? 'me' : ''}"><span>${m.min !== null && m.min !== undefined ? `<b>${m.min}. dk</b> ` : ''}${esc(m.t)}</span><small>${fmtTime(m.ts)}</small></div>`).join('') || '<p class="mut center">Henüz yorum yok</p>'}</div>
        <div class="row2" style="margin-top:8px"><input id="wcM" type="number" inputmode="numeric" placeholder="dk" style="max-width:70px"><input id="wcT" maxlength="200" placeholder="Yorum yaz"><button class="btn pink" id="wcOk">↑</button></div>`;
        const go = () => { const t = $('#wcT', body).value.trim(); if (!t) return; const m = $('#wcM', body).value; ref.push({ by:ME, t, min:m ? +m : null, ts:TS }); }; $('#wcOk', body).onclick = go; $('#wcT', body).onkeydown = e => { if (e.key === 'Enter') go(); }; };
      const cb = ref.limitToLast(100).on('value', s => { d = s.val() || {}; const f = document.activeElement && ['wcT', 'wcM'].includes(document.activeElement.id); if (!f) draw(); else { const l = $('.tm-list', body); if (l) { draw(); } } }); onClean(() => ref.off('value', cb)); }, { back:open });
  }
  // 3-2-1 senkron oynat: biri başlatır, ikinizde aynı anda geri sayım; duraklat/devam sinyali; "şu dakikadayım"
  function sync(){
    openPage('⏯️ Birlikte Oynat', (body, onClean) => {
      const ref = R('diziSync'); let d = {}, tm = null;
      const draw = () => { const go = d.go || 0, left = go - snow(), st = d.state || 'idle';
        body.innerHTML = `<div class="sync-big">${left > 0 ? `<b>${Math.ceil(left / 1000)}</b><span>hazır ol…</span>` : st === 'play' ? '<b>▶</b><span>Oynatın!</span>' : st === 'pause' ? '<b>⏸</b><span>Durduruldu</span>' : '<b>⏯️</b><span>Hazır</span>'}</div>
          <p class="center small">${d.by ? esc(nameOf(d.by)) + ' ' + (st === 'pause' ? 'durdurdu' : 'başlattı') : ''}${d.min ? ` · ${esc(nameOf(d.minBy))}: ${+d.min || 0}. dakikadayım` : ''}</p>
          <div class="row2"><button class="btn pink" id="syGo">3-2-1 Oynat</button><button class="btn sec" id="syP">⏸ Duraklat</button></div>
          <div class="row2" style="margin-top:8px"><input id="syM" type="number" inputmode="numeric" placeholder="Şu dakikadayım"><button class="btn sec" id="syMok">Gönder</button></div>
          <p class="mut small center" style="margin-top:8px">Netflix, YouTube ya da başka bir uygulamada aynı bölümü açın, sayaç bitince ikiniz de oynata basın.</p>`;
        $('#syGo', body).onclick = () => { ref.update({ go:snow() + 4000, state:'play', by:ME }); pushTo(PARTNER, { title:'⏯️ Birlikte oynat', body:`${nameOf(ME)} geri sayımı başlattı`, tag:'sync', url:'./' }); };
        $('#syP', body).onclick = () => ref.update({ go:0, state:'pause', by:ME });
        $('#syMok', body).onclick = () => { const v = +$('#syM', body).value; if (v >= 0) ref.update({ min:v, minBy:ME }); }; };
      const cb = ref.on('value', s => { const old = d.go; d = s.val() || {}; if (d.go && d.go !== old && d.go > snow()) vibrate(30); draw(); });
      tm = setInterval(() => { if (d.go && d.go - snow() > -1500) { draw(); if (Math.abs(d.go - snow()) < 260) vibrate(120); } }, 250);
      onClean(() => { ref.off('value', cb); clearInterval(tm); });
    });
  }
  LILY.register('c-dizi', { open, sync });
})();


// ---- c-dokun.js ----
;// Birlikte Dokun: ikiniz aynı anda ekrana basınca iki telefon titrer, parmaklar birleşir. Diğerinin dokunduğu yer ışık olarak görünür.
(() => { LILY.register('c-dokun', { open(){
  openPage('🫴 Birlikte Dokun', (body, onClean) => {
    const ref = R('touch'); let d = {}, me = null, last = 0, met = false;
    body.innerHTML = `<div class="tch" id="tch"><p class="mut center" id="tchT">Ekrana basılı tut. ${esc(nameOf(PARTNER))} de aynı anda basınca ikiniz de hissedeceksiniz 💞</p><button class="btn sec" id="tchI">📣 Çağır</button></div>`;
    const el = $('#tch', body), T = $('#tchT', body);
    const pos = e => { const r = el.getBoundingClientRect(); return { x:Math.round((e.clientX - r.left) / r.width * 1000) / 1000, y:Math.round((e.clientY - r.top) / r.height * 1000) / 1000 }; };
    const send = (p, force) => { if (!force && Date.now() - last < 120) return; last = Date.now(); ref.child(ME).set(p ? Object.assign({ ts:TS }, p) : null); };
    el.onpointerdown = e => { if (e.target.closest('button')) return; el.setPointerCapture(e.pointerId); me = pos(e); send(me, true); draw(); };
    el.onpointermove = e => { if (!me) return; me = pos(e); send(me); draw(); };
    el.onpointerup = el.onpointercancel = () => { me = null; send(null, true); met = false; draw(); };
    $('#tchI', body).onclick = () => { pushTo(PARTNER, { title:'🫴 Birlikte Dokun', body:`${nameOf(ME)} ekrana dokunuyor, sen de dokun 💞`, tag:'touch', url:'./' }, { force:true }); toast('📣 Çağrıldı'); };
    const draw = () => { $$('.tch-dot', el).forEach(x => x.remove()); const his = d[PARTNER] && Date.now() - 0 ? d[PARTNER] : null;
      [[me, 'me'], [his, 'his']].forEach(([p, c]) => { if (!p) return; const i = document.createElement('i'); i.className = 'tch-dot ' + c; i.style.left = p.x * 100 + '%'; i.style.top = p.y * 100 + '%'; el.appendChild(i); });
      if (me && his) { const dist = Math.hypot(me.x - his.x, me.y - his.y); T.textContent = dist < .08 ? '💞 Parmaklarınız birleşti!' : '💗 İkiniz de dokunuyorsunuz'; if (!met) { met = true; vibrate([60, 40, 120]); confetti(['💗', '💞', '✨'], 14); } if (dist < .08) vibrate(25); }
      else T.textContent = me ? `${nameOf(PARTNER)} bekleniyor…` : his ? `${nameOf(PARTNER)} dokunuyor — sen de bas!` : `Ekrana basılı tut. ${nameOf(PARTNER)} de aynı anda basınca ikiniz de hissedeceksiniz 💞`; };
    const cb = ref.on('value', s => { const old = d[PARTNER]; d = s.val() || {}; if (d[PARTNER] && !old) vibrate(30); draw(); });
    onClean(() => { ref.off('value', cb); ref.child(ME).remove(); });
  });
} }); })();


// ---- c-ev.js ----
;// Evimiz: ortak sanal oda. Bahçeden ve günlük girişten kazanılan 🪙 ile eşya alın, odaya yerleştirin; duvar/zemin rengi seçin.
(() => {
  const SHOP = [ // [id, emoji, ad, fiyat]
    ['kanepe', '🛋️', 'Kanepe', 30], ['yatak', '🛏️', 'Yatak', 35], ['sandalye', '🪑', 'Sandalye', 10], ['lamba', '🪔', 'Lamba', 8], ['ayna', '🪞', 'Ayna', 12],
    ['cicek', '🪴', 'Saksı', 6], ['buket', '💐', 'Buket', 9], ['tablo', '🖼️', 'Tablo', 14], ['tv', '📺', 'Televizyon', 40], ['radyo', '📻', 'Radyo', 16],
    ['kitap', '📚', 'Kitaplık', 18], ['gitar', '🎸', 'Gitar', 22], ['oyuncak', '🧸', 'Ayıcık', 10], ['mum', '🕯️', 'Mum', 5], ['saat', '🕰️', 'Saat', 15],
    ['kahve', '☕', 'Kahve köşesi', 12], ['kek', '🎂', 'Pasta', 8], ['akvaryum', '🐠', 'Akvaryum', 28], ['kus', '🦜', 'Papağan', 26], ['kar', '⛄', 'Kardan adam', 20],
    ['agac', '🎄', 'Yılbaşı ağacı', 24], ['balon', '🎈', 'Balon', 4], ['kalp', '💖', 'Kalp', 6], ['yildiz', '🌟', 'Yıldız', 6], ['halı', '🟥', 'Halı', 14], ['pencere', '🪟', 'Pencere', 16]];
  const SH = Object.fromEntries(SHOP.map(s => [s[0], s]));
  const WALLS = ['#f6e7d8', '#fde2ea', '#e3ecff', '#e6f5e9', '#efe6ff', '#2b2d42', '#3d2c3e', '#fff7d6'];
  const FLOORS = ['#b08968', '#7f5539', '#d6ccc2', '#a3b18a', '#6d6875', '#e5989b'];
  const W = 6, H = 5;
  function open(){
    openPage('🏡 Evimiz', (body, onClean) => {
      const ref = R('ev'); let d = {}, sel = null, mode = 'oda'; const today = ymd(new Date(now()));
      const draw = () => { const room = d.room || {}, inv = d.inv || {}, coins = d.coins || 0;
        const daily = ((d.daily || {})[today] || {})[ME];
        body.innerHTML = `<div class="card bh-top"><span>🪙 <b>${coins}</b></span>${daily ? '<small class="mut">Günlük 🪙 alındı</small>' : '<button class="mini-btn" id="evDay">🎁 Günlük +5🪙</button>'}</div>
          <div class="seg">${[['oda', '🏠 Oda'], ['magaza', '🛍️ Mağaza'], ['renk', '🎨 Renkler']].map(([k, t]) => `<button class="${k === mode ? 'on' : ''}" data-evm="${k}">${t}</button>`).join('')}</div>
          <div class="ev-room" style="--wall:${esc(d.wall || WALLS[0])};--floor:${esc(d.floor || FLOORS[0])}">${[...Array(W * H)].map((_, i) => { const it = room[i];
            return `<button class="ev-c ${sel === i ? 'sel' : ''} ${i >= W * 3 ? 'fl' : ''}" data-c="${i}">${it ? (SH[it.k] || [0, '❔'])[1] : ''}</button>`; }).join('')}</div>
          <div id="evP"></div>`;
        const P = $('#evP', body);
        if (mode === 'magaza') P.innerHTML = `<div class="bh-seeds">${SHOP.map(s => `<button data-buy="${s[0]}" ${coins < s[3] ? 'disabled' : ''}><span>${s[1]}</span><b>${s[2]}</b><small>🪙${s[3]} · sende ${inv[s[0]] || 0}</small></button>`).join('')}</div><p class="mut small">🪙 kazanmak için: Ortak Bahçe'de hasat et, her gün günlük ödülü al.</p>`;
        else if (mode === 'renk') P.innerHTML = `<div class="card"><b>Duvar</b><div class="em-wax">${WALLS.map(c => `<button data-wall="${c}" style="background:${c}" class="${c === d.wall ? 'on' : ''}"></button>`).join('')}</div><b>Zemin</b><div class="em-wax">${FLOORS.map(c => `<button data-floor="${c}" style="background:${c}" class="${c === d.floor ? 'on' : ''}"></button>`).join('')}</div></div>`;
        else if (sel !== null) { const it = room[sel];
          P.innerHTML = it ? `<div class="card"><b>${SH[it.k][1]} ${SH[it.k][2]}</b> <small class="mut">${esc(nameOf(it.by))} koydu</small><div class="row2"><button class="btn sec" data-pick="1">Kaldır (envantere)</button><button class="btn sec" data-move="1">Taşı</button></div></div>`
            : `<div class="card"><b>Buraya ne koyalım?</b><div class="opts">${Object.entries(inv).filter(([, n]) => n > 0).map(([k, n]) => `<button class="chip" data-put="${k}">${SH[k] ? SH[k][1] : '❔'} ${n}</button>`).join('') || '<span class="mut small">Envanter boş — Mağaza\'dan al</span>'}</div></div>`; }
        else P.innerHTML = '<p class="mut small center">Bir kareye dokun: eşya yerleştir, taşı ya da kaldır. Alt 2 sıra zemin.</p>';
        const dy = $('#evDay', body); if (dy) dy.onclick = async () => { const r = await ref.child(`daily/${today}/${ME}`).transaction(v => v ? undefined : TS); if (r.committed) { ref.child('coins').transaction(v => (v || 0) + 5); toast('+5 🪙'); } };
      };
      let moving = null;
      body.onclick = async e => { const t = e.target;
        const m = t.closest('[data-evm]'); if (m) { mode = m.dataset.evm; draw(); return; }
        const c = t.closest('[data-c]'); if (c) { const i = +c.dataset.c; mode = 'oda';
          if (moving !== null && !(d.room || {})[i]) { const it = d.room[moving]; ref.child('room').update({ [i]:it, [moving]:null }); moving = null; sel = i; return; }
          sel = sel === i ? null : i; moving = null; draw(); return; }
        const b = t.closest('[data-buy]'); if (b) { const s = SH[b.dataset.buy]; if (!(await spendAt('ev/coins', s[3]))) return toast('Yeterli 🪙 yok'); ref.child('inv/' + s[0]).transaction(v => (v || 0) + 1); toast(s[1] + ' alındı'); vibrate(10); return; }
        const pu = t.closest('[data-put]'); if (pu && sel !== null) { const k = pu.dataset.put; if (!(await spendAt('ev/inv/' + k, 1))) return;
          ref.child('room/' + sel).set({ k, by:ME }); return; }
        if (t.closest('[data-pick]') && sel !== null) { const it = d.room[sel]; ref.child('room/' + sel).remove(); ref.child('inv/' + it.k).transaction(v => (v || 0) + 1); sel = null; return; }
        if (t.closest('[data-move]') && sel !== null) { moving = sel; toast('Boş bir kareye dokun'); return; }
        const wl = t.closest('[data-wall]'); if (wl) { ref.child('wall').set(wl.dataset.wall); return; }
        const fl = t.closest('[data-floor]'); if (fl) { ref.child('floor').set(fl.dataset.floor); return; }
      };
      R('ev/start').transaction(v => v ? undefined : TS).then(r => { if (r.committed) ref.child('coins').transaction(v => (v || 0) + 20); });
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-ev', { open });
})();


// ---- c-gece.js ----
;// Gece Mektupları: birbirinize sırayla açılan mektuplar biriktirin. Her gece 22:00–05:00 arası sadece BİR mektup açılabilir (sıradaki). Gündüz kilitli.
(() => {
  const isNight = () => { const h = new Date(now()).getHours(); return h >= 22 || h < 5; };
  const nightKey = () => { const d = new Date(now()); if (d.getHours() < 5) d.setDate(d.getDate() - 1); return ymd(d); };
  function open(){
    openPage('🌙 Gece Mektupları', (body, onClean) => {
      const ref = R('gece'); let d = {}, reading = null;
      const draw = () => {
        if (reading) { const x = d[reading]; body.innerHTML = `<div class="gc-letter"><small>${esc(nameOf(x.by))} · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small><div class="gc-tx">${esc(x.text || '🔒 Mühürlü').replace(/\n/g, '<br>')}</div><small>🌙 ${new Date(x.opened || now()).toLocaleString('tr-TR')} gecesi açıldı</small></div><button class="btn sec full" id="gcBack">Geri</button>`; return; }
        const L = Object.entries(d).sort((a, b) => a[1].ts - b[1].ts);
        const forMe = L.filter(([, x]) => x.to === ME), queue = forMe.filter(([, x]) => !x.opened), opened = forMe.filter(([, x]) => x.opened);
        const tonight = opened.find(([, x]) => x.night === nightKey());
        const sent = L.filter(([, x]) => x.by === ME);
        body.innerHTML = `<div class="card gc-hero center"><div style="font-size:44px">${isNight() ? '🌙' : '☀️'}</div>
            ${tonight ? `<b>Bu gecenin mektubunu açtın</b><button class="btn sec full" data-read="${esc(tonight[0])}">Tekrar oku</button>`
              : queue.length ? (isNight() ? `<b>Seni bekleyen ${queue.length} mektup var</b><button class="btn pink full" id="gcOpen">✉️ Bu gecenin mektubunu aç</button>` : `<b>${queue.length} mektup bekliyor</b><p class="mut small">Gece 22:00'de bu gecenin mektubu açılabilir olacak</p>`)
              : `<b>Bekleyen mektup yok</b><p class="mut small">${esc(nameOf(PARTNER))} sana gece mektubu yazınca burada sıraya girer</p>`}</div>
          <div class="card"><b>✍️ ${esc(nameOf(PARTNER))} için yaz</b><textarea id="gcT" rows="5" maxlength="3000" placeholder="Bir gece okusun diye…"></textarea><button class="btn pink full" id="gcSend">Sıraya ekle</button>
            <p class="mut small">Sırada ${sent.filter(([, x]) => !x.opened).length} mektubun var · ${sent.filter(([, x]) => x.opened).length} tanesi okundu</p></div>
          ${opened.length ? `<div class="section-title">Okuduklarım</div>${opened.reverse().map(([id, x]) => `<button class="cs-it" data-read="${esc(id)}" style="width:100%"><span>✉️ ${new Date(x.opened).toLocaleDateString('tr-TR', { day:'numeric', month:'long' })} gecesi</span><small class="mut">${esc((x.text || '🔒').slice(0, 30))}…</small></button>`).join('')}` : ''}`;
      };
      body.onclick = async e => { const t = e.target;
        if (t.id === 'gcBack') { reading = null; draw(); return; }
        const r = t.closest('[data-read]'); if (r) { reading = r.dataset.read; draw(); return; }
        if (t.id === 'gcSend') { const x = $('#gcT', body).value.trim(); if (x.length < 2) return; let sealed = null; try { const r = await workerCall('/tl', { op:'seal', mode:'night', data:x.slice(0, 3000) }); if (r && r.sealed) sealed = r.sealed; } catch(err) {}
          await ref.push(sealed ? { by:ME, to:PARTNER, text:null, sealed, ts:TS } : { by:ME, to:PARTNER, text:x.slice(0, 3000), ts:TS }); toast('🌙 Sıraya eklendi'); $('#gcT', body).value = '';
          pushTo(PARTNER, { title:'🌙 Gece mektubu', body:`${nameOf(ME)} sana bir gece mektubu yazdı — gece 22:00'den sonra açabilirsin`, tag:'gece', url:'./' }); return; }
        if (t.id === 'gcOpen') { if (!isNight()) return toast('Gece 22:00\'yi bekle 🌙'); const q = Object.entries(d).filter(([, x]) => x.to === ME && !x.opened).sort((a, b) => a[1].ts - b[1].ts)[0]; if (!q) return;
          const nk = nightKey(); if (Object.values(d).some(x => x.to === ME && x.night === nk)) return toast('Bu gece zaten açtın');
          let txt = q[1].text; if (q[1].sealed && !txt) { try { const r = await workerCall('/tl', { op:'open', mode:'night', sealed:q[1].sealed }); if (!r || !r.ok) throw new Error((r && r.error) || 'açılamadı'); txt = r.data; } catch(err) { return toast('Mektup açılamadı: ' + err.message); } }
          await ref.child(q[0]).update({ opened:now(), night:nk, text:txt, sealed:null }); reading = q[0]; confetti(['🌙', '✨', '💌'], 18);
          pushTo(q[1].by, { title:'💌 Gece mektubun okundu', body:`${nameOf(ME)} bu gece mektubunu açtı`, tag:'gece', url:'./' }); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-gece', { open });
})();


// ---- c-geri.js ----
;// Geri Sayımlar: istediğiniz kadar sayaç (gün/saat/dakika), ana sayfaya sabitleme; Takvim'deki etkinlikler ve özel günler de listede
(() => {
  const EM = ['✈️', '🎂', '💍', '🎓', '🏖️', '🎄', '🎉', '💞', '🎬', '🎫', '🏠', '⭐'];
  const left = at => { let s = Math.max(0, Math.floor((at - now()) / 1000)); const g = Math.floor(s / 86400); s %= 86400; return { g, h:Math.floor(s / 3600), m:Math.floor(s % 3600 / 60), s:s % 60, done:at <= now() }; };
  function nextAnn(md){ const t = new Date(now()); let d = new Date(t.getFullYear(), md[0], md[1]); if (d < today0()) d = new Date(t.getFullYear() + 1, md[0], md[1]); return d.getTime(); }
  function open(){
    openPage('⏳ Geri Sayımlar', (body, onClean) => {
      const ref = R('geri'); let d = {}, ev = {}, sp = {}, em = EM[0], alive = true; onClean(() => alive = false);
      const auto = () => { const L = [];
        Object.values(ev).forEach(x => { if (!x.date) return; const at = parseD(x.date).getTime() + (x.time ? (+x.time.slice(0, 2) * 60 + +x.time.slice(3, 5)) * 6e4 : 0); if (at > now()) L.push({ t:x.title, e:x.emoji || '📌', at, auto:'Takvim' }); });
        [['ardaBd', '🎂 ' + nameOf('arda') + ' doğum günü'], ['yagmurBd', '🎂 ' + nameOf('yagmur') + ' doğum günü'], ['together', '💞 Yıl dönümümüz']].forEach(([k, t]) => { if (!sp[k]) return; const p = parseD(sp[k]); L.push({ t, e:'', at:nextAnn([p.getMonth(), p.getDate()]), auto:'Özel gün' }); });
        return L; };
      const draw = () => { if (!alive) return; const L = Object.entries(d).map(([id, x]) => ({ id, ...x })).concat(auto()).sort((a, b) => a.at - b.at);
        body.innerHTML = `<div class="card"><b>➕ Yeni sayaç</b><input id="grT" maxlength="40" placeholder="ör. Kavuşmamıza"><div class="row2"><input type="date" id="grD"><input type="time" id="grH" value="00:00"></div>
            <div class="opts">${EM.map(x => `<button class="chip ${x === em ? 'on' : ''}" data-em="${x}">${x}</button>`).join('')}</div><button class="btn pink full" id="grAdd">Ekle</button></div>
          ${L.map(x => { const l = left(x.at); return `<div class="card gr-c ${x.pin ? 'pin' : ''}"><div class="card-h"><b>${esc(x.e)} ${esc(x.t)}</b>${x.id ? `<span><button class="mini-btn" data-pin="${esc(x.id)}">${x.pin ? '📌 Sabit' : '📌'}</button> <button class="mini-btn" data-del="${esc(x.id)}">✕</button></span>` : `<small class="mut">${esc(x.auto)}</small>`}</div>
            ${l.done ? '<p class="center">🎉 Zamanı geldi!</p>' : `<div class="gr-n" data-at="${+x.at || 0}"><span><b>${l.g}</b><small>gün</small></span><span><b>${l.h}</b><small>saat</small></span><span><b>${l.m}</b><small>dk</small></span><span><b>${l.s}</b><small>sn</small></span></div>`}
            <small class="mut">${new Date(x.at).toLocaleString('tr-TR', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' })}</small></div>`; }).join('')}
          <p class="mut small">📌 ile sabitlediğin sayaç ana sayfada görünür.</p>`; };
      const tick = () => body.querySelectorAll('[data-at]').forEach(el => { const l = left(+el.dataset.at); el.innerHTML = `<span><b>${l.g}</b><small>gün</small></span><span><b>${l.h}</b><small>saat</small></span><span><b>${l.m}</b><small>dk</small></span><span><b>${l.s}</b><small>sn</small></span>`; });
      body.onclick = e => { const t = e.target;
        const m = t.closest('[data-em]'); if (m) { em = m.dataset.em; body.querySelectorAll('[data-em]').forEach(b => b.classList.toggle('on', b === m)); return; }
        if (t.id === 'grAdd') { const ti = $('#grT', body).value.trim(), dt = $('#grD', body).value; if (!ti || !dt) return toast('Ad ve tarih gerekli');
          const at = new Date(dt + 'T' + ($('#grH', body).value || '00:00')).getTime(); if (at <= now()) return toast('Gelecek bir zaman seç');
          ref.push({ t:ti.slice(0, 40), e:em, at, by:ME, ts:TS }); toast('⏳ Eklendi'); return; }
        const p = t.closest('[data-pin]'); if (p) { const on = !(d[p.dataset.pin] || {}).pin; const u = {}; Object.keys(d).forEach(k => u[k + '/pin'] = null); if (on) u[p.dataset.pin + '/pin'] = true; ref.update(u); return; }
        const dl = t.closest('[data-del]'); if (dl) { armOnce(dl, () => ref.child(dl.dataset.del).remove()); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); });
      R('events').once('value').then(s => { ev = s.val() || {}; draw(); }); R('special/core').once('value').then(s => { sp = s.val() || {}; draw(); });
      const iv = setInterval(tick, 1000); onClean(() => { ref.off('value', cb); clearInterval(iv); });
    });
  }
  LILY.register('c-geri', { open });
})();


// ---- c-harita.js ----
;// Ortak Haritamız (Leaflet + OpenStreetMap, anahtarsız): pin türleri, fotoğraf/not/tarih, yer arama (Nominatim). Ayrıca Bil Bakalım Neredeyim, Şehrimden Bir Şey ve Yolculuk Takibi bu haritayı kullanır.
(() => {
  let LP = null;
  const leaflet = () => LP || (LP = new Promise((res, rej) => { if (window.L) return res(window.L); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; l.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; l.crossOrigin = 'anonymous'; document.head.appendChild(l); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; s.crossOrigin = 'anonymous'; s.onload = () => res(window.L); s.onerror = () => { LP = null; rej(new Error('Harita yüklenemedi')); }; document.head.appendChild(s); }));
  const TYPES = { gittik:['💖', 'Birlikte gittiğimiz'], gidecegiz:['⭐', 'Gitmek istediğimiz'], ozel:['🌸', 'Özel yer'], sehrim:['🏙️', 'Şehrimden'] };
  const mkMap = async (el, center = [39.2, 32.5], zoom = 5) => { const L = await leaflet(); const m = L.map(el, { zoomControl:true, attributionControl:true }).setView(center, zoom); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:18, attribution:'© OpenStreetMap' }).addTo(m); setTimeout(() => m.invalidateSize(), 200); return { L, m }; };
  const emoIcon = (L, e) => L.divIcon({ className:'mp-ic', html:`<span>${e}</span>`, iconSize:[34, 34], iconAnchor:[17, 30] });
  const search = async q => { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=tr&q=${encodeURIComponent(q)}`); return r.json(); };
  function open(){
    openPage('🗺️ Haritamız', async (body, onClean) => {
      body.innerHTML = `<div class="row2"><input id="mpQ" placeholder="Yer ara (ör. Galata Kulesi)"><button class="btn sec" id="mpGo">Ara</button></div><div id="mpR"></div><div class="mapbox" id="mp"></div><p class="mut small center" id="mpS">Haritaya uzun bas: yeni pin</p><div id="mpL"></div>`;
      let map; try { map = await mkMap($('#mp', body)); } catch(e) { $('#mp', body).innerHTML = `<p class="mut center">${esc(e.message)}</p>`; return; }
      const { L, m } = map, ref = R('harita'), layer = L.layerGroup().addTo(m); let d = {};
      const addPin = (lat, lng, name) => openSheet(`<h3>📍 Yeni pin</h3><div class="stack"><input id="pnN" maxlength="50" placeholder="Yer adı" value="${esc(name || '')}"><div class="seg" id="pnT">${Object.entries(TYPES).map(([k, [e, t]], i) => `<button data-t="${k}" class="${i ? '' : 'on'}">${e} ${t}</button>`).join('')}</div><input type="date" id="pnD"><textarea id="pnNo" rows="2" maxlength="300" placeholder="Not"></textarea><label class="btn sec">🖼️ Fotoğraf ekle<input type="file" id="pnF" accept="image/*" hidden></label><button class="btn pink full" id="pnOk">Kaydet</button></div>`, s => {
        let type = 'gittik', img = null; $('#pnT', s).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; type = b.dataset.t; $$('#pnT button', s).forEach(y => y.classList.toggle('on', y === b)); };
        $('#pnF', s).onchange = async e => { if (!e.target.files[0]) return; toast('Yükleniyor…', 30000); try { img = await cloudUpload(await shrinkImage(e.target.files[0])); toast('✅ Fotoğraf eklendi'); } catch(err) { toast('Yüklenemedi'); } };
        $('#pnOk', s).onclick = () => { ref.push({ lat:Math.round(lat * 1e5) / 1e5, lng:Math.round(lng * 1e5) / 1e5, name:$('#pnN', s).value.trim().slice(0, 50) || 'Yer', type, date:$('#pnD', s).value || null, note:$('#pnNo', s).value.trim().slice(0, 300) || null, img, by:ME, ts:TS }); closeSheet(); }; });
      const draw = () => { layer.clearLayers(); const list = Object.entries(d); list.forEach(([id, p]) => { const t = TYPES[p.type] || TYPES.ozel; L.marker([p.lat, p.lng], { icon:emoIcon(L, t[0]) }).addTo(layer).bindPopup(`<b>${esc(p.name)}</b><br><small>${t[1]}${p.date ? ' · ' + esc(p.date) : ''}</small>${p.note ? '<br>' + esc(p.note) : ''}${p.img ? `<br><img src="${esc(cldThumb(p.img, 300))}" style="width:160px;border-radius:8px;margin-top:4px">` : ''}<br><button data-del="${esc(id)}" class="mini-btn">Sil</button>`); });
        const g = list.filter(([, p]) => p.type === 'gittik').length; $('#mpS', body).textContent = `💖 ${g} yer birlikte gezildi · ⭐ ${list.filter(([, p]) => p.type === 'gidecegiz').length} yer listede · haritaya uzun bas: yeni pin`; };
      m.on('contextmenu', e => addPin(e.latlng.lat, e.latlng.lng));
      m.on('popupopen', e => { const b = e.popup.getElement().querySelector('[data-del]'); if (b) b.onclick = () => { if (b.dataset.armed) { ref.child(b.dataset.del).remove(); m.closePopup(); } else { b.dataset.armed = 1; b.textContent = 'Emin misin?'; } }; });
      const doSearch = async () => { const q = $('#mpQ', body).value.trim(); if (!q) return; try { const r = await search(q); $('#mpR', body).innerHTML = r.map((x, i) => `<button class="cs-it ck" data-r="${i}"><span>${esc(x.display_name.slice(0, 80))}</span></button>`).join('') || '<p class="mut small">Bulunamadı</p>'; $('#mpR', body).onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const x = r[+b.dataset.r]; m.setView([+x.lat, +x.lon], 14); $('#mpR', body).innerHTML = ''; addPin(+x.lat, +x.lon, x.display_name.split(',')[0]); }; } catch(e) { toast('Arama yapılamadı'); } };
      $('#mpGo', body).onclick = doSearch; $('#mpQ', body).onkeydown = e => { if (e.key === 'Enter') doSearch(); };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => { ref.off('value', cb); try { m.remove(); } catch(e) {} });
    });
  }
  // Bil Bakalım Neredeyim: fotoğraf at (konum gizli), diğeri haritada pin bırakır; uzaklığa göre puan.
  function neredeyim(){
    openPage('📍 Bil Bakalım Neredeyim', async (body, onClean) => {
      const ref = R('neredeyim'); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts); const tot = u => list.reduce((s, [, x]) => s + ((x.guess || {}).by === u ? (x.guess.pts || 0) : 0), 0);
        body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${tot(u)}</b></div>`).join('')}</div><label class="btn pink full" style="margin-top:10px">📸 Bulunduğum yerin fotoğrafını çek<input type="file" id="nrF" accept="image/*" capture="environment" hidden></label>
          ${list.map(([id, x]) => `<div class="card"><img class="ar-bigimg" src="${esc(cldThumb(x.img, 800))}" alt=""><p class="small">${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))}</p>${x.guess ? `<p>🎯 ${esc(nameOf(x.guess.by))}: ${x.guess.km < 1 ? Math.round(x.guess.km * 1000) + ' m' : Math.round(x.guess.km) + ' km'} uzak · <b>${x.guess.pts} puan</b></p>` : x.by === ME ? '<p class="mut small">Tahmin bekleniyor</p>' : `<button class="btn sec full" data-g="${esc(id)}">🗺️ Haritada tahmin et</button>`}</div>`).join('')}`;
        $('#nrF', body).onchange = async e => { const f = e.target.files[0]; if (!f) return; toast('Konum alınıyor…', 15000);
          navigator.geolocation.getCurrentPosition(async p => { toast('Yükleniyor…', 30000); try { const img = await cloudUpload(await shrinkImage(f)); await ref.push({ by:ME, img, loc:[p.coords.latitude, p.coords.longitude], ts:TS }); toast('✅ Gönderildi — konum gizli'); pushTo(PARTNER, { title:'📍 Neredeyim?', body:`${nameOf(ME)} bir fotoğraf gönderdi, nerede olduğunu bil bakalım`, tag:'cift', url:'./' }, { force:true }); } catch(err) { toast('Yüklenemedi'); } }, () => toast('Konum izni gerekli'), { enableHighAccuracy:true, timeout:15000 }); }; };
      body.onclick = async e => { const b = e.target.closest('[data-g]'); if (!b) return; const id = b.dataset.g, x = d[id];
        openPage('🗺️ Tahmin et', async (b2) => { b2.innerHTML = '<p class="mut small center">Fotoğrafın çekildiği yere dokun</p><div class="mapbox" id="mp2"></div>'; const { L, m } = await mkMap($('#mp2', b2));
          m.on('click', ev => { const km = haversine({ lat:ev.latlng.lat, lng:ev.latlng.lng }, { lat:x.loc[0], lng:x.loc[1] }), pts = Math.max(0, Math.round(5000 * Math.exp(-km / 300)));
            L.marker([ev.latlng.lat, ev.latlng.lng], { icon:emoIcon(L, '🎯') }).addTo(m); L.marker(x.loc, { icon:emoIcon(L, '📸') }).addTo(m); L.polyline([[ev.latlng.lat, ev.latlng.lng], x.loc], { color:'#ff6aa8' }).addTo(m); m.fitBounds([[ev.latlng.lat, ev.latlng.lng], x.loc], { padding:[40, 40] });
            ref.child(id + '/guess').set({ by:ME, lat:ev.latlng.lat, lng:ev.latlng.lng, km:Math.round(km * 100) / 100, pts, ts:TS }); toast(`🎯 ${km < 1 ? Math.round(km * 1000) + ' m' : Math.round(km) + ' km'} uzak — ${pts} puan`, 4000); m.off('click'); });
        }, { back:neredeyim }); };
      const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  // Şehrimden Bir Şey: haftalık mekân/yemek/manzara önerisi; "ziyarette gidelim" → ortak haritaya pin.
  function sehrimden(){
    openPage('🏙️ Şehrimden Bir Şey', (body, onClean) => {
      const ref = R('sehrimden'), wk = weekKey(new Date(now())); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), mineWk = list.some(([, x]) => x.by === ME && x.wk === wk);
        body.innerHTML = `${mineWk ? '<p class="mut small center">Bu haftaki önerini paylaştın ✓</p>' : `<p class="mut small">Bu hafta ${esc(USERS[ME].city)}'dan ${esc(nameOf(PARTNER))}'a bir mekân, yemek ya da manzara öner.</p>`}
          <div class="stack"><input id="shN" maxlength="50" placeholder="Ne? (ör. Kordon'da gün batımı)"><textarea id="shT" rows="2" maxlength="300" placeholder="Neden seviyorsun?"></textarea><label class="btn sec">🖼️ Fotoğraf<input type="file" id="shF" accept="image/*" hidden></label><button class="btn pink full" id="shOk">Paylaş (konumla)</button></div>
          ${list.map(([id, x]) => `<div class="card">${x.img ? `<img class="ar-bigimg" src="${esc(cldThumb(x.img, 800))}" alt="">` : ''}<b>${esc(x.name)}</b><p class="small" style="margin:4px 0">${esc(x.text || '')}</p><small class="mut">${esc(nameOf(x.by))} · ${esc(USERS[x.by] ? USERS[x.by].city : '')}</small>${x.by !== ME ? `<button class="btn ${x.want ? 'sec' : 'pink'} full" data-w="${esc(id)}" style="margin-top:6px" ${x.want ? 'disabled' : ''}>${x.want ? '✓ Ziyarette gideceğiz' : '⭐ Ziyarette gidelim'}</button>` : x.want ? '<p class="small">⭐ Ziyaret listesine eklendi</p>' : ''}</div>`).join('')}`;
        let img = null; $('#shF', body).onchange = async e => { if (!e.target.files[0]) return; toast('Yükleniyor…', 30000); try { img = await cloudUpload(await shrinkImage(e.target.files[0])); toast('✅'); } catch(err) { toast('Yüklenemedi'); } };
        $('#shOk', body).onclick = () => { const n = $('#shN', body).value.trim(); if (!n) return; const save = loc => { ref.push({ by:ME, name:n.slice(0, 50), text:$('#shT', body).value.trim().slice(0, 300), img, loc:loc || null, wk, ts:TS }); pushTo(PARTNER, { title:'🏙️ Şehrimden bir şey', body:`${nameOf(ME)}: ${n}`, tag:'cift', url:'./' }); };
          navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => save([Math.round(p.coords.latitude * 1e4) / 1e4, Math.round(p.coords.longitude * 1e4) / 1e4]), () => save(null), { timeout:10000 }) : save(null); }; };
      body.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const x = d[b.dataset.w]; ref.child(b.dataset.w + '/want').set(TS); if (x.loc) R('harita').push({ lat:x.loc[0], lng:x.loc[1], name:x.name, type:'gidecegiz', note:x.text || null, img:x.img || null, by:ME, ts:TS }); toast('⭐ Haritaya eklendi'); };
      const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  // Yolculuk takibi: "Yola Çıktım" canlı konumunun üstüne ilerleme, kalan km, tahmini varış, harita çizgisi.
  function yolculuk(){
    openPage('🚗 Yolculuk Takibi', async (body, onClean) => {
      body.innerHTML = '<div id="yk"></div><div class="mapbox" id="mp3"></div><p class="mut small center">Canlı konum ana sayfadaki "🚗 Yola Çıktım" ile başlar (aynen yerinde).</p>';
      let map = null; try { map = await mkMap($('#mp3', body)); } catch(e) {}
      const ref = R('yolculuk'); let trip = {}, line = null, mk = null, tm = null;
      const draw = () => { const who = liveOf(PARTNER) ? PARTNER : liveOf(ME) ? ME : null, lv = who ? liveOf(who) : null, el = $('#yk', body);
        if (!lv) { el.innerHTML = `<p class="mut center">Şu an yolda olan yok.</p>`; return; }
        const t = trip[who] || {}, dest = t.dest || { lat:USERS[who === 'arda' ? 'yagmur' : 'arda'].lat, lng:USERS[who === 'arda' ? 'yagmur' : 'arda'].lng, name:USERS[who === 'arda' ? 'yagmur' : 'arda'].city }, start = t.start || { lat:USERS[who].lat, lng:USERS[who].lng };
        const total = haversine(start, dest), left = haversine({ lat:lv.lat, lng:lv.lng }, dest), pr = Math.max(0, Math.min(100, Math.round((1 - left / Math.max(1, total)) * 100)));
        const sp = lv.speed ? lv.speed * 3.6 : 80, eta = new Date(now() + left / Math.max(20, sp) * 3600e3);
        el.innerHTML = `<div class="card"><b>${esc(nameOf(who))} yolda → ${esc(dest.name || '')}</b><div class="pbar" style="margin:8px 0"><i style="width:${pr}%"></i></div><p class="small">${Math.round(left)} km kaldı · %${pr} · tahmini varış ${eta.toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' })}</p>${left < 1 ? '<p class="center">🎉 Vardı!</p>' : ''}${who === ME ? '<button class="btn ghost full" id="ykDest">Hedefi değiştir</button>' : ''}</div>`;
        if (left < 1 && !t.arrived) { ref.child(who + '/arrived').set(TS); confetti(['🎉', '💖', '🚗'], 24); }
        const db2 = $('#ykDest', body); if (db2) db2.onclick = async () => { const q = prompt('Hedef şehir/yer:', ''); if (!q) return; const r = await search(q).catch(() => []); if (r[0]) ref.child(ME).set({ dest:{ lat:+r[0].lat, lng:+r[0].lon, name:r[0].display_name.split(',')[0] }, start:{ lat:lv.lat, lng:lv.lng }, ts:TS }); };
        if (map) { const { L, m } = map; if (line) line.remove(); if (mk) mk.remove(); line = L.polyline([[start.lat, start.lng], [lv.lat, lv.lng], [dest.lat, dest.lng]], { color:'#ff6aa8', dashArray:'6 8' }).addTo(m); mk = L.marker([lv.lat, lv.lng], { icon:emoIcon(L, '🚗') }).addTo(m); m.fitBounds(line.getBounds(), { padding:[30, 30] }); } };
      const cb = ref.on('value', s => { trip = s.val() || {}; draw(); }); tm = setInterval(draw, 15000);
      onClean(() => { ref.off('value', cb); clearInterval(tm); try { map && map.m.remove(); } catch(e) {} });
    });
  }
  LILY.register('c-harita', { open, neredeyim, sehrimden, yolculuk });
  LILY.register('c-neredeyim', { open:neredeyim }); LILY.register('c-sehrimden', { open:sehrimden }); LILY.register('c-yolculuk', { open:yolculuk });
})();


// ---- c-hazine.js ----
;// Hazine Avı: zincirli ipuçları (metin, fotoğraf, şarkı, konum). Cevap doğrulanınca sıradaki açılır (cevap düz metin değil, özet olarak saklanır). İpucu isteme hakkı; son durakta gizli mesaj ya da hediye kutusu.
(() => {
  const norm = s => String(s || '').trim().toLocaleLowerCase('tr').replace(/\s+/g, ' ');
  const sha = async s => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lilyum-hazine:' + norm(s))); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
  function hub(){
    openPage('🗝️ Hazine Avı', (body, onClean) => {
      const ref = R('hazine'); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
        body.innerHTML = `<button class="btn pink full" id="hzNew">🗺️ Yeni hazine avı hazırla</button>${list.map(([id, x]) => `<button class="cs-it ck" data-id="${esc(id)}"><span>${x.by === ME ? '🧭 Hazırladığın' : '🗝️ ' + esc(nameOf(x.by)) + "'ın avı"} · ${esc(x.title || '')}</span><small class="mut">${(x.prog || 0)}/${(x.steps || []).length} ${x.done ? '· 🏆 bitti' : ''}</small></button>`).join('') || '<p class="mut center" style="margin-top:20px">Henüz hazine avı yok</p>'}`;
        $('#hzNew', body).onclick = make; };
      body.onclick = e => { const x = e.target.closest('[data-id]'); if (x) play(x.dataset.id); };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  function make(){
    const steps = [];
    openPage('🗺️ Avı hazırla', body => {
      const draw = () => { body.innerHTML = `<input id="hzT" maxlength="40" placeholder="Avın adı"><div class="section-title" style="padding:10px 2px 6px">Duraklar</div>
          ${steps.map((s, i) => `<div class="card"><b>${i + 1}. ${esc(s.clue)}</b>${s.img ? '<small> · 🖼️ fotoğraf</small>' : ''}${s.song ? `<small> · 🎵 ${esc(s.song.t)}</small>` : ''}${s.loc ? '<small> · 📍 konum</small>' : ''}<small class="mut"> · ipucu: ${esc(s.hint || '—')}</small><button class="mini-btn" data-rm="${i}">✕</button></div>`).join('')}
          <div class="card"><textarea id="hzC" rows="2" maxlength="300" placeholder="İpucu / bilmece metni"></textarea><input id="hzA" maxlength="60" placeholder="Doğru cevap (gizli saklanır)"><input id="hzH" maxlength="120" placeholder="Ekstra ipucu (isteğe bağlı)">
            <div class="row2" style="margin-top:6px"><label class="btn sec">🖼️ Fotoğraf<input type="file" id="hzF" accept="image/*" hidden></label><button class="btn sec" id="hzS">🎵 Şarkı</button></div><button class="btn sec full" id="hzL" style="margin-top:6px">📍 Şu anki konumu ekle</button>
            <button class="btn pink full" id="hzAdd" style="margin-top:8px">Durak ekle</button></div>
          <textarea id="hzEnd" rows="2" maxlength="500" placeholder="Son duraktaki gizli mesaj"></textarea><button class="btn pink full" id="hzGo" style="margin-top:8px">Avı gönder</button>`; };
      let tmp = {};
      body.onclick = async e => { const t = e.target;
        const rm = t.closest('[data-rm]'); if (rm) { steps.splice(+rm.dataset.rm, 1); draw(); return; }
        if (t.closest('#hzS')) { const q = prompt('Şarkı ara:', ''); if (!q) return; try { const r = (await itunesSearch(q)).filter(x => x.previewUrl)[0]; if (r) { tmp.song = { t:r.trackName + ' – ' + r.artistName, p:r.previewUrl }; toast('🎵 Eklendi'); } } catch(err) { toast('Arama yapılamadı'); } return; }
        if (t.closest('#hzL')) { navigator.geolocation.getCurrentPosition(p => { tmp.loc = [Math.round(p.coords.latitude * 1e4) / 1e4, Math.round(p.coords.longitude * 1e4) / 1e4]; toast('📍 Konum eklendi'); }, () => toast('Konum alınamadı')); return; }
        if (t.closest('#hzAdd')) { const c = $('#hzC', body).value.trim(), a = $('#hzA', body).value.trim(); if (!c || !a) { toast('İpucu ve cevap gerekli'); return; } steps.push(Object.assign({ clue:c, h:await sha(a), hint:$('#hzH', body).value.trim() || null }, tmp)); tmp = {}; const title = $('#hzT', body).value; draw(); $('#hzT', body).value = title; return; }
        if (t.closest('#hzGo')) { if (!steps.length) { toast('En az bir durak ekle'); return; } await R('hazine').push({ by:ME, title:$('#hzT', body).value.trim().slice(0, 40) || 'Hazine', steps, end:$('#hzEnd', body).value.trim().slice(0, 500) || '💖', prog:0, hints:0, ts:TS }); toast('🗺️ Av gönderildi'); pushTo(PARTNER, { title:'🗝️ Hazine avı', body:`${nameOf(ME)} senin için bir hazine avı hazırladı`, tag:'cift', url:'./' }, { force:true }); hub(); }
      };
      body.onchange = async e => { if (e.target.id !== 'hzF' || !e.target.files[0]) return; toast('Yükleniyor…', 30000); try { tmp.img = await cloudUpload(await shrinkImage(e.target.files[0])); toast('🖼️ Eklendi'); } catch(err) { toast('Yüklenemedi'); } };
      draw();
    }, { back:hub });
  }
  function play(id){
    openPage('🗝️ Hazine Avı', (body, onClean) => {
      const ref = R('hazine/' + id); let x = null;
      const draw = () => { if (!x) return; const st = x.steps || [], p = x.prog || 0, mine = x.by === ME;
        if (p >= st.length) { body.innerHTML = `<div class="dq-card"><small>🏆 Hazine bulundu!</small><p style="white-space:pre-line">${esc(x.end || '')}</p></div>`; return; }
        const s = st[p]; body.innerHTML = `<p class="mut small">${p + 1}. durak / ${st.length}${mine ? ' · (önizleme: sen hazırladın)' : ''}</p><div class="dq-card"><p style="white-space:pre-line">${esc(s.clue)}</p></div>
          ${s.img ? `<img class="ar-bigimg" src="${esc(cldThumb(s.img, 900))}" alt="">` : ''}${s.song ? `<button class="btn sec full" data-play="${esc(s.song.p)}" data-mus="hz-${p}"><span class="mp">▶</span> Şarkıyı dinle</button>` : ''}
          ${s.loc ? `<a class="btn sec full" href="https://www.openstreetmap.org/?mlat=${s.loc[0]}&mlon=${s.loc[1]}#map=17/${s.loc[0]}/${s.loc[1]}" target="_blank" rel="noopener">📍 Haritada aç</a>` : ''}
          ${(x.shown || {})[p] && s.hint ? `<p class="small">💡 ${esc(s.hint)}</p>` : ''}
          ${mine ? '' : `<div class="row2" style="margin-top:10px"><input id="hzIn" autocomplete="off" placeholder="Cevabın"><button class="btn pink" id="hzOk">Dene</button></div>${s.hint && !(x.shown || {})[p] ? '<button class="btn ghost full" id="hzHint" style="margin-top:6px">💡 İpucu iste</button>' : ''}`}`;
        $$('[data-play]', body).forEach(b => b.onclick = () => musToggle(b.dataset.mus, b.dataset.play));
        const ok = $('#hzOk', body); if (ok) { const go = async () => { const v = $('#hzIn', body).value; if (!v.trim()) return; if (await sha(v) === s.h) { await ref.update({ prog:p + 1, done:p + 1 >= st.length ? TS : null }); vibrate(30); confetti(['🗝️', '✨'], 14); if (p + 1 >= st.length) pushTo(x.by, { title:'🏆 Hazine bulundu', body:`${nameOf(ME)} hazine avını bitirdi!`, tag:'cift', url:'./' }); } else { toast('Olmadı, tekrar dene'); vibrate(60); } }; ok.onclick = go; $('#hzIn', body).onkeydown = e => { if (e.key === 'Enter') go(); }; }
        const h = $('#hzHint', body); if (h) h.onclick = () => ref.update({ ['shown/' + p]:true, hints:(x.hints || 0) + 1 }); };
      const cb = ref.on('value', s => { x = s.val(); draw(); }); onClean(() => ref.off('value', cb));
    }, { back:hub });
  }
  LILY.register('c-hazine', { open:hub });
})();


// ---- c-hediye.js ----
;// Dijital hediye kutusu: fotoğraf, video, ses, şarkı ve not tek kutuda; renk/kurdele; seçilen anda açılır (kurdeleyi çek → kapak kalkar → içindekiler tek tek). Açılınca hediye verene bildirim.
(() => {
  const COLORS = ['#e5484d', '#ff6aa8', '#7d5cff', '#2f7ae5', '#2e9d57', '#f5b301'];
  function hub(){
    openPage('🎁 Hediye Kutuları', (body, onClean) => {
      const ref = R('hediye'); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
        body.innerHTML = `<button class="btn pink full" id="hkNew">🎁 Yeni hediye kutusu hazırla</button>${list.map(([id, x]) => { const ready = (x.at || 0) <= now(), mine = x.by === ME;
          return `<button class="gb" data-id="${esc(id)}" style="--c:${esc(x.col)}"><i class="gb-box"></i><span><b>${mine ? esc(nameOf(PARTNER)) + ' için' : esc(nameOf(x.by)) + "'dan"}${x.title ? ' · ' + esc(x.title) : ''}</b><small>${x.opened ? '✅ Açıldı' : ready ? (mine ? 'Açılmayı bekliyor' : '🎉 Açılabilir!') : '🔒 ' + new Date(x.at).toLocaleString('tr-TR', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' }) + "'da açılır"}</small></span></button>`; }).join('') || '<p class="mut center" style="margin-top:20px">Henüz kutu yok</p>'}`;
        $('#hkNew', body).onclick = make; };
      body.onclick = e => { const x = e.target.closest('[data-id]'); if (x) openBox(x.dataset.id, d[x.dataset.id]); };
      const cb = ref.limitToLast(30).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  function make(){
    const box = { items:[], col:COLORS[1] };
    openPage('🎁 Kutuyu hazırla', body => {
      const draw = () => { body.innerHTML = `<input id="hkT" maxlength="40" placeholder="Başlık (ör. Doğum günün kutlu olsun)" value="${esc(box.title || '')}">
          <div class="em-wax" style="margin:10px 0"><span class="mut small">Kutu rengi:</span>${COLORS.map(c => `<button data-c="${c}" style="background:${c}" class="${c === box.col ? 'on' : ''}"></button>`).join('')}</div>
          <div class="hk-items">${box.items.map((it, i) => `<div class="cs-it"><span>${it.k === 'img' ? '🖼️ Fotoğraf' : it.k === 'vid' ? '🎬 Video' : it.k === 'aud' ? '🎙️ Ses' : it.k === 'song' ? '🎵 ' + esc(it.t) : '📝 ' + esc(it.t.slice(0, 40))}</span><button class="mini-btn" data-rm="${i}">✕</button></div>`).join('') || '<p class="mut small">Kutuya bir şeyler ekle</p>'}</div>
          <div class="opts" style="margin-top:8px"><label class="btn sec">🖼️ Fotoğraf/video<input type="file" id="hkF" accept="image/*,video/*" multiple hidden></label><button class="btn sec" id="hkA">🎙️ Ses</button><button class="btn sec" id="hkS">🎵 Şarkı</button><button class="btn sec" id="hkN">📝 Not</button></div>
          <label class="mut small" style="display:block;margin-top:12px">Ne zaman açılabilsin?</label><input type="datetime-local" id="hkAt" value="${box.atStr || ''}">
          <p class="mut small">Boş bırakırsan hemen açılabilir.</p><button class="btn pink full" id="hkGo">Paketle ve gönder</button>`; };
      body.onclick = async e => { const t = e.target;
        const c = t.closest('[data-c]'); if (c) { box.col = c.dataset.c; box.title = $('#hkT', body).value; box.atStr = $('#hkAt', body).value; draw(); return; }
        const rm = t.closest('[data-rm]'); if (rm) { box.items.splice(+rm.dataset.rm, 1); box.title = $('#hkT', body).value; box.atStr = $('#hkAt', body).value; draw(); return; }
        if (t.closest('#hkA')) { const P = await loadMod('c-paket'); P.recordClip(90, url => { box.items.push({ k:'aud', u:url }); draw(); }); return; }
        if (t.closest('#hkN')) { const v = prompt('Notun:', ''); if (v && v.trim()) { box.items.push({ k:'note', t:v.trim().slice(0, 1000) }); box.title = $('#hkT', body).value; draw(); } return; }
        if (t.closest('#hkS')) { const q = prompt('Şarkı ara:', ''); if (!q) return; try { const r = (await itunesSearch(q)).filter(x => x.previewUrl)[0]; if (!r) { toast('Bulunamadı'); return; } box.items.push({ k:'song', t:`${r.trackName} – ${r.artistName}`, p:r.previewUrl, art:r.artworkUrl100 || null }); draw(); } catch(err) { toast('Arama yapılamadı'); } return; }
        if (t.closest('#hkGo')) { if (!box.items.length) { toast('Kutu boş'); return; } const atv = $('#hkAt', body).value, at = atv ? new Date(atv).getTime() : now();
          let items = box.items, sealed = null; if (at > now() + 60000) { try { const r = await workerCall('/tl', { op:'seal', data:JSON.stringify(box.items), at }); if (r && r.sealed) { sealed = r.sealed; items = null; } } catch(err) {} }
          await R('hediye').push({ by:ME, title:$('#hkT', body).value.trim().slice(0, 40) || null, col:box.col, items, sealed, at, ts:TS }); toast('🎁 Paketlendi!'); pushTo(PARTNER, { title:'🎁 Bir hediyen var', body:at > now() + 60000 ? `${nameOf(ME)} sana bir hediye kutusu hazırladı — ${new Date(at).toLocaleDateString('tr-TR', { day:'numeric', month:'long' })} açılacak` : `${nameOf(ME)} sana bir hediye kutusu gönderdi`, tag:'gift', url:'./' }, { force:true }); hub(); }
      };
      body.onchange = async e => { if (e.target.id !== 'hkF') return; const fs = [...e.target.files]; box.title = $('#hkT', body).value; box.atStr = $('#hkAt', body).value; toast('Yükleniyor…', 60000);
        try { for (const f of fs) { if (/^video\//.test(f.type)) box.items.push({ k:'vid', u:await cloudUpload(f, 'video') }); else box.items.push({ k:'img', u:await cloudUpload(await shrinkImage(f)) }); } toast('✅ Eklendi'); } catch(err) { toast('Yüklenemedi: ' + err.message); } draw(); };
      draw();
    }, { back:hub });
  }
  function openBox(id, x){
    if (x.sealed && !x.items) { // zaman kilitli kutu: içerik worker'da mühürlü
      if ((x.at || 0) > now()) { toast('🔒 Mühürlü — ' + new Date(x.at).toLocaleString('tr-TR', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' }) + "'da açılır"); return; }
      toast('🎁 Mühür açılıyor…'); workerCall('/tl', { op:'open', sealed:x.sealed, at:x.at }).then(r => { if (!r || !r.ok) throw new Error((r && r.error) || 'açılamadı'); const items = JSON.parse(r.data);
        R('hediye/' + id).update({ items, sealed:null }).catch(() => {}); openBox(id, Object.assign({}, x, { items, sealed:null })); }).catch(e => toast('Açılamadı: ' + e.message)); return; }
    if (x.by !== ME && (x.at || 0) > now()) { toast('🔒 Henüz açılamaz — ' + new Date(x.at).toLocaleString('tr-TR', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' })); return; }
    openPage('🎁 ' + esc(x.title || 'Hediye'), body => {
      const items = x.items || [], show = () => { body.innerHTML = `<div class="gb-items">${items.map((it, i) => `<div class="gb-it" style="animation-delay:${i * .35}s">${it.k === 'img' ? `<img src="${esc(cldThumb(it.u, 900))}" data-full="${esc(it.u)}" alt="">` : it.k === 'vid' ? `<video src="${esc(it.u)}" controls playsinline></video>` : it.k === 'aud' ? `<button class="btn sec" data-play="${esc(it.u)}" data-mus="gb-${i}"><span class="mp">▶</span> Ses kaydı</button>` : it.k === 'song' ? `<button class="pe-cur" data-play="${esc(it.p)}" data-mus="gbs-${i}">${it.art ? `<img src="${esc(it.art)}" alt="">` : ''}<span><b>${esc(it.t)}</b></span><span class="mp">▶</span></button>` : `<div class="dq-card"><p style="white-space:pre-line">${esc(it.t)}</p></div>`}</div>`).join('')}</div>`;
        $$('[data-play]', body).forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); $$('[data-full]', body).forEach(im => im.onclick = () => showImg(im.dataset.full)); };
      if (x.opened || x.by === ME) { show(); return; }
      body.innerHTML = `<div class="gb-big" style="--c:${esc(x.col)}"><div class="gb-lid"></div><div class="gb-body"></div><button class="gb-rib" id="gbRib">Kurdeleyi çek 🎀</button></div>`;
      $('#gbRib', body).onclick = () => { $('.gb-big', body).classList.add('open'); vibrate([30, 50, 80]); confetti(['🎉', '🎁', '💖', '✨'], 30); R(`hediye/${id}/opened`).set(TS); pushTo(x.by, { title:'🎁 Hediyen açıldı', body:`${nameOf(ME)} hediye kutunu açtı 💖`, tag:'gift', url:'./' }); setTimeout(show, 1100); };
    }, { back:hub });
  }
  LILY.register('c-hediye', { open:hub, openBox });
})();


// ---- c-kasa.js ----
;// Gizli Kasa: ikinizin bildiği ayrı bir kasa parolasıyla cihazda şifrelenen (AES-GCM, PBKDF2 310k) notlar ve fotoğraflar.
// Veritabanında sadece şifreli hali durur; parola hiçbir yere kaydedilmez. Sayfadan çıkınca kasa kilitlenir.
(() => {
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
  const ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function derive(pass, salt){ const base = await crypto.subtle.importKey('raw', te.encode('lilyum-kasa:' + pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name:'PBKDF2', salt:ub(salt), iterations:310000, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, false, ['encrypt', 'decrypt']); }
  async function enc(key, bytes){ const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv:b64(iv), ct:b64(await crypto.subtle.encrypt({ name:'AES-GCM', iv }, key, bytes)) }; }
  async function dec(key, o){ return new Uint8Array(await crypto.subtle.decrypt({ name:'AES-GCM', iv:ub(o.iv) }, key, ub(o.ct))); }
  async function shrink(file){ const img = await createImageBitmap(file); const sc = Math.min(1, 1080 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .82))).arrayBuffer()); }
  function open(){
    let KEY = null; const urls = [];
    openPage('🔐 Gizli Kasa', (body, onClean) => {
      const ref = R('kasa'); let meta = null, items = {}, alive = true; const cache = {}; onClean(() => alive = false);
      const lockUI = () => { if (!alive) return; body.innerHTML = meta ? `<div class="card center"><div style="font-size:44px">🔐</div><b>Kasa kilitli</b><input type="password" id="ksP" autocomplete="off" placeholder="Kasa parolası"><button class="btn pink full" id="ksU">Aç</button><p class="mut small">Parolayı unutursanız içerik kurtarılamaz.</p></div>`
          : `<div class="card"><b>Kasayı kur</b><p class="mut small">İkinizin bileceği, giriş şifrenizden <b>farklı</b> bir parola seçin. Notlar ve fotoğraflar bu parolayla telefonda şifrelenir; parolayı bilmeyen (veritabanına bakan biri dahil) içeriği göremez. Parola unutulursa içerik geri gelmez.</p>
            <input type="password" id="ksN1" placeholder="Yeni kasa parolası (en az 6)"><input type="password" id="ksN2" placeholder="Tekrar"><button class="btn pink full" id="ksC">Kasayı oluştur</button></div>`; };
      const draw = async () => { if (!alive) return; if (!KEY) return lockUI();
        const L = Object.entries(items).sort((a, b) => b[1].ts - a[1].ts);
        body.innerHTML = `<div class="row2"><button class="btn sec" id="ksNote">📝 Not</button><label class="btn sec">🖼️ Fotoğraf<input type="file" id="ksF" accept="image/*" hidden></label><button class="btn sec" id="ksL">🔒 Kilitle</button></div>
          <div class="ks-grid">${L.map(([id, x]) => `<div class="ks-it" data-id="${esc(id)}">${x.k === 'img' ? `<img data-img="${esc(id)}" alt="">` : `<p data-note="${esc(id)}">…</p>`}<small>${esc(nameOf(x.by))} · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small><button class="mini-btn" data-del="${esc(id)}">✕</button></div>`).join('') || '<p class="mut small center">Kasa boş</p>'}</div>
          <p class="mut small">Fotoğraflar ~1080px'e küçültülüp şifrelenir (kasa veritabanında durduğu için kotayı korumak adına en fazla 60 fotoğraf).</p>`;
        for (const [id, x] of L) { if (!alive) return; try { if (!cache[id]) { const b = await dec(KEY, x); cache[id] = x.k === 'img' ? URL.createObjectURL(new Blob([b], { type:'image/jpeg' })) : td.decode(b); if (x.k === 'img') urls.push(cache[id]); }
            const im = body.querySelector(`[data-img="${id}"]`); if (im) im.src = cache[id]; const nt = body.querySelector(`[data-note="${id}"]`); if (nt) nt.textContent = cache[id]; } catch(e) { const el = body.querySelector(`[data-id="${id}"] p, [data-id="${id}"] img`); if (el && el.tagName === 'P') el.textContent = '⚠️ Çözülemedi'; } }
      };
      body.onclick = async e => { const t = e.target;
        if (t.id === 'ksC') { const a = $('#ksN1', body).value, b = $('#ksN2', body).value; if (a.length < 6) return toast('En az 6 karakter'); if (a !== b) return toast('Parolalar aynı değil');
          const salt = b64(crypto.getRandomValues(new Uint8Array(16))); const k = await derive(a, salt); const chk = await enc(k, te.encode('lilyum-ok'));
          const r = await ref.child('meta').transaction(v => v ? undefined : { salt, chk, by:ME, ts:Date.now() }); if (!r.committed) return toast('Kasa zaten kurulmuş'); KEY = k; meta = r.snapshot.val(); draw(); return; }
        if (t.id === 'ksU') { const p = $('#ksP', body).value; t.disabled = true; t.textContent = 'Açılıyor…';
          try { const k = await derive(p, meta.salt); const v = td.decode(await dec(k, meta.chk)); if (v !== 'lilyum-ok') throw 0; KEY = k; draw(); } catch(err) { toast('Parola yanlış'); t.disabled = false; t.textContent = 'Aç'; vibrate([40, 40, 40]); } return; }
        if (t.id === 'ksL') { KEY = null; lockUI(); return; }
        if (t.id === 'ksNote') { openSheet(`<h3>📝 Gizli not</h3><textarea id="ksTx" rows="6" maxlength="4000"></textarea><button class="btn pink full" id="ksTS">Şifrele ve kaydet</button>`, s => { $('#ksTS', s).onclick = async () => { const v = $('#ksTx', s).value.trim(); if (!v) return;
            await ref.child('items').push({ k:'note', by:ME, ts:Date.now(), ...(await enc(KEY, te.encode(v))) }); closeSheet(); toast('🔐 Kaydedildi'); }; }); return; }
        const dl = t.closest('[data-del]'); if (dl) { armOnce(dl, () => ref.child('items/' + dl.dataset.del).remove()); return; }
        const im = t.closest('[data-img]'); if (im && im.src) { showImg(im.src); return; }
      };
      body.onchange = async e => { if (e.target.id !== 'ksF' || !e.target.files[0]) return; if (Object.values(items).filter(x => x.k === 'img').length >= 60) return toast('Kasa dolu (60 fotoğraf)');
        toast('Şifreleniyor…'); try { const bytes = await shrink(e.target.files[0]); await ref.child('items').push({ k:'img', by:ME, ts:Date.now(), ...(await enc(KEY, bytes)) }); toast('🔐 Fotoğraf kasada'); } catch(err) { toast('Eklenemedi'); } };
      ref.child('meta').once('value').then(s => { meta = s.val(); draw(); });
      const cb = ref.child('items').on('value', s => { items = s.val() || {}; if (KEY) draw(); });
      onClean(() => { ref.child('items').off('value', cb); KEY = null; urls.forEach(u => URL.revokeObjectURL(u)); });
    });
  }
  LILY.register('c-kasa', { open });
})();


// ---- c-kombin.js ----
;// Kombin oylaması: 2–4 kıyafet fotoğrafı, partner birini seçer (+not); süreli; sonuç bildirimi; galeri.
(() => { LILY.register('c-kombin', { open(){
  openPage('👗 Kombin Oylaması', (body, onClean) => {
    const ref = R('kombin'); let d = {};
    const draw = () => { const list = Object.entries(d).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
      body.innerHTML = `<label class="btn pink full">📸 Yeni oylama (2–4 fotoğraf seç)<input type="file" id="kbF" accept="image/*" multiple hidden></label>
        ${list.map(([id, x]) => { const open = !x.pick && (x.until || 0) > now(), mine = x.by === ME;
          return `<div class="card kb"><div class="card-h"><span>${esc(nameOf(x.by))}${x.q ? ' · ' + esc(x.q) : ''}</span><small class="mut">${x.pick !== undefined && x.pick !== null ? '✅ Seçildi' : open ? '⏳ ' + Math.ceil(((x.until || 0) - now()) / 60000) + ' dk' : 'Süre doldu'}</small></div>
            <div class="kb-g">${(x.imgs || []).map((u, i) => `<button data-kb="${esc(id)}" data-i="${i}" class="${x.pick === i ? 'win' : ''}" ${mine || !open ? 'disabled' : ''}><img src="${esc(cldThumb(u, 400))}" alt="" loading="lazy">${x.pick === i ? '<i>💖</i>' : ''}</button>`).join('')}</div>
            ${x.note ? `<p class="small">💬 ${esc(x.note)}</p>` : ''}${!mine && open ? '<p class="mut small center">Beğendiğine dokun</p>' : ''}</div>`; }).join('') || '<p class="mut center" style="margin-top:24px">Henüz oylama yok</p>'}`;
      $('#kbF', body).onchange = async e => { const fs = [...e.target.files].slice(0, 4); if (fs.length < 2) { toast('En az 2 fotoğraf seç'); return; } const q = prompt('Ne için? (ör. akşam yemeği)', '') || '';
        toast('Yükleniyor…', 60000); try { const imgs = []; for (const f of fs) imgs.push(await cloudUpload(await shrinkImage(f))); await ref.push({ by:ME, imgs, q:q.slice(0, 60), ts:TS, until:now() + 60 * 60000 }); toast('✅ Oylama gönderildi (1 saat)'); pushTo(PARTNER, { title:'👗 Kombin oylaması', body:`${nameOf(ME)} hangisini giysin? Sen seç!`, tag:'kombin', url:'./' }, { force:true }); } catch(err) { toast('Yüklenemedi: ' + err.message); } }; };
    body.onclick = e => { const b = e.target.closest('[data-kb]'); if (!b || b.disabled) return; const id = b.dataset.kb, i = +b.dataset.i; const note = prompt('Bir not eklemek ister misin? (isteğe bağlı)', '') || '';
      ref.child(id).update({ pick:i, note:note.slice(0, 120) || null, pickedAt:TS }); pushTo(PARTNER, { title:'👗 Kombin seçildi', body:`${nameOf(ME)} ${i + 1}. kombini seçti${note ? ': ' + note : ''}`, tag:'kombin', url:'./' }, { force:true }); confetti(['💖', '✨'], 10); };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();


// ---- c-kutlama.js ----
;// Kutlama Merkezi: yaklaşan kutlamalar (ay dönümü, 100'lük günler, doğum günleri, yıl dönümü, özel sayılar), kutlama kartı gönderme (açınca tam ekran konfeti), arşiv
(() => {
  const KIND = [['aydonumu', '💞', 'Ay dönümü'], ['dogum', '🎂', 'Doğum günü'], ['yildonumu', '💍', 'Yıl dönümü'], ['basari', '🏆', 'Başarı'], ['sinav', '🎓', 'Sınav / mezuniyet'], ['ozel', '🎉', 'Özel gün']];
  const FX = { aydonumu:['💞', '💖', '🌸'], dogum:['🎂', '🎈', '🎉', '🥳'], yildonumu:['💍', '💖', '✨'], basari:['🏆', '⭐', '🎉'], sinav:['🎓', '🌟', '🎉'], ozel:['🎉', '✨', '💖'] };
  function upcoming(sp){ const L = [], t0 = today0(); if (sp.together) { const T = parseD(sp.together), days = dDiff(T, t0);
      for (let k = 1; k <= 3; k++) { const n = Math.ceil((days + 1) / 100) * 100 + (k - 1) * 100; const d = new Date(T); d.setDate(d.getDate() + n); L.push({ e:'💯', t:`${n}. günümüz`, d }); }
      [1000, 1111, 1500, 2000, 2222, 3000].forEach(n => { if (n > days) { const d = new Date(T); d.setDate(d.getDate() + n); L.push({ e:'✨', t:`${n}. gün`, d }); } });
      let m = new Date(t0.getFullYear(), t0.getMonth(), T.getDate()); if (m < t0) m = new Date(t0.getFullYear(), t0.getMonth() + 1, T.getDate());
      const months = (m.getFullYear() - T.getFullYear()) * 12 + m.getMonth() - T.getMonth(); L.push({ e:months % 12 ? '💞' : '💍', t:months % 12 ? `${months}. ay dönümümüz` : `${months / 12}. yıl dönümümüz`, d:m }); }
    [['ardaBd', 'arda'], ['yagmurBd', 'yagmur']].forEach(([k, u]) => { if (!sp[k]) return; const b = parseD(sp[k]); let d = new Date(t0.getFullYear(), b.getMonth(), b.getDate()); if (d < t0) d.setFullYear(d.getFullYear() + 1); L.push({ e:'🎂', t:`${nameOf(u)} doğum günü`, d }); });
    return L.sort((a, b) => a.d - b.d).filter((x, i, a) => a.findIndex(y => y.t === x.t) === i).slice(0, 8); }
  function show(id, x){ const fx = FX[x.k] || FX.ozel; confetti(fx, 60); setTimeout(() => confetti(fx, 40), 900); vibrate([30, 60, 30, 60, 90]);
    openSheet(`<div class="kt-card" style="--kc:${esc(x.col || '#ff6aa8')}"><div class="kt-e">${esc((KIND.find(k => k[0] === x.k) || KIND[5])[1])}</div><h2>${esc(x.t)}</h2>${x.img ? `<img src="${esc(cldThumb ? cldThumb(x.img, 800) : x.img)}" alt="">` : ''}<p>${esc(x.msg || '').replace(/\n/g, '<br>')}</p><small>— ${esc(nameOf(x.by))}</small></div>`);
    if (x.by !== ME && !(x.seen || {})[ME]) { R(`kutlama/cards/${id}/seen/${ME}`).set(TS); pushTo(x.by, { title:'🎉 Kutlaman açıldı', body:`${nameOf(ME)} kutlama kartını açtı`, tag:'kutlama', url:'./' }); } }
  function open(){
    openPage('🎉 Kutlamalar', (body, onClean) => {
      const ref = R('kutlama/cards'); let d = {}, sp = {}, kind = 'ozel', img = null, alive = true; onClean(() => alive = false);
      const draw = () => { if (!alive) return; const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), up = upcoming(sp);
        body.innerHTML = `<div class="card"><b>📅 Yaklaşan</b>${up.map(x => { const n = dDiff(today0(), x.d); return `<div class="uy-row"><span>${x.e} ${esc(x.t)}</span><span class="mut">${n === 0 ? '<b style="color:var(--pink)">BUGÜN 🎉</b>' : n + ' gün'} · ${x.d.toLocaleDateString('tr-TR', { day:'numeric', month:'short' })}</span></div>`; }).join('') || '<p class="mut small">Ayarlar → Özel günler\'den tanışma ve doğum günlerini gir</p>'}</div>
          <div class="card"><b>💌 Kutlama kartı gönder</b><div class="opts">${KIND.map(([k, e, t]) => `<button class="chip ${k === kind ? 'on' : ''}" data-k="${k}">${e} ${t}</button>`).join('')}</div>
            <input id="ktT" maxlength="50" placeholder="Başlık (ör. İyi ki doğdun!)"><textarea id="ktM" rows="4" maxlength="1500" placeholder="Mesajın…"></textarea>
            <label class="btn sec full">${img ? '✅ Fotoğraf eklendi' : '🖼️ Fotoğraf ekle (isteğe bağlı)'}<input type="file" id="ktF" accept="image/*" hidden></label><button class="btn pink full" id="ktGo">🎉 Gönder</button></div>
          ${L.length ? '<div class="section-title">Kutlama arşivi</div>' : ''}${L.map(([id, x]) => `<button class="cs-it" data-show="${esc(id)}" style="width:100%"><span>${esc((KIND.find(k => k[0] === x.k) || KIND[5])[1])} ${esc(x.t)} <small class="mut">· ${esc(nameOf(x.by))}</small></span><small class="mut">${new Date(x.ts).toLocaleDateString('tr-TR')}${x.by === ME ? ((x.seen || {})[PARTNER] ? ' · ✓ açıldı' : '') : (x.seen || {})[ME] ? '' : ' · 🆕'}</small></button>`).join('')}`; };
      body.onclick = async e => { const t = e.target;
        const k = t.closest('[data-k]'); if (k) { kind = k.dataset.k; body.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b === k)); return; }
        const s = t.closest('[data-show]'); if (s) { show(s.dataset.show, d[s.dataset.show]); return; }
        if (t.id === 'ktGo') { const ti = $('#ktT', body).value.trim(); if (!ti) return toast('Başlık yaz'); t.disabled = true;
          try { const u = img ? await cloudUpload(await shrinkImage(img)) : null;
            const r = await ref.push({ by:ME, k:kind, t:ti.slice(0, 50), msg:$('#ktM', body).value.trim().slice(0, 1500) || null, img:u, ts:TS });
            pushTo(PARTNER, { title:'🎉 Sana bir kutlama kartı var!', body:`${nameOf(ME)}: ${ti}`, tag:'kutlama', url:'./?go=kutlama' }, { force:true }); img = null; toast('🎉 Gönderildi'); confetti(FX[kind], 30); } catch(err) { toast('Gönderilemedi: ' + err.message); }
          t.disabled = false; return; }
      };
      body.onchange = e => { if (e.target.id === 'ktF') { img = e.target.files[0] || null; const ti = $('#ktT', body).value, m = $('#ktM', body).value; draw(); $('#ktT', body).value = ti; $('#ktM', body).value = m; } };
      R('special/core').once('value').then(s => { sp = s.val() || {}; draw(); });
      const cb = ref.limitToLast(50).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && /ktT|ktM/.test(ae.id)) return; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  // Uygulama açılınca: açılmamış kutlama kartı varsa otomatik göster
  function check(){ R('kutlama/cards').limitToLast(5).once('value').then(s => { const v = s.val() || {}; const x = Object.entries(v).find(([, c]) => c.by !== ME && !(c.seen || {})[ME] && now() - (c.ts || 0) < 7 * 864e5); if (x) show(x[0], x[1]); }); }
  LILY.register('c-kutlama', { open, check, show });
})();


// ---- c-mektup.js ----
;// El yazısı mektup: parmakla yaz (çizgiler vektör olarak saklanır), kâğıt türü, balmumu mühür rengi/harfi; açarken mühür kırılır. Yazılı mektup özelliği (Mektuplar) aynen kalır.
(() => {
  const PAPERS = { cizgili:['Çizgili', '#fffdf6'], eski:['Eski kâğıt', '#f1e2c4'], pembe:['Pembe', '#ffe3ef'], gece:['Gece', '#1b2a5c'] }, WAX = ['#9b1c31', '#2f4f9b', '#2e7d4f', '#6a3fa0', '#b8860b'];
  function paperBg(k){ const c = PAPERS[k] ? PAPERS[k][1] : '#fffdf6'; return k === 'cizgili' ? `repeating-linear-gradient(transparent 0 31px,#c8d6f0 31px 32px),${c}` : c; }
  function hub(){
    openPage('✒️ El Yazısı Mektuplar', (body, onClean) => {
      const ref = R('elmektup'); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
        body.innerHTML = `<button class="btn pink full" id="emNew">✍️ Yeni el yazısı mektup</button>${list.map(([id, x]) => `<button class="em-env ${x.opened || x.by === ME ? 'op' : ''}" data-id="${esc(id)}"><i class="em-seal" style="background:${esc(x.wax)}">${esc(x.ch || '♥')}</i><span><b>${x.by === ME ? 'Gönderdiğin' : esc(nameOf(x.by)) + "'dan"}</b><small>${fmtDate(new Date(x.ts))}${x.opened ? ' · açıldı' : x.by === ME ? ' · henüz açılmadı' : ' · mühürlü'}</small></span></button>`).join('') || '<p class="mut center" style="margin-top:20px">Henüz mektup yok</p>'}`;
        $('#emNew', body).onclick = write; };
      body.onclick = e => { const x = e.target.closest('[data-id]'); if (x) read(x.dataset.id, d[x.dataset.id]); };
      const cb = ref.limitToLast(40).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  function write(){
    openPage('✍️ Mektup yaz', (body) => {
      let paper = 'cizgili', wax = WAX[0], ch = (nameOf(ME)[0] || 'A').toLocaleUpperCase('tr'), color = '#1d1d4f', strokes = [], cur = null;
      body.innerHTML = `<div class="seg" id="emP">${Object.entries(PAPERS).map(([k, [n]]) => `<button data-p="${k}" class="${k === paper ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div class="em-paper" id="emPaper"><canvas id="emC"></canvas></div>
        <div class="row2" style="margin-top:8px"><button class="btn sec" id="emU">↶ Geri al</button><button class="btn sec" id="emClr">Temizle</button></div>
        <div class="em-wax"><span class="mut small">Mühür:</span>${WAX.map(c => `<button data-w="${c}" style="background:${c}" class="${c === wax ? 'on' : ''}"></button>`).join('')}<input id="emCh" maxlength="1" value="${esc(ch)}" style="width:44px;text-align:center"></div>
        <button class="btn pink full" id="emSend" style="margin-top:10px">Mühürle ve gönder</button>`;
      const P = $('#emPaper', body), cv = $('#emC', body), x = cv.getContext('2d'), W = 340, H = 460, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr); cv.style.touchAction = 'none';
      const setPaper = () => { P.style.background = paperBg(paper); color = paper === 'gece' ? '#f4e7a1' : '#1d1d4f'; redraw(); };
      const redraw = () => { x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; strokes.forEach(s => { x.strokeStyle = s.c; x.lineWidth = 2.6; x.beginPath(); s.p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }); };
      const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W * 10) / 10, Math.round((e.clientY - r.top) / r.height * H * 10) / 10]; };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); cur = { c:color, p:[pt(e)] }; strokes.push(cur); };
      cv.onpointermove = e => { if (!cur) return; const q = pt(e), l = cur.p[cur.p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 1.5) { cur.p.push(q); redraw(); } };
      cv.onpointerup = cv.onpointercancel = () => { cur = null; };
      $('#emP', body).onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; paper = b.dataset.p; $$('#emP button', body).forEach(y => y.classList.toggle('on', y === b)); setPaper(); };
      $('.em-wax', body).onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; wax = b.dataset.w; $$('.em-wax [data-w]', body).forEach(y => y.classList.toggle('on', y === b)); };
      $('#emU', body).onclick = () => { strokes.pop(); redraw(); }; $('#emClr', body).onclick = () => { strokes = []; redraw(); };
      $('#emSend', body).onclick = async () => { if (!strokes.length) { toast('Önce bir şeyler yaz'); return; } const data = JSON.stringify(strokes.map(s => ({ c:s.c, p:s.p.map(([a, b]) => [Math.round(a), Math.round(b)]) })));
        if (data.length > 380000) { toast('Mektup çok uzun — biraz kısalt'); return; }
        await R('elmektup').push({ by:ME, paper, wax, ch:($('#emCh', body).value || ch).slice(0, 1), s:data, ts:TS }); toast('💌 Mühürlendi ve gönderildi'); pushTo(PARTNER, { title:'✒️ El yazısı mektup', body:`${nameOf(ME)} sana mühürlü bir mektup gönderdi`, tag:'letter', url:'./' }, { force:true }); hub(); };
      setPaper();
    }, { back:hub });
  }
  function read(id, m){
    openPage('💌 Mektup', body => {
      body.innerHTML = `<div class="em-read" id="emR" style="background:${paperBg(m.paper)}"><canvas id="emC"></canvas>${!m.opened && m.by !== ME ? `<button class="em-bigseal" id="emSeal" style="background:${esc(m.wax)}">${esc(m.ch || '♥')}<small>Mührü kır</small></button>` : ''}</div><p class="mut small center">${esc(nameOf(m.by))} · ${fmtDate(new Date(m.ts))}</p>`;
      const cv = $('#emC', body), x = cv.getContext('2d'), W = 340, H = 460, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
      let strokes = []; try { strokes = JSON.parse(m.s || '[]'); } catch(e) {}
      const anim = () => { x.lineCap = x.lineJoin = 'round'; let i = 0; const step = () => { for (let k = 0; k < 3 && i < strokes.length; k++, i++) { const s = strokes[i]; x.strokeStyle = s.c; x.lineWidth = 2.6; x.beginPath(); s.p.forEach(([a, b], j) => j ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); } if (i < strokes.length) requestAnimationFrame(step); }; step(); };
      const seal = $('#emSeal', body);
      if (seal) seal.onclick = () => { seal.classList.add('break'); vibrate([20, 40, 60]); setTimeout(() => { seal.remove(); anim(); }, 650); R(`elmektup/${id}/opened`).set(TS); pushTo(m.by, { title:'💌 Mektubun açıldı', body:`${nameOf(ME)} mektubunu okudu`, tag:'letter', url:'./' }); };
      else anim();
    }, { back:hub });
  }
  LILY.register('c-mektup', { open:hub });
})();


// ---- c-neredeyim.js ----
;// c-harita modülünün parçası
(() => { const p = loadMod('c-harita'); LILY.register('c-neredeyim', { open:() => p.then(m => m.neredeyim()) }); })();


// ---- c-ozledim.js ----
;// Kim Daha Çok Özledi: tek dokunuş sayacı; partnerde hafif titreşim/animasyon, bildirim gruplanır; gün sonu düello.
(() => { LILY.register('c-ozledim', { open(){
  openPage('🥺 Kim Daha Çok Özledi', (body, onClean) => {
    const day = ymd(new Date(now())), ref = R('ozledim'); let d = {}, pt = 0;
    const draw = () => { const t = (d[day] || {}), a = t.arda || 0, y = t.yagmur || 0, wk = Object.entries(d).filter(([k]) => k >= ymd(new Date(now() - 6 * 864e5))).reduce((s, [, v]) => { s.arda += v.arda || 0; s.yagmur += v.yagmur || 0; return s; }, { arda:0, yagmur:0 });
      body.innerHTML = `<div class="oz"><div class="oz-s"><b>${a}</b><span>${esc(nameOf('arda'))}</span></div><button class="oz-b" id="ozB" aria-label="Özledim">🥺<small>Özledim</small></button><div class="oz-s"><b>${y}</b><span>${esc(nameOf('yagmur'))}</span></div></div>
        <p class="center">${a === y ? 'Bugün berabere 💞' : `Bugün ${esc(nameOf(a > y ? 'arda' : 'yagmur'))} daha çok özlüyor`}</p>
        <p class="mut small center">Bu hafta: ${esc(nameOf('arda'))} ${wk.arda} · ${wk.yagmur} ${esc(nameOf('yagmur'))}</p>
        <div class="oz-hist">${Object.keys(d).sort().reverse().slice(1, 8).map(k => { const v = d[k] || {}; return `<div><small>${esc(fmtDate(parseD(k)))}</small><span>${v.arda || 0} – ${v.yagmur || 0} ${(v.arda || 0) === (v.yagmur || 0) ? '🤝' : (v.arda || 0) > (v.yagmur || 0) ? '☀️' : '🌙'}</span></div>`; }).join('')}</div>`;
      $('#ozB', body).onclick = e => { ref.child(`${day}/${ME}`).transaction(c => (+c || 0) + 1); vibrate(15); const b = e.currentTarget; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        if (Date.now() - pt > 600000) { pt = Date.now(); pushTo(PARTNER, { title:'🥺', body:`${nameOf(ME)} seni özledi`, tag:'oz', url:'./' }); } }; };
    let prevHis = null;
    const cb = ref.limitToLast(10).on('value', s => { d = s.val() || {}; const his = ((d[day] || {})[PARTNER]) || 0; if (prevHis !== null && his > prevHis) { vibrate(20); confetti(['🥺', '💗'], 6); } prevHis = his; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();


// ---- c-paket.js ----
;// Çift Aktiviteleri paketi: kart desteleri (ikiniz cevaplayın, ikiniz de yazınca açılır), fikir listeleri, randevu kiti, hedef panosu, meydan okuma serileri
(() => {
  const ITEMS = [
    ['kit', '🎬', 'Uzaktan Randevu Kiti', 'Adım adım randevu', 'kit', 'KIT'], ['soru365', '📆', '365 Günlük Soru', 'Her gün bir soru', 'deck', 'Q365', true], ['yakin', '🫶', 'Yakınlaşma Soruları', 'Derin sohbet', 'deck', 'YAKIN'],
    ['beni', '🪞', 'Beni Anlat', 'Birbirinizi anlatın', 'deck', 'BENI'], ['esles', '🎯', 'Eşleşen Cevaplar', 'Aynı cevabı verin', 'deck', 'ESLES', false, true], ['hatir', '💭', 'Hatırlıyor musun?', 'Ortak anılar', 'deck', 'HATIR'],
    ['hayal', '🌈', 'Hayal Oyunları', 'Birlikte hayal', 'deck', 'HAYAL'], ['minnet', '🙏', 'Minnettarlık Turu', 'Teşekkür edin', 'deck', 'MINNET'], ['plan', '🗓️', 'Plan Kartları', 'Birlikte planlayın', 'deck', 'PLAN'],
    ['sesli', '🎙️', 'Haftanın Sesli Sorusu', 'Sesle cevaplayın', 'voice', 'YAKIN'], ['randevu', '💡', '50 Randevu Fikri', 'Fikir listesi', 'list', 'RANDEVU'], ['ilk', '✨', 'İlk Kez Birlikte', 'Denenecekler', 'list', 'ILK'],
    ['aylik', '🗒️', 'Aylık Görevler', 'Bu ayın kartları', 'list', 'AYLIK'], ['surpriz', '🎁', 'Sürpriz Fikir Üretici', 'Rastgele fikir', 'random', 'SURPRIZ'], ['ogren', '📚', 'Birlikte Öğrenelim', 'Yeni bir şey', 'list', 'OGREN'],
    ['ders', '👩‍🏫', 'Birbirine Ders Anlat', '5 dakikalık ders', 'list', 'DERS'], ['kontrol', '✅', 'İlişki Kontrol Listesi', 'Aylık sohbet', 'deck', 'KONTROL'], ['meydan', '🔥', 'Meydan Okuma Serileri', '7 günlük seriler', 'streak', 'MEYDAN'],
    ['hedef', '🎯', 'Ortak Hedef Panosu', 'Hedefler ve ilerleme', 'goals'], ['gelecek', '💌', 'Gelecek Mektubu', 'Zaman kapsülü', 'link']
  ];
  const day = () => ymd(new Date(now()));
  async function hub(){
    const D = await loadMod('d-cift');
    openPage('💞 Çift Aktiviteleri', body => {
      body.innerHTML = `<div class="games-grid">${ITEMS.map(([k, e, t, s]) => `<button class="game-tile" data-k="${k}"><span class="gi">${e}</span><b>${esc(t)}</b><small>${esc(s)}</small></button>`).join('')}</div><p class="mut small center" style="margin-top:10px">Bütün soru ve fikirleri Ayarlar → İçerikleri düzenle'den değiştirebilirsiniz.</p>`;
      body.onclick = e => { const x = e.target.closest('[data-k]'); if (x) openItem(D, ITEMS.find(i => i[0] === x.dataset.k)); };
    });
  }
  function openItem(D, it){
    const [k, e, t, , kind, src, daily, match] = it, back = { back:hub }, ref = R('cift/' + k);
    if (kind === 'link') { if (typeof openCapsules === 'function') openCapsules(); return; }
    openPage(e + ' ' + t, (body, onClean) => {
      let d = {}, idx = 0;
      const arr = () => D[src] || [];
      const draw = () => {
        if (kind === 'deck' || kind === 'voice') {
          const list = arr(); if (!list.length) { body.innerHTML = '<p class="mut center">Liste boş</p>'; return; }
          const key = daily ? day() : 'q' + (((d.cur ?? 0) % list.length + list.length) % list.length), qi = daily ? Math.floor((parseD(day()) - new Date(2026, 0, 1)) / 864e5) % list.length : ((d.cur ?? 0) % list.length + list.length) % list.length, q = list[qi], a = (d.ans || {})[key] || {}, mine = a[ME], his = a[PARTNER], both = mine && his;
          const show = x => x && x.url ? `<button class="mini-btn" data-play="${esc(x.url)}" data-mus="cv-${esc(key)}-${x === mine ? ME : PARTNER}"><span class="mp">▶</span> Sesli cevap</button>` : esc((x || {}).t || '');
          body.innerHTML = `<div class="dq-card"><small>${daily ? esc(fmtDate(new Date(now()))) : `${qi + 1}/${list.length}`}</small><p>${esc(q)}</p></div>
            ${both ? `<div class="ca"><b>${esc(nameOf(ME))}</b><p>${show(mine)}</p></div><div class="ca"><b>${esc(nameOf(PARTNER))}</b><p>${show(his)}</p></div>${match ? `<p class="center">${(mine.t || '').trim().toLocaleLowerCase('tr') === (his.t || '').trim().toLocaleLowerCase('tr') ? '🎉 Aynı cevap!' : '💭 Farklı — konuşun bakalım!'}</p>` : ''}`
              : mine ? `<p class="center mut">Cevabın kaydedildi ✓ — ${esc(nameOf(PARTNER))} cevaplayınca ikiniz de görürsünüz.</p>`
              : kind === 'voice' ? '<button class="btn pink full" id="caRec">🎙️ Sesle cevapla (en fazla 60 sn)</button>' : '<textarea id="caIn" rows="3" maxlength="500" placeholder="Cevabın…"></textarea><button class="btn pink full" id="caOk" style="margin-top:8px">Gönder</button>'}
            ${his && !mine ? `<p class="center small">💌 ${esc(nameOf(PARTNER))} cevapladı, sıra sende</p>` : ''}
            ${daily ? '' : '<div class="row2" style="margin-top:14px"><button class="btn sec" id="caP">‹ Önceki</button><button class="btn sec" id="caN">Sonraki ›</button></div>'}`;
          const send = v => ref.child(`ans/${key}/${ME}`).set(Object.assign({ ts:TS }, v)).then(() => { pushTo(PARTNER, { title:t, body:`${nameOf(ME)} cevapladı — sıra sende 💌`, tag:'cift', url:'./' }); });
          const ok = $('#caOk', body); if (ok) ok.onclick = () => { const v = $('#caIn', body).value.trim(); if (v) send({ t:v }); };
          const rec = $('#caRec', body); if (rec) rec.onclick = () => recordClip(60, url => send({ url }));
          const p = $('#caP', body), n = $('#caN', body); if (p) p.onclick = () => ref.child('cur').set((d.cur || 0) - 1); if (n) n.onclick = () => ref.child('cur').set((d.cur || 0) + 1);
          $$('[data-play]', body).forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); musSync();
        } else if (kind === 'list' || kind === 'random' || kind === 'streak') {
          const list = arr(), done = d.done || {}, pick = d.pick;
          if (kind === 'random') { body.innerHTML = `<div class="dq-card"><p>${esc(pick || 'Bir fikir çek!')}</p></div><button class="btn pink full" id="rnGo">🎲 Fikir çek</button><p class="mut small center" style="margin-top:8px">Bu fikirleri yalnızca sen görürsün; sürprizin bozulmasın diye partnerine gitmez.</p>`; $('#rnGo', body).onclick = () => { d.pick = list[Math.floor(Math.random() * list.length)]; draw(); }; return; }
          if (kind === 'streak') { const st = d.streak || {}; body.innerHTML = list.map((x, i) => { const s = st[i] || {}, cnt = Object.keys(s.days || {}).length; return `<div class="card"><b>${esc(x)}</b><div class="sk-days">${[...Array(7)].map((_, j) => `<i class="${j < cnt ? 'on' : ''}"></i>`).join('')}</div><div class="row2" style="margin-top:8px"><button class="btn sec" data-sk="${i}" ${(s.days || {})[day()] ? 'disabled' : ''}>${(s.days || {})[day()] ? '✓ Bugün yapıldı' : 'Bugün yaptık'}</button><button class="btn ghost" data-skr="${i}">Sıfırla</button></div>${cnt >= 7 ? '<p class="center">🏆 Seri tamam!</p>' : ''}</div>`; }).join(''); return; }
          body.innerHTML = `<p class="mut small" style="margin:0 2px 8px">Yaptıklarınızı işaretleyin; ikinizde de görünür.</p>${list.map((x, i) => { const dn = done[i]; return `<button class="cs-it ck ${dn ? 'off' : ''}" data-ck="${i}"><span>${dn ? '✅' : '⬜'} ${esc(x)}</span>${dn ? `<small class="mut">${esc(nameOf(dn.by))} · ${fmtDate(new Date(dn.ts))}</small>` : ''}</button>`; }).join('')}<button class="btn sec full" id="lsR" style="margin-top:10px">🎲 Rastgele birini seç</button>`;
          $('#lsR', body).onclick = () => { const free = list.map((x, i) => i).filter(i => !done[i]); if (!free.length) { toast('Hepsini yaptınız! 🎉'); return; } toast('👉 ' + list[free[Math.floor(Math.random() * free.length)]], 4000); };
        } else if (kind === 'kit') {
          const list = arr(), st = d.step || 0;
          body.innerHTML = `<div class="kit">${list.map((x, i) => `<div class="kit-s ${i < st ? 'done' : i === st ? 'now' : ''}"><i>${i < st ? '✓' : i + 1}</i><span>${esc(x)}</span></div>`).join('')}</div>
            ${st < list.length ? `<button class="btn pink full" id="kitN">${st ? 'Sonraki adım' : 'Randevuya başla'}</button>` : '<p class="center">💖 Randevu tamamlandı!</p><button class="btn sec full" id="kitR">Yeniden başla</button>'}
            <button class="btn ghost full" id="kitSync" style="margin-top:8px">⏯️ 3-2-1 film senkronu</button>`;
          const n = $('#kitN', body); if (n) n.onclick = () => ref.child('step').set(st + 1); const rr = $('#kitR', body); if (rr) rr.onclick = () => ref.child('step').set(0);
          $('#kitSync', body).onclick = () => runMod('c-dizi', 'sync');
        } else if (kind === 'goals') {
          const g = Object.entries(d.goals || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
          body.innerHTML = `<div class="row2"><input id="glIn" maxlength="80" placeholder="Yeni ortak hedef (ör. 10.000 TL biriktir)"><button class="btn pink" id="glAdd">Ekle</button></div>
            ${g.map(([id, x]) => `<div class="card"><div class="card-h"><span>${esc(x.t)}</span><button class="mini-btn" data-gd="${esc(id)}">✕</button></div><div class="pbar"><i style="width:${Math.min(100, x.p || 0)}%"></i></div><div class="row2" style="margin-top:8px"><button class="btn sec" data-gp="${esc(id)}" data-v="-10">−10%</button><button class="btn sec" data-gp="${esc(id)}" data-v="10">+10%</button></div>${(x.p || 0) >= 100 ? '<p class="center">🎉 Hedefe ulaştınız!</p>' : ''}</div>`).join('') || '<p class="mut center" style="margin-top:20px">Henüz hedef yok</p>'}`;
          const add = () => { const v = $('#glIn', body).value.trim(); if (v) ref.child('goals').push({ t:v, p:0, by:ME, ts:TS }); };
          $('#glAdd', body).onclick = add; $('#glIn', body).onkeydown = e2 => { if (e2.key === 'Enter') add(); };
        }
      };
      body.onclick = e2 => {
        const ck = e2.target.closest('[data-ck]'); if (ck) { const i = ck.dataset.ck, dn = (d.done || {})[i]; ref.child('done/' + i).set(dn ? null : { by:ME, ts:TS }); return; }
        const sk = e2.target.closest('[data-sk]'); if (sk) { ref.child(`streak/${sk.dataset.sk}/days/${day()}`).set(ME); return; }
        const skr = e2.target.closest('[data-skr]'); if (skr) { ref.child('streak/' + skr.dataset.skr).remove(); return; }
        const gp = e2.target.closest('[data-gp]'); if (gp) { ref.child(`goals/${gp.dataset.gp}/p`).transaction(c => Math.max(0, Math.min(100, (+c || 0) + +gp.dataset.v))); return; }
        const gd = e2.target.closest('[data-gd]'); if (gd) { ref.child('goals/' + gd.dataset.gd).remove(); return; }
      };
      if (kind === 'random') { draw(); return; }
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    }, back);
  }
  // Kısa ses kaydı yardımcı (en fazla N sn)
  function recordClip(max, done){
    navigator.mediaDevices.getUserMedia({ audio:audioCons() }).then(stream => {
      const rec = hqRecorder(stream, 'audio'), parts = []; rec.ondataavailable = e => e.data && e.data.size && parts.push(e.data); let n = 0, iv;
      openSheet(`<h3>🎙️ Kaydediliyor</h3><div class="vrx-rec"><i class="rdot"></i><b id="rcT">0</b></div><button class="btn pink full" id="rcStop">Bitir ve gönder</button><button class="btn ghost full" id="rcX" style="margin-top:6px">İptal</button>`, b => {
        $('#rcStop', b).onclick = () => { clearInterval(iv); rec.stop(); }; $('#rcX', b).onclick = () => { clearInterval(iv); rec.onstop = null; try { rec.stop(); } catch(e) {} stream.getTracks().forEach(t => t.stop()); closeSheet(); }; });
      rec.onstop = async () => { stream.getTracks().forEach(t => t.stop()); closeSheet(); const blob = new Blob(parts, { type:rec.mimeType || 'audio/webm' }); toast('Yükleniyor…', 20000);
        try { const url = await cloudUpload(new File([blob], 'ses.' + (/mp4/.test(blob.type) ? 'm4a' : 'webm'), { type:blob.type }), 'video'); done(url); toast('✅ Gönderildi'); } catch(e) { if (!e.cancelled) toast('Gönderilemedi: ' + e.message); } };
      rec.start(); iv = setInterval(() => { n++; const t = $('#rcT'); if (t) t.textContent = n; if (n >= max) { clearInterval(iv); rec.stop(); } }, 1000);
    }).catch(() => toast('Mikrofon izni gerekli'));
  }
  LILY.register('c-paket', { open:hub, recordClip });
})();


// ---- c-pasaport.js ----
;// Keşif Pasaportu: her hafta 3 yeni keşif görevi (yeni yemek, yeni yer, yeni müzik türü…). İkiniz de fotoğrafla kanıtlayınca pasaporta damga basılır.
(() => {
  const POOL = registerContent('kesif', { t:'🧭 Keşif görevleri', d:'Keşif Pasaportu\'nda haftalık çıkan görevler', arr:[
    'Hiç denemediğin bir yemeği dene', 'Şehrinde hiç gitmediğin bir sokağa git', 'Hiç dinlemediğin bir müzik türünden 3 şarkı dinle', 'Yeni bir kafe keşfet', 'Bir müzeye ya da sergiye git',
    'Gün doğumunu ya da batımını izle', 'Hiç okumadığın bir türde kitaptan 10 sayfa oku', 'Yeni bir tarif pişir', 'Bir parkta 20 dakika yürü ve en güzel ağacı çek', 'Bir pazara git, yeni bir meyve al',
    'Hiç izlemediğin bir ülkenin filmini izle', 'Yabancı bir dilde 5 kelime öğren', 'Bir sokak hayvanına yemek ver', 'Gökyüzünün fotoğrafını çek', 'Yeni bir oyun dene',
    'Bir kitapçıda 15 dakika gez', 'Hiç içmediğin bir içecek dene', 'Şehrinin en yüksek noktasından manzara çek', 'Eski bir fotoğrafını yeniden aynı yerde çek', 'Bir belgesel izle',
    'Yeni bir el işi dene (çizim, origami…)', 'Bir yerel lezzeti tat', 'Hiç gitmediğin bir semte otobüsle git', 'Bir çiçek al', 'Şehrinde tarihi bir yapıyı ziyaret et',
    'Yeni bir podcast bölümü dinle', 'Kendine yeni bir sabah rutini dene', 'Bir arkadaşına uzun zamandır söylemediğin bir şey söyle', 'Bir kütüphaneye git', 'Gece yıldızları çek'] });
  const pick = wk => { const seed = [...wk].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const P = POOL.slice(), out = []; let s = seed; while (out.length < 3 && P.length) { s = (s * 1103515245 + 12345) >>> 0; out.push(P.splice(s % P.length, 1)[0]); } return out; };
  function open(){
    openPage('🧭 Keşif Pasaportu', (body, onClean) => {
      const ref = R('pasaport'); let d = {}; const wk = weekKey(new Date(now()));
      const draw = () => { const W = (d.weeks || {})[wk] || {}, tasks = W.tasks || pick(wk);
        const stamps = Object.entries(d.weeks || {}).flatMap(([w, x]) => (x.tasks || []).map((t, i) => ({ w, t, i, p:(x.p || {})[i] || {} }))).filter(s => s.p.arda && s.p.yagmur);
        body.innerHTML = `<div class="card pp-head"><div><small class="mut">Bu haftanın keşifleri</small><b style="display:block">${esc(wk)}</b></div><span class="pp-n">🛂 ${stamps.length} damga</span></div>
          ${tasks.map((t, i) => { const p = (W.p || {})[i] || {}; const both = p.arda && p.yagmur;
            return `<div class="card pp-t ${both ? 'done' : ''}"><b>${both ? '✅' : '🧭'} ${esc(t)}</b><div class="pp-ph">${['arda', 'yagmur'].map(u => p[u] ? `<img src="${esc(cldThumb(p[u].u, 300))}" data-big="${esc(p[u].u)}" alt=""><small>${esc(nameOf(u))}</small>` : `<span class="pp-empty">${u === ME ? `<label>📷 Kanıtla<input type="file" accept="image/*" data-up="${i}" hidden></label>` : esc(nameOf(u)) + ' bekleniyor'}</span>`).join('')}</div></div>`; }).join('')}
          ${stamps.length ? `<div class="section-title">Pasaport</div><div class="pp-stamps">${stamps.map(s => `<div class="pp-st" title="${esc(s.t)}"><span>${['🗺️', '🍜', '🎵', '☕', '🏛️', '🌅', '📖', '🌳', '⭐'][(s.t.length + s.i) % 9]}</span><small>${esc(s.t.slice(0, 26))}</small><i>${esc(s.w)}</i></div>`).join('')}</div>` : ''}
          <p class="mut small">Görevleri Ayarlar → İçerikleri düzenle → Keşif görevleri'nden değiştirebilirsiniz.</p>`; };
      body.onclick = e => { const b = e.target.closest('[data-big]'); if (b) showImg(b.dataset.big); };
      body.onchange = async e => { const i = e.target.dataset.up; if (i === undefined || !e.target.files[0]) return; toast('Yükleniyor…');
        try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); const W = (d.weeks || {})[wk] || {};
          await ref.child(`weeks/${wk}`).update({ tasks:W.tasks || pick(wk), [`p/${i}/${ME}`]:{ u, ts:Date.now() } });
          const p = ((W.p || {})[i] || {}); if (p[PARTNER]) { confetti(['🛂', '🧭', '✨'], 26); toast('🛂 Damga basıldı!'); } else pushTo(PARTNER, { title:'🧭 Keşif', body:`${nameOf(ME)} bir keşif görevini tamamladı — sıra sende`, tag:'kesif', url:'./' });
        } catch(err) { toast('Yüklenemedi: ' + err.message); } };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-pasaport', { open });
})();


// ---- c-pet.js ----
;// Ortak Evcil Hayvan: türünü ve adını birlikte seçin; açlık/neşe/temizlik/enerji zamanla azalır, ikiniz de bakın. Bakım sayısıyla seviye atlar.
(() => {
  const KINDS = [['kedi', '🐱'], ['kopek', '🐶'], ['tavsan', '🐰'], ['panda', '🐼'], ['tilki', '🦊'], ['hamster', '🐹'], ['penguen', '🐧'], ['ejder', '🐲']];
  const RATE = { a:4, n:5, t:2.5, e:3 }; // saatte azalma
  const LBL = { a:['🍖', 'Tokluk'], n:['🎾', 'Neşe'], t:['🫧', 'Temizlik'], e:['⚡', 'Enerji'] };
  const ACT = { yem:['🍖 Besle', { a:35, t:-5 }, ['😋 Nefisti!', '🍗 Mmm!']], oyna:['🎾 Oyna', { n:30, e:-12, a:-6 }, ['😆 Yaşasın!', '🎉 Bir daha!']], yika:['🫧 Yıka', { t:45, n:-4 }, ['✨ Pırıl pırıl', '🛁 Blub blub']], uyu:['😴 Uyut', { e:50, a:-4 }, ['💤 Zzz…', '🌙 İyi geceler']], sev:['💗 Sev', { n:12 }, ['🥰', '💕 Mırr']] };
  const cur = p => { const h = Math.max(0, (now() - (p.upd || now())) / 36e5); const o = {}; for (const k in RATE) o[k] = Math.max(0, Math.min(100, (p.s || {})[k] ?? 80) - RATE[k] * h); return o; };
  const lvl = c => Math.floor(Math.sqrt((c || 0) / 3)) + 1;
  function open(){
    openPage('🐾 Evcil Dostumuz', (body, onClean) => {
      const ref = R('pet'); let p = null, said = '', alive = true; onClean(() => alive = false);
      const draw = () => { if (!alive) return;
        if (!p || !p.kind) {
          body.innerHTML = `<div class="card center"><b>Birlikte bir dost sahiplenin</b><div class="pet-kinds">${KINDS.map(([k, e]) => `<button data-kind="${k}">${e}</button>`).join('')}</div><input id="ptN" maxlength="16" placeholder="Adı ne olsun?"><button class="btn pink full" id="ptGo">Sahiplen</button></div>`; return; }
        const s = cur(p), avg = (s.a + s.n + s.t + s.e) / 4, em = (KINDS.find(k => k[0] === p.kind) || KINDS[0])[1];
        const mood = s.a < 20 ? '🥺 Çok aç' : s.e < 15 ? '😪 Uykusu var' : s.t < 20 ? '🤢 Banyo lazım' : s.n < 25 ? '😔 Canı sıkılıyor' : avg > 75 ? '🥰 Çok mutlu' : '🙂 İyi';
        const age = Math.max(0, Math.floor((now() - (p.born || now())) / 864e5));
        body.innerHTML = `<div class="card pet-card"><div class="pet-stage ${avg < 30 ? 'sad' : ''}"><span class="pet-e">${em}</span>${said ? `<b class="pet-say">${esc(said)}</b>` : ''}</div>
          <h3 style="margin:6px 0 0">${esc(p.name || 'Dostumuz')} <small class="mut">Sv ${lvl(p.care)}</small></h3><p class="mut small">${mood} · ${age} günlük · ${p.care || 0} bakım</p>
          ${Object.keys(LBL).map(k => `<div class="pet-st"><span>${LBL[k][0]} ${LBL[k][1]}</span><div class="sn-bar"><i style="width:${s[k]}%;background:${s[k] < 25 ? '#e5484d' : s[k] < 55 ? '#f5b301' : '#2e9d57'}"></i></div></div>`).join('')}
          <div class="pet-acts">${Object.entries(ACT).map(([k, a]) => `<button class="btn sec" data-act2="${k}">${a[0]}</button>`).join('')}</div></div>
          <div class="card"><b>Son bakımlar</b>${Object.values(p.log || {}).sort((a, b) => b.ts - a.ts).slice(0, 8).map(l => `<div class="small">${esc(nameOf(l.by))} · ${esc(ACT[l.a] ? ACT[l.a][0] : l.a)} <span class="mut">${fmtTime(l.ts)}</span></div>`).join('') || '<p class="mut small">Henüz yok</p>'}
          <p class="mut small" style="margin-top:8px">İkiniz de bakınca daha hızlı seviye atlar. Uzun süre bakılmazsa üzülür ama asla ölmez 💗</p></div>`;
      };
      let kind = null;
      body.onclick = async e => { const t = e.target;
        const k = t.closest('[data-kind]'); if (k) { kind = k.dataset.kind; body.querySelectorAll('[data-kind]').forEach(b => b.classList.toggle('on', b === k)); return; }
        if (t.id === 'ptGo') { if (!kind) return toast('Bir tür seç'); ref.set({ kind, name:$('#ptN', body).value.trim().slice(0, 16) || 'Minik', born:now(), upd:now(), s:{ a:80, n:80, t:80, e:80 }, care:0 }); confetti(['🐾', '💖'], 20);
          pushTo(PARTNER, { title:'🐾 Yeni dostunuz!', body:`${nameOf(ME)} ikiniz için bir evcil dost sahiplendi`, tag:'pet', url:'./' }); return; }
        const a = t.closest('[data-act2]'); if (a) { const A = ACT[a.dataset.act2];
          await ref.transaction(v => { if (!v) return v; const s = cur(v); for (const kk in A[1]) s[kk] = Math.max(0, Math.min(100, s[kk] + A[1][kk])); v.s = s; v.upd = now(); v.care = (v.care || 0) + 1; return v; });
          ref.child('log').push({ by:ME, a:a.dataset.act2, ts:now() }); said = A[2][Math.floor(Math.random() * A[2].length)]; vibrate(12); draw(); setTimeout(() => { said = ''; draw(); }, 1800);
          const L = Object.entries(p.log || {}).sort((x, y) => x[1].ts - y[1].ts); if (L.length > 40) L.slice(0, L.length - 40).forEach(([id]) => ref.child('log/' + id).remove()); return; }
      };
      const cb = ref.on('value', s => { p = s.val(); draw(); }); const iv = setInterval(draw, 60000); onClean(() => { ref.off('value', cb); clearInterval(iv); });
    });
  }
  LILY.register('c-pet', { open });
})();


// ---- c-sehrimden.js ----
;// c-harita modülünün parçası
(() => { const p = loadMod('c-harita'); LILY.register('c-sehrimden', { open:() => p.then(m => m.sehrimden()) }); })();


// ---- c-sevgidili.js ----
;// Sevgi dili görevleri: Sevgi Dili Testi sonucuna göre partnerin için haftalık 3 küçük öneri; yapınca işaretle, partner "hissettim 💞" der.
(() => { LILY.register('c-sevgidili', { open(){
  const POOL = registerContent('cift_sevgidili', { t:'Birlikte: Sevgi dili görevleri', d:'dil | görev  (dil: s=onay sözleri, z=zaman, h=hediye, y=yardım, t=dokunma)', pair:true, arr:[
    ['s', 'Ona sesli bir iltifat kaydı gönder'], ['s', 'Onunla gurur duyduğun bir şeyi yaz'], ['s', 'Gün içinde 3 kez "seni düşünüyorum" de'], ['z', '30 dakika telefonsuz görüntülü sohbet'], ['z', 'Birlikte aynı anda bir film başlatın'], ['z', 'Uyumadan önce 15 dakika sadece onu dinle'],
    ['h', 'Küçük bir sürpriz sipariş et'], ['h', 'Ona özel bir çalma listesi hazırla'], ['h', 'Hediye kutusuna bir not bırak'], ['y', 'Onun yapacağı bir işi kolaylaştır (hatırlatma, plan)'], ['y', 'Sınav/iş gününde ona hazırlık listesi yap'], ['y', 'Sorununu sadece dinle, çözüm sunma'],
    ['t', 'Görüşünce uzun bir sarılma'], ['t', 'Birlikte Dokun\'da 1 dakika'], ['t', 'Ona sarılma emojisiyle sesli mesaj']] });
  const NAMES = { s:'Onay sözleri', z:'Nitelikli zaman', h:'Hediye', y:'Hizmet/yardım', t:'Fiziksel temas' };
  openPage('💗 Sevgi Dili Görevleri', (body, onClean) => {
    const wk = weekKey(new Date(now())), ref = R('sevgidili/' + wk); let d = {}, ll = null;
    R('lovelang').once('value').then(s => { ll = s.val() || {}; draw(); });
    const pickFor = u => { const res = (ll || {})[u] || {}, top = Object.entries(res.scores || res.s || res || {}).filter(([k, v]) => NAMES[k] && typeof v === 'number').sort((a, b) => b[1] - a[1]).map(([k]) => k); const langs = top.length ? top.slice(0, 2) : ['s', 'z'];
      const seed = [...(wk + u)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); const cands = POOL.filter(([l]) => langs.includes(l)); return [0, 1, 2].map(i => cands[(seed + i * 7) % Math.max(1, cands.length)]).filter(Boolean); };
    const draw = () => { if (!ll) { body.innerHTML = '<p class="mut center">Yükleniyor…</p>'; return; } const tasks = pickFor(PARTNER), st = d[ME] || {}, his = d[PARTNER] || {}, hisTasks = pickFor(ME);
      body.innerHTML = `<p class="mut small">${esc(nameOf(PARTNER))}'ın sevgi diline göre bu haftaki görevlerin${Object.keys((ll || {})[PARTNER] || {}).length ? '' : ' (Sevgi Dili Testi yapılmadı, genel öneriler)'}:</p>
        ${tasks.map(([l, t], i) => { const x = st[i] || {}; return `<div class="card"><small class="mut">${NAMES[l]}</small><p style="margin:4px 0 8px">${esc(t)}</p>${x.done ? `<p class="small">✅ Yaptın${x.felt ? ' · ' + esc(nameOf(PARTNER)) + ' hissetti 💞' : ''}</p>` : `<button class="btn sec" data-dn="${i}">Yaptım</button>`}</div>`; }).join('')}
        <div class="section-title" style="padding:12px 2px 6px">${esc(nameOf(PARTNER))}'ın senin için yaptıkları</div>
        ${hisTasks.map(([, t], i) => { const x = his[i] || {}; return x.done ? `<div class="cs-it"><span>${esc(t)}</span>${x.felt ? '<small>💞</small>' : `<button class="btn ghost sm" data-ft="${i}">Hissettim 💞</button>`}</div>` : ''; }).join('') || '<p class="mut small">Bu hafta henüz yok</p>'}`; };
    body.onclick = e => { const dn = e.target.closest('[data-dn]'); if (dn) { ref.child(`${ME}/${dn.dataset.dn}`).update({ done:TS }); pushTo(PARTNER, { title:'💗 Sevgi dili', body:`${nameOf(ME)} senin için bir şey yaptı — hissettin mi?`, tag:'cift', url:'./' }); }
      const ft = e.target.closest('[data-ft]'); if (ft) { ref.child(`${PARTNER}/${ft.dataset.ft}/felt`).set(TS); confetti(['💞'], 10); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();


// ---- c-seviye.js ----
;// Seviye & Başarımlar: ikinizin ortak "çift seviyesi" (mesajlar, birlikte gün, oyun galibiyetleri, bahçe, evcil dost, keşif damgaları…) ve açılan başarımlar
(() => {
  const ACH = [ // [id, emoji, ad, açıklama, (st)=>bool]
    ['ilk100', '💬', 'Sohbet Kuşları', '1.000 mesaj', s => s.msg >= 1000], ['msg10k', '📚', 'Roman Yazdık', '10.000 mesaj', s => s.msg >= 10000], ['msg50k', '🏛️', 'Kütüphane', '50.000 mesaj', s => s.msg >= 50000],
    ['gun30', '🌱', 'İlk Ay', '30 gün birlikte', s => s.days >= 30], ['gun100', '💯', '100 Gün', '100 gün birlikte', s => s.days >= 100], ['gun365', '💍', 'Bir Yıl', '365 gün birlikte', s => s.days >= 365], ['gun1000', '✨', 'Bin Gün', '1.000 gün birlikte', s => s.days >= 1000],
    ['oyun10', '🎮', 'Oyuncu Çift', '10 oyun galibiyeti', s => s.wins >= 10], ['oyun100', '🏆', 'Şampiyonlar', '100 oyun galibiyeti', s => s.wins >= 100], ['oyun500', '👑', 'Efsane', '500 oyun galibiyeti', s => s.wins >= 500],
    ['bitki', '🌸', 'Bahçıvanlar', 'Lilyum 500 XP', s => s.plant >= 500], ['hasat1', '🧺', 'İlk Hasat', 'Bahçeden ilk hasat', s => s.harv >= 1], ['hasat50', '🚜', 'Çiftçiler', '50 hasat', s => s.harv >= 50],
    ['pet', '🐾', 'Dost Sahibi', 'Evcil dost sahiplendiniz', s => s.pet >= 0], ['pet100', '🦴', 'Bakıcılar', '100 bakım', s => s.pet >= 100],
    ['ev10', '🏡', 'Yuva', 'Evimiz\'e 10 eşya', s => s.ev >= 10], ['damga5', '🛂', 'Gezginler', '5 keşif damgası', s => s.stamp >= 5], ['damga25', '🌍', 'Kaşifler', '25 keşif damgası', s => s.stamp >= 25],
    ['gizem', '🕵️', 'Dedektifler', 'Bir gizem vakası çözdünüz', s => s.gizem >= 1], ['gizem4', '🔍', 'Sherlock & Watson', '4 vaka çözüldü', s => s.gizem >= 4],
    ['hikaye', '📸', 'Hikâyeciler', '50 hikâye', s => s.story >= 50], ['kutla', '🎉', 'Kutlamacılar', '5 kutlama kartı', s => s.kutla >= 5], ['gece', '🌙', 'Gece Kuşları', '10 gece mektubu okundu', s => s.gece >= 10],
    ['hediye', '🎁', 'Hediyeci', '5 hediye kutusu', s => s.hediye >= 5], ['sinav', '🍀', 'Uğur Böcekleri', '10 kez bol şans', s => s.luck >= 10], ['uyku', '😴', 'Uykucular', '30 gece kaydı', s => s.uyku >= 30]];
  const xpOf = s => Math.round(s.msg * 1 + s.days * 10 + s.wins * 25 + s.plant + s.harv * 15 + Math.max(0, s.pet) * 4 + s.ev * 10 + s.stamp * 40 + s.gizem * 60 + s.story * 8 + s.kutla * 30 + s.gece * 20 + s.hediye * 30 + s.luck * 10 + s.uyku * 3);
  const lvlOf = xp => { let l = 1; while (100 * l * l <= xp) l++; return l; }; // L seviyesi için 100·(L-1)² XP
  const TITLES = ['Yeni Tanışanlar', 'Flörtöşler', 'Sevgililer', 'Ruh Eşleri', 'Ayrılmazlar', 'Efsane Çift', 'Sonsuzluk'];
  async function stats(){
    const g = p => R(p).once('value').then(s => s.val()).catch(() => null);
    const [w, sp, pl, kil, pet, ev, pas, gz, sa, kt, gc, hd, sn, uy] = await Promise.all(['games/_wins', 'special/core', 'plant', 'bahce/kiler', 'pet', 'ev/room', 'pasaport/weeks', 'gizem', 'storyArchive', 'kutlama/cards', 'gece', 'hediye', 'sinav/exams', 'uyku'].map(g));
    let wins = 0; Object.values(w || {}).forEach(o => Object.values(o || {}).forEach(n => wins += +n || 0));
    let stamp = 0; Object.values(pas || {}).forEach(x => Object.values(x.p || {}).forEach(p => { if (p.arda && p.yagmur) stamp++; }));
    let luck = 0; Object.values(sn || {}).forEach(x => luck += Object.keys(x.luck || {}).length);
    return { msg:typeof MSGS !== 'undefined' ? MSGS.filter(m => m.type !== 'system').length : 0, days:sp && sp.together ? Math.max(0, dDiff(parseD(sp.together), today0())) : 0, wins, plant:(pl || {}).xp || 0,
      harv:Object.values(kil || {}).reduce((a, b) => a + b, 0), pet:pet && pet.kind ? pet.care || 0 : -1, ev:Object.keys(ev || {}).length, stamp, gizem:Object.values(gz || {}).filter(x => x.win).length,
      story:Object.keys(sa || {}).length, kutla:Object.keys(kt || {}).length, gece:Object.values(gc || {}).filter(x => x.opened).length, hediye:Object.keys(hd || {}).length, luck, uyku:Object.keys((uy || {})[ME] || {}).length };
  }
  function open(){
    openPage('🏅 Seviye & Başarımlar', async (body, onClean) => { let alive = true; onClean(() => alive = false);
      body.innerHTML = '<p class="mut center">Hesaplanıyor…</p>';
      const s = await stats(), xp = xpOf(s), L = lvlOf(xp), lo = 100 * (L - 1) ** 2, hi = 100 * L * L;
      const got = (await R('seviye/ach').once('value')).val() || {}; if (!alive) return; const fresh = [];
      ACH.forEach(a => { if (a[4](s) && !got[a[0]]) { got[a[0]] = Date.now(); fresh.push(a); R('seviye/ach/' + a[0]).transaction(v => v || Date.now()); } });
      if (fresh.length) { confetti(['🏅', '✨', '🎉'], 30); toast('🏅 Yeni: ' + fresh.map(a => a[2]).join(', '), 3500); }
      body.innerHTML = `<div class="card sv-head"><div class="sv-lv">${L}</div><div style="flex:1"><b>${esc(TITLES[Math.min(TITLES.length - 1, Math.floor((L - 1) / 3))])}</b><small class="mut" style="display:block">${xp.toLocaleString('tr-TR')} XP · sonraki seviyeye ${(hi - xp).toLocaleString('tr-TR')}</small><div class="sn-bar"><i style="width:${(xp - lo) / (hi - lo) * 100}%"></i></div></div></div>
        <div class="sv-stats">${[['💬', s.msg, 'mesaj'], ['📅', s.days, 'gün'], ['🏆', s.wins, 'galibiyet'], ['🧺', s.harv, 'hasat'], ['🛂', s.stamp, 'damga'], ['📸', s.story, 'hikâye']].map(([e, n, t]) => `<div><span>${e}</span><b>${(+n || 0).toLocaleString('tr-TR')}</b><small>${t}</small></div>`).join('')}</div>
        <div class="section-title">Başarımlar · ${Object.keys(got).filter(k => ACH.some(a => a[0] === k)).length}/${ACH.length}</div>
        <div class="sv-ach">${ACH.map(a => `<div class="${got[a[0]] ? 'on' : ''}"><span>${got[a[0]] ? a[1] : '🔒'}</span><b>${esc(a[2])}</b><small>${esc(a[3])}</small></div>`).join('')}</div>
        <p class="mut small">XP; mesajlar, birlikte geçen günler, oyunlar ve Birlikte+ özelliklerinden gelir. Eski Rozetler sayfası da yerinde duruyor.</p>`;
    });
  }
  LILY.register('c-seviye', { open, stats });
})();


// ---- c-sinav.js ----
;// Sınav Günü & Ders Planı: sınav listesi + geri sayım, "bol şans" gönderme, sınav günü kartı, sonuç; günlük ders planı (ikinizin listesi yan yana)
(() => {
  const dleft = d => Math.round((parseD(d) - today0()) / 864e5);
  function open(tab){
    tab = tab || 'sinav';
    openPage('📚 Sınav & Ders', (body, onClean) => {
      const ref = R('sinav'); let d = {}; const today = ymd(new Date(now()));
      const draw = () => {
        const ex = Object.entries(d.exams || {}).sort((a, b) => (a[1].date + (a[1].time || '')).localeCompare(b[1].date + (b[1].time || '')));
        const up = ex.filter(([, x]) => dleft(x.date) >= 0), past = ex.filter(([, x]) => dleft(x.date) < 0).reverse();
        const todays = up.filter(([, x]) => x.date === today);
        const tabs = `<div class="seg">${[['sinav', '📝 Sınavlar'], ['plan', '✅ Ders planı']].map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>`;
        if (tab === 'plan') {
          const P = (d.plan || {})[today] || {};
          body.innerHTML = tabs + ['arda', 'yagmur'].map(u => { const L = Object.entries(P[u] || {}); const done = L.filter(([, x]) => x.ok).length;
            return `<div class="card"><div class="card-h"><b>${esc(nameOf(u))}</b><small class="mut">${done}/${L.length}</small></div>
              <div class="sn-bar"><i style="width:${L.length ? done / L.length * 100 : 0}%"></i></div>
              ${L.map(([id, x]) => `<label class="sn-it ${x.ok ? 'ok' : ''}"><input type="checkbox" ${x.ok ? 'checked' : ''} ${u === ME ? `data-ok="${esc(id)}"` : 'disabled'}> <span>${esc(x.t)}</span>${u === ME ? `<button class="mini-btn" data-del="${esc(id)}">✕</button>` : ''}</label>`).join('') || '<p class="mut small">Bugün için plan yok</p>'}
              ${u === ME ? `<div class="row2"><input id="snP" maxlength="60" placeholder="ör. Matematik 2 test"><button class="btn sec" id="snPA">Ekle</button></div>` : (L.length && done === L.length ? '<p class="center">🌟 Bugünkü planını bitirdi!</p>' : `<button class="btn sec full" data-cheer="1">📣 Tezahürat gönder</button>`)}</div>`; }).join('');
          return;
        }
        body.innerHTML = tabs + todays.map(([id, x]) => `<div class="card sn-today"><div class="sn-big">🍀</div><b>Bugün sınav günü!</b><p>${esc(nameOf(x.by))} · ${esc(x.ders)}${x.time ? ' · ' + esc(x.time) : ''}</p>
            ${x.by !== ME ? `<button class="btn pink full" data-luck="${esc(id)}">${(x.luck || {})[ME] ? '💖 Şans gönderildi' : '🍀 Bol şans gönder'}</button>` : `<p class="mut small">${(x.luck || {})[PARTNER] ? '💖 ' + esc(nameOf(PARTNER)) + ' sana bol şans diledi!' : 'Başarılar! 💪'}</p>`}</div>`).join('')
          + `<div class="card"><b>➕ Sınav ekle</b><input id="snD" maxlength="40" placeholder="Ders / sınav adı"><div class="row2"><input type="date" id="snT"><input type="time" id="snH"></div><input id="snN" maxlength="80" placeholder="Not (salon, konu…)"><button class="btn pink full" id="snAdd">Ekle</button></div>`
          + (up.length ? '<div class="section-title">Yaklaşan</div>' : '') + up.map(([id, x]) => { const n = dleft(x.date);
            return `<div class="card sn-ex"><div class="sn-cd"><b>${n === 0 ? 'Bugün' : n}</b><small>${n === 0 ? '' : 'gün'}</small></div><div style="flex:1"><b>${esc(x.ders)}</b><small class="mut" style="display:block">${esc(nameOf(x.by))} · ${fmtDate(parseD(x.date))}${x.time ? ' ' + esc(x.time) : ''}${x.note ? ' · ' + esc(x.note) : ''}</small>
              ${x.by !== ME ? `<button class="mini-btn" data-luck="${esc(id)}">${(x.luck || {})[ME] ? '💖 gönderildi' : '🍀 şans'}</button>` : `<button class="mini-btn" data-rm="${esc(id)}">Sil</button>`}</div></div>`; }).join('')
          + (past.length ? '<div class="section-title">Geçmiş</div>' : '') + past.slice(0, 20).map(([id, x]) => `<div class="card sn-ex"><div class="sn-cd done">${x.res === 'iyi' ? '🎉' : x.res === 'kotu' ? '🫂' : '❔'}</div><div style="flex:1"><b>${esc(x.ders)}</b><small class="mut" style="display:block">${esc(nameOf(x.by))} · ${fmtDate(parseD(x.date))}${x.score ? ' · ' + esc(x.score) : ''}</small>
              ${x.by === ME && !x.res ? `<div class="row2"><button class="mini-btn" data-res="${esc(id)}:iyi">🎉 İyi geçti</button><button class="mini-btn" data-res="${esc(id)}:kotu">😔 Kötü geçti</button></div>` : ''}</div></div>`).join('');
        const tt = $('#snT', body); if (tt) tt.value = today;
      };
      body.onclick = e => { const t = e.target;
        const tb = t.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; draw(); return; }
        if (t.id === 'snAdd') { const ders = $('#snD', body).value.trim(), date = $('#snT', body).value; if (!ders || !date) return toast('Ders ve tarih gerekli');
          ref.child('exams').push({ by:ME, ders:ders.slice(0, 40), date, time:$('#snH', body).value || null, note:$('#snN', body).value.trim().slice(0, 80) || null, ts:TS });
          pushTo(PARTNER, { title:'📝 Sınav eklendi', body:`${nameOf(ME)}: ${ders} · ${fmtDate(parseD(date))}`, tag:'sinav', url:'./' }); toast('Eklendi'); return; }
        const lk = t.closest('[data-luck]'); if (lk) { const x = (d.exams || {})[lk.dataset.luck]; if (!x || (x.luck || {})[ME]) return;
          ref.child(`exams/${lk.dataset.luck}/luck/${ME}`).set(TS); confetti(['🍀', '💖', '✨', '⭐'], 26); vibrate([20, 40, 20]);
          pushTo(x.by, { title:'🍀 Bol şans!', body:`${nameOf(ME)} ${x.ders} sınavın için sana bol şans diliyor 💖`, tag:'sinav', url:'./' }, { force:true }); return; }
        const rm = t.closest('[data-rm]'); if (rm) { armOnce(rm, () => ref.child('exams/' + rm.dataset.rm).remove()); return; }
        const rs = t.closest('[data-res]'); if (rs) { const [id, r] = rs.dataset.res.split(':'); const sc = r === 'iyi' ? (prompt('Puan / not (isteğe bağlı)') || '').slice(0, 20) : '';
          ref.child('exams/' + id).update({ res:r, score:sc || null }); const x = d.exams[id];
          if (r === 'iyi') confetti(['🎉', '🌟', '💖'], 30);
          pushTo(PARTNER, { title:r === 'iyi' ? '🎉 Sınav iyi geçti!' : '🫂 Sınav kötü geçti', body:`${nameOf(ME)}: ${x.ders}${r === 'iyi' ? ' — kutla onu!' : ' — ona sarıl'}`, tag:'sinav', url:'./' }); return; }
        if (t.id === 'snPA') { const v = $('#snP', body).value.trim(); if (!v) return; ref.child(`plan/${today}/${ME}`).push({ t:v.slice(0, 60), ts:Date.now() }); return; }
        const dl = t.closest('[data-del]'); if (dl) { ref.child(`plan/${today}/${ME}/${dl.dataset.del}`).remove(); return; }
        if (t.closest('[data-cheer]')) { pushTo(PARTNER, { title:'📣 Hadi bakalım!', body:`${nameOf(ME)} sana tezahürat yapıyor: Planını bitirebilirsin! 💪`, tag:'sinav', url:'./' }, { force:true }); toast('📣 Gönderildi'); return; }
      };
      body.onchange = e => { const ok = e.target.closest('[data-ok]'); if (!ok) return; ref.child(`plan/${today}/${ME}/${ok.dataset.ok}/ok`).set(ok.checked || null);
        const L = Object.values(((d.plan || {})[today] || {})[ME] || {}); if (ok.checked && L.filter(x => x.ok).length + 1 >= L.length && L.length) { confetti(['🌟', '📚', '✨'], 20); pushTo(PARTNER, { title:'🌟 Plan tamam', body:`${nameOf(ME)} bugünkü ders planını bitirdi!`, tag:'sinav', url:'./' }); } };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-sinav', { open, plan:() => open('plan') });
})();


// ---- c-uyku.js ----
;// Uyku Günlüğü: "Yatıyorum" / "Uyandım" ile ikinizin uyku saatleri, kalite puanı, 7 günlük grafik, ortalama, "aynı saatte yattık" serisi
(() => {
  const dur = x => x && x.bed && x.wake && x.wake > x.bed ? (x.wake - x.bed) / 36e5 : 0;
  const hm = h => `${Math.floor(h)}s ${Math.round((h % 1) * 60)}dk`;
  const nightKey = ts => { const d = new Date(ts); if (d.getHours() < 14) d.setDate(d.getDate() - 1); return ymd(d); }; // gece 03'te yatsan da önceki günün gecesi
  function open(){
    openPage('😴 Uyku Günlüğü', (body, onClean) => {
      const ref = R('uyku'); let d = {};
      const draw = () => {
        const mine = d[ME] || {}, open_ = Object.entries(mine).find(([, x]) => x.bed && !x.wake && now() - x.bed < 20 * 36e5);
        const days = [...Array(7)].map((_, i) => nightKey(now() - (6 - i) * 864e5));
        const avg = u => { const v = Object.values(d[u] || {}).map(dur).filter(Boolean).slice(-14); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
        let streak = 0; for (let i = 0; i < 60; i++) { const k = nightKey(now() - i * 864e5), a = (d.arda || {})[k], y = (d.yagmur || {})[k]; if (a && y && a.bed && y.bed && Math.abs(a.bed - y.bed) <= 30 * 6e4) streak++; else if (i > 0) break; }
        body.innerHTML = `<div class="card center">${open_ ? `<p>🌙 ${fmtTime(open_[1].bed)}'de yattın</p><div class="uy-q">${[1, 2, 3, 4, 5].map(n => `<button data-q="${n}">${'⭐'.repeat(n)}</button>`).join('')}</div><p class="mut small">Uyandıysan uykunu puanla</p>`
            : `<button class="btn pink full" id="uyBed">🌙 Yatıyorum</button><p class="mut small">${esc(nameOf(PARTNER))}'a iyi geceler bildirimi gider</p>`}</div>
          <div class="card"><div class="card-h"><b>Son 7 gece</b><small class="mut">🔥 Aynı saatte yatma serisi: ${streak}</small></div>
            <div class="uy-chart">${days.map(k => `<div class="uy-col">${['arda', 'yagmur'].map(u => { const h = dur((d[u] || {})[k]); return `<i class="${u}" style="height:${Math.min(100, h / 10 * 100)}%" title="${h ? hm(h) : ''}"></i>`; }).join('')}<small>${['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][parseD(k).getDay()]}</small></div>`).join('')}</div>
            <div class="row2 small"><span><i class="uy-dot arda"></i>${esc(nameOf('arda'))} ort. ${avg('arda') ? hm(avg('arda')) : '—'}</span><span><i class="uy-dot yagmur"></i>${esc(nameOf('yagmur'))} ort. ${avg('yagmur') ? hm(avg('yagmur')) : '—'}</span></div></div>
          <div class="card"><b>Geceler</b>${[...new Set([...Object.keys(d.arda || {}), ...Object.keys(d.yagmur || {})])].sort().reverse().slice(0, 14).map(k => `<div class="uy-row"><b>${fmtDate(parseD(k)).replace(/ \d{4}$/, '')}</b>${['arda', 'yagmur'].map(u => { const x = (d[u] || {})[k];
            return `<span>${x ? `${fmtTime(x.bed)}${x.wake ? '→' + fmtTime(x.wake) : ' 💤'} ${x.q ? '⭐' + x.q : ''}` : '—'}</span>`; }).join('')}</div>`).join('') || '<p class="mut small">Henüz kayıt yok</p>'}
            <p class="mut small">Önerilen: 7–9 saat. Bu sayfa sağlık tavsiyesi değildir, sadece ikinizin alışkanlığını gösterir.</p></div>`;
      };
      body.onclick = e => { const t = e.target;
        if (t.id === 'uyBed') { const k = nightKey(now()); ref.child(`${ME}/${k}`).set({ bed:now() }); pushTo(PARTNER, { title:'🌙 İyi geceler', body:`${nameOf(ME)} uyumaya gidiyor 💤`, tag:'sleep', url:'./' }, { force:true }); toast('İyi uykular 🌙'); return; }
        const q = t.closest('[data-q]'); if (q) { const o = Object.entries(d[ME] || {}).find(([, x]) => x.bed && !x.wake); if (!o) return; ref.child(`${ME}/${o[0]}`).update({ wake:now(), q:+q.dataset.q });
          pushTo(PARTNER, { title:'☀️ Günaydın', body:`${nameOf(ME)} uyandı (${hm((now() - o[1].bed) / 36e5)} uyudu)`, tag:'sleep', url:'./' }); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-uyku', { open });
})();


// ---- c-yasam.js ----
;// Yaşam Paketi: ortak alışveriş listesi, ortak yapılacaklar, harcama paylaşımı (kim kime ne kadar borçlu), "Beni Tanı" bilgi kartı (beden, sevdikleri, alerjiler)
(() => {
  const TABS = [['alis', '🛒 Alışveriş'], ['yap', '📝 Yapılacak'], ['para', '💸 Harcama'], ['kart', '🪪 Beni Tanı']];
  const CARD = [['beden', '👕 Beden (üst/alt)'], ['ayak', '👟 Ayakkabı no'], ['yuzuk', '💍 Yüzük ölçüsü'], ['renk', '🎨 Sevdiği renk'], ['cicek', '💐 Sevdiği çiçek'], ['yemek', '🍝 Sevdiği yemek'],
    ['tatli', '🍰 Sevdiği tatlı'], ['icecek', '☕ Kahve/çay siparişi'], ['koku', '🌸 Sevdiği koku/parfüm'], ['alerji', '⚠️ Alerji / sevmedikleri'], ['hediye', '🎁 Hediye fikirleri'], ['not', '📌 Diğer']];
  const money = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR', { minimumFractionDigits:0, maximumFractionDigits:2 }) + ' ₺';
  function open(tab){
    tab = tab || 'alis';
    openPage('🧺 Yaşam Paketi', (body, onClean) => {
      const ref = R('yasam'); let d = {};
      const list = (k, ph) => { const L = Object.entries(d[k] || {}).sort((a, b) => (!!a[1].ok - !!b[1].ok) || a[1].ts - b[1].ts);
        return `<div class="row2"><input id="ysI" maxlength="60" placeholder="${ph}"><button class="btn pink" id="ysA">Ekle</button></div>
          ${L.map(([id, x]) => `<label class="sn-it ${x.ok ? 'ok' : ''}"><input type="checkbox" data-ok="${esc(id)}" ${x.ok ? 'checked' : ''}> <span>${esc(x.t)}${x.q ? ` <small class="mut">×${esc(x.q)}</small>` : ''} <small class="mut">· ${esc(nameOf(x.by))}</small></span><button class="mini-btn" data-del="${esc(id)}">✕</button></label>`).join('') || '<p class="mut small center">Liste boş</p>'}
          ${L.some(([, x]) => x.ok) ? '<button class="btn sec full" id="ysClr">✓ İşaretlileri temizle</button>' : ''}`; };
      const draw = () => {
        let h = `<div class="seg">${TABS.map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>`;
        if (tab === 'alis') h += list('alis', 'ör. Süt ×2');
        else if (tab === 'yap') h += list('yap', 'ör. Bilet al, faturayı öde');
        else if (tab === 'para') { const E = Object.entries(d.para || {}).sort((a, b) => b[1].ts - a[1].ts); let bal = 0; // + ise partner bana borçlu
          E.forEach(([, x]) => { const share = x.split === 'tam' ? x.n : x.n / 2; bal += x.by === ME ? share : -share; });
          h += `<div class="card center"><small class="mut">Durum</small><h3 style="margin:4px 0">${Math.abs(bal) < .01 ? '🤝 Ödeştiniz' : bal > 0 ? `${esc(nameOf(PARTNER))} sana ${money(bal)} borçlu` : `Sen ${esc(nameOf(PARTNER))}'a ${money(-bal)} borçlusun`}</h3>${Math.abs(bal) >= .01 ? '<button class="mini-btn" id="ysSettle">🤝 Ödeştik (sıfırla)</button>' : ''}</div>
            <div class="card"><input id="ysT" maxlength="40" placeholder="Ne için? (ör. Bilet)"><div class="row2"><input id="ysN" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Tutar ₺"><select id="ysS"><option value="yari">Yarı yarıya</option><option value="tam">Hepsi onun payı</option></select></div><button class="btn pink full" id="ysP">Ben ödedim — ekle</button></div>
            ${E.slice(0, 60).map(([id, x]) => `<div class="cs-it"><span>${x.settle ? '🤝 Ödeşme' : esc(x.t)} <small class="mut">· ${esc(nameOf(x.by))} · ${new Date(x.ts).toLocaleDateString('tr-TR')}${x.split === 'tam' ? ' · tamamı' : ''}</small></span><b>${x.settle ? '' : money(x.n)}</b><button class="mini-btn" data-pdel="${esc(id)}">✕</button></div>`).join('')}`; }
        else { const C = d.kart || {};
          h += ['arda', 'yagmur'].sort(u => u === ME ? 1 : -1).map(u => `<div class="card"><b>${u === ME ? '✏️ Benim kartım' : '🪪 ' + esc(nameOf(u))}</b>${CARD.map(([k, t]) => u === ME
            ? `<label class="small mut" style="display:block;margin-top:6px">${t}</label><input data-kk="${k}" maxlength="120" value="${esc((C[u] || {})[k] || '')}">`
            : ((C[u] || {})[k] ? `<div class="ys-kv"><small class="mut">${t}</small><span>${esc(C[u][k])}</span></div>` : '')).join('')}${u === ME ? '<p class="mut small">Yazdıkça kaydedilir.</p>' : (Object.keys(C[u] || {}).length ? '' : '<p class="mut small">Henüz doldurmadı</p>')}</div>`).join(''); }
        body.innerHTML = h;
      };
      body.onclick = e => { const t = e.target;
        const tb = t.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; draw(); return; }
        if (t.id === 'ysA') { const v = $('#ysI', body).value.trim(); if (!v) return; const m = v.match(/^(.*?)\s*[×x]\s*(\d+)$/i); ref.child(tab).push({ t:(m ? m[1] : v).slice(0, 60), q:m ? m[2] : null, by:ME, ts:Date.now() });
          if (tab === 'alis') pushTo(PARTNER, { title:'🛒 Alışveriş listesi', body:`${nameOf(ME)} ekledi: ${v}`, tag:'yasam', url:'./' }); return; }
        const dl = t.closest('[data-del]'); if (dl) { ref.child(tab + '/' + dl.dataset.del).remove(); return; }
        if (t.id === 'ysClr') { Object.entries(d[tab] || {}).forEach(([id, x]) => x.ok && ref.child(tab + '/' + id).remove()); return; }
        if (t.id === 'ysP') { const n = parseFloat(String($('#ysN', body).value).replace(',', '.')); if (!(n > 0)) return toast('Tutar gir');
          ref.child('para').push({ t:$('#ysT', body).value.trim().slice(0, 40) || 'Harcama', n:Math.round(n * 100) / 100, split:$('#ysS', body).value, by:ME, ts:Date.now() }); toast('Eklendi'); return; }
        if (t.id === 'ysSettle') { armOnce(t, () => { const E = Object.values(d.para || {}); let bal = 0; E.forEach(x => { const s = x.split === 'tam' ? x.n : x.n / 2; bal += x.by === ME ? s : -s; });
          ref.child('para').push({ settle:1, t:'Ödeşme', n:Math.abs(bal) * 2, split:'yari', by:bal > 0 ? PARTNER : ME, ts:Date.now() }); }); return; }
        const pd = t.closest('[data-pdel]'); if (pd) { armOnce(pd, () => ref.child('para/' + pd.dataset.pdel).remove()); return; }
      };
      body.onchange = e => { const ok = e.target.closest('[data-ok]'); if (ok) ref.child(`${tab}/${ok.dataset.ok}/ok`).set(ok.checked || null); };
      let kt; body.oninput = e => { const k = e.target.dataset.kk; if (!k) return; clearTimeout(kt); const v = e.target.value.trim().slice(0, 120); kt = setTimeout(() => ref.child(`kart/${ME}/${k}`).set(v || null), 500); };
      const cb = ref.on('value', s => { d = s.val() || {}; if (tab === 'kart' && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.kk) return; draw(); });
      onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-yasam', { open });
})();


// ---- c-yazitura.js ----
;// Ortak yazı-tura ve zar: sonucu biri atar, ikinizde aynı anda canlı görünür; geçmiş tutulur.
(() => { LILY.register('c-yazitura', { open(){
  openPage('🪙 Yazı-Tura & Zar', (body, onClean) => {
    const ref = R('yazitura'); let d = {}, lastSeen = null;
    const draw = (anim) => { const c = d.cur || {}, h = Object.values(d.hist || {}).sort((a, b) => b.ts - a.ts).slice(0, 10);
      body.innerHTML = `<input id="ytQ" maxlength="80" placeholder="Neye karar veriyoruz? (isteğe bağlı)" value="${esc(c.q || '')}"><div class="yt-res ${anim ? 'spin' : ''}">${c.kind === 'coin' ? (c.v ? '🦅<b>Yazı</b>' : '🌕<b>Tura</b>') : c.kind === 'dice' ? `<span class="dice-big">${(c.v || []).map(x => DICE_F[x]).join(' ')}</span><b>${(c.v || []).reduce((a, b) => a + b, 0)}</b>` : '<span class="mut">Hadi at!</span>'}</div>${c.by ? `<p class="mut small center">${esc(nameOf(c.by))} attı${c.q ? ' · ' + esc(c.q) : ''}</p>` : ''}
        <div class="row2"><button class="btn pink" id="ytC">🪙 Yazı-Tura</button><button class="btn sec" id="ytD">🎲 Zar</button></div><button class="btn ghost full" id="ytD2" style="margin-top:6px">🎲🎲 İki zar</button>
        <div class="section-title" style="padding:14px 2px 6px">Geçmiş</div>${h.map(x => `<div class="cs-it"><span>${x.kind === 'coin' ? (x.v ? 'Yazı' : 'Tura') : (x.v || []).join('+')}${x.q ? ' · ' + esc(x.q) : ''}</span><small class="mut">${esc(nameOf(x.by))} ${fmtTime(x.ts)}</small></div>`).join('')}`;
      const throwIt = (kind, n) => { const v = kind === 'coin' ? (Math.random() < .5 ? 1 : 0) : Array.from({ length:n }, () => 1 + Math.floor(Math.random() * 6)), o = { kind, v, by:ME, q:$('#ytQ', body).value.trim().slice(0, 80) || null, ts:TS, id:Math.random().toString(36).slice(2) }; ref.child('cur').set(o); ref.child('hist').push(o); };
      $('#ytC', body).onclick = () => throwIt('coin'); $('#ytD', body).onclick = () => throwIt('dice', 1); $('#ytD2', body).onclick = () => throwIt('dice', 2); };
    const cb = ref.on('value', s => { d = s.val() || {}; const id = (d.cur || {}).id; const anim = lastSeen !== null && id !== lastSeen; lastSeen = id || ''; draw(anim); if (anim) vibrate(30); }); onClean(() => ref.off('value', cb));
  });
} }); })();


// ---- c-yolculuk.js ----
;// c-harita modülünün parçası
(() => { const p = loadMod('c-harita'); LILY.register('c-yolculuk', { open:() => p.then(m => m.yolculuk()) }); })();

