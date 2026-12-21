// Ágora · M2.2b. Reutilizamos el lector y las garantías de M2.2a.
import {POST as PRE,sha,exige,TEXTO,validarLectura} from '../m22a/anclas.mjs';
export {PRE,sha,exige,TEXTO};
export const POST='7b420f818c9afb99b72bf53185060d67a9e749e633752d450fc9d24122df89f0';
const FIRMA='e3608d775fd1946a6fd69f9ee24b80200028afb42f27ca7c8f04d86baeb3efc1';
const breve='τὸ δ᾽ ἐπιθυμητικὸν καὶ ὅλως ὀρεκτικὸν μετέχει πως';
export const cambios=[
  ['n03',0,'subunidad','1098a8-12','1098a7-8'],
  ['n15',1,'subunidad','1094b10-11','1094b7-10'],
  ['n16',1,'subunidad','1102b31-33','1102b33-1103a1'],
  ['n16',2,'subunidad','1102b31-33','1102b33-1103a1'],
  ['n16',0,'gr_ancla',breve,breve+', ᾗ κατήκοόν ἐστιν αὐτοῦ καὶ πειθαρχικόν']
];
export function plan(s,mod){
  const revision=sha(s), activa=revision===POST;
  exige(activa||revision===PRE,'Se esperaba M2.2a o M2.2b. Revisión encontrada '+revision);
  const otra=structuredClone(s);
  for(const [id,i,campo,a,b] of cambios){
    const e=otra.m1.catalogo.nucleos.find(n=>n.id===id).evidencias[i];
    exige(e[campo]===(activa?b:a),'Valor de partida inesperado en '+id);
    e[campo]=activa?a:b;
  }
  exige(sha(otra)===(activa?PRE:POST),'La edición calculada difiere de la referencia');
  const antes=activa?otra:s, despues=activa?s:otra;
  const lectura={txt:s.textRaw,tags:s.tags};
  comprobarCitas(antes.m1.catalogo,lectura,mod,false);
  comprobarCitas(despues.m1.catalogo,lectura,mod,true);
  return {antes,despues,activa};
}
export function comprobarCitas(cat,lectura,mod,final=true){
  if(final)exige(sha(cat.nucleos)===FIRMA,'Núcleos, evidencias o manifestaciones distintos de M2.2b');
  const {book,lib}=validarLectura(lectura,mod);
  const norm=t=>mod.normalizeWithOffsets(t).value;
  const fallas=[];
  let total=0;
  for(const n of cat.nucleos){
    for(const [i,e] of n.evidencias.entries()){
      const p=lib.passages[e.subunidad],k=n.id+':'+i;
      exige(p&&e.obra==='EN'&&e.libro===1&&norm(e.gr_ancla),'Evidencia incompleta '+k);
      const gr=mod.passageText(book,p,'gr');
      const cita=norm(e.gr_ancla);
      const aciertos=norm(gr).split(cita).length-1;
      if(!aciertos||!p.gr.some(r=>r.paragraph===e.parrafo_local))fallas.push(k);
      if(final&&cambios.some(([id,j])=>id===n.id&&i===j)){
        exige(aciertos===1&&gr.includes(e.gr_ancla)&&p.gr.length===1,'Cita literal ausente o ambigua en '+k);
      }
      total++;
    }
  }
  const previstas=final?[]:cambios.slice(0,4).map(([id,i])=>id+':'+i);
  exige(total===49&&sha(fallas)===sha(previstas),'Revisá las referencias griegas. Desajustes: '+fallas.join(', '));
}
export function comprobarVinculos(g,tree,cat){
  const X=tree.terms.X;
  const adj=new Map();
  for(const {from,type,to} of g.edges.values()){
    const k=from+'|'+type;
    if(!adj.has(k))adj.set(k,[]);
    adj.get(k).push(to);
  }
  function unico(from,type,to){
    const xs=adj.get(from+'|'+type)||[];
    exige(xs.length===1&&xs[0]===to,'Vínculo inesperado en '+from+' '+type);
  }
  for(const n of cat.nucleos){
    const nuc='nucleo:'+n.id;
    const refs=[...new Set(n.evidencias.map(e=>'subunidad:'+e.subunidad))].sort();
    exige(sha([...tree.terms.args.nuclei[nuc].refs].sort())===sha(refs),'Pasajes distintos en '+nuc);
    for(const [i,e] of n.evidencias.entries()){
      const k='evidencia:'+n.id+':'+i, p=g.nodes.get(k)?.props,t=X[k],sub='subunidad:'+e.subunidad;
      exige(p?.gr_ancla===e.gr_ancla&&p.subunidad===e.subunidad,'Evidencia desactualizada en Playground '+k);
      unico(k,'LOCALIZADO_EN',sub);
      unico(k,'ANCLADA_EN','parrafo:'+e.parrafo_local);
      const destinos=t?.links.filter(x=>x.k.startsWith('subunidad:'));
      exige(t?.ref===e.subunidad&&t.title.includes(e.subunidad)&&t.desc.startsWith(e.gr_ancla)
        &&destinos.length===1&&destinos[0].k===sub,'Referencia de Árboles desactualizada '+k);
    }
    for(const m of n.manifestaciones){
      const k='manifestacion:'+n.id+':'+m.id,ev='evidencia:'+n.id+':'+m.evidencia;
      unico(k,'FUNDAMENTADO_EN',ev);
      exige(X[k]?.ref===X[ev].ref&&X[k].links.some(l=>l.k===ev),'Referencia de manifestación incorrecta '+k);
    }
  }
}
