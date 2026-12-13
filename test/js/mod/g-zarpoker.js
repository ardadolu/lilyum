// Zar Poker: 5 zar, en fazla 3 atış, istediğin zarı tut. Her tur ikiniz de atar, iyi el kazanır. 3 tur alan oyunu alır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const NAMES = ['Hiçbir şey', 'Çift', 'İki çift', 'Üçlü', 'Küçük kent', 'Büyük kent', 'Full', 'Dörtlü', 'Beşli'];
  const rank = ds => { const c = [0,0,0,0,0,0,0]; ds.forEach(x => c[x]++); const k = c.slice(1).filter(Boolean).sort((a, b) => b - a), s = ds.slice().sort().join('');
    let r = 0; if (k[0] === 5) r = 8; else if (k[0] === 4) r = 7; else if (k[0] === 3 && k[1] === 2) r = 6; else if (s === '23456') r = 5; else if (s === '12345') r = 4; else if (k[0] === 3) r = 3; else if (k[0] === 2 && k[1] === 2) r = 2; else if (k[0] === 2) r = 1;
    const tb = [6,5,4,3,2,1].map(v => c[v]).join(''), byCount = [6,5,4,3,2,1].sort((a, b) => c[b] - c[a] || b - a).join('');
    return { r, key:r * 1e7 + +byCount, n:NAMES[r] }; };
  const roll = n => Array.from({ length:n }, () => 1 + Math.floor(Math.random() * 6));
  const init = first => ({ v:1, turn:first, starter:first, dice:[0,0,0,0,0], hold:'00000', rolls:0, hands:{}, wins:{ arda:0, yagmur:0 }, round:1, log:'' });
  function open(){
    tbGame({ id:'zarpoker', title:'🎲 Zar Poker', init,
      rules:'Sıran gelince 5 zarı at. En fazla 3 kez atabilirsin; tutmak istediğin zarlara dokun, kalanları yeniden at. "Elimi bitir" deyince sıra geçer. İkiniz de atınca daha iyi el turu kazanır (Beşli > Dörtlü > Full > Büyük kent > Küçük kent > Üçlü > İki çift > Çift). 3 turu ilk alan kazanır.',
      status:d => d.winner ? null : { t:`Tur ${d.round} · ${nameOf('arda')} ${(d.wins || {}).arda || 0} – ${(d.wins || {}).yagmur || 0} ${nameOf('yagmur')} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const my = d.turn === ME && !d.winner, held = String(d.hold || '00000'), dice = d.dice || [];
        const hs = d.hands || {}, other = hs[opp(d.turn)];
        ctx.el.innerHTML = `<div class="dice-row">${dice.map((x, i) => `<button class="die ${held[i] === '1' ? 'held' : ''}" data-i="${i}" ${!my || !d.rolls ? 'disabled' : ''}>${x ? DICE_F[x] : '·'}</button>`).join('')}</div>
          <p class="center" style="margin:8px 0">${d.rolls ? `<b>${rank(dice).n}</b> · ${3 - d.rolls} atış hakkı` : (my ? 'Zarları at!' : `${nameOf(d.turn)} atıyor…`)}</p>
          ${other ? `<p class="mut small center">${nameOf(opp(d.turn))}: ${other.d.map(x => DICE_F[x]).join(' ')} — ${rank(other.d).n}</p>` : ''}
          ${d.log ? `<p class="small center" style="margin-top:6px">${esc(d.log)}</p>` : ''}
          ${my ? `<div class="row2" style="margin-top:10px"><button class="btn pink" id="zpR" ${d.rolls >= 3 ? 'disabled' : ''}>🎲 ${d.rolls ? 'Tekrar at' : 'At'}</button><button class="btn sec" id="zpS" ${!d.rolls ? 'disabled' : ''}>Elimi bitir</button></div>` : ''}`;
        ctx.el.onclick = e => {
          const die = e.target.closest('[data-i]');
          if (die && my && d.rolls) { const i = +die.dataset.i; ctx.act(cur => { const h = String(cur.hold || '00000'); cur.hold = h.slice(0, i) + (h[i] === '1' ? '0' : '1') + h.slice(i + 1); }); return; }
          if (e.target.closest('#zpR')) ctx.act(cur => { if ((cur.rolls || 0) >= 3) return false; const h = String(cur.hold || '00000'), r = roll(5); cur.dice = (cur.dice || [0,0,0,0,0]).map((x, k) => h[k] === '1' && cur.rolls ? x : r[k]); cur.rolls = (cur.rolls || 0) + 1; });
          if (e.target.closest('#zpS')) ctx.act(cur => { if (!cur.rolls) return false; cur.hands = cur.hands || {}; cur.hands[ME] = { d:cur.dice };
            const o = opp(ME);
            if (cur.hands[o]) { const a = rank(cur.hands[ME].d), b = rank(cur.hands[o].d); let w = null; if (a.key > b.key) w = ME; else if (b.key > a.key) w = o;
              cur.wins = cur.wins || { arda:0, yagmur:0 }; if (w) cur.wins[w]++; cur.log = `${cur.round}. tur: ${w ? nameOf(w) + ' kazandı (' + (w === ME ? a : b).n + ')' : 'berabere'}`;
              if (w && cur.wins[w] >= 3) { cur.winner = w; return; }
              cur.round++; cur.hands = {}; cur.starter = opp(cur.starter || 'arda'); cur.turn = cur.starter; }
            else cur.turn = o;
            cur.dice = [0,0,0,0,0]; cur.hold = '00000'; cur.rolls = 0; });
        };
      }
    });
  }
  LILY.register('g-zarpoker', { open, _t:{ rank } });
})();
