(() => { LILY.register('a-kostebek', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'kostebek', title:'🐹 Köstebek', intro:'30 saniye: çıkan köstebeklere vur!', help:'💣 çıkarsa dokunma: -3 puan.', W:320, H:400,
    start(a){ const { W, H, ctx } = a; const holes = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push({ x:60 + c * 100, y:110 + r * 100, t:0, up:0, kind:'m' });
      let score = 0, t0 = performance.now(), next = 0;
      a.cv.onpointerdown = e => { const p = a.pos(e); for (const h of holes) if (h.up > .5 && Math.hypot(p.x - h.x, p.y - h.y) < 40) { if (h.kind === 'b') { score = Math.max(0, score - 3); vibrate(60); } else { score++; vibrate(10); } h.up = 0; h.t = 0; } };
      a.loop(dt => { const el = (performance.now() - t0) / 1000; if (el >= 30) { a.over(score); return false; }
        next -= dt; if (next <= 0) { const free = holes.filter(h => !h.t); if (free.length) { const h = free[Math.floor(Math.random() * free.length)]; h.t = 60 - Math.min(35, el); h.kind = Math.random() < .15 ? 'b' : 'm'; } next = 22 - Math.min(14, el * .5); }
        holes.forEach(h => { if (h.t > 0) { h.t -= dt; h.up = Math.min(1, h.up + .15 * dt); if (h.t <= 0) h.t = 0; } else h.up = Math.max(0, h.up - .2 * dt); });
        a.bg('#9be37a', '#4caf50'); holes.forEach(h => { ctx.fillStyle = '#3e2a1a'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 22, 38, 14, 0, 0, Math.PI * 2); ctx.fill();
          if (h.up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(h.x - 45, h.y - 60, 90, 82); ctx.clip(); ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.kind === 'b' ? '💣' : '🐹', h.x, h.y + 30 - h.up * 38); ctx.restore(); } });
        a.text(score, W / 2, 34, 30); ctx.font = '14px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(Math.ceil(30 - el) + ' sn', W - 12, 30); }); } }); } }); })();
