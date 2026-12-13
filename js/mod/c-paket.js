// Çift Aktiviteleri paketi: kart desteleri (ikiniz cevaplayın, ikiniz de yazınca açılır), fikir listeleri, randevu kiti, hedef panosu, meydan okuma serileri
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
