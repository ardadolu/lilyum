// Sınav Günü & Ders Planı: sınav listesi + geri sayım, "bol şans" gönderme, sınav günü kartı, sonuç; günlük ders planı (ikinizin listesi yan yana)
(() => {
  const dleft = d => Math.round((parseD(d) - today0()) / 864e5);
  function open(tab){
    tab = tab || 'sinav';
    openPage('📚 Sınav & Ders', (body, onClean) => {
      const ref = R('sinav'); let d = {}; const today = ymd(new Date(now()));
      const draw = () => {
        const ex = Object.entries(d.exams || {}).sort((a, b) => (a[1].date + (a[1].time || '')).localeCompare(b[1].date + (b[1].time || '')));
        const up = ex.filter(([, x]) => dleft(x.date) >= 0), past = ex.filter(([, x]) => dleft(x.date) < 0).reverse();
        const todays = up.filter(([, x]) => x.date === today);
        const tabs = `<div class="seg">${[['sinav', '📝 Sınavlar'], ['plan', '✅ Ders planı']].map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>`;
        if (tab === 'plan') {
          const P = (d.plan || {})[today] || {};
          body.innerHTML = tabs + ['arda', 'yagmur'].map(u => { const L = Object.entries(P[u] || {}); const done = L.filter(([, x]) => x.ok).length;
            return `<div class="card"><div class="card-h"><b>${esc(nameOf(u))}</b><small class="mut">${done}/${L.length}</small></div>
              <div class="sn-bar"><i style="width:${L.length ? done / L.length * 100 : 0}%"></i></div>
              ${L.map(([id, x]) => `<label class="sn-it ${x.ok ? 'ok' : ''}"><input type="checkbox" ${x.ok ? 'checked' : ''} ${u === ME ? `data-ok="${esc(id)}"` : 'disabled'}> <span>${esc(x.t)}</span>${u === ME ? `<button class="mini-btn" data-del="${esc(id)}">✕</button>` : ''}</label>`).join('') || '<p class="mut small">Bugün için plan yok</p>'}
              ${u === ME ? `<div class="row2"><input id="snP" maxlength="60" placeholder="ör. Matematik 2 test"><button class="btn sec" id="snPA">Ekle</button></div>` : (L.length && done === L.length ? '<p class="center">🌟 Bugünkü planını bitirdi!</p>' : `<button class="btn sec full" data-cheer="1">📣 Tezahürat gönder</button>`)}</div>`; }).join('');
          return;
        }
        body.innerHTML = tabs + todays.map(([id, x]) => `<div class="card sn-today"><div class="sn-big">🍀</div><b>Bugün sınav günü!</b><p>${esc(nameOf(x.by))} · ${esc(x.ders)}${x.time ? ' · ' + esc(x.time) : ''}</p>
            ${x.by !== ME ? `<button class="btn pink full" data-luck="${esc(id)}">${(x.luck || {})[ME] ? '💖 Şans gönderildi' : '🍀 Bol şans gönder'}</button>` : `<p class="mut small">${(x.luck || {})[PARTNER] ? '💖 ' + esc(nameOf(PARTNER)) + ' sana bol şans diledi!' : 'Başarılar! 💪'}</p>`}</div>`).join('')
          + `<div class="card"><b>➕ Sınav ekle</b><input id="snD" maxlength="40" placeholder="Ders / sınav adı"><div class="row2"><input type="date" id="snT"><input type="time" id="snH"></div><input id="snN" maxlength="80" placeholder="Not (salon, konu…)"><button class="btn pink full" id="snAdd">Ekle</button></div>`
          + (up.length ? '<div class="section-title">Yaklaşan</div>' : '') + up.map(([id, x]) => { const n = dleft(x.date);
            return `<div class="card sn-ex"><div class="sn-cd"><b>${n === 0 ? 'Bugün' : n}</b><small>${n === 0 ? '' : 'gün'}</small></div><div style="flex:1"><b>${esc(x.ders)}</b><small class="mut" style="display:block">${esc(nameOf(x.by))} · ${fmtDate(parseD(x.date))}${x.time ? ' ' + esc(x.time) : ''}${x.note ? ' · ' + esc(x.note) : ''}</small>
              ${x.by !== ME ? `<button class="mini-btn" data-luck="${esc(id)}">${(x.luck || {})[ME] ? '💖 gönderildi' : '🍀 şans'}</button>` : `<button class="mini-btn" data-rm="${esc(id)}">Sil</button>`}</div></div>`; }).join('')
          + (past.length ? '<div class="section-title">Geçmiş</div>' : '') + past.slice(0, 20).map(([id, x]) => `<div class="card sn-ex"><div class="sn-cd done">${x.res === 'iyi' ? '🎉' : x.res === 'kotu' ? '🫂' : '❔'}</div><div style="flex:1"><b>${esc(x.ders)}</b><small class="mut" style="display:block">${esc(nameOf(x.by))} · ${fmtDate(parseD(x.date))}${x.score ? ' · ' + esc(x.score) : ''}</small>
              ${x.by === ME && !x.res ? `<div class="row2"><button class="mini-btn" data-res="${esc(id)}:iyi">🎉 İyi geçti</button><button class="mini-btn" data-res="${esc(id)}:kotu">😔 Kötü geçti</button></div>` : ''}</div></div>`).join('');
        const tt = $('#snT', body); if (tt) tt.value = today;
      };
      body.onclick = e => { const t = e.target;
        const tb = t.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; draw(); return; }
        if (t.id === 'snAdd') { const ders = $('#snD', body).value.trim(), date = $('#snT', body).value; if (!ders || !date) return toast('Ders ve tarih gerekli');
          ref.child('exams').push({ by:ME, ders:ders.slice(0, 40), date, time:$('#snH', body).value || null, note:$('#snN', body).value.trim().slice(0, 80) || null, ts:TS });
          pushTo(PARTNER, { title:'📝 Sınav eklendi', body:`${nameOf(ME)}: ${ders} · ${fmtDate(parseD(date))}`, tag:'sinav', url:'./' }); toast('Eklendi'); return; }
        const lk = t.closest('[data-luck]'); if (lk) { const x = (d.exams || {})[lk.dataset.luck]; if (!x || (x.luck || {})[ME]) return;
          ref.child(`exams/${lk.dataset.luck}/luck/${ME}`).set(TS); confetti(['🍀', '💖', '✨', '⭐'], 26); vibrate([20, 40, 20]);
          pushTo(x.by, { title:'🍀 Bol şans!', body:`${nameOf(ME)} ${x.ders} sınavın için sana bol şans diliyor 💖`, tag:'sinav', url:'./' }, { force:true }); return; }
        const rm = t.closest('[data-rm]'); if (rm) { armOnce(rm, () => ref.child('exams/' + rm.dataset.rm).remove()); return; }
        const rs = t.closest('[data-res]'); if (rs) { const [id, r] = rs.dataset.res.split(':'); const sc = r === 'iyi' ? (prompt('Puan / not (isteğe bağlı)') || '').slice(0, 20) : '';
          ref.child('exams/' + id).update({ res:r, score:sc || null }); const x = d.exams[id];
          if (r === 'iyi') confetti(['🎉', '🌟', '💖'], 30);
          pushTo(PARTNER, { title:r === 'iyi' ? '🎉 Sınav iyi geçti!' : '🫂 Sınav kötü geçti', body:`${nameOf(ME)}: ${x.ders}${r === 'iyi' ? ' — kutla onu!' : ' — ona sarıl'}`, tag:'sinav', url:'./' }); return; }
        if (t.id === 'snPA') { const v = $('#snP', body).value.trim(); if (!v) return; ref.child(`plan/${today}/${ME}`).push({ t:v.slice(0, 60), ts:Date.now() }); return; }
        const dl = t.closest('[data-del]'); if (dl) { ref.child(`plan/${today}/${ME}/${dl.dataset.del}`).remove(); return; }
        if (t.closest('[data-cheer]')) { pushTo(PARTNER, { title:'📣 Hadi bakalım!', body:`${nameOf(ME)} sana tezahürat yapıyor: Planını bitirebilirsin! 💪`, tag:'sinav', url:'./' }, { force:true }); toast('📣 Gönderildi'); return; }
      };
      body.onchange = e => { const ok = e.target.closest('[data-ok]'); if (!ok) return; ref.child(`plan/${today}/${ME}/${ok.dataset.ok}/ok`).set(ok.checked || null);
        const L = Object.values(((d.plan || {})[today] || {})[ME] || {}); if (ok.checked && L.filter(x => x.ok).length + 1 >= L.length && L.length) { confetti(['🌟', '📚', '✨'], 20); pushTo(PARTNER, { title:'🌟 Plan tamam', body:`${nameOf(ME)} bugünkü ders planını bitirdi!`, tag:'sinav', url:'./' }); } };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-sinav', { open, plan:() => open('plan') });
})();
