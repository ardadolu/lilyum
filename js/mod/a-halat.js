// Halat Çekme (canlı): olabildiğince hızlı dokun! Halat kendi tarafına 30 birim geldiğinde kazanırsın.
(() => { LILY.register('a-halat', { open:async () => { const { live } = await loadMod('a-live');
  let mine = 0, sendT = null, hostT = null;
  live({ id:'halat', title:'🪢 Halat Çekme', help:'Ekrana olabildiğince hızlı dokun. Halat senin tarafına 30 çekilince kazanırsın.', W:320, H:360,
    init:() => ({ taps:{ arda:0, yagmur:0 } }),
    pill:st => `${nameOf('arda')} ${((st.taps || {}).arda || 0)} – ${((st.taps || {}).yagmur || 0)} ${nameOf('yagmur')}`,
    mount(a){ mine = 0; a.cv.onpointerdown = () => { if (a.st.phase !== 'play') return; mine++; vibrate(4); };
      sendT = setInterval(() => { if (a.st.phase === 'play') { const cur = ((a.st.taps || {})[ME] || 0); if (mine > cur) a.set('taps/' + ME, mine); } else mine = 0; }, 120);
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const t = st.taps || {}, d = (t.arda || 0) - (t.yagmur || 0); if (d >= 30) a.finish('arda'); else if (d <= -30) a.finish('yagmur'); }, 100);
    },
    frame(a, st){ const { W, H, ctx } = a; a.bg('#8fd3ff', '#e8f6ff'); ctx.fillStyle = '#7ccf6b'; ctx.fillRect(0, H * .62, W, H);
      const t = st.taps || {}, mineT = Math.max(mine, t[ME] || 0), other = t[PARTNER] || 0; const d = (ME === 'arda' ? mineT - other : other - mineT); // + ise Arda tarafına (sol)
      const off = Math.max(-30, Math.min(30, d)) / 30 * (W * .32); const cx = W / 2 - off;
      ctx.fillStyle = '#c8102e'; ctx.fillRect(W / 2 - 2, H * .35, 4, H * .3); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(20, H * .5); ctx.lineTo(W - 20, H * .5); ctx.stroke();
      ctx.fillStyle = '#e5484d'; ctx.fillRect(cx - 5, H * .5 - 16, 10, 32);
      ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💪', 40 - off * .3, H * .5 - 34); ctx.fillText('💪', W - 40 - off * .3, H * .5 - 34);
      a.text(nameOf('arda'), 60, H * .78, 16, '#1b4332'); a.text(nameOf('yagmur'), W - 60, H * .78, 16, '#1b4332');
      if (st.phase === 'play') a.text('DOKUN! DOKUN!', W / 2, 40, 24, '#c8102e'); },
    cleanup(){ clearInterval(sendT); clearInterval(hostT); } }); } }); })();
