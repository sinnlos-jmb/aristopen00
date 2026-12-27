// public/js/content/repository.js
// Única puerta de acceso al contenido. El bot, el Lab y las vistas leen por acá,
// no de S.tags ni de los archivos. Hoy se alimenta de los JSON; cuando el
// contenido pase a MariaDB, se reemplaza la implementación sin tocar a los consumidores.

import { normalizeTrayecto, validateTrayecto } from './trayecto.js';
import { activeDraftOf } from './drafts.js';

export function createRepository(S, { tags = {}, trayectos = null } = {}) {
  const published = {};
  for (const raw of trayectos?.trayectos || []) {
    if (raw?.estado !== 'publicado') continue;
    const t = normalizeTrayecto(raw, S, { estado: 'publicado' });
    published[t.faq] = t; // un trayecto publicado por FAQ
  }

  const withValidation = t => (t ? { trayecto: t, ...validateTrayecto(t, S) } : null);

  return {
    version: () => tags.version || '—',
    libroTagueado: () => tags.mapa?.libro_tagueado || 'I',

    faqs: () => tags.faqs || [],
    faq: id => S.FAQ?.[id] || null,
    unidades: () => tags.unidades || [],
    unidad: id => S.U?.[id] || null,
    subunidades: () => (tags.unidades || []).flatMap(u => u.subunidades || []),
    subunidad: id => S.SUB?.[id] || null,
    definiciones: () => tags.definiciones || [],
    mapa: () => tags.mapa || null,

    // Trayectos: la regla explícita que responde una FAQ.
    trayectosPublicados: () => Object.values(published),
    trayectoPublicado: faqId => published[faqId] || null,
    esCurada: faqId => !!published[faqId],
    trayectoBorrador: faqId => normalizeTrayecto(activeDraftOf(faqId), S, { estado: 'borrador' }),

    // Trayecto que debe reproducir el chat, ya validado: { trayecto, errores, avisos } o null.
    trayectoVigente(faqId, { previewDrafts = false } = {}) {
      const draft = previewDrafts ? this.trayectoBorrador(faqId) : null;
      return withValidation(draft || published[faqId] || null);
    },

    getStats: () => estadisticas(S, published)
  };
}

// M2.7a · El árbol se indexa una vez en buildStore. Cada ID cuenta una vez.
function referencia(valor) {
  const m = /^(\d+)([ab])(\d+)$/.exec(String(valor).trim());
  return m ? { pagina: +m[1], columna: m[2], linea: +m[3] } : null;
}
function orden(a, b) {
  return a.pagina - b.pagina || a.columna.localeCompare(b.columna) || a.linea - b.linea;
}
function rango(b) {
  if (!Array.isArray(b) || !b.length || b.length > 2) return null;
  const ini = referencia(b[0]), fin = referencia(b.at(-1));
  if (!ini || !fin || orden(ini, fin) > 0) return null;
  let etiqueta = String(b[0]);
  if (orden(ini, fin)) etiqueta += '–' + (ini.pagina === fin.pagina && ini.columna === fin.columna ? fin.linea : b[1]);
  return { fin, etiqueta };
}
function estadisticas(S, published) {
  const subs = Object.values(S.SUB || {});
  let extremo = null;
  for (const sub of subs) {
    const r = rango(sub.bekker);
    if (r && (!extremo || orden(r.fin, extremo.fin) > 0)) extremo = { ...r, titulo: sub.titulo };
  }
  const unidades = Object.values(S.U || {});
  const parrafos = new Set(unidades.flatMap(u => u.parrafos || []).filter(Number.isInteger));
  const nodos = S.N && Object.values(S.N);
  const divisiones = nodos?.filter(n => n.rel === 'division').length;
  return {
    ultimoPasaje: extremo?.titulo || null,
    ultimoBekker: extremo?.etiqueta || null,
    unidades: unidades.length,
    parrafos: parrafos.size,
    subunidades: subs.length,
    totalConceptos: nodos ? nodos.length - divisiones : null,
    divisiones: divisiones ?? null,
    sentidos: nodos ? nodos.reduce((s,n) => s + (Array.isArray(n.sentidos) ? n.sentidos.length : 0), 0) : null,
    totalFaqs: Object.values(S.FAQ || {}).filter(f => f.pregunta?.trim()).length,
    trayectosPublicados: Object.keys(published).length
  };
}