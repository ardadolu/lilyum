// Canlı Araba Yarışı: ikiniz aynı pisti (aynı engeller) sürersiniz; çarpınca yavaşlarsınız. 3000 m'yi ilk bitiren kazanır. Rakibin ilerlemesi üstte görünür.
(() => { LILY.register('a-yaris', { open:async () => { const { live } = await loadMod('a-live');
  const FIN = 3000; let loc = null, sendT = null, hostT = null;
  live({ id:'yaris', title:'🏁 Canlı Araba Yarışı', help:'Soluna/sağına dokunarak şerit değiştir. Çarpınca 1,5 sn yavaşlarsın. 3000 m\'yi ilk geçen kazanır.', W:320, H:480,
    init:() => ({ seed:Math.floor(Math.random() * 1e9), pos:{ arda:0, yagmur:0 }, fin:null }),
    pill:st => `🏁 ${nameOf('arda')} ${Math.round(((st.pos || {}).arda || 0))} m · ${nameOf('yagmur')} ${Math.round(((st.pos || {}).yagmur || 0))} m`,
    mount(a){ loc = { lane:1, x:a.W / 2, dist:0, slow:0, seed:null, objs:[], done:false };
      a.cv.onpointerdown = e => { if (a.st.phase !== 'play') return; const p = a.pos(e); loc.lane = Math.max(0, Math.min(2, loc.lane + (p.x < a.W / 2 ? -1 : 1))); vibrate(5); };
      sendT = setInterval(() => { if (a.st.phase === 'play' && loc && !loc.done) a.set('pos/' + ME, Math.round(loc.dist)); }, 250);
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const p = st.pos || {}; const f = ['arda', 'yagmur'].filter(u => (p[u] || 0) >= FIN); if (f.length) a.finish(f.length === 2 ? ((st.fin || {}).arda <= (st.fin || {}).yagmur ? 'arda' : 'yagmur') : f[0]); }, 200);
    },
    frame(a, st){ const { W, H, ctx } = a, LW = W / 3, lx = l => LW * l + LW / 2;
      if (st.phase !== 'play') { a.bg('#2b2d42', '#1b1c2b'); return; }
      if (loc.seed !== st.seed) { loc = Object.assign(loc, { seed:st.seed, dist:0, objs:[], done:false, lane:1, x:W / 2 }); let s = st.seed; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
        for (let d = 300; d < FIN; d += 110 + rnd() * 120) loc.objs.push({ d, l:Math.floor(rnd() * 3) }); }
      const now = performance.now(), dt = loc.lt ? Math.min(50, now - loc.lt) / 16.67 : 1; loc.lt = now;
      if (!loc.done) { const sp = loc.slow > now ? 2.5 : Math.min(9, 5 + loc.dist / 700); loc.dist += sp * dt * 1.6; loc.x += (lx(loc.lane) - loc.x) * Math.min(1, .35 * dt);
        for (const o of loc.objs) if (!o.hit && Math.abs(o.d - loc.dist - 90) < 40 && Math.abs(lx(o.l) - loc.x) < 34) { o.hit = true; loc.slow = now + 1500; vibrate([60, 30, 60]); }
        if (loc.dist >= FIN) { loc.done = true; a.set('pos/' + ME, FIN); a.set('fin/' + ME, a.snow()); } }
      ctx.fillStyle = '#3b3f46'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#58b368'; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);
      const off = (loc.dist * 1.6) % 60; ctx.fillStyle = '#fff'; for (let i = 1; i < 3; i++) for (let y = -60 + off; y < H; y += 60) ctx.fillRect(LW * i - 3, y, 6, 30);
      loc.objs.forEach(o => { const y = H - 90 - (o.d - loc.dist - 90) * 1.6 - 90; if (y < -60 || y > H + 60 || o.hit) return; a.rr(lx(o.l) - 18, y - 30, 36, 60, 9, '#8a8f98'); });
      if (FIN - loc.dist < 500) { const y = H - 180 - (FIN - loc.dist) * 1.6; for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#000' : '#fff'; ctx.fillRect(i * 20, y, 20, 12); } }
      a.rr(loc.x - 20, H - 124, 40, 68, 10, loc.slow > now ? '#999' : (ME === 'arda' ? '#ff8c00' : '#7d5cff'));
      const p = st.pos || {}; ['arda', 'yagmur'].forEach((u, i) => { a.rr(14, 14 + i * 16, W - 28, 10, 5, 'rgba(255,255,255,.2)'); a.rr(14, 14 + i * 16, (W - 28) * Math.min(1, (u === ME ? loc.dist : p[u] || 0) / FIN), 10, 5, u === 'arda' ? '#ff8c00' : '#7d5cff'); });
      ctx.font = '11px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(nameOf('arda') + ' / ' + nameOf('yagmur'), 16, 52);
      if (loc.done) a.text('Bitirdin! 🏁', W / 2, H / 2, 30);
    },
    cleanup(){ clearInterval(sendT); clearInterval(hostT); loc = null; } }); } }); })();
