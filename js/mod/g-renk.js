// Renk Kartları (özgün tasarım): rengi ya da sayıyı eşle. ⊘ = rakip atlar, ⇄ = (2 kişide) rakip atlar, +2, 🌈 renk seç, 🌈+4. Elini ilk bitiren kazanır.
(() => {
  const COL = { k:'#e5484d', s:'#f5b301', y:'#2e9d57', m:'#2f7ae5' }, CN = { k:'Kırmızı', s:'Sarı', y:'Yeşil', m:'Mavi' };
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const deck = () => { const d = []; for (const c of 'ksym') { d.push(c + '0'); for (let n = 1; n <= 9; n++) d.push(c + n, c + n); for (const x of ['S', 'R', 'D']) d.push(c + x, c + x); } for (let i = 0; i < 4; i++) d.push('wW', 'w4'); return CARD.shuffle(d); };
  const lbl = c => ({ S:'⊘', R:'⇄', D:'+2', W:'🌈', 4:'+4' })[c[1]] || c[1];
  const ok = (c, top, col) => c[0] === 'w' || c[0] === col || (top[0] !== 'w' && c[1] === top[1]);
  const init = first => { const d = deck(); let i = 14; while (d[i][0] === 'w' || /[SRD]/.test(d[i][1])) i++; const top = d[i]; const rest = d.filter((_, k) => k >= 14 && k !== i);
    return { v:1, turn:first, hands:{ arda:d.slice(0, 7), yagmur:d.slice(7, 14) }, deck:rest, disc:[top], col:top[0], drew:false, log:'' }; };
  const cardH = (c, o = {}) => `<button class="uc" style="--c:${c[0] === 'w' ? 'conic-gradient(#e5484d 0 25%,#f5b301 0 50%,#2e9d57 0 75%,#2f7ae5 0)' : COL[c[0]]}" ${o.attr || ''} ${o.dis ? 'disabled' : ''}><b>${lbl(c)}</b></button>`;
  function open(){
    tbGame({ id:'renk', title:'🌈 Renk Kartları', init,
      rules:'Ortadaki kartla aynı renkte ya da aynı sayıda/simgede bir kart at. ⊘ ve ⇄ rakibin sırasını atlatır, +2 rakibe 2 kart çektirir ve sırası geçer, 🌈 ile renk seçersin, 🌈+4 rakibe 4 kart çektirir. Atacak kartın yoksa desteden çek; çektiğin kart uyuyorsa atabilir, yoksa "Pas" dersin. Elinde tek kart kalınca "Tek!" yazar. Elini ilk bitiren kazanır.',
      status:d => d.winner ? null : { t:`Renk: ${CN[d.col] || ''} · ${nameOf(opp(ME))}: ${((d.hands || {})[opp(ME)] || []).length} kart${((d.hands || {})[opp(ME)] || []).length === 1 ? ' — Tek!' : ''} · ${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"}`, c:d.turn === ME ? 'mine' : '' },
      render(ctx, d){
        const top = (d.disc || []).slice(-1)[0] || 'k0', mine = (d.hands || {})[ME] || [], my = d.turn === ME && !d.winner;
        ctx.el.innerHTML = `<div class="uc-mid"><button class="uc back" id="ucD" ${!my || d.drew ? 'disabled' : ''}><b>Çek</b></button>${cardH(top)}<i class="uc-col" style="background:${COL[d.col]}"></i></div>
          ${d.log ? `<p class="small center">${esc(d.log)}</p>` : ''}
          <div class="uc-hand">${mine.map((c, i) => cardH(c, { attr:`data-i="${i}"`, dis:!my || !ok(c, top, d.col) })).join('')}</div>
          ${my && d.drew ? '<button class="btn sec full" id="ucP" style="margin-top:8px">Pas</button>' : ''}`;
        const playIdx = (i, col) => ctx.act(cur => { const h = cur.hands[ME] || [], c = h[i], tp = cur.disc[cur.disc.length - 1]; if (!c || !ok(c, tp, cur.col)) return false;
          cur.hands[ME] = h.filter((_, k) => k !== i); cur.disc = cur.disc.concat(c).slice(-20); cur.col = c[0] === 'w' ? col : c[0]; cur.drew = false;
          const o = opp(ME), draw = n => { for (let k = 0; k < n; k++) { if (!cur.deck.length) cur.deck = CARD.shuffle(cur.disc.slice(0, -1)), cur.disc = cur.disc.slice(-1); if (cur.deck.length) { cur.hands[o] = (cur.hands[o] || []).concat(cur.deck[0]); cur.deck = cur.deck.slice(1); } } };
          let again = false; if ('SR'.includes(c[1]) && c[0] !== 'w') again = true; if (c[1] === 'D' && c[0] !== 'w') { draw(2); again = true; } if (c === 'w4') { draw(4); again = true; }
          cur.log = `${nameOf(ME)} ${c[0] === 'w' ? '🌈 ' + CN[col] + (c === 'w4' ? ' +4' : '') : CN[c[0]] + ' ' + lbl(c)} attı`;
          if (!cur.hands[ME].length) { cur.winner = ME; return; } cur.turn = again ? ME : o; });
        ctx.el.onclick = e => {
          const b = e.target.closest('[data-i]');
          if (b && my) { const i = +b.dataset.i, c = mine[i]; if (c[0] === 'w') openSheet(`<h3>Renk seç</h3><div class="opts">${Object.keys(COL).map(k => `<button data-cc="${k}" style="background:${COL[k]};color:#fff">${CN[k]}</button>`).join('')}</div>`, s => { s.onclick = e2 => { const x = e2.target.closest('[data-cc]'); if (x) { closeSheet(); playIdx(i, x.dataset.cc); } }; }); else playIdx(i); return; }
          if (e.target.closest('#ucD') && my) ctx.act(cur => { if (cur.drew) return false; if (!cur.deck.length) { cur.deck = CARD.shuffle(cur.disc.slice(0, -1)); cur.disc = cur.disc.slice(-1); } if (!cur.deck.length) return false; cur.hands[ME] = (cur.hands[ME] || []).concat(cur.deck[0]); cur.deck = cur.deck.slice(1); cur.drew = true; });
          if (e.target.closest('#ucP') && my) ctx.act(cur => { cur.drew = false; cur.turn = opp(ME); cur.log = `${nameOf(ME)} pas geçti`; });
        };
      }
    });
  }
  LILY.register('g-renk', { open, _t:{ ok, deck } });
})();
