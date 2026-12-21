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
