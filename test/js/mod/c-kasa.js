// Gizli Kasa: ikinizin bildiği ayrı bir kasa parolasıyla cihazda şifrelenen (AES-GCM, PBKDF2 310k) notlar ve fotoğraflar.
// Veritabanında sadece şifreli hali durur; parola hiçbir yere kaydedilmez. Sayfadan çıkınca kasa kilitlenir.
(() => {
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
  const ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function derive(pass, salt){ const base = await crypto.subtle.importKey('raw', te.encode('lilyum-kasa:' + pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name:'PBKDF2', salt:ub(salt), iterations:310000, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, false, ['encrypt', 'decrypt']); }
  async function enc(key, bytes){ const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv:b64(iv), ct:b64(await crypto.subtle.encrypt({ name:'AES-GCM', iv }, key, bytes)) }; }
  async function dec(key, o){ return new Uint8Array(await crypto.subtle.decrypt({ name:'AES-GCM', iv:ub(o.iv) }, key, ub(o.ct))); }
  async function shrink(file){ const img = await createImageBitmap(file); const sc = Math.min(1, 1080 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .82))).arrayBuffer()); }
  function open(){
    let KEY = null; const urls = [];
    openPage('🔐 Gizli Kasa', (body, onClean) => {
      const ref = R('kasa'); let meta = null, items = {}, alive = true; const cache = {}; onClean(() => alive = false);
      const lockUI = () => { if (!alive) return; body.innerHTML = meta ? `<div class="card center"><div style="font-size:44px">🔐</div><b>Kasa kilitli</b><input type="password" id="ksP" autocomplete="off" placeholder="Kasa parolası"><button class="btn pink full" id="ksU">Aç</button><p class="mut small">Parolayı unutursanız içerik kurtarılamaz.</p></div>`
          : `<div class="card"><b>Kasayı kur</b><p class="mut small">İkinizin bileceği, giriş şifrenizden <b>farklı</b> bir parola seçin. Notlar ve fotoğraflar bu parolayla telefonda şifrelenir; parolayı bilmeyen (veritabanına bakan biri dahil) içeriği göremez. Parola unutulursa içerik geri gelmez.</p>
            <input type="password" id="ksN1" placeholder="Yeni kasa parolası (en az 6)"><input type="password" id="ksN2" placeholder="Tekrar"><button class="btn pink full" id="ksC">Kasayı oluştur</button></div>`; };
      const draw = async () => { if (!alive) return; if (!KEY) return lockUI();
        const L = Object.entries(items).sort((a, b) => b[1].ts - a[1].ts);
        body.innerHTML = `<div class="row2"><button class="btn sec" id="ksNote">📝 Not</button><label class="btn sec">🖼️ Fotoğraf<input type="file" id="ksF" accept="image/*" hidden></label><button class="btn sec" id="ksL">🔒 Kilitle</button></div>
          <div class="ks-grid">${L.map(([id, x]) => `<div class="ks-it" data-id="${esc(id)}">${x.k === 'img' ? `<img data-img="${esc(id)}" alt="">` : `<p data-note="${esc(id)}">…</p>`}<small>${esc(nameOf(x.by))} · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small><button class="mini-btn" data-del="${esc(id)}">✕</button></div>`).join('') || '<p class="mut small center">Kasa boş</p>'}</div>
          <p class="mut small">Fotoğraflar ~1080px'e küçültülüp şifrelenir (kasa veritabanında durduğu için kotayı korumak adına en fazla 60 fotoğraf).</p>`;
        for (const [id, x] of L) { if (!alive) return; try { if (!cache[id]) { const b = await dec(KEY, x); cache[id] = x.k === 'img' ? URL.createObjectURL(new Blob([b], { type:'image/jpeg' })) : td.decode(b); if (x.k === 'img') urls.push(cache[id]); }
            const im = body.querySelector(`[data-img="${id}"]`); if (im) im.src = cache[id]; const nt = body.querySelector(`[data-note="${id}"]`); if (nt) nt.textContent = cache[id]; } catch(e) { const el = body.querySelector(`[data-id="${id}"] p, [data-id="${id}"] img`); if (el && el.tagName === 'P') el.textContent = '⚠️ Çözülemedi'; } }
      };
      body.onclick = async e => { const t = e.target;
        if (t.id === 'ksC') { const a = $('#ksN1', body).value, b = $('#ksN2', body).value; if (a.length < 6) return toast('En az 6 karakter'); if (a !== b) return toast('Parolalar aynı değil');
          const salt = b64(crypto.getRandomValues(new Uint8Array(16))); const k = await derive(a, salt); const chk = await enc(k, te.encode('lilyum-ok'));
          const r = await ref.child('meta').transaction(v => v ? undefined : { salt, chk, by:ME, ts:Date.now() }); if (!r.committed) return toast('Kasa zaten kurulmuş'); KEY = k; meta = r.snapshot.val(); draw(); return; }
        if (t.id === 'ksU') { const p = $('#ksP', body).value; t.disabled = true; t.textContent = 'Açılıyor…';
          try { const k = await derive(p, meta.salt); const v = td.decode(await dec(k, meta.chk)); if (v !== 'lilyum-ok') throw 0; KEY = k; draw(); } catch(err) { toast('Parola yanlış'); t.disabled = false; t.textContent = 'Aç'; vibrate([40, 40, 40]); } return; }
        if (t.id === 'ksL') { KEY = null; lockUI(); return; }
        if (t.id === 'ksNote') { openSheet(`<h3>📝 Gizli not</h3><textarea id="ksTx" rows="6" maxlength="4000"></textarea><button class="btn pink full" id="ksTS">Şifrele ve kaydet</button>`, s => { $('#ksTS', s).onclick = async () => { const v = $('#ksTx', s).value.trim(); if (!v) return;
            await ref.child('items').push({ k:'note', by:ME, ts:Date.now(), ...(await enc(KEY, te.encode(v))) }); closeSheet(); toast('🔐 Kaydedildi'); }; }); return; }
        const dl = t.closest('[data-del]'); if (dl) { armOnce(dl, () => ref.child('items/' + dl.dataset.del).remove()); return; }
        const im = t.closest('[data-img]'); if (im && im.src) { showImg(im.src); return; }
      };
      body.onchange = async e => { if (e.target.id !== 'ksF' || !e.target.files[0]) return; if (Object.values(items).filter(x => x.k === 'img').length >= 60) return toast('Kasa dolu (60 fotoğraf)');
        toast('Şifreleniyor…'); try { const bytes = await shrink(e.target.files[0]); await ref.child('items').push({ k:'img', by:ME, ts:Date.now(), ...(await enc(KEY, bytes)) }); toast('🔐 Fotoğraf kasada'); } catch(err) { toast('Eklenemedi'); } };
      ref.child('meta').once('value').then(s => { meta = s.val(); draw(); });
      const cb = ref.child('items').on('value', s => { items = s.val() || {}; if (KEY) draw(); });
      onClean(() => { ref.child('items').off('value', cb); KEY = null; urls.forEach(u => URL.revokeObjectURL(u)); });
    });
  }
  LILY.register('c-kasa', { open });
})();
