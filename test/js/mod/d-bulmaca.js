// Günlük bulmaca verileri (düzenlenebilir)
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
