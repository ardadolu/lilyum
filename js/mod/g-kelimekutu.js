// Kelime Kutusu: 4×4 harf, 2 dakika. Komşu harfleri (çapraz dahil) birleştirerek en az 3 harfli kelimeler bul. Bilinmeyen kelimeleri rakibin onaylar.
(() => {
  const N = 4, BAG = 'aaaaaaeeeeeeiiiııınnnnrrrrllllkkkdddmmmyyyttssuuoobbüşzgçğcphvföj';
  const nb = (i, j) => { const r1 = i >> 2, c1 = i & 3, r2 = j >> 2, c2 = j & 3; return i !== j && Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1; };
  const traceable = (g, w) => { const L = [...w]; const dfs = (k, i, used) => { if (g[i] !== L[k]) return false; if (k === L.length - 1) return true; used.add(i); for (let j = 0; j < 16; j++) if (!used.has(j) && nb(i, j) && dfs(k + 1, j, used)) { used.delete(i); return true; } used.delete(i); return false; };
    for (let i = 0; i < 16; i++) if (dfs(0, i, new Set())) return true; return false; };
  const pts = w => w.length <= 3 ? 1 : w.length === 4 ? 2 : w.length === 5 ? 3 : w.length === 6 ? 5 : 8;
  const DUR = 120000;
  let tm = null;
  async function open(){
    const K = await loadMod('d-kelime'), trN = s => String(s).toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '');
    tbGame({ id:'kelimekutu', title:'🔠 Kelime Kutusu', turnBased:false, live:'2 dakikada en çok kelimeyi bulun',
      init:() => ({ v:1, turn:'arda', g:'', t0:0, words:{}, rej:{}, done:{} }),
      cleanup(){ clearInterval(tm); },
      rules:'Başlat\'a basınca 2 dakika başlar. Yan yana, alt alta ya da çapraz komşu harfleri sırayla kullanarak en az 3 harfli kelime yaz (aynı kutu bir kelimede bir kez). Süre bitince listeler açılır; sözlükte olmayan kelimeleri rakibin reddedebilir. Puan: 3 harf 1, 4 harf 2, 5 harf 3, 6 harf 5, 7+ harf 8. İkinizin de bulduğu kelime puan vermez.',
      status:d => { if (d.winner || d.draw) return null; if (!d.t0) return { t:'Hazır olunca başlat', c:'' }; const left = Math.max(0, DUR - (Date.now() - d.t0)); return { t:left ? `⏱️ ${Math.ceil(left / 1000)} sn` : 'Süre bitti — kelimeleri kontrol edin', c:left ? 'mine' : 'end' }; },
      render(ctx, d){
        clearInterval(tm);
        if (!d.g) { ctx.el.innerHTML = '<button class="btn pink full" id="kkGo">▶ Başlat</button>'; $('#kkGo', ctx.el).onclick = () => ctx.act(cur => { if (cur.g) return false; cur.g = Array.from({ length:16 }, () => BAG[Math.floor(Math.random() * BAG.length)]).join(''); cur.t0 = Date.now(); }, { any:true }); return; }
        const left = DUR - (Date.now() - d.t0), mineW = Object.keys((d.words || {})[ME] || {}), o = ME === 'arda' ? 'yagmur' : 'arda', hisW = Object.keys((d.words || {})[o] || {});
        if (left > 0) {
          ctx.el.innerHTML = `<div class="tb-grid kk" style="grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr))">${[...d.g].map(x => `<button>${x.toLocaleUpperCase('tr')}</button>`).join('')}</div>
            <div class="row2" style="margin-top:10px"><input id="kkIn" autocomplete="off" autocapitalize="none" placeholder="Kelime yaz"><button class="btn pink" id="kkAdd">Ekle</button></div>
            <p class="small" style="margin-top:8px">${mineW.length ? mineW.map(w => esc(w.toLocaleUpperCase('tr'))).join(' · ') : '<span class="mut">Henüz kelime yok</span>'}</p><p class="mut small">${esc(nameOf(o))}: ${hisW.length} kelime</p>`;
          const inp = $('#kkIn', ctx.el), add = () => { const w = trN(inp.value); inp.value = ''; inp.focus(); if (w.length < 3) { toast('En az 3 harf'); return; } if (!traceable(d.g, [...w])) { toast('Bu kelime tabloda kurulamıyor'); return; } if (mineW.includes(w)) return; ctx.act(cur => { cur.words = cur.words || {}; cur.words[ME] = cur.words[ME] || {}; cur.words[ME][w] = 1; }, { any:true }); };
          $('#kkAdd', ctx.el).onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }; setTimeout(() => inp.focus(), 30);
          tm = setInterval(() => { if (Date.now() - d.t0 >= DUR) { clearInterval(tm); ctx.redraw(); } else { const p = $('.status-pill', ctx.body); if (p) p.textContent = `⏱️ ${Math.ceil((DUR - (Date.now() - d.t0)) / 1000)} sn`; } }, 1000);
          return;
        }
        const both = new Set(mineW.filter(w => hisW.includes(w))), rej = d.rej || {};
        const valid = (u, w) => !both.has(w) && !(rej[u] || {})[w], score = u => Object.keys((d.words || {})[u] || {}).filter(w => valid(u, w)).reduce((t, w) => t + pts(w), 0);
        const list = u => Object.keys((d.words || {})[u] || {}).map(w => { const known = K.has(w), r = (rej[u] || {})[w]; return `<span class="kk-w ${both.has(w) ? 'dup' : ''} ${r ? 'rej' : ''}">${esc(w.toLocaleUpperCase('tr'))} <small>${pts(w)}</small>${!known && u !== ME && !both.has(w) ? `<button class="mini-btn" data-rj="${esc(w)}">${r ? 'Geri al' : 'Reddet'}</button>` : ''}</span>`; }).join('') || '<span class="mut">—</span>';
        ctx.el.innerHTML = `<p><b>${esc(nameOf(ME))}</b> · ${score(ME)} puan</p><div class="kk-l">${list(ME)}</div><p style="margin-top:10px"><b>${esc(nameOf(o))}</b> · ${score(o)} puan</p><div class="kk-l">${list(o)}</div>
          <p class="mut small" style="margin-top:8px">Üstü çizili: ikinizin de bulduğu. Sözlükte olmayan kelimeleri reddedebilirsin.</p>${(d.done || {})[ME] ? '<p class="small center">Onayladın — rakibini bekle</p>' : '<button class="btn pink full" id="kkOk">Onayla ve sonucu gör</button>'}`;
        ctx.el.onclick = e => { const rj = e.target.closest('[data-rj]'); if (rj) { const w = rj.dataset.rj; ctx.act(cur => { cur.rej = cur.rej || {}; cur.rej[o] = cur.rej[o] || {}; cur.rej[o][w] = cur.rej[o][w] ? null : 1; }, { any:true }); }
          if (e.target.closest('#kkOk')) ctx.act(cur => { cur.done = cur.done || {}; cur.done[ME] = 1; if (cur.done.arda && cur.done.yagmur) { const a = score('arda'), y = score('yagmur'); if (a === y) cur.draw = true; else cur.winner = a > y ? 'arda' : 'yagmur'; } }, { any:true }); };
      }
    });
  }
  LILY.register('g-kelimekutu', { open, _t:{ traceable } });
})();
