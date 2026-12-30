import { createLabBotsView } from './labBotsView.js';
import { createLabEvaluationView } from './labEvaluationView.js';
import { createLabPaseosView } from './labPaseosView.js';
import { createLabResearchWorkspaceView } from './labResearchWorkspaceView.js';
import { createLabThematicRoutesView } from './labThematicRoutesView.js';
import { createLabSemanticQueryView } from './labSemanticQueryView.js';
import { createLabBibliographyView } from './labBibliographyView.js';
import { createLabNucleiView } from './labNucleiView.js';
import { createLabTreesView } from './labTreesView.js';
import { createLabEnigmaView } from './labEnigmaView.js';
import { createLabEsfingeView } from './labEsfingeView.js';
import { createLabConsultaView } from './labConsultaView.js';
import { renderCatalogHeader } from './shared.js';
import { renderLabGroups } from '../lab/labCatalogGroups.js';
import { renderTrajectoriesView } from './labTrajectoriesView.js';
import { renderAuditView } from './labAuditView.js';
import { renderQuestionBench } from './labQuestionBench.js';
import { buildEvidenceAudit } from '../lab/evidenceAudit.js';
import { renderEvidenceAudit } from './labEvidenceView.js';
import { QUESTION_CASES, evaluateQuestionCase } from '../lab/questionCases.js';
import { simulate } from '../lab/simulate.js';
import { buildAllTrajectories } from '../lab/trajectories.js';
import { esc } from '../ui.js';
import { readSession, writeSession, downloadJSON, copyJSON } from '../lab/session.js';
import { openTrayectoEditor } from './labTrayectoEditor.js';

