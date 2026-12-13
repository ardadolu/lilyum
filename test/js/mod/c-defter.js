// Defterlerimiz: ortak not defteri, Biz Sözlüğü, Söz Defteri, Şiir ve Söz Defteri, Ortak Hikâye (sırayla birer cümle)
(() => {
  const BOOKS = { not:['📝', 'Ortak Not Defteri', 'Alışveriş, plan, fikir… ikiniz de yazıp düzenleyin'], sozluk:['📖', 'Biz Sözlüğü', 'Sadece ikinizin bildiği kelimeler ve anlamları'], soz:['🤞', 'Söz Defteri', 'Birbirinize verdiğiniz sözler'], siir:['🪶', 'Şiir ve Söz Defteri', 'Kendi yazdığınız şiir ve cümleler'], hikaye:['📚', 'Ortak Hikâye', 'Sırayla birer cümle ekleyerek hikâye yazın'] };
  function hub(){ openPage('📓 Defterlerimiz', body => { body.innerHTML = `<div class="games-grid">${Object.entries(BOOKS).map(([k, [e, t, s]]) => `<button class="game-tile" data-b="${k}"><span class="gi">${e}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>`; body.onclick = e => { const x = e.target.closest('[data-b]'); if (x) book(x.dataset.b); }; }); }
  function book(k){
    const [e, t, s] = BOOKS[k];
    openPage(e + ' ' + t, (body, onClean) => {
      const ref = R('defter/' + k); let d = {};
      const draw = () => { const items = Object.entries(d.items || {}).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
        if (k === 'hikaye') { const lastBy = items.length ? items[items.length - 1][1].by : null, my = lastBy !== ME;
          body.innerHTML = `<p class="mut small">${s}</p><div class="hk">${items.map(([, x]) => `<span class="hk-${x.by}">${esc(x.t)} </span>`).join('') || '<span class="mut">Bir zamanlar…</span>'}</div>${my ? '<div class="row2"><input id="dfIn" maxlength="200" placeholder="Sıradaki cümle"><button class="btn pink" id="dfAdd">Ekle</button></div>' : `<p class="center mut">Sıra ${esc(nameOf(PARTNER))}'da</p>`}${items.length ? '<button class="btn ghost full" id="dfNew" style="margin-top:8px">Yeni hikâyeye başla (bu hikâye arşive)</button>' : ''}${Object.keys(d.arsiv || {}).length ? `<div class="section-title" style="padding:12px 2px 6px">Eski hikâyeler</div>${Object.values(d.arsiv || {}).map(a => `<details class="card"><summary>${esc(fmtDate(new Date(a.ts)))}</summary><p>${esc(a.t)}</p></details>`).join('')}` : ''}`; }
        else body.innerHTML = `<p class="mut small">${s}</p>${k === 'sozluk' ? '<div class="stack"><input id="dfK" maxlength="40" placeholder="Kelime"><input id="dfIn" maxlength="200" placeholder="Anlamı / hikâyesi"></div><button class="btn pink full" id="dfAdd" style="margin-top:6px">Ekle</button>' : `<div class="row2"><textarea id="dfIn" rows="${k === 'siir' ? 4 : 2}" maxlength="${k === 'siir' ? 1500 : 300}" placeholder="${k === 'soz' ? 'Söz veriyorum ki…' : k === 'siir' ? 'Şiirin…' : 'Yeni not'}"></textarea></div><button class="btn pink full" id="dfAdd" style="margin-top:6px">Ekle</button>`}
          <div class="df-list">${items.slice().reverse().map(([id, x]) => `<div class="df-it ${x.done ? 'done' : ''}">${k === 'not' || k === 'soz' ? `<button class="df-ck" data-ck="${esc(id)}">${x.done ? '✅' : '⬜'}</button>` : ''}<div>${x.k ? `<b>${esc(x.k)}</b> — ` : ''}<span style="white-space:pre-line">${esc(x.t)}</span><small class="mut">${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))}${x.done && k === 'soz' ? ' · tutuldu 💞' : ''}</small></div><button class="mini-btn" data-rm="${esc(id)}">✕</button></div>`).join('') || '<p class="mut center">Henüz boş</p>'}</div>`;
        const add = () => { const v = $('#dfIn', body).value.trim(), kk = $('#dfK', body); if (!v || (kk && !kk.value.trim())) return; ref.child('items').push({ t:v, k:kk ? kk.value.trim() : null, by:ME, ts:TS }); if (k === 'hikaye') pushTo(PARTNER, { title:'📚 Ortak Hikâye', body:`${nameOf(ME)} bir cümle ekledi, sıra sende`, tag:'cift', url:'./' }); };
        const a = $('#dfAdd', body); if (a) a.onclick = add;
        const nw = $('#dfNew', body); if (nw) armConfirm(nw, () => { const t2 = items.map(([, x]) => x.t).join(' '); ref.child('arsiv').push({ t:t2, ts:TS }); ref.child('items').remove(); }); };
      body.onclick = e2 => { const ck = e2.target.closest('[data-ck]'); if (ck) { const x = (d.items || {})[ck.dataset.ck]; ref.child(`items/${ck.dataset.ck}/done`).set(x && x.done ? null : TS); }
        const rm = e2.target.closest('[data-rm]'); if (rm) { if (rm.dataset.armed) ref.child('items/' + rm.dataset.rm).remove(); else { rm.dataset.armed = 1; rm.textContent = 'Sil?'; } } };
      const cb = ref.on('value', s2 => { d = s2.val() || {}; const f = document.activeElement && document.activeElement.id; if (f === 'dfIn' || f === 'dfK') return; draw(); }); onClean(() => ref.off('value', cb));
    }, { back:hub });
  }
  LILY.register('c-defter', { open:hub });
})();
