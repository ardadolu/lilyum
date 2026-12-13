// Kız Kaçırma (2 kişilik): bütün deste dağıtılır (26'şar). Renge uymak zorunlu. Her kupa 1, maça kızı 13 ceza. Kupa kırılmadan kupayla açılmaz. Az cezalı kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const sortH = h => h.slice().sort((a, b) => CARD.S.indexOf(CARD.suit(a)) - CARD.S.indexOf(CARD.suit(b)) || CARD.val(a) - CARD.val(b));
  const pen = cs => cs.reduce((t, c) => t + (CARD.suit(c) === '♥' ? 1 : c === 'Q♠' ? 13 : 0), 0);
  const init = first => { const dk = CARD.shuffle(CARD.deck()); return { v:1, turn:first, lead:first, hands:{ arda:sortH(dk.slice(0, 26)), yagmur:sortH(dk.slice(26)) }, trick:{}, pen:{ arda:0, yagmur:0 }, broken:false, last:null, log:'' }; };
  const legal = (d, u) => { const h = d.hands[u] || [], t = d.trick || {}, led = t[opp(u)];
    if (led) { const s = CARD.suit(led), f = h.filter(c => CARD.suit(c) === s); return f.length ? f : h; }
    const nh = h.filter(c => CARD.suit(c) !== '♥'); return d.broken || !nh.length ? h : nh; };
  function open(){
    tbGame({ id:'kizkacirma', title:'♥️ Kız Kaçırma', init,
      rules:'Eli açan bir kart atar, diğeri aynı renkten atmak zorunda (yoksa istediğini atar). Açılan renkteki büyük kart eli alır ve sonraki eli açar. Aldığın her kupa 1, maça kızı (Q♠) 13 ceza puanı. Kupa atılmadan kupayla el açılamaz. Kartlar bitince cezası az olan kazanır.',
      status:d => d.winner || d.draw ? null : { t:`Ceza: ${nameOf('arda')} ${(d.pen || {}).arda || 0} · ${(d.pen || {}).yagmur || 0} ${nameOf('yagmur')} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const my = d.turn === ME && !d.winner && !d.draw, lg = new Set(my ? legal(d, ME) : []), t = d.trick || {}, o = opp(ME);
        ctx.el.innerHTML = `<p class="mut small">${esc(nameOf(o))} · ${((d.hands || {})[o] || []).length} kart</p>
          <div class="trick"><div>${t[o] ? CARD.html(t[o]) : '<span class="pcard ghost"></span>'}</div><div>${t[ME] ? CARD.html(t[ME]) : '<span class="pcard ghost"></span>'}</div></div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}
          <div class="hand">${((d.hands || {})[ME] || []).map((c, i) => `<button class="hcard ${lg.has(c) ? '' : 'dim'}" data-c="${esc(c)}">${CARD.html(c)}</button>`).join('')}</div>`;
        ctx.el.onclick = e => { const b = e.target.closest('[data-c]'); if (!b || !my) return; const c = b.dataset.c; if (!lg.has(c)) { toast('Aynı renkten atmalısın'); return; }
          ctx.act(cur => { if (!legal(cur, ME).includes(c)) return false; cur.hands[ME] = (cur.hands[ME] || []).filter(x => x !== c); cur.trick = cur.trick || {}; cur.trick[ME] = c; if (CARD.suit(c) === '♥') cur.broken = true;
            const o2 = opp(ME); if (!cur.trick[o2]) { cur.turn = o2; return; }
            const led = cur.lead === ME ? c : cur.trick[o2], fol = cur.lead === ME ? cur.trick[o2] : c, ledBy = cur.lead;
            const w = CARD.suit(fol) === CARD.suit(led) && CARD.val(fol) > CARD.val(led) ? opp(ledBy) : ledBy, p = pen([led, fol]);
            cur.pen = cur.pen || { arda:0, yagmur:0 }; cur.pen[w] += p; cur.log = `${nameOf(w)} eli aldı${p ? ' (+' + p + ' ceza)' : ''}`; cur.trick = {}; cur.lead = w; cur.turn = w;
            if (!(cur.hands.arda || []).length && !(cur.hands.yagmur || []).length) { const a = cur.pen.arda, y = cur.pen.yagmur; if (a === y) cur.draw = true; else cur.winner = a < y ? 'arda' : 'yagmur'; } }); };
      }
    });
  }
  LILY.register('g-kizkacirma', { open, _t:{ legal, pen } });
})();
