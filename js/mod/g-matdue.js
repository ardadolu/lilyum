(() => { const go = async () => { const Y = await loadMod('g-yaris');
  Y.race({ id:'matdue', title:'➗ Matematik Düellosu', rounds:10, rules:'Ekrana gelen işlemi ilk doğru çözen puanı alır. Yanlış cevap o soruda seni kilitler. 10 soru sonunda çok puanı olan kazanır.', intro:'10 işlem, en hızlı olan kazanır.',
    gen:n => { const lv = Math.min(3, Math.floor((n - 1) / 3)), r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); let a, b, op, ans;
      const t = r(0, lv >= 2 ? 3 : lv >= 1 ? 2 : 1);
      if (t === 0) { a = r(5, 30 + lv * 40); b = r(5, 30 + lv * 40); op = '+'; ans = a + b; } else if (t === 1) { a = r(20, 60 + lv * 40); b = r(2, a); op = '−'; ans = a - b; } else if (t === 2) { a = r(2, 9 + lv * 3); b = r(2, 9 + lv); op = '×'; ans = a * b; } else { b = r(2, 12); ans = r(2, 12); a = b * ans; op = '÷'; }
      return { q:`${a} ${op} ${b} = ?`, ans, num:true, show:String(ans) }; },
    check:(q, v) => +String(v).replace(',', '.') === q.ans });
}; LILY.register('g-matdue', { open:go }); })();
