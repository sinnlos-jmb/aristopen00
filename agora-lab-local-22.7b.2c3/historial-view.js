import {
  clearInteractions, deleteInteraction, exportInteractions,
  importInteractions, listInteractions,
} from '../historial.js';
import { downloadJson, esc, formatDate, toast } from '../ui.js';
import { SOURCE_GROUPS } from '../buscar.js';
import {localToolActive,createLocalOperationGate,savedSearchHref} from '../localToolsLifecycle.js';

const renders=new WeakMap();
const array=value=>Array.isArray(value)?value:[];
const date=iso=>{try{return formatDate(iso);}catch{return 'Fecha no disponible';}};
const services={clearInteractions,deleteInteraction,exportInteractions,importInteractions,listInteractions,downloadJson};

export async function render(root, app, io=services) {
  if(!localToolActive(app,'historial'))return;
  const token={};renders.set(root,token);
  const active=()=>renders.get(root)===token&&localToolActive(app,'historial');
  const notify=message=>{if(active())(app.notify||toast)(message);};
  let rows;
  try{rows=await io.listInteractions();}catch(error){
    if(active()){root.innerHTML='<p role="alert">No se pudo leer el historial. Volvé a abrir la sección para reintentar.</p>';notify(error.message);}
    return;
  }
  if(!active())return;
  root.innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">Evaluación local</div>
        <h1>Historial</h1>
        <p>Consultas, resultados y evaluaciones guardados únicamente en este navegador.</p>
      </div>
      <div class="toolbar">
        <button id="export-history" type="button"${rows.length ? '' : ' disabled'}>Exportar JSON</button>
        <button id="import-history" type="button">Importar JSON</button>
        <button id="clear-history" class="danger" type="button"${rows.length ? '' : ' disabled'}>Borrar todo</button>
        <input id="import-file" type="file" accept="application/json,.json" hidden>
      </div>
    </div>
    <div class="history-list">
      ${rows.length ? rows.map(row => historyCard(row, app.corpus, app.native)).join('') : '<div class="empty">Todavía no hay consultas guardadas. Cada búsqueda enviada crea una entrada.</div>'}
    </div>
  `;
  const controls=[...root.querySelectorAll('button, input[type="file"]')].map(el=>[el,el.disabled]);
  const gate=createLocalOperationGate(active,{onBusy:busy=>controls.forEach(([el,disabled])=>el.disabled=busy||disabled),onError:error=>notify(error.message)});
  const refresh=()=>{if(active())return render(root,app,io);};
  root.querySelector('#export-history').addEventListener('click', () => gate.run(async live=>{
    const data = await io.exportInteractions(app.corpus);
    if(!live())return;
    io.downloadJson(data, `eni-labo-historial-${new Date().toISOString().slice(0, 10)}.json`);
    notify('Historial exportado.');
  }));
  const input = root.querySelector('#import-file');
  root.querySelector('#import-history').addEventListener('click', () => {if(active()&&!gate.busy)input.click();});
  input.addEventListener('change', () => gate.run(async live=>{
    const file = input.files?.[0];
    if (!file) return;
    try {
      const data=JSON.parse(await file.text());
      if(!live())return;
      const count = await io.importInteractions(data);
      if(!live())return;
      notify(`${count} consulta${count === 1 ? '' : 's'} importada${count === 1 ? '' : 's'}.`);
      await refresh();
    } finally {if(live())input.value='';}
  }));
  root.querySelector('#clear-history').addEventListener('click', () => gate.run(async live=>{
    if (!confirm('¿Borrar todo el historial local y sus evaluaciones?')||!live()) return;
    await io.clearInteractions();
    if(!live())return;
    notify('Historial borrado.');
    await refresh();
  }));
  root.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => gate.run(async live=>{
    const id=Number(button.dataset.delete);
    if(!Number.isSafeInteger(id)||id<=0)throw Error('Identidad de consulta inválida.');
    await io.deleteInteraction(id);
    if(!live())return;
    notify('Consulta eliminada.');
    await refresh();
  })));
}

export function historyCard(row, corpus, native=false) {
  const rating = ['acertado','parcial','desacertado'].includes(row.evaluation?.rating)?row.evaluation.rating:'';
  const ratingLabel = rating === 'acertado' ? 'Acertado' : rating === 'parcial' ? 'Parcial' : rating === 'desacertado' ? 'Desacertado' : 'Sin evaluar';
  const criteria=array(row.criteria),sources=array(row.sources),issues=array(row.evaluation?.issues);
  return `<article class="history-card">
    <div class="history-top">
      <div>
        <div class="tags"><span class="tag source">${row.builder ? 'Constructor guiado' : criteria.length ? 'Estructurada' : 'Léxica'}</span><span class="tag ${rating}">${ratingLabel}</span></div>
        <h2>${esc(row.query || criteria.map(x => x?.label).join(' + ') || 'Exploración conceptual')}</h2>
        <p>${row.evaluation?.comment ? esc(row.evaluation.comment) : 'Sin comentario de evaluación.'}</p>
      </div>
      <span class="count">${esc(date(row.createdAt))}</span>
    </div>
    <div class="history-meta">
      <span>${row.config?.scope === 'all' ? 'Todo el material' : 'EN libro I'}</span>
      ${criteria.length ? `<span>Criterios: ${esc(criteria.map(x => x?.label).join(' · '))}</span>` : ''}
      <span>Fuentes: ${esc((sources.length ? sources : ['paragraphs']).map(id => Object.hasOwn(SOURCE_GROUPS,id)?SOURCE_GROUPS[id].label:id).join(' · '))}</span>
      ${row.builder ? `<span>Intención: ${esc(row.builder.intent)} · ${esc(row.builder.depth)} · ${esc(row.builder.operation || 'abierta')}</span>` : ''}
      <span>${array(row.results).length} resultados</span>
      <span>${array(row.selectedIds).length} en el dossier</span>
      ${issues.length ? `<span>Problemas: ${esc(issues.join(', '))}</span>` : ''}
    </div>
    <div class="history-actions">
      <a class="button" href="${esc(savedSearchHref(row,corpus,SOURCE_GROUPS,{native}))}">Repetir búsqueda</a>
      <button class="danger" type="button" data-delete="${esc(row.id)}">Eliminar</button>
    </div>
  </article>`;
}
