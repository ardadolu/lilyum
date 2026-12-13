// c-harita modülünün parçası
(() => { const p = loadMod('c-harita'); LILY.register('c-neredeyim', { open:() => p.then(m => m.neredeyim()) }); })();
