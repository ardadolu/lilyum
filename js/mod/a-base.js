// Arcade altyapısı: tuval, rekor tablosu (ikinizin en iyi skoru), başla/bitti ekranı
(() => {
  function arc(o){
    ARCADE[o.id] = ARCADE[o.id] || [o.title, o.sub || ''];
    openPage(o.title, (body, onClean) => {
      const ref = R('arcade/' + o.id); let best = {};
      body.innerHTML = `<div class="scores" id="arcS"></div><div class="arc-wrap" data-noswipe><canvas id="arcC"></canvas><div class="arc-ov" id="arcO"></div></div>${o.below || ''}<p class="mut small center" style="margin-top:8px">${esc(o.help || '')}</p>`;
      const drawS = () => $('#arcS', body).innerHTML = ['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${best[u] || 0}</b></div>`).join('');
      const cb = ref.on('value', s => { best = s.val() || {}; drawS(); }); drawS();
      const cv = $('#arcC', body), ctx = cv.getContext('2d'), ov = $('#arcO', body), W = o.W || 320, H = o.H || 440, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = W + '/' + H; ctx.scale(dpr, dpr);
      let raf = null, alive = true, last = 0;
      const api = { W, H, ctx, cv, body, ov, best:() => best,
        over(score, msg){ api.stop(); if (score > 0) saveBest(o.id, score); ov.innerHTML = `<div><b>${esc(msg || 'Oyun bitti')}</b><span>${score}</span><button class="btn pink" id="arcR">↻ Tekrar</button></div>`; ov.classList.add('show'); $('#arcR', ov).onclick = e => { e.stopPropagation(); start(); }; },
        msg(t, btn = 'Başla'){ ov.innerHTML = `<div><b>${esc(t)}</b><button class="btn pink" id="arcGo">${esc(btn)}</button></div>`; ov.classList.add('show'); return new Promise(r => { $('#arcGo', ov).onclick = e => { e.stopPropagation(); ov.classList.remove('show'); r(); }; }); },
        loop(step){ cancelAnimationFrame(raf); last = performance.now(); const f = t => { if (!alive) return; const dt = Math.min(50, t - last) / 16.67; last = t; if (step(dt) === false) return; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); },
        stop(){ cancelAnimationFrame(raf); },
        pos(e){ const r = cv.getBoundingClientRect(); return { x:(e.clientX - r.left) / r.width * W, y:(e.clientY - r.top) / r.height * H }; },
        bg(c1, c2){ const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); },
        text(t, x, y, size = 30, col = '#fff'){ ctx.font = `800 ${size}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); },
        rr(x, y, w, h, r, col){ ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); },
        alive:() => alive, onClean };
      const start = () => { ov.classList.remove('show'); o.start(api); };
      onClean(() => { alive = false; cancelAnimationFrame(raf); ref.off('value', cb); if (o.cleanup) o.cleanup(api); });
      if (o.intro === false) start(); else api.msg(o.intro || o.title).then(() => o.start(api));
    });
  }
  LILY.register('a-base', { arc });
})();
