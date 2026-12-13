// Bilgi paketi soru bankaları: [soru, doğru, yanlış, yanlış, yanlış]. Ayarlar → İçerikleri düzenle'den eklenebilir.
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
