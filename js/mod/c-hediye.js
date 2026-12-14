// Dijital hediye kutusu: fotoğraf, video, ses, şarkı ve not tek kutuda; renk/kurdele; seçilen anda açılır (kurdeleyi çek → kapak kalkar → içindekiler tek tek). Açılınca hediye verene bildirim.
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
