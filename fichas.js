/* Ficha y comparación compartidas. Los textos científicos proceden de datos.js
   y ciencia.js, no de la URL ni de una consulta de búsqueda. */
(() => {
  'use strict';
  if (!window.CELULA_DATOS) return;
  const { INFO, PRES, CMP, FUENTES } = window.CELULA_DATOS;
  const closeIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const detailIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8.5 11a2.5 2.5 0 0 1 5 0"/></svg>';

  function overview(model) {
    return `
      <div class="ip-kicker">${model.kicker}</div>
      <div class="ip-head"><div><h3>${model.title}</h3></div></div>
      <p>${model.desc}</p>
      <div class="ip-grid">${model.facts.map(([key, value]) =>
        `<div><span>${key}</span><b>${value}</b></div>`).join('')}</div>
      <div class="ip-actions">
        <button class="btn" data-act="tour">Recorrido guiado</button>
        ${model.parent ? '<button class="btn" data-act="back">Volver</button>'
                       : '<button class="btn" data-act="cmp">Comparar</button>'}
      </div>`;
  }

  function partCard(model, part, is3D, isolated) {
    const index = model.parts.indexOf(part);
    const where = model.parent ? [model.from === 'nucleo' && part.id === 'rer' ? 'Vista asociada' : 'Forma parte de', model.title]
      : ['Presente en', PRES[part.id] || (model === INFO.euk ? 'Eucariotas' : 'Procariotas')];
    const detail = INFO[part.detail];
    let more = '';
    if (detail) {
      more = is3D
        ? `<button class="btn ip-detail" data-act="detail">${detailIcon}Estructura interna: ${detail.title}</button>`
        : `<a class="btn ip-detail" href="celula.html?detalle=${part.detail}">${detailIcon}Estructura interna en 3D: ${detail.title}</a>`;
    }
    return `
      <div class="ip-head">
        <span class="ip-dot" aria-hidden="true"></span>
        <div><div class="ip-kicker">${part.cat}</div><h3>${part.name}</h3></div>
        <button class="ip-x" data-act="close" aria-label="Cerrar ficha">${closeIcon}</button>
      </div>
      <p>${part.desc}</p>
      <div class="ip-actions">
        <button class="btn" data-act="focus">Enfocar</button>
        <button class="btn${isolated ? ' on' : ''}" data-act="iso" aria-pressed="${isolated}">Aislar</button>
      </div>
      ${more}
      ${part.fn?.length ? `<h4>Funciones</h4><ul>${part.fn.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
      <div class="ip-grid">
        <div><span>${part.measure || 'Tamaño'}</span><b>${part.size}</b></div>
        <div><span>${where[0]}</span><b>${where[1]}</b></div>
      </div>
      ${part.fact ? `<div class="ip-fact"><b>¿Sabías que…?</b>${part.fact}</div>` : ''}
      <div class="ip-nav">
        <button data-act="prev" aria-label="Anterior">‹</button>
        <span>${index + 1} / ${model.parts.length}</span>
        <button data-act="next" aria-label="Siguiente">›</button>
      </div>`;
  }

  function element(tag, label) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    return node;
  }

  function references(sources) {
    const list = element('ol');
    for (const [title, href] of sources) {
      const link = element('a', title);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const item = element('li');
      item.append(link);
      list.append(item);
    }
    return list;
  }

  function disclosure(title, ...children) {
    const details = element('details');
    details.append(element('summary', title), ...children);
    return details;
  }

  function studyNotes(item) {
    const box = element('section');
    box.setAttribute('aria-label', 'Para profundizar');
    box.className = 'ip-study';
    if (item.study) {
      const { mechanism, connection, question, answer, sources } = item.study;
      const challenge = disclosure('Ver respuesta', element('p', answer));
      challenge.className = 'ip-check';
      box.append(
        disclosure('Cómo funciona', element('p', mechanism), element('h4', 'Conexión'), element('p', connection)),
        disclosure('Ponete a prueba', element('p', question), challenge)
      );
      const bibliography = disclosure('Fuentes de esta ficha', references(sources));
      if (item.basis) bibliography.append(element('p', item.basis));
      box.append(bibliography);
    } else if (item.basis) {
      box.append(disclosure('Fuentes del modelo', element('p', item.basis)));
    }
    return box;
  }

  function render(panel, state, is3D, stopTour) {
    const model = INFO[state.cell];
    const part = model.parts.find(p => p.id === state.sel);
    const back = model.parent
      ? `<button class="ip-back" data-act="back">‹ Volver a la ${INFO[model.parent].title.toLowerCase()}</button>` : '';
    panel.style.setProperty('--c', (part || model).color);
    panel.innerHTML = back + (part ? partCard(model, part, is3D, state.iso) : overview(model));
    const study = studyNotes(part || model);
    // Leer una explicación o resolver la pregunta no debe tener límite de tiempo.
    study.addEventListener('toggle', event => {
      if (event.target.open && state.tour) stopTour();
    }, true);
    panel.append(study);
    window.leyendaModelo?.(panel, state.cell, state.sel);
    if (!part) {
      const tip = element('div');
      tip.className = 'ip-fact';
      tip.append(element('b', 'Cómo explorar'), is3D
        ? 'Elegí una parte en la lista o en el modelo. Usá Enfocar para acercarte y Aislar para distinguirla del resto.'
        : 'Elegí una parte en el dibujo o en la lista. Para girar el modelo o abrir una estructura interna, pasá a 3D.');
      panel.append(tip);
    }
    panel.scrollTop = 0;
  }

  function compare() {
    const table = document.getElementById('cmpTable');
    table.setAttribute('role', 'table');
    table.innerHTML = `<thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Rasgo</th><th role="columnheader" scope="col">Célula animal</th><th role="columnheader" scope="col">Bacteria</th></tr></thead>
      <tbody role="rowgroup">${CMP.rows.map(([key, animal, bacteria]) => `<tr role="row"><th role="rowheader" scope="row">${key}</th><td role="cell">${animal}</td><td role="cell">${bacteria}</td></tr>`).join('')}</tbody>`;
    document.getElementById('cmpSame').innerHTML = CMP.same;
    document.getElementById('cmpSrc').replaceChildren(...references(FUENTES).children);
  }

  function handlesShortcut(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return false;
    if (document.querySelector('dialog[open]')) return false;
    if (!document.getElementById('modal').classList.contains('hidden')) return event.key === 'Escape';
    const target = event.target;
    if (target.isContentEditable || target.closest?.('input, textarea, select')) return false;
    return !([' ', 'Enter'].includes(event.key) && target.closest?.('button, summary, a, [role=button]'));
  }

  window.Fichas = { render, compare, handlesShortcut };
})();
