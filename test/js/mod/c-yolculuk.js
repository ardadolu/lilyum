// c-harita modülünün parçası
(() => { const p = loadMod('c-harita'); LILY.register('c-yolculuk', { open:() => p.then(m => m.yolculuk()) }); })();
