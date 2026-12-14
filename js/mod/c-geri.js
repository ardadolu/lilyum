// Geri Sayımlar: istediğiniz kadar sayaç (gün/saat/dakika), ana sayfaya sabitleme; Takvim'deki etkinlikler ve özel günler de listede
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
