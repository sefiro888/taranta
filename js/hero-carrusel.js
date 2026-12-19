/* =========================================================================
   LA TARANTA - Carrusel de la cabecera (chef.html)
   Funde una foto con otra cada pocos segundos. Se detiene al pasar el
   ratón o al enfocar una marca, cuando la pestaña no se ve y si el
   visitante pidió menos movimiento. Sin librerías.
   ========================================================================= */
(function () {
  'use strict';

  var raiz = document.querySelector('[data-hero-carrusel]');
  var contenedorMarcas = document.querySelector('[data-hero-marcas]');
  if (!raiz || !contenedorMarcas) return;

  var fotos = Array.prototype.slice.call(raiz.querySelectorAll('.hero__slide'));
  if (fotos.length < 2) return;

  var PASE = 5500;
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var actual = 0, temporizador = null, encima = false;

  var marcas = fotos.map(function (foto, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Foto ' + (i + 1) + ' de ' + fotos.length);
    b.addEventListener('click', function () { ir(i); arrancar(); });
    contenedorMarcas.appendChild(b);
    return b;
  });

  function ir(i) {
    i = (i + fotos.length) % fotos.length;
    fotos[actual].classList.remove('es-activa');
    marcas[actual].removeAttribute('aria-current');
    actual = i;
    fotos[i].classList.add('es-activa');
    marcas[i].setAttribute('aria-current', 'true');
  }

  function parar() { clearInterval(temporizador); temporizador = null; }
  function arrancar() {
    parar();
    if (reducido || encima || document.hidden) return;
    temporizador = setInterval(function () { ir(actual + 1); }, PASE);
  }

  /* Las fotos que no se ven aún se piden cuando la primera ya está */
  fotos.forEach(function (f) { f.loading = 'eager'; });

  raiz.parentNode.addEventListener('mouseenter', function () { encima = true; parar(); });
  raiz.parentNode.addEventListener('mouseleave', function () { encima = false; arrancar(); });
  contenedorMarcas.addEventListener('focusin', parar);
  contenedorMarcas.addEventListener('focusout', arrancar);
  document.addEventListener('visibilitychange', arrancar);

  marcas[0].setAttribute('aria-current', 'true');
  arrancar();
})();
