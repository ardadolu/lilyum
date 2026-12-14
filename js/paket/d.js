// Lilyum modül paketi: d-* (5 modül). tools/paketle.py ile üretildi.

// ---- d-bilgi.js ----
;// Bilgi paketi soru bankaları: [soru, doğru, yanlış, yanlış, yanlış]. Ayarlar → İçerikleri düzenle'den eklenebilir.
(() => {
  const B = {
    genel:['Genel Kültür', [
      ['Türkiye Cumhuriyeti hangi yıl ilan edildi?','1923','1920','1919','1938'],['Dünyanın en büyük okyanusu hangisidir?','Büyük Okyanus','Atlas Okyanusu','Hint Okyanusu','Arktik Okyanusu'],
      ['Bir yılda kaç hafta vardır (yaklaşık)?','52','48','56','50'],['Mona Lisa tablosunun ressamı kimdir?','Leonardo da Vinci','Michelangelo','Raffaello','Van Gogh'],
      ['Satrançta oyun hangi taş mat edilince biter?','Şah','Vezir','Kale','At'],['Gökkuşağında kaç renk sayılır?','7','5','6','8'],
      ['Türk bayrağındaki yıldız kaç köşelidir?','5','6','8','4'],['İstiklal Marşı\'nın şairi kimdir?','Mehmet Akif Ersoy','Namık Kemal','Tevfik Fikret','Ziya Gökalp'],
      ['Bir düzine kaç tanedir?','12','10','20','6'],['Olimpiyat halkaları kaç tanedir?','5','4','6','7'],
      ['Piyanoda standart olarak kaç tuş bulunur?','88','76','64','100'],['Nobel ödülleri hangi ülkede verilmeye başlandı?','İsveç','Norveç','Almanya','İsviçre']]],
    atasozu:['Atasözü Tamamla', [
      ['Damlaya damlaya …','göl olur','deniz olur','taş delinir','yol biter'],['Sakla samanı …','gelir zamanı','dolar ambarı','yanar harmanı','biter yazı'],
      ['Ağaç yaşken …','eğilir','kesilir','dikilir','büyür'],['Bugünün işini …','yarına bırakma','dünden yap','akşama sakla','başkasına verme'],
      ['Sabreden derviş …','muradına ermiş','yoluna gitmiş','evine dönmüş','aşına ermiş'],['Komşu komşunun …','külüne muhtaçtır','ekmeğine muhtaçtır','suyuna muhtaçtır','kapısına muhtaçtır'],
      ['Ayağını yorganına göre …','uzat','çek','ört','sakla'],['Tatlı dil yılanı …','deliğinden çıkarır','yuvasına sokar','uyutur','evcilleştirir'],
      ['Bir elin nesi var …','iki elin sesi var','iki elin işi var','on parmağın var','dört elin gücü var'],['Az veren candan …','çok veren maldan','az alan candan','çok veren yürekten','az veren gönülden'],
      ['Gülme komşuna …','gelir başına','düşer başına','güler sana','kalır sana'],['Üzüm üzüme baka baka …','kararır','olgunlaşır','tatlanır','sararır']]],
    deyim:['Deyim Tahmini', [
      ['"Ağzı kulaklarına varmak" ne demek?','Çok sevinmek','Çok konuşmak','Çok şaşırmak','Bağırmak'],['"Etekleri zil çalmak" ne demek?','Çok sevinmek','Çok korkmak','Acele etmek','Dans etmek'],
      ['"Gözden düşmek" ne demek?','Değerini yitirmek','Ağlamak','Uzaklaşmak','Kaybolmak'],['"Pireyi deve yapmak" ne demek?','Küçük şeyi büyütmek','Çok çalışmak','Yalan söylemek','Hayvanları sevmek'],
      ['"Kulak asmamak" ne demek?','Önemsememek','Duyamamak','Dinlemek','Fısıldamak'],['"Burnu havada olmak" ne demek?','Kibirli olmak','Üşümek','Mutlu olmak','Yorgun olmak'],
      ['"Dili tutulmak" ne demek?','Şaşırıp konuşamamak','Yalan söylemek','Hasta olmak','Susamak'],['"Ateş pahası" ne demek?','Çok pahalı','Çok sıcak','Çok hızlı','Çok değerli dost'],
      ['"Göze girmek" ne demek?','Beğeni kazanmak','Göz ağrısı','Görünmez olmak','Kıskanılmak'],['"Elini çabuk tutmak" ne demek?','Acele etmek','Yardım etmek','Tokalaşmak','Hırsızlık yapmak'],
      ['"Yüreği ağzına gelmek" ne demek?','Çok korkmak','Çok sevmek','Mide bulanmak','Heyecanla konuşmak'],['"Havadan sudan konuşmak" ne demek?','Önemsiz konular konuşmak','Hava durumu konuşmak','Bilimsel konuşmak','Sessiz kalmak']]],
    tarih:['Tarih Çizgisi', [
      ['İstanbul\'un fethi hangi yılda oldu?','1453','1071','1299','1517'],['Malazgirt Savaşı hangi yılda oldu?','1071','1453','1176','1243'],
      ['Osmanlı Devleti hangi yıl kuruldu (kabul edilen)?','1299','1326','1071','1402'],['TBMM hangi yıl açıldı?','1920','1923','1919','1921'],
      ['Ay\'a ilk insan hangi yıl ayak bastı?','1969','1961','1972','1957'],['Berlin Duvarı hangi yıl yıkıldı?','1989','1991','1985','1979'],
      ['Matbaayı Avrupa\'da yaygınlaştıran kimdir?','Gutenberg','Galileo','Newton','Edison'],['I. Dünya Savaşı hangi yıl başladı?','1914','1918','1939','1908'],
      ['Harf Devrimi hangi yıl yapıldı?','1928','1923','1934','1925'],['Kadınlara milletvekili seçme-seçilme hakkı Türkiye\'de hangi yıl verildi?','1934','1930','1946','1923'],
      ['Çanakkale Kara Savaşları hangi yılda?','1915','1912','1918','1922'],['Kurtuluş Savaşı\'nda Büyük Taarruz hangi yıl?','1922','1921','1923','1920']]],
    film:['Film Tahmini', [
      ['Buzdağına çarpan dev bir yolcu gemisinde geçen aşk hikâyesi','Titanik','Poseidon','Okyanus','Kayıp Gemi'],['Oyuncakların, sahibi odadan çıkınca canlandığı animasyon','Oyuncak Hikâyesi','Arabalar','Buz Devri','Şrek'],
      ['Bataklıkta yaşayan yeşil, iyi kalpli bir dev','Şrek','Hulk','Grinç','Yeşil Dev'],['Büyücülük okuluna giden yetim bir çocuğun macerası','Harry Potter','Narnia','Yüzüklerin Efendisi','Matilda'],
      ['Yüzüğü yok etmek için yola çıkan küçük boylu kahramanlar','Yüzüklerin Efendisi','Hobbit Evi','Narnia','Eragon'],['Kar kraliçesinin buz gücü ve kız kardeşiyle bağı','Karlar Ülkesi','Buz Devri','Pamuk Prenses','Külkedisi'],
      ['Yeşilçam: Kemal Sunal\'ın saf öğretmen olarak bir köye atandığı film','Hababam Sınıfı Köyde mi? değil: Öğretmen Kemal','Tosun Paşa','Süt Kardeşler','Kibar Feyzo'],
      ['Okyanusta kaybolan oğlunu arayan palyaço balığı','Kayıp Balık Nemo','Denizkızı','Köpekbalığı Hikâyesi','Mavi Derinlik'],['Yaşlı bir adamın evini binlerce balonla uçurması','Yukarı Bak','Balon Ev','Uçan Ev','Gökyüzü'],
      ['Mahmut Hoca ve yaramaz öğrencileriyle ünlü okul komedisi (Münir Özkul, Kemal Sunal)','Hababam Sınıfı','Çiçek Abbas','Neşeli Günler','Süt Kardeşler'],['Fareyle anlaşan, Paris\'te şef olmak isteyen fare','Ratatuy','Stuart Little','Şef Fare','Mutfak Macerası'],
      ['Mars\'ta mahsur kalan astronotun patates yetiştirmesi','Marslı','Yıldızlararası','Yerçekimi','Ay'],
      ['Aslan yavrusunun kral olma hikâyesi','Aslan Kral','Madagaskar','Orman Kitabı','Tarzan']]],
    sarki:['Şarkı–Sanatçı', [
      ['"Şımarık" şarkısı kimin?','Tarkan','Kenan Doğulu','Mustafa Sandal','Serdar Ortaç'],['"Gülpembe" kimin şarkısı?','Barış Manço','Cem Karaca','Erkin Koray','Fikret Kızılok'],
      ['"Islak Islak" kimin şarkısı?','Cem Karaca','Barış Manço','Zülfü Livaneli','Ezginin Günlüğü'],['"Kuzu Kuzu" kimin şarkısı?','Tarkan','Sezen Aksu','Hande Yener','Sertab Erener'],
      ['"Everyway That I Can" ile Eurovision\'u kazanan kim?','Sertab Erener','Hadise','Sibel Tüzün','Athena'],['"Firuze" kimin şarkısı?','Sezen Aksu','Ajda Pekkan','Nilüfer','Sezen Cumhur Önal'],
      ['"Pet Lamba" kimin şarkısı?','Duman','Mor ve Ötesi','Athena','Manga'],['"Cevapsız Sorular" kimin şarkısı?','maNga','Duman','Gripin','Teoman'],
      ['"Paramparça" kimin şarkısı?','Teoman','Kıraç','Haluk Levent','Cem Adrian'],['"Bir Derdim Var" kimin şarkısı?','mor ve ötesi','Duman','Gripin','Pinhani'],
      ['"Aşk" (Sen Ağlama) şarkısıyla bilinen sanatçı','Sezen Aksu değil: Sıla','Sıla','Gökhan Türkmen','Funda Arar'],['"Hadi Bakalım" kimin şarkısı?','Sezen Aksu','Ajda Pekkan','Nazan Öncel','Candan Erçetin']]],
    sehir:['Hangi Şehir?', [
      ['Galata Kulesi ve Kapalıçarşı bu şehirde','İstanbul','Bursa','Edirne','İzmir'],['Saat Kulesi Konak\'ta, Kordon boyu ünlü','İzmir','Mersin','Antalya','Samsun'],
      ['Anıtkabir bu şehirde','Ankara','Eskişehir','Konya','Kırıkkale'],['Mevlana Müzesi bu şehirde','Konya','Kayseri','Karaman','Aksaray'],
      ['Peri bacaları ve balon turları','Nevşehir','Niğde','Kırşehir','Yozgat'],['Selimiye Camii bu şehirde','Edirne','Bursa','Kırklareli','Tekirdağ'],
      ['İskender kebap ve Uludağ','Bursa','Bolu','Balıkesir','Sakarya'],['Sümela Manastırı bu şehirde','Trabzon','Rize','Giresun','Artvin'],
      ['Pamukkale travertenleri','Denizli','Aydın','Muğla','Uşak'],['Nemrut Dağı heykelleri','Adıyaman','Malatya','Şanlıurfa','Elazığ'],
      ['Göbeklitepe bu şehirde','Şanlıurfa','Mardin','Gaziantep','Diyarbakır'],['Baklava ve Zeugma Müzesi','Gaziantep','Hatay','Adana','Kahramanmaraş']]],
    cografya:['Coğrafya', [
      ['Türkiye\'nin en yüksek dağı','Ağrı Dağı','Erciyes','Uludağ','Kaçkar'],['Türkiye\'nin en büyük gölü','Van Gölü','Tuz Gölü','Beyşehir Gölü','Eğirdir Gölü'],
      ['Dünyanın en uzun nehri (yaygın kabul)','Nil','Amazon','Yangtze','Mississippi'],['En kalabalık kıta','Asya','Afrika','Avrupa','Amerika'],
      ['Türkiye\'nin en uzun nehri (sınırları içinde)','Kızılırmak','Fırat','Sakarya','Yeşilırmak'],['Dünyanın en büyük çölü (sıcak)','Sahra','Gobi','Kalahari','Atacama'],
      ['Kaç kıta vardır (yaygın kabul)?','7','5','6','8'],['Türkiye kaç ile sahiptir?','81','80','82','79'],
      ['Ekvator\'a en yakın ülke hangisi?','Ekvador','Norveç','Kanada','Japonya'],['Marmara Denizi hangi iki boğazla bağlanır?','İstanbul ve Çanakkale','İstanbul ve Kerç','Çanakkale ve Cebelitarık','Hürmüz ve İstanbul'],
      ['Everest Dağı hangi sıradağlarda?','Himalayalar','Alpler','And Dağları','Kafkaslar'],['Dünyanın en büyük ülkesi (yüz ölçümü)','Rusya','Kanada','Çin','ABD']]],
    bilim:['Bilim', [
      ['Suyun kimyasal formülü','H₂O','CO₂','O₂','NaCl'],['Işık hızı yaklaşık kaç km/s?','300.000','30.000','3.000','3.000.000'],
      ['Güneş sistemindeki en büyük gezegen','Jüpiter','Satürn','Dünya','Neptün'],['İnsan vücudundaki en büyük organ','Deri','Karaciğer','Akciğer','Beyin'],
      ['Bitkilerin güneş ışığıyla besin üretmesi','Fotosentez','Solunum','Mayalanma','Terleme'],['Suyun deniz seviyesinde kaynama noktası','100 °C','90 °C','80 °C','120 °C'],
      ['DNA\'nın açılımındaki "N" neyi ifade eder?','Nükleik','Nötron','Nitrojen','Nöron'],['Kırmızı gezegen olarak bilinen','Mars','Venüs','Merkür','Jüpiter'],
      ['Yetişkin insanda kaç kemik vardır?','206','186','226','300'],['Elektriğin birimi (akım)','Amper','Volt','Watt','Ohm'],
      ['Ses hangi ortamda yayılamaz?','Boşluk','Su','Hava','Metal'],['Atom numarası 1 olan element','Hidrojen','Helyum','Oksijen','Karbon']]],
    dil:['Türkçe Dil', [
      ['Hangisi doğru yazılmıştır?','herkes','herkez','herkeş','hepkes'],['Hangisi doğru yazılmıştır?','yanlış','yalnış','yanılış','yannış'],
      ['Hangisi doğru yazılmıştır?','birkaç','bir kaç','birkac','bir-kaç'],['Hangisi doğru yazılmıştır?','orijinal','orjinal','oriğinal','orjinâl'],
      ['Hangisi doğru yazılmıştır?','yalnız','yanlız','yalınız','yaniz'],['Hangisi doğru yazılmıştır?','şoför','şöför','şofür','şöfor'],
      ['Hangisi doğru yazılmıştır?','eşofman','eşortman','eşöfman','eşofmen'],['"Ki" bağlacı hangisinde doğru?','Duydum ki geliyorsun','Duydumki geliyorsun','Duydum-ki geliyorsun','Duydumki, geliyorsun'],
      ['Hangisi doğru yazılmıştır?','kirpik','kirbik','kırpik','kirpık'],['Hangisi doğru yazılmıştır?','deneme yanılma','deneme yanılmak','denem yanılma','deneme yanlıma'],
      ['"de" bağlacı hangisinde doğru yazılmış?','Sen de gel','Sende gel','Sen-de gel',"Sen'de gel"],['Hangisi doğru yazılmıştır? (elbette anlamında)','tabii ki','tabiki','tabi ki','tabbi ki']]]
  };
  // Hatalı/belirsiz birkaç satırı ayıkla (çift anlamlı şıklar)
  const clean = a => a.filter(q => q.every(x => !/değil:/.test(x)));
  const out = {};
  Object.entries(B).forEach(([k, [t, arr]]) => { out[k] = { t, arr:registerContent('bilgi_' + k, { t:'Bilgi: ' + t, d:'Soru | doğru | yanlış | yanlış | yanlış', arr:clean(arr), quiz:true }) }; });
  LILY.register('d-bilgi', { banks:out });
})();


