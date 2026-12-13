// Şarkıyı Bil: iTunes önizlemesinden 5 saniye dinle, 4 şıktan doğru şarkıyı ilk seçen puanı alır. Tür/sanatçı ile karışık liste.
(() => { LILY.register('g-sarkibil', { async open(){
  const POOL = registerContent('sarkibil', { t:'Şarkıyı Bil arama listesi', d:'iTunes araması (sanatçı adı ya da tür)', arr:['Tarkan', 'Sezen Aksu', 'Duman', 'mor ve ötesi', 'Sertab Erener', 'Teoman', 'Mabel Matiz', 'Sıla', 'Kenan Doğulu', 'Ajda Pekkan', 'Barış Manço', 'Hadise', 'Gripin', 'Manga', 'Hande Yener', 'Simge', 'Edis', 'Zeynep Bastık', 'Ezhel', 'Model'] });
  const Y = await loadMod('g-yaris');
  let pool = []; toast('🎵 Şarkılar hazırlanıyor…', 5000);
  for (const a of CARD.shuffle(POOL).slice(0, 5)) { try { pool = pool.concat((await itunesSearch(a)).filter(x => x.previewUrl)); } catch(e) {} }
  if (pool.length < 8) { toast('Şarkı listesi alınamadı (internet?)'); return; }
  const au = new Audio(); let stopT = null;
  const play = u => { clearTimeout(stopT); au.src = u; au.currentTime = 0; au.play().catch(() => {}); stopT = setTimeout(() => au.pause(), 6000); };
  Y.race({ id:'sarkibil', title:'🎵 Şarkıyı Bil', rounds:8, intro:'Şarkının ilk saniyelerini dinleyin, adını ilk bilen kazanır.', rules:'Her soruda 6 saniyelik önizleme çalar (▶ ile tekrar dinleyebilirsin). 4 şıktan doğru şarkıyı ilk seçen puanı alır. Arama listesi Ayarlar → İçerikleri düzenle\'den değiştirilebilir.',
    gen:() => { const c = pool[Math.floor(Math.random() * pool.length)], w = CARD.shuffle(pool.filter(x => x.trackName !== c.trackName)).slice(0, 3), opts = CARD.shuffle([c, ...w]).map(x => `${x.trackName} – ${x.artistName}`);
      return { q:'♪', html:`<button class="btn pink" data-sb="${esc(c.previewUrl)}" style="font-size:26px;padding:14px 28px">▶ Dinle</button>`, opts, a:opts.indexOf(`${c.trackName} – ${c.artistName}`), show:`${c.trackName} – ${c.artistName}`, u:c.previewUrl }; },
    check:(q, v) => +v === q.a });
  let last = null; const iv = setInterval(() => { const b = document.querySelector('[data-sb]'); if (!b) { if (!document.querySelector('#tbB')) { clearInterval(iv); au.pause(); } return; } if (b.dataset.sb !== last) { last = b.dataset.sb; play(last); } b.onclick = () => play(b.dataset.sb); }, 400);
} }); })();
