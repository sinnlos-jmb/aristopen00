import {ejemplosNotas} from './notasLaterales.js';
import {consultasE} from './ergonEstudio.js';
import {consultas} from './formacionDeseo.js';
// M2.7a.2 · El catálogo explica los tipos. La red cargada determina sus cantidades y recorridos.
const families = {
 Textual: {
  Superunidad: ['Superunidad','Agrupa libros según una propuesta de lectura de la obra. Un libro puede figurar en el índice aunque su texto aún no esté disponible.'],
  Libro: ['Libro','División de la Ética nicomáquea. Empezá por el Libro I para explorar la articulación del texto bilingüe.'],
  Macrounidad: ['Macrounidad','¿En qué tramo de la investigación estamos? Agrupa unidades bajo un problema común. La división del Libro I en cuatro tramos es una propuesta editorial de Ágora.'],
  Unidad: ['Unidad','Delimita un tema o argumento dentro de una macrounidad. Una misma unidad puede alojar varios núcleos.'],
  Momento: ['Momento','Señala un avance dentro de una unidad, por ejemplo el planteo de una dificultad o la formulación de una respuesta. Puede estar registrado o propuesto.'],
  Subunidad: ['Subunidad','Recorte del texto bilingüe identificado por su referencia Bekker. Permite volver al pasaje preciso que sostiene una interpretación.'],
  Parrafo: ['Párrafo','División numerada de nuestra lectura. El § permite orientarse en la edición y la referencia Bekker permite cotejar el pasaje con otras ediciones.'],
  Modulo: ['Módulo','Agrupa pasajes del proemio para estudiar una parte de su desarrollo. Consultá sus apoyos para reconstruir la selección.'],
  RelacionTextual: ['Relación textual','Registro de una relación propuesta al leer un pasaje. Sus extremos y remisiones permiten examinar cómo se interpretó.'],
  Referencia: ['Referencia','Remisión editorial a otro lugar de lectura. Comprobá su destino antes de usarla como evidencia.']
 },
 Conceptual: {
  Concepto: ['Concepto','Entrada de los árboles de la base. Por ejemplo, λόγος reúne sentidos que se distinguen al leer sus usos. El mismo identificador puede aparecer en dos árboles.'],
  Categoria: ['Categoría','Categoría aristotélica asignada explícitamente a un concepto. La asignación se puede examinar en su contexto editorial.'],
  Sentido: ['Sentido','Una acepción registrada para un concepto. En λόγος, por ejemplo, podés comparar «razón» y «argumento».'],
  Manifestacion: ['Manifestación','Uso de un concepto en la reconstrucción de un núcleo. Su evidencia permite examinar qué papel cumple allí. El sentido puede quedar abierto.'],
  SentidoCandidato: ['Sentido candidato','Lectura posible que queda por contrastar con sus pasajes. Conserva su carácter provisional.'],
  Pilar: ['Pilar','Idea que orienta la lectura de varios pasajes. Seguí los vínculos que llegan desde el texto para examinar su alcance.'],
  Clave: ['Clave','Pista de lectura que ayuda a reconocer un problema o una distinción al recorrer el texto.'],
  Definicion: ['Definición','Formulación que delimita el significado de un término. Cotejala con el concepto y con sus usos en los pasajes.']
 },
 Filológica: {
  Lexema: ['Lexema','Entrada léxica que reúne formas de una palabra. El lema permite reconocerla aunque cambie su flexión.'],
  Sintagma: ['Sintagma','Grupo de palabras analizado como una unidad gramatical. Sus relaciones indican qué función cumple cada componente.'],
  Ocurrencia: ['Ocurrencia','Aparición concreta de una forma en un contexto. Seguí su lexema y su localización para cotejar la traducción con el griego.']
 },
 Argumentativa: {
  Determinacion:['Determinación','Precisión de una proposición. En p04 se distinguen la actividad según virtud, la condición sobre las varias virtudes y la vida entera.'],
  Nucleo: ['Núcleo','¿Qué se sostiene y en qué se funda? Reconstruye una idea y su función en el argumento. Permite revisar evidencias, manifestaciones y límites de la interpretación. Un núcleo puede reunir varias proposiciones y dejar abierta su conexión.'],
  Proposicion: ['Proposición','Enunciado que podemos analizar por su sujeto, predicado, fuente y fundamento. Puede intervenir en más de una reconstrucción. Su papel como premisa, antecedente o resultado depende de la articulación.'],
  Articulacion: ['Articulación','Reconstrucción de cómo se enlazan proposiciones en un argumento. Revisá de quién es la lectura y qué pasos propone. Una articulación abierta puede registrar dos extremos mientras se investiga el nexo entre ellos.'],
  Nexo: ['Nexo','Paso que conecta proposiciones de entrada y de salida. Permite preguntar si lo que se concluye se sigue de las razones ofrecidas.'],
  Evidencia: ['Evidencia','Apoyo textual o bibliográfico de una lectura. Volvé a su ancla o a su fuente para evaluar si basta para sostener lo afirmado.'],
  Argumento: ['Argumento','Secuencia de pasajes seleccionados para seguir un razonamiento. El orden del recorrido ayuda a reconstruirlo.']
 },
 Interpretativa: {
  Ficha: ['Ficha','¿Cómo explicamos un problema? Una ficha puede combinar pasajes, núcleos y lecturas de distintos autores. Una subficha sigue siendo una ficha y puede participar en varias explicaciones.'],
  Fuente: ['Fuente','Obra o documento del que procede una lectura. Distinguí el texto de Aristóteles de lo que proponen sus intérpretes.'],
  Nota: ['Nota','Observación que amplía una lectura, señala una dificultad o introduce otra voz. Consultá su autor y su referencia cuando estén registrados.'],
  Seccion: ['Sección','Parte de una fuente que agrupa comentarios y permite ubicarlos en la obra de procedencia.'],
  Comentario: ['Comentario','Fragmento del texto de un intérprete. Consultá su sección para recuperar el contexto de la afirmación.'],
  MapaInterprete: ['Mapa de intérprete','Organización de una lectura particular. Permite comparar la interpretación con los fragmentos en que se apoya.'],
  NodoInterprete: ['Nodo de intérprete','Punto de un mapa de lectura. Conserva la voz del intérprete y sus vínculos con otros puntos del mapa.'],
  Tradicion: ['Tradición','Antecedente o paralelo que ayuda a situar un pasaje en una tradición de lectura. El paralelo por sí solo no demuestra influencia histórica.'],
  Lectura: ['Lectura','Material seleccionado para profundizar una cuestión y volver al texto con otra pregunta.'],
  Biblioteca: ['Biblioteca','Reúne las fuentes disponibles en esta red. Desde aquí podés distinguir obras, secciones y comentarios.']
 },
 Pedagógica: {
  FAQ: ['Pregunta frecuente','Puerta de entrada a una explicación. Puede remitir a una ficha, a un pasaje o a un trayecto publicado.'],
  Trayecto: ['Trayecto','Secuencia publicada para responder una pregunta frecuente. Los paseos del Laboratorio tienen su propio catálogo.'],
  PasoTrayecto: ['Paso de trayecto','Parte de una respuesta guiada. El orden del vínculo indica dónde se lee y los apoyos permiten volver al texto.'],
  PasoFicha: ['Paso de ficha','Tramo de la explicación de una ficha, asociado a un pasaje que el lector puede cotejar.'],
  Paseo: ['Paseo','Recorrido del Laboratorio con notas en la presentación o en sus paradas. Aquí se muestran los paseos vinculados a la edición de notas.'],
  Parada: ['Parada','Escena o problema de un paseo con una o más notas. RECORRE conserva su posición en el paseo.'],
  Paso: ['Paso','Etapa de nuestra explicación en el piloto de educación. El momento textual organiza el desarrollo de la obra y el paso organiza cómo se lo presentamos al lector. Puede vincularse con núcleos, notas laterales y preguntas de examen.'],
  Examen: ['Examen','Pregunta o ejercicio para comprobar la comprensión de una lectura. Buscá qué paso o ficha lo propone.'],
  Recorrido: ['Recorrido','Itinerario que enlaza núcleos en un orden de lectura. Permite abordar un problema desde distintas entradas.'],
  Etapa: ['Etapa','Tramo ordenado de un material de lectura. Sus referencias permiten seguir la exposición paso a paso.'],
  Recurso: ['Recurso','Material de apoyo para explorar o explicar un problema. Mirá a qué conceptos o pasajes remite.']
 },
 Investigación: {
  Interrogante: ['Interrogante','Pregunta que abre una investigación. Su procedencia, estado, hipótesis y límites ayudan a distinguir lo que leemos de lo que proponemos estudiar.'],
  Enigma: ['Enigma','Dificultad que invita a revisar una primera respuesta y buscar las razones de su insuficiencia.']
 }
};