// ---- d-bulmaca.js ----
;// Günlük bulmaca verileri (düzenlenebilir)
(() => {
  const groups = registerContent('bulmaca_baglanti', { t:'Bağlantılar grupları', d:'Grup adı | kelime | kelime | kelime | kelime', quiz:true, arr:[
    ['Meyveler','elma','armut','kiraz','erik'],['Renkler','mavi','yeşil','sarı','mor'],['Mevsimler','ilkbahar','yaz','sonbahar','kış'],['Gezegenler','mars','venüs','jüpiter','satürn'],
    ['Çalgılar','gitar','keman','bağlama','piyano'],['Futbol','gol','ofsayt','korner','penaltı'],['Mutfak','tencere','tava','kepçe','süzgeç'],['Kuşlar','serçe','martı','güvercin','kartal'],
    ['Hava','yağmur','kar','dolu','sis'],['Çiçekler','lale','gül','papatya','lilyum'],['Satranç','şah','vezir','fil','kale'],['Okul','defter','kalem','silgi','cetvel'],
    ['Deniz','dalga','kum','martı','yosun'],['Tatlılar','baklava','künefe','sütlaç','lokum'],['Şehirler','izmir','ankara','bursa','konya'],['Duygular','sevinç','hüzün','öfke','korku'],
    ['Sebzeler','domates','biber','patlıcan','kabak'],['Ay isimleri','ocak','şubat','mart','nisan'],['Vücut','kol','bacak','omuz','diz'],['Kahvaltı','peynir','zeytin','reçel','simit'],
    ['Takımyıldız','ayı','avcı','terazi','akrep'],['İçecekler','çay','kahve','ayran','şalgam'],['Taşıtlar','otobüs','tren','vapur','uçak'],['Kart','kupa','maça','karo','sinek']] });
  const W6 = ["bardak", "balkon", "benzin", "boncuk", "cennet", "defter", "dikkat", "doktor", "fıstık", "gömlek", "hayvan", "hediye", "kartal", "kaynak", "kelime", "kervan", "koltuk", "kumsal", "mektup", "meydan", "sandık", "sarmal", "takvim", "telsiz", "yağmur", "yaprak", "yastık", "yıldız", "yumruk", "zeytin", "çakmak", "üzümlü"];
  const riddles = registerContent('bulmaca_bilmece', { t:'Günün bilmecesi', d:'Bilmece | cevap | (başka kabul edilen cevap)', quiz:true, arr:[
    ['Ağzı var dili yok, karnı var eli yok; gözü yok ağlar, kulağı yok dinler. Nedir?','su testisi','testi'],['Çarşıdan aldım bir tane, eve geldim bin tane. Nedir?','nar','nar meyvesi'],
    ['Kat kat elbiseli, açtıkça gözyaşı döktüren. Nedir?','soğan','kuru soğan'],['Yer altında yeşil başlı, ak sakallı. Nedir?','pırasa','pırasa sebzesi'],
    ['Bir küçük fıçıcık, içi dolu turşucuk. Nedir?','limon','limon meyvesi'],['Gündüz dolar gece boşalır. Nedir?','ayakkabı','ayakkabılar'],
    ['Uzun uzun gider, kendi izini bırakmaz. Nedir?','gemi','vapur'],['Benim bir kardeşim var, beni görmeden bir gün yaşamaz. Nedir?','gölge','gölgem'],
    ['Al yazmalı, kara gözlü; bahçede açar. Nedir?','gelincik','gelincik çiçeği'],['Dişi var ağzı yok, saçları tarar. Nedir?','tarak','saç tarağı'],
    ['Yürür izi yok, çeker sesi yok. Nedir?','zaman','vakit'],['Taşı yarar, dağı deler, kimse onu tutamaz. Nedir?','su','dere'],
    ['Herkes onu kırar ama kimse ona dokunmaz. Nedir?','söz','sır'],['Gece gelir gündüz gider, gökte yanar söner. Nedir?','yıldız','yıldızlar'],
    ['Eli yok kolu yok, kapı açar. Nedir?','anahtar','kilit anahtarı']] });
  LILY.register('d-bulmaca', { groups, riddles, W6 });
})();


