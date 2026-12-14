// Bomba Pası (canlı): bomba sendeyken dokun, ona geçsin! Ne zaman patlayacağı gizli. Patladığında elinde tutan turu kaybeder. 3 tur alan kazanır.
(() => { LILY.register('a-bomba', { open:async () => { const { live } = await loadMod('a-live'); let hostT = null;
  live({ id:'bomba', title:'💣 Bomba Pası', help:'Bomba sendeyken ekrana dokun, karşıya geçsin. Patlama anı gizli! Elinde patlayan turu kaybeder.', W:320, H:400,
    init:() => ({ s:{ arda:0, yagmur:0 }, h:null, boom:0, last:0, res:'' }),
    pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){ a.cv.onpointerdown = () => { const st = a.st; if (st.phase !== 'play' || st.h !== ME) return; const now = a.snow(); if (now - (st.last || 0) < 250) return;
        a.ref.transaction(v => { if (!v || v.h !== ME || v.phase !== 'play') return; v.h = ME === 'arda' ? 'yagmur' : 'arda'; v.last = now; return v; }); vibrate(12); };
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const now = a.snow();
        if (!st.h) { a.upd({ h:Math.random() < .5 ? 'arda' : 'yagmur', boom:now + 6000 + Math.random() * 12000, last:now, res:'' }); return; }
        if (st.boom && now >= st.boom) { const loser = st.h, w = loser === 'arda' ? 'yagmur' : 'arda'; const s = Object.assign({ arda:0, yagmur:0 }, st.s); s[w]++;
          if (s[w] >= 3) { a.upd({ s, res:`💥 ${nameOf(loser)}'in elinde patladı!`, h:null, boom:0 }); a.finish(w); return; }
          a.upd({ s, res:`💥 ${nameOf(loser)}'in elinde patladı!`, h:null, boom:0 }); setTimeout(() => { if (a.st.phase === 'play' && !a.st.h) a.upd({ h:loser, boom:a.snow() + 6000 + Math.random() * 12000, last:a.snow(), res:'' }); }, 1800); } }, 100);
    },
    frame(a, st){ const { W, H, ctx } = a; const mine = st.h === ME; a.bg(mine ? '#5c1a1a' : '#1a2e5c', mine ? '#8b2323' : '#23408b');
      if (st.phase === 'play' && st.h) { const t = performance.now() / 1000, sh = mine ? Math.sin(t * 40) * 4 : 0; ctx.font = '110px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💣', W / 2 + sh, H / 2 - 10);
        a.text(mine ? 'SENDE! DOKUN!' : `${nameOf(st.h)}'de…`, W / 2, 60, 26); }
      if (st.res) a.text(st.res, W / 2, H - 40, 18); },
    cleanup(){ clearInterval(hostT); } }); } }); })();
