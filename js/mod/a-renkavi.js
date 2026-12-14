// Renk Avı (canlı): yazının ANLAMI hangi renkse o kutuya ilk dokunan puanı alır (yazının boyası seni kandırmaya çalışır!). Yanlış dokunuş -1. 5 puan kazanır.
(() => { LILY.register('a-renkavi', { open:async () => { const { live } = await loadMod('a-live');
  const C = [['KIRMIZI', '#e5484d'], ['MAVİ', '#2f7ae5'], ['YEŞİL', '#2e9d57'], ['SARI', '#f5b301']]; let hostT = null;
  live({ id:'renkavi', title:'🎨 Renk Avı', help:'Yazının anlamına bak, boyasına değil! Doğru kutuya ilk dokunan +1, yanlış dokunan -1. 5 puan kazanır.', W:320, H:420,
    init:() => ({ s:{ arda:0, yagmur:0 }, q:null, r:0, ans:null }),
    pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){ a.cv.onpointerdown = e => { const st = a.st; if (st.phase !== 'play' || !st.q || st.ans) return; const p = a.pos(e); const W = a.W, i = (p.y > 230 ? 2 : 0) + (p.x > W / 2 ? 1 : 0); if (p.y < 130) return;
        a.ref.child('ans').transaction(v => v ? undefined : { u:ME, ok:i === st.q.m, t:a.snow() }); vibrate(8); };
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const now = a.snow();
        if (!st.q || (st.ans && now - st.ans.t > 1200) || (!st.ans && now - (st.q.at || 0) > 5000)) {
          if (st.ans && !st.ans.done) { const s = Object.assign({ arda:0, yagmur:0 }, st.s); s[st.ans.u] = Math.max(0, s[st.ans.u] + (st.ans.ok ? 1 : -1)); a.upd({ s, 'ans/done':true }); if (s.arda >= 5 || s.yagmur >= 5) { a.finish(s.arda >= 5 ? 'arda' : 'yagmur'); return; } return; }
          const m = Math.floor(Math.random() * 4); let ink = Math.floor(Math.random() * 4); if (ink === m && Math.random() < .7) ink = (ink + 1 + Math.floor(Math.random() * 3)) % 4;
          a.upd({ q:{ m, ink, at:now }, ans:null, r:(st.r || 0) + 1 }); } }, 150);
    },
    frame(a, st){ const { W, H, ctx } = a; a.bg('#1d1b2f', '#2d2547');
      if (st.phase !== 'play' || !st.q) return; a.text(C[st.q.m][0], W / 2, 70, 44, C[st.q.ink][1]);
      C.forEach(([, col], i) => { const x = (i % 2) * W / 2 + 10, y = 140 + Math.floor(i / 2) * 135; a.rr(x, y, W / 2 - 20, 120, 18, col); });
      if (st.ans) a.text(st.ans.ok ? `✅ ${nameOf(st.ans.u)} +1` : `❌ ${nameOf(st.ans.u)} -1`, W / 2, H - 14, 18); },
    cleanup(){ clearInterval(hostT); } }); } }); })();
