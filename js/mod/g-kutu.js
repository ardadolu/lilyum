// Nokta-Kutu 5×5 kutu: çizgi çek; kutuyu kapatan puan alır ve bir daha oynar
(() => {
  const B = 5, H = (B + 1) * B, V = B * (B + 1), opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, h:'0'.repeat(H), vv:'0'.repeat(V), box:'.'.repeat(B * B), turn:first, pts:{ arda:0, yagmur:0 } });
  const closed = (d, r, c) => d.h[r * B + c] !== '0' && d.h[(r + 1) * B + c] !== '0' && d.vv[r * (B + 1) + c] !== '0' && d.vv[r * (B + 1) + c + 1] !== '0';
  function open(){
    tbGame({ id:'kutu', title:'⬜ Nokta-Kutu', init,
      rules:'Sırayla iki nokta arasına çizgi çekin. Bir kutunun dördüncü kenarını çizen kutuyu alır ve bir kez daha oynar. Tüm kutular dolunca çok kutusu olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`${nameOf('arda')} ${(d.pts || {}).arda || 0} · ${(d.pts || {}).yagmur || 0} ${nameOf('yagmur')} — ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const col = u => u === 'a' ? '#3797f0' : '#ff3d7f'; let h = '<div class="dots" style="--b:' + B + '">';
        for (let r = 0; r <= B; r++) {
          for (let c = 0; c <= B; c++) { h += `<i class="dt" style="grid-row:${r * 2 + 1};grid-column:${c * 2 + 1}"></i>`;
            if (c < B) { const k = r * B + c, x = d.h[k]; h += `<button data-h="${k}" class="ln hz ${x !== '0' ? 'on' : ''}" style="grid-row:${r * 2 + 1};grid-column:${c * 2 + 2};${x !== '0' ? 'background:' + col(x) : ''}"></button>`; }
            if (r < B) { const k = r * (B + 1) + c, x = d.vv[k]; h += `<button data-v="${k}" class="ln vt ${x !== '0' ? 'on' : ''}" style="grid-row:${r * 2 + 2};grid-column:${c * 2 + 1};${x !== '0' ? 'background:' + col(x) : ''}"></button>`;
              if (c < B) { const bx = d.box[r * B + c]; h += `<span class="bx" style="grid-row:${r * 2 + 2};grid-column:${c * 2 + 2};${bx !== '.' ? 'background:' + col(bx) + '55' : ''}">${bx !== '.' ? (bx === 'a' ? nameOf('arda')[0] : nameOf('yagmur')[0]) : ''}</span>`; } } }
        }
        ctx.el.innerHTML = h + '</div>';
        ctx.el.onclick = e => { const bt = e.target.closest('[data-h],[data-v]'); if (!bt) return;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          const isH = bt.dataset.h !== undefined, k = +(isH ? bt.dataset.h : bt.dataset.v);
          ctx.act(cur => { const key = isH ? 'h' : 'vv'; if (cur[key][k] !== '0') return false; const me = ME === 'arda' ? 'a' : 'y';
            cur[key] = cur[key].slice(0, k) + me + cur[key].slice(k + 1); let got = 0; cur.pts = cur.pts || { arda:0, yagmur:0 };
            for (let r = 0; r < B; r++) for (let c = 0; c < B; c++) if (cur.box[r * B + c] === '.' && closed(cur, r, c)) { cur.box = cur.box.slice(0, r * B + c) + me + cur.box.slice(r * B + c + 1); got++; }
            cur.pts[ME] = (cur.pts[ME] || 0) + got;
            if (!cur.box.includes('.')) { const a = cur.pts.arda || 0, y = cur.pts.yagmur || 0; if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; }
            else if (!got) cur.turn = opp(ME); }); };
      }
    });
  }
  LILY.register('g-kutu', { open });
})();
