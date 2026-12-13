// Domino (çekmeli): 7'şer taş. Zincirin iki ucundan birine uyan taşı koy; yoksa yığından çek. Elini bitiren (ya da kilitlenince az puanlı) kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const set = () => { const t = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) t.push(a + '' + b); return CARD.shuffle(t); };
  const sum = h => (h || []).reduce((s, t) => s + +t[0] + +t[1], 0);
  const init = first => { const s = set(); return { v:1, turn:first, hands:{ arda:s.slice(0, 7), yagmur:s.slice(7, 14) }, pile:s.slice(14), chain:[], L:-1, R:-1, pass:0, log:'' }; };
  const fits = (t, d) => !d.chain || !d.chain.length || +t[0] === d.L || +t[1] === d.L || +t[0] === d.R || +t[1] === d.R;
  const pip = n => { const P = { 0:[], 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] }[n]; return `<i class="dh">${Array.from({ length:9 }, (_, k) => `<b class="${P.includes(k) ? 'on' : ''}"></b>`).join('')}</i>`; };
  const tile = (t, o = '') => `<span class="dmn ${o}">${pip(+t[0])}${pip(+t[1])}</span>`;
  function open(){
    tbGame({ id:'domino', title:'🁫 Domino', init,
      rules:'Sıran gelince elindeki bir taşı zincirin sol ya da sağ ucuna, uyan sayıyla koy. Koyacak taşın yoksa yığından çek; yığın bitmişse pas geç. Elini ilk bitiren kazanır. İkiniz de koyamazsanız elindeki noktaları az olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`Yığın: ${(d.pile || []).length} · ${nameOf(opp(ME))}: ${((d.hands || {})[opp(ME)] || []).length} taş · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const my = d.turn === ME && !d.winner && !d.draw, h = (d.hands || {})[ME] || [], any = h.some(t => fits(t, d));
        ctx.el.innerHTML = `<div class="dchain">${(d.chain || []).map(t => tile(t)).join('') || '<span class="mut small">İlk taşı koy</span>'}</div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}
          <div class="dhand">${h.map((t, i) => `<button data-i="${i}" ${!my || !fits(t, d) ? 'class="dim"' : ''}>${tile(t, 'v')}</button>`).join('')}</div>
          ${my && !any ? `<button class="btn sec full" id="dmD" style="margin-top:8px">${(d.pile || []).length ? 'Yığından çek' : 'Pas geç'}</button>` : ''}`;
        const place = (i, side) => ctx.act(cur => { const t = cur.hands[ME][i]; if (!t) return false; let a = +t[0], b = +t[1]; cur.chain = cur.chain || [];
          if (!cur.chain.length) { cur.chain = [t]; cur.L = a; cur.R = b; }
          else if (side === 'L' && (a === cur.L || b === cur.L)) { if (b !== cur.L) [a, b] = [b, a]; cur.chain = [a + '' + b].concat(cur.chain); cur.L = a; }
          else if (side === 'R' && (a === cur.R || b === cur.R)) { if (a !== cur.R) [a, b] = [b, a]; cur.chain = cur.chain.concat(a + '' + b); cur.R = b; }
          else return false;
          cur.hands[ME] = cur.hands[ME].filter((_, k) => k !== i); cur.pass = 0; cur.log = '';
          if (!cur.hands[ME].length) { cur.winner = ME; return; } cur.turn = opp(ME); });
        ctx.el.onclick = e => {
          const b = e.target.closest('[data-i]');
          if (b && my) { const i = +b.dataset.i, t = h[i]; if (!fits(t, d)) { toast('Bu taş uymuyor'); return; }
            if (!(d.chain || []).length) { place(i, 'R'); return; }
            const L = +t[0] === d.L || +t[1] === d.L, Rr = +t[0] === d.R || +t[1] === d.R;
            if (L && Rr && d.L !== d.R) openSheet('<h3>Nereye?</h3><div class="opts"><button data-s="L">⬅️ Sol uç</button><button data-s="R">Sağ uç ➡️</button></div>', s => { s.onclick = e2 => { const x = e2.target.closest('[data-s]'); if (x) { closeSheet(); place(i, x.dataset.s); } }; });
            else place(i, L ? 'L' : 'R'); return; }
          if (e.target.closest('#dmD') && my) ctx.act(cur => { if ((cur.hands[ME] || []).some(t => fits(t, cur))) return false;
            if ((cur.pile || []).length) { cur.hands[ME] = cur.hands[ME].concat(cur.pile[0]); cur.pile = cur.pile.slice(1); cur.log = `${nameOf(ME)} yığından çekti`; return; }
            cur.pass = (cur.pass || 0) + 1; cur.log = `${nameOf(ME)} pas geçti`;
            if (cur.pass >= 2) { const a = sum(cur.hands.arda), y = sum(cur.hands.yagmur); if (a === y) cur.draw = true; else cur.winner = a < y ? 'arda' : 'yagmur'; cur.log = `Kilitlendi: ${a} – ${y} nokta`; return; }
            cur.turn = opp(ME); });
        };
      }
    });
  }
  LILY.register('g-domino', { open });
})();
