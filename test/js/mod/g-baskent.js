(() => { const pick = (a, n) => CARD.shuffle(a).slice(0, n);
  const go = async () => { const [Y, U] = await Promise.all([loadMod('g-yaris'), loadMod('d-ulke')]); const L = U.list;
    Y.race({ id:'baskent', title:'🏛️ Başkent Yarışı', rounds:10, rules:'Ülkenin başkentini ilk doğru seçen puanı alır. Yanlış seçim o soruda seni kilitler.', intro:'10 ülke, 4 şık. Hızlı olan kazanır.',
      gen:() => { const [c, ...w] = pick(L, 1).concat(pick(L.filter(x => x[1] !== '' ), 6)); const others = [...new Set(w.map(x => x[1]).filter(x => x !== c[1]))].slice(0, 3); const opts = CARD.shuffle([c[1], ...others]); return { q:`${c[2]} ${c[0]}`, opts, a:opts.indexOf(c[1]), show:c[1] }; },
      check:(q, v) => +v === q.a }); };
  LILY.register('g-baskent', { open:go }); })();
