// Batak (2 kişilik): 13'er kart. İhale (en az 5), ihaleyi alan kozu seçer. Renge uy, yoksa koz at (koz zorunlu), ihaleyi tutturan ihale kadar puan alır, tutamayan o kadar kaybeder. 3 elde toplam puanı yüksek olan kazanır.
(() => {
  const opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const sortH = h => h.slice().sort((a, b) => CARD.S.indexOf(CARD.suit(a)) - CARD.S.indexOf(CARD.suit(b)) || CARD.val(a) - CARD.val(b));
  const deal = (first, base) => { const dk = CARD.shuffle(CARD.deck()); return Object.assign(base || {}, { hands:{ arda:sortH(dk.slice(0, 13)), yagmur:sortH(dk.slice(13, 26)) }, phase:'bid', bid:{}, bidder:null, koz:null, trick:{}, tricks:{ arda:0, yagmur:0 }, kozOpen:false, turn:first, lead:null, dealer:first }); };
  const init = first => deal(first, { v:1, hand:1, tot:{ arda:0, yagmur:0 }, log:'' });
  const legal = (d, u) => { const h = d.hands[u] || [], led = (d.trick || {})[opp(u)];
    if (led) { const s = CARD.suit(led), f = h.filter(c => CARD.suit(c) === s); if (f.length) { const hi = f.filter(c => CARD.val(c) > CARD.val(led)); return hi.length ? hi : f; } const k = h.filter(c => CARD.suit(c) === d.koz); return k.length ? k : h; }
    const nk = h.filter(c => CARD.suit(c) !== d.koz); return d.kozOpen || !nk.length ? h : nk; };
  const beats = (a, b, koz) => CARD.suit(b) === CARD.suit(a) ? CARD.val(b) > CARD.val(a) : CARD.suit(b) === koz;
  function open(){
    tbGame({ id:'batak', title:'♠️ Batak (2 kişi)', init,
      rules:'Her ele 13\'er kart dağıtılır. Önce ihale: kaç el alacağını söyle (5–13) ya da pas. İhaleyi alan kozu seçer ve ilk kartı atar. Açılan renge uymak zorunlu, uyabiliyorsan yükseltmek zorunlu; o renk yoksa koz atmak zorunlu. Koz kırılmadan kozla el açılmaz. İhaleyi tutturan ihale kadar puan alır, tutturamayan o kadar kaybeder; diğerinin aldığı her el 1 puan. 3 elin sonunda toplamı yüksek olan kazanır.',
      status:d => { if (d.winner || d.draw) return null; const t = d.tot || {}; return { t:`El ${d.hand}/3 · Toplam ${nameOf('arda')} ${t.arda || 0} – ${t.yagmur || 0} ${nameOf('yagmur')}${d.koz ? ' · Koz ' + d.koz : ''}${d.bidder ? ' · İhale ' + nameOf(d.bidder) + ' ' + d.bid[d.bidder] : ''}`, c:d.turn === ME ? 'mine' : '' }; },
      render(ctx, d){
        const my = d.turn === ME && !d.winner && !d.draw, o = opp(ME), h = (d.hands || {})[ME] || [];
        let top = '';
        if (d.phase === 'bid') top = my ? `<p class="center">İhalen?</p><div class="opts" style="grid-template-columns:repeat(5,minmax(0,1fr))">${[5,6,7,8,9,10,11,12,13].map(n => `<button data-bid="${n}" ${n <= Math.max(4, ...Object.values(d.bid || {}).map(Number).filter(Boolean)) ? 'disabled' : ''}>${n}</button>`).join('')}<button data-bid="0">Pas</button></div>` : `<p class="center mut">${esc(nameOf(d.turn))} ihale veriyor…</p>`;
        else if (d.phase === 'koz') top = my ? `<p class="center">Kozu seç</p><div class="opts">${CARD.S.map(s => `<button data-koz="${s}" style="font-size:26px;${/[♥♦]/.test(s) ? 'color:#d61f3c' : ''}">${s}</button>`).join('')}</div>` : `<p class="center mut">${esc(nameOf(d.turn))} kozu seçiyor…</p>`;
        else { const t = d.trick || {}; top = `<p class="mut small">${esc(nameOf(o))} · ${(d.hands[o] || []).length} kart · aldığı el: ${(d.tricks || {})[o] || 0}</p><div class="trick"><div>${t[o] ? CARD.html(t[o]) : '<span class="pcard ghost"></span>'}</div><div>${t[ME] ? CARD.html(t[ME]) : '<span class="pcard ghost"></span>'}</div></div><p class="mut small center">Senin aldığın: ${(d.tricks || {})[ME] || 0}</p>`; }
        const lg = new Set(d.phase === 'play' && my ? legal(d, ME) : []);
        ctx.el.innerHTML = top + (d.log ? `<p class="small center">${esc(d.log)}</p>` : '') + `<div class="hand">${h.map(c => `<button class="hcard ${d.phase === 'play' && !lg.has(c) ? 'dim' : ''}" data-c="${esc(c)}">${CARD.html(c)}</button>`).join('')}</div>`;
        ctx.el.onclick = e => {
          const bd = e.target.closest('[data-bid]'); if (bd && my) { const n = +bd.dataset.bid; ctx.act(cur => { cur.bid = cur.bid || {}; cur.bid[ME] = n; const o2 = opp(ME);
              if (cur.bid[o2] !== undefined) { const a = cur.bid.arda || 0, y = cur.bid.yagmur || 0; if (!a && !y) { cur.bid[cur.dealer] = 5; }
                const b = (cur.bid.arda || 0) >= (cur.bid.yagmur || 0) ? 'arda' : 'yagmur'; cur.bidder = b; cur.phase = 'koz'; cur.turn = b; } else cur.turn = o2; }); return; }
          const kz = e.target.closest('[data-koz]'); if (kz && my) { ctx.act(cur => { cur.koz = kz.dataset.koz; cur.phase = 'play'; cur.lead = ME; cur.turn = ME; }); return; }
          const b = e.target.closest('[data-c]'); if (!b || !my || d.phase !== 'play') return; const c = b.dataset.c; if (!lg.has(c)) { toast('Bu kartı atamazsın (renge uy / yükselt / koz)'); return; }
          ctx.act(cur => { if (!legal(cur, ME).includes(c)) return false; cur.hands[ME] = cur.hands[ME].filter(x => x !== c); cur.trick = cur.trick || {}; cur.trick[ME] = c; if (CARD.suit(c) === cur.koz) cur.kozOpen = true;
            const o2 = opp(ME); if (!cur.trick[o2]) { cur.turn = o2; return; }
            const ld = cur.lead, a = cur.trick[ld], f = cur.trick[opp(ld)], w = beats(a, f, cur.koz) ? opp(ld) : ld;
            cur.tricks[w] = (cur.tricks[w] || 0) + 1; cur.trick = {}; cur.lead = w; cur.turn = w;
            if (!cur.hands.arda.length && !cur.hands.yagmur.length) { const bdr = cur.bidder, need = cur.bid[bdr], got = cur.tricks[bdr], oth = opp(bdr);
              cur.tot[bdr] = (cur.tot[bdr] || 0) + (got >= need ? need : -need); cur.tot[oth] = (cur.tot[oth] || 0) + (cur.tricks[oth] || 0);
              cur.log = `${cur.hand}. el: ${nameOf(bdr)} ${need} ihale, ${got} el aldı → ${got >= need ? 'tuttu ✅' : 'battı ❌'}`;
              if (cur.hand >= 3) { const x = cur.tot.arda, y = cur.tot.yagmur; if (x === y) cur.draw = true; else cur.winner = x > y ? 'arda' : 'yagmur'; return; }
              cur.hand++; deal(opp(cur.dealer), cur); } }); };
      }
    });
  }
  LILY.register('g-batak', { open, _t:{ legal, beats } });
})();
