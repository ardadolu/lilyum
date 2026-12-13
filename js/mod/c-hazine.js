// Hazine Avı: zincirli ipuçları (metin, fotoğraf, şarkı, konum). Cevap doğrulanınca sıradaki açılır (cevap düz metin değil, özet olarak saklanır). İpucu isteme hakkı; son durakta gizli mesaj ya da hediye kutusu.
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
