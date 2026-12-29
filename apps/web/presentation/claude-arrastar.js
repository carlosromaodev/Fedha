/* Fedha Live · botão de arrastar v1.1.0
   Uso:  <button class="fl-arrastar" type="button" data-fl-arrastar> … </button>
   Emite "fl:confirmar" no botão. Três caminhos com o mesmo resultado:
   1. arrastar o puxador até ao fim (82% do percurso chega);
   2. tocar uma vez para armar e outra para confirmar (WCAG 2.5.7: há sempre alternativa a arrastar);
   3. Enter ou Espaço, com os mesmos dois passos.
   data-um-toque  → um só toque chega. Só para acções que não mexem em dinheiro.
   data-feito     → texto mostrado ao confirmar (por omissão "Feito").                       */
(function () {
  if (window.__flArrastar) return; window.__flArrastar = true;
  var FIM = 0.82, ARMADO = 3000;
  var max = function (b) { return b.clientWidth - b.clientHeight; };
  var texto = function (b) { return b.querySelector('.fl-arrastar__texto'); };
  function pos(b, x) { var m = max(b) || 1; b.style.setProperty('--p', x + 'px'); b.style.setProperty('--g', (x / m) * 360 + 'deg'); var t = texto(b); if (t) t.style.opacity = b.dataset.estado === 'arrastar' ? 1 - x / m : ''; }
  /* o recado aparece por cima do texto, sem o apagar: o valor pode mudar entretanto */
  function recado(b, m) { var t = texto(b); if (!t) return; if (m) t.dataset.recado = m; else delete t.dataset.recado; }
  function repor(b) { clearTimeout(b._flA); recado(b); delete b.dataset.estado; pos(b, 0); }
  function confirmar(b) {
    clearTimeout(b._flA); b.dataset.estado = 'confirmado'; pos(b, max(b)); recado(b, b.dataset.feito || 'Feito');
    b.dispatchEvent(new CustomEvent('fl:confirmar', { bubbles: true }));
    if (!b.hasAttribute('data-fica')) b._flA = setTimeout(function () { repor(b); }, 1800);
  }
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('[data-fl-arrastar]'); if (!b || b.disabled || b.dataset.estado === 'confirmado') return;
    var x0 = e.clientX, x = 0, mexeu = false;
    function mover(ev) { x = Math.max(0, Math.min(max(b), ev.clientX - x0)); if (x > 6 && !mexeu) { mexeu = true; if (b.dataset.estado === 'armado') repor(b); b.dataset.estado = 'arrastar'; } if (mexeu) pos(b, x); }
    function fim() { removeEventListener('pointermove', mover); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim); if (!mexeu) return; b._flIgnora = true; setTimeout(function () { b._flIgnora = false; }, 60); if (x > max(b) * FIM) confirmar(b); else repor(b); }
    addEventListener('pointermove', mover); addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fl-arrastar]'); if (!b || b.disabled || b._flIgnora || b.dataset.estado === 'confirmado') return;
    if (b.hasAttribute('data-um-toque') || b.dataset.estado === 'armado') return confirmar(b);
    b.dataset.estado = 'armado'; pos(b, max(b) * 0.18); recado(b, 'Toca outra vez');
    b._flA = setTimeout(function () { repor(b); }, ARMADO);
  });
})();
