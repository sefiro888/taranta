/* =========================================================================
   LA TARANTA - La obra: carrusel inmersivo (historia.html)
   Una foto grande cada vez, con el fondo desenfocado de la propia foto,
   pase automatico (pausable), marcas, capitulos, deslizamiento tactil,
   teclado y pantalla completa. Sin librerias.
   ========================================================================= */
(function () {
  'use strict';

  var raiz = document.querySelector('[data-obra]');
  if (!raiz) return;

  var escenario = raiz.querySelector('.obra__escenario');
  var slides = Array.prototype.slice.call(raiz.querySelectorAll('.obra__slide'));
  var fondos = raiz.querySelectorAll('.obra__fondo i');
  var pie = raiz.querySelector('.obra__pie');
  var num = raiz.querySelector('[data-obra-num]');
  var capNombre = raiz.querySelector('[data-obra-cap-nombre]');
  var texto = raiz.querySelector('[data-obra-texto]');
  var marcas = raiz.querySelector('[data-obra-marcas]');
  var btnPlay = raiz.querySelector('[data-obra-play]');
  var botonesCap = raiz.querySelectorAll('[data-obra-cap]');
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PASE = 6500;

  var actual = -1, capaFondo = 0, timer = null;
  var auto = !reducido, enVista = false, pausaUsuario = false;

  raiz.classList.add('obra--js');

  /* Cada foto lleva su propio fondo desenfocado: las verticales no dejan huecos */
  slides.forEach(function (s) {
    s.style.setProperty('--fondo-slide', 'url("' + s.querySelector('img').src + '")');
  });

  /* Marcas: una por foto */
  var ticks = slides.map(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ir a la foto ' + (i + 1) + ' de ' + slides.length);
    b.addEventListener('click', function () { ir(i, true); });
    marcas.appendChild(b);
    return b;
  });

  function fotoDe(s) { var im = s.querySelector('img'); return im.currentSrc || im.src; }

  function ir(i, manual) {
    i = (i + slides.length) % slides.length;
    if (i === actual) return;
    var primera = actual < 0;
    if (!primera) slides[actual].classList.remove('es-activa');
    actual = i;
    var s = slides[i];
    s.classList.add('es-activa');
    var im = s.querySelector('img');
    im.loading = 'eager';

    /* fondo desenfocado: dos capas que se funden */
    capaFondo = 1 - capaFondo;
    fondos[capaFondo].style.backgroundImage = 'url("' + fotoDe(s) + '")';
    fondos[capaFondo].classList.add('es-visible');
    fondos[1 - capaFondo].classList.remove('es-visible');

    /* pie de foto: se apaga, cambia y se enciende */
    var poner = function () {
      num.textContent = ('0' + (i + 1)).slice(-2);
      capNombre.textContent = s.getAttribute('data-cap') + ' · ' + s.getAttribute('data-titulo');
      texto.textContent = s.querySelector('figcaption').textContent;
      pie.classList.remove('es-cambiando');
    };
    if (primera || reducido) poner();
    else { pie.classList.add('es-cambiando'); window.setTimeout(poner, 380); }

    ticks.forEach(function (t, k) { t.classList.toggle('es-activa', k === i); });
    botonesCap.forEach(function (b) {
      b.classList.toggle('es-activa', b.getAttribute('data-obra-cap') === s.getAttribute('data-cap'));
    });

    /* precarga la siguiente */
    slides[(i + 1) % slides.length].querySelector('img').loading = 'eager';

    /* reinicia el zoom suave de la foto nueva */
    im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '';

    if (manual) reiniciar();
  }

  function parar() { if (timer) { window.clearTimeout(timer); timer = null; } }
  function reiniciar() {
    parar();
    if (auto && enVista && !pausaUsuario) {
      timer = window.setTimeout(function () { ir(actual + 1); reiniciar(); }, PASE);
    }
  }
  function marcarAuto() {
    var activo = auto && !pausaUsuario;
    raiz.classList.toggle('obra--auto', activo);
    btnPlay.textContent = activo ? '❚❚' : '▶';
    btnPlay.setAttribute('aria-label', activo ? 'Pausar el pase automático' : 'Reanudar el pase automático');
  }

  /* Botones */
  raiz.querySelector('[data-obra-ant]').addEventListener('click', function () { ir(actual - 1, true); });
  raiz.querySelector('[data-obra-sig]').addEventListener('click', function () { ir(actual + 1, true); });
  btnPlay.addEventListener('click', function () {
    if (reducido) { auto = !auto; pausaUsuario = false; } else { pausaUsuario = !pausaUsuario; }
    marcarAuto(); reiniciar();
  });
  botonesCap.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = slides.findIndex(function (s) { return s.getAttribute('data-cap') === b.getAttribute('data-obra-cap'); });
      ir(k, true);
    });
  });

  /* Teclado */
  escenario.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { ir(actual + 1, true); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { ir(actual - 1, true); e.preventDefault(); }
  });

  /* Tactil: deslizar */
  var x0 = null;
  escenario.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  escenario.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) ir(actual + (dx < 0 ? 1 : -1), true);
  }, { passive: true });

  /* Pausa mientras se mira con detalle */
  escenario.addEventListener('mouseenter', parar);
  escenario.addEventListener('mouseleave', reiniciar);
  escenario.addEventListener('focusin', parar);
  escenario.addEventListener('focusout', reiniciar);

  /* Pantalla completa */
  var btnPant = raiz.querySelector('[data-obra-pantalla]');
  if (btnPant) {
    if (!escenario.requestFullscreen) btnPant.hidden = true;
    else btnPant.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else escenario.requestFullscreen();
    });
  }

  /* Solo pasa solo cuando se ve */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      enVista = en[0].isIntersecting; reiniciar();
    }, { threshold: 0.35 }).observe(escenario);
  } else { enVista = true; }

  marcarAuto();
  ir(0);
  reiniciar();
})();
