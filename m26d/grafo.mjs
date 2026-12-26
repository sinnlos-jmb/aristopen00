import {ed,sub,fin as pasajeFin} from '../m23f/plan.mjs';
import {ed as actual,lex,faq,ocurrencia,relacion,sub as sitio} from '../m23g/plan.mjs';
import {ed as finalEd,sint,oc,rel,razon,candidato,eje as tiempo} from '../m23h/plan.mjs';
import * as i from '../m23i/plan.mjs';
import * as j from '../m23j/plan.mjs';
import * as kk from '../m23k/plan.mjs';
import * as L from '../m23l/plan.mjs';
import * as M from '../m23m/plan.mjs';
import * as N from '../m23n/plan.mjs';
import * as O from '../m23o/plan.mjs';
import {cita,ed as previa} from '../m23e/plan.mjs';
import {join,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFile} from 'node:fs/promises';
import {sha,exige,comprobarVinculos} from '../m22b/evidencias.mjs';
export async function comprobarApp(dir,peticion,s,arbol){
  const POST=sha(s),TEXTO=sha(s.textRaw);
  const original=globalThis.fetch;
  const mod=ruta=>import(pathToFileURL(join(dir,'js',ruta)).href);
  try{
    globalThis.fetch=peticion;
    const json=async ruta=>(await peticion(ruta)).json();
    const lectura=await json('/api/labo/lectura');
    const txt=await (await peticion('/api/texto/EN_libro1_v8.txt')).text();
    const bundle=await json('/api/contenido');
    exige(lectura.revision===POST&&lectura.sha256_texto===TEXTO&&lectura.txt===txt,'Revisión o texto inesperados');
    exige(sha(lectura.funcional)===sha(bundle.funcional)&&sha(lectura.tags)===sha(bundle.tags)&&sha(lectura.estatico)===sha(bundle.estatico),'Contenido y lectura no están sincronizados');
    const cat=await json('/lab/n1u1935e-nucleos-semanticos.json');
    const contar=k=>cat.nucleos.reduce((n,x)=>n+x[k].length,0);
    exige(cat.revision_catalogo===POST&&cat.nucleos.length===17&&contar('manifestaciones')===77&&contar('evidencias')===87,'Catálogo de núcleos incompatible');
    const {buildStore}=await mod('store.js');
    const {loadFreeGraph}=await mod('views/labFreePlaygroundView.js');
    const {prepareTreeData}=arbol??await mod('lab/argumentTreeData.js');
    const g=await loadFreeGraph(buildStore(bundle.tags,bundle),AbortSignal.timeout(60000));
    const tree=prepareTreeData(g,await json('/lab/arboles-lectura.json'));
    const lector=await mod('reader/text.js');
    exige(sha(cat.nucleos)===sha(s.m1.catalogo.nucleos)&&sha(lectura.tags)===sha(s.tags),'El lector o el catálogo difieren de la proyección');
    exige(sha(cat.horizontes_abiertos)===sha(s.m1.catalogo.horizontes_abiertos),'El catálogo no refleja el piloto');
    validarPiloto(g,tree);
    comprobarVinculos(g,tree,cat);
    verificarUsos(g,tree,cat);
    exige([7,8].every(i=>g.nodes.has("nota:parrafo:27:"+i)),"Faltan las notas del §27");
    validarGrafo(g,tree,lectura,lector,POST,TEXTO);
    return {nodos:g.nodes.size,aristas:g.edges.size};
  }finally{globalThis.fetch=original}
}

