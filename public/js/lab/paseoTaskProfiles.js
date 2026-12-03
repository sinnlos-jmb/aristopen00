// N1-U.22.2.1 · Perfiles cerrados, sin claves ni URL en el navegador.
export const taskProfileIds=Object.freeze(['openai-luna','openai-terra','openai-sol','openai-gpt54','openai-gpt54-mini']);
export const isTaskProfile=id=>typeof id==='string'&&taskProfileIds.includes(id);
export function taskProfiles(profiles){return (Array.isArray(profiles)?profiles:[]).filter(p=>p?.provider==='openai'&&isTaskProfile(p.id)&&typeof p.label==='string'&&typeof p.model==='string');}
export function mountTaskProfileSelect(before,profiles,preferred){
 const options=taskProfiles(profiles),doc=before.ownerDocument,label=doc.createElement('label'),select=doc.createElement('select');
 label.textContent='Modelo · ';label.append(select);select.setAttribute('aria-label','Modelo para esta función');
 const fallback=doc.createElement('option');fallback.value='';fallback.textContent='Predeterminado del servidor';select.append(fallback);
 for(const p of options){const o=doc.createElement('option');o.value=p.id;o.textContent=p.label;select.append(o);}
 select.value=options.some(p=>p.id===preferred)?preferred:'';before.before(label);return select;
}
