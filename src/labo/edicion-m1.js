// M1. Estos doce recursos conservan sus URL. El catálogo se lee de MariaDB.
// Los pilotos y el árbol de partida son fuentes verificadas de la edición previa.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const catalogo = 'n1u1935e-nucleos-semanticos.json';
const arbol = 'arboles-lectura.json';
export const recursos = [catalogo, arbol, 'proposiciones-ergon-piloto.json',
  'articulaciones-ergon-piloto.json', 'ficha-ergon-comparativa.json',
  'n1u1-propuestas-libro-i.json',
  'n1u11-catalogo-explicativo.json',
  'n1u3-relaciones-proemio.json',
  'n1u4-modulos-proemio.json',
  'n1u5-fichas-explicativas.json',
  'n1u6-puentes-explicativos.json',
  'n1u7-fichas-red-piloto.json'];
const digest = x => createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const verificar = (ok, causa) => {
  if (!ok) throw Object.assign(new Error('M1 requiere revisar '+causa+'. No se mezclaron ediciones.'),{status:409});
};
const sub = '1098a18-20', pasaje = 'subunidad:'+sub, faq='faq.bios.golondrina';
async function proyectarArbol(m, lectura, catalog, dir) {
  const {D,P}=m.data, {X}=m.terms, core='nucleo:n04';
  const {tags,estatico}=lectura;
  const unidad=tags.unidades.flatMap(u=>u.subunidades).find(s=>s.id===sub);
  const trad=tags.tradicion.find(t=>t.id==='golondrina');
  const pregunta=tags.faqs.find(f=>f.id===faq);
  const buscar=xs=>xs.find(x=>x.id==='teleios') || xs.map(x=>buscar(x.hijos||[])).find(Boolean);
  const base='concepto:estatico:teleios', c=X[base];
  for(const s of buscar(estatico.raices).sentidos.filter(s=>['excelencia','cumplimiento'].includes(s.id))){
    const k='sentido:estatico:teleios:'+s.id;
    verificar(!X[k],k);
    X[k]={kind:'Sentido',title:s.label,desc:s.def+'\n\n'+s.ref,meta:c.title,links:[],base,mode:0,tags:[],ref:s.ref};
    c.links.push({k,v:'Sentido'}); c.senses++;
  }
  const {parseBook}=await import(pathToFileURL(join(dir,'js/reader/text.js')).href);
  const p=parseBook(lectura.txt).chapters.flatMap(c=>c.paragraphs).find(p=>p.number===27);
  // M2.3c.1 · Solo al leer el nuevo §27. El archivo sirve también durante la reversión.
  if(catalog.nucleos.find(n=>n.id==='n04').manifestaciones.find(u=>u.id==='actividad').sentido===null){
    const id='1098a16-18',clave='subunidad:'+id;
    const bien=tags.unidades.flatMap(u=>u.subunidades).find(s=>s.id===id);
    const inicio=p.es.indexOf(bien.es_ancla.inicio),corte=p.es.indexOf(unidad.es_ancla.inicio);
    verificar(inicio===D[clave].es[0]&&corte>inicio&&p.es.slice(inicio,corte).trimEnd().endsWith(bien.es_ancla.fin),'conclusión de I.7');
    D[clave].es[1]=D[pasaje].es[0]=corte;
    D[clave].desc=X[clave].desc=bien.intro;
    const uso='manifestacion:n04:actividad',concepto=X[uso].base,fin='sentido:estatico:energeia_actividad:fin';
    X[uso].links=X[uso].links.filter(l=>l.k!==fin);
    X[fin].links=X[fin].links.filter(l=>l.k!==uso);
    X[fin].tags=X[fin].tags.filter(l=>l.k!=='parrafo:27');
    if(!X[concepto].links.some(l=>l.k===uso))X[concepto].links.unshift({k:uso,v:'Uso sin sentido asignado'});
  }
  verificar(p?.es.endsWith(unidad.es_ancla.fin)&&p.es.indexOf(unidad.es_ancla.inicio)===D[pasaje].es[0]&&D[pasaje].p===27,'anclaje castellano');
  D[pasaje].es[1]=P[27].esLength=p.es.length;
  for(const d of [D[pasaje],X[pasaje]])Object.assign(d,{title:unidad.titulo,desc:unidad.intro+'\n\n'+trad.nota});
  X[pasaje].alias=[X[pasaje].alias,pregunta.alias_editoriales.at(-1)+' ἔαρ χελιδὼν'].filter(Boolean).join(' ');
  Object.assign(D['faq:'+faq],{title:pregunta.pregunta,desc:trad.lectura+'\n\n'+trad.nota});
  const n=catalog.nucleos.find(n=>n.id==='n04');
  const i=n.evidencias.findIndex(e=>e.gr_ancla==='μακάριον καὶ εὐδαίμονα');
  const ev='evidencia:n04:'+i;
  verificar(i>=0&&!X[ev],ev);
  X[ev]={kind:'Evidencia',title:'EN I · '+sub,desc:n.evidencias[i].gr_ancla+'\n\nLibro I · §27',meta:'Textual',ref:sub,links:[{k:pasaje,v:'Pasaje documentado'}]};
  X[core].links.push({k:ev,v:'Evidencia'});
  for(const u of n.manifestaciones.filter(u=>u.evidencia===i)){
    const k='manifestacion:n04:'+u.id,base='concepto:'+u.concepto,c=X[base];
    verificar(!X[k]&&c&&!c.tags.some(t=>t.k===pasaje),k);
    X[k]={kind:'Manifestación',title:u.ancla,desc:u.determinacion,meta:'Bien humano',base,mode:0,ref:sub,
      links:[{k:ev,v:'Evidencia'},{k:core,v:'Núcleo'}]};
    X[core].links.push({k,v:'Manifestación'});
    X[ev].links.push({k,v:'Uso'});
    c.tags.unshift({k:pasaje,v:'Etiqueta de pasaje'});
    c.links.unshift({k,v:'Uso sin sentido asignado'});
    c.uses++;
  }
  // M2.3c.2 · Sustituir los borradores solo con el nuevo catálogo activo.
  const politico=catalog.nucleos.find(n=>n.id==='n17');
  if(politico){
    const r=await import(pathToFileURL(join(dir,'js/reader/text.js')).href);
    const libro=r.parseBook(lectura.txt),subs=Object.fromEntries(tags.unidades.flatMap(u=>u.subunidades.map(s=>[s.id,s])));
    const lib=r.buildLibrary([libro],{repo:{libroTagueado:()=>libro.id},SUB:subs});
    verificar(!lib.issues.length,'lectura bilingüe');
    for(const q of libro.chapters.flatMap(c=>c.paragraphs)){P[q.number].esLength=q.es.length;P[q.number].grLength=q.gr.length;}
    for(const [id,q] of Object.entries(lib.passages)){
      const d=D['subunidad:'+id];
      if([1,3,4,7,8,9,10,13,18,22,23,25,26,27,28,29,31,32,33,35,36,37,38,39,40,41,43,44,45,46,47,49,50,51,52].includes(d.p)||catalog.nucleos.some(n=>n.evidencias.some(e=>e.subunidad===id))){
        verificar(q.es.length===1&&d.p===q.es[0].paragraph,id);
        for(const lang of ['es','gr']){const [row]=q[lang];verificar(q[lang].length===1&&row.paragraph===d.p,id);d[lang]=[row.start,row.end];}
      }
    }
    const raiz='concepto:estatico:psuche',alma=X[raiz],todos=xs=>xs.flatMap(x=>[x,...todos(x.hijos||[])]);
    const cs=todos(estatico.raices),psi=cs.find(v=>v.id==='psuche');
    const agregar=(obj,k,v)=>{if(!obj.links.some(l=>l.k===k))obj.links.push({k,v})};
    for(const key of Object.keys(X))if(/^(manifestacion|evidencia):psuche:|^sentido:estatico:psuche:/.test(key))delete X[key];
    for(const x of Object.values(X))if(x.links)x.links=x.links.filter(t=>!(/^(manifestacion|evidencia):psuche:|^sentido:estatico:psuche:/.test(t.k)));
    Object.assign(alma,{desc:psi.def+'\n\n'+psi.ref,uses:0,senses:psi.sentidos.length});
    delete alma.draft;
    for(const s of psi.sentidos){
      const k='sentido:estatico:psuche:'+s.id;
      X[k]={kind:'Sentido',title:s.label,desc:s.def+'\n\n'+s.ref,meta:alma.title,base:raiz,mode:0,links:[],tags:[],ref:s.ref};
      agregar(alma,k,'Sentido');
    }
    const nk='nucleo:n17',f={kind:'Núcleo',title:politico.titulo,desc:politico.formulacion,meta:'n17'};
    const enlaces=['momento:registrado:alma_virtudes:II',...politico.preguntas.map(k=>'faq:'+k),...['n04','n07','n11','n15','n16'].map(k=>'nucleo:'+k)];
    D[nk]={...f,links:enlaces,more:politico.limite+'\n\n'+politico.pregunta_continuacion};
    for(const k of enlaces)if(D[k]&&!D[k].links.includes(nk))D[k].links.push(nk);
    m.data.sections['Núcleos'].push(nk);
    X[nk]={...f,links:[]};
    for(const n of catalog.nucleos){
      const nuc='nucleo:'+n.id;
      for(const [i,e] of n.evidencias.entries()){
        const ev='evidencia:'+n.id+':'+i;
        if(!X[ev])X[ev]={kind:'Evidencia',meta:'Textual',desc:'',links:[{k:'subunidad:'+e.subunidad,v:'Pasaje documentado'}]};
        agregar(X[nuc],ev,'Evidencia');
      }
      for(const u of n.manifestaciones.filter(u=>u.concepto==='estatico:psuche')){
        const k='manifestacion:'+n.id+':'+u.id,ev='evidencia:'+n.id+':'+u.evidencia;
        const ref=n.evidencias[u.evidencia].subunidad;
        const uso=X[k]={kind:'Manifestación',title:u.ancla,desc:u.determinacion,meta:X[nuc].title,base:raiz,mode:0,ref,links:[{k:ev,v:'Evidencia'},{k:nuc,v:'Núcleo'}]};
        agregar(X[nuc],k,'Manifestación');agregar(X[ev],k,'Uso');alma.uses++;
        if(u.sentido){
          const id='sentido:estatico:psuche:'+u.sentido;
          agregar(uso,id,'Sentido');agregar(X[id],k,'Manifestación');
        }else agregar(alma,k,'Uso con sentido abierto');
      }
    }
    for(const [id,s] of Object.entries(subs))for(const key of s.conceptos_clave){
      const c=X['concepto:estatico:'+key],k='subunidad:'+id;
      if(c?.tags&&!c.tags.some(t=>t.k===k))c.tags.push({k,v:'Etiqueta de pasaje'});
    }
    for(const [id,key,ref] of [['tendencia','horme','1102b18-21'],['eudaimonia','bien_alma','1098b16-20']]){
      const item=X['sentido:estatico:'+id+':'+key],s=cs.find(c=>c.id===id).sentidos.find(j=>j.id===key);
      item.desc=item.desc.replace(item.ref,s.ref);item.ref=s.ref;
      if(key==='horme')item.links=item.links.filter(e=>e.k!=='subunidad:1102b21-25');
      agregar(item,'subunidad:'+ref,'Pasaje');
    }
    for(const p of tags.parrafos.filter(p=>[46,47,49,50].includes(p.parrafo)))for(const t of p.conceptos){
      const k='parrafo:'+p.parrafo;
      for(const key of ['concepto:estatico:'+t.c,'sentido:estatico:'+t.c+':'+t.s]){
        const v=X[key];if(v?.tags&&!v.tags.some(e=>e.k===k))v.tags.push({k,v:'Etiqueta de párrafo'});
      }
    }
    const enlace='relacion:n17:0',rel=politico.relaciones[0];
    X[enlace]={kind:'Relación',title:'El propósito delimita el estudio',desc:rel.justificacion,meta:'n17',links:[]};
    for(const id of [rel.de,rel.a]){
      const k='manifestacion:n17:'+id;agregar(X[k],enlace,'Relación');agregar(X[enlace],k,'Manifestación');
    }
    agregar(X[nk],enlace,'Relación');
  }
  // M2.3d · I.9 §36. La versión anterior sigue funcionando al revertir.
  const adquisicion=catalog.nucleos.find(n=>n.id==='n10');
  if(adquisicion?.manifestaciones.some(u=>u.id==='posibilidad')){
    const nuc='nucleo:n10',pas='subunidad:1099b20-24';
    const preguntas=catalog.horizontes_abiertos.filter(h=>h.desde==='n10');
    const textoExtra=preguntas.map(h=>h.pregunta).join('\n\n');
    for(const obj of [D[pas],X[pas]])obj.desc=[obj.desc,textoExtra].filter(Boolean).join('\n\n');
    D[nuc].more=[D[nuc].more,...preguntas.map(h=>h.pregunta+'\n'+h.limite)].filter(Boolean).join('\n\n');
    for(const u of adquisicion.manifestaciones.filter(u=>['naturaleza','pephuken','posibilidad'].includes(u.id))){
      const k='manifestacion:n10:'+u.id,ev='evidencia:n10:'+u.evidencia,base='concepto:'+u.concepto;
      const destino=u.sentido?'sentido:'+u.concepto+':'+u.sentido:base;
      verificar(!X[k]&&X[base]&&X[destino]&&X[ev],k);
      X[k]={kind:'Manifestación',title:u.ancla,desc:[u.determinacion,u.justificacion_implicito].filter(Boolean).join('\n\n'),meta:u.expreso?'I.9 · §36':'I.9 · §36 · Hipótesis implícita',base,mode:0,ref:'1099b20-24',
        links:[{k:ev,v:'Evidencia'},{k:nuc,v:'Núcleo'},{k:destino,v:u.sentido?'Sentido':'Concepto'}]};
      X[nuc].links.push({k,v:'Manifestación'});
      X[ev].links.push({k,v:u.expreso?'Uso':'Hipótesis'});
      X[destino].links.push({k,v:u.expreso?'Manifestación':'Lectura implícita'});
      X[base].uses=(X[base].uses||0)+1;
    }
  }
  // M2.3n · Ejemplo explícito en la división de las virtudes.
  if(catalog.nucleos.find(n=>n.id==='n07').manifestaciones.some(m=>m.id==='prudencia')){
    const base='concepto:estatico:phronesis',n='nucleo:n07',ev='evidencia:n07:2',k='manifestacion:n07:prudencia';
    const buscarP=xs=>xs.flatMap(x=>[x,...buscarP(x.hijos||[])]);
    const c=buscarP(estatico.raices).find(x=>x.id==='phronesis'),s=c.sentidos.find(x=>x.id==='practico');
    const sentido='sentido:estatico:phronesis:practico',u=catalog.nucleos.find(x=>x.id==='n07').manifestaciones.find(m=>m.id==='prudencia');
    verificar(X[base]&&X[n]&&s&&!X[sentido]&&!X[k],'φρόνησις');
    X[sentido]={kind:'Sentido',base,title:s.label,desc:s.def+'\n\n'+s.ref,meta:X[base].title,ref:s.ref,mode:0,tags:[],links:[{k,v:'Manifestación'}]};
    X[base].links.push({k:sentido,v:'Sentido'});
    X[base].senses=c.sentidos.length;
    X[base].uses=(X[base].uses||0)+1;
    X[k]={kind:'Manifestación',title:u.ancla,desc:u.determinacion,meta:X[n].title,base,mode:0,ref:'1103a3-7',
     links:[{k:ev,v:'Evidencia'},{k:n,v:'Núcleo'},{k:sentido,v:'Sentido'}]};
    X[n].links.push({k,v:'Manifestación'});
    X[ev].links.push({k,v:'Uso'});
  }
  // M2.3o · Decisión. Los sentidos de III.3 y VI.2 siguen disponibles.
  if(catalog.nucleos.find(n=>n.id==='n16').manifestaciones.some(m=>m.id==='decision')){
    const base='concepto:estatico:prohairesis',func='concepto:funcional:prohairesis',n='nucleo:n16',ev='evidencia:n16:5',k='manifestacion:n16:decision';
    const recorrer=xs=>xs.flatMap(x=>[x,...recorrer(x.hijos||[])]);
    const c=recorrer(estatico.raices).find(x=>x.id==='prohairesis'),f=recorrer(lectura.funcional.categorias).find(x=>x.id===c.id);
    const sentido='sentido:estatico:prohairesis:proposito',s=c.sentidos.find(x=>x.id==='proposito'),u=catalog.nucleos.find(x=>x.id==='n16').manifestaciones.find(m=>m.id==='decision');
    verificar(X[base]&&X[func]&&X[n]&&s&&!X[sentido]&&!X[k]&&X[ev],'προαίρεσις');
    const alias='elección deliberada elección racional prohairesis proairesis';
    Object.assign(X[base],{title:c.label,desc:c.def+'\n\n'+c.ref,alias,senses:c.sentidos.length,uses:(X[base].uses||0)+1});
    Object.assign(X[func],{title:f.label,desc:f.def,alias});
    for(const a of c.sentidos)if(X['sentido:estatico:prohairesis:'+a.id])X['sentido:estatico:prohairesis:'+a.id].meta=c.label;
    X[sentido]={kind:'Sentido',base,title:s.label,desc:s.def+'\n\n'+s.ref,meta:c.label,ref:s.ref,mode:0,tags:[],links:[{k:'subunidad:1102a12-13',v:'Pasaje'}]};
    X[base].links.push({k:sentido,v:'Sentido'});
    for(const p of [1,8,10,22,46,50]){
     const clave='parrafo:'+p;
     if(!X[base].tags.some(t=>t.k===clave))X[base].tags.push({k:clave,v:'Etiqueta de párrafo'});
    }
    X[k]={kind:'Manifestación',title:u.ancla,desc:u.determinacion,meta:'I.13 §50 · Sentido abierto',base,mode:0,ref:'1102b18-21',
     links:[{k:ev,v:'Evidencia'},{k:n,v:'Núcleo'},{k:base,v:'Concepto'}]};
    X[n].links.push({k,v:'Manifestación'});
    X[ev].links.push({k,v:'Uso'});
    X[base].links.push({k,v:'Uso sin sentido asignado'});
  }
  // M2.3p · Sincronizar introducciones y etiquetas de los pasajes afectados.
  if(catalog.horizontes_abiertos?.some(h=>h.id==='h_ergon_phusis')){
    const ids=['1097b22-25','1097b25-28','1097b28-33','1098a29-32','1098a32-33','1100b11-15'];
    const pasajes=tags.unidades.flatMap(u=>u.subunidades).filter(s=>ids.includes(s.id));
    for(const s of pasajes){
      const k='subunidad:'+s.id;
      D[k].desc=s.intro;
      if(X[k])X[k].desc=s.intro;
    }
    for(const id of ['ergon','ergon_obra','ergon_funcion']){
      const c=X['concepto:estatico:'+id];
      if(!c)continue;
      const tag=(k,activo,v)=>{
        c.tags??=[];
        if(!activo)c.tags=c.tags.filter(t=>t.k!==k);
        else if(!c.tags.some(t=>t.k===k))c.tags.push({k,v});
      };
      for(const s of pasajes)tag('subunidad:'+s.id,s.conceptos_clave.includes(id),'Etiqueta de pasaje');
      for(const p of tags.parrafos.filter(v=>[25,26,28,39].includes(v.parrafo)))
        tag('parrafo:'+p.parrafo,p.conceptos.some(t=>t.c===id),'Etiqueta de párrafo');
    }
  }
  // M2.3q · Las disposiciones éticas y dianoéticas, el hábito y el carácter.
  if(catalog.horizontes_abiertos?.some(h=>h.id==='h_tierra_semilla')){
    const hexis='concepto:estatico:hexis',buscar=xs=>xs.flatMap(x=>[x,...buscar(x.hijos||[])]);
    const c=buscar(estatico.raices).find(v=>v.id==='hexis');
    X[hexis].desc=[c.def,c.ref].filter(Boolean).join('\n\n');
    const ids=['1095b4-8','1098b31-1099a3','1099b9-11','1103a7-10'];
    for(const u of tags.unidades.flatMap(t=>t.subunidades).filter(t=>ids.includes(t.id))){
      const k='subunidad:'+u.id;
      for(const obj of [D[k],X[k]])if(obj)Object.assign(obj,{title:u.titulo,desc:u.intro});
    }
    const sincronizar=(id,k,activo)=>{
      const obj=X[id];
      if(!obj)return;
      obj.tags=(obj.tags||[]).filter(t=>t.k!==k);
      if(activo)obj.tags.push({k,v:k.startsWith('parrafo:')?'Etiqueta de párrafo':'Etiqueta de pasaje'});
    };
    for(const k of ['parrafo:52','subunidad:1103a7-10']){
      sincronizar('concepto:estatico:ethos',k,false);
      sincronizar('concepto:estatico:ethos_charakter',k,true);
    }
    for(const s of ['ethos_charakter:caracter','hexis:disposicion'])sincronizar('sentido:estatico:'+s,'parrafo:52',true);
    const final='subunidad:1103a7-10';
    const caracter=X['concepto:estatico:ethos_charakter'];
    if(!caracter.links.some(l=>l.k===final))caracter.links.push({k:final,v:'Etiqueta de pasaje'});
    // El bloque M2.3c.2 ya registra cada evidencia en X. Completar su navegación.
    for(const n of catalog.nucleos.filter(n=>['n05','n07','n10','n13'].includes(n.id))){
      const nuc='nucleo:'+n.id;
      for(const [i,e] of n.evidencias.entries()){
        if(!ids.includes(e.subunidad)&&e.subunidad!=='1098b3-7')continue;
        const k='evidencia:'+n.id+':'+i,s='subunidad:'+e.subunidad;
        verificar(X[k]&&X[nuc]&&D[nuc]&&D[s],k);
        if(!X[k].links.some(l=>l.k===nuc))X[k].links.push({k:nuc,v:'Núcleo'});
        if(!D[nuc].links.includes(s))D[nuc].links.push(s);
      }
    }
  }
  // M2.3r · I.12. Los índices anteriores conservan sus referencias.
  if(catalog.horizontes_abiertos?.some(h=>h.id==='h_medida_elogio')){
    const ids=['1100b15-17','1101b10-12','1101b12-18','1101b27-31','1101b31-34','1102a2-4'];
    for(const u of tags.unidades.flatMap(t=>t.subunidades).filter(t=>ids.includes(t.id))){
      const k='subunidad:'+u.id;
      for(const obj of [D[k],X[k]])if(obj)Object.assign(obj,{title:u.titulo,desc:u.intro});
    }
    const nuc='nucleo:n14',n=catalog.nucleos.find(n=>n.id==='n14');
    for(const [i,e] of n.evidencias.entries()){
      const k='evidencia:n14:'+i,s='subunidad:'+e.subunidad;
      verificar(X[k]&&X[nuc]&&D[nuc]&&D[s],k);
      if(!X[k].links.some(l=>l.k===nuc))X[k].links.push({k:nuc,v:'Núcleo'});
      if(!D[nuc].links.includes(s))D[nuc].links.push(s);
    }
  }
  // M2.3s · El peso de los principios y de los acontecimientos.
  if(catalog.horizontes_abiertos?.some(h=>h.id==='h_peso_principios')){
    for(const u of tags.unidades.flatMap(t=>t.subunidades).filter(t=>['1098a22-26','1098b3-7'].includes(t.id))){
      const k='subunidad:'+u.id;
      for(const obj of [D[k],X[k]])if(obj)Object.assign(obj,{title:u.titulo,desc:u.intro});
    }
    for(const n of catalog.nucleos.filter(n=>['n08','n13'].includes(n.id))){
      const nuc='nucleo:'+n.id;
      for(const [i,e] of n.evidencias.entries()){
        if(!['1098b3-7','1100b22-25'].includes(e.subunidad))continue;
        const k='evidencia:'+n.id+':'+i,s='subunidad:'+e.subunidad;
        verificar(X[k]&&X[nuc]&&D[nuc]&&D[s],k);
        if(!X[k].links.some(l=>l.k===nuc))X[k].links.push({k:nuc,v:'Núcleo'});
        if(!D[nuc].links.includes(s))D[nuc].links.push(s);
      }
    }
  }
  // M2.4 · Aplicar únicamente con el catálogo de cierre. Conservar el sentido histórico.
  if(catalog.nucleos.find(n=>n.id==='n01')?.manifestaciones.find(u=>u.id==='actividad')?.sentido===null){
    const uso='manifestacion:n01:actividad',fin='sentido:estatico:energeia_actividad:fin';
    const base=X[uso].base, padres=['parrafo:1','parrafo:2'];
    verificar(X[base]&&X[fin]&&X[uso],'actividad de I.1');
    X[uso].links=X[uso].links.filter(t=>t.k!==fin);
    X[fin].links=X[fin].links.filter(t=>t.k!==uso);
    X[fin].tags=X[fin].tags.filter(t=>!padres.includes(t.k));
    if(!X[base].links.some(t=>t.k===uso))X[base].links.unshift({k:uso,v:'Uso sin sentido asignado'});
    for(const k of padres){
      if(X[k]?.links)X[k].links=X[k].links.filter(t=>t.k!==fin);
      if(X[k]?.tags)X[k].tags=X[k].tags.filter(t=>t.k!==fin);
    }
    const n='nucleo:n15';
    D[n].desc=X[n].desc=catalog.nucleos.find(t=>t.id==='n15').formulacion;
  }
  // M2.2b · Las referencias de Árboles siguen el catálogo activo de MariaDB.
  for(const nucleo of catalog.nucleos){
    for(const [indice,e] of nucleo.evidencias.entries()){
      const clave='evidencia:'+nucleo.id+':'+indice;
      const ficha=X[clave];
      const destinos=ficha?.links.filter(l=>l.k.startsWith('subunidad:'));
      const pasaje='subunidad:'+e.subunidad;
      verificar(ficha && destinos.length===1 && D[pasaje],clave);
      if(ficha.ref!==e.subunidad || !ficha.desc.startsWith(e.gr_ancla+'\n')){
        ficha.ref=e.subunidad;
        ficha.title='EN I · '+e.subunidad;
        ficha.desc=e.gr_ancla+'\n\nLibro I · §'+e.parrafo_local;
        destinos[0].k=pasaje;
      }
    }
    for(const uso of nucleo.manifestaciones){
      const ficha=X['manifestacion:'+nucleo.id+':'+uso.id];
      verificar(ficha,'manifestación '+uso.id);
      ficha.ref=nucleo.evidencias[uso.evidencia].subunidad;
      ficha.title=uso.ancla; // M2.3a · Usar el ancla del catálogo activo.
    }
  }
}
export async function recursoM1(nombre, datos, dir) {
  const {m1,lectura,sourceHash}=datos;
  verificar(recursos.includes(nombre),'archivo');
  verificar(digest(lectura.txt)===m1.texto && datos.baseM1===m1.baseEditada,'texto');
  let r;
  if(nombre===catalogo){
    r=structuredClone(m1.catalogo);
    verificar(r.texto.sha256===m1.texto,'catálogo');
    r.revision_catalogo=sourceHash;
  }else{
    r=JSON.parse(await readFile(join(dir,'lab',nombre),'utf8'));
    verificar(digest(r)===m1.archivos[nombre] && (r.revision??r.revision_catalogo??r.fuente?.revision)===m1.revisionAnterior,nombre);
    if(nombre===arbol){
      await proyectarArbol(r,lectura,m1.catalogo,dir);
      r.revision=sourceHash; r.textHash=m1.texto;
    }else if(r.fuente?.revision){
      r.fuente.revision=sourceHash;
    }else{
      r.revision_catalogo=sourceHash; r.sha256_texto=m1.texto;
    }
  }
  r.edicion_lectura=lectura.edicion_lectura;
  return r;
}
export function instalarEdicion(app,servicio,dir) {
  for(const nombre of recursos)app.get('/lab/'+nombre, async (_req,res,next)=>{
    try {
      const datos=await servicio.obtener();
      if(!datos.m1)return next();
      const result=await recursoM1(nombre,datos,dir);
      return res.set('Cache-Control','no-store').json(result);
    } catch(error) { next(error); }
  });
}
