// Aynı Kelime: ikiniz aynı anda bir kelime yazarsınız (yazılanlar ikiniz de gönderince açılır). Farklıysa iki kelimenin "ortası" için yeni tur; aynı kelimede biter.
(() => { LILY.register('g-aynikelime', { open(){
  openPage('🔁 Aynı Kelime', (body, onClean) => {
    const ref = R('aynikelime'); let d = {};
    const norm = s => String(s || '').trim().toLocaleLowerCase('tr');
    const draw = () => { const rounds = d.rounds || [], cur = d.cur || {}, mine = cur[ME], his = cur[PARTNER], last = rounds[rounds.length - 1], won = last && norm(last.arda) === norm(last.yagmur);
      body.innerHTML = `<p class="mut small">İkiniz aynı anda bir kelime yazın. Farklı çıkarsa, iki kelimenin arasındaki ortak bir kelimeyi bulmaya çalışın. Aynı kelimeyi yazınca kazanırsınız!</p>
        <div class="ak">${rounds.map((r, i) => `<div class="ak-r"><span>${esc(r.arda)}</span><b>${i + 1}</b><span>${esc(r.yagmur)}</span></div>`).join('')}</div>
        ${won ? `<p class="center qbig">🎉 ${rounds.length}. turda aynı kelime!</p><button class="btn pink full" id="akNew">Yeni oyun</button>`
          : mine ? `<p class="center mut">Kelimen gizli kaydedildi ✓ — ${his ? 'açılıyor…' : esc(nameOf(PARTNER)) + ' bekleniyor'}</p>`
          : `<div class="row2"><input id="akIn" maxlength="24" autocomplete="off" placeholder="${rounds.length ? 'Ortadaki kelime?' : 'İlk kelimen'}"><button class="btn pink" id="akOk">Gönder</button></div>`}
        ${(d.hist || []).length ? `<div class="section-title" style="padding:12px 2px 6px">Geçmiş zincirler</div>${(d.hist || []).slice(-5).reverse().map(h => `<p class="small">${esc(h)}</p>`).join('')}` : ''}`;
      const ok = $('#akOk', body); if (ok) { const inp = $('#akIn', body); inp.focus(); const go = () => { const v = inp.value.trim(); if (!v) return; ref.transaction(c => { c = c || {}; c.cur = c.cur || {}; c.cur[ME] = v.slice(0, 24); if (c.cur.arda && c.cur.yagmur) { c.rounds = (c.rounds || []).concat({ arda:c.cur.arda, yagmur:c.cur.yagmur }); c.cur = {}; const r = c.rounds[c.rounds.length - 1]; if (norm(r.arda) === norm(r.yagmur)) c.hist = (c.hist || []).concat(c.rounds.map(x => x.arda + '/' + x.yagmur).join(' → ') + ` (${c.rounds.length} tur)`).slice(-20); } return c; }).then(() => pushTo(PARTNER, { title:'🔁 Aynı Kelime', body:`${nameOf(ME)} kelimesini yazdı`, tag:'game', url:'./' })); }; ok.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; }
      const nw = $('#akNew', body); if (nw) nw.onclick = () => ref.update({ rounds:null, cur:null });
      if (won && !draw._c) { draw._c = 1; confetti(['🎉', '💞'], 20); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();