// Catálogo de experimentos para la maqueta grid
export const EXPERIMENTS = Object.freeze({
  'puente-i-ii': {id:'puente-i-ii',tab:1,title:'Del Libro I al II',desc:'Cinco lecturas sobre la adquisición de la virtud.',tag:'M2.9',icon:'📖'},
  'arboles-lectura': {id:'arboles-lectura',tab:6,title:'Árboles y argumentos',desc:'Explorá conceptos, proposiciones y núcleos. Abrí sus fichas y leé la Ética en ambas lenguas.',tag:'22.7b.5b',icon:'🌳',featured:false},
  'playground-libre': {id:'playground-libre',tab:6,title:'Playground libre · Primeros pasos',desc:'Explorá palabras, sentidos y libros con ejemplos de Cypher.',tag:'22.7b.4b.3',icon:'🕸️',featured:false},
  'ficha-ergon': {id:'ficha-ergon',tab:1,title:'Ficha comparativa · argumento del érgon',desc:'Tres lecturas, red de fichas, articulaciones, examinación e interrogantes.',tag:'22.7b.3c · Propuesta',icon:'📖',featured:false},
  'argumentos-ergon': {id:'argumentos-ergon',tab:1,title:'Argumentos y explicaciones · érgon',desc:'Articulaciones proposicionales, nexos y comparación de lecturas del érgon.',tag:'22.7b.3b · Propuesta',icon:'🧩',featured:false},
  'proposiciones-ergon': {id:'proposiciones-ergon',tab:1,title:'Léxico y proposiciones · función humana',desc:'Lemas, sintagmas recursivos y proposiciones con fundamento textual.',tag:'22.7b.3a-r2 · Propuesta',icon:'🧩',featured:false},
  'labo-config': {id:'labo-config',tab:3,title:'Configuración de recuperación',desc:'Preferencias de búsqueda y política de voces del corpus.',tag:'22.7b.2c.3',icon:'⚙️',featured:false},
  'labo-historial': {id:'labo-historial',tab:3,title:'Historial de consultas',desc:'Recuperá, exportá e importá consultas y evaluaciones locales.',tag:'22.7b.2c.3',icon:'📚',featured:false},
  'labo-recorrido': {id:'labo-recorrido',tab:1,title:'Recorrido · fase cero',desc:'Tres conceptos, fichas y lecturas del guion editorial.',tag:'22.7b.2c.2',icon:'🧭',featured:false},
  'labo-stream': {id:'labo-stream',tab:1,title:'Bot stream',desc:'Conversación guiada, recuperación y escritura simulada.',tag:'22.7b.2c.2',icon:'💬',featured:false},
  'labo-recorrido-anterior': {id:'labo-recorrido-anterior',tab:1,title:'Recorrido anterior',desc:'Guion local original, lecturas y retorno a la pregunta.',tag:'22.7b.2c.2',icon:'🧭',featured:false},
  'labo-buscar': {id:'labo-buscar',tab:1,title:'Búsqueda y constructor',desc:'Recuperación textual y consultas guiadas sobre el corpus activo.',tag:'22.7b.2c.1',icon:'🔎',featured:false},
  'labo-vectorial': {id:'labo-vectorial',tab:1,title:'Vectorial',desc:'Recuperación léxica vectorizada TF-IDF con contraste de pasajes.',tag:'22.7b.2c.1',icon:'🔎',featured:false},
  'ficha-educacion': {id:'ficha-educacion',tab:1,title:'Ficha filosófica integrada',desc:'Explorá la educación como tarea de la ciudad: subfichas, núcleos, examinación y horizontes.',tag:'22.7b.2b · Piloto',icon:'📖',featured:false},
  evaluacion: {id:'evaluacion',tab:3,title:'Evaluación filosófica y conversacional',desc:'Compará pruebas de bots y paseos con criterios filosóficos, documentales y de lectura.',tag:'N1-U.22.3 · Piloto',icon:'✍️',featured:false},
  bots: {
    id: 'bots', tab: 1, title: 'Banco de bots',
    desc: 'Compará modelos, funciones, contextos y formatos de salida.',
    tag: 'N1-U.22.1a · Experimental', icon: '🧪', featured: false
  },
  'trayectos-tematicos': {id:'trayectos-tematicos',tab:1,title:'Trayectos filosóficos temáticos',desc:'Recorré un problema filosófico a través del Libro I con estaciones, pasajes y desviaciones.',tag:'N1-U.22.4 · Piloto',icon:'🧭',featured:false},
  'trayectos-investigacion': {id:'trayectos-investigacion',tab:1,title:'Trayectos de investigación filosófica',desc:'Construí y explorá tu propio grafo con núcleos, conceptos y fichas del corpus activo.',tag:'N1-U.22.5a · Piloto',icon:'🕸️',featured:false},
  paseos: {
    id: 'paseos', tab: 1, title: 'Paseos · recorridos guiados',
    desc: 'Elegí un tema y explorá la Ética paso a paso, con explicaciones y alternativas acotadas.',
    tag: 'N1-U.21.1 · Piloto', icon: '🧭', featured: false
  },
  'consultas-semanticas': {
    id: 'consultas-semanticas', tab: 1, title: 'Consultas semánticas',
    desc: 'Consultá manifestaciones, relaciones locales, evidencias y continuaciones; dialogá con el LLM sobre evidencias verificadas.',
    tag: 'N1-U.19.3.6b · Consulta y diálogo', icon: '🔎', featured: false
  },
  bibliografia: {
    id: 'bibliografia', tab: 1, title: 'Bibliografía secundaria',
    desc: 'Consultá los grafos de Berti y Owens, sus textos y las propuestas de lectura propias.',
    tag: 'Lecturas e interpretaciones', icon: '📚', featured: false
  },
  nucleos: {
    id: 'nucleos', tab: 1, title: 'Articulaciones semánticas',
    desc: 'Explorá hilos de preguntas, núcleos semánticos y evidencia del Libro I.',
    tag: 'N1-U.19.3.5c · Exploratorio', icon: '🧵', featured: false
  },
  arboles: {
    id: 'arboles', tab: 1, title: 'Árboles conceptuales y textuales',
    desc: 'Descubrí conceptos y distinciones del Libro I a partir de árboles, sentidos y pasajes.',
    tag: 'N1-U.19.3 · Exploratorio', icon: '🌳', featured: false
  },
  enigma: {
    id: 'enigma', tab: 1, title: 'Enigma · Desafíos conceptuales',
    desc: 'Descubrí conceptos y distinciones del Libro I a partir de enigmas, pistas y pasajes.',
    tag: 'N1-U.19.2 · Exploratorio', icon: '❔', featured: false
  },
  esfinge: {
    id: 'esfinge', tab: 1, title: 'Esfinge · Diálogo dialéctico',
    desc: 'Examiná una tesis mediante premisas y sus consecuencias; distinguí posesión, actividad y fines.',
    tag: 'N1-U.19.1 · Exploratorio', icon: '❔', featured: false
  },
  consultas: {
    id: 'consultas', tab: 1, title: 'Consultas y recuperación',
    desc: 'Explorá citas y fichas con preguntas, filtros visuales y patrones de grafos estilo Cypher.',
    tag: 'N1-U.16 · Exploratorio', icon: '🔎', featured: false
  },
  arquitectura: {
    id: 'arquitectura', tab: 7, title: 'Arquitectura argumentativa del Libro I',
    desc: 'Explorá macrounidades, unidades, momentos y subunidades con datos reales y propuestas editoriales diferenciadas.',
    tag: 'Experimento N1-U.2', icon: '🧩', featured: false
  },
  visor_grafos: {
    id: 'visor-grafos', tab: 6, title: 'Visor universal de grafos',
    desc: 'Checkpoint: probá la navegación interactiva sobre la proyección semántica de Ágora.',
    tag: 'Laboratorio experimental', icon: '🕸️', featured: false
  },
  semantica: {
    id: 'semantica', tab: 5, title: 'Explorador semántico',
    desc: 'Inspeccioná árboles, relaciones, tags y FAQ; exportá una proyección Cypher para Relate.',
    tag: 'Experimento 5', icon: '🔎', featured: false
  },
  orientador: {
    id: 'orientador', tab: 4, title: 'Orientador de consultas',
    desc: 'Precisá una inquietud en diálogo y examiná la génesis de cada decisión. Revisá la continuidad y registrá voluntariamente la consulta.',
    tag: 'V2 · Piloto', icon: '🧭', featured: false
  },
  motor: {
    id: 'motor',
    tab: 1,
    title: 'Inspector del motor',
    desc: 'Probá una pregunta e inspeccioná la interpretación del motor, sus alternativas y el recorrido que produciría el diálogo.',
    tag: 'Diagnóstico',
    icon: '⚙️',
    featured: true
  },
  trayectorias: {
    id: 'trayectorias',
    tab: 2,
    title: 'Visualizador de trayectorias',
    desc: 'Explorá las reglas de trayectorias, el desglose de score y la procedencia de aristas y referencias.',
    tag: 'Árboles lógicos',
    icon: '🌳',
    featured: false
  },
  corpus: {
    id: 'corpus',
    tab: 3,
    title: 'Calidad del corpus',
    desc: 'Auditoría de integridad del corpus, revisión editorial de trayectorias y diagnóstico exportable.',
    tag: 'Integridad',
    icon: '📚',
    featured: false
  },
  editor: {
    id: 'editor',
    tab: 2,
    title: 'Edición del manual',
    desc: 'Curá respuestas, ajustá firmas de preguntas y gestioná trayectos guardados.',
    tag: 'Gestión',
    icon: '✍️',
    featured: false
  }
});

