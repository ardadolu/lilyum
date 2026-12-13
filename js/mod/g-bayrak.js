(() => { const pick = (a, n) => CARD.shuffle(a).slice(0, n);
  const go = async () => { const [Y, U] = await Promise.all([loadMod('g-yaris'), loadMod('d-ulke')]); const L = U.list.filter(x => x[0] !== 'Kosova');
    Y.race({ id:'bayrak', title:'🏳️ Bayrak Bil', rounds:10, rules:'Bayrağın hangi ülkeye ait olduğunu ilk doğru seçen puanı alır. Yanlış seçim o soruda seni kilitler.', intro:'10 bayrak, 4 şık.',
      gen:() => { const c = pick(L, 1)[0], others = pick(L.filter(x => x[0] !== c[0] && x[2] !== c[2]), 3).map(x => x[0]); const opts = CARD.shuffle([c[0], ...others]);
        return { q:c[2], html:`<span style="font-size:84px;line-height:1">${c[2]}</span>`, opts, a:opts.indexOf(c[0]), show:c[0] }; },
      check:(q, v) => +v === q.a }); };
  LILY.register('g-bayrak', { open:go }); })();