// ---- d-cift.js ----
;// Çift aktiviteleri içerikleri (hepsi Ayarlar → İçerikleri düzenle'den değiştirilebilir)
(() => {
  const S = (k, t, d, arr) => registerContent('cift_' + k, { t:'Birlikte: ' + t, d, arr });
  const Q365 = S('soru365', '365 günlük soru', 'Her gün bir soru', ['Bugün seni en çok ne güldürdü?', 'Çocukken en sevdiğin oyun neydi?', 'Benimle ilgili en sevdiğin alışkanlık ne?', 'Bir süper gücün olsa ne olurdu?', 'Bu yıl öğrenmek istediğin bir şey?', 'En sevdiğin kokuyu anlat.', 'Hangi şarkı bana seni hatırlatıyor sence?', 'Bir gün boyunca hiçbir kural olmasa ne yapardın?', 'Hayalindeki ev nasıl?', 'En unutamadığın rüyan?', 'Seni en çok ne rahatlatır?', 'Birlikte gitmek istediğin ilk ülke?', 'Benden öğrendiğin bir şey var mı?', 'En sevdiğin anımız hangisi?', 'Yağmurlu bir günde ne yapmak istersin?', 'Çocukluğundan bir ses ya da tat?', 'Seni en iyi anlatan üç kelime?', 'Bir filmin karakteri olsan kim olurdun?', 'Sabahları ilk ne düşünürsün?', 'Hayatında en çok gurur duyduğun an?', 'Kendine yazacağın kısa bir not?', 'Bir gün dünyayla yer değiştirebilsen nerede uyanmak isterdin?', 'Hangi yemeği benimle yapmak istersin?', 'Bu hafta bir şeye teşekkür etsen neye ederdin?', 'En sevdiğin mevsim ve nedeni?', 'Bana hiç söylemediğin küçük bir şey?', 'Birlikte bir hobi seçsek ne olsun?', 'Seni kızdıran en küçük şey?', 'On yıl sonra bir günümüz nasıl geçer?', 'Bugün kendine ne kadar iyi davrandın?']);
  const YAKIN = S('yakin', 'Yakınlaşma soruları', 'Derin sorular', ['Bana tamamen güvendiğini ilk ne zaman hissettin?', 'İlişkimizde seni en çok ne güçlendiriyor?', 'Benden duymak istediğin ama duymadığın bir cümle var mı?', 'Korkularından birini benimle paylaşır mısın?', 'Seni sevildiğini en çok hissettiren davranışım?', 'Geçmişte bizi zorlayan bir anda ne öğrendin?', 'Benim hangi yönüme hayransın?', 'Birlikte büyüdüğümüzü hissettiğin bir an?', 'Gelecekle ilgili seni heyecanlandıran şey?', 'Kendinde değiştirmek istediğin bir şey ve ondan neden vazgeçmediğin?', 'Mutlu bir ilişki senin için ne demek?', 'Bana bir söz verecek olsan ne olurdu?']);
  const BENI = S('beni', '"Beni anlat" kartları', 'Birbirinizi anlatın', ['Beni üç kelimeyle anlat.', 'Beni bir hayvana benzetsen hangisi?', 'Benim en komik huyum?', 'Beni ilk gördüğünde ne düşündün?', 'Beni bir renk olarak anlat.', 'Benim süper gücüm ne olurdu?', 'En sevdiğim şeyi tahmin et.', 'Beni kızdıran şeyi tahmin et.', 'Beni bir şarkıyla anlat.', 'Benim en tatlı hâlim?']);
  const HATIR = S('hatir', '"Hatırlıyor musun?" kartları', 'Ortak anılar', ['İlk mesajlaşmamızda ne konuşmuştuk?', 'İlk kez sesli konuştuğumuz an?', 'Birlikte en çok güldüğümüz an?', 'İlk buluşmamızda ne giymiştin?', 'Bana ilk aldığın/aldığım şey?', 'İlk tartışmamız neydi, nasıl barıştık?', 'Birlikte dinlediğimiz ilk şarkı?', 'Beni en çok şaşırttığın an?']);
  const HAYAL = S('hayal', 'Hayal oyunları', 'Birlikte hayal kurun', ['Bir adada 3 gün: yanına ne alırsın?', 'Kendi kafemizi açsak adı ve menüsü ne olur?', 'Bir gün dünyayı biz yönetsek ilk ne yapardık?', 'Bir film çeksek türü ve konusu?', 'Hayalimizdeki balayı rotası?', 'Bir uzay gemisinde yaşasak odamız nasıl olurdu?', 'Bir kitap yazsak ilk cümlesi ne olurdu?', 'Bir zaman makinesiyle birlikte hangi yıla giderdik?']);
  const MINNET = S('minnet', 'Minnettarlık turu', 'Birbirinize teşekkür', ['Bugün bana iyi gelen bir davranışın?', 'Bu hafta senin sayende kolaylaşan şey?', 'Sana teşekkür etmeyi unuttuğum bir şey?', 'Hayatıma kattığın en güzel alışkanlık?', 'Bugün seni düşündüğümde aklıma gelen ilk iyi şey?']);
  const PLAN = S('plan', 'Plan yapma kartları', 'Birlikte planlayın', ['Bir sonraki buluşmamızda yapacağımız 3 şey?', 'Bu ay birlikte izleyeceğimiz film?', 'Bir hafta sonu kaçamağı: nereye, ne kadar bütçe?', 'Birlikte biriktireceğimiz bir hedef?', 'Bir sonraki özel günümüzü nasıl kutlarız?', 'Bu yaz denemek istediğimiz yeni bir şey?']);
  const ESLES = S('esles', 'Eşleşen cevaplar', 'İkiniz aynı cevabı verebilecek misiniz?', ['En sevdiğimiz ortak yemek?', 'İlk tatilimiz nereye olmalı?', 'Evcil hayvanımız ne olsun?', 'En sevdiğimiz dizi?', 'Pazar sabahı ne yaparız?', 'Kavgada kim önce barışır?', 'Hangimiz daha çok uyur?', 'Evlenince hangi şehirde yaşarız?']);
  const RANDEVU = S('randevu', '50 uzaktan randevu fikri', 'Fikir listesi', ['Aynı anda aynı filmi açıp izleyin', 'Aynı tarifi görüntülü pişirin', 'Birlikte bir yapboz bitirin (uygulamadaki oyunlar)', 'Gökyüzünü çekip karşılaştırın', 'Sanal müze turu yapın', 'Aynı kitabın ilk bölümünü okuyun', 'Karaoke gecesi', 'Birbirinize mektup yazıp aynı anda okuyun', 'Online bir ders/atölyeye birlikte katılın', 'Aynı saatte yürüyüşe çıkıp konuşun', 'Birbirinizin çocukluk fotoğraflarını anlatın', 'Ortak çalma listesi kurun', 'Aynı anda kahve yapıp "kahve randevusu"', 'Gelecek tatil için pano yapın', 'Birlikte bilgi yarışması oynayın', 'Birbirinize yemek siparişi verin', 'Yıldızları aynı anda izleyin', '20 soru oyunu', 'Birbirinizin portresini çizin', 'Aynı belgeseli izleyin', 'Ev turu yapın (görüntülü)', 'Spor yapın: aynı egzersiz', 'Birlikte bir dil öğrenmeye başlayın', 'Bir şarkıyı birlikte sözlerini yazarak besteleyin (kendi sözleriniz)', 'Uykuya kadar sesli kalın']);
  const ILK = S('ilk', '"İlk kez birlikte" fikirleri', 'Denenecekler', ['İlk kez birlikte kamp', 'İlk kez birlikte konser', 'İlk kez birlikte yemek kursu', 'İlk kez birlikte gün doğumu izlemek', 'İlk kez birlikte bisiklet turu', 'İlk kez birlikte tekne gezisi', 'İlk kez birlikte fotoğraf çekimi', 'İlk kez birlikte gönüllülük']);
  const AYLIK = S('aylik', 'Aylık görev kartları', 'Her ay yapılacaklar', ['Birbirinize el yazısı not', 'Bir sürpriz hediye (küçük)', 'Bir gün telefonsuz görüntülü sohbet', 'Ortak bir anı albümü sayfası', 'Yeni bir tarif', 'Birlikte bir hedefe 1 adım']);
  const SURPRIZ = S('surpriz', 'Sürpriz fikir üretici', 'Rastgele sürpriz fikirleri', ['Kapısına çiçek gönder', 'Sesli bir "günaydın" kaydı bırak', 'Sevdiği tatlıyı sipariş et', 'Ortak anılardan küçük bir video yap', 'Bir mektup yaz ve fotoğrafını at', 'Onun için bir çalma listesi hazırla', 'Bir gün boyunca saat başı küçük notlar', 'Sevdiği kitabın bir sayfasını okuyup gönder']);
  const OGREN = S('ogren', 'Birlikte yeni şey öğrenme', 'Öğrenilecek konular', ['Temel İspanyolca 10 kelime', 'Yıldız takımyıldızları', 'Origami kalp', 'Basit bir gitar akoru', 'İlk yardım temelleri', 'Bir yemek tarifi', 'Satranç açılışı', 'Fotoğraf kompozisyonu']);
  const DERS = S('ders', 'Birbirine ders anlatma', 'Birbirinize 5 dakikalık ders', ['Bildiğin bir hobiyi 5 dakikada anlat', 'En sevdiğin dersin en ilginç bilgisi', 'Bir oyunun kuralları', 'Bir tarifi adım adım', 'Sevdiğin bir tarihi olay']);
  const KONTROL = S('kontrol', 'İlişki kontrol listesi', 'Aylık sohbet maddeleri', ['Bu ay kendimizi ne kadar yakın hissettik?', 'Daha çok yapmak istediğimiz bir şey', 'Daha az yapmak istediğimiz bir şey', 'Birbirimize teşekkürümüz', 'Gelecek ay için küçük bir hedef']);
  const MEYDAN = S('meydan', 'Meydan okuma serileri', '7 günlük seriler', ['7 gün: her gün bir iltifat', '7 gün: her gün su hatırlatması', '7 gün: her gün günün fotoğrafı', '7 gün: telefonsuz 30 dakika', '7 gün: her gün 1 sayfa kitap', '7 gün: her gün bir teşekkür']);
  const KIT = S('kit', 'Uzaktan randevu kiti adımları', 'Adımlar sırayla', ['🎬 Filmi seçin ve aynı anda başlatın (3-2-1 senkron)', '🍿 Atıştırmalıklarınızı hazırlayın ve fotoğrafını atın', '🎮 Film sonrası bir oyun oynayın', '💬 "Yakınlaşma soruları"ndan birini sorun', '🌙 İyi geceler mesajıyla bitirin']);
  LILY.register('d-cift', { Q365, YAKIN, BENI, HATIR, HAYAL, MINNET, PLAN, ESLES, RANDEVU, ILK, AYLIK, SURPRIZ, OGREN, DERS, KONTROL, MEYDAN, KIT });
})();


