/* Leyenda accesible y escalas de referencia. Se monta al cambiar de ficha,
   nunca durante el bucle de dibujo; funciona sin conexión en ambas vistas. */
(() => {
  'use strict';

  // Ejemplos redondeados de los intervalos de las fichas, no medidas de la pantalla.
  const celulares = [
    ['Célula animal', 20], ['Núcleo', 6], ['Bacilo sin apéndices', 2], ['Mitocondria', 1]
  ];
  const escalas = {
    euk: ['µm', celulares],
    pro: ['µm', celulares],
    nuc: ['µm', [['Núcleo', 6], ['Nucléolo', 1.5], ['Complejo del poro', 0.12]]],
    mito: ['nm', [['Ancho mitocondrial', 500], ['Complejo respiratorio', 20], ['Cabeza F₁', 10]]],
    mem: ['nm', [['Proteína de membrana', 10], ['Grosor de la bicapa', 5], ['Cabeza polar', 1]]],
    golgi: ['nm', [['Ancho de una cisterna', 1000], ['Vesícula con clatrina', 100], ['Vesícula COPII', 70]]],
    flag: ['nm', [['Diámetro del motor', 45], ['Grosor del filamento', 20], ['Membrana interna', 7]]]
  };
  const pistas = {
    euk: 'Buscá el núcleo y la membrana que rodea la célula. Entre ambos está el citoplasma. No todas las células animales tienen cilios como los del dibujo.',
    pro: 'El nucleoide contiene ADN, sin una envoltura nuclear. La cápsula y los apéndices son rasgos de este ejemplo, no de todas las bacterias.',
    nuc: 'La envoltura rodea al núcleo. El nucléolo, en cambio, no tiene membrana. Los poros están agrandados para distinguirlos de la envoltura.',
    mito: 'Las crestas son pliegues de la membrana interna, no tabiques que dividen la matriz. El corte simplifica su forma y la distribución de los complejos.',
    mem: 'Aunque gires la bicapa, las cadenas de azúcares marcan el lado exterior de la célula. La red de actina indica el lado del citosol.',
    golgi: 'La cara cis recibe material del retículo y la cara trans lo distribuye. La dirección del transporte no depende de cómo gires el modelo.',
    flag: 'Se muestra un sector de la envoltura, no la bacteria entera. El filamento continúa fuera de esta vista y se dibuja acortado.'
  };

  window.leyendaModelo = (panel, tipo, id) => {
    const modelo = window.CELULA_DATOS?.INFO[tipo];
    if (!modelo || !escalas[tipo]) return;
    const escena = document.getElementById('scene') || document.getElementById('stage');
    const parte = id && modelo.parts.find(p => p.id === id);
    if (escena) {
      const modo = escena.id === 'scene' ? 'Modelo 3D' : 'Ilustración 2D';
      const seleccion = parte ? '. Selección: ' + parte.name : '';
      escena.setAttribute('aria-label', modo + ': ' + modelo.badge[0] + seleccion +
        '. Usá la lista para explorar las estructuras.');
    }

    const [unidad, filas] = escalas[tipo];
    const max = Math.max(...filas.map(([, valor]) => valor));
    const leyenda = document.createElement('details');
    leyenda.className = 'guia-modelo';
    leyenda.innerHTML = `<summary>Escala y guía visual</summary>
      <p>${pistas[tipo]}</p>
      <figure>
        <figcaption>Ejemplos a la misma escala</figcaption>
        ${filas.map(([nombre, valor]) => `
          <div class="guia-medida">
            <span>${nombre}</span><strong>${String(valor).replace('.', ',')} ${unidad}</strong>
            <svg aria-hidden="true" viewBox="0 0 100 4" preserveAspectRatio="none">
              <rect width="${100 * valor / max}" height="4"></rect>
            </svg>
          </div>`).join('')}
      </figure>
      <p><b>1 µm = 1.000 nm.</b> Una bicapa de 5 nm cabe unas 200 veces en un micrómetro.</p>
      <p>La barra de la escena es orientativa: algunos detalles se agrandan. Los colores ayudan a distinguir las partes y no reflejan su aspecto real. La animación no indica velocidades ni cantidades reales.</p>`;
    const medidas = panel.querySelector('.ip-grid');
    if (medidas) medidas.after(leyenda);
    else panel.append(leyenda);
  };
})();