// N1-U.20.1 · Seis ámbitos de actividad; las rutas originales permanecen.
export function createLabCatalogView() {
  const el = document.createElement('div');
  el.className = 'scrollable has-scroll catalog-view';

  const cardsHtml = renderLabGroups(EXPERIMENTS, esc);

  el.innerHTML = `
    <div class="catalog-view__content">
      ${renderCatalogHeader({
        eyebrow: 'Entorno de pruebas',
        title: 'Laboratorio de Aristóteles',
        description: 'Exploración, investigación y elaboración filosófica. Elegí un ámbito y abrí sus instrumentos.',
      })}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px;align-items:center" data-manual="M2.7c">
        <a class="btn btn--secondary" style="white-space:normal;line-height:1.4" href="/Manual-editorial-Agora.html" target="_blank" rel="noopener">Manual editorial y protocolo de tagueo ↗</a>
        <a class="btn btn--ghost" href="/Manual-editorial-Agora.html" download>Descargar HTML</a>
      </div>
      <section class="section catalog-section">
        <div class="card-grid card-grid--catalog lab-groups" role="list">${cardsHtml}</div>
      </section>
    </div>`;

  return { el };
}

const EXAMPLES = [
  { text: '¿Qué es la felicidad?',                         hint: 'definir + 1 concepto' },
  { text: '¿Qué significa areté?',                         hint: 'definir + 1 concepto' },
  { text: '¿Cómo se relacionan la virtud y la felicidad?', hint: 'relacionar + 2 conceptos' },
  { text: '¿Qué diferencia hay entre placer y felicidad?', hint: 'distinguir + 2 conceptos' },
  { text: '¿Por qué la virtud no basta?',                  hint: 'justificar + 1 concepto' },
  { text: '¿Para qué sirve la política?',                  hint: 'finalidad + 1 concepto' },
  { text: '¿Cuáles son las partes del alma?',              hint: 'enumerar + 1 concepto' },
  { text: '¿Dónde aparece el término érgon?',              hint: 'localizar + 1 concepto' },
];

