// Ágora · EN I · M2.2a. La edición castellana y la griega permanecen intactas.
import {createHash} from 'node:crypto';
export const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x),'utf8').digest('hex');
export function exige(cond,mensaje){if(!cond)throw Error(mensaje)}
export const PRE='3b3e9d8acb97ae6f14996f19b2e252cac6797231629663885d1c8f264a059c86';
export const POST='c8ec0c66289db5574c2e0de3e1d0f5ff5dadce30ddd92b0b89b45238e0cf248b';
export const TEXTO='aed308d1396fcf6ab75ae7c82d5ca82b8e4a9f3ed6dd669bc17d5c42166f0e93';
export const casos=[
  {id:'1101a6-8',cap:10,p:40,es:'Y si esto es así, jamás será desgraciado',gr:'εἰ δ᾽ οὕτως, ἄθλιος μὲν οὐδέποτε',anterior:'εἰ δ᾽ οὕτως'},
  {id:'1101a19-21',cap:10,p:41,es:'Y si esto es así, llamaremos bienaventurados',gr:'εἰ δ᾽ οὕτω, μακαρίους ἐροῦμεν',anterior:'εἰ δ᾽ οὕτω'},
  {id:'1102a18-23',cap:13,p:47,es:'Y si esto es así, es evidente que el político',gr:'εἰ δὲ ταῦθ᾽ οὕτως',anterior:'εἰ δὲ ταῦθ᾽ οὕτως'}
];
const buscar=tags=>Object.fromEntries(tags.unidades.flatMap(u=>u.subunidades.map(t=>[t.id,t])));
export function ediciones(s){
  const revision=sha(s);
  exige(revision===PRE||revision===POST,'La revisión no corresponde a M2.1 ni M2.2a. Se conserva. '+revision);
  const activa=revision===POST, otra=structuredClone(s), subs=buscar(otra.tags);
  for(const x of casos){
    const t=subs[x.id];
    t.es_ancla.inicio=activa?'Y si esto es así':x.es;
    t.gr_ancla.inicio=activa?x.anterior:x.gr;
  }
  otra.m1.baseEditada=sha({...otra,m1:undefined});
  exige(sha(otra)===(activa?PRE:POST),'La proyección no reproduce la edición de referencia');
  return {activa,antes:activa?otra:s,despues:activa?s:otra};
}
export function lector(lectura,mod){
  const {txt,tags}=lectura;
  exige(sha(txt)===TEXTO,'El texto bilingüe no corresponde a la revisión de referencia');
  const book=mod.parseBook(txt);
  const SUB=buscar(tags);
  const lib=mod.buildLibrary([book],{repo:{libroTagueado:()=>book.id},SUB});
  return {book,SUB,lib};
}
export function validarLectura(lectura,mod){
  const {lib,book,SUB}=lector(lectura,mod);
  const ps=book.chapters.flatMap(c=>c.paragraphs);
  const norm=t=>mod.normalizeWithOffsets(t).value;
  const fichas=Object.values(lib.passages);
  exige(Object.keys(SUB).length===175&&fichas.length===175&&lib.issues.length===0,'Se esperaba resolver las 175 subunidades');
  for(const t of fichas){
    for(const l of ['es','gr'])exige(t[l].length&&t[l].every(r=>r.end>r.start),'Rango vacío en '+t.id);
  }
  for(const x of casos){
    const t=lib.passages[x.id];
    for(const l of ['es','gr']){
      const a=SUB[x.id][l+'_ancla'], inicio=norm(a.inicio);
      exige(a.inicio===x[l]&&ps.reduce((n,p)=>n+norm(p[l]).split(inicio).length-1,0)===1,'Inicio ambiguo '+x.id+' '+l);
      exige(t.chapter===x.cap&&t[l].length===1&&t[l][0].paragraph===x.p,'Párrafo incorrecto '+x.id);
      const v=norm(mod.passageText(book,t,l));
      exige(v.startsWith(inicio)&&v.endsWith(norm(a.fin)),'Extremos incorrectos en '+x.id+' '+l);
    }
  }
  return {lib,book};
}
export function comparar(antes,despues,mod,tag){
  const anterior=lector({txt:antes.textRaw,tags:antes.tags},mod).lib;
  const final=validarLectura({txt:despues.textRaw,tags:despues.tags},mod);
  exige(anterior.issues.length===3&&casos.every(x=>anterior.issues.some(a=>a.id===x.id)),'Avisos de partida inesperados');
  for(const [k,v] of Object.entries(final.lib.passages)){
    if(!casos.some(x=>x.id===k))exige(sha(v)===sha(anterior.passages[k]),'Cambió un pasaje ajeno a la revisión: '+k);
  }
  const t=tag.build({txt:despues.textRaw,tags:structuredClone(despues.tags),estatico:structuredClone(despues.estatico),
    funcional:structuredClone(despues.funcional),refs:despues.refsIndex,graphIndex:despues.graphIndex});
  for(const x of casos){
    const sub=t.SUB[x.id];
    exige(!sub.anclas_rotas.length&&sub.pars.length===1&&sub.pars[0]===x.p,'El índice de tagueo difiere en '+x.id);
    for(const l of ['es','gr']){
      const v=mod.passageText(final.book,final.lib.passages[x.id],l);
      const normal=z=>mod.normalizeWithOffsets(z).value;
      exige(normal(sub[l+'_txt'])===normal(v),'Los lectores no coinciden en '+x.id+' '+l);
    }
  }
}
export function validarGrafo(g,tree,lectura,mod){
  const {lib,book}=validarLectura(lectura,mod);
  exige(g.revision===POST&&g.textHash===TEXTO&&g.issues.length===0,'Revisión o avisos inesperados en Playground');
  for(const x of casos){
    const key='subunidad:'+x.id,n=g.nodes.get(key),t=tree.data.D[key];
    const aristas=[...g.edges.values()].filter(a=>a.from===key&&a.type==='EN_PARRAFO');
    exige(aristas.length===1&&aristas[0].to==='parrafo:'+x.p,'Vínculo de párrafo en '+x.id);
    exige(t.p===x.p,'Árboles enlaza otro párrafo en '+x.id);
    for(const l of ['es','gr']){
      const pasaje=mod.passageText(book,lib.passages[x.id],l);
      const rango=tree.data.P[x.p][l].slice(...t[l]);
      exige(n.props[l]===pasaje&&mod.normalizeWithOffsets(rango).value===mod.normalizeWithOffsets(pasaje).value,'Texto distinto en el grafo o Árboles '+x.id+' '+l);
    }
  }
  exige(g.nodes.size===2486&&g.edges.size===6545,'Recuento distinto en el grafo: '+g.nodes.size+' / '+g.edges.size);
  exige(g.nodes.get('enigma:vida.actividad.divina')?.props.estado==='abierto'&&g.nodes.get('enigma:duracion.bondad')?.props.estado==='abierto','Revisá los enigmas del §27');
  for(const id of ['excelencia','cumplimiento'])exige(g.nodes.has('sentido:estatico:teleios:'+id),'Falta un sentido de τέλειος');
  const psuche=Object.values(tree.terms.X).filter(x=>x.base==='concepto:estatico:psuche');
  exige(psuche.filter(x=>x.kind==='Sentido'&&x.draft).length===4&&psuche.filter(x=>x.kind==='Manifestación').length===9,'Revisá las propuestas de ψυχή');
}
