import {sha,exige as ok} from '../m22b/evidencias.mjs';
export {POST as PRE} from '../m23a/cambios.mjs';
export const SUB='1098a16-18';
const antes='el bien humano es una actividad del alma';
const despues='el bien humano resulta ser una actividad del alma';
const decision={
  id:'D52',estado:'acordado',
  texto:'Conservar las imágenes de nacimiento, nutrición y crecimiento cuando el griego y el contexto las sugieran. En I.7 §27, γίνεται introduce la conclusión del argumento de la función propia y se traduce «resulta ser». Se deja abierto el sentido de ἐνέργεια en n04. La felicidad conserva su función de fin. Queda pendiente revisar por separado la asignación «fin» en n01 (I.1).'
};
export const sub=s=>s.tags.unidades.flatMap(u=>u.subunidades).find(u=>u.id===SUB);
export function proyectar(s,bruto,filas){
  const x=structuredClone(s), raw=structuredClone(bruto),tablas=structuredClone(filas);
  const u=sub(x),inicio=u.es_ancla.inicio;
  ok(x.textRaw.split(inicio).length===2&&inicio.includes(antes),'Revisá el comienzo de la conclusión de I.7');
  u.es_ancla.inicio=inicio.replace(antes,despues);
  u.intro=u.intro.replace(antes,despues);
  x.textRaw=x.textRaw.replace(inicio,u.es_ancla.inicio);
  const p=x.tags.parrafos.find(p=>p.parrafo===27);
  const etiqueta=p.conceptos.find(t=>t.c==='energeia_actividad');
  ok(etiqueta.s==='fin'&&etiqueta.n==='central','Revisá el tagueo del §27');
  delete etiqueta.s;
  x.tags.decisiones.push(decision);
  p.notas.push(
    {voz:'traduccion',bekker:SUB,t:'«Resulta ser» recoge el valor de γίνεται al concluir el razonamiento sobre el ἔργον. Compárese con «turns out to be» en Crisp y «proves to be» en Irwin.'},
    {voz:'nuestra',bekker:SUB,t:'En ψυχῆς ἐνέργεια, «actividad del alma», dejamos abierto el sentido de ἐνέργεια. Una actividad puede ser el fin de una capacidad. La felicidad es fin en el argumento ético. Conviene distinguir ambas relaciones del significado de la palabra. Referencia fundamental para leer este pasaje y el paso de la potencia al acto, Metafísica Θ.8, 1050a4–1050b2. Allí se relacionan la vida en el alma y la felicidad.'}
  );
  const uso=x.m1.catalogo.nucleos.find(n=>n.id==='n04').manifestaciones.find(m=>m.id==='actividad');
  const fila=tablas.manifestaciones.find(m=>m.id==='ma0010');
  ok(uso.sentido==='fin'&&fila.sentido_clave==='fin'&&fila.nucleo_id==='n04'&&fila.clave_local===uso.id,'Uso de n04 inesperado');
  uso.sentido=fila.sentido_clave=null;
  for(const ed of [raw,x.m1]){
    ed.texto=ed.catalogo.texto.sha256=sha(x.textRaw);
    ed.baseEditada=sha({...x,m1:undefined});
    const [articulo,libro]=ed.catalogo.fuentes_hermeneuticas;
    articulo.anio=1967;
    Object.assign(libro,{anio:1992,estado:'consultado parcialmente',secciones:'II, §§3 y 6 (Ethical applications)',nota:'Hipótesis abierta para n04. Blair propone una unidad de sentido de ἐνέργεια como actividad interna. En su lectura, todo lo designado por ἐντελέχεια puede entenderse como ἐνέργεια. La coincidencia de los referentes admite una diferencia de significado. Véase también Metafísica Θ.8, 1050a4–1050b2.'});
  }
  return {x,raw,tablas};
}