export async function simularApp(dir,s,bundle,svc,edicion,arbol){
  const d=await svc.crearServicioCorpus({leer:async()=>s}).obtener();
  exige(d.sourceHash===sha(s),'El servicio no reproduce M2.6d');
  const rutas=new Map();
  for(const nombre of edicion.recursos)rutas.set('/lab/'+nombre,await edicion.recursoM1(nombre,d,dir));
  rutas.set('/api/labo/lectura',{...d.lectura,revision:d.sourceHash,sha256_texto:sha(s.textRaw)});
  rutas.set('/api/contenido',{...bundle,tags:s.tags,estatico:s.estatico,funcional:s.funcional});
  return comprobarApp(dir,async ruta=>{
    if(ruta==='/api/texto/EN_libro1_v8.txt')return new Response(s.textRaw);
    if(rutas.has(ruta))return Response.json(rutas.get(ruta));
    const path=resolve(dir,'.'+ruta);
    exige(path.startsWith(resolve(dir)+sep),'Recurso fuera de public');
    return new Response(await readFile(path));
  },s,arbol);
}
function validarGrafo(g,tree,lectura,mod,POST,TEXTO){
  const {lib,book}=EP.validarLectura({textRaw:lectura.txt,tags:lectura.tags},mod);
  const casos=[{id:'1094a18-22',p:3},{id:'1098b7-8',p:29},{id:'1098a12-16',p:27},...JS.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...R.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...R.ed.cambios,...Q.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...EP.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...O.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...N.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...M.editables.map(id=>({id,p:23})),...[...L.editables,L.puente].map(id=>({id,p:22})),...kk.editables.map(id=>({id,p:10})),...j.ed.ocurrencias.map(o=>({id:o.s,p:o.p})),...i.ed.cambios,...finalEd.ocurrencias.map(o=>({id:o.subunidad,p:o.parrafo})),{id:"1100a27-30",p:38},{id:"1101a19-21",p:41},...actual.ocurrencias.map(o=>({id:o.subunidad,p:o.parrafo})),{id:sub,p:12},{id:pasajeFin,p:23},{id:'1094b7-10',p:4},{id:'1099b20-24',p:36}];
  const aristas=[...g.edges.values()];
  const enlace=(a,t,b)=>aristas.some(e=>e.from===a&&e.type===t&&e.to===b);
  for(const h of ed.interrogantes){
    const k='horizonte:'+h.id;
    exige(g.nodes.get(k)?.props.pregunta===h.pregunta&&g.nodes.get(k).props.estado==='pendiente'&&enlace('nucleo:n06','ABRE_PREGUNTA',k)&&h.vinculos.every(a=>enlace(k,a.startsWith('subunidad:')?'SE_APOYA_EN':'REMITE_A',a)),'Pregunta incompleta '+k);
  }
  exige(enlace('concepto:estatico:phusis','PROPONE_SENTIDO','propuesta:estatico:phusis:orientacion_excelencia'),'Falta candidato de φύσις');
  exige(!g.nodes.has('sentido:estatico:phusis:orientacion_excelencia'),'Candidato convertido en sentido');
  exige(g.nodes.get('manifestacion:n10:posibilidad')?.props.expreso===false&&g.nodes.get('manifestacion:n10:naturaleza')?.props.sentido===null,'La interpretación perdió su carácter abierto');
  exige(lectura.txt.includes(ed.castellano)&&lectura.txt.includes('el mejor estado posible (κάλλιστα)'),'Revisar §12 o §36');
  const k='horizonte:h_preservar_bien',eje=tree.data.sections['Felicidad y tiempo'],d=tree.data.D;
  exige(eje.filter(id=>id===k).length===1&&eje.includes('enigma:duracion.bondad')&&d[k].links.includes('subunidad:1094b7-10')&&d[k].links.includes('enigma:duracion.bondad')&&d[k].links.every(id=>d[id])&&d['nucleo:n15'].links.includes(k),'Eje incompleto en Árboles');
  exige(d['subunidad:'+sub].desc===ed.intro&&ed.citas.every((c,i)=>g.nodes.get('evidencia:n06:'+(i+3))?.props.gr_ancla===c),'Revisar las evidencias de I.5');
  exige(d['subunidad:1094b7-10'].desc===previa.intro&&g.nodes.get('evidencia:n15:0')?.props.gr_ancla===cita&&g.nodes.get('evidencia:n15:1')?.props.gr_ancla.includes('θειότερον'),'Revisar las dos evidencias de n15');
  exige(previa.interrogantes.every(h=>d['nucleo:n15'].more.includes(h.pregunta)),'Preguntas de n15 incompletas');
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
  const items=tree.terms.X;
  exige(ed.interrogantes.every(h=>d['nucleo:n06'].more.includes(h.pregunta))&&d['nucleo:n06'].reto.respuesta===ed.interrogantes[1].respuesta,'Preguntas de n06 incompletas');
  for(const {id,indice,lex,formulacion} of ed.proposiciones){
    const p='prop.n06.'+id,o='oc.n06.'+id,v='evidencia:n06:'+indice,l=ed.lexemas[lex],pasaje='subunidad:'+(indice===4?sub:pasajeFin);
    exige(items[p]?.title===formulacion&&items[o]?.title===l.forma&&items[o].prop===p&&items[o].pasaje===pasaje&&items[l.id]?.title===l.lema&&
      items[l.id].links.some(e=>e.k===o)&&tree.terms.args.propositions[p].refs.includes(pasaje),'Revisar Árboles '+p);
    exige(enlace(p,'FUNDAMENTADO_EN',v)&&enlace(o,'FUNDAMENTADO_EN',v)&&enlace(p,'PREDICADO',o)&&enlace(o,'TIENE_LEXEMA',l.id)&&
      enlace(p,'USA_LEXEMA',l.id)&&enlace('nucleo:n06','REMITE_A_PROPOSICION',p),'Faltan enlaces '+p);
  }
  verificarExteriores(g,tree,mod);
  verificarFinal(g,tree,mod,lectura.txt);
  verificarLogos(g,tree,mod,lectura.txt);
  verificarAmistad(g,tree,mod,lectura.txt);
  verificarMuchos(g,tree,mod,lectura.txt);
  verificarCaminos(g,tree,mod,lectura.txt);
  verificarFines(g,tree,mod,lectura.txt);
  verificarPrudencia(g,tree,mod);
  verificarDecision(g,tree,mod,lectura.txt);verificarFuncion(g,tree,mod,lectura.txt);
  verificarFormacion(g,tree,mod,lectura.txt);
  verificarHonor(g,tree,mod,lectura.txt);
  verificarJuicio(g,tree,mod,lectura.txt);
  exige(g.nodes.get('enigma:vida.actividad.divina')?.props.estado==='abierto'&&g.nodes.get('enigma:duracion.bondad')?.props.estado==='abierto','Revisá los enigmas del §27');
  for(const id of ['excelencia','cumplimiento'])exige(g.nodes.has('sentido:estatico:teleios:'+id),'Falta un sentido de τέλειος');
  const X=tree.terms.X,uso='manifestacion:n04:actividad',fin='sentido:estatico:energeia_actividad:fin';
  exige(!X[uso].links.some(e=>e.k===fin)&&!X[fin].links.some(e=>e.k===uso)&&!X[fin].tags.some(e=>e.k==='parrafo:27'),'Sentido residual en Árboles');
  const inicial='manifestacion:n01:actividad',base=X[inicial].base;
  exige(!X[inicial].links.some(t=>t.k===fin)&&!X[fin].links.some(t=>t.k===inicial)&&
    !X[fin].tags.some(t=>['parrafo:1','parrafo:2'].includes(t.k))&&X[base].links.filter(t=>t.k===inicial).length===1,'Sentido residual en n01');
  exige(['actividad','obra'].every(m=>enlace('manifestacion:n01:'+m,'RELACION_CONTEXTUAL','manifestacion:n01:fin')),'Actividad y obra como fines');
  exige(['parrafo:1','parrafo:2'].every(id=>!enlace(id,'TAG_SENTIDO',fin)),'Etiqueta residual en I.1');
  const nota=[...g.nodes.values()].find(t=>t.label==='Nota'&&t.props.texto===cierre24.regla);
  exige(nota&&enlace('horizonte:h_obrar_virtuoso','REMITE_A',nota.key),'Nota de formación sin interrogante');
  exige(g.nodes.get('tradicion:principio_mitad')?.props.nota===cierre24.proverbio,'Falta el paralelo de Leyes VI');
  exige(d['nucleo:n15'].desc.includes('alcanzarlo y preservarlo')&&g.nodes.get('nucleo:n15').props.formulacion===d['nucleo:n15'].desc,'Síntesis de n15');
  exige(X[X[uso].base].links.filter(e=>e.k===uso).length===1,'Revisá los usos de ἐνέργεια');
  exige(![...g.edges.values()].some(a=>[a.from,a.to].includes(fin)&&[a.from,a.to].includes('parrafo:27')),'Etiqueta residual en el §27');
  exige(sha(lectura.funcional)==='46a613503d7e624c78f648bd6f5d454b10e8bc29b5b4d228cb0043427bbcde7d','Cambio en la red funcional');
  const ids=[...g.edges.values()].filter(e=>e.to==='nucleo:n17'&&e.type==='REMITE_A_NUCLEO').map(e=>e.from);
  for(const faq of ['faq.paideia.ciudad','faq.psuche.partes','faq.politike.arquitectonica']){
    exige(ids.includes('faq:'+faq)&&tree.data.D['faq:'+faq]?.links.includes('nucleo:n17'),'Enlace a n17 ausente en '+faq+' · '+ids.join(','));
  }
  exige(!Object.keys(X).some(k=>/^(evidencia|manifestacion):psuche:/.test(k)),'Quedan borradores de ψυχή');
  exige(X['sentido:estatico:tendencia:horme'].links.some(l=>l.k==='subunidad:1102b18-21'),'Ancla incorrecta de ὁρμή');
  const psuche=Object.values(tree.terms.X).filter(x=>x.base==='concepto:estatico:psuche');
  exige(psuche.filter(x=>x.kind==='Sentido'&&!x.draft).length===4&&psuche.filter(x=>x.kind==='Manifestación').length===16,'Revisá las propuestas de ψυχή');
}

function verificarUsos(g,tree,cat){
  const salidas=new Map();
  for(const {from,to,type} of g.edges.values()){
    if(!from.startsWith('manifestacion:'))continue;
    const key=from+'|'+type;
    if(!salidas.has(key))salidas.set(key,[]);
    salidas.get(key).push(to);
  }
  for(const n of cat.nucleos)for(const m of n.manifestaciones){
    const k='manifestacion:'+n.id+':'+m.id,props=g.nodes.get(k)?.props;
    exige(props?.ancla===m.ancla&&props.expreso===m.expreso&&props.sentido===m.sentido,'Uso distinto en Playground '+k);
    exige(tree.terms.X[k]?.title===m.ancla,'Título desactualizado en Árboles '+k);
    if(m.concepto==='estatico:psuche'){
      const b='sentido:'+m.concepto+':'+m.sentido;
      const r=tree.terms.X[m.sentido?b:'concepto:'+m.concepto];
      exige(!r.draft&&r.links.some(l=>l.k===k),'Vínculo de ψυχή en Árboles '+k);
    }
    const esperados=m.sentido==null?[]:['sentido:'+m.concepto+':'+m.sentido];
    exige(sha(salidas.get(k+'|TIENE_SENTIDO')||[])===sha(esperados),'Sentido distinto en '+k);
    exige(sha(salidas.get(k+'|MANIFIESTA')||[])===sha(['concepto:'+m.concepto]),'Concepto distinto en '+k);
    const vecinos=n.relaciones.filter(r=>r.de===m.id).map(r=>'manifestacion:'+n.id+':'+r.a);
    exige(sha((salidas.get(k+'|RELACION_CONTEXTUAL')||[]).sort())===sha(vecinos.sort()),'Relaciones distintas en '+k);
  }
}


