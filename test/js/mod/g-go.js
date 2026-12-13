// Go 9×9: yakala, intihar yasak, basit ko kuralı; iki pas = oyun biter, alan sayımı (+6,5 komi ikinci oyuncuya)
(() => {
  const N = 9, ch = u => u === 'arda' ? 'a' : 'y', opp = u => u === 'arda' ? 'yagmur' : 'arda';
  const init = first => ({ v:1, b:'.'.repeat(N * N), turn:first, first, prev:'', passes:0, cap:{ arda:0, yagmur:0 }, last:-1 });
  const nb = i => { const r = Math.floor(i / N), c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; };
  const group = (b, i) => { const p = b[i], g = new Set([i]), st = [i]; let lib = 0; const ls = new Set();
    while (st.length) { const k = st.pop(); for (const j of nb(k)) { if (b[j] === '.') ls.add(j); else if (b[j] === p && !g.has(j)) { g.add(j); st.push(j); } } } return { g, lib:ls.size }; };
  const play = (b, i, u) => { if (b[i] !== '.') return null; const a = b.split(''), me = ch(u), them = me === 'a' ? 'y' : 'a'; a[i] = me; let caps = 0;
    for (const j of nb(i)) if (a[j] === them) { const { g, lib } = group(a.join(''), j); if (!lib) { g.forEach(k => a[k] = '.'); caps += g.size; } }
    const s = a.join(''); if (!group(s, i).lib) return null; return { b:s, caps }; };
  const score = (b, first) => { const sc = { a:0, y:0 }, seen = new Set();
    for (let i = 0; i < N * N; i++) { if (b[i] !== '.') { sc[b[i]]++; continue; } if (seen.has(i)) continue;
      const reg = [i], st = [i], border = new Set(); seen.add(i); while (st.length) { const k = st.pop(); for (const j of nb(k)) { if (b[j] === '.') { if (!seen.has(j)) { seen.add(j); reg.push(j); st.push(j); } } else border.add(b[j]); } }
      if (border.size === 1) sc[[...border][0]] += reg.length; }
    const komi = 6.5; if (first === 'arda') sc.y += komi; else sc.a += komi; return sc; };
  function open(){
    tbGame({ id:'go', title:'◯ Go 9×9', init,
      chip:u => `<span class="stone ${u === 'arda' ? 'w' : 'b'}" style="width:22px;height:22px;display:inline-block;position:relative"></span>`,
      rules:'Kesişim noktalarına sırayla taş koyun. Etrafı tamamen sarılan (nefesi kalmayan) taşlar alınır. Kendi taşını nefessiz bırakan hamle ve aynı konumu hemen tekrarlayan hamle (ko) yasak. İkiniz art arda pas geçince oyun biter: taşlarınız + çevirdiğiniz boş alan sayılır; ikinci başlayan 6,5 puan komi alır.',
      status:d => { if (d.winner || d.draw) return { t:`🏆 ${nameOf(d.winner)} kazandı · ${d.final || ''}`, c:'end' }; return { t:`${d.turn === ME ? 'Sıra sende' : 'Sıra ' + nameOf(d.turn) + "'da"} · esir: ${(d.cap || {}).arda || 0}–${(d.cap || {}).yagmur || 0}${d.passes ? ' · pas geçildi' : ''}`, c:d.turn === ME ? 'mine' : '' }; },
      render(ctx, d){
        ctx.el.innerHTML = `<div class="tb-grid go-grid" style="grid-template-columns:repeat(${N},minmax(0,1fr));grid-template-rows:repeat(${N},minmax(0,1fr));gap:0;background:#e2b873">${[...d.b].map((x, i) => `<button data-i="${i}" class="gx">${x !== '.' ? `<span class="stone ${x === 'a' ? 'w' : 'b'} ${d.last === i ? 'last' : ''}"></span>` : ''}</button>`).join('')}</div>`;
        ctx.ex.innerHTML = !d.winner ? '<button class="btn ghost full" id="goPass">Pas geç</button>' : '';
        const pass = $('#goPass', ctx.ex); if (pass) pass.onclick = () => { if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { cur.passes = (cur.passes || 0) + 1; cur.last = -1; if (cur.passes >= 2) { const sc = score(cur.b, cur.first || 'arda'); cur.final = `${sc.a} – ${sc.y}`; cur.winner = sc.a > sc.y ? 'arda' : 'yagmur'; } else cur.turn = opp(ME); }); };
        ctx.el.onclick = e => { const bt = e.target.closest('[data-i]'); if (!bt) return; const i = +bt.dataset.i;
          if (d.turn !== ME) { toast(`Sıra ${nameOf(d.turn)}'da`); return; }
          ctx.act(cur => { const r = play(cur.b, i, ME); if (!r || r.b === cur.prev) return false; cur.prev = cur.b; cur.b = r.b; cur.last = i; cur.passes = 0; cur.cap = cur.cap || {}; cur.cap[ME] = (cur.cap[ME] || 0) + r.caps; cur.turn = opp(ME); })
            .then(ok => { if (!ok && d.b[i] === '.') toast('Bu hamle yasak (nefessiz ya da ko)'); }); };
      }
    });
  }
  LILY.register('g-go', { open, _t:{ play, score, init } });
})();
