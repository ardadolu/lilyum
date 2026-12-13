// Yedek yükleme: jsDelivr erişilemezse aynı dosyaları unpkg'den, aynı bütünlük özetiyle yükle.
(function(){
  if (typeof firebase !== 'undefined' && firebase.database && firebase.auth) return;
  var F = [
    ['firebase-app-compat.js', 'sha384-ajMUFBUFMCyjh8uxJg6bkGcKe9RTolyjwbxB3yES0QQMenP3Oztj/W9vA2SJPcIh'],
    ['firebase-database-compat.js', 'sha384-f6/UpzjTjIXASlp20cArQsaRh1EvHVJd5kegy/gYR9W2D0a32TnEqUEiW4Zm/5O0'],
    ['firebase-auth-compat.js', 'sha384-xD1t9dGSVKobUztxDkv6xUI0H4AnFz0NxwlgDJJ7FDlblG9xxr1Z9iauCZuJYj6p']
  ];
  var h = '';
  for (var i = 0; i < F.length; i++) h += '<script src="https://unpkg.com/firebase@9.23.0/' + F[i][0] + '" integrity="' + F[i][1] + '" crossorigin="anonymous"><\/script>';
  document.write(h);
})();