export function verificarExteriores(g,tree,mod){
 const {X}=tree.terms,{D}=tree.data,n='nucleo:n08';
 const props=k=>g.nodes.get(k)?.props;
 const aristas=[...g.edges.values()];
 const uno=(a,t,b)=>aristas.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const norm=s=>mod.normalizeWithOffsets(s).value;
 exige(props(lex)?.lema===actual.lema&&X[lex]?.title===actual.lema&&D[n].lemaExterior===lex&&uno(n,'USA_LEXEMA',lex),'Falta προσδέομαι');
 exige(X[lex].links.filter(t=>X[t.k]?.kind==='Ocurrencia').length===4,'Ocurrencias repetidas o ausentes en Árboles');
 for(const o of actual.ocurrencias){
  const k=ocurrencia(o.id),s='subunidad:'+o.subunidad,p=props(k);
  exige(p?.forma===o.forma&&p.parrafo===o.parrafo&&norm(p.contexto)===norm(o.ancla)&&norm(props(s).gr).includes(norm(p.contexto)),'Verificar la cita de '+k);
  exige(uno(k,'TIENE_LEXEMA',lex)&&uno(k,'LOCALIZADO_EN',s)&&X[k]?.pasaje===s&&X[k].context===p.contexto&&D[n].links.includes(s)&&X[lex].links.some(e=>e.k===k),'Recorrido incompleto '+k);
  if(o.evidencia!=null)exige(uno(k,'FUNDAMENTADO_EN','evidencia:n08:'+o.evidencia),'Evidencia ausente '+k);
 }
 for(const [i,ancla] of actual.citas.entries()){
  const ev='evidencia:n08:'+(3+i);
  exige(uno(n,'FUNDAMENTADO_EN',ev)&&norm(props(ev).gr_ancla)===norm(ancla),'Cita ausente '+ev);
 }
 for(const h of actual.interrogantes){
  const k='horizonte:'+h.id,p=props(k);
  exige(p?.desde==='n08'&&p.estado==='pendiente'&&p.voz==='nuestra'&&p.pregunta===h.pregunta&&p.hipotesis===h.hipotesis&&uno(n,'ABRE_PREGUNTA',k)&&h.vinculos.every(a=>uno(k,relacion(a),a))&&D[n].more.includes(h.pregunta),'Revisar pregunta '+k);
 }
 const id='faq:'+faq,f=props(id),s='subunidad:'+sitio;
 exige(f?.respuesta.some(a=>a.t===actual.respuesta)&&f.firmas.some(a=>a.context===actual.contexto)&&uno(id,'REMITE_A_NUCLEO',n),'FAQ de bienes exteriores desactualizada');
 exige(props(s)?.lectura_exteriores==='abierta'&&props(s).es.includes('Es claro (φαίνεται)')&&D[n].more.includes(actual.distincion),'Revisar §34');
 const notas=aristas.filter(a=>a.from===s&&a.type==='TIENE_NOTA').map(a=>props(a.to).texto);
 exige(notas.some(t=>t.includes(actual.nota))&&notas.some(t=>t.includes(actual.traduccion)),'Notas de I.8 §34 incompletas');
}

export function verificarFinal(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,n='nucleo:n09',edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.type===t&&e.to===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const hay=(a,b)=>X[a]?.links.some(v=>v.k===b);
 exige(uno('nucleo:n08','CONTINUA_CON',n)&&D[n].links.includes('nucleo:n08'),'Falta la transición entre n08 y n09');
 exige(uno(sint,'USA_LEXEMA','lex.grc.logos')&&X[sint]?.kind==='Sintagma'&&D[n].sintagmaFinal===sint,'Sintagma incompleto');
 exige(uno('concepto:estatico:logos','PROPONE_SENTIDO',candidato)&&props(candidato)?.estado==='propuesto'&&
   X[candidato]?.kind==='Sentido propuesto'&&!g.nodes.has(candidato.replace('propuesta:','sentido:')),'Revisar el carácter provisional del sentido');
 exige(edges.filter(e=>e.from===sint&&e.type==='CONTIENE_OCURRENCIA').length===4,'Se esperaban cuatro ocurrencias');
 for(const o of finalEd.ocurrencias){
  const k=oc(o.id),s='subunidad:'+o.subunidad,p=props(k);
  exige(p?.forma===finalEd.sintagma&&norm(p.contexto)===norm(o.ancla)&&norm(props(s).gr).includes(norm(p.contexto))&&
    uno(sint,'CONTIENE_OCURRENCIA',k)&&uno(k,'LOCALIZADO_EN',s)&&hay(sint,k)&&X[k].pasaje===s,'Revisar '+k);
  if(o.evidencia==null)exige(uno(k,'TIENE_SENTIDO',razon)&&hay(k,razon),'Falta razón en '+k);
  else exige(uno(k,'REMITE_A',candidato)&&hay(k,candidato)&&!edges.some(e=>e.from===k&&e.type==='TIENE_SENTIDO')&&
    uno(k,'FUNDAMENTADO_EN','evidencia:n09:'+o.evidencia),'Revisar uso abierto '+k);
 }
 exige(uno(oc('actividad'),'REUTILIZA_MANIFESTACION','manifestacion:n02:razon'),'Se perdió el enlace del §27');
 for(const [i,c] of finalEd.cambios.entries()){
  const v='evidencia:n09:'+(5+i);
  exige(txt.split(c.despues).length===2&&!txt.includes(c.antes)&&norm(props(v).gr_ancla)===norm(c.cita),'Revisar texto del §'+c.parrafo);
  exige(['1100a5-8','1100a8-9'].every(id=>uno(v,'REMITE_A','subunidad:'+id)),'Enlace a Príamo ausente en '+v);
  exige(edges.some(e=>e.from==='parrafo:'+c.parrafo&&e.type==='TIENE_NOTA'&&props(e.to).texto===c.nota),'Falta nota de §'+c.parrafo);
 }
 for(const pregunta of finalEd.interrogantes){
  const k='horizonte:'+pregunta.id,p=props(k);
  exige(p?.pregunta===pregunta.pregunta&&p.voz==='nuestra'&&p.estado==='pendiente'&&uno(n,'ABRE_PREGUNTA',k)&&
   pregunta.vinculos.every(a=>uno(k,rel(a),a))&&sections[tiempo].filter(t=>t===k).length===1&&
   D[k]?.desc===pregunta.pregunta&&D[k].links.every(a=>D[a])&&D[n].links.includes(k),'Pregunta incompleta '+k);
 }
}

