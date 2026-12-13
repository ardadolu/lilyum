// Buluşma: buluşma programı (saat saat plan), buluşma bileti (paylaşılabilir görsel), geri sayım takvimi (her gün bir kutu açılır), buluşma sonrası anı kartı.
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
