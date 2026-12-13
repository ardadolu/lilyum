(() => { const go = async () => { const [Y, K] = await Promise.all([loadMod('g-yaris'), loadMod('d-kelime')]); const pool = K.all.filter(w => w.length >= 5 && w.length <= 8);
  const mix = w => { let s; do { s = CARD.shuffle(w.split('')).join(''); } while (s === w && w.length > 1); return s; };
  Y.race({ id:'anagram', title:'🔀 Anagram', rounds:10, rules:'Karışık harflerden doğru kelimeyi ilk yazan puanı alır. Yanlış tahmin o soruda seni kilitler, dikkatli yaz.', intro:'Harfleri doğru sıraya koy!',
    gen:() => { const w = pool[Math.floor(Math.random() * pool.length)]; return { q:mix(w).toLocaleUpperCase('tr').split('').join(' '), ans:w, hint:`${w.length} harf`, show:w.toLocaleUpperCase('tr') }; },
    check:(q, v) => Y.trN(v) === Y.trN(q.ans) || (K.has(Y.trN(v)) && Y.trN(v).split('').sort().join('') === Y.trN(q.ans).split('').sort().join('')) }); };
  LILY.register('g-anagram', { open:go }); })();
