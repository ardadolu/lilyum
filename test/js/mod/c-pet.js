// Ortak Evcil Hayvan: türünü ve adını birlikte seçin; açlık/neşe/temizlik/enerji zamanla azalır, ikiniz de bakın. Bakım sayısıyla seviye atlar.
(() => {
  const KINDS = [['kedi', '🐱'], ['kopek', '🐶'], ['tavsan', '🐰'], ['panda', '🐼'], ['tilki', '🦊'], ['hamster', '🐹'], ['penguen', '🐧'], ['ejder', '🐲']];
  const RATE = { a:4, n:5, t:2.5, e:3 }; // saatte azalma
  const LBL = { a:['🍖', 'Tokluk'], n:['🎾', 'Neşe'], t:['🫧', 'Temizlik'], e:['⚡', 'Enerji'] };
  const ACT = { yem:['🍖 Besle', { a:35, t:-5 }, ['😋 Nefisti!', '🍗 Mmm!']], oyna:['🎾 Oyna', { n:30, e:-12, a:-6 }, ['😆 Yaşasın!', '🎉 Bir daha!']], yika:['🫧 Yıka', { t:45, n:-4 }, ['✨ Pırıl pırıl', '🛁 Blub blub']], uyu:['😴 Uyut', { e:50, a:-4 }, ['💤 Zzz…', '🌙 İyi geceler']], sev:['💗 Sev', { n:12 }, ['🥰', '💕 Mırr']] };
  const cur = p => { const h = Math.max(0, (now() - (p.upd || now())) / 36e5); const o = {}; for (const k in RATE) o[k] = Math.max(0, Math.min(100, (p.s || {})[k] ?? 80) - RATE[k] * h); return o; };
  const lvl = c => Math.floor(Math.sqrt((c || 0) / 3)) + 1;
  function open(){
    openPage('🐾 Evcil Dostumuz', (body, onClean) => {
      const ref = R('pet'); let p = null, said = '', alive = true; onClean(() => alive = false);
      const draw = () => { if (!alive) return;
        if (!p || !p.kind) {
          body.innerHTML = `<div class="card center"><b>Birlikte bir dost sahiplenin</b><div class="pet-kinds">${KINDS.map(([k, e]) => `<button data-kind="${k}">${e}</button>`).join('')}</div><input id="ptN" maxlength="16" placeholder="Adı ne olsun?"><button class="btn pink full" id="ptGo">Sahiplen</button></div>`; return; }
        const s = cur(p), avg = (s.a + s.n + s.t + s.e) / 4, em = (KINDS.find(k => k[0] === p.kind) || KINDS[0])[1];
        const mood = s.a < 20 ? '🥺 Çok aç' : s.e < 15 ? '😪 Uykusu var' : s.t < 20 ? '🤢 Banyo lazım' : s.n < 25 ? '😔 Canı sıkılıyor' : avg > 75 ? '🥰 Çok mutlu' : '🙂 İyi';
        const age = Math.max(0, Math.floor((now() - (p.born || now())) / 864e5));
        body.innerHTML = `<div class="card pet-card"><div class="pet-stage ${avg < 30 ? 'sad' : ''}"><span class="pet-e">${em}</span>${said ? `<b class="pet-say">${esc(said)}</b>` : ''}</div>
          <h3 style="margin:6px 0 0">${esc(p.name || 'Dostumuz')} <small class="mut">Sv ${lvl(p.care)}</small></h3><p class="mut small">${mood} · ${age} günlük · ${p.care || 0} bakım</p>
          ${Object.keys(LBL).map(k => `<div class="pet-st"><span>${LBL[k][0]} ${LBL[k][1]}</span><div class="sn-bar"><i style="width:${s[k]}%;background:${s[k] < 25 ? '#e5484d' : s[k] < 55 ? '#f5b301' : '#2e9d57'}"></i></div></div>`).join('')}
          <div class="pet-acts">${Object.entries(ACT).map(([k, a]) => `<button class="btn sec" data-act2="${k}">${a[0]}</button>`).join('')}</div></div>
          <div class="card"><b>Son bakımlar</b>${Object.values(p.log || {}).sort((a, b) => b.ts - a.ts).slice(0, 8).map(l => `<div class="small">${esc(nameOf(l.by))} · ${esc(ACT[l.a] ? ACT[l.a][0] : l.a)} <span class="mut">${fmtTime(l.ts)}</span></div>`).join('') || '<p class="mut small">Henüz yok</p>'}
          <p class="mut small" style="margin-top:8px">İkiniz de bakınca daha hızlı seviye atlar. Uzun süre bakılmazsa üzülür ama asla ölmez 💗</p></div>`;
      };
      let kind = null;
      body.onclick = async e => { const t = e.target;
        const k = t.closest('[data-kind]'); if (k) { kind = k.dataset.kind; body.querySelectorAll('[data-kind]').forEach(b => b.classList.toggle('on', b === k)); return; }
        if (t.id === 'ptGo') { if (!kind) return toast('Bir tür seç'); ref.set({ kind, name:$('#ptN', body).value.trim().slice(0, 16) || 'Minik', born:now(), upd:now(), s:{ a:80, n:80, t:80, e:80 }, care:0 }); confetti(['🐾', '💖'], 20);
          pushTo(PARTNER, { title:'🐾 Yeni dostunuz!', body:`${nameOf(ME)} ikiniz için bir evcil dost sahiplendi`, tag:'pet', url:'./' }); return; }
        const a = t.closest('[data-act2]'); if (a) { const A = ACT[a.dataset.act2];
          await ref.transaction(v => { if (!v) return v; const s = cur(v); for (const kk in A[1]) s[kk] = Math.max(0, Math.min(100, s[kk] + A[1][kk])); v.s = s; v.upd = now(); v.care = (v.care || 0) + 1; return v; });
          ref.child('log').push({ by:ME, a:a.dataset.act2, ts:now() }); said = A[2][Math.floor(Math.random() * A[2].length)]; vibrate(12); draw(); setTimeout(() => { said = ''; draw(); }, 1800);
          const L = Object.entries(p.log || {}).sort((x, y) => x[1].ts - y[1].ts); if (L.length > 40) L.slice(0, L.length - 40).forEach(([id]) => ref.child('log/' + id).remove()); return; }
      };
      const cb = ref.on('value', s => { p = s.val(); draw(); }); const iv = setInterval(draw, 60000); onClean(() => { ref.off('value', cb); clearInterval(iv); });
    });
  }
  LILY.register('c-pet', { open });
})();
