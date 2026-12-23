import {sha,exige as ok} from '../m22b/evidencias.mjs';
import {FIRMA} from './firmas.mjs';
import {validarLectura} from './lector.mjs';
import {usos} from '../m23a/cambios.mjs';
const limpio=t=>t.replace(/\[\d+\]|\b\d{4}[ab]\b/g,' ').replace(/\s+/g,' ').trim();

export function validar(cat,lectura,mod){
  ok(sha(cat.nucleos)===FIRMA,'El catálogo difiere de M2.3c.2');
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
      if(usos.some(([nu,u])=>nu===n.id&&u===m.id)){
        const gr=mod.passageText(book,lib.passages[e.subunidad],'gr');
        ok(e.gr_ancla.includes(m.ancla)&&unica(gr,m.ancla),'Ancla revisada ambigua en '+id);
      }
      total++;if(m.expreso)expresas++;if(m.sentido!=null)asignadas++;
    }
  }
  ok(evidencias===65&&subs.size===47&&parrafos.size===20,'Cambió la cobertura de las evidencias');
  ok(total===72&&expresas===67&&asignadas===47&&relaciones===38,'Cambió el inventario de manifestaciones');
  ok(sha(faltan)===sha([]),'Desajustes de anclas inesperados · '+faltan.join(', '));
  const usosAlma=cat.nucleos.flatMap(n=>n.manifestaciones).filter(m=>m.concepto==='estatico:psuche');
  for(const [sentido,cantidad] of [['actividad',6],['bienes',3],['vida',1],['razon',4],[null,2]])
    ok(usosAlma.filter(m=>m.sentido===sentido&&m.expreso).length===cantidad,'Inventario de ψυχή · '+sentido);
  const n17=cat.nucleos.find(n=>n.id==='n17');
  const premisa=n17.evidencias.findIndex(e=>e.subunidad==='1102a7-12');
  ok(n17.evidencias.length===5&&premisa>=0&&!n17.manifestaciones.some(m=>m.evidencia===premisa),'Premisa política de n17');
  const compartida=cat.nucleos.filter(n=>n.evidencias.some(e=>e.subunidad==='1099b25-27'));
  ok(compartida.map(n=>n.id).join(',')==='n04,n10','Revisá la evidencia compartida del §36');
  ok(lectura.tags.unidades.flatMap(u=>u.subunidades).filter(u=>u.id==='1102b18-21'&&u.conceptos_clave.includes('tendencia')).length===1,'Falta tendencia en §50');
  return total-faltan.length;
}