import {meanings,showRelation,readRelation} from './relationGuide.js';
const definitions = new Map();
for(const [family,items] of Object.entries(families)){
 for(const [label,[name,description]] of Object.entries(items))definitions.set(label,{family,name,description});
}
const norm = s => String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const identifier = s => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s);
const quote = s => "'"+s.replaceAll('\\','\\\\').replaceAll("'","\\'")+"'";
const title = n => String(n.props.titulo || n.props.formulacion || n.props.ancla || n.props.lema || n.props.forma || n.props.id || n.key);
const columns = new Map([
 ['Ficha','n.id, n.titulo'],['Nucleo','n.id, n.titulo, n.unidad'],['Macrounidad','n.id, n.capitulos, n.titulo'],
 ['Interrogante','n.titulo, n.estado, n.eje_candidato, n'],['Fuente','n.titulo, n.autor, n']
]);
const trip = "MATCH (f:Ficha)-[:REMITE_A_NUCLEO]->(n:Nucleo)\n      -[:LOCALIZADO_EN]->(u:Unidad)<-[:CONTIENE_UNIDAD]-(m:Macrounidad)\nWHERE f.id = 'ficha.ergon.texto'\nRETURN f.titulo, n.titulo, u.titulo, m.titulo LIMIT 50";
export function singleQuery(n){
 const uid=n.props.uid;
 if(!identifier(n.label)||typeof uid!=='string'||/[\r\n]/.test(uid))return '';
 const q='MATCH (n:'+n.label+') WHERE n.uid = '+quote(uid)+'\nRETURN n';
 return q.length<=2500?q:'';
}

