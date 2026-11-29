import { esc } from '../ui.js';
// Presentación solamente: no recorta, interpreta, traduce ni cambia referencias.
export function renderBilingualEvidence(passage) {
  const es = typeof passage?.es === 'string' && passage.es.trim() ? passage.es : null;
  const gr = typeof passage?.gr === 'string' && passage.gr.trim() ? passage.gr : null;
  const incomplete = es === null || gr === null ? '<p role="alert">Texto bilingüe no disponible o incompleto.</p>' : '';
  return `${incomplete}<div class="agora-evidence"><div><h4>Castellano</h4><p lang="es">${es===null?'No disponible.':esc(es)}</p></div><div><h4>Griego</h4><p lang="grc">${gr===null?'No disponible.':esc(gr)}</p></div></div>`;
}
export function renderSemanticSource(source) {
  const label = typeof source.label === 'string' && /^E\d+$/.test(source.label) ? source.label : '';
  return `<details${label?` data-semantic-source="${esc(label)}"`:''}><summary>${label?`[${esc(label)}] `:''}${esc(source.reference)}${source.title?` · ${esc(source.title)}`:''}</summary>${source.truncated?'<p>Fragmento recortado.</p>':''}${renderBilingualEvidence(source)}</details>`;
}
// Solo convierte citas existentes y comprobables en controles locales. El texto
// generado nunca se interpreta como HTML. Los bloques de código no se alteran.
export function bindSemanticCitations(root) {
  const answer = root.querySelector('[data-semantic-answer-text]');
  if (!answer) return;
  const sources = new Map();
  for (const source of root.querySelectorAll('[data-semantic-source]')) {
    const label = source.dataset.semanticSource;
    if (sources.has(label)) sources.set(label,null); else sources.set(label,source);
  }
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(answer, 4); // SHOW_TEXT
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.closest('code,pre,button,a')) continue;
    const value = node.nodeValue; let start = 0, changed = false;
    const fragment = doc.createDocumentFragment();
    for (const match of value.matchAll(/\[(E\d+)\]/g)) {
      const source = sources.get(match[1]); if (!source) continue;
      changed = true; fragment.append(value.slice(start,match.index));
      const button = doc.createElement('button'); button.type='button'; button.className='agora-citation'; button.textContent=match[0];
      button.setAttribute('aria-label',`Abrir evidencia ${match[1]}`);
      button.addEventListener('click',()=>{
        for(let parent=source;parent&&root.contains(parent);parent=parent.parentElement) if(parent.tagName==='DETAILS')parent.open=true;
        const summary=source.querySelector('summary'); summary?.focus({preventScroll:true}); summary?.scrollIntoView({block:'nearest'});
      });
      fragment.append(button); start=match.index+match[0].length;
    }
    if(changed){fragment.append(value.slice(start));node.replaceWith(fragment);}
  }
}
