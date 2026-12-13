// Yarış oyunları altyapısı: aynı soru ikinizde aynı anda; ilk doğru cevap puanı alır, yanlış cevap o soruda seni kilitler.
(() => {
  function race(o){
    const R0 = o.rounds || 10;
    const init = () => ({ v:1, turn:'arda', n:0, q:null, pts:{ arda:0, yagmur:0 }, lock:{}, solved:null });
    let timer = null;
    tbGame({ id:o.id, title:o.title, init, turnBased:false, rules:o.rules, cls:'race',
      status:d => d.winner || d.draw ? null : { t:d.q ? `Soru ${d.n}/${R0} · ${nameOf('arda')} ${(d.pts || {}).arda || 0} – ${(d.pts || {}).yagmur || 0} ${nameOf('yagmur')}` : 'Hazır olunca başlat', c:'' },
      cleanup(){ clearTimeout(timer); },
      render(ctx, d){
        const q = d.q, lock = d.lock || {};
        const next = () => ctx.act(cur => { if (cur.q && !cur.solved && !(cur.lock && cur.lock.arda && cur.lock.yagmur)) return false; if (cur.n >= R0) { const a = cur.pts.arda || 0, y = cur.pts.yagmur || 0; if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; return; }
          cur.n = (cur.n || 0) + 1; cur.q = o.gen(cur.n); cur.lock = {}; cur.solved = null; cur.t = Date.now(); }, { any:true });
        if (!q) { ctx.el.innerHTML = `<p class="center mut" style="margin:24px 0">${esc(o.intro || 'İkiniz de bu ekranda olunca başlayın.')}</p><button class="btn pink full" id="rcGo">▶ Başlat</button>`; $('#rcGo', ctx.el).onclick = next; return; }
        const done = d.solved || (lock.arda && lock.yagmur);
        ctx.el.innerHTML = `<div class="qbig">${q.html || esc(q.q)}</div>${q.hint ? `<p class="mut small center">${esc(q.hint)}</p>` : ''}
          ${q.opts ? `<div class="opts">${q.opts.map((x, i) => `<button data-o="${i}" class="${done && i === q.a ? 'ok' : ''} ${lock[ME] === String(i) ? 'no' : ''}" ${lock[ME] || done ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div>`
            : `<div class="row2"><input id="rcIn" autocomplete="off" autocapitalize="none" placeholder="Cevabın" ${lock[ME] || done ? 'disabled' : ''} inputmode="${q.num ? 'numeric' : 'text'}"><button class="btn pink" id="rcSend" ${lock[ME] || done ? 'disabled' : ''}>Gönder</button></div>`}
          <p class="center small" style="margin-top:10px">${d.solved ? `✅ ${nameOf(d.solved)} bildi${q.show ? ': <b>' + esc(q.show) + '</b>' : ''}` : done ? `İkiniz de bilemediniz${q.show ? ': <b>' + esc(q.show) + '</b>' : ''}` : lock[ME] ? 'Yanlış — rakibini bekle' : ''}</p>`;
        const answer = v => ctx.act(cur => { if (!cur.q || cur.solved || (cur.lock || {})[ME]) return false; cur.lock = cur.lock || {};
          if (o.check(cur.q, v)) { cur.solved = ME; cur.pts[ME] = (cur.pts[ME] || 0) + 1; } else cur.lock[ME] = String(v); }, { any:true }).then(okk => { const v2 = ctx.d; if (okk && v2 && v2.solved === ME) { vibrate(20); } });
        ctx.el.onclick = e => { const b = e.target.closest('[data-o]'); if (b) answer(+b.dataset.o); if (e.target.closest('#rcSend')) { const v = $('#rcIn', ctx.el).value.trim(); if (v) answer(v); } };
        const inp = $('#rcIn', ctx.el); if (inp && !inp.disabled) { inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const v = inp.value.trim(); if (v) answer(v); } }; setTimeout(() => inp.focus(), 50); }
        clearTimeout(timer); if (done) timer = setTimeout(next, 1800);
      }
    });
  }
  const trN = s => String(s).toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
  LILY.register('g-yaris', { race, trN });
})();