// Una fila por triple de tipos. Una relación reflexiva aparece una sola vez.
export function indexGuide(graph){
 const types=new Map(),routes=new Map(),out=new Map();
 for(const n of graph.nodes.values()){
  const label=n.label;
  if(!types.has(label)){
   const def=definitions.get(label) || {family:'Otros tipos',name:label,description:'Tipo presente en esta edición, pendiente de descripción editorial. Abrí un registro para examinar sus propiedades.'};
   const query=identifier(label)?'MATCH (n:'+label+')\nRETURN '+(columns.get(label)||'n.id, n')+' LIMIT 50':'';
   types.set(label,{...def,label,nodes:[],routes:[],query});
  }
  types.get(label).nodes.push(n);
 }
 for(const e of graph.edges.values()){
  const from=graph.nodes.get(e.from)?.label,to=graph.nodes.get(e.to)?.label;
  if(!from||!to)continue;
  const key=JSON.stringify([from,e.type,to]);
  if(!routes.has(key)){
   const query=[from,e.type,to].every(identifier)?'MATCH (a:'+from+')-[r:'+e.type+']->(b:'+to+')\nRETURN a, r, b LIMIT 50':'';
   const route={from,to,type:e.type,count:0,first:[graph.nodes.get(e.from),graph.nodes.get(e.to)],samples:new Map(),description:Object.hasOwn(meanings,e.type)?meanings[e.type]:
     'La edición registra un vínculo de '+from+' a '+to+'. Abrí la columna r para consultar sus propiedades. La explicación editorial está pendiente.',query};
   routes.set(key,route);
   types.get(from).routes.push(route);
   if(from!==to)types.get(to).routes.push(route);
  }
  const route=routes.get(key);
  route.count++;
  const d=readRelation(graph,e);
  if(!route.samples.has(d.direct))route.samples.set(d.direct,e);
  if(['REMITE_A_NUCLEO','LOCALIZADO_EN','CONTIENE_UNIDAD'].includes(e.type)){
   const a=e.type==='CONTIENE_UNIDAD'?e.to:e.from,b=e.type==='CONTIENE_UNIDAD'?e.from:e.to;
   if(!out.has(a))out.set(a,[]);
   out.get(a).push([e.type,b]);
  }
 }
 let next=(types.get('Ficha')?.nodes||[]).filter(n=>n.props.id==='ficha.ergon.texto').map(n=>n.key);
 for(const [rel,kind] of [['REMITE_A_NUCLEO','Nucleo'],['LOCALIZADO_EN','Unidad'],['CONTIENE_UNIDAD','Macrounidad']]){
  next=next.flatMap(key=>(out.get(key)||[]).filter(([r,k])=>r===rel&&graph.nodes.get(k).label===kind).map(([,k])=>k));
 }
 const order=[...Object.keys(families),'Otros tipos'];
 const list=[...types.values()].sort((a,b)=>order.indexOf(a.family)-order.indexOf(b.family)||a.name.localeCompare(b.name,'es'));
 for(const t of list)t.routes.sort((a,b)=>Number(b.from===t.label)-Number(a.from===t.label)||a.type.localeCompare(b.type));
 return {types,list,routes:[...routes.values()],example:next.length?trip:''};
}

