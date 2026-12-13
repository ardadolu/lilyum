// Refleks Düellosu (canlı): "ŞİMDİ!" yazınca ilk dokunan turu alır; erken dokunan turu kaybeder. 5 tur, 3 alan kazanır.
(() => { LILY.register('a-refleks', { open:async () => { const { live } = await loadMod('a-live');
  let hostT = null;
  live({ id:'refleks', title:'⚡ Refleks Düellosu', help:'Ekran yeşile dönüp "ŞİMDİ!" yazınca hemen dokun. Erken dokunursan tur rakibine gider.', W:320, H:360,
    init:() => ({ round:1, go:0, tap:null, s:{ arda:0, yagmur:0 }, res:'' }),
    pill:st => `Tur ${st.round || 1} · ${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){
      a.cv.onpointerdown = () => { const st = a.st; if (st.phase !== 'play' || !st.go || (st.tap || {})[ME]) return; a.set('tap/' + ME, a.snow()); vibrate(15); };
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') return; const now = a.snow(), tap = st.tap || {};
        if (!st.go) { a.upd({ go:now + 1800 + Math.random() * 3200, tap:null, res:'' }); return; }
        const early = ['arda', 'yagmur'].filter(u => tap[u] && tap[u] < st.go), valid = ['arda', 'yagmur'].filter(u => tap[u] && tap[u] >= st.go).sort((x, y) => tap[x] - tap[y]);
        let w = null, why = '';
        if (early.length === 1) { w = early[0] === 'arda' ? 'yagmur' : 'arda'; why = `${nameOf(early[0])} erken dokundu!`; }
        else if (early.length === 2) { w = null; why = 'İkiniz de erken dokundunuz'; }
        else if (valid.length === 2 || (valid.length === 1 && now - st.go > 1500)) { w = valid[0]; why = `${nameOf(w)} ${tap[w] - st.go} ms`; }
        else if (now - st.go > 4000) { why = 'Kimse dokunmadı'; }
        else return;
        const s = Object.assign({ arda:0, yagmur:0 }, st.s); if (w) s[w]++;
        if (s.arda >= 3 || s.yagmur >= 3) { a.upd({ s, res:why }); a.finish(s.arda >= 3 ? 'arda' : 'yagmur'); return; }
        a.upd({ s, res:why, round:(st.round || 1) + 1, go:a.snow() + 2600 + Math.random() * 3000, tap:null }); }, 120);
    },
    frame(a, st){ const { W, H } = a; const now = a.snow(), on = st.phase === 'play' && st.go && now >= st.go, tap = st.tap || {};
      if (on && !(tap.arda && tap.yagmur)) { a.bg('#1f9d55', '#167a40'); a.text('ŞİMDİ!', W / 2, H / 2, 54); }
      else { a.bg('#3a1f5c', '#5a2a7c'); a.text(st.phase === 'play' ? (tap[ME] ? 'Bekle…' : 'Hazır ol…') : '', W / 2, H / 2, 30); }
      if (st.res) a.text(st.res, W / 2, H - 40, 18); },
    cleanup(){ clearInterval(hostT); } }); } }); })();
