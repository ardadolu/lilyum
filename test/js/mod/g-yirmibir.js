// 21: her tur ikiniz de kart çekersiniz; 21'i geçmeden 21'e en yakın olan turu alır. 5 turu ilk alan kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const pts = h => { let t = 0, a = 0; (h || []).forEach(c => { const r = CARD.rank(c); if (r === 'A') { a++; t += 11; } else t += ['J', 'Q', 'K'].includes(r) ? 10 : +r; }); while (t > 21 && a) { t -= 10; a--; } return t; };
  const deal = first => { const dk = CARD.shuffle(CARD.deck()); return { deck:dk.slice(4), hands:{ arda:[dk[0], dk[2]], yagmur:[dk[1], dk[3]] }, done:{}, turn:first }; };
  const init = first => Object.assign({ v:1, wins:{ arda:0, yagmur:0 }, starter:first, log:'' }, deal(first));
  function open(){
    tbGame({ id:'yirmibir', title:'🂡 21', init,
      rules:'İkiniz de 2 kartla başlarsınız. Sıran gelince "Kart çek" ya da "Dur" de. 21\'i geçen turu kaybeder. İkiniz de durunca 21\'e en yakın olan turu alır. As 1 ya da 11, resimli kartlar 10 sayılır. Rakibin ilk kartını görürsün, ikincisi tur bitince açılır.',
      status:d => d.winner ? null : { t:`${nameOf('arda')} ${(d.wins || {}).arda || 0} – ${(d.wins || {}).yagmur || 0} ${nameOf('yagmur')} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const o = opp(ME), mine = (d.hands || {})[ME] || [], his = (d.hands || {})[o] || [], my = d.turn === ME && !d.winner && !(d.done || {})[ME];
        ctx.el.innerHTML = `<p class="mut small">${esc(nameOf(o))}${(d.done || {})[o] ? ' · durdu' : ''}</p><div class="hand">${his.map((c, i) => CARD.html(c, { back:i > 0 })).join('')}</div>
          <p class="mut small" style="margin-top:12px">Sen · <b>${pts(mine)}</b>${pts(mine) > 21 ? ' — battın' : ''}</p><div class="hand">${mine.map(c => CARD.html(c)).join('')}</div>
          ${d.log ? `<p class="small center" style="margin-top:10px">${esc(d.log)}</p>` : ''}
          ${my ? '<div class="row2" style="margin-top:12px"><button class="btn pink" id="bjH">Kart çek</button><button class="btn sec" id="bjS">Dur</button></div>' : ''}`;
        const finish = cur => { const a = pts(cur.hands.arda), y = pts(cur.hands.yagmur); let w = null;
          if (a > 21 && y > 21) w = null; else if (a > 21) w = 'yagmur'; else if (y > 21) w = 'arda'; else if (a !== y) w = a > y ? 'arda' : 'yagmur';
          cur.wins = cur.wins || { arda:0, yagmur:0 }; if (w) cur.wins[w]++;
          cur.log = `Son tur: ${nameOf('arda')} ${a} · ${nameOf('yagmur')} ${y} → ${w ? nameOf(w) + ' aldı' : 'berabere'}`;
          if (w && cur.wins[w] >= 5) { cur.winner = w; return; }
          cur.starter = opp(cur.starter || 'arda'); Object.assign(cur, deal(cur.starter)); };
        const stand = cur => { cur.done = cur.done || {}; cur.done[ME] = true; const o2 = opp(ME); if (cur.done[o2]) finish(cur); else cur.turn = o2; };
        ctx.el.onclick = e => {
          if (e.target.closest('#bjH')) ctx.act(cur => { if ((cur.done || {})[ME]) return false; cur.hands[ME] = (cur.hands[ME] || []).concat(cur.deck[0]); cur.deck = cur.deck.slice(1); if (pts(cur.hands[ME]) >= 21) stand(cur); });
          if (e.target.closest('#bjS')) ctx.act(cur => { stand(cur); });
        };
      }
    });
  }
  LILY.register('g-yirmibir', { open, _t:{ pts } });
})();
