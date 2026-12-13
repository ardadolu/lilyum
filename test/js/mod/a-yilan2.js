// Yılan İkili (canlı): aynı tahtada iki yılan. Duvara, kendine ya da diğer yılana çarpan kaybeder; 12 elma yiyen kazanır.
(() => { LILY.register('a-yilan2', { open:async () => { const { live } = await loadMod('a-live');
  const C = 16, Rr = 22, S = 20; let hostT = null, loc = null, sx = 0, sy = 0;
  const D = { u:[0, -1], d:[0, 1], l:[-1, 0], r:[1, 0] }, OPP = { u:'d', d:'u', l:'r', r:'l' };
  live({ id:'yilan2', title:'🐍 Yılan İkili', help:'Kaydırarak yön ver. Duvara, kendine ya da rakibine çarpma! 12 elma yiyen kazanır.', W:C * S, H:Rr * S,
    init:() => ({ sn:{ arda:[[3, 17], [3, 18], [3, 19]], yagmur:[[12, 4], [12, 3], [12, 2]] }, dir:{ arda:'u', yagmur:'d' }, food:[8, 11], eat:{ arda:0, yagmur:0 } }),
    pill:st => `🍎 ${nameOf('arda')} ${(st.eat || {}).arda || 0} – ${(st.eat || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){
      const setDir = d => { const cur = (a.st.dir || {})[ME]; if (d && d !== OPP[cur]) a.set('dir/' + ME, d); };
      a.cv.onpointerdown = e => { sx = e.clientX; sy = e.clientY; }; a.cv.onpointerup = e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); };
      a.cv.style.touchAction = 'none';
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') { loc = null; return; } if (!loc) loc = JSON.parse(JSON.stringify({ sn:st.sn, food:st.food, eat:st.eat || { arda:0, yagmur:0 } }));
        const dir = st.dir || {}, heads = {}; let dead = [];
        ['arda', 'yagmur'].forEach(u => { const s = loc.sn[u], [dx, dy] = D[dir[u] || 'u'], h = [s[0][0] + dx, s[0][1] + dy]; heads[u] = h; });
        ['arda', 'yagmur'].forEach(u => { const h = heads[u], o = u === 'arda' ? 'yagmur' : 'arda'; if (h[0] < 0 || h[0] >= C || h[1] < 0 || h[1] >= Rr) dead.push(u);
          else if (loc.sn[u].slice(0, -1).some(p => p[0] === h[0] && p[1] === h[1]) || loc.sn[o].some(p => p[0] === h[0] && p[1] === h[1]) || (heads[o][0] === h[0] && heads[o][1] === h[1])) dead.push(u); });
        if (dead.length) { a.upd({ sn:loc.sn }); a.finish(dead.length === 2 ? null : (dead[0] === 'arda' ? 'yagmur' : 'arda')); loc = null; return; }
        ['arda', 'yagmur'].forEach(u => { const s = loc.sn[u]; s.unshift(heads[u]); if (heads[u][0] === loc.food[0] && heads[u][1] === loc.food[1]) { loc.eat[u]++; let f; do { f = [Math.floor(Math.random() * C), Math.floor(Math.random() * Rr)]; } while ([...loc.sn.arda, ...loc.sn.yagmur].some(p => p[0] === f[0] && p[1] === f[1])); loc.food = f; } else s.pop(); });
        a.upd({ sn:loc.sn, food:loc.food, eat:loc.eat });
        const w = ['arda', 'yagmur'].find(u => loc.eat[u] >= 12); if (w) { a.finish(w); loc = null; } }, 160);
    },
    frame(a, st){ const { ctx, W, H } = a; a.bg('#10261a', '#16361f'); ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < C; x++) for (let y = 0; y < Rr; y++) if ((x + y) % 2) ctx.fillRect(x * S, y * S, S, S);
      const sn = st.sn || {}; [['arda', '#7aa2ff'], ['yagmur', '#ff6aa8']].forEach(([u, c]) => (sn[u] || []).forEach((p, i) => a.rr(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2, i ? 5 : 8, i ? c : '#fff')));
      if (st.food) { ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍎', st.food[0] * S + S / 2, st.food[1] * S + S / 2 + 1); } },
    cleanup(){ clearInterval(hostT); loc = null; } }); } }); })();
