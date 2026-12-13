// Bilgi paketi: 10 kategori, ikili canlı yarış (ilk doğru cevap puanı alır)
(() => {
  async function open(){
    const B = (await loadMod('d-bilgi')).banks;
    openSheet(`<h3>🧠 Bilgi Yarışı</h3><p class="mut small">Kategori seç; ikiniz aynı soruya aynı anda cevap verirsiniz.</p><div class="opts">${Object.entries(B).map(([k, v]) => `<button data-k="${k}">${esc(v.t)}</button>`).join('')}<button data-k="karisik">🎲 Karışık</button></div>`, b => {
      b.onclick = async e => { const x = e.target.closest('[data-k]'); if (!x) return; closeSheet(); const k = x.dataset.k, Y = await loadMod('g-yaris');
        const pool = () => k === 'karisik' ? Object.values(B).flatMap(v => v.arr) : B[k].arr, title = k === 'karisik' ? 'Karışık' : B[k].t;
        Y.race({ id:'bilgi_' + k, title:'🧠 ' + title, rounds:10, intro:`${title}: 10 soru, 4 şık.`, rules:'Aynı soruyu ikiniz aynı anda görürsünüz; ilk doğru şıkkı seçen puanı alır. Yanlış seçim o soruda seni kilitler. Sorular Ayarlar → İçerikleri düzenle\'den değiştirilebilir.',
          gen:() => { const P = pool(), q = P[Math.floor(Math.random() * P.length)], wrong = CARD.shuffle(q.slice(2)).slice(0, 3), opts = CARD.shuffle([q[1], ...wrong]); return { q:q[0], opts, a:opts.indexOf(q[1]), show:q[1] }; },
          check:(q, v) => +v === q.a }); };
    });
  }
  LILY.register('g-bilgi', { open });
})();