export function verificarLogos(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const n12='nucleo:n12',n16='nucleo:n16';
 exige(D[n12].desc===i.ed.formulacion&&props(n12).formulacion===i.ed.formulacion,'Revisar la formulación de n12');
 exige(uno(n12,'CONTINUA_CON',n16)&&D[n12].links.includes(n16)&&D[n16].links.includes(n12),'Falta el enlace de n12 y n16');
 for(const c of i.ed.cambios){
  const k='subunidad:'+c.id;
  exige(txt.split(c.es).length===2&&norm(props(k).es)===norm(c.es)&&(!c.intro||D[k].desc===c.intro),'Revisar §'+c.p+' en '+c.id);
 }
 for(const nota of i.ed.notas)exige(edges.some(e=>e.from==='parrafo:'+nota.p&&e.type==='TIENE_NOTA'&&props(e.to).texto===nota.t),'Falta nota de §'+nota.p);
 for(const [j,id] of i.ed.evidencias.entries()){
  const k='evidencia:n16:'+(7+j),ref='subunidad:'+id;
  exige(props(k)?.gr_ancla===props(ref).gr&&uno(n16,'FUNDAMENTADO_EN',k)&&uno(k,'LOCALIZADO_EN',ref)&&D[n16].links.includes(ref),'Revisar evidencia '+k);
 }
 for(const m of i.ed.modos){
  const k='manifestacion:n12:'+m.m,p=props(k);
  exige(p.modalidad===m.id&&p.orden_I7===m.orden7&&p.orden_I13===m.orden13&&p.sentido==='razon'&&
   uno(k,'TIENE_SENTIDO',i.razon)&&uno(k,'REMITE_A','evidencia:n16:9')&&hay(k,'evidencia:n16:9'),'Revisar modalidad '+m.id);
 }
 exige(X['manifestacion:n12:obediencia'].desc===i.ed.determinacion,'Falta el matiz de disposición');
 for(const o of i.ed.ocurrencias){
  const k=i.oc(o.id),p=props(k),t=i.ed.terminos[o.t],s='subunidad:'+p.subunidad,v='evidencia:'+o.e;
  exige(p.forma===o.forma&&p.contexto===props(v).gr_ancla&&norm(props(s).gr).includes(norm(p.contexto))&&
   uno(k,'LOCALIZADO_EN',s)&&uno(k,'FUNDAMENTADO_EN',v)&&hay(t.id,k)&&hay(k,v)&&X[k].pasaje===s&&
   (t.categoria?uno(k,'TIENE_LEXEMA',t.id):uno(t.id,'CONTIENE_OCURRENCIA',k)),'Ocurrencia incompleta '+k);
  if(o.m)exige(uno(k,'REUTILIZA_MANIFESTACION','manifestacion:'+o.m),'Manifestación ausente '+k);
  if(o.abierta)exige(!edges.some(e=>e.from===k&&e.type==='TIENE_SENTIDO'),'El contraste matemático debe quedar abierto');
  else if(o.t===0)exige(uno(k,'TIENE_SENTIDO',i.razon),'Revisar sentido de '+k);
 }
 for(const h of i.ed.interrogantes){
  const k='horizonte:'+h.id,p=props(k),n='nucleo:'+h.desde;
  exige(p?.pregunta===h.pregunta&&p.voz==='nuestra'&&p.estado==='pendiente'&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,i.rel(a),a))&&sections[i.eje].filter(x=>x===k).length===1&&D[n].links.includes(k)&&
   D[k]?.desc===h.pregunta&&D[k].tenerLogos===i.sint&&D[k].links.every(x=>D[x]),'Revisar pregunta '+k);
  if(h.hipotesis)exige(p.hipotesis===h.hipotesis&&p.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'La hipótesis sobre φύσις debe permanecer abierta');
 }
}

export function verificarAmistad(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const {ed,pasaje,sub,oc}=j;
 exige(txt.split(ed.despues).length===2&&!txt.includes(ed.antes)&&props(pasaje).es.includes('aunque ambos nos sean queridos'),'Revisar castellano del §13');
 const r='rel:'+sub+':0',rk=props(r);
 exige(uno(pasaje,'REGISTRA_RELACION',r)&&rk.cond===ed.cond&&rk.rel==='jerarquia'&&rk.de==='aletheia'&&rk.a==='philia','Revisar prioridad de la verdad');
 exige(D[pasaje].desc===ed.intro&&X[pasaje].desc===ed.intro&&props(pasaje).intro===ed.intro,'Revisar introducción de I.6');
 const notas=edges.filter(e=>e.from==='parrafo:13'&&e.type==='TIENE_NOTA').map(e=>props(e.to).texto);
 exige(notas.includes(ed.nota)&&notas.some(t=>t.endsWith(ed.traduccion))&&!notas.some(t=>/entre dos amigos|siendo amigos ambos/i.test(t)),'Revisar notas del §13');
 for(const t of ed.terminos){
  exige(X[t.id]?.title===t.titulo&&props(t.id)?.titulo===t.titulo,'Falta '+t.titulo);
  if(t.categoria)exige([...g.nodes.values()].filter(n=>n.label==='Lexema'&&n.props.lema?.normalize('NFC')===t.titulo).length===1,'Lema duplicado '+t.titulo);
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),p=props(k),s='subunidad:'+o.s,t=ed.terminos[o.t].id;
  exige(p?.forma===o.forma&&p.parrafo===o.p&&p.subunidad===o.s&&norm(p.contexto)===norm(o.contexto)&&norm(props(s).gr).includes(norm(p.contexto))&&
    uno(k,'LOCALIZADO_EN',s)&&X[k]?.pasaje===s&&hay(k,s)&&hay(t,k)&&hay(k,t)&&
    (o.t?uno(k,'TIENE_LEXEMA',t):uno(t,'CONTIENE_OCURRENCIA',k)),'Revisar ocurrencia '+k);
 }
 for(const [a,b,t] of j.conexiones){
  exige(uno(a,t,b),'Revisar conexión '+a+' / '+b);
  if(X[b])exige(hay(a,b)&&hay(b,a),'Falta recorrido en Árboles desde '+a);
 }
 exige(!edges.some(e=>e.from===oc('sagrado')&&['TIENE_SENTIDO','MANIFIESTA'].includes(e.type)),'Revisar carácter abierto de ὅσιον');
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,p=props(k),n='nucleo:'+h.desde;
  exige(p?.pregunta===h.pregunta&&p.voz==='nuestra'&&p.estado==='pendiente'&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,j.rel(a),a))&&sections[j.eje].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k]?.desc===h.pregunta&&X[D[k].amistad]&&D[k].links.every(a=>D[a]),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(p.hipotesis===h.hipotesis&&p.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis)&&
   D[k].links.includes(pasaje)&&D[k].links.includes('subunidad:1102b31-33')&&D['horizonte:h_phusis_deseo'].links.includes(k),'Revisar educación filosófica');
 }
}

export function verificarMuchos(g,tree,mod,txt){
 const {X,args}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const {oc,term,prop,candidato}=kk,ed=O.ajustarK();
 for(const c of ed.cambios){
  const k='subunidad:'+c.id;
  exige(txt.split(c.es).length===2&&!txt.includes(c.antes)&&norm(props(k).es)===norm(c.es)&&D[k].desc===c.intro,'Revisar castellano en '+k);
 }
 const notas=edges.filter(e=>e.from==='parrafo:10'&&e.type==='TIENE_NOTA').map(e=>e.to);
 const nota=notas.find(k=>props(k).texto===ed.nota&&props(k).voz==='nuestra');
 exige(nota&&uno('horizonte:h_favor_mayoria','REMITE_A',nota)&&[ed.lectura,ed.traduccion].every(t=>notas.some(k=>props(k).texto===t)),'Notas de §10 incompletas');
 exige(props(candidato)?.estado==='propuesto'&&!g.nodes.has('sentido:estatico:logos:consideracion')&&hay(term(0),candidato),'Consideración debe quedar en estudio');
 for(const o of ed.ocurrencias){
  const k=oc(o.id),s='subunidad:'+o.s,l=term(o.t);
  exige(props(k)?.forma===o.forma&&norm(props(s).gr).includes(norm(o.contexto))&&uno(k,'LOCALIZADO_EN',s)&&
   (o.t?uno(k,'TIENE_LEXEMA',l):uno(l,'CONTIENE_OCURRENCIA',k))&&hay(k,l)&&hay(l,k)&&X[k].pasaje===s,'Revisar ocurrencia '+k);
 }
 for(const {id,sujetoId,formulacion} of ed.proposiciones){
  const k=prop(id),s='subunidad:'+ed.ocurrencias.find(o=>o.id===id).s;
  exige(uno(k,'SUJETO',oc(sujetoId))&&uno(k,'PREDICADO',oc(id))&&hay(k,oc(sujetoId))&&hay(k,oc(id))&&
   X[k].title===formulacion&&args.propositions[k].refs.includes(s)&&X[k].pasaje===s,'Proposición incompleta '+k);
 }
 for(const [a,b,t] of kk.conexiones)exige(uno(a,t,b),'Falta enlace '+a+' / '+b);
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde;
  exige(props(k)?.estado==='pendiente'&&props(k).pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,kk.rel(a),a))&&sections[kk.eje].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].muchos===h.entrada&&X[h.entrada]&&D[k].links.every(t=>D[t]),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(props(k).estado_hipotesis==='abierta'&&props(k).hipotesis===h.hipotesis,'Mantener abierta la hipótesis '+k);
 }
 exige(D['horizonte:h_favor_mayoria'].more.includes(ed.nota),'Falta la nota política en Árboles');
}

