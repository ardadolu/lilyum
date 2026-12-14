// 2D Araba Yarışı (tek kişilik, rekor): 3 şerit, sola/sağa dokun ya da kaydır; arabalardan kaç, ⛽ topla. Hız giderek artar.
(() => { LILY.register('a-araba', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'araba', title:'🏎️ Araba Yarışı', intro:'Ekranın soluna/sağına dokun: şerit değiştir', help:'Arabalara çarpma, ⛽ topla. Rekorunuz ikinize de görünür.', W:320, H:480,
    start(a){ const { W, H, ctx } = a; const LW = W / 3, lx = l => LW * l + LW / 2;
      let lane = 1, x = lx(1), dist = 0, speed = 4, objs = [], spawn = 0, fuel = 0, dash = 0, dead = false;
      const go = d => { lane = Math.max(0, Math.min(2, lane + d)); vibrate(6); };
      a.cv.onpointerdown = e => { const p = a.pos(e); go(p.x < W / 2 ? -1 : 1); };
      const car = (cx, cy, col, me) => { a.rr(cx - 20, cy - 34, 40, 68, 10, col); a.rr(cx - 15, cy - 20, 30, 18, 5, 'rgba(255,255,255,.75)'); a.rr(cx - 15, cy + 8, 30, 12, 4, 'rgba(0,0,0,.25)');
        ctx.fillStyle = '#111'; [[-23, -22], [17, -22], [-23, 12], [17, 12]].forEach(([dx, dy]) => ctx.fillRect(cx + dx, cy + dy, 6, 14)); if (me) { ctx.fillStyle = '#ffe066'; ctx.fillRect(cx - 14, cy - 36, 8, 4); ctx.fillRect(cx + 6, cy - 36, 8, 4); } };
      const COLS = ['#2f7ae5', '#2e9d57', '#f5b301', '#7d5cff', '#e5484d'];
      a.loop(dt => { if (dead) return false; speed = Math.min(13, 4 + dist / 1500); dist += speed * dt; x += (lx(lane) - x) * Math.min(1, .35 * dt);
        spawn -= dt * speed / 4; if (spawn <= 0) { const l = Math.floor(Math.random() * 3); objs.push({ l, y:-60, k:Math.random() < .2 ? 'f' : 'c', col:COLS[Math.floor(Math.random() * COLS.length)], v:Math.random() * 1.5 }); spawn = 38 - Math.min(20, dist / 400); }
        objs.forEach(o => o.y += (speed - (o.k === 'c' ? 2 + o.v : 0)) * dt); objs = objs.filter(o => o.y < H + 80);
        for (const o of objs) { if (o.hit) continue; if (Math.abs(lx(o.l) - x) < 34 && Math.abs(o.y - (H - 90)) < 60) { if (o.k === 'f') { o.hit = true; fuel++; dist += 150; vibrate(10); } else { dead = true; vibrate([80, 40, 160]); a.over(Math.round(dist / 10) + fuel * 5, '💥 Kaza!'); return false; } } }
        // çizim
        ctx.fillStyle = '#3b3f46'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#58b368'; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);
        dash = (dash + speed * dt) % 60; ctx.fillStyle = '#fff'; for (let i = 1; i < 3; i++) for (let y = -60 + dash; y < H; y += 60) ctx.fillRect(LW * i - 3, y, 6, 30);
        objs.forEach(o => { if (o.hit) return; if (o.k === 'f') { ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⛽', lx(o.l), o.y); } else car(lx(o.l), o.y, o.col); });
        car(x, H - 90, '#ff4f8b', true);
        a.text(Math.round(dist / 10) + fuel * 5, W / 2, 30, 26); ctx.font = '13px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(Math.round(speed * 18) + ' km/s', 14, 28); }); } }); } }); })();
