/* =========================================================================
   LA TARANTA - La arqueria: los cinco espacios de la casa
   -------------------------------------------------------------------------
   Cinco vanos de arco nazari, uno por espacio. Al pasar el cursor o tocar,
   el vano se ilumina, los demas se atenuan y el panel cuenta la zona.
   No representa la distribucion real del local: es una composicion visual.
   ========================================================================= */
(function () {
  'use strict';

  var raiz = document.querySelector('[data-arqueria]');
  if (!raiz) return;

  var ESPACIOS = [
    { id: 'el-patio', nombre: 'El Patio', orden: 'I',
      titular: 'Donde empieza el día',
      texto: 'Azulejo sevillano, plantas y tragaluz. Molletes de Antequera con AOVE temprano, en la sala del tragaluz.',
      img: 'assets/images/exp-patio-tragaluz.jpg',
      alt: 'El Patio, con tragaluz, geranios en la pared y mesas de azulejo',
      enlace: 'restaurante.html#el-patio', cta: 'Ver El Patio' },
    { id: 'la-zona-de-tapeo', nombre: 'La zona de tapeo', orden: 'II',
      titular: 'Donde la Alhambra está más que presente',
      texto: 'La barra de azulejos, las mesas altas y los cuadros de Julio Romero de Torres. Tapas, vermut y aperitivo.',
      img: 'assets/images/barra-azulejos.jpg',
      alt: 'La barra de la zona de tapeo, con frente de azulejos andaluces y taburetes',
      enlace: 'restaurante.html#la-zona-de-tapeo', cta: 'Ver la zona de tapeo' },
    { id: 'el-cortijo', nombre: 'El Cortijo', orden: 'III',
      titular: 'El comedor de mantel largo',
      texto: 'Lámparas granadinas y tejas centenarias. Aquí se sirven la carta de autor y el menú degustación.',
      img: 'assets/images/comedor-mesas-vestidas.jpg',
      alt: 'Comedor El Cortijo, con columnas de ladrillo, techo de celosía y mesas puestas',
      enlace: 'restaurante.html#el-cortijo', cta: 'Ver El Cortijo' },
    { id: 'la-bodega', nombre: 'La Bodega', orden: 'IV',
      titular: 'La sala que se cierra',
      texto: 'Una sala aparte para comidas de empresa, celebraciones y presentaciones, con acceso de servicio propio.',
      img: 'assets/images/bodega-mesas-redondas.jpg',
      alt: 'La Bodega: mesas redondas vestidas de granate y mural de bodega al fondo',
      enlace: 'eventos.html', cta: 'Organizar un evento' },
    { id: 'el-tablao', nombre: 'El Tablao', orden: 'V',
      titular: 'Donde suena el compás',
      texto: 'Escenario de madera, sillas de enea y el mirador de arcos al fondo. El flamenco estuvo en los planos desde el principio.',
      img: 'assets/images/tablao.jpg',
      alt: 'El Tablao: escenario de madera y arcos andaluces',
      enlace: 'flamenco.html', cta: 'El flamenco en casa' }
  ];

  var activo = 0;

  /* ------------------------------------------------------------ Montaje */
  var vanos = document.createElement('div');
  vanos.className = 'arqueria__vanos';
  vanos.setAttribute('role', 'tablist');
  vanos.setAttribute('aria-label', 'Los cinco espacios de La Taranta');

  ESPACIOS.forEach(function (e, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vano';
    b.setAttribute('role', 'tab');
    b.setAttribute('id', 'vano-' + e.id);
    b.setAttribute('aria-controls', 'panel-arqueria');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.innerHTML =
      '<span class="vano__arco"><img src="' + e.img.replace('.jpg', '-sm.jpg') + '" alt="' + e.alt + '" loading="lazy"></span>' +
      '<span class="vano__pie"><i>' + e.orden + '</i><b>' + e.nombre + '</b></span>';
    b.addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover)').matches) elegir(i);
    });
    b.addEventListener('focus', function () { elegir(i); });
    b.addEventListener('click', function () { elegir(i, true); });
    vanos.appendChild(b);
  });

  var panel = document.createElement('div');
  panel.className = 'arqueria__panel';
  panel.id = 'panel-arqueria';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-live', 'polite');

  raiz.appendChild(vanos);
  raiz.appendChild(panel);

  /* ------------------------------------------------------------ Estado */
  function elegir(i, desplazar) {
    activo = i;
    var botones = vanos.querySelectorAll('.vano');
    botones.forEach(function (b, k) {
      b.classList.toggle('es-activo', k === i);
      b.setAttribute('aria-selected', k === i ? 'true' : 'false');
    });
    vanos.classList.add('tiene-activo');

    var e = ESPACIOS[i];
    panel.innerHTML =
      '<p class="arqueria__orden">Espacio ' + e.orden + ' de IV</p>' +
      '<h3>' + e.nombre + '</h3>' +
      '<p class="arqueria__titular">' + e.titular + '</p>' +
      '<p class="arqueria__texto">' + e.texto + '</p>' +
      '<a class="enlace-fino" href="' + e.enlace + '">' + e.cta + '</a>';

    if (desplazar && window.matchMedia('(max-width: 768px)').matches) {
      var y = panel.getBoundingClientRect().top + window.pageYOffset - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  vanos.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var siguiente = (activo + (e.key === 'ArrowRight' ? 1 : -1) + ESPACIOS.length) % ESPACIOS.length;
    vanos.querySelectorAll('.vano')[siguiente].focus();
  });

  elegir(0);
}());
