(() => { LILY.register('a-tugla', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'tugla', title:'🏓 Tuğla Kır', intro:'Raketi parmağınla kaydır, topu kaçırma', help:'Raketi sürükle. Tuğlalar bitince yeni seviye gelir. 3 canın var.',
    start(a){ const { W, H, ctx } = a; let px = W / 2, bx, by, vx, vy, lives = 3, score = 0, lvl = 1, bricks = [], stuck = true;
      const mk = () => { bricks = []; const cols = 7, rows = 4 + Math.min(4, lvl), bw = (W - 20) / cols; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) bricks.push({ x:10 + c * bw, y:50 + r * 20, w:bw - 4, h:15, hp:r < lvl - 1 ? 2 : 1, col:`hsl(${330 - r * 22},85%,${62 - r * 3}%)` }); };
      const reset = () => { bx = px; by = H - 46; const sp = 4 + lvl * .4; vx = sp * .6 * (Math.random() < .5 ? -1 : 1); vy = -sp; stuck = true; };
      mk(); reset();
      a.cv.onpointermove = a.cv.onpointerdown = e => { px = Math.max(30, Math.min(W - 30, a.pos(e).x)); if (e.type === 'pointerdown') stuck = false; };
      a.loop(dt => {
        if (stuck) { bx = px; by = H - 46; } else { bx += vx * dt; by += vy * dt; }
        if (bx < 7 || bx > W - 7) { vx = -vx; bx = Math.max(7, Math.min(W - 7, bx)); } if (by < 7) { vy = Math.abs(vy); }
        if (by > H - 40 && by < H - 28 && Math.abs(bx - px) < 36 && vy > 0) { vy = -Math.abs(vy); vx = (bx - px) / 36 * 6; vibrate(4); }
        if (by > H + 10) { lives--; vibrate(40); if (!lives) { a.over(score); return false; } reset(); }
        for (const b of bricks) if (b.hp > 0 && bx > b.x - 6 && bx < b.x + b.w + 6 && by > b.y - 6 && by < b.y + b.h + 6) { b.hp--; score += 10; vy = -vy; break; }
        if (bricks.every(b => b.hp <= 0)) { lvl++; mk(); reset(); }
        a.bg('#1b1035', '#3b1a5c'); bricks.forEach(b => { if (b.hp > 0) a.rr(b.x, b.y, b.w, b.h, 4, b.hp > 1 ? '#fff' : b.col); });
        a.rr(px - 34, H - 30, 68, 10, 5, '#ff6aa8'); ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💗', bx, by);
        a.text(score, W / 2, 24, 20); ctx.font = '13px system-ui'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('❤'.repeat(lives) + '  Sv ' + lvl, 8, 24);
      }); } }); } }); })();
