// Ortak Haritamız (Leaflet + OpenStreetMap, anahtarsız): pin türleri, fotoğraf/not/tarih, yer arama (Nominatim). Ayrıca Bil Bakalım Neredeyim, Şehrimden Bir Şey ve Yolculuk Takibi bu haritayı kullanır.
(() => {
  let LP = null;
  const leaflet = () => LP || (LP = new Promise((res, rej) => { if (window.L) return res(window.L); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; l.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; l.crossOrigin = 'anonymous'; document.head.appendChild(l); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; s.crossOrigin = 'anonymous'; s.onload = () => res(window.L); s.onerror = () => { LP = null; rej(new Error('Harita yüklenemedi')); }; document.head.appendChild(s); }));
  const TYPES = { gittik:['💖', 'Birlikte gittiğimiz'], gidecegiz:['⭐', 'Gitmek istediğimiz'], ozel:['🌸', 'Özel yer'], sehrim:['🏙️', 'Şehrimden'] };
  const mkMap = async (el, center = [39.2, 32.5], zoom = 5) => { const L = await leaflet(); const m = L.map(el, { zoomControl:true, attributionControl:true }).setView(center, zoom); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:18, attribution:'© OpenStreetMap' }).addTo(m); setTimeout(() => m.invalidateSize(), 200); return { L, m }; };
  const emoIcon = (L, e) => L.divIcon({ className:'mp-ic', html:`<span>${e}</span>`, iconSize:[34, 34], iconAnchor:[17, 30] });
  const search = async q => { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=tr&q=${encodeURIComponent(q)}`); return r.json(); };
  function open(){
    openPage('🗺️ Haritamız', async (body, onClean) => {
      body.innerHTML = `<div class="row2"><input id="mpQ" placeholder="Yer ara (ör. Galata Kulesi)"><button class="btn sec" id="mpGo">Ara</button></div><div id="mpR"></div><div class="mapbox" id="mp"></div><p class="mut small center" id="mpS">Haritaya uzun bas: yeni pin</p><div id="mpL"></div>`;
      let map; try { map = await mkMap($('#mp', body)); } catch(e) { $('#mp', body).innerHTML = `<p class="mut center">${esc(e.message)}</p>`; return; }
      const { L, m } = map, ref = R('harita'), layer = L.layerGroup().addTo(m); let d = {};
      const addPin = (lat, lng, name) => openSheet(`<h3>📍 Yeni pin</h3><div class="stack"><input id="pnN" maxlength="50" placeholder="Yer adı" value="${esc(name || '')}"><div class="seg" id="pnT">${Object.entries(TYPES).map(([k, [e, t]], i) => `<button data-t="${k}" class="${i ? '' : 'on'}">${e} ${t}</button>`).join('')}</div><input type="date" id="pnD"><textarea id="pnNo" rows="2" maxlength="300" placeholder="Not"></textarea><label class="btn sec">🖼️ Fotoğraf ekle<input type="file" id="pnF" accept="image/*" hidden></label><button class="btn pink full" id="pnOk">Kaydet</button></div>`, s => {
        let type = 'gittik', img = null; $('#pnT', s).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; type = b.dataset.t; $$('#pnT button', s).forEach(y => y.classList.toggle('on', y === b)); };
        $('#pnF', s).onchange = async e => { if (!e.target.files[0]) return; toast('Yükleniyor…', 30000); try { img = await cloudUpload(await shrinkImage(e.target.files[0])); toast('✅ Fotoğraf eklendi'); } catch(err) { toast('Yüklenemedi'); } };
        $('#pnOk', s).onclick = () => { ref.push({ lat:Math.round(lat * 1e5) / 1e5, lng:Math.round(lng * 1e5) / 1e5, name:$('#pnN', s).value.trim().slice(0, 50) || 'Yer', type, date:$('#pnD', s).value || null, note:$('#pnNo', s).value.trim().slice(0, 300) || null, img, by:ME, ts:TS }); closeSheet(); }; });
      const draw = () => { layer.clearLayers(); const list = Object.entries(d); list.forEach(([id, p]) => { const t = TYPES[p.type] || TYPES.ozel; L.marker([p.lat, p.lng], { icon:emoIcon(L, t[0]) }).addTo(layer).bindPopup(`<b>${esc(p.name)}</b><br><small>${t[1]}${p.date ? ' · ' + esc(p.date) : ''}</small>${p.note ? '<br>' + esc(p.note) : ''}${p.img ? `<br><img src="${esc(cldThumb(p.img, 300))}" style="width:160px;border-radius:8px;margin-top:4px">` : ''}<br><button data-del="${esc(id)}" class="mini-btn">Sil</button>`); });
        const g = list.filter(([, p]) => p.type === 'gittik').length; $('#mpS', body).textContent = `💖 ${g} yer birlikte gezildi · ⭐ ${list.filter(([, p]) => p.type === 'gidecegiz').length} yer listede · haritaya uzun bas: yeni pin`; };
      m.on('contextmenu', e => addPin(e.latlng.lat, e.latlng.lng));
      m.on('popupopen', e => { const b = e.popup.getElement().querySelector('[data-del]'); if (b) b.onclick = () => { if (b.dataset.armed) { ref.child(b.dataset.del).remove(); m.closePopup(); } else { b.dataset.armed = 1; b.textContent = 'Emin misin?'; } }; });
      const doSearch = async () => { const q = $('#mpQ', body).value.trim(); if (!q) return; try { const r = await search(q); $('#mpR', body).innerHTML = r.map((x, i) => `<button class="cs-it ck" data-r="${i}"><span>${esc(x.display_name.slice(0, 80))}</span></button>`).join('') || '<p class="mut small">Bulunamadı</p>'; $('#mpR', body).onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const x = r[+b.dataset.r]; m.setView([+x.lat, +x.lon], 14); $('#mpR', body).innerHTML = ''; addPin(+x.lat, +x.lon, x.display_name.split(',')[0]); }; } catch(e) { toast('Arama yapılamadı'); } };
      $('#mpGo', body).onclick = doSearch; $('#mpQ', body).onkeydown = e => { if (e.key === 'Enter') doSearch(); };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => { ref.off('value', cb); try { m.remove(); } catch(e) {} });
    });
  }
  // Bil Bakalım Neredeyim: fotoğraf at (konum gizli), diğeri haritada pin bırakır; uzaklığa göre puan.
  function neredeyim(){
    openPage('📍 Bil Bakalım Neredeyim', async (body, onClean) => {
      const ref = R('neredeyim'); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts); const tot = u => list.reduce((s, [, x]) => s + ((x.guess || {}).by === u ? (x.guess.pts || 0) : 0), 0);
        body.innerHTML = `<div class="scores">${['arda', 'yagmur'].map(u => `<div class="score">${avatar(u, 'sm')}<span>${esc(nameOf(u))}</span><b>${tot(u)}</b></div>`).join('')}</div><label class="btn pink full" style="margin-top:10px">📸 Bulunduğum yerin fotoğrafını çek<input type="file" id="nrF" accept="image/*" capture="environment" hidden></label>
          ${list.map(([id, x]) => `<div class="card"><img class="ar-bigimg" src="${esc(cldThumb(x.img, 800))}" alt=""><p class="small">${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))}</p>${x.guess ? `<p>🎯 ${esc(nameOf(x.guess.by))}: ${x.guess.km < 1 ? Math.round(x.guess.km * 1000) + ' m' : Math.round(x.guess.km) + ' km'} uzak · <b>${x.guess.pts} puan</b></p>` : x.by === ME ? '<p class="mut small">Tahmin bekleniyor</p>' : `<button class="btn sec full" data-g="${esc(id)}">🗺️ Haritada tahmin et</button>`}</div>`).join('')}`;
        $('#nrF', body).onchange = async e => { const f = e.target.files[0]; if (!f) return; toast('Konum alınıyor…', 15000);
          navigator.geolocation.getCurrentPosition(async p => { toast('Yükleniyor…', 30000); try { const img = await cloudUpload(await shrinkImage(f)); await ref.push({ by:ME, img, loc:[p.coords.latitude, p.coords.longitude], ts:TS }); toast('✅ Gönderildi — konum gizli'); pushTo(PARTNER, { title:'📍 Neredeyim?', body:`${nameOf(ME)} bir fotoğraf gönderdi, nerede olduğunu bil bakalım`, tag:'cift', url:'./' }, { force:true }); } catch(err) { toast('Yüklenemedi'); } }, () => toast('Konum izni gerekli'), { enableHighAccuracy:true, timeout:15000 }); }; };
      body.onclick = async e => { const b = e.target.closest('[data-g]'); if (!b) return; const id = b.dataset.g, x = d[id];
        openPage('🗺️ Tahmin et', async (b2) => { b2.innerHTML = '<p class="mut small center">Fotoğrafın çekildiği yere dokun</p><div class="mapbox" id="mp2"></div>'; const { L, m } = await mkMap($('#mp2', b2));
          m.on('click', ev => { const km = haversine({ lat:ev.latlng.lat, lng:ev.latlng.lng }, { lat:x.loc[0], lng:x.loc[1] }), pts = Math.max(0, Math.round(5000 * Math.exp(-km / 300)));
            L.marker([ev.latlng.lat, ev.latlng.lng], { icon:emoIcon(L, '🎯') }).addTo(m); L.marker(x.loc, { icon:emoIcon(L, '📸') }).addTo(m); L.polyline([[ev.latlng.lat, ev.latlng.lng], x.loc], { color:'#ff6aa8' }).addTo(m); m.fitBounds([[ev.latlng.lat, ev.latlng.lng], x.loc], { padding:[40, 40] });
            ref.child(id + '/guess').set({ by:ME, lat:ev.latlng.lat, lng:ev.latlng.lng, km:Math.round(km * 100) / 100, pts, ts:TS }); toast(`🎯 ${km < 1 ? Math.round(km * 1000) + ' m' : Math.round(km) + ' km'} uzak — ${pts} puan`, 4000); m.off('click'); });
        }, { back:neredeyim }); };
      const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  // Şehrimden Bir Şey: haftalık mekân/yemek/manzara önerisi; "ziyarette gidelim" → ortak haritaya pin.
  function sehrimden(){
    openPage('🏙️ Şehrimden Bir Şey', (body, onClean) => {
      const ref = R('sehrimden'), wk = weekKey(new Date(now())); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), mineWk = list.some(([, x]) => x.by === ME && x.wk === wk);
        body.innerHTML = `${mineWk ? '<p class="mut small center">Bu haftaki önerini paylaştın ✓</p>' : `<p class="mut small">Bu hafta ${esc(USERS[ME].city)}'dan ${esc(nameOf(PARTNER))}'a bir mekân, yemek ya da manzara öner.</p>`}
          <div class="stack"><input id="shN" maxlength="50" placeholder="Ne? (ör. Kordon'da gün batımı)"><textarea id="shT" rows="2" maxlength="300" placeholder="Neden seviyorsun?"></textarea><label class="btn sec">🖼️ Fotoğraf<input type="file" id="shF" accept="image/*" hidden></label><button class="btn pink full" id="shOk">Paylaş (konumla)</button></div>
          ${list.map(([id, x]) => `<div class="card">${x.img ? `<img class="ar-bigimg" src="${esc(cldThumb(x.img, 800))}" alt="">` : ''}<b>${esc(x.name)}</b><p class="small" style="margin:4px 0">${esc(x.text || '')}</p><small class="mut">${esc(nameOf(x.by))} · ${esc(USERS[x.by] ? USERS[x.by].city : '')}</small>${x.by !== ME ? `<button class="btn ${x.want ? 'sec' : 'pink'} full" data-w="${esc(id)}" style="margin-top:6px" ${x.want ? 'disabled' : ''}>${x.want ? '✓ Ziyarette gideceğiz' : '⭐ Ziyarette gidelim'}</button>` : x.want ? '<p class="small">⭐ Ziyaret listesine eklendi</p>' : ''}</div>`).join('')}`;
        let img = null; $('#shF', body).onchange = async e => { if (!e.target.files[0]) return; toast('Yükleniyor…', 30000); try { img = await cloudUpload(await shrinkImage(e.target.files[0])); toast('✅'); } catch(err) { toast('Yüklenemedi'); } };
        $('#shOk', body).onclick = () => { const n = $('#shN', body).value.trim(); if (!n) return; const save = loc => { ref.push({ by:ME, name:n.slice(0, 50), text:$('#shT', body).value.trim().slice(0, 300), img, loc:loc || null, wk, ts:TS }); pushTo(PARTNER, { title:'🏙️ Şehrimden bir şey', body:`${nameOf(ME)}: ${n}`, tag:'cift', url:'./' }); };
          navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => save([Math.round(p.coords.latitude * 1e4) / 1e4, Math.round(p.coords.longitude * 1e4) / 1e4]), () => save(null), { timeout:10000 }) : save(null); }; };
      body.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const x = d[b.dataset.w]; ref.child(b.dataset.w + '/want').set(TS); if (x.loc) R('harita').push({ lat:x.loc[0], lng:x.loc[1], name:x.name, type:'gidecegiz', note:x.text || null, img:x.img || null, by:ME, ts:TS }); toast('⭐ Haritaya eklendi'); };
      const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  // Yolculuk takibi: "Yola Çıktım" canlı konumunun üstüne ilerleme, kalan km, tahmini varış, harita çizgisi.
  function yolculuk(){
    openPage('🚗 Yolculuk Takibi', async (body, onClean) => {
      body.innerHTML = '<div id="yk"></div><div class="mapbox" id="mp3"></div><p class="mut small center">Canlı konum ana sayfadaki "🚗 Yola Çıktım" ile başlar (aynen yerinde).</p>';
      let map = null; try { map = await mkMap($('#mp3', body)); } catch(e) {}
      const ref = R('yolculuk'); let trip = {}, line = null, mk = null, tm = null;
      const draw = () => { const who = liveOf(PARTNER) ? PARTNER : liveOf(ME) ? ME : null, lv = who ? liveOf(who) : null, el = $('#yk', body);
        if (!lv) { el.innerHTML = `<p class="mut center">Şu an yolda olan yok.</p>`; return; }
        const t = trip[who] || {}, dest = t.dest || { lat:USERS[who === 'arda' ? 'yagmur' : 'arda'].lat, lng:USERS[who === 'arda' ? 'yagmur' : 'arda'].lng, name:USERS[who === 'arda' ? 'yagmur' : 'arda'].city }, start = t.start || { lat:USERS[who].lat, lng:USERS[who].lng };
        const total = haversine(start, dest), left = haversine({ lat:lv.lat, lng:lv.lng }, dest), pr = Math.max(0, Math.min(100, Math.round((1 - left / Math.max(1, total)) * 100)));
        const sp = lv.speed ? lv.speed * 3.6 : 80, eta = new Date(now() + left / Math.max(20, sp) * 3600e3);
        el.innerHTML = `<div class="card"><b>${esc(nameOf(who))} yolda → ${esc(dest.name || '')}</b><div class="pbar" style="margin:8px 0"><i style="width:${pr}%"></i></div><p class="small">${Math.round(left)} km kaldı · %${pr} · tahmini varış ${eta.toLocaleTimeString('tr-TR', { hour:'2-digit', minute:'2-digit' })}</p>${left < 1 ? '<p class="center">🎉 Vardı!</p>' : ''}${who === ME ? '<button class="btn ghost full" id="ykDest">Hedefi değiştir</button>' : ''}</div>`;
        if (left < 1 && !t.arrived) { ref.child(who + '/arrived').set(TS); confetti(['🎉', '💖', '🚗'], 24); }
        const db2 = $('#ykDest', body); if (db2) db2.onclick = async () => { const q = prompt('Hedef şehir/yer:', ''); if (!q) return; const r = await search(q).catch(() => []); if (r[0]) ref.child(ME).set({ dest:{ lat:+r[0].lat, lng:+r[0].lon, name:r[0].display_name.split(',')[0] }, start:{ lat:lv.lat, lng:lv.lng }, ts:TS }); };
        if (map) { const { L, m } = map; if (line) line.remove(); if (mk) mk.remove(); line = L.polyline([[start.lat, start.lng], [lv.lat, lv.lng], [dest.lat, dest.lng]], { color:'#ff6aa8', dashArray:'6 8' }).addTo(m); mk = L.marker([lv.lat, lv.lng], { icon:emoIcon(L, '🚗') }).addTo(m); m.fitBounds(line.getBounds(), { padding:[30, 30] }); } };
      const cb = ref.on('value', s => { trip = s.val() || {}; draw(); }); tm = setInterval(draw, 15000);
      onClean(() => { ref.off('value', cb); clearInterval(tm); try { map && map.m.remove(); } catch(e) {} });
    });
  }
  LILY.register('c-harita', { open, neredeyim, sehrimden, yolculuk });
  LILY.register('c-neredeyim', { open:neredeyim }); LILY.register('c-sehrimden', { open:sehrimden }); LILY.register('c-yolculuk', { open:yolculuk });
})();
