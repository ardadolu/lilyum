// c-harita modülünün parçası
(() => { const p = loadMod('c-harita'); LILY.register('c-sehrimden', { open:() => p.then(m => m.sehrimden()) }); })();
