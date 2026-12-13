(() => { LILY.register('a-uzay', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'uzay', title:'🚀 Uzay Savaşı', intro:'Gemiyi kaydır, ateş otomatik', help:'Kalp toplarsan can kazanırsın. 3 kez vurulursan biter.',
    start(a){ const { W, H, ctx } = a; let sx = W / 2, shots = [], foes = [], hearts = [], stars = Array.from({ length:40 }, () => ({ x:Math.random() * W, y:Math.random() * H, s:Math.random() * 2 + .5 })), t = 0, score = 0, lives = 3, inv = 0;
      a.cv.onpointermove = a.cv.onpointerdown = e => { sx = Math.max(16, Math.min(W - 16, a.pos(e).x)); };
      a.loop(dt => { t += dt; if (inv > 0) inv -= dt;
        if (Math.floor(t) % 9 === 0 && Math.floor(t - dt) % 9 !== 0) shots.push({ x:sx, y:H - 50 });
        if (Math.random() < .025 * dt + Math.min(.03, score / 8000)) foes.push({ x:20 + Math.random() * (W - 40), y:-20, v:1.2 + Math.random() * 1.4 + Math.min(2, score / 600), e:['👾', '🛸', '☄️'][Math.floor(Math.random() * 3)] });
        if (Math.random() < .002 * dt) hearts.push({ x:20 + Math.random() * (W - 40), y:-20 });
        shots.forEach(s => s.y -= 8 * dt); foes.forEach(f => f.y += f.v * dt); hearts.forEach(h => h.y += 1.6 * dt); stars.forEach(s => { s.y += s.s * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
        for (const f of foes) for (const s of shots) if (!f.dead && !s.dead && Math.abs(f.x - s.x) < 18 && Math.abs(f.y - s.y) < 18) { f.dead = s.dead = true; score += 10; }
        for (const f of foes) if (!f.dead && Math.abs(f.x - sx) < 22 && Math.abs(f.y - (H - 40)) < 22 && inv <= 0) { f.dead = true; lives--; inv = 60; vibrate(60); if (!lives) { a.over(score); return false; } }
        for (const h of hearts) if (!h.dead && Math.abs(h.x - sx) < 24 && Math.abs(h.y - (H - 40)) < 24) { h.dead = true; lives = Math.min(5, lives + 1); vibrate(15); }
        foes.forEach(f => { if (!f.dead && f.y > H + 20) f.dead = true; });
        shots = shots.filter(s => !s.dead && s.y > -10); foes = foes.filter(f => !f.dead); hearts = hearts.filter(h => !h.dead && h.y < H + 20);
        a.bg('#05051a', '#1a0b33'); ctx.fillStyle = '#fff'; stars.forEach(s => ctx.fillRect(s.x, s.y, s.s, s.s));
        ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; foes.forEach(f => ctx.fillText(f.e, f.x, f.y)); hearts.forEach(h => ctx.fillText('💗', h.x, h.y));
        ctx.fillStyle = '#ffd23f'; shots.forEach(s => ctx.fillRect(s.x - 2, s.y - 8, 4, 12));
        if (!(inv > 0 && Math.floor(inv / 5) % 2)) ctx.fillText('🚀', sx, H - 40);
        a.text(score, W / 2, 26, 22); ctx.font = '14px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#ff6aa8'; ctx.fillText('❤'.repeat(lives), 8, 26); }); } }); } }); })();
