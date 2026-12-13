// Aynı Ay: ay evresi + iki şehirde ayın gökyüzündeki yüksekliği (yerel hesap, SunCalc yöntemi) + bulut (Open-Meteo, anahtarsız) + gün doğumu/batımı.
(() => {
  const rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad * 23.4397;
  const toDays = d => d.valueOf() / dayMs - .5 + J1970 - J2000;
  const ra = (l, b) => Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), dec = (l, b) => Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
  const sidereal = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const moonCoords = d => { const L = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.229350 * d), l = L + rad * 6.289 * Math.sin(M), b = rad * 5.128 * Math.sin(F); return { ra:ra(l, b), dec:dec(l, b) }; };
  const moonAlt = (date, lat, lng) => { const lw = rad * -lng, phi = rad * lat, d = toDays(date), c = moonCoords(d), H = sidereal(d, lw) - c.ra; return Math.asin(Math.sin(phi) * Math.sin(c.dec) + Math.cos(phi) * Math.cos(c.dec) * Math.cos(H)) / rad; };
  const phase = date => { const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14), age = (((date - ref) / dayMs) % syn + syn) % syn, f = age / syn, ill = (1 - Math.cos(f * 2 * Math.PI)) / 2;
    const n = f < .03 || f > .97 ? ['🌑', 'Yeni ay'] : f < .22 ? ['🌒', 'Hilal'] : f < .28 ? ['🌓', 'İlk dördün'] : f < .47 ? ['🌔', 'Şişkin ay'] : f < .53 ? ['🌕', 'Dolunay'] : f < .72 ? ['🌖', 'Şişkin ay (küçülen)'] : f < .78 ? ['🌗', 'Son dördün'] : ['🌘', 'Hilal (küçülen)']; return { e:n[0], n:n[1], ill:Math.round(ill * 100), age:Math.round(age) }; };
  async function open(){
    openPage('🌕 Aynı Ay', async (body) => {
      const p = phase(new Date(now())); body.innerHTML = `<div class="moon"><span>${p.e}</span><b>${p.n}</b><small class="mut">%${p.ill} aydınlık · ${p.age}. gün</small></div><div id="ayC"><p class="mut center">Hava bilgisi alınıyor…</p></div>`;
      const cities = ['arda', 'yagmur'].map(u => ({ u, ...USERS[u] }));
      try { const res = await Promise.all(cities.map(c => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lng}&current=cloud_cover&daily=sunrise,sunset&timezone=auto&forecast_days=1`).then(r => r.json())));
        const rows = cities.map((c, i) => { const alt = moonAlt(new Date(now()), c.lat, c.lng), cl = (res[i].current || {}).cloud_cover, sr = ((res[i].daily || {}).sunrise || [])[0], ss = ((res[i].daily || {}).sunset || [])[0], vis = alt > 5 && cl !== undefined && cl < 60; return { c, alt, cl, sr, ss, vis }; });
        const both = rows.every(r => r.vis);
        $('#ayC', body).innerHTML = `${both ? '<div class="dq-card"><p>🌙 Şu an ikiniz de aynı ayı görebiliyorsunuz! Pencereye çıkın 💞</p></div>' : ''}${rows.map(r => `<div class="card"><b>${esc(r.c.sky)} ${esc(r.c.city)}</b><p class="small" style="margin:4px 0">Ay ${r.alt > 0 ? `ufkun ${Math.round(r.alt)}° üstünde` : 'ufkun altında'} · bulut %${r.cl ?? '?'} ${r.vis ? '· ✅ görünür' : ''}</p><small class="mut">☀️ Doğuş ${r.sr ? r.sr.slice(11, 16) : '—'} · Batış ${r.ss ? r.ss.slice(11, 16) : '—'}</small></div>`).join('')}
          <p class="mut small center">Ay ikinizde de görünürken uygulamayı açtığınızda burada haber verilir.</p>`;
        if (both) { confetti(['🌙', '✨'], 12); const k = 'dh_ayni_ay_' + ymd(new Date(now())); if (!lsGet(k, '')) { lsSet(k, '1'); pushTo(PARTNER, { title:'🌕 Aynı Ay', body:'Şu an ikiniz de aynı ayı görebiliyorsunuz — pencereye bak 💞', tag:'ay', url:'./' }); } }
      } catch(e) { $('#ayC', body).innerHTML = '<p class="mut center">Hava bilgisi alınamadı</p>'; }
    });
  }
  LILY.register('c-ay', { open, _t:{ phase, moonAlt } });
})();
