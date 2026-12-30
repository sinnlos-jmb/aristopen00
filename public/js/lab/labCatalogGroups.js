// N1-U.20.1 · Agrupación de accesos, sin sustituir el registro de rutas.
// Las entradas transitorias son enlaces reales, no rutas falsas de la SPA.
export const LEGACY_LAB = Object.freeze({
  'labo-grafos':'grafos', 'labo-agentes':'agentes'
});
export function labExperimentHref(id) {
  return Object.hasOwn(LEGACY_LAB,id) ? `/labo/#/${LEGACY_LAB[id]}` : `#/lab/${encodeURIComponent(id)}`;
}
export const LAB_GROUPS = Object.freeze([
  {
    "id": "experiencias",
    "title": "Recorrer y dialogar",
    "icon": "🧭",
    "desc": "Seguí una pregunta, elegí un camino o poné a prueba una respuesta.",
    "items": [
      [
        "puente-i-ii",
        "Del Libro I al II · La adquisición de la virtud"
      ],
      [
        "paseos",
        "Paseos · recorridos guiados"
      ],
      [
        "trayectos-tematicos",
        "Trayectos filosóficos temáticos"
      ],
      [
        "trayectos-investigacion",
        "Trayectos de investigación filosófica"
      ],
      [
        "enigma",
        "Enigma"
      ],
      [
        "esfinge",
        "Esfinge"
      ],
      [
        "labo-recorrido",
        "Recorrido"
      ],
      [
        "labo-recorrido-anterior",
        "Recorrido anterior"
      ]
    ]
  },
  {
    "id": "texto",
    "title": "Leer y comparar",
    "icon": "📖",
    "desc": "Leé los pasajes junto a las fichas y compará interpretaciones.",
    "items": [
      [
        "arquitectura",
        "Arquitectura, fichas y lectura contextual"
      ],
      [
        "ficha-educacion",
        "Ficha integrada · educación"
      ],
      [
        "ficha-ergon",
        "Ficha comparativa · argumento del érgon"
      ],
      [
        "bibliografia",
        "Berti y Owens · mapas y textos"
      ]
    ]
  },
  {
    "id": "investigacion",
    "title": "Reconstruir argumentos",
    "icon": "🧩",
    "desc": "Seguí el hilo que une las palabras, las proposiciones y los núcleos.",
    "items": [
      [
        "nucleos",
        "Articulaciones semánticas"
      ],
      [
        "proposiciones-ergon",
        "Léxico y proposiciones · función humana"
      ],
      [
        "argumentos-ergon",
        "Argumentos y explicaciones · érgon"
      ]
    ]
  },
  {
    "id": "grafos",
    "title": "Explorar grafos",
    "icon": "🕸️",
    "desc": "Recorré conceptos, sentidos y relaciones en el texto.",
    "items": [
      [
        "arboles-lectura",
        "Árboles y argumentos"
      ],
      [
        "arboles",
        "Árboles por concepto y completos"
      ],
      [
        "playground-libre",
        "Playground libre · Primeros pasos"
      ],
      [
        "visor-grafos",
        "Visor universal"
      ],
      [
        "semantica",
        "Proyección y exportación"
      ],
      [
        "labo-grafos",
        "Grafos de Labo · pendiente"
      ]
    ]
  },
  {
    "id": "recuperacion",
    "title": "Buscar y documentar",
    "icon": "🔎",
    "desc": "Localizá un pasaje y reuní evidencia para una pregunta.",
    "items": [
      [
        "orientador",
        "Orientar una pregunta"
      ],
      [
        "consultas",
        "Consultas y recuperación"
      ],
      [
        "consultas-semanticas",
        "Consultas semánticas y LLM"
      ],
      [
        "labo-buscar",
        "Búsqueda y constructor"
      ],
      [
        "labo-vectorial",
        "Vectorial"
      ]
    ]
  },
  {
    "id": "asistentes",
    "title": "Probar asistentes",
    "icon": "💬",
    "desc": "Compará modelos y ensayá distintas formas de conversación.",
    "items": [
      [
        "bots",
        "Banco de bots"
      ],
      [
        "labo-stream",
        "Bot stream"
      ],
      [
        "labo-agentes",
        "Agentes de Labo · pendiente"
      ]
    ]
  },
  {
    "id": "taller",
    "title": "Editar y verificar",
    "icon": "⚙️",
    "desc": "Revisá el corpus, los trayectos y las pruebas del Laboratorio.",
    "items": [
      [
        "motor",
        "Motor y banco de preguntas"
      ],
      [
        "trayectorias",
        "Trayectorias y edición"
      ],
      [
        "corpus",
        "Calidad del corpus"
      ],
      [
        "evaluacion",
        "Evaluación filosófica y conversacional"
      ],
      [
        "labo-config",
        "Configuración de recuperación"
      ],
      [
        "labo-historial",
        "Historial de consultas"
      ]
    ]
  }
]);
// Ambas rutas ya abren la misma pestaña. No se elimina el alias histórico.
export const LAB_CATALOG_ALIASES = Object.freeze({ editor: 'trayectorias' });

export function renderLabGroups(experiments, esc) {
  const byId = new Map(Object.values(experiments).map(exp => [exp.id, exp]));
  const used = new Set();
  const renderLink = ([id, label]) => {
    const exp = byId.get(id);
    if (!exp && !Object.hasOwn(LEGACY_LAB,id)) return '';
    used.add(id);
    const destacado = id==='playground-libre' || id==='arboles-lectura';
    const marca = destacado ? ' style="text-decoration:underline;text-decoration-thickness:0.1em;text-underline-offset:0.22em"' : '';
    return `<li><a href="${esc(labExperimentHref(id))}"><span${marca}>${esc(label)}</span><span aria-hidden="true">→</span></a></li>`;
  };
  const renderGroup = group => {
    const links = group.items.map(renderLink).join('');
    return `<article class="card lab-group" role="listitem" aria-labelledby="lab-group-${esc(group.id)}">
      <div class="card__media"><div class="card__icon" aria-hidden="true">${esc(group.icon)}</div></div>
      <div class="card__body">
        <h2 class="card__title" id="lab-group-${esc(group.id)}" tabindex="-1">${esc(group.title)}</h2>
        <p class="card__text">${esc(group.desc)}</p>
        <ul class="lab-group__links">${links}</ul>
      </div>
    </article>`;
  };
  const cards = LAB_GROUPS.map(renderGroup);
  // Un experimento nuevo no desaparece si aún no fue clasificado.
  const remaining = [...byId.values()].filter(e => !used.has(e.id) && !used.has(LAB_CATALOG_ALIASES[e.id]));
  if (remaining.length) cards.push(renderGroup({id:'otros',title:'Otros experimentos',icon:'🔬',desc:'Accesos pendientes de clasificación.',items:remaining.map(e=>[e.id,e.title])}));
  return cards.join('');
}
