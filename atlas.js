/* Controles del atlas compartidos por el SVG y el modelo WebGL.
   No hay sondeo ni trabajo por fotograma: la interfaz sigue los cambios de ficha. */
(() => {
  'use strict';
  function init() {
    const model = window.__cell || window.__cell2d;
    if (!model || !window.CELULA_DATOS) return;

    const { INFO } = window.CELULA_DATOS;
    const { S } = model;
    const $ = (selector, root = document) => root.querySelector(selector);
    const list = $('#partList'), info = $('#info'), compare = $('#modal');
    const view = $('.vsw a'), tour = $('#tbTour');
    const mobile = matchMedia('(max-width: 860px)');
    const current = () => INFO[S.cell];
    const number = i => String(i + 1).padStart(2, '0');
    const stopTour = () => { if (S.tour) tour.click(); };

    // El mismo índice de estructuras sirve para clic, teclado y lector de pantalla.
    $('#labels').setAttribute('aria-hidden', 'true');
    $('#seg').setAttribute('role', 'group');
    $('#seg').querySelectorAll('button').forEach(btn => btn.removeAttribute('role'));
    info.setAttribute('aria-label', 'Ficha científica');
    info.setAttribute('aria-live', 'off');
    info.tabIndex = 0;
    list.setAttribute('role', 'none');
    const instructions = document.createElement('p');
    instructions.id = 'atlas-keys';
    instructions.className = 'atlas-sr';
    instructions.textContent = 'Usá las flechas para recorrer las estructuras e Intro para leer la ficha.';
    list.before(instructions);
    const announcement = document.createElement('div');
    announcement.className = 'atlas-sr';
    announcement.setAttribute('role', 'status');
    info.after(announcement);

    const search = document.createElement('button');
    search.id = 'atlas-search';
    search.setAttribute('aria-label', 'Buscar estructura');
    search.setAttribute('aria-haspopup', 'dialog');
    search.setAttribute('aria-controls', 'atlas-finder');
    search.setAttribute('aria-keyshortcuts', '/');
    search.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Buscar estructura</span><kbd>/</kbd>';
    list.before(search);

    const profile = document.createElement('button');
    profile.id = 'atlas-profile';
    profile.setAttribute('aria-controls', 'info');
    profile.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/></svg><span></span>';
    info.before(profile);
    function toggleProfile(open) {
      info.classList.toggle('atlas-visible', open);
      profile.setAttribute('aria-expanded', String(open));
      $('span', profile).textContent = open ? 'Cerrar ficha' : current().kicker;
      if (open) { info.scrollTop = 0; info.focus({ preventScroll: true }); }
    }
    profile.onclick = () => toggleProfile(!info.classList.contains('atlas-visible'));
    mobile.addEventListener('change', () => toggleProfile(false));

    let previousCell;
    function syncInfo() {
      const cell = current(), part = cell.parts.find(p => p.id === S.sel);
      const family = cell.parent || S.cell;
      if (previousCell !== S.cell) {
        previousCell = S.cell;
        document.body.dataset.family = family;
        document.body.dataset.specimen = S.cell;
        $('#seg').querySelectorAll('button').forEach(btn =>
          btn.setAttribute('aria-pressed', String(btn.dataset.cell === family)));
        [...list.children].forEach((li, i) => {
          li.setAttribute('role', 'button');
          li.setAttribute('aria-controls', 'info');
          li.setAttribute('aria-describedby', 'atlas-keys');
          li.setAttribute('aria-label', li.title);
          li.dataset.number = number(i);
          const label = $('#labels').children[i];
          if (label) { label.dataset.number = number(i); label.title = li.title; }
        });
      }
      toggleProfile(false);
      profile.hidden = !!(part || cell.parent);
      document.body.classList.toggle('atlas-focused', !!part);
      [...list.children].forEach((li, i) => {
        const active = li.dataset.id === S.sel;
        li.tabIndex = (part ? active : i === 0) ? 0 : -1;
        li.setAttribute('aria-pressed', String(active));
      });
      const iso = $('[data-act="iso"]', info);
      if (iso) iso.setAttribute('aria-pressed', String(S.iso));
      announcement.textContent = part ? part.name : cell.title;

      // Guardar la estructura en el enlace de cambio de vista, no en almacenamiento local.
      const url = new URL(view.href);
      const next = cell.parent ? cell.from : S.sel;
      if (next) url.searchParams.set('parte', next);
      else url.searchParams.delete('parte');
      view.setAttribute('href', url.pathname.split('/').pop() + url.search);
    }

    // El modelo reemplaza los hijos del panel al cambiar de estructura.
    new MutationObserver(records => {
      if (records.some(r => [...r.addedNodes].some(n => n.classList?.contains('ip-head')))) syncInfo();
    }).observe(info, { childList: true });
    const initialPart = new URLSearchParams(location.search).get('parte');
    if (initialPart && current().parts.some(p => p.id === initialPart) && S.sel !== initialPart) {
      model.select(initialPart);
    }
    syncInfo();

    list.addEventListener('keydown', e => {
      const item = e.target.closest('li');
      if (!item || e.ctrlKey || e.altKey || e.metaKey) return;
      const items = [...list.children], index = items.indexOf(item);
      const offset = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (offset || e.key === 'Home' || e.key === 'End') {
        const next = offset ? (index + offset + items.length) % items.length :
          e.key === 'Home' ? 0 : items.length - 1;
        items[next].focus();
        items[next].click();
      } else if (e.key === ' ' || e.key === 'Enter') {
        item.click();
        info.focus({ preventScroll: true });
      } else return;
      e.preventDefault();
      e.stopPropagation();
    });
    // El recorrido no debe reemplazar una ficha a mitad de lectura.
    document.addEventListener('click', e => {
      if (e.target.closest('#partList, #labels, #info, #btnCompare, #tbReset')) stopTour();
    }, true);
    info.addEventListener('click', e => {
      if (e.target.closest('[data-act="iso"]')) e.target.closest('button').setAttribute('aria-pressed', String(S.iso));
      if (e.target.closest('[data-act="close"]') && mobile.matches) list.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
    });
    info.addEventListener('keydown', e => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) e.stopPropagation();
    });
    info.addEventListener('wheel', stopTour, { passive: true });
    info.addEventListener('touchstart', stopTour, { passive: true });

    const toggles = ['tbRotate', 'tbCut', 'tbLabels', 'tbTour', 'tbPause'];
    function syncButtons() {
      for (const id of toggles) {
        const btn = document.getElementById(id);
        if (btn) btn.setAttribute('aria-pressed', String(btn.classList.contains('on')));
      }
      $('#tbPause').title = S.paused ? 'Reanudar animación (Espacio)' : 'Pausar animación (Espacio)';
      document.body.classList.toggle('atlas-labels-off', !S.labels);
    }
    new MutationObserver(syncButtons).observe($('#toolbar'), { subtree: true, attributeFilter: ['class'] });
    syncButtons();
    if (!document.fullscreenEnabled) $('#tbFull').hidden = true;
    document.addEventListener('fullscreenchange', () => {
      $('#tbFull').setAttribute('aria-pressed', String(!!document.fullscreenElement));
    });

    // Mantener el foco en Comparar, también al abrirlo desde la ficha.
    let returnTo;
    compare.inert = compare.classList.contains('hidden');
    new MutationObserver(() => {
      compare.inert = compare.classList.contains('hidden');
      if (compare.inert) { returnTo?.focus({ preventScroll: true }); return; }
      returnTo = document.activeElement;
      $('#modalX').focus({ preventScroll: true });
      $('.card', compare).scrollTop = 0;
    }).observe(compare, { attributeFilter: ['class'] });
    compare.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const links = compare.querySelectorAll('button:not([disabled]), a[href], summary');
      const first = links[0], last = links[links.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // Buscador local: coincidencias por nombre antes que menciones en el texto.
    const finder = document.createElement('dialog');
    finder.id = 'atlas-finder';
    finder.setAttribute('aria-labelledby', 'atlas-title');
    finder.innerHTML = '<div class="atlas-titlebar"><h2 id="atlas-title">Buscar en el atlas</h2>' +
      '<button class="ip-x" aria-label="Cerrar buscador">×</button></div>' +
      '<input type="search" placeholder="Nombre o función, por ejemplo: ATP" aria-label="Nombre o función" autocomplete="off" autofocus>' +
      '<p role="status"></p><div id="atlas-results"></div>';
    document.body.append(finder);
    const field = $('input', finder), results = $('#atlas-results');
    const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Se construye una sola vez al abrir el buscador por primera vez.
    let entries;
    function find() {
      const phrase = normalize(field.value.trim());
      const terms = phrase.split(/\s+/);
      const matches = entries.filter(row => terms.every(word => row.words.includes(word)));
      const rank = row => (row.name === phrase || row.short === phrase ? 0 :
        terms.every(word => row.name.includes(word) || row.short?.includes(word)) ? 4 : 8)
        + (row.key === S.cell ? 0 : row.cell.parent ? 2 : 1);
      matches.sort((a, b) => rank(a) - rank(b));
      $('p', finder).textContent = matches.length ? matches.length +
        (matches.length === 1 ? ' resultado' : ' resultados') : 'Sin resultados. Probá con otra palabra.';
      results.replaceChildren();
      for (const { cell, key, part } of matches) {
        const button = document.createElement('button');
        const title = document.createElement('b'), subtitle = document.createElement('span');
        title.textContent = part.name;
        subtitle.textContent = cell.title + (cell.parent ? ' · Interior 3D' : '') + ' · ' + part.cat;
        button.style.setProperty('--c', part.color);
        button.append(title, subtitle);
        button.onclick = () => {
          finder.close();
          if (cell.parent && !window.__cell) {
            location.href = 'celula.html?' + new URLSearchParams({ detalle: key, parte: part.id });
            return;
          }
          if (key !== S.cell) model.setCell(key);
          model.select(part.id);
          info.focus({ preventScroll: true });
        };
        results.append(button);
      }
      results.scrollTop = 0;
    }
    search.onclick = () => {
      stopTour();
      entries ??= Object.entries(INFO).flatMap(([key, cell]) => cell.parts.map(part => ({
        key, cell, part, name: normalize(part.name), short: part.short && normalize(part.short),
        words: normalize([part.name, part.short, part.cat, cell.title, part.desc, ...(part.fn || []),
          part.study?.mechanism, part.study?.connection].join(' '))
      })));
      field.value = '';
      find();
      finder.showModal();
      field.focus();
    };
    field.addEventListener('input', find);
    finder.addEventListener('keydown', e => {
      e.stopPropagation();
      const result = e.target.closest('#atlas-results button');
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        finder.close();
      } else if (e.key === 'Enter' && e.target === field) {
        e.preventDefault();
        results.firstElementChild?.click();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const target = e.key === 'ArrowDown' ? (result?.nextElementSibling || results.firstElementChild)
          : result ? result.previousElementSibling || field : results.lastElementChild;
        target?.focus();
      }
    });
    $('.ip-x', finder).onclick = () => finder.close();
    finder.addEventListener('click', e => {
      if (e.target !== finder) return;
      const rect = finder.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) finder.close();
    });
    document.addEventListener('keydown', e => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input,textarea,select,[contenteditable]') ||
          !compare.inert || document.querySelector('dialog[open]')) return;
      if (e.key === '/') {
        e.preventDefault();
        search.click();
      } else if (e.key === 'Escape' && info.classList.contains('atlas-visible')) {
        e.preventDefault(); e.stopPropagation();
        toggleProfile(false); profile.focus();
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
