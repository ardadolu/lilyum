// Kutlama Merkezi: yaklaşan kutlamalar (ay dönümü, 100'lük günler, doğum günleri, yıl dönümü, özel sayılar), kutlama kartı gönderme (açınca tam ekran konfeti), arşiv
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