export function verificarCaminos(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const {ed,oc,term,puente,eje}=L;
 for(const c of ed.cambios){
  const k='subunidad:'+c.id;
  exige(txt.split(c.es).length===2&&!txt.includes(c.antes)&&norm(props(k).es)===norm(c.es)&&D[k].desc===c.intro&&X[k].desc===c.intro,'Revisar castellano de '+k);
 }
 const notas=edges.filter(e=>e.from==='parrafo:22'&&e.type==='TIENE_NOTA').map(e=>e.to);
 const nota=notas.find(k=>props(k).texto===ed.nota&&props(k).voz==='nuestra');
 exige(nota&&uno('horizonte:h_mismo_punto','REMITE_A',nota)&&[ed.textual,ed.construccion,ed.traduccion].every(t=>notas.some(k=>props(k).texto===t)),'Revisar notas del §22');
 exige(uno('subunidad:'+puente,'VINCULO_MAPA','subunidad:1094a18-22'),'Falta el vínculo entre I.2 e I.7');
 exige(props('claves:pros_hen')?.texto===ed.clave&&edges.some(e=>e.from==='subunidad:'+puente&&e.to==='claves:pros_hen'&&e.type==='USA_CLAVE'&&e.props.texto===ed.local),'Revisar la lectura abierta de πρὸς ἕν');
 for(const t of ed.terminos){
  exige(X[t.id]?.title===t.titulo&&props(t.id)?.titulo===t.titulo,'Falta '+t.titulo);
  if(t.categoria)exige([...g.nodes.values()].filter(n=>n.label==='Lexema'&&n.props.lema?.normalize('NFC')===t.titulo).length===1,'Lema duplicado '+t.titulo);
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),s='subunidad:'+o.s,l=term(o.t);
  exige(props(k)?.forma===o.forma&&norm(props(s).gr).includes(norm(o.contexto))&&uno(k,'LOCALIZADO_EN',s)&&
   (o.t?uno(k,'TIENE_LEXEMA',l):uno(l,'CONTIENE_OCURRENCIA',k))&&hay(k,l)&&hay(l,k)&&X[k].pasaje===s,'Revisar ocurrencia '+k);
 }
 for(const [a,b,t] of L.conexiones)exige(uno(a,t,b)&&(!X[b]||hay(a,b)&&hay(b,a)),'Falta recorrido '+a+' / '+b);
 exige(sections[eje]?.length===36,'Revisar Caminos del argumento');
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde;
  exige(props(k)?.estado==='pendiente'&&props(k).pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,L.rel(a),a))&&sections[eje].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.includes(n)&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(props(k).estado_hipotesis==='abierta'&&props(k).hipotesis===h.hipotesis&&D[k].more.includes(h.hipotesis),'Mantener abierta la hipótesis de πρὸς ἕν');
 }
}

export function verificarFines(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const {ed,oc,term,puente,eje}=M;
 for(const c of ed.cambios){
  const k='subunidad:'+c.id;
  exige(txt.split(c.es).length===2&&!txt.includes(c.antes)&&norm(props(k).es)===norm(c.es)&&D[k].desc===c.intro&&X[k].desc===c.intro,'Revisar castellano de '+k);
 }
 const notas=edges.filter(e=>e.from==='parrafo:23'&&e.type==='TIENE_NOTA').map(e=>e.to);
 const nota=notas.find(k=>props(k).texto===ed.nota&&props(k).voz==='nuestra');
 exige(nota&&uno('horizonte:h_hacia_una_felicidad','REMITE_A',nota)&&[ed.textual,ed.traduccion].every(t=>notas.some(k=>props(k).texto===t)),'Revisar notas del §23');
 const ev=M.evidencia;
 exige(props(ev)?.gr_ancla===ed.cita&&uno('nucleo:n06','FUNDAMENTADO_EN',ev)&&uno(ev,'LOCALIZADO_EN','subunidad:'+M.editables[0])&&
   tree.terms.args.nuclei['nucleo:n06'].refs.includes('subunidad:'+M.editables[0]),'Falta la definición de lo completo sin más');
 exige(edges.some(e=>e.from==='subunidad:'+puente&&e.to==='claves:pros_hen'&&e.type==='USA_CLAVE'&&e.props.texto===ed.local),'Revisar hipótesis local de πρὸς ἕν');
 for(const t of ed.terminos){
  exige(X[t.id]?.title===t.titulo&&props(t.id)?.titulo===t.titulo,'Falta '+t.titulo);
  if(t.categoria)exige([...g.nodes.values()].filter(n=>n.label==='Lexema'&&n.props.lema?.normalize('NFC')===t.titulo).length===1,'Lema duplicado '+t.titulo);
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),s='subunidad:'+o.s,l=term(o.t);
  exige(props(k)?.forma===o.forma&&norm(props(k).contexto)===norm(o.contexto)&&norm(props(s).gr).includes(norm(o.contexto))&&uno(k,'LOCALIZADO_EN',s)&&
   (ed.terminos[o.t].categoria?uno(k,'TIENE_LEXEMA',l):uno(l,'CONTIENE_OCURRENCIA',k))&&hay(k,l)&&hay(l,k)&&X[k].pasaje===s,'Revisar ocurrencia '+k);
 }
 for(const [a,b,t] of M.conexiones)exige(uno(a,t,b)&&(!X[b]||hay(a,b)&&hay(b,a)),'Falta recorrido '+a+' / '+b);
 exige(sections[eje]?.length===36,'Revisar Caminos del argumento');
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde;
  exige(props(k)?.estado==='pendiente'&&props(k).pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,M.rel(a),a))&&sections[eje].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.includes(n)&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(props(k).estado_hipotesis==='abierta'&&props(k).hipotesis===h.hipotesis&&D[k].more.includes(h.hipotesis),'Mantener abierta la hipótesis de πρὸς ἕν');
 }
}

