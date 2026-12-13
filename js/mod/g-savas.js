// Savaş: deste ikiye bölünür. İkiniz de kartını açar, büyük olan iki kartı alır. Eşitlikte savaş: 3 kapalı + 1 açık. Bütün kartları toplayan (ya da 60 elde öndeki) kazanır.
(() => {
  const init = first => { const dk = CARD.shuffle(CARD.deck()); return { v:1, turn:first, pile:{ arda:dk.slice(0, 26), yagmur:dk.slice(26) }, up:{}, pot:[], n:0, log:'' }; };
  function open(){
    tbGame({ id:'savas', title:'🃏 Savaş', init, turnBased:false, live:'İkiniz de kartınızı açın',
      rules:'Kartını açmak için desteye dokun. İkiniz de açınca büyük kart iki kartı alır (As en büyük). Eşitse savaş: ikiniz de 3 kapalı, 1 açık kart koyar, büyük olan hepsini alır. 60 elde ya da biri bütün kartları toplayınca oyun biter.',
      status:d => d.winner || d.draw ? null : { t:`${nameOf('arda')} ${(d.pile || {}).arda ? d.pile.arda.length : 0} kart · ${(d.pile || {}).yagmur ? d.pile.yagmur.length : 0} kart ${nameOf('yagmur')} · el ${d.n || 0}/60`, c:(d.up || {})[ME] ? '' : 'mine' },
      render(ctx, d){
        const o = ME === 'arda' ? 'yagmur' : 'arda', up = d.up || {};
        ctx.el.innerHTML = `<div class="war"><div><small class="mut">${esc(nameOf(o))}</small><div>${up[o] ? CARD.html(up[o]) : CARD.html(null, { back:true })}</div></div>
          <div class="war-mid">${(d.pot || []).length ? `🔥 Ortada ${(d.pot || []).length} kart` : ''}</div>
          <div><button class="war-me" id="wrF" ${up[ME] ? 'disabled' : ''}>${up[ME] ? CARD.html(up[ME]) : CARD.html(null, { back:true })}</button><small class="mut">${up[ME] ? 'Açtın' : 'Dokun ve aç'}</small></div></div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}`;
        ctx.el.onclick = e => { if (!e.target.closest('#wrF')) return;
          ctx.act(cur => { cur.up = cur.up || {}; cur.pot = cur.pot || []; if (cur.up[ME] || !(cur.pile[ME] || []).length) return false;
            cur.up[ME] = cur.pile[ME][0]; cur.pile[ME] = cur.pile[ME].slice(1); const o2 = ME === 'arda' ? 'yagmur' : 'arda';
            if (!cur.up[o2]) return;
            const a = CARD.val(cur.up.arda), y = CARD.val(cur.up.yagmur); cur.pot = cur.pot.concat(cur.up.arda, cur.up.yagmur); cur.n = (cur.n || 0) + 1;
            if (a === y) { ['arda', 'yagmur'].forEach(u => { const t = (cur.pile[u] || []).slice(0, 3); cur.pot = cur.pot.concat(t); cur.pile[u] = (cur.pile[u] || []).slice(3); }); cur.log = '⚔️ Savaş! İkiniz de 3 kart koydunuz'; }
            else { const w = a > y ? 'arda' : 'yagmur'; cur.pile[w] = (cur.pile[w] || []).concat(CARD.shuffle(cur.pot)); cur.log = `${nameOf(w)} ${cur.pot.length} kart aldı`; cur.pot = []; }
            cur.up = {};
            const la = (cur.pile.arda || []).length, ly = (cur.pile.yagmur || []).length;
            if (!la || !ly || cur.n >= 60) { if (la === ly) cur.draw = true; else cur.winner = la > ly ? 'arda' : 'yagmur'; }
          }, { any:true }); };
      }
    });
  }
  LILY.register('g-savas', { open });
})();
