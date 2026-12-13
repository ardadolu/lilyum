// Emojiyle Film: emojilerden filmi bul (ikili yarış) + kendi emoji bulmacanı yazıp gönderebilirsin.
(() => { LILY.register('g-emojifilm', { async open(){
  const L = registerContent('emojifilm', { t:'Emojiyle Film', d:'emojiler | film adı | (kabul edilen başka yazım)', quiz:true, arr:[
    ['🚢🧊💔', 'Titanik', 'titanic'], ['🦁👑', 'Aslan Kral', 'the lion king'], ['🧙‍♂️⚡👓', 'Harry Potter', 'harry potter'], ['💍🌋🧝', 'Yüzüklerin Efendisi', 'lord of the rings'], ['🐠🔍', 'Kayıp Balık Nemo', 'nemo'],
    ['🎈🏠👴', 'Yukarı Bak', 'up'], ['❄️👸⛄', 'Karlar Ülkesi', 'frozen'], ['🐀👨‍🍳', 'Ratatuy', 'ratatouille'], ['🚀👨‍🚀🥔', 'Marslı', 'the martian'], ['🦖🏝️', 'Jurassic Park', 'jurassic park'],
    ['🤖❤️🌱', 'Wall-E', 'walle'], ['🧸🤠🚀', 'Oyuncak Hikâyesi', 'toy story'], ['🕷️🧑', 'Örümcek Adam', 'spiderman'], ['🦇🃏', 'Kara Şövalye', 'batman'], ['🏫😈📚', 'Hababam Sınıfı', 'hababam'],
    ['🐒👨‍👩‍👧', 'Orman Kitabı', 'jungle book'], ['👻🔫', 'Hayalet Avcıları', 'ghostbusters'], ['🍫🏭', 'Charlie\'nin Çikolata Fabrikası', 'çikolata fabrikası']] });
  const Y = await loadMod('g-yaris');
  Y.race({ id:'emojifilm', title:'🎬 Emojiyle Film', rounds:8, intro:'Emojilerden filmin adını ilk yazan kazanır.', rules:'Emojiler bir filmi anlatıyor. Adını ilk doğru yazan puanı alır (büyük/küçük harf önemli değil). Yanlış tahmin o soruda seni kilitler. Listeye Ayarlar → İçerikleri düzenle\'den kendi bulmacalarınızı ekleyebilirsiniz.',
    gen:() => { const q = L[Math.floor(Math.random() * L.length)]; return { q:q[0], html:`<span style="font-size:48px">${esc(q[0])}</span>`, ans:q.slice(1), show:q[1] }; },
    check:(q, v) => q.ans.some(a => Y.trN(a) === Y.trN(v)) });
} }); })();
