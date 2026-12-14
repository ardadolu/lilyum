// Gizem Dosyaları: birlikte dedektiflik. Her vakada ipuçları sırayla açılır; ikiniz de şüpheli tahmini yaparsınız; sonunda ortak suçlama. Doğru bilirseniz vaka çözülür.
(() => {
  const CASES = [
    { id:'kolye', t:'Kayıp İnci Kolye', e:'📿', intro:'Konak sahibesi Leyla Hanım\'ın inci kolyesi doğum günü yemeğinden sonra kayboldu. Kapılar kilitliydi; içeride 4 kişi vardı.',
      sus:[['Aşçı Remzi', '👨‍🍳'], ['Yeğen Selin', '👩'], ['Bahçıvan Kemal', '🧑‍🌾'], ['Komşu Nermin', '👵']],
      clues:['Kolye, yemekten sonra salondaki şifonyerin üstünde bırakılmıştı.', 'Bahçıvan Kemal yemek boyunca serada çalıştığını söylüyor; serada çamurlu ayak izleri var ama salonda yok.', 'Komşu Nermin\'in gözlükleri kırıktı, akşam boyunca okuyamadığını söyledi.', 'Selin\'in çantasında bir kuyumcu kartviziti bulundu.', 'Aşçı Remzi tatlıyı salona tam 21.40\'ta getirdi; kolye 21.45\'te yoktu ve salona o arada sadece tatlı tabağını almaya biri girdi.', 'Tatlı tabaklarını Selin topladı.'],
      ans:1, sol:'Tabakları toplamak bahanesiyle salona giren Selin kolyeyi aldı; kuyumcu kartviziti de bozdurmayı planladığını gösteriyor.' },
    { id:'tren', t:'Gece Treni', e:'🚂', intro:'İstanbul–Ankara gece treninde bir yolcunun dizüstü bilgisayarı kompartımandan çalındı. Tren hiç durmadı.',
      sus:[['Kondüktör Ali', '🧑‍✈️'], ['Öğrenci Deniz', '🧑‍🎓'], ['İş insanı Murat', '🧑‍💼'], ['Gezgin Ece', '🎒']],
      clues:['Bilgisayar gece 02.00 ile 03.00 arasında kayboldu.', 'Kondüktör 02.00–03.00 arası yemekli vagonda kamera kaydında görünüyor.', 'Deniz, kulaklıkla uyuduğunu söylüyor; kulaklığının şarjı 01.00\'de bitmişti.', 'Murat\'ın çantası sabah normalden çok daha ağırdı.', 'Ece sabah 02.30\'da koridorda yürürken görüldü, elinde sadece su şişesi vardı.', 'Murat\'ın aynı model bir bilgisayarı olduğunu söyledi ama şarj aleti yoktu.'],
      ans:2, sol:'Murat bilgisayarı çantasına koydu; "benimkisi aynı model" diyerek gizlemeye çalıştı ama şarj aleti yoktu.' },
    { id:'pasta', t:'Pastayı Kim Yedi?', e:'🎂', intro:'Yarışmaya girecek pastanın yarısı yenmiş halde bulundu! Pastanede 4 kişi vardı.',
      sus:[['Usta Hüsnü', '👨‍🍳'], ['Çırak Can', '🧒'], ['Kasiyer Zeynep', '👩‍💼'], ['Kurye Barış', '🛵']],
      clues:['Pastanın üstünde çikolata parçacıkları ve küçük bir parmak izi var.', 'Usta Hüsnü şekere alerjisi olduğu için hiç tatlı yemez.', 'Zeynep bütün gün kasadan ayrılmadı, kamerada görünüyor.', 'Barış sadece 5 dakika içeride kaldı ve eldiven takıyordu.', 'Can\'ın önlüğünde çikolata lekesi var.', 'Can "ben sadece tadına baktım" dedi.'],
      ans:1, sol:'Önlüğünde çikolata lekesi olan ve eldivensiz çalışan çırak Can "tadına bakarken" pastanın yarısını yedi.' },
    { id:'tablo', t:'Kaybolan Tablo', e:'🖼️', intro:'Küçük bir galeriden gece değerli bir tablo kayboldu. Alarm çalmadı.',
      sus:[['Bekçi Rıza', '💂'], ['Ressam Melis', '👩‍🎨'], ['Müdür Okan', '👔'], ['Temizlikçi Sema', '🧹']],
      clues:['Alarm sadece şifreyle kapatılabiliyor.', 'Şifreyi müdür ve bekçi biliyor.', 'Bekçi Rıza gece 01.00\'de nöbet defterine imza atmış; o saatte alarm hâlâ açıktı.', 'Alarm 01.20\'de kapatılıp 01.35\'te yeniden açılmış.', 'Müdür Okan o gece "evdeydim" diyor ama arabası 01.10\'da galerinin otoparkına giriş yapmış.', 'Galerinin sigortası geçen ay iki katına çıkarılmış.'],
      ans:2, sol:'Şifreyi bilen müdür Okan, sigortayı artırdıktan sonra alarmı kapatıp tabloyu kendisi aldı.' },
    { id:'kahve', t:'Zehirli Kahve Değil, Tuzlu Kahve', e:'☕', intro:'Ofiste patronun kahvesine şeker yerine tuz konmuş! Patron fena halde sinirli. Mutfağa sabah 4 kişi girdi.',
      sus:[['Stajyer Efe', '🧑‍💻'], ['Muhasebeci Gül', '👩‍💼'], ['Güvenlik Ahmet', '💂'], ['Tasarımcı Defne', '👩‍🎨']],
      clues:['Kahve 09.00\'da hazırlandı ve tepsiyle patrona 09.10\'da götürüldü.', 'Güvenlik Ahmet 08.30–09.30 arası giriş kapısında kamera kaydında.', 'Gül 09.05\'te mutfaktaydı ama şekerliği hiç açmadığını söylüyor; kendisi kahvesini sade içer.', 'Şekerlik ile tuzluk aynı model; tuzluğun kapağında renkli kalem izi var.', 'Defne o sabah masasında renkli kalemlerle çalışıyordu ve elleri boyalıydı.', 'Efe, patrona kahveyi götüren kişiydi ama tepsiyi Defne hazırlamıştı.'],
      ans:3, sol:'Tuzluğun kapağındaki renkli kalem izi Defne\'nin boyalı ellerinden. Tepsiyi o hazırladı; Efe sadece götürdü. Bir şaka yapmak istemiş!' },
    { id:'kedi', t:'Kayıp Kedi Pamuk', e:'🐈', intro:'Apartmanın sevimli kedisi Pamuk bir sabah ortadan kayboldu. Akşam bir dairede miyavladığı duyuldu.',
      sus:[['3 numaradan Tülin', '👩‍🦳'], ['5 numaradan Kaan', '🧔'], ['Kapıcı Hasan', '🧹'], ['7 numaradan Ece', '👧']],
      clues:['Pamuk en son sabah 08.00\'de merdivenlerde görüldü.', 'Kaan kedilere alerjisi olduğunu ve hep hapşırdığını söylüyor.', 'Kapıcı Hasan bütün gün bahçede çalıştı, Pamuk bahçeye hiç çıkmadı.', 'Tülin\'in kapısının önünde kedi maması paketi çöpe atılmış.', 'Ece annesine "bir kedimiz olsa" diye yalvarıyormuş; odasından sabah tırmalama sesi gelmiş.', 'Tülin\'in kızı yurtdışında, mama torbası kızının eski kedisinden kalmış ve tarihi geçmiş.'],
      ans:3, sol:'Ece Pamuk\'u odasına saklamış; tırmalama sesi oradan geliyordu. Tülin\'in mama paketi eski ve tarihi geçmişti, ipucu değildi.' },
    { id:'mektup', t:'İmzasız Aşk Mektubu', e:'💌', intro:'Ofiste Selin\'in masasına imzasız bir aşk mektubu bırakılmış. Kimin yazdığını bulun!',
      sus:[['Mert', '👨‍💼'], ['Burak', '🧑‍🔧'], ['Can', '👨‍🏫'], ['Ozan', '👨‍🍳']],
      clues:['Mektup yeşil mürekkeple yazılmış.', 'Mektupta "salı günü öğle yemeğinde gülüşün" deniyor.', 'Salı günü öğle yemeğinde Selin\'le aynı masada Mert, Can ve Ozan vardı.', 'Ofiste yeşil kalemi sadece öğretmen olan Can ve aşçı Ozan kullanıyor.', 'Ozan salı günü mutfakta çalıştığı için masaya oturmadı, sadece servis yaptı.', 'Mektupta "kelimelerin doğru yazımı kadar sen de güzelsin" cümlesi var.'],
      ans:2, sol:'Yeşil kalem kullanan ve salı masada oturan tek kişi Can. Yazım vurgusu da öğretmen olduğunu ele veriyor.' },
    { id:'bisiklet', t:'Çalınan Bisiklet', e:'🚲', intro:'Okul bahçesindeki kırmızı bisiklet teneffüste kayboldu. Bahçede 4 öğrenci vardı.',
      sus:[['Ayşe', '👧'], ['Kerem', '👦'], ['Zeynep', '🧒'], ['Mert', '🧑']],
      clues:['Bisiklet zinciri kesilmeden, şifreli kilidi açılarak alındı.', 'Kilidin şifresi sahibinin doğum tarihiydi: 1204.', 'Kerem ve Zeynep teneffüste basketbol oynuyordu, öğretmen gördü.', 'Ayşe bisikletin sahibiyle aynı gün doğduğunu her yerde anlatıyor.', 'Mert\'in pantolonunda zincir yağı lekesi var ama o sabah kendi bisikletini tamir ettiğini söylüyor; tamirci bunu doğruladı.', 'Ayşe teneffüs bitince geç geldi, nefes nefeseydi.'],
      ans:0, sol:'Doğum günleri aynı olan Ayşe şifreyi (1204) biliyordu; zincir kesilmemişti. Teneffüs sonu nefes nefese gelmesi de bisikletle gittiğini gösteriyor.' },
    { id:'yildonumu', t:'Yıl Dönümü Sürprizi', e:'🎈', intro:'Bir çiftin yıl dönümü sürprizi önceden duyuldu ve sürpriz bozuldu! Sürprizi 4 arkadaş biliyordu.',
      sus:[['Deniz', '🧑‍🦱'], ['Elif', '👩'], ['Arda (arkadaş)', '🧑'], ['Naz', '👩‍🦰']],
      clues:['Sürpriz cumartesi akşamı yapılacaktı ve sadece bir mesaj grubunda konuşuldu.', 'Bozulduğu gün, çift bir sesli mesaj dinlemişti.', 'Deniz sesli mesaj göndermez, hep yazar.', 'Elif o gün telefonunu kaybetmişti, akşama kadar bulamadı.', 'Naz\'ın sesli mesajı yanlışlıkla çiftin olduğu gruba gitti; içinde "cumartesi balonlar hazır" diyordu.', 'Arda arkadaş grubunu sessize almıştı ve mesajları görmemişti.'],
      ans:3, sol:'Naz sesli mesajı yanlış gruba gönderdi. Kötü niyet yok — sadece büyük bir kaza! 🎈' },
    { id:'kar', t:'Kardan Adamın Havucu', e:'⛄', intro:'Bahçedeki kardan adamın havuç burnu sabah kaybolmuş! Ama karda bazı izler var.',
      sus:[['Komşu çocuğu Ali', '🧒'], ['Tavşan', '🐇'], ['Kar küreyen Ömer amca', '👴'], ['Kuzen Elif', '👧']],
      clues:['Gece kar yağmadı; izler bozulmadan duruyor.', 'Kardan adamın etrafında küçük, ikili ikili zıplayan izler var.', 'Ali\'nin botlarının izi bahçe kapısına kadar gelip geri dönüyor.', 'Ömer amca sadece kaldırımı kürüyor, bahçeye girmiyor.', 'Elif bütün gece uyuyordu ve kardan adamı yapan oydu.', 'Çitin altında küçük bir delik ve yanında havuç kırıntıları var.'],
      ans:1, sol:'İkili ikili zıplayan izler ve çitin altındaki havuç kırıntıları: suçlu aç bir tavşan! 🐇🥕' }];
  function open(){
    openPage('🕵️ Gizem Dosyaları', (body, onClean) => {
      const ref = R('gizem'); let d = {}, cur = null;
      const draw = () => {
        if (!cur) { body.innerHTML = `<p class="mut small">Birlikte çözün: ipuçlarını sırayla açın, sohbette tartışın, ikiniz de tahminini yapsın.</p>${CASES.map(c => { const s = d[c.id] || {};
            return `<button class="cs-it" data-case="${c.id}" style="width:100%"><span>${c.e} <b>${esc(c.t)}</b></span><small class="mut">${s.done ? (s.win ? '✅ Çözüldü' : '❌ Kaçtı') : s.n ? `${s.n}/${c.clues.length} ipucu` : 'Yeni'}</small></button>`; }).join('')}`; return; }
        const c = CASES.find(x => x.id === cur), s = d[cur] || {}, n = s.n || 0, v = s.v || {};
        body.innerHTML = `<div class="card"><b>${c.e} ${esc(c.t)}</b><p>${esc(c.intro)}</p></div>
          <div class="gz-sus">${c.sus.map(([nm, e], i) => `<button data-v="${i}" class="${v[ME] === i ? 'on' : ''}" ${s.done ? 'disabled' : ''}><span>${e}</span><b>${esc(nm)}</b><small>${['arda', 'yagmur'].filter(u => v[u] === i).map(u => u === ME ? 'Sen' : esc(nameOf(u))).join(' + ')}</small></button>`).join('')}</div>
          ${c.clues.slice(0, n).map((x, i) => `<div class="card gz-cl"><small class="mut">İpucu ${i + 1}</small><p>${esc(x)}</p></div>`).join('')}
          ${s.done ? `<div class="card center"><h3>${s.win ? '🎉 Vaka çözüldü!' : '😶 Suçlu kaçtı…'}</h3><p>Suçlu: <b>${esc(c.sus[c.ans][0])}</b></p><p class="small">${esc(c.sol)}</p><button class="btn sec" data-reset="1">Baştan oyna</button></div>`
            : `${n < c.clues.length ? `<button class="btn sec full" id="gzN">🔎 Sonraki ipucu (${n}/${c.clues.length})</button>` : ''}
               ${v.arda !== undefined && v.yagmur !== undefined ? (v.arda === v.yagmur ? `<button class="btn pink full" id="gzA">⚖️ ${esc(c.sus[v.arda][0])}'i suçla</button>` : '<p class="mut small center">Suçlamak için aynı şüphelide anlaşmalısınız</p>') : '<p class="mut small center">Bir şüpheli seç; ikiniz de seçince suçlayabilirsiniz</p>'}`}
          <button class="btn sec full" id="gzBack" style="margin-top:8px">← Vakalar</button>`;
      };
      body.onclick = e => { const t = e.target;
        const cs = t.closest('[data-case]'); if (cs) { cur = cs.dataset.case; draw(); return; }
        if (t.id === 'gzBack') { cur = null; draw(); return; }
        const c = CASES.find(x => x.id === cur); if (!c) return;
        const v = t.closest('[data-v]'); if (v) { ref.child(`${cur}/v/${ME}`).set(+v.dataset.v); return; }
        if (t.id === 'gzN') { ref.child(cur + '/n').transaction(x => Math.min(c.clues.length, (x || 0) + 1)); return; }
        if (t.id === 'gzA') { const s = d[cur]; const win = s.v.arda === c.ans; ref.child(cur).update({ done:true, win }); if (win) { confetti(['🕵️', '🎉', '⭐'], 30); addWin('gizem', 'arda'); addWin('gizem', 'yagmur'); }
          pushTo(PARTNER, { title:'🕵️ ' + c.t, body:win ? 'Vakayı birlikte çözdünüz! 🎉' : 'Suçlu kaçtı… 😶', tag:'game', url:'./' }); return; }
        if (t.closest('[data-reset]')) { ref.child(cur).remove(); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('g-gizem', { open });
})();
