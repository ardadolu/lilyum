// Mayın Tarlası (birlikte): aynı tahtayı ikiniz birlikte temizlersiniz. Uzun bas = bayrak.
(() => {
  const R0 = 12, C0 = 9, M = 16;
  const nbrs = i => { const r = Math.floor(i / C0), c = i % C0, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < R0 && cc >= 0 && cc < C0) o.push(rr * C0 + cc); } return o; };
  const init = () => ({ v:1, mines:'', open:'0'.repeat(R0 * C0), flag:'0'.repeat(R0 * C0), state:'new', turn:'arda', t0:0 });
  const place = safe => { const ban = new Set([safe, ...nbrs(safe)]), m = new Set(); while (m.size < M) { const i = Math.floor(Math.random() * R0 * C0); if (!ban.has(i)) m.add(i); } return [...m].sort((a, b) => a - b).join(','); };
  function open(){
    tbGame({ id:'mayin', title:'💣 Mayın Tarlası', init, turnBased:false, live:'Birlikte temizleyin — dokun: aç · uzun bas: bayrak',
      rules:'Tahta ikinizde aynı. Dokunarak kare açın; sayı, çevresindeki mayın sayısıdır. Mayın olduğunu düşündüğünüz kareye uzun basıp bayrak koyun. Tüm güvenli kareler açılınca ikiniz birden kazanırsınız.',
      status:d => d.state === 'lost' ? { t:`💥 Mayına basıldı (${nameOf(d.by || ME)}) — Yeni Oyun'a bas`, c:'end' } : d.state === 'won' ? { t:`🎉 Temizlediniz! ${Math.round((d.tEnd - d.t0) / 1000)} sn`, c:'end' } : { t:`💣 ${M - [...d.flag].filter(x => x === '1').length} mayın kaldı`, c:'' },
      render(ctx, d){
        const mines = new Set(String(d.mines || '').split(',').filter(Boolean).map(Number)), cnt = i => nbrs(i).filter(j => mines.has(j)).length;
        const colors = ['', '#3797f0', '#2e9d57', '#e0453b', '#6a4cf0', '#b5651d', '#0aa', '#333', '#999'];
        ctx.el.innerHTML = `<div class="tb-grid ms" style="grid-template-columns:repeat(${C0},minmax(0,1fr));grid-template-rows:repeat(${R0},minmax(0,1fr));aspect-ratio:${C0}/${R0}">${[...d.open].map((o, i) => {
          const end = d.state === 'lost' && mines.has(i);
          if (o === '1' || end) { const n = mines.has(i) ? -1 : cnt(i); return `<button data-i="${i}" class="op">${n < 0 ? '💣' : n ? `<b style="color:${colors[n]}">${n}</b>` : ''}</button>`; }
          return `<button data-i="${i}" class="cl">${d.flag[i] === '1' ? '🚩' : ''}</button>`; }).join('')}</div>`;
        let lp = null, fired = false;
        const tap = (i, flag) => ctx.act(cur => {
          if (cur.state === 'lost' || cur.state === 'won') return false;
          if (flag) { if (cur.open[i] === '1') return false; cur.flag = cur.flag.slice(0, i) + (cur.flag[i] === '1' ? '0' : '1') + cur.flag.slice(i + 1); return; }
          if (cur.flag[i] === '1' || cur.open[i] === '1') return false;
          if (!cur.mines) { cur.mines = place(i); cur.state = 'play'; cur.t0 = Date.now(); }
          const ms = new Set(cur.mines.split(',').map(Number));
          if (ms.has(i)) { cur.state = 'lost'; cur.by = ME; return; }
          const a = cur.open.split(''), st = [i];
          while (st.length) { const k = st.pop(); if (a[k] === '1') continue; a[k] = '1'; if (!nbrs(k).some(j => ms.has(j))) nbrs(k).forEach(j => { if (a[j] !== '1' && cur.flag[j] !== '1') st.push(j); }); }
          cur.open = a.join('');
          if (a.filter(x => x === '1').length === R0 * C0 - M) { cur.state = 'won'; cur.tEnd = Date.now(); }
        }, { any:true }).then(() => { const v = ctx.d; if (v && v.state === 'won') confetti(['🎉', '💖'], 24); });
        ctx.el.onpointerdown = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; fired = false; lp = setTimeout(() => { fired = true; vibrate(25); tap(+bt.dataset.i, true); }, 450); };
        ctx.el.onpointerup = ctx.el.onpointerleave = () => clearTimeout(lp);
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt || fired) return; tap(+bt.dataset.i, false); };
        ctx.el.oncontextmenu = e => e.preventDefault();
      }
    });
  }
  LILY.register('g-mayin', { open });
})();