// ---- d-kelime.js ----
;// Türkçe kelime havuzu (kelime oyunları için). Uygulamadaki KELIME ve Çiz-Bil listeleri de eklenir.
(() => {
  const extra = ('ada ağaç ağız akıl akşam alan anı anne araba arı armut aslan at ateş ayak ayna ay bahçe balık bal bank baba bacak bardak bayram bebek beyaz bilgi bina bisiklet boğaz börek bulut burun buz çanta çatal çay çekiç çiçek çilek çizgi çocuk çorap dağ dal dalga davul defter deniz dere dil dolap domates dost duvar düğme dünya ekmek el elma emek erik eş ev fare fener fırın fil gece gemi göl gölge göz güneş gül gümüş hafta hala halı hava hayal hediye hemşire horoz ılık ırmak ışık iğne ilaç inek ip iz kadın kafa kağıt kahve kalem kale kalp kamyon kapı kar karpuz kaşık kavun kaz kedi kemer kılıç kırmızı kış kitap koltuk konak kova köpek köprü köy kulak kum kurt kuş kuzu lale lamba limon lokum masa mavi mektup melek mevsim meyve minder mum mutfak müzik nehir nar not oda okul orman oyun ördek pamuk pasta patates pencere peynir pijama pilav portakal radyo resim rüya rüzgar saat sabah saç salı sandal sarı sabun sevgi sepet sıcak simit sokak su sünger şapka şarkı şeker şehir şemsiye tabak tarla tavuk taş tatlı tava tebeşir telefon tencere tren tuz tülbent uçak umut uyku üzüm vapur yağmur yaprak yastık yatak yaz yıldız yol yumurta yüzük zaman zeytin zil aşk sevgili özlem hasret buluşma gülüş öpücük sarılmak kalbim canım bebeğim tatlım güzel sonsuz beraber birlikte mutluluk huzur hayat neşe tebessüm masal yolculuk anı fotoğraf deniz kenarı gökyüzü yıldızlar ayışığı gündoğumu günbatımı sahil dalgalar martı papatya menekşe lilyum orkide nergis sümbül zambak karanfil gelincik lavanta bahar sonbahar kışın yazın ilkbahar').split(' ');
  const set = new Set(); [...extra, ...(typeof KELIME !== 'undefined' ? KELIME : []), ...(typeof DRAW_WORDS !== 'undefined' ? DRAW_WORDS : [])].forEach(w => { w = String(w).toLocaleLowerCase('tr').trim(); if (/^[a-zçğıöşü]+$/.test(w)) set.add(w); });
  LILY.register('d-kelime', { all:[...set], has:w => set.has(String(w).toLocaleLowerCase('tr')) });
})();


