// 3.5 — Veriyle çalışan özellik motorları: kart çek, eşleşme (ikimiz de evet), ikili cevap, günlük kayıt/seri, ortak liste, zaman kapsülü.
// Her özellik aşağıdaki F tablosunda tanımlı; tıklanınca runMod('y-motor', anahtar) ile açılır. Veriler y/<anahtar> altında.
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const today = () => ymd(new Date(now()));
  const ping = (t, b, force) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, force ? { force:true } : {});
  const N = u => esc(nameOf(u));
  const F = {
    // ---------- KART ÇEK ----------
    aksam:{ e:'🎡', t:'Akşam Ne Yapalım?', m:'kart', send:true, d:'Çarkı çevir, bu akşamın planı belli olsun.', L:['🎬 Aynı anda film', '🎮 Oyunlar sekmesinden bir oyun', '📞 Görüntülü sohbet + çay', '🍳 Aynı tarifi pişirelim', '🎤 Karaoke gecesi', '🃏 Doğruluk mu Cesaret mi', '📚 Birbirimize kitap okuyalım', '🎨 Ortak çizim tahtası', '🌙 Gece yürüyüşü + telefonda konuşma', '🧘 Birlikte nefes ve rahatlama', '📺 YouTube odası', '💌 Birbirimize mektup', '🧩 Bilgi yarışması gecesi', '🔥 Sadece İkimiz oyunları', '🎶 Ortak çalma listesi yapalım', '📸 Fotoğraf düellosu', '😴 Erken uyuyup sabah konuşalım', '🌌 Yıldız izleme randevusu'] },
    randevukart:{ e:'🃏', t:'Randevu Kartları', m:'kart', send:true, d:'Her gece bir kart çek; o akşamın teması olsun.', L:['💡 Tema: "İlk buluşmamızı canlandıralım"', '🍝 Tema: İtalyan gecesi (ikimiz de makarna)', '🎞️ Tema: 2000\'ler şarkıları', '🌧️ Tema: Yağmur sesi eşliğinde sohbet', '🧳 Tema: Hayali bir tatil planı', '👗 Tema: Şık giyinip görüntülü yemek', '🕯️ Tema: Mum ışığı ve itiraflar', '🎲 Tema: Sadece oyun gecesi', '📷 Tema: Eski fotoğraflarımız', '🎧 Tema: Aynı şarkıyı tekrar tekrar', '✍️ Tema: Birbirimize şiir', '🍿 Tema: Korku filmi (sarılarak)', '🌅 Tema: Gün batımı konuşması', '🗺️ Tema: Gelecekteki evimiz', '💃 Tema: Dans gecesi', '🤫 Tema: Sırlar gecesi'] },
    hakem:{ e:'⚖️', t:'Kim Haklı? Hakem Çarkı', m:'kart', send:true, d:'Küçük tartışmalarda eğlenceli hakem. Kaybeden bir sarılma borçlanır 🤗', L:['🏆 Arda haklı! (Yağmur bir sarılma borçlu)', '🏆 Yağmur haklı! (Arda bir sarılma borçlu)', '🤝 İkiniz de haklısınız, öpüşüp barışın', '😅 İkiniz de haksızsınız, dondurma ısmarlayın birbirinize', '🎲 Karar: Taş-kâğıt-makas ile belirlenecek', '💤 Hakem karar veremedi: önce uyuyun, sabah konuşun', '🫶 Kazanan: Aşk. Konu kapandı.'] },
    aylik:{ e:'📅', t:'Aylık Randevu Çekilişi', m:'kart', send:true, d:'Ay başında bir randevu kartı çekin, o ay yapılsın.', L:['🎡 Lunapark günü', '🖼️ Müze + kahve', '🏞️ Doğa yürüyüşü', '🍣 Yeni bir mutfak denemesi', '🎭 Tiyatro gecesi', '🎤 Konser', '🛶 Kano / tekne turu', '🎳 Bowling', '🧁 Birlikte pasta yapma', '🌄 Gün doğumu kahvaltısı', '🚲 Bisiklet turu', '🧺 Piknik', '♨️ Termal / spa', '🎨 Seramik atölyesi', '⛸️ Buz pateni', '📸 Fotoğraf yürüyüşü'] },
    ders:{ e:'🧑‍🏫', t:'Birbirine Ders Ver', m:'kart', send:true, d:'Biriniz öğretir, diğeri sınav olur.', L:['Bana 5 kelime yabancı dil öğret', 'Bana en sevdiğin yemeğin tarifini öğret', 'Bana bir kart oyunu öğret', 'Bana bir dans adımı öğret', 'Bana telefonunda bilmediğim bir özellik öğret', 'Bana bir şarkının nakaratını öğret', 'Bana bir sihirbazlık numarası öğret', 'Bana bir egzersiz öğret', 'Bana bir çizim tekniği öğret', 'Bana bir bilmece öğret', 'Bana kendi meslek/okul alanından bir şey öğret', 'Bana bir origami öğret'] },
    fotoduello:{ e:'📸', t:'Fotoğraf Düellosu', m:'kart', send:true, d:'Tema çek, ikiniz de çekip sohbete gönderin, birbirinizi 1-10 puanlayın.', L:['Gölge', 'Simetri', 'Kırmızı', 'Yansıma', 'Yukarıdan bakış', 'Çok yakın çekim', 'Gökyüzü', 'Mutfak', 'Sokak', 'Eski bir eşya', 'Işık', 'Doku', 'Hareket', 'Yalnızlık', 'Mutluluk', 'Biz'] },
    meydan30:{ e:'🗓️', t:'30 Günlük Çift Meydan Okuması', m:'gunluk', seq:true, d:'Her gün bir görev; ikiniz de işaretleyin, takvim dolsun.', L:['Ona sebepsiz bir iltifat et', 'Bir çocukluk fotoğrafını gönder', 'Ona sesli bir günaydın at', 'Ortak bir şarkı seç', 'Birbirinize 3 soru sorun', 'Ona bir anını anlat', 'Gün batımını çek gönder', 'Ona el yazısı bir not yaz', 'Birlikte bir oyun oynayın', 'Ona bir sırrını söyle', 'Bugün telefonsuz 1 saat, sonra anlat', 'Ona en sevdiğin özelliğini söyle', 'Bir film önerisinde anlaşın', 'Ona bir şiir dizesi yaz', 'Birlikte 10 dk nefes egzersizi', 'Ona gülen bir selfie at', 'Gelecek için bir hayal paylaş', 'Ona teşekkür et', 'Bir ilki birlikte deneyin', 'Ona bir kupon hediye et', 'Bir anı fotoğrafını yeniden paylaş', 'Görüntülü arama yapın', 'Ona bir şarkı söyle', 'Birlikte bir yemek tarifi seçin', 'Ona 5 sebep yaz: neden o?', 'Birbirinize çizim yapın', 'Ortak bir hedef belirleyin', 'Bir mektup yazın', 'Ona bir sürpriz hazırla', 'Bu ayın en güzel anını seçin'] },
    // ---------- EŞLEŞME ----------
    filmtinder:{ e:'🎬', t:'Film Eşleştir', m:'esles', add:true, d:'İkiniz de sağa kaydırırsanız eşleşir; izlenecekler listesine girer.', L:['Titanik', 'Yüzüklerin Efendisi', 'Harry Potter', 'Interstellar', 'La La Land', 'Notebook (Not Defteri)', 'Pride & Prejudice', 'Inception', 'Coco', 'Up (Yukarı Bak)', 'Amelie', 'Before Sunrise', 'Babam ve Oğlum', 'Vizontele', 'G.O.R.A.', 'Kış Uykusu', 'Ayla', 'Hababam Sınıfı', 'Ratatouille', 'Inside Out', 'The Proposal', 'Crazy Rich Asians', '500 Days of Summer', 'About Time', 'Me Before You', 'Forrest Gump', 'Shrek', 'Toy Story', 'Avatar', 'Joker', 'Parasite', 'Spirited Away', 'Your Name', 'Mamma Mia', 'Dune', 'Barbie', 'Oppenheimer', 'Mucize', 'Eşkıya', 'Kelebeğin Rüyası'] },
    yemektinder:{ e:'🍽️', t:'Yemek Eşleştir', m:'esles', add:true, d:'Bugün ne yiyelim? İkinizin de evet dediği kazanır.', L:['Pizza', 'Hamburger', 'Döner', 'Lahmacun', 'Mantı', 'Sushi', 'Makarna', 'Köfte', 'İskender', 'Kumpir', 'Çiğ köfte', 'Tavuk wrap', 'Menemen', 'Balık', 'Pide', 'Mercimek çorbası', 'Ev yemeği', 'Salata', 'Tost', 'Kahvaltı tabağı', 'Waffle', 'Dondurma', 'Künefe', 'Tantuni', 'Çin yemeği'] },
    isim:{ e:'🐣', t:'İsim Bulma', m:'esles', add:true, d:'Gelecekteki evcil hayvanımız ya da bebeğimiz için isimler. İkiniz de beğenirseniz eşleşir.', L:['Pamuk', 'Fıstık', 'Bulut', 'Duman', 'Tarçın', 'Zeytin', 'Mia', 'Leo', 'Luna', 'Milo', 'Defne', 'Ada', 'Ela', 'Deniz', 'Kuzey', 'Ege', 'Aras', 'Rüzgar', 'Lina', 'Zeynep', 'Elif', 'Yusuf', 'Mira', 'Atlas', 'Toprak', 'Nil', 'Masal', 'Lavin', 'Asel', 'Kayra'] },
    haftasonu:{ e:'🗓️', t:'Hafta Sonu Planlayıcı', m:'esles', add:true, d:'İkiniz de 3 öneri ekleyin, sonra oylayın; ikinizin de evet dediği hafta sonu planı olur.', L:['Uzun görüntülü kahvaltı', 'Aynı filmi izlemek', 'Oyun maratonu', 'Birlikte yürüyüş (uzaktan)', 'Yeni bir tarif', 'Mektup yazma günü', 'Erken uyuyup erken kalkmak', 'Karaoke gecesi'] },
    gelecek:{ e:'🏡', t:'İkimiz de Evet: Gelecek', m:'esles', add:true, d:'Gelecek planları; sadece ikinizin de evet dediği görünür.', L:['Deniz kenarında ev', 'Şehir merkezinde daire', 'Kedi sahiplenmek', 'Köpek sahiplenmek', 'Küçük bir düğün', 'Büyük bir düğün', 'Yurt dışında yaşamak', 'Bahçeli ev', 'İki çocuk', 'Karavanla dünya turu', 'Ortak bir iş kurmak', 'Her yıl yeni bir ülke', 'Yılbaşlarını hep birlikte', 'Kendi kitaplığımız', 'Evde müzik odası', 'Hafta sonu kahvaltı geleneği', 'Bir yıl dağ evinde yaşamak', 'Gönüllülük yapmak', 'Bir dil öğrenmek', 'Tandem paraşüt atlamak'] },
    // ---------- İKİLİ CEVAP ----------
    uyum:{ e:'💯', t:'Uyum Testi', m:'ikili', mode:'opt', d:'30 soru. İkiniz de cevaplayın; uyum yüzdeniz çıksın.', L:[['Tatil', 'Deniz', 'Dağ'], ['Sabah', 'Erken kalkarım', 'Geç kalkarım'], ['Kavga', 'Hemen konuşalım', 'Önce sakinleşeyim'], ['Hediye', 'Eşya', 'Deneyim'], ['Akşam', 'Evde', 'Dışarıda'], ['Film', 'Komedi', 'Dram'], ['Para', 'Biriktiririm', 'Harcarım'], ['Ev', 'Düzenli', 'Rahat'], ['Yemek', 'Evde pişir', 'Dışarıda ye'], ['Müzik', 'Yüksek sesle', 'Arka planda'], ['Hayvan', 'Kedi', 'Köpek'], ['Sosyal', 'Kalabalık', 'Az kişi'], ['Plan', 'Planlı', 'Spontane'], ['Hava', 'Sıcak', 'Soğuk'], ['Sevgi dili', 'Söz', 'Dokunuş'], ['Sürpriz', 'Severim', 'Sevmem'], ['Uyku', 'Erken yat', 'Geç yat'], ['Telefon', 'Hep yanımda', 'Uzak dururum'], ['Spor', 'Severim', 'Pek değil'], ['Kitap', 'Basılı', 'E-kitap'], ['Yolculuk', 'Uçak', 'Araba'], ['Çay/Kahve', 'Çay', 'Kahve'], ['Tatlı/Tuzlu', 'Tatlı', 'Tuzlu'], ['Mesaj', 'Kısa', 'Uzun'], ['Şehir', 'Büyük şehir', 'Küçük kasaba'], ['Gelecek', 'Erken evlilik', 'Acele yok'], ['Doğum günü', 'Büyük kutlama', 'Sade'], ['Hafta sonu', 'Dinlenme', 'Macera'], ['Dizi', 'Bir seferde bitir', 'Yavaş yavaş'], ['Fotoğraf', 'Çok çekerim', 'Az çekerim']] },
    yalan:{ e:'🤥', t:'İki Doğru Bir Yalan', m:'yalan', d:'3 cümle yaz, biri yalan olsun. O yalanı bulsun.' },
    sirala:{ e:'🔢', t:'Sıralama Oyunu', m:'sirala', d:'5 şeyi kendine göre sırala; o senin sıralamanı tahmin etsin.', L:[['En sevdiğim yemekler', ['Pizza', 'Mantı', 'Döner', 'Sushi', 'Menemen']], ['En sevdiğim mevsimler', ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış', 'Yağmurlu günler']], ['Tatil hayalim', ['Deniz', 'Dağ', 'Şehir', 'Kamp', 'Yurt dışı']], ['Hediye', ['Çiçek', 'Mektup', 'Takı', 'Deneyim', 'Kitap']], ['Akşam aktivitesi', ['Film', 'Oyun', 'Sohbet', 'Yürüyüş', 'Müzik']], ['Tatlılar', ['Baklava', 'Sütlaç', 'Dondurma', 'Çikolata', 'Pasta']], ['Sevgi dili', ['Söz', 'Zaman', 'Hediye', 'Dokunuş', 'Yardım']]] },
    ngl:{ e:'🕵️', t:'Gizli Soru Kutusu', m:'ngl', d:'Ona gizlice sorular bırak; haftada bir (pazar) açılır.' },
    mektuparkadas:{ e:'✉️', t:'Mektup Arkadaşlığı', m:'mutual', d:'Haftanın mektubu: ikiniz de yazmadan hiçbiri açılmaz.' },
    ruya:{ e:'💤', t:'Rüya Defteri', m:'gunluk', text:true, d:'Sabah rüyanı yaz. Aynı gece benzer kelimeler geçerse eşleşme çıkar ✨' },
    barometre:{ e:'🌡️', t:'Tahmin Barometresi', m:'barometre', d:'Her gün bir tahmin sorusu; ertesi gün cevap girilir, en yakın tahmin puan alır.', L:['Yarın İzmir\'de en yüksek sıcaklık kaç derece?', 'Yarın Kırıkkale\'de en yüksek sıcaklık kaç derece?', 'Bu hafta kaç mesajlaşacağız (yüz olarak)?', 'Yarın kaç adım atacaksın (bin)?', 'Bu akşam kaç dakika telefonda konuşacağız?', 'Yarın kaç fincan çay/kahve içeceksin?', 'Bir sonraki buluşmamıza kaç gün var?', 'Bu hafta kaç oyun oynayacağız?'] },
    // ---------- GÜNLÜK KAYIT / SERİ ----------
    renk:{ e:'🎨', t:'Günün Rengi', m:'gunluk', color:true, d:'Her gün o günü anlatan bir renk seç; ay sonunda ruh hâli takvimin çıksın.' },
    sesgunluk:{ e:'🎙️', t:'Ses Günlüğü', m:'gunluk', audio:30, d:'Her gün 30 saniyelik "bugün nasıldım" kaydı.' },
    iyigeceler:{ e:'🌙', t:'Sesli İyi Geceler', m:'gunluk', audio:10, streak:true, d:'Her gece birbirinize 10 saniyelik ses bırakın; seri bozulmasın 🔥' },
    minnet:{ e:'🫙', t:'Minnet Kavanozu', m:'gunluk', text:true, week:true, d:'Her hafta "bu hafta sana minnettarım çünkü…" notu. Yıl sonunda kavanoz açılır.' },
    sabahaksam:{ e:'🌤️', t:'Sabah Niyet – Akşam Sonuç', m:'gunluk', text:true, two:true, d:'Sabah niyetini yaz, akşam sonucunu. Birbirinize tezahürat edin.' },
    kelimegun:{ e:'📝', t:'Bir Kelime Bir Gün', m:'zincir', word:true, d:'Her gün sırayla bir kelime; yıl sonunda ortak şiiriniz çıksın.' },
    // ---------- ORTAK LİSTE ----------
    filmgunluk:{ e:'🎞️', t:'Film Günlüğümüz', m:'liste', rate:true, d:'İzlediklerinizi puanlayın, kısa yorum yazın. Yıl sonu en iyiler listesi.' },
    okuma:{ e:'📚', t:'Okuma Rafımız', m:'liste', rate:true, shelf:['Okuyacaklarımız', 'Okuyoruz', 'Okuduk'], d:'Kitaplarınız, ilerleme ve sevdiğiniz alıntılar.' },
    listeler:{ e:'📋', t:'Ortak Liste Defteri', m:'liste', shelf:['İzlenecek filmler', 'Gidilecek kafeler', 'Söylenecek şarkılar', 'Gidilecek yerler', 'Denenecek yemekler'], d:'Maddeyi bitirince ✅ ve tarih.' },
    hedef:{ e:'🎯', t:'Ortak Hedefler & Kumbara', m:'hedef', d:'"Tatil için 5.000 ₺" gibi hedefler; ikiniz de ekledikçe çubuk dolsun.' },
    pano:{ e:'📌', t:'Hayal Panosu', m:'liste', img:true, shelf:['Evimiz', 'Düğün', 'Tatil', 'Stil', 'Yemek'], d:'Pinterest gibi: görsel ve fikirleri birlikte toplayın.' },
    sarki:{ e:'🎼', t:'Ortak Şarkı Yazma', m:'zincir', d:'Sırayla birer dize ekleyin; sonunda bir şarkınız olsun.' },
    emojihikaye:{ e:'📖', t:'Emoji Hikâyesi', m:'zincir', emoji:true, d:'Sırayla birer emoji ekleyin; 10 emojide ikiniz de hikâyeyi yazıp karşılaştırın.' },
    addyours:{ e:'🔗', t:'"Senin Sıran" Zinciri', m:'liste', img:true, chain:true, shelf:['Bugünkü kahven', 'Pencereden manzara', 'Ayakkabıların', 'Masan', 'Akşam yemeği', 'En sevdiğin köşe', 'Gökyüzü'], d:'Biriniz temayı başlatır, diğeri ekler; zincir uzasın.' },
    hinge:{ e:'🪪', t:'Profil Kartları', m:'liste', prompt:true, d:'"Beni en çok güldüren şey…" gibi kartlar; karşı taraf kalp ya da yorum bırakır.', L:['Beni en çok güldüren şey…', 'Benimle ilgili şaşırtıcı bir gerçek…', 'İdeal pazar günüm…', 'Asla vazgeçemeyeceğim şey…', 'Bana yazınca hemen cevap verdiren şey…', 'Birlikte yapmak istediğim ilk şey…', 'En tuhaf yeteneğim…', 'En sevdiğim anımız…'] },
    // ---------- ZAMAN KAPSÜLÜ ----------
    mevsim:{ e:'🍂', t:'Mevsim Kapsülü', m:'kapsul', season:true, d:'Mevsim başında birbirinize yazın; mevsim bitince açılır.' },
    gelecekbiz:{ e:'⏳', t:'Gelecek Bize Mektup', m:'kapsul', days:365, d:'1 yıl sonra açılacak ortak mektup.' },
    kavusma:{ e:'🎁', t:'Kavuşma Paketi', m:'kavusma', d:'Buluşmaya 7 gün kala her gün açılan küçük sürpriz kutuları; içini o hazırlar.' }
  };

  // ======== MOTORLAR ========
  function kart(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let last = null, d = {};
    const draw = () => { body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card center y-kart ${last ? 'show' : ''}"><div style="font-size:46px">${c.e}</div><h3>${last ? esc(last) : 'Kart çekmeye hazır'}</h3></div>
      <button class="btn pink full" id="yK">🎲 ${last ? 'Tekrar çek' : 'Kart çek'}</button>${c.send && last ? '<button class="btn sec full" id="yS" style="margin-top:8px">💌 Ona gönder</button>' : ''}
      ${Object.keys(d.log || {}).length ? `<div class="section-title">Son çekilenler</div>${Object.values(d.log).sort((a, b) => b.ts - a.ts).slice(0, 10).map(x => `<div class="small">${N(x.by)}: ${esc(x.v)} <span class="mut">${new Date(x.ts).toLocaleDateString('tr-TR')}</span></div>`).join('')}` : ''}`; };
    body.onclick = e => { if (e.target.id === 'yK') { const el = $('.y-kart', body); el && el.classList.add('spin'); vibrate(15); setTimeout(() => { last = pick(c.L); ref.child('log').push({ by:ME, v:last, ts:Date.now() }); draw(); }, 350); }
      if (e.target.id === 'yS') { ping(c.e + ' ' + c.t, `${nameOf(ME)}: ${last}`, true); toast('💌 Gönderildi'); } };
    const cb = ref.child('log').limitToLast(10).on('value', s => { d.log = s.val() || {}; draw(); }); onClean(() => ref.child('log').off('value', cb)); }); }

  function esles(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, tab = 'kart';
    const all = () => c.L.concat(Object.values(d.extra || {}).map(x => x.t)).filter((x, i, a) => a.indexOf(x) === i);
    const vote = (u, t) => ((d.v || {})[u] || {})[btoa(unescape(encodeURIComponent(t))).replace(/[^A-Za-z0-9]/g, '').slice(0, 40)];
    const kk = t => btoa(unescape(encodeURIComponent(t))).replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
    const draw = () => { const L = all(), left = L.filter(t => vote(ME, t) === undefined), match = L.filter(t => vote(ME, t) === 1 && vote(PARTNER, t) === 1);
      body.innerHTML = `<div class="seg"><button class="${tab === 'kart' ? 'on' : ''}" data-tb="kart">Kartlar (${left.length})</button><button class="${tab === 'es' ? 'on' : ''}" data-tb="es">💞 Eşleşmeler (${match.length})</button></div>
        ${tab === 'es' ? (match.map(t => `<div class="cs-it"><span>💞 ${esc(t)}</span></div>`).join('') || '<p class="mut center">Henüz eşleşme yok</p>')
        : left.length ? `<p class="mut small center">${esc(c.d)}</p><div class="card center y-sw"><h2>${esc(left[0])}</h2></div><div class="row2"><button class="btn sec" data-yv="0">👎 Hayır</button><button class="btn pink" data-yv="1" data-t="${esc(left[0])}">💗 Evet</button></div>`
        : '<p class="center">Hepsini oyladın ✅ Eşleşmelere bak!</p>'}
        ${c.add ? '<div class="row2" style="margin-top:12px"><input id="yA" maxlength="40" placeholder="Yeni ekle"><button class="btn sec" id="yAd">Ekle</button></div>' : ''}`; };
    body.onclick = e => { const t = e.target; const tb = t.closest('[data-tb]'); if (tb) { tab = tb.dataset.tb; draw(); return; }
      const v = t.closest('[data-yv]'); if (v) { const L = all().filter(x => vote(ME, x) === undefined); const it = L[0]; if (!it) return; const yes = v.dataset.yv === '1';
        ref.child(`v/${ME}/${kk(it)}`).set(yes ? 1 : 0); if (yes && vote(PARTNER, it) === 1) { confetti(['💞', '✨'], 22); toast('💞 Eşleşme: ' + it); ping('💞 Eşleşme!', `${c.t}: ${it}`); } return; }
      if (t.id === 'yAd') { const x = $('#yA', body).value.trim(); if (x) ref.child('extra').push({ t:x.slice(0, 40), by:ME }); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function ikili(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const a = d.a || {}, me = a[ME] || {}, ot = a[PARTNER] || {}, i = c.L.findIndex((_, j) => me[j] === undefined);
      const both = c.L.filter((_, j) => me[j] !== undefined && ot[j] !== undefined), same = both.filter((_, j0) => { const j = c.L.indexOf(both[j0]); return me[j] === ot[j]; });
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p>${i >= 0 ? `<div class="card center"><small class="mut">${i + 1}/${c.L.length}</small><h3>${esc(c.L[i][0])}</h3></div><div class="row2"><button class="btn pink" data-o="0">${esc(c.L[i][1])}</button><button class="btn pink" data-o="1">${esc(c.L[i][2])}</button></div>` : '<p class="center">✅ Hepsini cevapladın</p>'}
        <div class="card center"><small class="mut">Uyum</small><div class="y-big">${both.length ? Math.round(same.length / both.length * 100) : 0}%</div><small class="mut">${both.length} ortak cevap</small></div>
        ${both.length ? c.L.map((q, j) => me[j] !== undefined && ot[j] !== undefined ? `<div class="uy-row"><span>${esc(q[0])}</span><span>${me[j] === ot[j] ? '💞 ' + esc(q[1 + me[j]]) : `${esc(q[1 + me[j]])} / ${esc(q[1 + ot[j]])}`}</span></div>` : '').join('') : ''}
        <button class="mini-btn" id="yR" style="margin-top:10px">Benim cevaplarımı sıfırla</button>`; };
    body.onclick = e => { const o = e.target.closest('[data-o]'); if (o) { const me = ((d.a || {})[ME]) || {}; const i = c.L.findIndex((_, j) => me[j] === undefined); if (i >= 0) ref.child(`a/${ME}/${i}`).set(+o.dataset.o); if (i === c.L.length - 1) ping('💯 Uyum testi', `${nameOf(ME)} uyum testini bitirdi!`); return; }
      if (e.target.id === 'yR') armOnce(e.target, () => ref.child('a/' + ME).remove()); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function yalan(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const r = d.cur;
      if (!r || r.done) body.innerHTML = `${r && r.done ? `<div class="card center"><b>${r.g === r.lie ? '🎯 Buldu!' : '😏 Kandırdın!'}</b><p>Yalan: ${esc(r.s[r.lie])}</p></div>` : ''}<div class="card"><b>3 cümle yaz</b>${[0, 1, 2].map(i => `<label class="sn-it"><input type="radio" name="yl" value="${i}" ${i === 2 ? 'checked' : ''}> <input id="yl${i}" maxlength="120" placeholder="${i + 1}. cümle"></label>`).join('')}<p class="mut small">Yalan olanı işaretle.</p><button class="btn pink full" id="ylGo">Gönder</button></div>`;
      else if (r.by === ME) body.innerHTML = `<div class="card"><p class="mut">${N(PARTNER)} tahmin ediyor…</p>${r.s.map((x, i) => `<div>${i === r.lie ? '🤥' : '✅'} ${esc(x)}</div>`).join('')}</div>`;
      else body.innerHTML = `<div class="card"><b>Hangisi yalan?</b>${r.s.map((x, i) => `<button class="sheet-item" data-g="${i}">${esc(x)}</button>`).join('')}</div>`; };
    body.onclick = e => { if (e.target.id === 'ylGo') { const s = [0, 1, 2].map(i => $('#yl' + i, body).value.trim()); if (s.some(x => !x)) return toast('3 cümle de gerekli'); const lie = +body.querySelector('[name=yl]:checked').value;
        ref.child('cur').set({ by:ME, s, lie }); ping('🤥 İki doğru bir yalan', `${nameOf(ME)} sana 3 cümle gönderdi, yalanı bul!`); return; }
      const g = e.target.closest('[data-g]'); if (g) { const r = d.cur; ref.child('cur').update({ g:+g.dataset.g, done:true }); if (+g.dataset.g === r.lie) { confetti(['🎯'], 16); addWin('yalan', ME); } else addWin('yalan', r.by); } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && /^yl/.test(ae.id) && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function sirala(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, order = [];
    const draw = () => { const r = d.cur;
      if (!r || r.done) { const [t, items] = r && !r.done ? [r.t, r.items] : (order.length ? [d._t, d._items] : pick(c.L)); d._t = t; d._items = items;
        body.innerHTML = `${r && r.done ? `<div class="card center"><b>${r.score}/5 doğru</b><p class="small">${r.items.map((x, i) => `${i + 1}. ${esc(r.order[i])} ${r.order[i] === r.guess[i] ? '✅' : '❌'}`).join('<br>')}</p></div>` : ''}
          <div class="card"><b>${esc(t)}</b><p class="mut small">Kendine göre sıraya dizmek için sırayla dokun:</p>${items.map(x => `<button class="sheet-item" data-it="${esc(x)}">${order.includes(x) ? order.indexOf(x) + 1 + '. ' : '○ '}${esc(x)}</button>`).join('')}
          <div class="row2"><button class="btn sec" id="srX">Sıfırla</button><button class="btn pink" id="srGo" ${order.length < 5 ? 'disabled' : ''}>Ona gönder</button></div></div>`; return; }
      if (r.by === ME) { body.innerHTML = `<p class="mut center">${N(PARTNER)} sıralamanı tahmin ediyor…</p>`; return; }
      body.innerHTML = `<div class="card"><b>${esc(r.t)}</b><p class="mut small">${N(r.by)} bunları nasıl sıraladı? Sırayla dokun:</p>${r.items.map(x => `<button class="sheet-item" data-it="${esc(x)}">${order.includes(x) ? order.indexOf(x) + 1 + '. ' : '○ '}${esc(x)}</button>`).join('')}
        <div class="row2"><button class="btn sec" id="srX">Sıfırla</button><button class="btn pink" id="srT" ${order.length < 5 ? 'disabled' : ''}>Tahmin et</button></div></div>`; };
    body.onclick = e => { const t = e.target, it = t.closest('[data-it]');
      if (it) { const x = it.dataset.it; if (!order.includes(x)) order.push(x); draw(); return; }
      if (t.id === 'srX') { order = []; draw(); return; }
      if (t.id === 'srGo') { ref.child('cur').set({ by:ME, t:d._t, items:d._items, order:order.slice() }); order = []; ping('🔢 Sıralama oyunu', `${nameOf(ME)} sıralamasını tahmin etmeni istiyor`); return; }
      if (t.id === 'srT') { const r = d.cur, score = r.order.filter((x, i) => order[i] === x).length; ref.child('cur').update({ guess:order.slice(), score, done:true }); order = []; if (score >= 3) confetti(['🔢', '🎉'], 16); } };
    const cb = ref.on('value', s => { const keep = { _t:d._t, _items:d._items }; d = Object.assign(s.val() || {}, keep); draw(); }); onClean(() => ref.off('value', cb)); }); }

  function ngl(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const sunday = () => new Date(now()).getDay() === 0;
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), mine = L.filter(([, x]) => x.to === ME);
      body.innerHTML = `<div class="card"><b>🕵️ Ona gizli bir soru bırak</b><textarea id="ngT" rows="3" maxlength="300" placeholder="Merak ettiğin ama sormaya çekindiğin şey…"></textarea><button class="btn pink full" id="ngS">Kutuya at</button><p class="mut small">Sorular pazar günü açılır. "Kimden geldiği" yazmaz 😄</p></div>
        <div class="section-title">Sana gelenler (${mine.length})</div>${sunday() ? mine.map(([id, x]) => `<div class="card"><b>❓ ${esc(x.q)}</b>${x.a ? `<p>💬 ${esc(x.a)}</p>` : `<div class="row2"><input id="na${esc(id)}" maxlength="300" placeholder="Cevabın"><button class="btn sec" data-na="${esc(id)}">Cevapla</button></div>`}</div>`).join('') : `<p class="mut center">🔒 ${mine.length} soru pazar günü açılacak</p>`}
        ${L.filter(([, x]) => x.by === ME && x.a).map(([, x]) => `<div class="card"><small class="mut">Senin sorun</small><b>${esc(x.q)}</b><p>💬 ${esc(x.a)}</p></div>`).join('')}`; };
    body.onclick = e => { if (e.target.id === 'ngS') { const q = $('#ngT', body).value.trim(); if (!q) return; ref.push({ by:ME, to:PARTNER, q:q.slice(0, 300), ts:Date.now() }); toast('🕵️ Kutuya atıldı'); $('#ngT', body).value = ''; return; }
      const a = e.target.closest('[data-na]'); if (a) { const v = $('#na' + a.dataset.na, body).value.trim(); if (v) { ref.child(a.dataset.na + '/a').set(v.slice(0, 300)); ping('🕵️ Gizli sorun cevaplandı', 'Kutuya bak 👀'); } } };
    const cb = ref.limitToLast(60).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'TEXTAREA' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function mutual(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}; const wk = weekKey(new Date(now()));
    const draw = () => { const W = (d[wk] || {}), me = W[ME], ot = W[PARTNER], both = me && ot;
      body.innerHTML = `<p class="mut small center">${esc(c.d)} · Hafta ${esc(wk)}</p>
        ${both ? ['arda', 'yagmur'].map(u => `<div class="gc-letter"><small>${N(u)}</small><div class="gc-tx">${esc(W[u].t).replace(/\n/g, '<br>')}</div></div>`).join('')
          : me ? `<p class="center">✅ Mektubun hazır. ${N(PARTNER)} yazınca ikisi birden açılacak.</p>` : `<textarea id="mfT" rows="8" maxlength="4000" placeholder="Bu haftanın mektubu…"></textarea><button class="btn pink full" id="mfS">Mühürle ✉️</button>${ot ? `<p class="mut small center">${N(PARTNER)} yazdı, seni bekliyor!</p>` : ''}`}
        ${Object.keys(d).filter(x => x !== wk && d[x][ME] && d[x][PARTNER]).sort().reverse().map(x => `<details class="card"><summary>📬 ${esc(x)}</summary>${['arda', 'yagmur'].map(u => `<p><b>${N(u)}:</b> ${esc(d[x][u].t)}</p>`).join('')}</details>`).join('')}`; };
    body.onclick = e => { if (e.target.id === 'mfS') { const t = $('#mfT', body).value.trim(); if (t.length < 3) return; ref.child(`${wk}/${ME}`).set({ t, ts:Date.now() }); ping('✉️ Mektup arkadaşın yazdı', 'Sen de yaz ki ikisi birden açılsın'); } };
    const cb = ref.limitToLast(30).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'mfT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function barometre(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}; const t = today();
    const qOf = day => c.L[[...day].reduce((a, ch) => a + ch.charCodeAt(0), 0) % c.L.length];
    const draw = () => { const T = d[t] || {}; const days = Object.keys(d).sort().reverse().slice(0, 14); let sc = { arda:0, yagmur:0 };
      Object.values(d).forEach(x => { if (x.real === undefined || !x.g) return; const g = x.g; if (g.arda === undefined || g.yagmur === undefined) return; const da = Math.abs(g.arda - x.real), dy = Math.abs(g.yagmur - x.real); if (da < dy) sc.arda++; else if (dy < da) sc.yagmur++; });
      body.innerHTML = `<div class="card center"><small class="mut">Bugünün sorusu</small><h3>${esc(qOf(t))}</h3>${((T.g || {})[ME] !== undefined) ? `<p>Tahminin: <b>${T.g[ME]}</b></p>` : '<div class="row2"><input id="brG" type="number" inputmode="decimal" placeholder="Tahminin"><button class="btn pink" id="brS">Kaydet</button></div>'}</div>
        <div class="card center"><b>Skor</b><p>${N('arda')} ${sc.arda} – ${sc.yagmur} ${N('yagmur')}</p></div>
        ${days.filter(x => x !== t).map(x => { const D = d[x], g = D.g || {}; return `<div class="card"><small class="mut">${esc(x)}</small><div>${esc(qOf(x))}</div><div class="small">${N('arda')}: ${g.arda ?? '—'} · ${N('yagmur')}: ${g.yagmur ?? '—'} · Gerçek: ${D.real ?? `<input id="br${x}" type="number" style="width:90px"><button class="mini-btn" data-real="${x}">Gir</button>`}</div></div>`; }).join('')}`; };
    body.onclick = e => { if (e.target.id === 'brS') { const v = parseFloat($('#brG', body).value); if (isNaN(v)) return; ref.child(`${t}/g/${ME}`).set(v); return; }
      const r = e.target.closest('[data-real]'); if (r) { const v = parseFloat($('#br' + r.dataset.real, body).value); if (!isNaN(v)) ref.child(r.dataset.real + '/real').set(v); } };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const COLORS = ['#ff5a5f', '#ff9f43', '#feca57', '#1dd1a1', '#48dbfb', '#2e86de', '#9b59b6', '#ff6aa8', '#8395a7', '#222f3e'];
  function gunluk(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const key = () => c.week ? weekKey(new Date(now())) : today();
    const streak = () => { let n = 0; for (let i = 0; i < 400; i++) { const x = ymd(new Date(now() - i * 864e5)), D = d[x] || {}; if (D.arda && D.yagmur) n++; else if (i) break; } return n; };
    const draw = () => { const K = key(), T = d[K] || {}, me = T[ME], ot = T[PARTNER]; const days = Object.keys(d).sort().reverse();
      let top = `<p class="mut small center">${esc(c.d)}</p>`;
      if (c.seq) { const idx = Object.keys(d).length - (d[K] ? 1 : 0), task = c.L[Math.min(idx, c.L.length - 1)];
        top += `<div class="card center"><small class="mut">Gün ${Math.min(idx + 1, 30)}/30</small><h3>${esc(task)}</h3>${me ? '<p>✅ Yaptın</p>' : '<button class="btn pink full" id="gdOk">✅ Yaptım</button>'}<p class="mut small">${ot ? N(PARTNER) + ' de yaptı ✅' : N(PARTNER) + ' henüz yapmadı'}</p></div>
          <div class="y-cal">${c.L.map((_, i) => { const x = Object.keys(d).sort()[i]; const D = x ? d[x] : {}; return `<i class="${D && D.arda && D.yagmur ? 'full' : D && (D.arda || D.yagmur) ? 'half' : ''}">${i + 1}</i>`; }).join('')}</div>`; }
      else if (c.color) top += `<div class="card"><b>Bugünün rengi</b><div class="y-colors">${COLORS.map(x => `<button data-col="${x}" style="background:${x}" class="${me && me.v === x ? 'on' : ''}"></button>`).join('')}</div></div>
          <div class="y-cal">${[...Array(30)].map((_, i) => { const x = ymd(new Date(now() - (29 - i) * 864e5)), D = d[x] || {}; return `<i style="background:linear-gradient(90deg,${(D.arda || {}).v || 'var(--s3)'} 50%,${(D.yagmur || {}).v || 'var(--s3)'} 50%)" title="${x}"></i>`; }).join('')}</div><p class="mut small center">Sol yarı ${N('arda')}, sağ yarı ${N('yagmur')}</p>`;
      else if (c.audio) top += `<div class="card center">${c.streak ? `<div class="y-big">🔥 ${streak()}</div><small class="mut">günlük seri</small>` : ''}${me ? '<p>✅ Bugünkü kaydın hazır</p>' : `<button class="btn pink full" id="gdRec">🎙️ ${c.audio} sn kaydet</button>`}${ot ? `<button class="btn sec full" data-play="${esc(ot.u)}" data-mus="y-${k}-${K}" style="margin-top:8px">▶ ${N(PARTNER)}'ın kaydı</button>` : `<p class="mut small">${N(PARTNER)} henüz kaydetmedi</p>`}</div>`;
      else top += `<div class="card">${c.two ? `<b>🌅 Niyet</b>${me && me.n ? `<p>${esc(me.n)}</p>` : '<textarea id="gdN" rows="2" maxlength="300" placeholder="Bugün şunu yapacağım…"></textarea>'}<b>🌙 Sonuç</b>${me && me.s ? `<p>${esc(me.s)}</p>` : '<textarea id="gdS" rows="2" maxlength="300" placeholder="Akşam doldur"></textarea>'}` : (me ? `<p>${esc(me.v)}</p>` : `<textarea id="gdT" rows="4" maxlength="1500" placeholder="Yaz…"></textarea>`)}<button class="btn pink full" id="gdSave">Kaydet</button></div>
          ${ot && !c.week ? `<div class="card"><small class="mut">${N(PARTNER)}</small><p>${c.two ? `🌅 ${esc(ot.n || '—')}<br>🌙 ${esc(ot.s || '—')}` : esc(ot.v || '')}</p>${c.two ? '<button class="mini-btn" id="gdCheer">📣 Tezahürat</button>' : ''}</div>` : ''}`;
      if (k === 'ruya' && me && ot) { const w = x => new Set(String(x.v || '').toLocaleLowerCase('tr').split(/[^a-zçğıöşü]+/).filter(z => z.length > 3)); const A = w(me), B = w(ot), common = [...A].filter(x => B.has(x)); if (common.length) top += `<div class="card center">✨ Rüyalarınız eşleşti: <b>${common.slice(0, 5).map(esc).join(', ')}</b></div>`; }
      const hist = c.seq || c.color ? '' : days.filter(x => x !== K).slice(0, c.week ? 52 : 14).map(x => { const D = d[x]; return `<details class="card"><summary>${esc(x)}</summary>${['arda', 'yagmur'].map(u => D[u] ? `<p><b>${N(u)}:</b> ${c.audio ? `<button class="mini-btn" data-play="${esc(D[u].u)}" data-mus="y-${k}-${x}-${u}">▶</button>` : c.two ? `🌅 ${esc(D[u].n || '')} · 🌙 ${esc(D[u].s || '')}` : esc(D[u].v || '')}</p>` : '').join('')}</details>`; }).join('');
      body.innerHTML = top + (c.week && k === 'minnet' ? `<p class="mut small center">🫙 Kavanozda ${Object.values(d).reduce((a, D) => a + (D.arda ? 1 : 0) + (D.yagmur ? 1 : 0), 0)} not var. ${new Date(now()).getMonth() === 11 ? 'Aralık: kavanoz açık!' : 'Aralıkta açılacak.'}</p>` : '') + (c.week && k === 'minnet' && new Date(now()).getMonth() !== 11 ? '' : hist);
      body.querySelectorAll('[data-play]').forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); };
    body.onclick = async e => { const t = e.target, K = key();
      if (t.id === 'gdOk') { ref.child(`${K}/${ME}`).set({ v:1, ts:Date.now() }); if ((d[K] || {})[PARTNER]) confetti(['🗓️', '✨'], 16); else ping(c.e + ' ' + c.t, `${nameOf(ME)} bugünkü görevi yaptı, sıra sende!`); return; }
      const col = t.closest('[data-col]'); if (col) { ref.child(`${K}/${ME}`).set({ v:col.dataset.col, ts:Date.now() }); return; }
      if (t.id === 'gdRec') { const P = await loadMod('c-paket'); P.recordClip(c.audio, url => { ref.child(`${K}/${ME}`).set({ u:url, ts:Date.now() }); ping(c.e + ' ' + c.t, `${nameOf(ME)} sana bir ses bıraktı 💗`); }); return; }
      if (t.id === 'gdSave') { const cur = (d[K] || {})[ME] || {}; const o = c.two ? { n:(($('#gdN', body) || {}).value || cur.n || '').trim() || null, s:(($('#gdS', body) || {}).value || cur.s || '').trim() || null, ts:Date.now() } : { v:(($('#gdT', body) || {}).value || '').trim(), ts:Date.now() };
        if (!c.two && !o.v) return; ref.child(`${K}/${ME}`).set(o); toast('Kaydedildi'); return; }
      if (t.id === 'gdCheer') { ping('📣 Tezahürat!', `${nameOf(ME)}: Bugün harikasın, devam! 💪`, true); toast('📣'); } };
    const cb = ref.limitToLast(60).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'TEXTAREA' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function zincir(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const L = Object.values(d.items || {}).sort((a, b) => a.ts - b.ts), last = L[L.length - 1], myTurn = !last || last.by !== ME, todayDone = c.word && L.some(x => x.by === ME && ymd(new Date(x.ts)) === today());
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card y-chain">${L.map(x => `<span class="y-${x.by}">${esc(x.v)}</span>`).join(c.emoji ? ' ' : c.word ? ' ' : '<br>') || '<span class="mut">Henüz boş</span>'}</div>
        ${myTurn && !todayDone ? `<div class="row2"><input id="zcI" maxlength="${c.emoji ? 8 : c.word ? 24 : 120}" placeholder="${c.emoji ? 'Bir emoji' : c.word ? 'Bugünün kelimesi' : 'Bir dize'}"><button class="btn pink" id="zcS">Ekle</button></div>` : `<p class="mut center">${todayDone ? 'Bugünkü kelimeni ekledin ✨' : 'Sıra ' + N(PARTNER) + "'da"}</p>`}
        ${c.emoji && L.length >= 10 ? `<div class="card"><b>Hikâyeyi sen yaz</b><textarea id="zcH" rows="3" placeholder="Bu emojiler ne anlatıyor?">${esc(((d.h || {})[ME]) || '')}</textarea><button class="btn sec full" id="zcHS">Kaydet</button>${(d.h || {})[ME] && (d.h || {})[PARTNER] ? `<p><b>${N(PARTNER)}:</b> ${esc(d.h[PARTNER])}</p>` : ''}</div>` : ''}
        ${L.length ? '<button class="mini-btn" id="zcN">🆕 Yeni başlat (eskisi arşive)</button>' : ''}${Object.keys(d.arsiv || {}).length ? `<div class="section-title">Arşiv</div>${Object.values(d.arsiv).map(a => `<div class="card small">${esc(a)}</div>`).join('')}` : ''}`; };
    body.onclick = e => { const t = e.target;
      if (t.id === 'zcS') { const v = $('#zcI', body).value.trim(); if (!v) return; ref.child('items').push({ by:ME, v:v.slice(0, 120), ts:Date.now() }); ping(c.e + ' ' + c.t, `${nameOf(ME)} ekledi — sıra sende`); return; }
      if (t.id === 'zcHS') { ref.child('h/' + ME).set($('#zcH', body).value.trim().slice(0, 600)); return; }
      if (t.id === 'zcN') armOnce(t, () => { const L = Object.values(d.items || {}).sort((a, b) => a.ts - b.ts); ref.child('arsiv').push(L.map(x => x.v).join(c.emoji ? ' ' : c.word ? ' ' : ' / ')); ref.update({ items:null, h:null }); }); };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id && ae.id.startsWith('zc') && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function liste(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, sh = (c.shelf || [''])[0];
    const draw = () => { const L = Object.entries(d).filter(([, x]) => !c.shelf || (x.sh || c.shelf[0]) === sh).sort((a, b) => (!!a[1].done - !!b[1].done) || b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p>${c.shelf ? `<div class="pl-cats">${c.shelf.map(x => `<button class="chip ${x === sh ? 'on' : ''}" data-sh="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
        <div class="card">${c.prompt ? `<select id="lsP">${c.L.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}<input id="lsT" maxlength="120" placeholder="${c.prompt ? 'Cevabın' : c.img ? 'Başlık / not' : 'Ekle'}">${c.img ? '<label class="btn sec full">🖼️ Görsel seç<input type="file" id="lsF" accept="image/*" hidden></label>' : ''}<button class="btn pink full" id="lsA">Ekle</button></div>
        ${c.img ? `<div class="y-pins">${L.map(([id, x]) => `<div class="y-pin">${x.img ? `<img src="${esc(cldThumb(x.img, 400))}" data-big="${esc(x.img)}" alt="">` : ''}<small>${esc(x.t || '')} · ${N(x.by)}</small><button class="mini-btn" data-del="${esc(id)}">✕</button></div>`).join('')}</div>`
        : L.map(([id, x]) => `<div class="card y-li ${x.done ? 'done' : ''}">${c.prompt ? `<small class="mut">${esc(x.p)}</small>` : ''}<div class="card-h"><b>${esc(x.t)}</b><small class="mut">${N(x.by)}</small></div>
          ${c.rate ? `<div class="y-rate">${['arda', 'yagmur'].map(u => `<span>${N(u)}: ${'★'.repeat((x.r || {})[u] || 0)}${'☆'.repeat(5 - ((x.r || {})[u] || 0))}</span>`).join(' ')}</div><div class="row2">${[1, 2, 3, 4, 5].map(n => `<button class="mini-btn" data-rt="${esc(id)}:${n}">${n}★</button>`).join('')}</div>${(x.c || {})[ME] ? '' : `<div class="row2"><input id="lc${esc(id)}" maxlength="200" placeholder="Kısa yorum"><button class="mini-btn" data-cm="${esc(id)}">💬</button></div>`}${Object.entries(x.c || {}).map(([u, v]) => `<div class="small">💬 ${N(u)}: ${esc(v)}</div>`).join('')}` : ''}
          ${c.prompt ? `<div class="row2"><button class="mini-btn" data-hrt="${esc(id)}">${(x.h || {})[ME] ? '💗' : '🤍'} ${Object.keys(x.h || {}).length || ''}</button></div>` : ''}
          <div class="row2">${!c.prompt ? `<button class="mini-btn" data-dn="${esc(id)}">${x.done ? '↩️' : '✅'} ${x.done ? new Date(x.done).toLocaleDateString('tr-TR') : 'Bitti'}</button>` : ''}${c.shelf && c.rate ? `<select data-mv="${esc(id)}">${c.shelf.map(s => `<option ${s === (x.sh || c.shelf[0]) ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}<button class="mini-btn" data-del="${esc(id)}">✕</button></div></div>`).join('') || '<p class="mut center">Boş</p>'}`; };
    body.onclick = async e => { const t = e.target;
      const s = t.closest('[data-sh]'); if (s) { sh = s.dataset.sh; draw(); return; }
      if (t.id === 'lsA') { const v = $('#lsT', body).value.trim(), f = c.img && $('#lsF', body).files[0]; if (!v && !f) return; t.disabled = true; let img = null;
        try { if (f) img = await cloudUpload(await shrinkImage(f)); } catch(err) { toast('Yüklenemedi'); }
        ref.push({ t:v.slice(0, 120), p:c.prompt ? $('#lsP', body).value : null, img, sh:c.shelf ? sh : null, by:ME, ts:Date.now() }); if (c.chain) ping('🔗 Senin sıran!', `${nameOf(ME)} "${sh}" zincirine ekledi`); t.disabled = false; return; }
      const dn = t.closest('[data-dn]'); if (dn) { const x = d[dn.dataset.dn]; ref.child(dn.dataset.dn + '/done').set(x.done ? null : Date.now()); return; }
      const rt = t.closest('[data-rt]'); if (rt) { const [id, n] = rt.dataset.rt.split(':'); ref.child(`${id}/r/${ME}`).set(+n); return; }
      const cm = t.closest('[data-cm]'); if (cm) { const v = $('#lc' + cm.dataset.cm, body).value.trim(); if (v) ref.child(`${cm.dataset.cm}/c/${ME}`).set(v.slice(0, 200)); return; }
      const h = t.closest('[data-hrt]'); if (h) { const x = d[h.dataset.hrt]; ref.child(`${h.dataset.hrt}/h/${ME}`).set((x.h || {})[ME] ? null : true); if (!(x.h || {})[ME] && x.by !== ME) ping('💗 Profil kartın beğenildi', x.p); return; }
      const dl = t.closest('[data-del]'); if (dl) { armOnce(dl, () => ref.child(dl.dataset.del).remove()); return; }
      const bg = t.closest('[data-big]'); if (bg) showImg(bg.dataset.big); };
    body.onchange = e => { const mv = e.target.closest('[data-mv]'); if (mv) ref.child(mv.dataset.mv + '/sh').set(mv.value); };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.type !== 'file' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function hedef(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card"><input id="hdT" maxlength="50" placeholder="Hedef (ör. Yaz tatili)"><div class="row2"><input id="hdN" type="number" inputmode="decimal" placeholder="Hedef tutar / sayı"><input id="hdU" maxlength="6" placeholder="Birim (₺, gün…)" value="₺"></div><button class="btn pink full" id="hdA">Hedef ekle</button></div>
      ${Object.entries(d).map(([id, x]) => { const sum = Object.values(x.add || {}).reduce((a, y) => a + (+y.n || 0), 0), p = Math.min(100, sum / (x.goal || 1) * 100);
        return `<div class="card"><div class="card-h"><b>${p >= 100 ? '🏆' : '🎯'} ${esc(x.t)}</b><small class="mut">${sum.toLocaleString('tr-TR')} / ${(+x.goal).toLocaleString('tr-TR')} ${esc(x.u || '')}</small></div><div class="sn-bar" style="height:12px"><i style="width:${p}%"></i></div>
          <small class="mut">${['arda', 'yagmur'].map(u => `${N(u)}: ${Object.values(x.add || {}).filter(y => y.by === u).reduce((a, y) => a + (+y.n || 0), 0).toLocaleString('tr-TR')}`).join(' · ')}</small>
          <div class="row2"><input id="hd${esc(id)}" type="number" inputmode="decimal" placeholder="Ekle"><button class="btn sec" data-ad="${esc(id)}">＋</button><button class="mini-btn" data-del="${esc(id)}">✕</button></div></div>`; }).join('') || '<p class="mut center">Henüz hedef yok</p>'}`; };
    body.onclick = e => { const t = e.target;
      if (t.id === 'hdA') { const tt = $('#hdT', body).value.trim(), n = parseFloat($('#hdN', body).value); if (!tt || !(n > 0)) return toast('Ad ve tutar gerekli'); ref.push({ t:tt, goal:n, u:$('#hdU', body).value.trim().slice(0, 6), by:ME, ts:Date.now() }); return; }
      const a = t.closest('[data-ad]'); if (a) { const n = parseFloat($('#hd' + a.dataset.ad, body).value); if (!n) return; ref.child(a.dataset.ad + '/add').push({ by:ME, n, ts:Date.now() }); const x = d[a.dataset.ad]; const sum = Object.values(x.add || {}).reduce((s, y) => s + (+y.n || 0), 0) + n; if (sum >= x.goal) { confetti(['🏆', '🎉', '💰'], 30); ping('🏆 Hedefe ulaştınız!', x.t, true); } else ping('🎯 ' + x.t, `${nameOf(ME)} ${n} ${x.u || ''} ekledi`); return; }
      const dl = t.closest('[data-del]'); if (dl) armOnce(dl, () => ref.child(dl.dataset.del).remove()); };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.tagName === 'INPUT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const seasonEnd = () => { const t = new Date(now()), y = t.getFullYear(), m = t.getMonth(); const ends = [[2, 1], [5, 1], [8, 1], [11, 1]].map(([mm]) => new Date(y, mm, 1)); let e = ends.find(x => x > t) || new Date(y + 1, 2, 1); return e.getTime(); };
  function kapsul(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p><div class="card"><textarea id="kpT" rows="5" maxlength="3000" placeholder="Mektubun…"></textarea><button class="btn pink full" id="kpS">Mühürle 🔒</button><p class="mut small">${new Date(c.season ? seasonEnd() : now() + c.days * 864e5).toLocaleDateString('tr-TR', { day:'numeric', month:'long', year:'numeric' })} tarihinde açılır. İçerik zamanı gelene kadar kimse göremez.</p></div>
        ${L.map(([id, x]) => `<div class="card"><div class="card-h"><b>${N(x.by)}</b><small class="mut">${new Date(x.at).toLocaleDateString('tr-TR')}</small></div>${x.text ? `<p>${esc(x.text).replace(/\n/g, '<br>')}</p>` : now() >= x.at ? `<button class="btn pink full" data-op="${esc(id)}">🔓 Aç</button>` : '<p class="mut">🔒 Mühürlü</p>'}</div>`).join('')}`; };
    body.onclick = async e => { const t = e.target;
      if (t.id === 'kpS') { const v = $('#kpT', body).value.trim(); if (!v) return; const at = c.season ? seasonEnd() : now() + c.days * 864e5; let o = { by:ME, at, ts:Date.now() };
        try { const r = await workerCall('/tl', { op:'seal', data:v, at }); if (r && r.sealed) o.sealed = r.sealed; else o.late = v; } catch(err) { o.late = v; }
        await ref.push(o); toast('🔒 Mühürlendi'); ping(c.e + ' ' + c.t, `${nameOf(ME)} bir kapsül mühürledi`); return; }
      const op = t.closest('[data-op]'); if (op) { const x = d[op.dataset.op]; let txt = x.late || '';
        if (x.sealed) { try { const r = await workerCall('/tl', { op:'open', sealed:x.sealed, at:x.at }); if (!r || !r.ok) throw new Error(r && r.error); txt = r.data; } catch(err) { return toast('Açılamadı'); } }
        ref.child(op.dataset.op).update({ text:txt, sealed:null, late:null }); confetti(['💌', '✨'], 20); } };
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'kpT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function kavusma(k, c){ openPage(c.e + ' ' + c.t, (body, onClean) => { const ref = R('y/' + k); let d = {}, meet = null;
    const draw = () => { const md = meet ? parseD(meet) : null, left = md ? dDiff(today0(), md) : null; const mine = (d[PARTNER] || {}), forMe = (d[ME] || {});
      body.innerHTML = `<p class="mut small center">${esc(c.d)}</p>${!md ? '<p class="center">📅 Önce ana sayfadaki "Kavuşma" tarihini gir.</p>' : `<div class="card center"><div class="y-big">${Math.max(0, left)}</div><small class="mut">gün kaldı</small></div>`}
        <div class="section-title">Senin için kutular</div><div class="y-boxes">${[7, 6, 5, 4, 3, 2, 1].map(n => { const x = forMe[n]; const open = md && left !== null && left <= n; return `<button class="y-box ${open ? 'open' : ''}" ${open && x ? `data-show="${n}"` : ''}>${open ? (x ? '🎁' : '📭') : '🔒'}<small>${n}. gün</small></button>`; }).join('')}</div>
        <div class="section-title">${N(PARTNER)} için hazırla</div>${[7, 6, 5, 4, 3, 2, 1].map(n => `<div class="row2"><input id="kv${n}" maxlength="300" placeholder="${n} gün kala: küçük bir sürpriz mesaj" value="${esc((mine[n] || {}).t || '')}"><button class="mini-btn" data-sv="${n}">💾</button></div>`).join('')}`; };
    body.onclick = e => { const s = e.target.closest('[data-sv]'); if (s) { const v = $('#kv' + s.dataset.sv, body).value.trim(); R(`y/${k}/${PARTNER}/${s.dataset.sv}`).set(v ? { t:v, by:ME } : null); toast('💾'); return; }
      const sh = e.target.closest('[data-show]'); if (sh) { const x = (d[ME] || {})[sh.dataset.show]; confetti(['🎁', '💞'], 20); openSheet(`<div class="kt-card"><div class="kt-e">🎁</div><h3>${sh.dataset.show} gün kaldı!</h3><p>${esc(x.t)}</p><small>— ${N(x.by)}</small></div>`); } };
    R('meet').once('value').then(s => { meet = (s.val() || {}).date || null; draw(); });
    const cb = ref.on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id && ae.id.startsWith('kv')) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const ENG = { kart, esles, ikili, yalan, sirala, ngl, mutual, barometre, gunluk, zincir, liste, hedef, kapsul, kavusma };
  const API = { F, ENG };
  Object.entries(F).forEach(([k, c]) => { API[k] = () => ENG[c.m](k, c); });
  LILY.register('y-motor', API);
})();
