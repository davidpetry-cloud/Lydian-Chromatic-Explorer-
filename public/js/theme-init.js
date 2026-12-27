// Applies the saved (or system) light/dark theme and the saved Display panel
// choices before first paint, so the page never flashes the wrong colors or
// size. Loaded in <head> as a classic script. Only known values are used.
document.documentElement.classList.add('js');
(function () {
  function saved(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function device(query) { return !!window.matchMedia && matchMedia(query).matches; }
  var root = document.documentElement;
  var t = saved('lce.theme');
  if (t !== 'light' && t !== 'dark') t = device('(prefers-color-scheme: light)') ? 'light' : 'dark';
  root.setAttribute('data-theme', t);

  var d = saved('lce.display') || {};
  if (d.contrast === 'high' || (d.contrast !== 'standard' && device('(prefers-contrast: more)'))) root.setAttribute('data-contrast', 'high');
  if (d.text === 'large' || d.text === 'larger') root.setAttribute('data-text', d.text);
  if (d.space === 'roomy') root.setAttribute('data-space', 'roomy');
})();
