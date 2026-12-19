// N1-U.20.2 · Navegación entre vistas existentes, fuera de #app.
// Las pestañas son enlaces de ruta, no paneles DOM simultáneos.
import { LAB_GROUPS, LAB_CATALOG_ALIASES, labExperimentHref, LEGACY_LAB } from './labCatalogGroups.js';

export function labNavigationContext(path) {
  const match = /^\/lab\/([^/]+)$/.exec(path);
  if (!match) return null;
  const id = match[1];
  if (Object.hasOwn(LEGACY_LAB,id)) return null;
  const active = Object.hasOwn(LAB_CATALOG_ALIASES, id) ? LAB_CATALOG_ALIASES[id] : id;
  const group = LAB_GROUPS.find(g => g.items.some(([key]) => key === active));
  if (!group) return null;
  // Taller ya tiene pestañas internas con estado local: no duplicarlas.
  const items = active === 'playground-libre' || group.id === 'taller' || group.items.length === 1 ? [] : group.items;
  return { group, active, items };
}

export function renderLabNavigation(context, esc) {
  const { group, active, items } = context;
  return `<div class="lab-context__head"><a class="lab-context__back" href="#/lab">← Laboratorio</a>
    <span aria-hidden="true">/</span><strong>${esc(group.title)}</strong></div>
    ${items.length ? `<div class="lab-context__tabs">${items.map(([id, label]) =>
      `<a href="${esc(labExperimentHref(id))}" data-lab-route="${esc(id)}"${active === id ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</div>` : ''}`;
}

// El marco permanece montado al navegar dentro de un grupo: conserva el foco
// de sus enlaces y deja intactos el destroy() y el montaje de cada vista.
export function createLabNavigation(app, esc) {
  let bar = null, previous = null;
  return function update(path) {
    const context = labNavigationContext(path);
    const returning = path === '/lab' ? previous?.group.id : null;
    if (!context) {
      bar?.remove(); bar = null; previous = null;
      if (returning) {
        const heading = app.querySelector(`#lab-group-${returning}`);
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: 'nearest' });
      }
      return;
    }
    if (!bar) {
      bar = app.ownerDocument.createElement('nav');
      bar.className = 'lab-context';
      bar.setAttribute('aria-label', 'Secciones del Laboratorio');
      app.before(bar);
    }
    if (previous?.group.id !== context.group.id || previous.items.length !== context.items.length) bar.innerHTML = renderLabNavigation(context, esc);
    for (const a of bar.querySelectorAll('[data-lab-route]')) {
      if (a.dataset.labRoute === context.active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    previous = context;
  };
}
