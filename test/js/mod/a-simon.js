(() => { LILY.register('a-simon', { open:async () => { const { arc } = await loadMod('a-base');
  arc({ id:'simon', title:'🔴 Renk Sırası', intro:'Yanan renkleri aynı sırayla tekrarla', help:'Her turda sıra bir renk uzar.', W:320, H:340,
    start(a){ const { W, H, ctx } = a; const C = ['#e5484d', '#2f7ae5', '#2e9d57', '#f5b301'], pad = [[20, 30], [170, 30], [20, 180], [170, 180]]; let seq = [], i = 0, lit = -1, showing = true, score = 0;
      const tone = k => { try { const ac = a._ac || (a._ac = new (window.AudioContext || window.webkitAudioContext)()); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [330, 392, 494, 587][k]; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.15, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.start(); o.stop(ac.currentTime + .36); } catch(e) {} };
      const draw = () => { a.bg('#1d1d22', '#2b2b33'); pad.forEach(([x, y], k) => { ctx.globalAlpha = lit === k ? 1 : .35; a.rr(x, y, 130, 130, 26, C[k]); }); ctx.globalAlpha = 1; a.text(score, W / 2, 175, 26); };
      const play = async () => { showing = true; await new Promise(r => setTimeout(r, 500)); for (const k of seq) { if (!a.alive()) return; lit = k; tone(k); draw(); await new Promise(r => setTimeout(r, 420)); lit = -1; draw(); await new Promise(r => setTimeout(r, 170)); } showing = false; i = 0; };
      const add = () => { seq.push(Math.floor(Math.random() * 4)); play(); };
      a.cv.onpointerdown = e => { if (showing) return; const p = a.pos(e), k = pad.findIndex(([x, y]) => p.x > x && p.x < x + 130 && p.y > y && p.y < y + 130); if (k < 0) return;
        lit = k; tone(k); draw(); setTimeout(() => { lit = -1; draw(); }, 180);
        if (k !== seq[i]) { vibrate(80); a.over(score); return; } i++; if (i === seq.length) { score = seq.length; vibrate(15); add(); } };
      draw(); add(); } }); } }); })();
