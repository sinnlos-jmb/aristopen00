import {POST as PRE,sha,exige as ok} from '../m22b/evidencias.mjs';
import {validarLectura} from '../m22a/anclas.mjs';
import {proyectar} from '../m22c/evidencias.repository.mjs';
import {citas,usos,firmas,POST,FIRMA} from './cambios.mjs';

const pendientes=['n01/fin','n01/obra','n04/virtud','n05/virtud','n06/felicidad','n08/fortuna'];
const limpio=t=>t.replace(/\[\d+\]|\b\d{4}[ab]\b/g,' ').replace(/\s+/g,' ').trim();

export function validar(cat,lectura,mod,final=true){
  if(final)ok(sha(cat.nucleos)===FIRMA,'El catálogo difiere de M2.3a');
  const {lib,book}=validarLectura(lectura,mod);
  const norm=x=>mod.normalizeWithOffsets(x).value;
  function unica(texto,ancla){
    const t=norm(texto),a=norm(ancla),i=t.indexOf(a);
    return a.length>0&&i>=0&&i===t.lastIndexOf(a);
  }
  const faltan=[],subs=new Set(),parrafos=new Set();
  let evidencias=0,total=0,expresas=0,asignadas=0,relaciones=0;
  for(const n of cat.nucleos){
    relaciones+=n.relaciones.length;
    for(const [i,e] of n.evidencias.entries()){
      const p=lib.passages[e.subunidad],id=n.id+'/'+i;
      ok(p?.gr.some(r=>r.paragraph===e.parrafo_local),'Párrafo incorrecto en '+id);
      const gr=mod.passageText(book,p,'gr');
      ok(unica(gr,e.gr_ancla)&&limpio(gr).includes(e.gr_ancla),'Cita ausente, alterada o ambigua en '+id);
      subs.add(e.subunidad);parrafos.add(e.parrafo_local);evidencias++;
    }
    for(const m of n.manifestaciones){
      const id=n.id+'/'+m.id,e=n.evidencias[m.evidencia];
      ok(e&&m.ancla&&typeof m.expreso==='boolean','Manifestación incompleta '+id);
      // También los usos implícitos tienen un apoyo textual identificable.
      if(!unica(e.gr_ancla,m.ancla))faltan.push(id);
      if(final&&usos.some(([nu,u])=>nu===n.id&&u===m.id)){
        const gr=mod.passageText(book,lib.passages[e.subunidad],'gr');
        ok(e.gr_ancla.includes(m.ancla)&&unica(gr,m.ancla),'Ancla revisada ambigua en '+id);
      }
      total++;if(m.expreso)expresas++;if(m.sentido!=null)asignadas++;
    }
  }
  ok(evidencias===49&&subs.size===32&&parrafos.size===15,'Cambió la cobertura de las evidencias');
  ok(total===56&&expresas===51&&asignadas===34&&relaciones===37,'Cambió el inventario de manifestaciones');
  ok(sha(faltan)===sha(final?[]:pendientes),'Desajustes de anclas inesperados · '+faltan.join(', '));
  return total-faltan.length;
}

export function plan(s,actual,mod){
  const revision=sha(s),activa=revision===POST;
  ok(activa||revision===PRE,'Se esperaba M2.2c o M2.3a íntegra. Revisión encontrada '+revision);
  const otro=structuredClone(actual);
  for(const [id,a,b] of citas){
    const e=otro.filas.evidencias.find(x=>x.id===id);
    ok(e?.gr_ancla===(activa?b:a),'Cita inesperada en '+id);
    e.gr_ancla=activa?a:b;
  }
  for(const [n,id,ev,a,b] of usos){
    const m=otro.documento.catalogo.nucleos.find(x=>x.id===n)?.manifestaciones.find(x=>x.id===id);
    ok(m?.evidencia===ev&&m.ancla===(activa?b:a),'Uso inesperado en '+n+'/'+id);
    m.ancla=activa?a:b;
  }
  const [antes,despues]=activa?[otro,actual]:[actual,otro];
  const reconstruir=({documento,filas},i)=>{
    ok(sha(documento)===firmas[i][0]&&sha(filas)===firmas[i][1],'Diferencias en el documento o en las tablas de M2.2c');
    const copia={...s,m1:proyectar(documento,filas,s.tags.unidades)};
    ok(sha(copia)===(i?POST:PRE),'Revisión lógica inesperada al reconstruir el catálogo');
    return copia;
  };
  const pre=reconstruir(antes,0),post=reconstruir(despues,1);
  const lectura={txt:s.textRaw,tags:s.tags};
  const desde=validar(pre.m1.catalogo,lectura,mod,false);
  const hasta=validar(post.m1.catalogo,lectura,mod);
  return {activa,revision,antes,despues,pre,post,desde,hasta};
}
