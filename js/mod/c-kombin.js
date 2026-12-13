// Kombin oylaması: 2–4 kıyafet fotoğrafı, partner birini seçer (+not); süreli; sonuç bildirimi; galeri.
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
