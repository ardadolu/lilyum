// Tabu: anlatan kartı görür, yasaklı kelimeleri kullanmadan ipucu yazar; diğeri tahmin eder. 60 sn'lik turlar, 2'şer tur. Çok kart anlatan kazanır.
(() => {
  const CARDS = [['Deniz',['su','mavi','dalga','tuzlu','plaj']],['Kahve',['içecek','fincan','türk','kafein','sabah']],['Telefon',['aramak','mesaj','ekran','cep','şarj']],['Kitap',['okumak','sayfa','yazar','roman','kütüphane']],['Yağmur',['su','bulut','şemsiye','ıslak','hava']],
    ['Doğum günü',['pasta','mum','hediye','yaş','kutlama']],['Sinema',['film','perde','patlamış mısır','bilet','koltuk']],['Uçak',['uçmak','pilot','havalimanı','kanat','yolcu']],['Dondurma',['soğuk','külah','tatlı','yaz','çikolata']],['Kar',['beyaz','kış','soğuk','kardan adam','yağmak']],
    ['Öpücük',['dudak','sevgili','yanak','aşk','öpmek']],['Gitar',['müzik','tel','çalmak','enstrüman','akor']],['Kedi',['miyav','hayvan','tüy','fare','pati']],['Okul',['öğretmen','ders','sınıf','öğrenci','teneffüs']],['Saat',['zaman','dakika','kol','akrep','yelkovan']],
    ['Futbol',['top','gol','maç','takım','kale']],['Hastane',['doktor','hemşire','hasta','ameliyat','ilaç']],['Pizza',['italyan','peynir','dilim','hamur','fırın']],['Aşk',['sevgi','kalp','sevgili','romantik','duygu']],['Ay',['gece','gökyüzü','dolunay','yıldız','dünya']],
    ['Tatil',['deniz','otel','izin','yaz','gezi']],['Rüya',['uyku','gece','görmek','kâbus','yatak']],['Diş fırçası',['macun','ağız','temizlik','banyo','sabah']],['Bisiklet',['pedal','tekerlek','sürmek','zincir','iki']],['Çay',['bardak','demlik','sıcak','şeker','içecek']],
    ['Selfie',['fotoğraf','telefon','kendi','poz','kamera']],['Yastık',['uyku','yatak','baş','yumuşak','kılıf']],['Mektup',['zarf','yazmak','posta','kağıt','pul']],['Piknik',['çimen','örtü','sepet','doğa','yemek']],['Balon',['şişirmek','hava','uçmak','renkli','patlamak']],
    ['Sınav',['soru','test','not','ders','kopya']],['Ayna',['yansıma','bakmak','cam','görüntü','duvar']],['Ateş',['yanmak','sıcak','alev','duman','kamp']],['Pasta',['doğum günü','krema','tatlı','dilim','mum']],['Köpek',['havlamak','hayvan','sadık','kuyruk','mama']],
    ['Kış',['kar','soğuk','mevsim','aralık','mont']],['Gelin',['düğün','beyaz','damat','gelinlik','evlenmek']],['Yüzük',['parmak','evlilik','altın','takmak','nişan']],['Otobüs',['şoför','durak','yolcu','bilet','araç']],['Ekmek',['fırın','un','dilim','kahvaltı','buğday']],
    ['Güneş',['sıcak','sarı','yaz','gökyüzü','ışık']],['Şemsiye',['yağmur','açmak','ıslak','sap','korumak']],['Kalem',['yazmak','kağıt','uç','silgi','kurşun']],['Market',['alışveriş','kasa','raf','sepet','para']],['Battaniye',['örtü','sıcak','yatak','kış','sarınmak']],
    ['Çikolata',['tatlı','kakao','sütlü','bitter','şeker']],['Penguen',['kuş','buz','kutup','siyah beyaz','yüzmek']],['Fotoğraf',['çekmek','kamera','anı','poz','albüm']],['Müze',['tarih','eser','sergi','gezmek','eski']],['Bebek',['küçük','ağlamak','anne','emzik','doğmak']]];
  const opp = u => u === 'arda' ? 'yagmur' : 'arda', DUR = 60000, ROUNDS = 4;
  const norm = s => String(s).toLocaleLowerCase('tr').replace(/[^a-zçğıöşü ]/g, '').trim();
  const newCard = used => { const free = CARDS.map((_, i) => i).filter(i => !(used || []).includes(i)); return free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(Math.random() * CARDS.length); };
  let tm = null;
  function open(){
    tbGame({ id:'tabu', title:'🚫 Tabu', turnBased:false, live:'Anlatan ipucu yazar, diğeri tahmin eder',
      init:first => ({ v:1, turn:first, desc:first, round:0, t0:0, card:-1, used:[], pts:{ arda:0, yagmur:0 }, clues:[], passes:0, guesses:[] }),
      cleanup(){ clearInterval(tm); },
      rules:'Anlatan, kartın üstündeki kelimeyi yasaklı kelimeleri ve kelimenin kendisini kullanmadan ipucu yazarak anlatır (aranızda sesli de anlatabilirsiniz!). Diğeri tahminini yazar. Bilinen her kart anlatana 1 puan. Her tur 60 saniye, toplam 4 tur (ikişer kez anlatırsınız). Turda en fazla 3 pas.',
      status:d => { if (d.winner || d.draw) return null; const left = d.t0 ? Math.max(0, DUR - (Date.now() - d.t0)) : 0; return { t:`Tur ${Math.max(1, d.round)}/${ROUNDS} · Anlatan: ${nameOf(d.desc)} · ${nameOf('arda')} ${(d.pts || {}).arda || 0} – ${(d.pts || {}).yagmur || 0} ${nameOf('yagmur')}${left ? ' · ⏱️ ' + Math.ceil(left / 1000) : ''}`, c:d.desc === ME ? 'mine' : '' }; },
      render(ctx, d){
        clearInterval(tm);
        const running = d.t0 && Date.now() - d.t0 < DUR, isD = d.desc === ME;
        const finishRound = cur => { cur.t0 = 0; cur.card = -1; cur.clues = []; cur.guesses = []; if (cur.round >= ROUNDS) { const a = cur.pts.arda || 0, y = cur.pts.yagmur || 0; if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; } else cur.desc = opp(cur.desc); };
        if (!running) {
          ctx.el.innerHTML = (d.round && d.t0 ? '<p class="center">⏱️ Süre doldu!</p>' : '') + (d.round && !d.t0 ? `<p class="center mut">Sıradaki anlatıcı: <b>${esc(nameOf(d.desc))}</b></p>` : `<p class="center mut">İlk anlatan: <b>${esc(nameOf(d.desc))}</b></p>`)
            + (d.t0 ? '<button class="btn sec full" id="tbEnd">Turu bitir</button>' : (isD ? '<button class="btn pink full" id="tbGo">▶ Turu başlat (60 sn)</button>' : `<p class="center small">${esc(nameOf(d.desc))} turu başlatınca tahmin kutusu açılır.</p>`));
          ctx.el.onclick = e => { if (e.target.closest('#tbGo')) ctx.act(cur => { if (cur.t0 && Date.now() - cur.t0 < DUR) return false; cur.round = (cur.round || 0) + 1; cur.t0 = Date.now(); cur.card = newCard(cur.used); cur.used = (cur.used || []).concat(cur.card).slice(-45); cur.passes = 0; cur.clues = []; cur.guesses = []; }, { any:true });
            if (e.target.closest('#tbEnd')) ctx.act(cur => { if (!cur.t0 || Date.now() - cur.t0 < DUR) return false; finishRound(cur); }, { any:true }); };
          if (d.t0 && !running && isD) ctx.act(cur => { if (!cur.t0 || Date.now() - cur.t0 < DUR) return false; finishRound(cur); }, { any:true });
          return;
        }
        const c = CARDS[d.card] || ['?', []], clues = d.clues || [], gs = d.guesses || [];
        ctx.el.innerHTML = (isD ? `<div class="tabu-card"><b>${esc(c[0])}</b>${c[1].map(x => `<span>${esc(x)}</span>`).join('')}</div>` : `<div class="tabu-card hidden-c"><b>?</b><span>${esc(nameOf(d.desc))} anlatıyor</span></div>`)
          + `<div class="tabu-log">${clues.map(x => `<p>💬 ${esc(x)}</p>`).join('')}${gs.map(x => `<p class="mut">🤔 ${esc(x)}</p>`).join('')}</div>`
          + (isD ? `<div class="row2"><input id="tbIn" autocomplete="off" placeholder="İpucu yaz"><button class="btn pink" id="tbClue">Gönder</button></div><button class="btn ghost full" id="tbPass" ${d.passes >= 3 ? 'disabled' : ''} style="margin-top:6px">Pas (${3 - (d.passes || 0)} kaldı)</button>`
            : `<div class="row2"><input id="tbIn" autocomplete="off" placeholder="Tahminin"><button class="btn pink" id="tbGuess">Tahmin et</button></div>`);
        const inp = $('#tbIn', ctx.el); setTimeout(() => inp && inp.focus(), 30);
        const send = () => { const v = inp.value.trim(); if (!v) return; inp.value = '';
          if (isD) { const n = norm(v), bad = [c[0], ...c[1]].map(norm).find(w => n.includes(w)); if (bad) { toast(`🚫 Yasaklı kelime: "${bad}"`); return; } ctx.act(cur => { cur.clues = (cur.clues || []).concat(v.slice(0, 80)).slice(-8); }, { any:true }); }
          else ctx.act(cur => { if (!cur.t0 || Date.now() - cur.t0 > DUR) return false; const card = CARDS[cur.card]; if (card && norm(v) === norm(card[0])) { cur.pts[cur.desc] = (cur.pts[cur.desc] || 0) + 1; cur.card = newCard(cur.used); cur.used = (cur.used || []).concat(cur.card).slice(-45); cur.clues = []; cur.guesses = []; } else cur.guesses = (cur.guesses || []).concat(v.slice(0, 40)).slice(-6); }, { any:true }).then(() => { const d2 = ctx.d; if (d2 && !(d2.guesses || []).length) { toast('✅ Bildin!'); vibrate(20); } }); };
        ctx.el.onclick = e => { if (e.target.closest('#tbClue,#tbGuess')) send(); if (e.target.closest('#tbPass')) ctx.act(cur => { if ((cur.passes || 0) >= 3) return false; cur.passes = (cur.passes || 0) + 1; cur.card = newCard(cur.used); cur.used = (cur.used || []).concat(cur.card).slice(-45); cur.clues = []; cur.guesses = []; }, { any:true }); };
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
        tm = setInterval(() => { const left = DUR - (Date.now() - d.t0); const p = $('.status-pill', ctx.body); if (left <= 0) { clearInterval(tm); ctx.redraw(); } else if (p) p.textContent = p.textContent.replace(/⏱️ \d+/, '⏱️ ' + Math.ceil(left / 1000)); }, 1000);
      }
    });
  }
  LILY.register('g-tabu', { open });
})();
