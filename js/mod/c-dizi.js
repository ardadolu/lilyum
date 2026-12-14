// Dizi Takibi: ortak liste (sezon/bölüm, sıradaki, izlendi, puan; kapak TVMaze/iTunes'tan, anahtarsız), 3-2-1 senkron oynat (sunucu saatine göre), duraklat/devam sinyali, "şu dakikadayım", izlerken sohbet.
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