export function verificarPrudencia(g,tree,mod){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const {ed,oc,term,uso,practico}=N;
 exige(props('evidencia:n07:2')?.gr_ancla===ed.ocurrencias[5].contexto&&uno(uso,'TIENE_SENTIDO',practico)&&
  uno(uso,'FUNDAMENTADO_EN','evidencia:n07:2')&&hay(practico,uso)&&hay(uso,practico)&&hay(uso,'evidencia:n07:2'),'Revisar uso de φρόνησις en n07');
 exige(props('rel:1096b13-19:0')?.voz==='nuestra'&&props('rel:1096b13-19:0:0')?.tipo==='anticipa'&&
   props('rel:1096b13-19:0')?.cond===ed.cond,'Se confundieron búsqueda y elección');
 const notas=p=>edges.filter(e=>e.from==='parrafo:'+p&&e.type==='TIENE_NOTA').map(e=>e.to);
 exige(notas(18).some(k=>props(k).texto.includes(ed.lectura))&&notas(18).some(k=>props(k).texto===ed.comparacion+' '+ed.paralelo),'Revisar notas de §18');
 exige(notas(51).some(k=>props(k).texto===ed.nota&&uno('horizonte:h_educar_prudencia','REMITE_A',k)),'Falta hipótesis de §51');
 for(const t of ed.terminos){
  exige(X[t.id]?.title===t.titulo&&[...g.nodes.values()].filter(n=>n.label==='Lexema'&&n.props.lema?.normalize('NFC')===t.titulo).length===1,'Revisar lema '+t.titulo);
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),s='subunidad:'+o.s,l=term(o.t);
  exige(props(k)?.forma===o.forma&&norm(props(k).contexto)===norm(o.contexto)&&norm(props(s).gr).includes(norm(o.contexto))&&uno(k,'LOCALIZADO_EN',s)&&
   uno(k,'TIENE_LEXEMA',l)&&hay(k,l)&&hay(l,k)&&X[k].pasaje===s,'Revisar ocurrencia '+k);
 }
 for(const [a,b,t] of N.conexiones)exige(uno(a,t,b)&&(!X[b]||hay(a,b)&&hay(b,a)),'Revisar vínculo '+a+' / '+b);
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde;
  exige(props(k)?.estado==='pendiente'&&props(k).pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,N.rel(a),a))&&sections[h.eje_candidato].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.includes(n)&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(props(k).estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'Hipótesis sin su carácter abierto '+k);
 }
}

export function verificarDecision(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const norm=t=>mod.normalizeWithOffsets(t).value;
 const {ed,oc,term,uso,proposito}=O;
 for(const t of ed.cambios)exige(txt.includes(t.despues)&&!txt.includes(t.antes),'Traducción de §'+t.p);
 for(const tipo of ['estatico','funcional']){
  const k='concepto:'+tipo+':prohairesis';
  exige(X[k]?.title==='Decisión'&&props(k)?.titulo==='Decisión','Revisar concepto '+k);
 }
 exige(props(uso)?.expreso===true&&props(uso).sentido===null&&uno(uso,'FUNDAMENTADO_EN','evidencia:n16:5')&&hay(uso,'evidencia:n16:5'),'Revisar analogía de §50');
 exige(props(proposito)?.titulo===ed.proposito.label&&X[proposito]?.title===ed.proposito.label&&hay(proposito,oc('proposito')),'Falta el sentido de propósito');
 for(const id of [0,1,2]){
  const k=term(id),t=props(k)?.titulo;
  exige(t&&X[k]?.title===t&&[...g.nodes.values()].filter(n=>n.label===(id===1?'Sintagma':'Lexema')&&n.props.titulo===t).length===1,'Revisar término '+k);
 }
 for(const o of ed.ocurrencias){
  const k=oc(o.id),s='subunidad:'+o.s,l=term(o.t);
  exige(props(k)?.forma===o.forma&&props(k).glosa===o.glosa&&norm(props(s).gr).includes(norm(o.contexto))&&props(s).es.includes(o.glosa)&&uno(k,'LOCALIZADO_EN',s)&&uno(k,'TIENE_LEXEMA',l)&&hay(k,l)&&hay(l,k)&&X[k].pasaje===s,'Revisar ocurrencia '+k);
 }
 for(const [a,b,t] of O.conexiones)exige(uno(a,t,b)&&(!X[b]||hay(a,b)&&hay(b,a)),'Revisar vínculo '+a+' / '+b);
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde,v=props(k);
  exige(v?.estado==='pendiente'&&v.pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,O.rel(a),a))&&sections[h.eje_candidato].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.includes(n)&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.tema_destacado)exige(sha(v.tema_destacado)===sha(h.tema_destacado)&&v.tema_destacado.retomar_desde_libro===6&&D[k].title.startsWith('★'),'Revisar tema destacado');
  if(h.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'Hipótesis cerrada '+k);
  if(h.lecturas_abiertas)exige(v.lectura_preferida===2&&h.lecturas_abiertas.every(t=>D[k].more.includes(t)),'Revisar lecturas de §10');
 }
}

import * as EP from '../m23p/plan.mjs';
import * as Q from '../m23q/plan.mjs';
import * as R from '../m23r/plan.mjs';
import * as JS from '../m23s/plan.mjs';
import {ed as cierre24} from '../m24/plan.mjs';
import {ed as piloto,rel as relacionPiloto} from '../m26a/plan.mjs';
import {ed as ocho,paralelo} from '../m26b/plan.mjs';
import {ed as doce} from '../m26c/plan.mjs';
import {ed as finPaseo} from './plan.mjs';
export function verificarFuncion(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const {ed}=EP;
 for(const t of ed.cambios){
  const k='subunidad:'+t.id;
  exige(txt.includes(t.despues)&&!txt.includes(t.antes)&&props(k).es.includes(t.despues),'Traducción de §'+t.p+' · '+t.id);
  if(t.intro)exige(D[k]?.desc===t.intro&&props(k).intro===t.intro,'Introducción '+t.id);
 }
 const lex='lex.grc.ergon';
 exige(props(lex)?.lema==='ἔργον'&&X[lex]?.title==='ἔργον','Revisar lema del piloto');
 const items=[...g.nodes.values()].filter(v=>v.label==='Ocurrencia'&&v.props.lexemaId===lex);
 exige(items.length===18&&items.every(o=>hay(lex,o.key)),'Inventario de ἔργον');
 const ids=[...g.nodes.values()].filter(t=>t.label==='Subunidad'&&t.key.startsWith('subunidad:')&&tree.data.D[t.key]?.p===27).map(t=>t.key.slice(10));
 const lista=ed.ocurrencias.map(o=>EP.localizar(o,ids,(id,lang)=>props('subunidad:'+id)[lang],mod));
 for(const o of lista){
  const k=o.id,s='subunidad:'+o.s,v=props(k);
  const norm=t=>mod.normalizeWithOffsets(t.replace(/\[\d+\]/g,'')).value;
  exige(v?.forma===o.forma&&v.glosa===o.glosa&&v.subunidad===o.s&&v.contexto===o.contexto&&v.subunidadEs===o.subunidadEs&&norm(props(s).gr).includes(norm(v.contexto))&&props('subunidad:'+(o.subunidadEs||o.s)).es.includes(o.glosa)&&
    X[k]?.pasaje===s&&hay(o.lexemaId,k)&&hay(k,o.lexemaId),'Ocurrencia '+k);
 }
 for(const [a,b,t] of EP.resolver(EP.conexiones,lista))exige(uno(a,t,b),'Vínculo de ἔργον '+a+' / '+b);
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde,v=props(k);
  exige(v?.estado==='pendiente'&&v.pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,EP.rel(a),a))&&sections[h.eje_candidato].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.includes(n)&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'Hipótesis cerrada '+k);
  if(h.itinerario)exige(sha(v.itinerario)===sha(h.itinerario)&&v.itinerario.etapas.length===3&&v.itinerario.etapas.every(t=>D[k].more.includes(t))&&D[k].more.includes(h.itinerario.alcance),'Itinerario de formación');
 }
}

