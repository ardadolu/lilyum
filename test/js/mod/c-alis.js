// Ortak alışkanlıklar (su, kitap, spor… ikinizin günlük işaretleri, seriler) + haftalık meydan okuma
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
