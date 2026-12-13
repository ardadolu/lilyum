(() => { LILY.register('a-blok', { open:async () => { const { arc } = await loadMod('a-base');
  const SH = [[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]];
  const COL = ['#ff6aa8', '#7d5cff', '#22b8cf', '#f5b301', '#2e9d57', '#e5484d'];
  arc({ id:'blok', title:'🧱 Blok Yerleştir', W:320, H:440, intro:'Parçayı seç, sonra tahtaya dokun', help:'Dolan satır ve sütunlar silinir. Hiçbir parça sığmazsa oyun biter.',
    start(a){ const { W, ctx } = a, N = 8, S = 36, ox = 16, oy = 16; let g = Array(N * N).fill(0), hand, sel = -1, score = 0;
      const deal = () => { hand = [0, 1, 2].map(() => ({ s:SH[Math.floor(Math.random() * SH.length)], c:1 + Math.floor(Math.random() * COL.length) })); };
      const fits = (s, r, c) => s.every(([x, y]) => r + y < N && c + x < N && r + y >= 0 && c + x >= 0 && !g[(r + y) * N + c + x]);
      const canAny = () => hand.some(h => h && Array.from({ length:N * N }).some((_, k) => fits(h.s, Math.floor(k / N), k % N)));
      const draw = () => { a.bg('#141428', '#1f1f3a'); for (let k = 0; k < N * N; k++) a.rr(ox + (k % N) * S + 1, oy + Math.floor(k / N) * S + 1, S - 2, S - 2, 6, g[k] ? COL[g[k] - 1] : 'rgba(255,255,255,.07)');
        hand.forEach((h, i) => { if (!h) return; const bx = 22 + i * 100, by = 330; if (i === sel) a.rr(bx - 8, by - 8, 92, 96, 12, 'rgba(255,255,255,.14)'); h.s.forEach(([x, y]) => a.rr(bx + x * 18, by + y * 18, 16, 16, 4, COL[h.c - 1])); });
        a.text(score, W / 2, 308, 20); };
      deal(); draw();
      a.cv.onpointerdown = e => { const p = a.pos(e);
        if (p.y > 315) { const i = Math.floor((p.x - 12) / 100); if (hand[i]) { sel = i; draw(); } return; }
        if (sel < 0) { a.ov.innerHTML; return; } const c = Math.floor((p.x - ox) / S), r = Math.floor((p.y - oy) / S), h = hand[sel];
        if (!fits(h.s, r, c)) { vibrate(30); return; }
        h.s.forEach(([x, y]) => g[(r + y) * N + c + x] = h.c); score += h.s.length; hand[sel] = null; sel = -1;
        const rows = [], cols = []; for (let i = 0; i < N; i++) { if ([...Array(N)].every((_, j) => g[i * N + j])) rows.push(i); if ([...Array(N)].every((_, j) => g[j * N + i])) cols.push(i); }
        rows.forEach(i => { for (let j = 0; j < N; j++) g[i * N + j] = 0; }); cols.forEach(i => { for (let j = 0; j < N; j++) g[j * N + i] = 0; });
        const n = rows.length + cols.length; if (n) { score += n * 10 * n; vibrate(25); }
        if (hand.every(x => !x)) deal(); draw(); if (!canAny()) a.over(score); }; } }); } }); })();