// ---- d-ulke.js ----
;// Ülke verisi: [ülke, başkent, bayrak]
LILY.register('d-ulke', { list:[
['Türkiye','Ankara','🇹🇷'],['Almanya','Berlin','🇩🇪'],['Fransa','Paris','🇫🇷'],['İtalya','Roma','🇮🇹'],['İspanya','Madrid','🇪🇸'],['Portekiz','Lizbon','🇵🇹'],['Birleşik Krallık','Londra','🇬🇧'],['İrlanda','Dublin','🇮🇪'],
['Hollanda','Amsterdam','🇳🇱'],['Belçika','Brüksel','🇧🇪'],['İsviçre','Bern','🇨🇭'],['Avusturya','Viyana','🇦🇹'],['Polonya','Varşova','🇵🇱'],['Çekya','Prag','🇨🇿'],['Slovakya','Bratislava','🇸🇰'],['Macaristan','Budapeşte','🇭🇺'],
['Romanya','Bükreş','🇷🇴'],['Bulgaristan','Sofya','🇧🇬'],['Yunanistan','Atina','🇬🇷'],['Sırbistan','Belgrad','🇷🇸'],['Hırvatistan','Zagreb','🇭🇷'],['Slovenya','Ljubljana','🇸🇮'],['Bosna-Hersek','Saraybosna','🇧🇦'],['Arnavutluk','Tiran','🇦🇱'],
['Kuzey Makedonya','Üsküp','🇲🇰'],['Karadağ','Podgorica','🇲🇪'],['Kosova','Priştine','🇽🇰'],['Danimarka','Kopenhag','🇩🇰'],['Norveç','Oslo','🇳🇴'],['İsveç','Stockholm','🇸🇪'],['Finlandiya','Helsinki','🇫🇮'],['İzlanda','Reykjavik','🇮🇸'],
['Estonya','Tallinn','🇪🇪'],['Letonya','Riga','🇱🇻'],['Litvanya','Vilnius','🇱🇹'],['Ukrayna','Kiev','🇺🇦'],['Belarus','Minsk','🇧🇾'],['Moldova','Kişinev','🇲🇩'],['Rusya','Moskova','🇷🇺'],['Gürcistan','Tiflis','🇬🇪'],
['Azerbaycan','Bakü','🇦🇿'],['Ermenistan','Erivan','🇦🇲'],['Kazakistan','Astana','🇰🇿'],['Özbekistan','Taşkent','🇺🇿'],['Türkmenistan','Aşkabat','🇹🇲'],['Kırgızistan','Bişkek','🇰🇬'],['Tacikistan','Duşanbe','🇹🇯'],['Moğolistan','Ulan Batur','🇲🇳'],
['İran','Tahran','🇮🇷'],['Irak','Bağdat','🇮🇶'],['Suriye','Şam','🇸🇾'],['Lübnan','Beyrut','🇱🇧'],['Ürdün','Amman','🇯🇴'],['İsrail','Kudüs','🇮🇱'],['Suudi Arabistan','Riyad','🇸🇦'],['Katar','Doha','🇶🇦'],
['Birleşik Arap Emirlikleri','Abu Dabi','🇦🇪'],['Kuveyt','Kuveyt','🇰🇼'],['Umman','Maskat','🇴🇲'],['Yemen','Sana','🇾🇪'],['Afganistan','Kabil','🇦🇫'],['Pakistan','İslamabad','🇵🇰'],['Hindistan','Yeni Delhi','🇮🇳'],['Bangladeş','Dakka','🇧🇩'],
['Nepal','Katmandu','🇳🇵'],['Sri Lanka','Kolombo','🇱🇰'],['Çin','Pekin','🇨🇳'],['Japonya','Tokyo','🇯🇵'],['Güney Kore','Seul','🇰🇷'],['Kuzey Kore','Pyongyang','🇰🇵'],['Tayland','Bangkok','🇹🇭'],['Vietnam','Hanoi','🇻🇳'],
['Malezya','Kuala Lumpur','🇲🇾'],['Singapur','Singapur','🇸🇬'],['Endonezya','Cakarta','🇮🇩'],['Filipinler','Manila','🇵🇭'],['Avustralya','Kanberra','🇦🇺'],['Yeni Zelanda','Wellington','🇳🇿'],['Kanada','Ottawa','🇨🇦'],['Amerika Birleşik Devletleri','Washington','🇺🇸'],
['Meksika','Meksiko','🇲🇽'],['Küba','Havana','🇨🇺'],['Brezilya','Brasilia','🇧🇷'],['Arjantin','Buenos Aires','🇦🇷'],['Şili','Santiago','🇨🇱'],['Peru','Lima','🇵🇪'],['Kolombiya','Bogota','🇨🇴'],['Venezuela','Karakas','🇻🇪'],
['Uruguay','Montevideo','🇺🇾'],['Paraguay','Asunción','🇵🇾'],['Bolivya','Sucre','🇧🇴'],['Ekvador','Quito','🇪🇨'],['Mısır','Kahire','🇪🇬'],['Libya','Trablus','🇱🇾'],['Tunus','Tunus','🇹🇳'],['Cezayir','Cezayir','🇩🇿'],
['Fas','Rabat','🇲🇦'],['Sudan','Hartum','🇸🇩'],['Etiyopya','Addis Ababa','🇪🇹'],['Kenya','Nairobi','🇰🇪'],['Nijerya','Abuja','🇳🇬'],['Gana','Akra','🇬🇭'],['Senegal','Dakar','🇸🇳'],['Güney Afrika','Pretoria','🇿🇦'],
['Somali','Mogadişu','🇸🇴'],['Tanzanya','Dodoma','🇹🇿'],['Kamerun','Yaunde','🇨🇲'],['Angola','Luanda','🇦🇴'],['Kuzey Kıbrıs Türk Cumhuriyeti','Lefkoşa','🇹🇷'],['Kıbrıs','Lefkoşa','🇨🇾'],['Malta','Valletta','🇲🇹'],['Lüksemburg','Lüksemburg','🇱🇺']
].filter(x => x[0] !== 'Kuzey Kıbrıs Türk Cumhuriyeti') });