export function verificarFormacion(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props,hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const {ed}=Q;
 for(const t of ed.cambios){
  const k='subunidad:'+t.id;
  exige(txt.includes(t.despues)&&!txt.includes(t.antes)&&props(k).es.includes(t.despues),'Traducción de §'+t.p);
  if(t.intro)exige(D[k]?.desc===t.intro&&props(k).intro===t.intro,'Introducción de §'+t.p);
  if(t.titulo)exige(D[k].title===t.titulo,'Título de §'+t.p);
 }
 exige(X['concepto:estatico:hexis'].desc.includes(ed.definicion),'Definición de ἕξις');
 for(const [k,r] of [['subunidad:1103a7-10','TAG_SUBUNIDAD'],['parrafo:52','TAG_PARRAFO']]){
  exige(uno(k,r,'concepto:estatico:ethos_charakter')&&!edges.some(e=>e.from===k&&e.to==='concepto:estatico:ethos'&&e.type===r),'Revisar carácter en '+k);
 }
 for(const o of ed.ocurrencias){
  const k=o.id,s='subunidad:'+o.s,v=props(k);
  exige(v?.forma===o.forma&&v.subunidad===o.s&&props(s).es.includes(o.glosa)&&X[k]?.pasaje===s&&hay(k,o.lexemaId)&&hay(o.lexemaId,k),'Ocurrencia '+k);
  if(o.lexemaId==='lex.grc.hexis')exige(!edges.some(e=>e.from===k&&e.to==='sentido:estatico:hexis:posesion'),'Se confundieron ἕξις y κτῆσις');
 }
 for(const [a,b,t] of Q.conexiones)exige(uno(a,t,b),'Vínculo de formación '+a+' / '+b);
 for(const {n,gr,s,formas} of ed.evidencias){
  const ev=[...g.nodes.values()].filter(t=>t.label==='Evidencia'&&t.key.startsWith('evidencia:'+n+':')&&t.props.gr_ancla===gr&&t.props.subunidad===s);
  const k=ev[0]?.key;
  exige(ev.length===1&&X[k]?.ref===s&&hay('nucleo:'+n,k)&&formas.every(f=>uno('oc.formacion.'+f,'FUNDAMENTADO_EN',k)),'Nueva evidencia '+n+' · '+s);
 }
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde,v=props(k);
  exige(v?.estado==='pendiente'&&v.pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,Q.rel(a),a))&&sections[h.eje_candidato].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'Hipótesis cerrada '+k);
  if(h.paralelo)exige(D[k].more.includes(h.paralelo)&&D[k].more.includes(h.lectura),'Tierra y semilla');
 }
 for(const [p,,voz,t,i] of ed.notas)exige(edges.some(e=>e.from==='parrafo:'+p&&e.type==='TIENE_NOTA'&&props(e.to).texto===t&&props(e.to).voz===voz&&uno('horizonte:'+ed.interrogantes[i-1].id,'REMITE_A',e.to)),'Nota de §'+p);
}
export function verificarHonor(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props,hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const {ed}=R;
 for(const t of ed.cambios){
  const k='subunidad:'+t.id;
  if(t.antes)exige(txt.includes(t.despues)&&!props(k).es.includes(t.antes)&&props(k).es.includes(t.despues),'Traducción de §'+t.p);
  if(t.intro)exige(D[k]?.desc===t.intro&&props(k).intro===t.intro,'Introducción de §'+t.p);
  if(t.titulo)exige(D[k].title===t.titulo,'Título de §'+t.p);
 }
 const total=[...g.nodes.values()].filter(v=>v.label==='Ocurrencia');
 for(const [id,cantidad] of Object.entries({time:7,timios:5,epainos:5,enkomion:2})){
  const lex='lex.grc.'+id,os=total.filter(v=>v.props.lexemaId===lex);
  exige(os.length===cantidad&&os.every(o=>hay(lex,o.key)),'Inventario de '+lex);
 }
 for(const p of ed.proposiciones){
  const refs=tree.terms.args.propositions[p.id]?.refs;
  exige(props(p.id)?.formulacion===p.formulacion&&refs?.includes('subunidad:'+p.subunidad)&&
    X[p.id]?.kind==='Proposición'&&hay(p.id,'prop.ergon.p04')&&hay('prop.ergon.p04',p.id)&&
    p.apoyos.every(e=>hay(p.id,e)),'Proposición sin apoyo o sin enlace a §27 · '+p.id);
 }
 const pregunta=D['horizonte:h_medida_elogio'];
 exige(pregunta.more.includes(ed.interrogantes[8].lectura)&&pregunta.more.includes('μεσότης'),'Falta la analogía pedagógica');
 exige(edges.filter(e=>e.from==='nucleo:n14'&&e.type==='FUNDAMENTADO_EN'&&e.to.startsWith('evidencia:n14:')).length===8,'Revisar las ocho evidencias de n14');
 for(const o of ed.ocurrencias){
  const k=o.id,s='subunidad:'+o.s,v=props(k);
  exige(v?.forma===o.forma&&v.subunidad===o.s&&props(s).es.includes(o.glosa)&&X[k]?.pasaje===s&&hay(k,o.lexemaId)&&hay(o.lexemaId,k),'Ocurrencia '+k);
 }
 for(const [a,b,t] of R.conexiones)exige(uno(a,t,b),'Vínculo del honor '+a+' / '+b);
 for(const {n,gr,s,formas} of ed.evidencias){
  const ev=[...g.nodes.values()].filter(t=>t.label==='Evidencia'&&t.key.startsWith('evidencia:'+n+':')&&t.props.gr_ancla===gr&&t.props.subunidad===s);
  const k=ev[0]?.key;
  exige(ev.length===1&&X[k]?.ref===s&&hay('nucleo:'+n,k)&&formas.every(f=>uno(f.startsWith('oc.')?f:'oc.honor.'+f,'FUNDAMENTADO_EN',k)),'Nueva evidencia '+n+' · '+s);
 }
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde,v=props(k);
  exige(v?.estado==='pendiente'&&v.pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,R.rel(a),a))&&sections[h.eje_candidato].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'Hipótesis cerrada '+k);
  if(h.paralelo)exige(D[k].more.includes(h.paralelo)&&D[k].more.includes(h.lectura),'Referencia a la Retórica');
 }
 for(const [p,,voz,t,i] of ed.notas)exige(edges.some(e=>e.from==='parrafo:'+p&&e.type==='TIENE_NOTA'&&props(e.to).texto===t&&props(e.to).voz===voz&&uno('horizonte:'+ed.interrogantes[i-1].id,'REMITE_A',e.to)),'Nota de §'+p);
}

