// Pong (canlı): ikiniz aynı anda. Ev sahibi topu yönetir; herkes kendi raketini altta görür. 7 sayı alan kazanır.
(() => { LILY.register('a-pong', { open:async () => { const { live } = await loadMod('a-live');
  let hostT = null, myX = 160, sentX = -1, sendT = null, loc = null;
  live({ id:'pong', title:'🏸 Pong (canlı)', help:'Raketini parmağınla kaydır. Topu kaçıran sayı verir. 7 sayı alan kazanır.', W:320, H:460,
    init:() => ({ ball:{ x:160, y:230, vx:2.6, vy:3.4 }, s:{ arda:0, yagmur:0 }, pad:{ arda:160, yagmur:160 } }),
    pill:st => `${nameOf('arda')} ${(st.s || {}).arda || 0} – ${(st.s || {}).yagmur || 0} ${nameOf('yagmur')}`,
    mount(a){
      a.cv.onpointermove = a.cv.onpointerdown = e => { myX = Math.max(34, Math.min(a.W - 34, a.pos(e).x)); };
      sendT = setInterval(() => { if (a.st.phase !== 'play') return; const x = ME === 'yagmur' ? a.W - myX : myX; if (Math.abs(x - sentX) > 1) { sentX = x; a.set('pad/' + ME, Math.round(x)); } }, 50);
      if (a.isHost) hostT = setInterval(() => { const st = a.st; if (st.phase !== 'play') { loc = null; return; } if (!loc) loc = JSON.parse(JSON.stringify(st.ball || { x:160, y:230, vx:2.6, vy:3.4 }));
        const b = loc, pad = st.pad || {}, s = Object.assign({ arda:0, yagmur:0 }, st.s), W = a.W, H = a.H;
        for (let k = 0; k < 3; k++) { b.x += b.vx; b.y += b.vy; if (b.x < 8 || b.x > W - 8) { b.vx = -b.vx; b.x = Math.max(8, Math.min(W - 8, b.x)); }
          if (b.y > H - 34 && b.y < H - 20 && Math.abs(b.x - (pad.arda || 160)) < 40 && b.vy > 0) { b.vy = -Math.min(9, Math.abs(b.vy) * 1.05); b.vx = (b.x - (pad.arda || 160)) / 40 * 5; }
          if (b.y < 34 && b.y > 20 && Math.abs(b.x - (pad.yagmur || 160)) < 40 && b.vy < 0) { b.vy = Math.min(9, Math.abs(b.vy) * 1.05); b.vx = (b.x - (pad.yagmur || 160)) / 40 * 5; }
          if (b.y > H + 10 || b.y < -10) { const w = b.y < 0 ? 'arda' : 'yagmur'; s[w]++; Object.assign(b, { x:W / 2, y:H / 2, vx:(Math.random() < .5 ? -1 : 1) * 2.6, vy:w === 'arda' ? -3.4 : 3.4 }); if (s[w] >= 7) { a.upd({ s, ball:b }); a.finish(w); loc = null; return; } a.upd({ s }); } }
        a.set('ball', { x:Math.round(b.x * 10) / 10, y:Math.round(b.y * 10) / 10, vx:b.vx, vy:b.vy }); }, 50);
    },
    frame(a, st, dt){ const { W, H, ctx } = a, flip = ME === 'yagmur', b = (a.isHost && loc) || st.ball || { x:W / 2, y:H / 2 }, pad = st.pad || {};
      const tx = x => flip ? W - x : x, ty = y => flip ? H - y : y;
      a.bg('#0d2b45', '#163b5c'); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); ctx.setLineDash([]);
      const mineY = H - 27, hisY = 27, me = myX, him = tx(pad[PARTNER] || W / 2);
      a.rr(me - 34, mineY - 5, 68, 10, 5, '#ff6aa8'); a.rr(him - 34, hisY - 5, 68, 10, 5, '#7aa2ff');
      ctx.font = '18px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💗', tx(b.x), ty(b.y));
      const s = st.s || {}; a.text(s[PARTNER] || 0, W - 24, H / 2 - 30, 22, '#7aa2ff'); a.text(s[ME] || 0, W - 24, H / 2 + 30, 22, '#ff6aa8'); },
    cleanup(){ clearInterval(hostT); clearInterval(sendT); loc = null; } }); } }); })();
