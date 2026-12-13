(() => { LILY.register('a-zipla', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'zipla', title:'🦘 Zıpla', intro:'Ekranın soluna/sağına basılı tut', help:'Platformlara zıplayarak yüksel. Düşersen biter.',
    start(a){ const { W, H, ctx } = a; let x = W / 2, y = H - 80, vy = -9, vx = 0, plats = [], cam = 0, score = 0, dir = 0;
      for (let i = 0; i < 9; i++) plats.push({ x:i ? Math.random() * (W - 60) : W / 2 - 40, y:H - 20 - i * 55, w:i ? 60 : 80, m:0 });
      a.cv.onpointerdown = e => { dir = a.pos(e).x < W / 2 ? -1 : 1; }; a.cv.onpointerup = a.cv.onpointerleave = () => { dir = 0; };
      a.loop(dt => { vx += (dir * .55 - vx * .12) * dt; x += vx * dt; if (x < -10) x = W + 10; if (x > W + 10) x = -10; vy += .32 * dt; y += vy * dt;
        if (vy > 0) for (const p of plats) if (x > p.x - 8 && x < p.x + p.w + 8 && y > p.y - 14 && y < p.y + 4) { vy = -9.6; vibrate(4); }
        plats.forEach(p => { if (p.m) { p.x += p.m * dt; if (p.x < 0 || p.x > W - p.w) p.m = -p.m; } });
        if (y < H / 2 - cam) { const d = H / 2 - cam - y; cam += d; score = Math.max(score, Math.floor(cam / 10)); }
        plats = plats.filter(p => p.y + cam < H + 20); while (plats.length < 9) { const top = Math.min(...plats.map(p => p.y)); plats.push({ x:Math.random() * (W - 60), y:top - 50 - Math.random() * Math.min(40, score / 20), w:Math.max(38, 60 - score / 50), m:Math.random() < Math.min(.4, score / 600) ? 1.2 : 0 }); }
        if (y + cam > H + 30) { a.over(score); return false; }
        a.bg('#b9e6ff', '#fff3f8'); ctx.save(); ctx.translate(0, cam); plats.forEach(p => a.rr(p.x, p.y, p.w, 10, 5, p.m ? '#7d5cff' : '#2e9d57'));
        ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('🐰', x, y + 4); ctx.restore(); a.text(score, W / 2, 30, 26); }); } }); } }); })();