const preferred = new Map([
 ['Ficha','SUBFICHA'],['Nucleo','FUNDAMENTADO_EN'],['Macrounidad','CONTIENE_UNIDAD'],
 ['Concepto','REGISTRA_SENTIDO'],['Manifestacion','MANIFIESTA'],['Sentido','TIENE_SENTIDO'],
 ['Interrogante','ABRE_PREGUNTA'],['Ocurrencia','TIENE_LEXEMA'],['FAQ','EXPLICADA_POR']
]);
const aliases=new Map([['Interrogante','eje hipótesis enigma'],['Fuente','comentarista'],['Comentario','comentarista'],['Ficha','subficha']]);
function add(parent,tag,text,cls){
 const el=parent.ownerDocument.createElement(tag);
 if(text!=null)el.textContent=text;
 if(cls)el.className=cls;
 parent.append(el);return el;
}
function button(p,text,click,cls){
 const b=add(p,'button',text,cls);b.type='button';b.addEventListener('click',click);return b;
}
function field(p,caption,tag='select'){
 const l=add(p,'label');add(l,'span',caption);
 return add(l,tag);
}
function opt(p,value,text){add(p,'option',text).value=value;}
function disclosure(p,text){
 const el=add(p,'details');add(el,'summary',text);return el;
}
export function mountEntityGuide(root,graph,openQuery){
 const css=add(root,'link');css.rel='stylesheet';css.href=new URL('../../css/entity-guide.css',import.meta.url).href;
 const box=disclosure(root,'Explorar la base de conocimiento por tipo de entidad');
 box.className='first-menu entity-guide';
 let ready=false;
 box.addEventListener('toggle',()=>{
  if(ready||!box.open)return;
  ready=true;
  const {types,list,example}=indexGuide(graph);
  const pane=add(box,'div',null,'eg-body');
  add(pane,'p',list.length+' tipos · '+graph.nodes.size+' nodos · '+graph.edges.size+' vínculos en el grafo cargado','eg-total');
  if(!list.length){add(pane,'p','Esta sesión no contiene entidades para explorar.');return;}
  add(pane,'p','¿Dónde estamos en la obra? Mirá la macrounidad. ¿Qué se sostiene? Examiná el núcleo. ¿Cómo explicamos el problema? Abrí la ficha.');
  const jumps=add(pane,'div',null,'eg-actions');
  for(const key of ['Macrounidad','Nucleo','Ficha']){
   if(types.has(key))button(jumps,types.get(key).name,()=>jump(key));
  }
  const teaching=disclosure(pane,'Leer las flechas · Dos casos del Libro I');
  add(teaching,'p','Leé cada vínculo desde el origen y luego desde el destino. Al seleccionar una flecha, abrí «Rol, voz y procedencia» para revisar la interpretación y su respaldo.');
  const has=id=>types.get('Ficha')?.nodes.some(n=>n.props.id===id);
  if(has('ficha:piloto.educacion-ciudad.deseo')&&routesExist('SUBFICHA','CONTIENE_PASO')){
   add(teaching,'strong','1 · Formación del deseo');
   add(teaching,'p','¿Qué diferencia hay entre incorporar la ficha «Formación del oyente», recurrir a un núcleo y desarrollar la exposición en el paso «Educar el deseo»?');
   queryBox(teaching,"MATCH (a:Ficha)-[:SUBFICHA]->(f:Ficha)-[r]->(x)\nWHERE f.id = 'ficha:piloto.educacion-ciudad.deseo'\nRETURN a.titulo, f.titulo, r, x LIMIT 50",'La vista incluye las tres articulaciones y los once interrogantes. Para estudiar una rama por vez, abrí las seis consultas guiadas.');
  }
  function routesExist(...keys){return keys.every(k=>list.some(t=>t.routes.some(r=>r.type===k)));}
  if(has('ficha.ergon.texto')&&routesExist('USA_ARTICULACION','CONTIENE_PROPOSICION')){
   add(teaching,'strong','2 · De la función al bien humano');
   add(teaching,'p','Seguí la proposición sobre la función humana. La primera articulación procura explicarla. Las demás parten de ella. ¿Qué falta justificar para llegar al bien humano?');
   queryBox(teaching,"MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion)\n      -[r:CONTIENE_PROPOSICION]->(p:Proposicion)\nWHERE f.id = 'ficha.ergon.texto'\nRETURN a.titulo, r.rol, p.formulacion LIMIT 50",'Elegí una arista de cada articulación. Compará el rol de la misma proposición en ambas.');
  }
  if(types.get('Articulacion')?.nodes.some(n=>n.props.id==='art.deseo.a')){
   const rec=disclosure(pane,'Formación del deseo · Seis consultas guiadas');
   add(rec,'p','Podés comenzar por la ficha, cotejar el griego y seguir una hipótesis hasta sus fundamentos. ¿Cómo llega el alma a desear lo que reconoce como noble?');
   for(const [i,c] of consultas.entries()){
    const entry=disclosure(rec,(i+1)+' · '+c.title);
    add(entry,'p',c.guide);queryBox(entry,c.query,c.guide);
   }
  }
  if(types.get('Articulacion')?.nodes.some(n=>n.props.id==='art.ergon.lectura_b')){
   const rec=disclosure(pane,'El argumento del érgon · Ocho consultas y tres ampliaciones');
   add(rec,'p','Compará las remisiones con la localización. Después, seguí p03 y examiná qué aportan los nexos a p04. Las dos lecturas conservan abierto el problema.');
   for(const [i,c] of consultasE.entries()){
    const item=disclosure(rec,(i+1)+' · '+c.title);
    add(item,'p',c.guide);queryBox(item,c.query,c.guide);
   }
  }
  if(types.get('Nota')?.nodes.some(n=>n.props.revision_notas)){
   const rec=disclosure(pane,'Notas laterales · Una nota en varios contextos');
   add(rec,'p','La flecha va desde la lectura hacia la nota. Su motivo explica qué aclara en ese lugar. Las notas conservan su voz, referencia y estado.');
   for(const [title,query] of ejemplosNotas){
    const item=disclosure(rec,title);queryBox(item,query,title);
   }
  }
  const filters=add(pane,'div',null,'eg-filters');
  const family=field(filters,'Familia'),search=field(filters,'Buscar en la familia','input'),choose=field(filters,'Tipo de entidad');
  search.type='search';search.placeholder='Tipo o relación';
  opt(family,'','Todas las familias');
  for(const f of new Set(list.map(t=>t.family)))opt(family,f,f);
  const notice=add(pane,'div',null,'eg-notice');notice.setAttribute('role','status');
  const detail=add(pane,'div',null,'eg-detail');
  const scope=disclosure(pane,'Cómo leer el inventario y qué queda fuera');
  add(scope,'p','Contamos nodos del Playground libre, incluidos los del índice. Las flechas describen vínculos registrados en esta lectura. La ausencia de un vínculo no descarta una relación filosófica.');
  const notes=add(scope,'ul');
  const note=s=>add(notes,'li',s);
  if(types.has('Ficha'))note('Subfichas. Buscá SUBFICHA para ver la composición y ADAPTA para ver qué ficha reelabora otra. Ambas se cuentan como Ficha.');
  if(types.has('Interrogante')){
   const items=types.get('Interrogante').nodes;
   const count=k=>items.filter(n=>n.props[k]).length;
   note('Investigación. Entre los interrogantes hay '+count('eje_candidato')+' con eje candidato y '+count('hipotesis')+' con hipótesis registrada. En la tabla abrí la columna n para leer sus propiedades. Una casilla vacía indica que ese dato no se registró aquí.');
  }
  if(!types.has('Comentarista'))note('Comentaristas. Buscá el autor en Fuentes y Comentarios. La autoría se registra como propiedad cuando está disponible.');
  if(!types.has('Paseo'))note('Paseos. El editor de paseos tiene su propio catálogo. Los trayectos de las FAQ y los recorridos de núcleos son otros itinerarios.');
  add(scope,'p','El límite de 50 filas se aplica a cada consulta. Podés buscar cualquier registro del tipo elegido en «Buscar un caso», aunque quede fuera de las primeras 50 filas.');
  const quick=add(pane,'div',null,'eg-example');
  if(example){
   add(quick,'strong','Ejemplo · Del érgon al Libro I');
   add(quick,'p','Seguí la ficha «La determinación de lo propio y del bien humano» hasta sus núcleos. ¿Por qué llegan a la misma unidad? La última flecha se lee hacia atrás, desde la unidad hasta la macrounidad que la contiene.');
   queryBox(quick,example,'Compará los núcleos seleccionados por la ficha y su ubicación en el Libro I.');
  }
  function queryBox(p,q,guide){
   if(!q){add(p,'p','La sintaxis de este tipo todavía no está disponible en el editor.');return;}
   const code=add(p,'pre');add(code,'code',q);
   const bar=add(p,'div',null,'eg-actions');
   function send(run){box.open=false;openQuery(q,guide,run);}
   button(bar,'Ejecutar consulta',()=>send(true),'eg-primary');
   button(bar,'Llevar al editor',()=>send(false));
  }
  function jump(key){
   family.value='';search.value='';refresh(key);choose.focus();
  }
  function refresh(key){
   const needle=norm(search.value.trim()).replace(/\s+/g,'_');
   const selected=list.filter(t=>(!family.value||family.value===t.family)&&
     [t.name,t.label,aliases.get(t.label)||'',...t.routes.flatMap(r=>[r.type,...r.samples.keys()])].some(s=>norm(s).replace(/\s+/g,'_').includes(needle)));
   choose.replaceChildren();
   for(const t of selected)opt(choose,t.label,t.name+' · '+t.nodes.length);
   choose.disabled=!selected.length;
   if(selected.some(t=>t.label===key))choose.value=key;
   notice.replaceChildren();
   if(!selected.length){
    add(notice,'p','Sin coincidencias. Probá otra familia o consultá el alcance del inventario.');
    if(needle.includes('paseo')&&!types.has('Paseo'))add(notice,'p','Los paseos se consultan en el Laboratorio y todavía no figuran como nodos en este grafo.');
    button(notice,'Ver todos los tipos',()=>jump(types.has('Ficha')?'Ficha':list[0].label));
   }
   show();
  }
  function show(){
   detail.replaceChildren();
   const t=types.get(choose.value);if(!t)return;
   add(detail,'div',t.family+' · '+t.label+' · '+t.nodes.length+(t.nodes.length===1?' nodo':' nodos'),'eg-kicker');
   add(detail,'h3',t.name);
   add(detail,'p',t.description);
   if(t.label==='Interrogante')add(detail,'p','En la tabla, la columna eje_candidato indica una agrupación propuesta. Desplegá n para leer la hipótesis cuando esté registrada.','eg-note');
   if(t.nodes.length>50)add(detail,'p','La consulta muestra las primeras 50 filas. Para ver cualquier otra, buscá un caso por título o identificador.','eg-note');
   queryBox(detail,t.query,t.name+' · Abrí la tabla de resultados para comparar los registros.');
   const cases=disclosure(detail,'Buscar un caso entre '+t.nodes.length+(t.nodes.length===1?' registro':' registros'));
   const filter=field(cases,t.label==='Interrogante'?'Pregunta, eje o identificador':t.label==='Fuente'||t.label==='Comentario'?'Título, autor o identificador':'Título, forma o identificador','input');filter.type='search';
   const records=field(cases,'Registro'),result=add(cases,'div');
   function selectCase(){
    result.replaceChildren();
    if(records.selectedIndex<0){add(result,'p','No encontré ese registro.');return;}
    const n=t.nodes[Number(records.value)];
    queryBox(result,singleQuery(n),'Registro de '+t.name+' · Abrí el nodo para leerlo.');
   }
   function filterCases(){
    records.replaceChildren();
    const needle=norm(filter.value.trim());
    t.nodes.forEach((n,i)=>{
     const text=title(n)+' · '+n.key;
     if(norm(text+' '+(n.props.forma||'')+' '+(n.props.gr||'')+' '+(n.props.autor||'')+' '+(n.props.eje_candidato||'')).includes(needle))opt(records,String(i),text);
    });
    records.disabled=!records.length;selectCase();
   }
   filter.addEventListener('input',filterCases);records.addEventListener('change',selectCase);
   cases.addEventListener('toggle',()=>{if(cases.open&&!records.length)filterCases();});
   add(detail,'h4','Relaciones registradas');
   if(!t.routes.length){add(detail,'p','Este tipo no tiene vínculos en la lectura cargada.');return;}
   add(detail,'p','La flecha va del origen al destino. La cantidad indica vínculos. Abrí la columna r para leer los datos de cada relación.','eg-note');
   const menu=field(detail,'Origen → destino');
   const needle=norm(search.value.trim()).replace(/\s+/g,'_');
   for(const [i,r] of t.routes.entries())opt(menu,String(i),r.from+' → '+r.type+' → '+r.to+' ('+r.count+')');
   const hit=needle?t.routes.findIndex(r=>[r.type,...r.samples.keys()].some(v=>norm(v).replace(/\s+/g,'_').includes(needle))):-1;
   const pick=hit>=0?hit:t.routes.findIndex(r=>r.type===preferred.get(t.label));
   if(pick>=0)menu.selectedIndex=pick;
   const path=add(detail,'div',null,'eg-route');
   function describe(){
    path.replaceChildren();
    const r=t.routes[menu.selectedIndex],other=r.from===t.label?r.to:r.from;
    add(path,'strong',(other===t.label?'Entre pares':r.from===t.label?'Saliente':'Entrante')+' · '+r.type+' · '+r.count+(r.count===1?' vínculo':' vínculos'));
    const sample=add(path,'div',null,'eg-sample');
    for(const [caption,n] of [['Origen',r.first[0]],['Destino',r.first[1]]]){
     const line=add(sample,'div');add(line,'strong',caption);add(line,'span',n.label);
    }
    const examples=Array.from(r.samples);
    let selector;
    if(examples.length>1){
     selector=field(path,'Lectura del ejemplo');
     examples.forEach(([verb],i)=>opt(selector,String(i),verb));
     const i=examples.findIndex(([verb])=>needle&&norm(verb).replace(/\s+/g,'_').includes(needle));
     if(i>=0)selector.selectedIndex=i;
     add(path,'p','Cada opción muestra un caso. La consulta recupera todos los roles de este tipo de relación.','eg-note');
    }
    const examplePane=add(path,'div');
    function display(){
     examplePane.replaceChildren();
     showRelation(examplePane,graph,examples[selector?.selectedIndex??0][1],{sample:true});
    }
    selector?.addEventListener('change',display);display();
    queryBox(path,r.query,r.description+' Consultá la columna r para ver el vínculo.');
    if(other!==t.label)button(path,'Explorar '+types.get(other).name,()=>jump(other),'eg-next');
   }
   menu.addEventListener('change',describe);describe();
  }
  for(const el of [family,search])el.addEventListener(el===family?'change':'input',()=>refresh(choose.value));
  choose.addEventListener('change',show);
  refresh('Ficha');
 });
}
