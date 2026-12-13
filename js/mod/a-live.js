// Canlı ikili arcade altyapısı: hazır olma odası, ev sahibi (Arda) oyunu yönetir, diğer cihaz çizer. Veri: arcadeLive/<oyun>
(() => {
  let OFF = 0; try { db.ref('.info/serverTimeOffset').on('value', s => { OFF = +s.val() || 0; }); } catch(e) {}
  const snow = () => Date.now() + OFF;
  function live(o){
    ARCADE[o.id] = ARCADE[o.id] || [o.title, o.sub || ''];
    openPage(o.title, (body, onClean) => {
      const ref = R('arcadeLive/' + o.id), host = 'arda', isHost = ME === host;
      body.innerHTML = `<div class="scores" id="lvS"></div><div class="status-pill" id="lvP">Hazır olunca başlayın</div><div class="arc-wrap" data-noswipe><canvas id="lvC"></canvas><div class="arc-ov show" id="lvO"></div></div><p class="mut small center" style="margin-top:8px">${esc(o.help || '')}</p>`;
      const W = o.W || 320, H = o.H || 440, cv = $('#lvC', body), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), ov = $('#lvO', body);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = W + '/' + H; ctx.scale(dpr, dpr);
      let st = {}, raf = null, alive = true, wins = {};
      const wref = R('arcade/' + o.id), wcb = wref.on('value', s => { wins = s.val() || {}; $('#lvS', body).innerHTML = ['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${wins[u] || 0}</b></div>`).join(''); });
      const api = { W, H, ctx, cv, isHost, snow, ref, body,
        get st(){ return st; }, set:(k, v) => ref.child(k).set(v), upd:v => ref.update(v),
        pos(e){ const r = cv.getBoundingClientRect(); return { x:(e.clientX - r.left) / r.width * W, y:(e.clientY - r.top) / r.height * H }; },
        bg(c1, c2){ const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
        text(t, x, y, size = 28, col = '#fff'){ ctx.font = `800 ${size}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); },
        rr(x, y, w, h, r, col){ ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); },
        finish(w){ if (!isHost) return; ref.update({ phase:'over', winner:w || null, ready:null }); if (w) R(`arcade/${o.id}/${w}`).transaction(c => (+c || 0) + 1); }
      };
      const lobby = () => { const rd = st.ready || {}, me = rd[ME] && snow() - rd[ME] < 60000, him = rd[PARTNER] && snow() - rd[PARTNER] < 60000;
        ov.innerHTML = `<div>${st.phase === 'over' ? `<b>${st.winner ? (st.winner === ME ? '🏆 Kazandın!' : esc(nameOf(st.winner)) + ' kazandı') : 'Berabere'}</b>` : `<b>${esc(o.title)}</b>`}
          <span style="font-size:15px">${me ? '✅ Sen hazırsın' : ''}${me && him ? ' · ' : ''}${him ? '✅ ' + esc(nameOf(PARTNER)) + ' hazır' : (me ? ' · ' + esc(nameOf(PARTNER)) + ' bekleniyor' : '')}</span>
          ${me ? '' : '<button class="btn pink" id="lvR">Hazırım</button>'}${me && !him ? '<button class="btn sec" id="lvI">📣 Çağır</button>' : ''}</div>`; ov.classList.add('show');
        const r = $('#lvR', ov); if (r) r.onclick = () => ref.child('ready/' + ME).set(snow());
        const i = $('#lvI', ov); if (i) i.onclick = () => { pushTo(PARTNER, { title:o.title, body:`${nameOf(ME)} seni oyuna çağırıyor 🎮`, tag:'game', url:'./' }, { force:true }); toast('📣 Çağrıldı'); };
        if (me && him && isHost) { const init = o.init(); ref.update(Object.assign({ phase:'play', t0:snow(), winner:null, ready:null }, init)); } };
      const cb = ref.on('value', s => { st = s.val() || {}; if (st.phase === 'play') { ov.classList.remove('show'); $('#lvP', body).textContent = o.pill ? o.pill(st) : 'Oyun sürüyor'; } else { $('#lvP', body).textContent = 'Hazır olunca başlayın'; lobby(); } if (o.onState) o.onState(api, st); });
      let last = performance.now();
      const frame = t => { if (!alive) return; const dt = Math.min(50, t - last) / 16.67; last = t; o.frame(api, st, dt); raf = requestAnimationFrame(frame); };
      raf = requestAnimationFrame(frame);
      if (o.mount) o.mount(api);
      onClean(() => { alive = false; cancelAnimationFrame(raf); ref.off('value', cb); wref.off('value', wcb); ref.child('ready/' + ME).remove(); if (o.cleanup) o.cleanup(api); });
    });
  }
  LILY.register('a-live', { live, snow });
})();
