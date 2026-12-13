(() => { LILY.register('a-kule', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'kule', title:'🏗️ Kule Yap', intro:'Dokununca blok düşer — tam üstüne bırak', help:'Taşan kısım kesilir. Blok bitene kadar devam!',
    start(a){ const { W, H, ctx } = a; let stack = [{ x:W / 2 - 60, w:120 }], cur, dir = 1, sp = 2.2, score = 0, cam = 0;
      const nx = () => { const t = stack[stack.length - 1]; cur = { x:dir > 0 ? -t.w : W, w:t.w }; };
      nx();
      a.cv.onpointerdown = () => { const t = stack[stack.length - 1], l = Math.max(cur.x, t.x), r = Math.min(cur.x + cur.w, t.x + t.w);
        if (r - l <= 2) { a.over(score); return; } const perfect = Math.abs(cur.x - t.x) < 4; stack.push({ x:perfect ? t.x : l, w:perfect ? t.w : r - l }); score++; vibrate(perfect ? 20 : 6); dir = -dir; sp = Math.min(6, sp + .12); nx(); };
      a.loop(dt => { cur.x += dir * sp * dt; if (cur.x > W) dir = -1; if (cur.x + cur.w < 0) dir = 1;
        const top = H - 30 - stack.length * 22; cam += ((top < 160 ? 160 - top : 0) - cam) * .1;
        a.bg('#ffd6e5', '#b9c8ff'); ctx.save(); ctx.translate(0, cam);
        stack.forEach((b, i) => a.rr(b.x, H - 30 - i * 22, b.w, 20, 4, `hsl(${(330 + i * 9) % 360},75%,60%)`));
        a.rr(cur.x, H - 30 - stack.length * 22, cur.w, 20, 4, '#7d5cff'); ctx.restore(); a.text(score, W / 2, 40, 34); }); } }); } }); })();
