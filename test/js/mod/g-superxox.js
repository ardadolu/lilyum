// Süper XOX: 9 küçük XOX. Oynadığın kare, rakibin hangi küçük tahtada oynayacağını belirler. Büyük tahtada 3'ü dizen kazanır.
(() => {
  const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]], ch = u => u === 'arda' ? 'X' : 'O', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const w3 = a => { for (const [p, q, r] of L) if (a[p] !== '.' && a[p] !== '-' && a[p] === a[q] && a[q] === a[r]) return a[p]; return a.includes('.') ? null : '-'; };
  const init = first => ({ v:1, b:'.'.repeat(81), big:'.'.repeat(9), turn:first, next:-1, last:-1 });
  function open(){
    tbGame({ id:'superxox', title:'#️⃣ Süper XOX', init,
      chip:u => `<b style="font-size:20px;color:${u === 'arda' ? '#3797f0' : '#ff3d7f'}">${ch(u)}</b>`,
      rules:'Her büyük kare küçük bir XOX tahtası. Küçük tahtada hangi kareye oynarsan, rakibin büyük tahtada o konumdaki küçük tahtada oynamak zorunda. O tahta bitmişse istediği yere oynar. Küçük tahtaları kazanarak büyük tahtada 3\'ü diz.',
      render(ctx, d){
        const act = d.next >= 0 && d.big[d.next] === '.' ? d.next : -1;
        let h = '<div class="sx">';
        for (let g = 0; g < 9; g++) { const done = d.big[g] !== '.', on = !d.winner && !d.draw && d.turn === ME && !done && (act < 0 || act === g);
          h += `<div class="sx-g ${on ? 'on' : ''} ${done ? 'done' : ''}" data-w="${d.big[g]}">`;
          for (let k = 0; k < 9; k++) { const i = g * 9 + k, x = d.b[i]; h += `<button data-i="${i}" class="${d.last === i ? 'last' : ''}" style="color:${x === 'X' ? '#3797f0' : '#ff3d7f'}">${x === '.' ? '' : x}</button>`; }
          h += done && d.big[g] !== '-' ? `<i class="sx-big" style="color:${d.big[g] === 'X' ? '#3797f0' : '#ff3d7f'}">${d.big[g]}</i>` : ''; h += '</div>'; }
        ctx.el.innerHTML = h + '</div>';
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i, g = Math.floor(i / 9), k = i % 9;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { const a = cur.next >= 0 && cur.big[cur.next] === '.' ? cur.next : -1;
            if (cur.b[i] !== '.' || cur.big[g] !== '.' || (a >= 0 && a !== g)) return false;
            cur.b = cur.b.slice(0, i) + ch(ME) + cur.b.slice(i + 1); cur.last = i;
            const sw = w3(cur.b.slice(g * 9, g * 9 + 9).split('')); if (sw) cur.big = cur.big.slice(0, g) + sw + cur.big.slice(g + 1);
            const bw = w3(cur.big.split('')); if (bw === ch(ME)) cur.winner = ME; else if (bw) cur.draw = true; else { cur.next = k; cur.turn = opp(ME); } }).then(ok => { if (ok === false) toast('Burada oynayamazsın — parlayan tahtaya oyna'); }); };
      }
    });
  }
  LILY.register('g-superxox', { open, _t:{ w3 } });
})();