export function createLabView(App, opts = {}) {
  if (opts.exp === 'puente-i-ii') return import('./labPuenteView.js').then(m=>m.createLabPuenteView(App));
  if (opts.exp === 'arboles-lectura') return import('./labArgumentTreeView.js').then(m=>m.createLabArgumentTreeView(App));
  if (opts.exp === 'playground-libre') return import('./labFreePlaygroundView.js').then(m=>m.createLabFreePlaygroundView(App));
  if (opts.exp === 'ficha-ergon') return import('./labErgonSheetView.js').then(m=>m.createLabErgonSheetView());
  if (opts.exp === 'argumentos-ergon') return import('./labArgumentView.js').then(m=>m.createLabArgumentView());
  if (opts.exp === 'proposiciones-ergon') return import('./labPropositionView.js').then(m=>m.createLabPropositionView());
  if (['labo-config','labo-historial'].includes(opts.exp)) return import('./labLocalToolsView.js').then(m=>m.createLabLocalToolsView(opts.exp));
  if (['labo-recorrido','labo-stream','labo-recorrido-anterior'].includes(opts.exp)) return import('./labCourseView.js').then(m=>m.createLabCourseView(opts.exp));
  if (['labo-buscar','labo-vectorial'].includes(opts.exp)) return import('./labRetrievalView.js').then(m=>m.createLabRetrievalView(opts.exp));
  if (opts.exp === 'ficha-educacion') return import('../lab/educationIntegratedView.js').then(m => m.createEducationIntegratedView());
  if (opts.exp === 'evaluacion') return createLabEvaluationView();
  if (opts.exp === 'bots') return createLabBotsView();
  if (opts.exp === 'trayectos-tematicos') return createLabThematicRoutesView();
  if (opts.exp === 'trayectos-investigacion') return createLabResearchWorkspaceView();
  if (opts.exp === 'paseos') return createLabPaseosView();
  if (opts.exp === 'consultas-semanticas') return createLabSemanticQueryView();
  if (opts.exp === 'bibliografia') return createLabBibliographyView();
  // N1-U.19.3.5c: nueva vista del Lab, sin modificar los experimentos existentes.
  if (opts.exp === 'nucleos') return createLabNucleiView(App);
  // N1-U.19.3: nueva vista del Lab, sin modificar los experimentos existentes.
  if (opts.exp === 'arboles') return createLabTreesView(App);
  // N1-U.19.2: nueva vista del Lab, sin modificar los experimentos existentes.
  if (opts.exp === 'enigma') return createLabEnigmaView(App);
  // N1-U.19.1: nueva vista del Lab, sin modificar los experimentos existentes.
  if (opts.exp === 'esfinge') return createLabEsfingeView(App);
  // N1-U.16: nueva vista del Lab, sin modificar los experimentos existentes.
  if (opts.exp === 'consultas') return createLabConsultaView(App);
  const S = App.S;

  // Mapeo inteligente del experimento recibido por opciones o URL
  let initialTab = opts.exp;
  if (typeof opts.exp === 'string' && EXPERIMENTS[opts.exp]) {
    initialTab = EXPERIMENTS[opts.exp].tab;
  }

  let activeTab = [1, 2, 3].includes(initialTab) ? initialTab : readSession('tab', 1);
  if (![1, 2, 3].includes(activeTab)) activeTab = 1;
  const savedHistory = readSession('history', []);
  const history = Array.isArray(savedHistory) ? savedHistory.filter(h => typeof h.text === 'string').slice(0, 20) : [];
  let lastQuestion = readSession('last-question', '');
  let latestResult = null;
  let closeEditor = null;
  let trajectoryCache = null;
  let bestByFaq = new Map();
  const getTrajectories = () => trajectoryCache || (trajectoryCache = buildAllTrajectories(S));
  const el = document.createElement('div');
  el.className = 'view-lab';

  function renderExp1() {
    return `
    ${renderQuestionBench()}
    <section class="lab-card">
    <h2>Entrada</h2>
    <p class="hint">Probá una pregunta para inspeccionar conceptos, intención, selección de FAQ y el recorrido real del diálogo.</p>
    <form class="lab-form" id="lab-form">
    <input id="lab-input" class="lab-input" type="text"
    placeholder="Escribí una expresión…" autocomplete="off" />
    <button type="submit" class="lab-btn">Analizar</button>
    <button type="button" class="lab-btn lab-btn--ghost" id="lab-clear">Limpiar</button>
    </form>
    <div class="lab-output">
    <div class="lab-panel" id="lab-concepts">
    <div class="lab-panel__label">Conceptos detectados</div>
    <div class="lab-empty">—</div>
    </div>
    <div class="lab-panel" id="lab-modes">
    <div class="lab-panel__label">Modos detectados</div>
    <div class="lab-empty">—</div>
    </div>
    </div>
    <div id="lab-diagnosis" class="lab-diagnostics" aria-live="polite" tabindex="-1"></div>
    <div class="lab-panel lab-panel--spaced">
    <div class="lab-panel__label">Salida estructurada</div>
    <div class="lab-toolbar"><button type="button" class="lab-btn lab-btn--ghost" id="lab-copy">Copiar JSON</button><button type="button" class="lab-btn lab-btn--ghost" id="lab-export">Exportar prueba</button><button type="button" class="lab-btn lab-btn--ghost" id="lab-export-history">Exportar historial</button><button type="button" class="lab-btn lab-btn--ghost" id="lab-clear-history">Borrar historial</button></div>
    <p id="lab-transfer-status" role="status"></p>
    <pre class="lab-json" id="lab-json">—</pre>
    </div>
    </section>
    <section class="lab-card">
    <h2>Patrones de ejemplo</h2>
    <p class="hint">Hacé click en un ejemplo para probarlo.</p>
    <div class="lab-help" id="lab-help">
    ${EXAMPLES.map(ex => `
    <button type="button" class="lab-help__item" data-example="${esc(ex.text)}">
    <b>${esc(ex.hint)}</b>
    <span>"${esc(ex.text)}"</span>
    </button>`).join('')}
    </div>
    </section>
    <section class="lab-card">
    <h3>Últimas pruebas</h3>
    <div id="lab-history"><div class="lab-empty">Todavía no hay pruebas.</div></div>
    </section>`;
  }

function render() {
    closeEditor?.();
    closeEditor = null;
    const tabNames = ['Motor del diálogo', 'Trayectorias', 'Calidad del corpus'];
    const currentExpTitle = tabNames[activeTab - 1];

    el.innerHTML = `

    <div class="lab__inner">

      <!-- 3. AJUSTE: BOTONERA COMPLETA DEBAJO DEL HEADER PRINCIPAL -->
      <nav class="lab-nav" role="tablist" aria-label="Navegación del Laboratorio">
        <a href="#/lab" class="btn btn--ghost btn--sm lab-nav__button">
          ← Catálogo
        </a>
        <div class="lab-nav__divider" aria-hidden="true"></div>
        ${tabNames.map((name, i) => `
          <button type="button" role="tab" id="lab-tab-${i + 1}"
            aria-controls="lab-panel"
            aria-selected="${activeTab === i + 1}"
            tabindex="${activeTab === i + 1 ? 0 : -1}"
            class="btn btn--sm lab-nav__button ${activeTab === i + 1 ? 'btn--primary' : 'btn--ghost'}"
            data-tab="${i + 1}">
            ${name}
          </button>
        `).join('')}
      </nav>

      <!-- 4. AJUSTE: TÍTULO DINÁMICO DEL EXPERIMENTO -->
      <header class="lab-exp__header">
        <h1 class="lab-exp__title">
          ${currentExpTitle}
        </h1>
      </header>

      <!-- CONTENIDO DEL EXPERIMENTO -->
      <div class="lab-tab-content" id="lab-panel" role="tabpanel" tabindex="0" aria-labelledby="lab-tab-${activeTab}">
        ${activeTab === 1 ? renderExp1() : activeTab === 2 ? renderTrajectoriesView(App, getTrajectories, bestByFaq) : ''}
      </div>

    </div>`;

    bindCommon();
    if (activeTab === 1) bindExp1();
    if (activeTab === 2) bindExp2();
    if (activeTab === 3) renderAuditView(S, getTrajectories, el.querySelector('#lab-panel'));
  }

  function bindCommon() {
    el.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = parseInt(btn.dataset.tab, 10);
        if (n === activeTab) return;
        activeTab = n;
        writeSession('tab', n);
        render();
        el.querySelector(`[data-tab="${n}"]`).focus();
      });
      btn.addEventListener('keydown', event => {
        const tabs = [1, 2, 3];
        let next = activeTab;
        if (event.key === 'ArrowRight') next = tabs[activeTab % tabs.length];
        else if (event.key === 'ArrowLeft') next = tabs[(activeTab + tabs.length - 2) % tabs.length];
        else if (event.key === 'Home') next = 1;
        else if (event.key === 'End') next = 3;
        else return;
        event.preventDefault();
        el.querySelector(`[data-tab="${next}"]`).click();
      });
    });
  }

  function bindExp2() {
    el.querySelectorAll('[data-edit-trayecto]').forEach(btn => {
      btn.addEventListener('click', () => {
        const faqId = btn.dataset.editTrayecto;
        const faq = App.S.FAQ[faqId];
        const bestTraj = bestByFaq.get(faqId) || null;
        if (faq) {
          closeEditor?.();
          const modal = openTrayectoEditor(App, faq, bestTraj);
          closeEditor = modal?.destroy || null;
        }
      });
    });
  }

  function bindExp1() {
    const input      = el.querySelector('#lab-input');
    const form       = el.querySelector('#lab-form');
    const conceptsEl = el.querySelector('#lab-concepts');
    const modesEl    = el.querySelector('#lab-modes');
    const jsonEl     = el.querySelector('#lab-json');
    const helpEl     = el.querySelector('#lab-help');
    const historyEl  = el.querySelector('#lab-history');

    function renderResult(simulation, questionCase = null) {
      const diagnostic = simulation.diagnosis;
      const result = diagnostic.analysis;
      // La evaluación editorial se añade solo a una prueba dirigida, sin cambiar simulate() ni el motor.
      const evidenceAudit = buildEvidenceAudit(S, simulation);
      latestResult = {
        ...simulation,
        ...(questionCase ? { questionAudit: evaluateQuestionCase(questionCase, result) } : {}),
        evidenceAudit,
      };
      conceptsEl.innerHTML = `<div class="lab-panel__label">Conceptos detectados</div>${
      result.conceptos.length
      ? result.conceptos.map(c => `<span class="lab-chip">${esc(c.word)} <small>→ ${esc(c.id)}</small></span>`).join('')
      : '<div class="lab-empty">Ningún concepto reconocido.</div>'
      }`;
      modesEl.innerHTML = `<div class="lab-panel__label">Modos detectados</div>${
      result.modos.length
      ? result.modos.map(m => `<span class="lab-chip lab-chip--mode">${esc(m.label)} <small>${esc(m.id)}${m.id === diagnostic.primaryMode ? ' · principal' : ' · secundario'}</small></span>`).join('')
      : '<div class="lab-empty">Ningún modo reconocido.</div>'
      }`;
      jsonEl.textContent = JSON.stringify(latestResult, null, 2);
      const labels = { safe: 'Coincidencia segura', weak: 'Coincidencia débil · concepto', ambiguous: 'Pregunta ambigua', none: 'Sin resultado' };
      const selected = diagnostic.candidates.find(c => c.id === diagnostic.goal?.id && diagnostic.goal?.type === 'faq');
      el.querySelector('#lab-diagnosis').innerHTML = `
      <section class="lab-panel">
      <h3>Decisión del detector</h3>
      <p><b>${esc(labels[diagnostic.status] || diagnostic.status)}</b></p>
      <p>${esc(diagnostic.reason)}</p>
      <dl class="lab-facts">
      <dt>Texto normalizado</dt><dd>${esc(diagnostic.normalized)}</dd>
      <dt>Objetivo propuesto</dt><dd>${esc(diagnostic.goal?.label || 'Ninguno: se pide aclaración')} ${diagnostic.goal ? `(${esc(diagnostic.goal.type)})` : ''}</dd>
      <dt>Subunidad objetivo</dt><dd>${esc(diagnostic.goal?.targetSub || '—')}</dd>
      <dt>Score / margen</dt><dd>${selected ? selected.score.toFixed(2) : '—'} / ${diagnostic.margin.toFixed(2)}</dd>
      <dt>Firma seleccionada</dt><dd>${selected?.signature ? esc(JSON.stringify(selected.signature.firma)) : '—'}</dd>
      <dt>Definición activada</dt><dd>${esc(simulation.definition?.meta?.titulo || 'Ninguna')}</dd>
      </dl>
      <p class="hint">Umbrales: segura ≥ ${diagnostic.thresholds.safeScore}, débil ≥ ${diagnostic.thresholds.weakScore}, margen ≥ ${diagnostic.thresholds.minMargin}. Son reglas de selección, no probabilidades. Las coincidencias exactas tienen prioridad. Un concepto sin FAQ requiere confirmación.</p>
      </section>
      <section class="lab-panel">
      <h3>Candidatas y alternativas descartadas</h3>
      <div class="lab-ranking-wrap"><table class="lab-ranking">
      <thead><tr><th>FAQ</th><th>Texto</th><th>Conceptos</th><th>Modo</th><th>Penalización</th><th>Total</th><th>Evaluación</th></tr></thead>
      <tbody>${diagnostic.candidates.slice(0, 8).map(c => `<tr>
      <td>${esc(c.label)}<details><summary>Firma y argumentos</summary><pre>${esc(JSON.stringify(c.signature, null, 2))}</pre></details></td>
      <td>${c.textScore.toFixed(2)}${c.exactSource ? ' · exacta' : ''}</td><td>${c.conceptScore.toFixed(2)}</td>
      <td>${c.modeScore.toFixed(2)}</td><td>${c.penalty.toFixed(2)}</td><td>${c.score.toFixed(2)}</td>
      <td>${esc(c.id === selected?.id ? 'Seleccionada' : c.reasons.join(' ') || 'Compatible; no supera el ranking o el umbral.')}</td>
      </tr>`).join('')}</tbody></table></div>
      </section>
      <section class="lab-panel">
      <h3>Plan real del diálogo (${simulation.plan.length} pasos)</h3>
      ${simulation.plan.length ? `<ol>${simulation.plan.map(s => `<li>${esc(s.id)} · ${esc(s.titulo)}</li>`).join('')}</ol>` : '<p>No se genera un recorrido hasta resolver la aclaración.</p>'}
      </section>
      ${renderEvidenceAudit(evidenceAudit)}
      <section class="lab-panel">
      <h3>Vista previa del diálogo</h3>
      <p class="hint">Instancia aislada del bot. Si hay definición, se simula «Profundizar»; luego se elige «Seguir». Las aclaraciones quedan pendientes, como en el chat.</p>
      ${simulation.messages.map(m => `<article class="lab-preview-message">
      <b>${esc(m.meta?.titulo || m.kind)}</b>
      ${m.meta?.ref ? `<p>${esc(m.meta.ref)}</p>` : ''}
      <p class="lab-preview-text">${esc(m.text)}</p>
      ${m.options?.length ? `<p class="hint">Opciones: ${m.options.map(o => esc(o.label)).join(' · ')}</p>` : ''}
      </article>`).join('')}
      </section>`;
    }

    function pushHistory(text, result) {
      history.unshift({ text, status: result.diagnosis.status, goal: result.diagnosis.goal?.label || 'sin objetivo', timestamp: new Date().toISOString(), result });
      if (history.length > 20) history.pop();
      lastQuestion = text;
      writeSession('last-question', text);
      const persisted = writeSession('history', history);
      if (!persisted) el.querySelector('#lab-transfer-status').textContent = 'No se pudo conservar el historial en esta sesión; podés exportarlo.';
      renderHistory();
    }

    function renderHistory() {
      historyEl.innerHTML = history.map(h => {
        const modesStr = `${h.status} · ${h.goal}`;
        return `<button type="button" data-history="${esc(h.text)}" class="lab-history__item">
        <b>${esc(h.text)}</b><span class="mode">${esc(modesStr)}</span>
        </button>`;
      }).join('') || '<p class="lab-empty">Todavía no hay pruebas.</p>';
    }

    function runQuestion(text, questionCase = null) {
      const result = simulate(S, text);
      renderResult(result, questionCase);
      pushHistory(text, latestResult);
    }

    el.querySelector('#lab-question-bench').addEventListener('click', e => {
      const button = e.target.closest('[data-question-case]');
      if (!button) return;
      const item = QUESTION_CASES.find(c => c.id === button.dataset.questionCase);
      if (!item) return;
      input.value = item.pregunta;
      runQuestion(item.pregunta, item);
      const diagnosisPanel = el.querySelector('#lab-diagnosis');
      diagnosisPanel?.focus({ preventScroll: true });
      diagnosisPanel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      runQuestion(text);
    });

    el.querySelector('#lab-clear').addEventListener('click', () => {
      input.value = ''; input.focus();
      conceptsEl.innerHTML = `<div class="lab-panel__label">Conceptos detectados</div><div class="lab-empty">—</div>`;
      modesEl.innerHTML = `<div class="lab-panel__label">Modos detectados</div><div class="lab-empty">—</div>`;
      jsonEl.textContent = '—';
      el.querySelector('#lab-diagnosis').replaceChildren();
      latestResult = null;
      lastQuestion = '';
      writeSession('last-question', '');
    });

    helpEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-example]');
      if (!btn) return;
      input.value = btn.dataset.example;
      input.focus();
      runQuestion(input.value);
    });

    historyEl.addEventListener('click', e => {
      const item = e.target.closest('[data-history]');
      if (!item) return;
      input.value = item.dataset.history;
      const previous = history.find(h => h.text === input.value);
      const previousCase = QUESTION_CASES.find(c => c.id === previous?.result?.questionAudit?.id) || null;
      renderResult(simulate(S, input.value), previousCase);
      lastQuestion = input.value;
      writeSession('last-question', lastQuestion);
    });

    const transferStatus = el.querySelector('#lab-transfer-status');
    el.querySelector('#lab-copy').addEventListener('click', async () => {
      if (!latestResult) { transferStatus.textContent = 'Primero analizá una pregunta.'; return; }
      try { await copyJSON(latestResult); transferStatus.textContent = 'JSON copiado.'; }
      catch (error) { transferStatus.textContent = error.message; }
    });

    el.querySelector('#lab-export').addEventListener('click', () => {
      if (latestResult) downloadJSON(latestResult, 'prueba-motor.json');
      else transferStatus.textContent = 'Primero analizá una pregunta.';
    });

    el.querySelector('#lab-export-history').addEventListener('click', () => downloadJSON(history, 'historial-lab.json'));
    el.querySelector('#lab-clear-history').addEventListener('click', () => { history.length = 0; writeSession('history', []); renderHistory(); });

    renderHistory();
    if (lastQuestion) { input.value = lastQuestion; renderResult(simulate(S, lastQuestion)); }
  }

  render();
  return {
    el,
    destroy() { closeEditor?.(); closeEditor = null; },
  };
}
