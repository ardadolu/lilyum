// 3.5 — Akımlardan esinlenenler: Banyo Edilen Fotoğraflar (Dispo), Canlı Kare (Locket), RealMoji, Haftanın Fotoğraf Dökümü,
// Bizim Yılımız (Wrapped), Fotoğraf Slaytı (CapCut tarzı), Döngü Takvimi (sadece Yağmur yönetir), Durum (Yola çıktım / Vardım / Dinliyorum).
(() => {
  const N = u => esc(nameOf(u));
  const ping = (t, b, f) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, f ? { force:true } : {});
  const next9 = ts => { const d = new Date(ts); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.getTime(); };

  // ---- Dispo: çektiğin foto ertesi sabah 09:00'da "banyo" olur ----
  function dispo(){ openPage('📷 Banyo Edilen Fotoğraflar', (body, onClean) => { const ref = R('dispo'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), ready = L.filter(([, x]) => now() >= x.dev), wait = L.filter(([, x]) => now() < x.dev);
      body.innerHTML = `<p class="mut small center">Eski film kamerası gibi: çektiğin kare hemen görünmez, ertesi sabah 09.00'da ikinize birden banyo edilmiş olarak açılır.</p>
        <label class="btn pink full">📷 Çek / seç<input type="file" accept="image/*" capture="environment" id="dpF" hidden></label>
        ${wait.length ? `<div class="card center">🎞️ Banyoda ${wait.length} kare · yarın 09.00</div>` : ''}<div class="dp-grid">${ready.map(([, x]) => `<div class="dp-it"><img src="${esc(cldThumb(x.u, 500))}" data-big="${esc(x.u)}" alt=""><small>${N(x.by)} · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small></div>`).join('')}</div>`; };
    body.onclick = e => { const b = e.target.closest('[data-big]'); if (b) showImg(b.dataset.big); };
    body.onchange = async e => { if (e.target.id !== 'dpF' || !e.target.files[0]) return; toast('🎞️ Banyoya gönderiliyor…', 20000);
      try { const f = await shrinkImage(e.target.files[0]); const u = await cloudUpload(f); const film = u.replace('/upload/', '/upload/e_vignette:30,e_sepia:25/'); ref.push({ by:ME, u:film, ts:Date.now(), dev:next9(Date.now()) }); toast('🎞️ Yarın 09.00\'da banyo edilecek'); ping('📷 Film çekildi', 'Yarın sabah banyo edilecek 🎞️'); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.limitToLast(60).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ---- Locket: Canlı Kare (ana sayfanın en üstünde son anlık foto) ----
  function kare(){ openPage('🟦 Canlı Kare', (body, onClean) => { const ref = R('kare'); let d = {};
    const draw = () => { const x = d.cur; body.innerHTML = `<p class="mut small center">Attığın kare ${N(PARTNER)}'ın ana sayfasının en üstünde büyük görünür. Tek dokunuşla cevap verilir.</p>
      ${x ? `<div class="lk-big"><img src="${esc(cldThumb(x.u, 900))}" alt=""><span>${N(x.by)} · ${fmtTime(x.ts)}</span></div>` : ''}<label class="btn pink full">📸 Canlı kare gönder<input type="file" accept="image/*" capture="user" id="lkF" hidden></label>`; };
    body.onchange = async e => { if (e.target.id !== 'lkF' || !e.target.files[0]) return; try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); await ref.child('cur').set({ u, by:ME, ts:Date.now() }); ping('🟦 Canlı kare', `${nameOf(ME)} sana bir kare gönderdi`, true); toast('Gönderildi'); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ---- RealMoji: mesaja yüz ifadeni çekip tepki bırak ----
  function realmoji(key){ const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'user';
    inp.onchange = async () => { const f = inp.files[0]; if (!f) return; toast('📸 RealMoji…', 10000);
      try { const u = await cloudUpload(await shrinkImage(f)); const sq = u.replace('/upload/', '/upload/c_thumb,g_face,w_160,h_160,r_max/'); await R(`rmoji/${key}/${ME}`).set({ u:sq, ts:Date.now() }); toast('😊 RealMoji bırakıldı'); } catch(e) { toast('Yüklenemedi'); } };
    inp.click(); }

  // ---- Haftanın Fotoğraf Dökümü ----
  function dokum(){ openPage('🗂️ Haftanın Fotoğraf Dökümü', body => {
    const wk0 = now() - 7 * 864e5; const L = (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => m.ts > wk0 && (m.img || m.gifUrl) && !m.once).slice(-30);
    body.innerHTML = L.length ? `<p class="mut small center">Son 7 günde paylaştığınız ${L.length} kare — kaydır 👉</p><div class="pd-car">${L.map(m => `<div class="pd-it"><img src="${esc(cldThumb(m.img || m.gifUrl, 900))}" data-big="${esc(m.img || m.gifUrl)}" alt=""><small>${N(m.sender)} · ${new Date(m.ts).toLocaleDateString('tr-TR', { weekday:'long' })}</small></div>`).join('')}</div>` : '<p class="center mut">Bu hafta fotoğraf paylaşılmamış 📷</p>';
    body.onclick = e => { const b = e.target.closest('[data-big]'); if (b) showImg(b.dataset.big); }; }); }

  // ---- Bizim Yılımız (Wrapped) ----
  async function yil(){ let st = null; try { st = await (await loadMod('c-seviye')).stats(); } catch(e) {}
    const y = new Date(now()).getFullYear(), M = (typeof MSGS !== 'undefined' ? MSGS : []).filter(m => new Date(m.ts).getFullYear() === y && m.type !== 'system');
    const by = u => M.filter(m => m.sender === u).length, days = {}; M.forEach(m => { const k = ymd(new Date(m.ts)); days[k] = (days[k] || 0) + 1; });
    const topDay = Object.entries(days).sort((a, b) => b[1] - a[1])[0]; const hours = Array(24).fill(0); M.forEach(m => hours[new Date(m.ts).getHours()]++); const topH = hours.indexOf(Math.max(...hours));
    const words = {}; M.forEach(m => String(m.text || '').toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/).filter(w => w.length > 3 && !['için', 'bence', 'şimdi', 'sonra', 'çünkü', 'zaten', 'bugün', 'yarın', 'evet', 'hayır', 'tamam', 'neden', 'nasıl', 'olsun', 'benim', 'senin'].includes(w)).forEach(w => words[w] = (words[w] || 0) + 1));
    const topW = Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 5), em = {}; M.forEach(m => (String(m.text || '').match(/\p{Extended_Pictographic}/gu) || []).forEach(e => em[e] = (em[e] || 0) + 1)); const topE = Object.entries(em).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const slides = [['🎉', `${y}: Bizim Yılımız`, 'Kaydır ve hatırla 💞'], ['💬', `${M.length.toLocaleString('tr-TR')} mesaj`, `${N('arda')} ${by('arda').toLocaleString('tr-TR')} · ${N('yagmur')} ${by('yagmur').toLocaleString('tr-TR')}`],
      ['📅', 'En çok konuştuğunuz gün', topDay ? `${new Date(topDay[0]).toLocaleDateString('tr-TR', { day:'numeric', month:'long' })} — ${topDay[1]} mesaj` : '—'], ['🕐', 'En sevdiğiniz saat', `${String(topH).padStart(2, '0')}:00 civarı`],
      ['🔤', 'En çok kullandığınız kelimeler', topW.map(([w, n]) => `${esc(w)} (${n})`).join(' · ') || '—'], ['😍', 'En sevdiğiniz emojiler', topE.map(([e]) => e).join(' ') || '—'],
      ['🏆', 'Oyunlar', st ? `${st.wins} galibiyet · ${st.harv} hasat · ${st.stamp} keşif damgası` : '—'], ['📸', 'Hikâyeler', st ? `${st.story} hikâye paylaştınız` : '—'], ['💞', 'Seneye daha çok!', 'Bu yıl birlikte harikaydınız 🫶']];
    openPage('🎁 Bizim Yılımız', (body, onClean) => { let i = 0; const show = () => { const s = slides[i]; body.innerHTML = `<div class="wr-slide wr-${i % 4}" id="wrS"><div class="wr-e">${s[0]}</div><h2>${s[1]}</h2><p>${s[2]}</p><div class="wr-dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></div><p class="mut small center">Dokun: ileri · Sola dokun: geri</p>`; };
      show(); body.onclick = e => { const r = body.getBoundingClientRect(); i = e.clientX - r.left < r.width / 3 ? Math.max(0, i - 1) : Math.min(slides.length - 1, i + 1); if (i === slides.length - 1) confetti(['💞', '🎉'], 30); show(); }; }); }

  // ---- Fotoğraf Slaytı (CapCut tarzı): seç, müzikli, geçişli, otomatik oynar ----
  function slayt(){ openPage('🎬 Fotoğraf Slaytı', (body, onClean) => { let pics = [], i = 0, iv = null, song = null;
    const run = () => { clearInterval(iv); const v = $('#slV', body); if (!v || !pics.length) return; i = 0; const step = () => { v.innerHTML = `<img src="${pics[i % pics.length]}" class="sl-kb" alt="">`; i++; }; step(); iv = setInterval(step, 2600); if (song) musToggle('slayt', song); };
    body.innerHTML = `<p class="mut small center">5–20 fotoğraf seç, bir şarkı ekle; Ken Burns efektiyle oynar. Ekran kaydıyla video yapabilirsin.</p><div class="sl-view" id="slV"></div>
      <label class="btn sec full">🖼️ Fotoğrafları seç<input type="file" accept="image/*" multiple id="slF" hidden></label><div class="row2"><input id="slQ" placeholder="Şarkı ara (isteğe bağlı)"><button class="btn sec" id="slS">🎵</button></div><button class="btn pink full" id="slGo">▶ Oynat</button>`;
    body.onchange = e => { if (e.target.id !== 'slF') return; pics.forEach(u => URL.revokeObjectURL(u)); pics = [...e.target.files].slice(0, 20).map(f => URL.createObjectURL(f)); toast(`${pics.length} fotoğraf`); };
    body.onclick = async e => { if (e.target.id === 'slGo') run(); if (e.target.id === 'slS') { try { const r = (await itunesSearch($('#slQ', body).value)).find(x => x.previewUrl); if (r) { song = r.previewUrl; toast('🎵 ' + r.trackName); } } catch(err) { toast('Bulunamadı'); } } };
    onClean(() => { clearInterval(iv); pics.forEach(u => URL.revokeObjectURL(u)); try { musToggle('slayt', null); } catch(e) {} }); }); }

  // ---- Döngü Takvimi: sadece Yağmur girer; isterse Arda'ya nazik hatırlatma paylaşır ----
  function dongu(){ openPage('🌸 Döngü Takvimi', (body, onClean) => { const ref = R('dongu'); let d = {};
    const draw = () => { const owner = 'yagmur', L = Object.keys(d.starts || {}).sort(), last = L[L.length - 1], len = +(d.len || 28), per = +(d.per || 5);
      const nextS = last ? new Date(parseD(last).getTime() + len * 864e5) : null, inPer = last && dDiff(parseD(last), today0()) < per && dDiff(parseD(last), today0()) >= 0, daysTo = nextS ? dDiff(today0(), nextS) : null;
      if (ME !== owner && !d.share) { body.innerHTML = `<p class="center mut">Bu alan ${N(owner)}'a özel 🌸 İsterse sana nazik hatırlatmalar paylaşabilir.</p>`; return; }
      body.innerHTML = ME === owner ? `<p class="mut small center">Sadece sen girersin. "Paylaş" açıksa ${N('arda')} yalnızca "bu günlerde biraz daha nazik ol 💗" gibi bir hatırlatma görür, tarihleri görmez.</p>
        <div class="card center">${inPer ? '<b>🌸 Dönemdesin</b><p class="small">Kendine iyi bak, sıcak su torbası ve çikolata zamanı 🍫</p>' : nextS ? `<b>Sonraki tahmini başlangıç</b><div class="y-big">${Math.max(0, daysTo)}</div><small class="mut">gün sonra</small>` : '<b>Henüz kayıt yok</b>'}</div>
        <button class="btn pink full" id="dgS">🌸 Bugün başladı</button><div class="row2"><label class="small">Döngü <input id="dgL" type="number" value="${len}" style="width:70px"> gün</label><label class="small">Süre <input id="dgP" type="number" value="${per}" style="width:60px"> gün</label></div>
        <label class="sw-row"><span>${N('arda')}'ya nazik hatırlatma paylaş</span><input type="checkbox" id="dgSh" ${d.share ? 'checked' : ''}></label><div class="small mut">${L.slice(-6).reverse().map(x => fmtDate(parseD(x))).join(' · ')}</div>`
        : `<div class="card center">${inPer ? `<b>💗 Bu günlerde ${N(owner)}'a biraz daha nazik ol</b><p class="small">Sıcak bir mesaj, sevdiği bir atıştırmalık, uzun bir görüntülü sohbet iyi gelebilir.</p>` : daysTo !== null && daysTo <= 3 && daysTo >= 0 ? `<b>💗 Birkaç gün içinde ${N(owner)} biraz yorgun hissedebilir</b><p class="small">Ekstra ilgi zamanı 🫶</p>` : `<b>🌸 Her şey yolunda</b>`}</div>`; };
    body.onclick = e => { if (e.target.id === 'dgS') { ref.child('starts/' + ymd(new Date(now()))).set(true); toast('🌸 Kaydedildi'); } };
    body.onchange = e => { if (e.target.id === 'dgL') ref.child('len').set(+e.target.value || 28); if (e.target.id === 'dgP') ref.child('per').set(+e.target.value || 5); if (e.target.id === 'dgSh') ref.child('share').set(e.target.checked || null); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  // ---- Durum: Yola çıktım / Vardım / Şu an dinliyorum ----
  function durum(){ openPage('📍 Durumum', (body, onClean) => { const ref = R('durum'); let d = {};
    const Q = [['yol', '🚗 Yola çıktım'], ['vardim', '🏠 Vardım'], ['okul', '📚 Derste/İşte'], ['uyku', '😴 Uyuyorum'], ['yemek', '🍽️ Yemekteyim'], ['spor', '🏃 Spordayım'], ['dizi', '📺 Dizi izliyorum'], ['musait', '💬 Müsaitim']];
    const draw = () => { body.innerHTML = `${['arda', 'yagmur'].map(u => { const x = d[u] || {}; return `<div class="card"><div class="card-h"><b>${N(u)}</b><small class="mut">${x.ts ? fmtTime(x.ts) : ''}</small></div><div>${esc(x.s || '—')}</div>${x.song ? `<div class="pf-song">🎵 <span>${esc(x.song)}</span></div>` : ''}</div>`; }).join('')}
      <div class="opts">${Q.map(([k, t]) => `<button class="chip" data-q="${k}">${t}</button>`).join('')}</div><div class="row2"><input id="drSong" placeholder="🎵 Şu an dinlediğin şarkı"><button class="btn sec" id="drS">Paylaş</button></div>`; };
    body.onclick = async e => { const q = e.target.closest('[data-q]'); if (q) { const t = Q.find(x => x[0] === q.dataset.q)[1]; ref.child(ME).update({ s:t, ts:Date.now() }); if (['yol', 'vardim'].includes(q.dataset.q)) ping(t, `${nameOf(ME)}: ${t}`, true); toast(t); }
      if (e.target.id === 'drS') { const v = $('#drSong', body).value.trim(); if (!v) return; let song = v; try { const r = (await itunesSearch(v))[0]; if (r) song = `${r.trackName} – ${r.artistName}`; } catch(err) {} ref.child(ME).update({ song, songTs:Date.now() }); } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'drSong' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  LILY.register('y-trend', { dispo, kare, realmoji, dokum, yil, slayt, dongu, durum });
})();