export function verificarJuicio(g,tree,mod,txt){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const props=k=>g.nodes.get(k)?.props,hay=(a,b)=>X[a]?.links.filter(v=>v.k===b).length===1;
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 const {ed}=JS;
 for(const t of ed.cambios){
  const k='subunidad:'+t.id;
  if(t.antes)exige(txt.includes(t.despues)&&!props(k).es.includes(t.antes)&&props(k).es.includes(t.fin?t.despues.slice(0,-1):t.despues),'Traducción de §'+t.p);
  if(t.intro)exige(D[k]?.desc===t.intro&&props(k).intro===t.intro,'Introducción de §'+t.p);
  if(t.titulo)exige(D[k].title===t.titulo,'Título de §'+t.p);
 }
 const total=[...g.nodes.values()].filter(v=>v.label==='Ocurrencia');
 for(const [id,cantidad] of Object.entries({kalos_adv:10,rhope:4,brithos:1})){
  const lex='lex.grc.'+id,os=total.filter(v=>v.props.lexemaId===lex);
  exige(os.length===cantidad&&os.every(o=>hay(lex,o.key)),'Inventario de '+lex);
 }
 for(const [a,b] of [['vida','principios'],['juez','juzga']]){
  const k='oc.juicio.'+a,l='oc.juicio.'+b;
  exige(hay(k,l)&&hay(l,k),'Falta la comparación navegable '+k);
 }
 const evidenciaOyente=edges.filter(e=>e.from==='oc.juicio.oyente'&&e.type==='FUNDAMENTADO_EN');
 exige(evidenciaOyente.length===1&&props(evidenciaOyente[0].to)?.gr_ancla==='τοῖς ἔθεσιν ἦχθαι καλῶς','Referencia de §9');
 const peso=D['horizonte:h_peso_principios'];
 exige(peso.more.includes('μεγάλην ἔχει ῥοπήν')&&peso.links.includes('horizonte:h_fin_principio_causa'),'Paralelo §§3, 29 y 45');
 exige(props('lex.grc.rhope').descripcion.includes('gravedad y peso'),'Alternativa de §43');
 exige(sections['Formación humana'].filter(k=>k.startsWith('horizonte:')).length===52&&sections['Felicidad y tiempo'].length===15,'Revisar los ejes de M2.6d');
 for(const o of ed.ocurrencias){
  const k=o.id,s='subunidad:'+o.s,v=props(k);
  exige(v?.forma===o.forma&&v.subunidad===o.s&&props(s).es.includes(o.glosa)&&X[k]?.pasaje===s&&hay(k,o.lexemaId)&&hay(o.lexemaId,k),'Ocurrencia '+k);
 }
 for(const [a,b,t] of JS.conexiones)exige(uno(a,t,b),'Vínculo de M2.3s '+a+' / '+b);
 for(const {n,gr,s,formas} of ed.evidencias){
  const ev=[...g.nodes.values()].filter(t=>t.label==='Evidencia'&&t.key.startsWith('evidencia:'+n+':')&&t.props.gr_ancla===gr&&t.props.subunidad===s);
  const k=ev[0]?.key;
  exige(ev.length===1&&X[k]?.ref===s&&hay('nucleo:'+n,k)&&formas.every(f=>uno(f.startsWith('oc.')?f:'oc.juicio.'+f,'FUNDAMENTADO_EN',k)),'Nueva evidencia '+n+' · '+s);
 }
 for(const h of ed.interrogantes){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde,v=props(k);
  exige(v?.estado==='pendiente'&&v.voz==='nuestra'&&v.destacada===h.destacada&&D[k].juicio&&v.pregunta===h.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&
   h.vinculos.every(a=>uno(k,JS.rel(a),a))&&sections[h.eje_candidato].filter(t=>t===k).length===1&&D[n].links.includes(k)&&
   D[k].camino===h.entrada&&X[h.entrada]&&D[k].links.every(t=>D[t])&&
   h.vinculos.filter(t=>t.startsWith('subunidad:')).every(t=>D[k].links.includes(t)),'Pregunta incompleta '+k);
  if(h.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(h.hipotesis),'Hipótesis cerrada '+k);
  if(h.paralelo)exige(D[k].more.includes(h.paralelo)&&D[k].more.includes(h.lectura),'Paralelo de M2.3s');
 }
 for(const [p,,voz,t,i] of ed.notas)exige(edges.some(e=>e.from==='parrafo:'+p&&e.type==='TIENE_NOTA'&&props(e.to).texto===t&&props(e.to).voz===voz&&uno('horizonte:'+ed.interrogantes[i-1].id,'REMITE_A',e.to)),'Nota de §'+p);
}

export function validarPiloto(g,tree){
 const {X}=tree.terms,{D,sections}=tree.data,edges=[...g.edges.values()];
 const uno=(a,t,b)=>edges.filter(e=>e.from===a&&e.to===b&&e.type===t).length===1;
 for(const h of piloto){
  const k='horizonte:'+h.id,n='nucleo:'+h.desde,v=g.nodes.get(k)?.props;
  exige(v?.estado==='pendiente'&&v.destacada&&v.pregunta===h.pregunta&&v.voz==='nuestra'&&v.estado_hipotesis==='abierta'&&
   uno(n,'ABRE_PREGUNTA',k)&&h.vinculos.every(a=>uno(k,relacionPiloto(a),a)),'Revisar red de '+k);
  exige(sections['Formación humana'].filter(t=>t===k).length===1&&D[n].links.includes(k)&&D[k]?.formacion&&X[h.entrada]&&D[k].camino===h.entrada&&
   D[k].more.includes(h.hipotesis)&&h.vinculos.filter(a=>a.startsWith('subunidad:')).every(a=>D[k].links.includes(a)),'Revisar Árboles · '+k);
 }

 for(const q of ocho){
  const k='horizonte:'+q.id,v=g.nodes.get(k)?.props,n='nucleo:'+v?.desde;
  exige(v?.estado==='pendiente'&&v.voz==='nuestra'&&D[k]?.desc===v.pregunta&&D[k].camino===v.entrada&&X[v.entrada]&&
   uno(n,'ABRE_PREGUNTA',k)&&D[n].links.includes(k)&&sections[v.eje_candidato].filter(t=>t===k).length===1,'Revisar pregunta de §32 '+k);
  exige(q.vinculos.every(a=>uno(k,relacionPiloto(a),a)&&D[k].links.includes(a)),'Vínculos de §32 '+k);
  if(q.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(q.hipotesis),'Hipótesis de §32 '+k);
 }
 exige(D['horizonte:h_hexis_capacidad'].more.includes(paralelo),'Falta De anima II.1');

 for(const q of doce){
  const k='horizonte:'+q.id,v=g.nodes.get(k)?.props,n='nucleo:'+v?.desde;
  exige(v?.estado==='pendiente'&&D[k]?.desc===v.pregunta&&uno(n,'ABRE_PREGUNTA',k)&&D[n].links.includes(k)&&sections[v.eje_candidato].filter(t=>t===k).length===1,'Revisar pregunta de §51 '+k);
  if(q.previa)continue;
  exige(D[k].camino===v.entrada&&X[v.entrada]&&q.vinculos.every(a=>uno(k,relacionPiloto(a),a)&&D[k].links.includes(a)),'Vínculos de §51 '+k);
  if(q.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(q.hipotesis),'Hipótesis de §51 '+k);
 }
 exige(edges.filter(e=>e.from==='horizonte:h_pugna_placeres'&&e.props?.gr_ancla==='μάχεται').length===2,'Paralelo de §§33 y 50');
 for(const id of ['h_escuchar_decidir','h_escuchar_disentir','h_decisiones_disposicion'])exige(D['horizonte:'+id].more.includes('Fedro'),'Revisar nombre en '+id);

 for(const q of finPaseo){
  const k='horizonte:'+q.id,v=g.nodes.get(k)?.props;
  exige(v?.estado==='pendiente'&&uno('nucleo:'+v.desde,'ABRE_PREGUNTA',k),'Pregunta del desenlace '+k);
  if(q.previa)continue;
  exige(D[k]?.desc===q.pregunta&&D[k].camino===q.entrada&&X[q.entrada]&&D['nucleo:'+q.desde].links.includes(k)&&sections[q.eje_candidato].filter(t=>t===k).length===1,'Revisar Árboles '+k);
  for(const a of q.vinculos)exige(uno(k,relacionPiloto(a),a)&&D[k].links.includes(a),'Vínculo de '+k+' con '+a);
  if(q.hipotesis)exige(v.estado_hipotesis==='abierta'&&D[k].more.includes(q.hipotesis),'Hipótesis de '+k);
 }
}
