/* Planificador compartido por SVG y WebGL. En pausa, los controles solicitan
   un cuadro cuando cambia la vista. No se acumula tiempo en segundo plano. */
window.crearBucleCelular = function (draw, state, modal, step) {
  let raf = 0, timer = 0, last = null, urgent = false;
  function available() {
    return !document.hidden && modal.classList.contains('hidden') && !document.querySelector('dialog[open]');
  }
  function request() {
    if (!raf && available()) raf = requestAnimationFrame(tick);
  }
  function invalidate() {
    urgent = true;
    request();
  }
  function tick(now) {
    raf = 0;
    if (!available()) { last = null; return; }
    const elapsed = last === null ? 16.67 : now - last;
    // Hasta 30 fps en animaciones ambientales. Las interacciones no se limitan.
    if (!urgent && elapsed < 32) { request(); return; }
    urgent = false;
    last = now;
    draw(Math.min(elapsed / 1000, 0.1), now);
    if (!state.paused) request();
    else last = null;
  }
  // El recorrido no depende de los fps y también funciona con movimiento reducido.
  function scheduleTour() {
    clearTimeout(timer);
    if (state.tour && available()) {
      timer = setTimeout(() => {
        if (state.tour && available()) step(1);
      }, 7000);
    }
  }
  function sync() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = null;
    scheduleTour();
    invalidate();
  }
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('close', sync, true);
  window.addEventListener('pageshow', sync);
  window.addEventListener('resize', invalidate);
  document.addEventListener('click', invalidate, true);
  document.addEventListener('keydown', invalidate, true);
  new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['class'] });
  return { invalidate, scheduleTour };
};
