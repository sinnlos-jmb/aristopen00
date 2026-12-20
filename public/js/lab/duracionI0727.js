import {vincularTeleios,preguntaDeFondo} from './teleiosI0727.js';
// EN I.7, §27. El enigma es una pregunta nuestra. El eje queda en construcción.
const paso='editorial:faq.lab.felicidad:p6', ficha='editorial:faq.lab.felicidad';
const pregunta='ergon:h.ergon.vida', examen='examen:vida.entera', enigma='enigma:duracion.bondad';
const tiempo='Felicidad y tiempo', golondrina='subunidad:1098a18-20';
const argumento='prop.ergon.p04', bien='nucleo:n04';
const claves=[pregunta,examen,enigma];

export const ejemploTiempo={
 title:'Duración y bondad',
 query:"MATCH (i:Interrogante)-[r]->(x)\nWHERE i.id = 'h.ergon.vida'\nRETURN i.titulo, r, x.titulo",
 guide:'Abrí «Duración y bondad» con doble clic para comparar los pasajes. La pregunta sigue abierta.'
};

export function agregarDuracion(b){
 const {graph:{nodes},node,link}=b;
 const p=nodes.get(paso)?.props, q=nodes.get(pregunta)?.props;
 if(p?.sub_id!=='1100a3-5'||!q?.referencias?.includes(argumento)||!q.referencias.includes(bien))
  throw Error('No se reconocen el paso 6 o las referencias de la pregunta sobre una vida entera.');
 const comentario='En I.7, la golondrina ilustra por qué un solo día es insuficiente. En I.9, Aristóteles retoma la exigencia de una virtud completa en una vida entera al considerar los reveses de la fortuna.';
 Object.assign(p,{comentario,texto:comentario,sub_ids:['1098a18-20',p.sub_id]});
 link(paso,golondrina,'SE_APOYA_EN',{rol:'primera formulación',voz:'nuestra'});
 Object.assign(q,{texto:q.suelo+' '+q.limite,eje_candidato:tiempo,estado_eje:'en construcción'});
 link(pregunta,bien,'REMITE_A_NUCLEO',{rol:'núcleo',fuente:'referencias'});
 link(pregunta,argumento,'REMITE_A_PROPOSICION',{rol:'proposición',fuente:'referencias'});
 node(examen,'Examen',{
  id:'vida.entera',titulo:'¿Basta un día de actividad excelente para que alguien sea feliz?',
  voz:'nuestra',tipo:'comprension',texto:'Elegí la conclusión que permite la imagen de la golondrina.',
  opciones:[
   {texto:'Sí, si ese día la actividad es excelente.',correcta:false,explicacion:'El pasaje acaba de exigir una vida entera. Una jornada permite considerar la actividad realizada ese día.'},
   {texto:'Un día es insuficiente, aunque sea excelente.',correcta:true,explicacion:'La comparación excluye un solo día y un breve tiempo. Deja sin fijar una cantidad de años y sin afirmar que la duración baste.'},
   {texto:'Alcanza con que la vida sea larga.',correcta:false,explicacion:'La duración por sí sola no garantiza la actividad según la virtud. Volvé a leer el final de la definición.'}
  ]});
 node(enigma,'Interrogante',{
  id:'duracion.bondad',tipo:'enigma_abierto',titulo:'Duración y bondad',voz:'nuestra',estado:'abierto',
  pregunta:'Si la duración no agrega bondad a lo bueno, ¿por qué la felicidad, que es el bien humano, requiere una vida entera?',
  texto:'En I.6 se compara el grado de una cualidad. En I.7 se pregunta qué hace falta para llamar feliz a alguien. ¿Qué cambia al pasar de juzgar una acción a juzgar una vida?',
  desarrollo:[
   'I.6 · Dos superficies son igualmente blancas hoy. Una conserva su blancura durante años. ¿Era más blanca hoy por eso? Aristóteles discute si la eternidad del Bien lo vuelve más bueno.',
   'I.7 · Una golondrina puede ser una señal de primavera. ¿Qué permite afirmar una jornada justa acerca de la vida de quien actuó así? La pregunta cambia de escala.',
   'I.10 · Imaginá a dos personas que hoy cumplen la misma promesa con igual firmeza. Sabemos que una ha sostenido su palabra aun cuando le costó mucho. De la otra solo conocemos lo ocurrido hoy. ¿Qué diferencia hay entre lo que sabemos y lo que efectivamente han vivido?',
   'Probá cambiar el caso. Ahora conocés ambas vidas. En una, el acto fue excepcional. En la otra, expresa una práctica sostenida. ¿El tiempo solo permite reconocer la diferencia o también hace posible esa forma de vivir?',
   'En 1100b11–22, Aristóteles atribuye firmeza (βεβαιότης) a las actividades según la virtud. Una acción justa puede ser excelente hoy. La fidelidad a un compromiso que dura años requiere volver a elegir y actuar cuando las circunstancias cambian. ¿Cuál de estas dos cosas se parece más a la felicidad?',
   'Contrapunto para IX.8, 1169a · Quien arriesga la vida por sus amigos puede preferir un año noble a muchos años mediocres. ¿En qué sentido podría ser entera una vida breve? Es una comparación editorial pendiente de cotejo en nuestra edición del Libro IX.'
  ]});
 link(pregunta,examen,'EXAMINA',{rol:'examinación'});
 link(pregunta,enigma,'ABRE_PREGUNTA',{rol:'enigma abierto'});
 link(examen,golondrina,'SE_APOYA_EN',{rol:'ejemplo'});
 link(examen,'subunidad:1098a16-18','SE_APOYA_EN',{rol:'definición'});
 for(const [ref,rol] of [['1096b3-5','lo blanco'],['1098a18-20','la golondrina'],['1100b11-15','la firmeza'],['1101a13-16','la vida entera']])
  link(enigma,'subunidad:'+ref,'SE_APOYA_EN',{rol,voz:'nuestra'});
 link(enigma,'nucleo:n09','REMITE_A_NUCLEO',{rol:'vida mortal'});
 vincularTeleios(b);
}

// Una sola fuente para la pantalla y la copia autónoma.
export function proyectarDuracion(graph,data){
 if(!graph.nodes.has(enigma))return;
 const {D,sections,parent}=data;
 const props=k=>graph.nodes.get(k).props;
 const destinos=k=>[...graph.edges.values()].filter(e=>e.from===k).map(e=>e.to);
 const paso6=props(paso),momento=parent[golondrina];
 const lista=D[ficha].links;
 if(!lista.includes(momento))lista.splice(lista.indexOf(parent['subunidad:'+paso6.sub_id]),0,momento);
 sections[tiempo]=[...claves];
 const q=props(pregunta),e=props(examen),a=props(enigma);
 D[pregunta]={kind:'Interrogante',title:q.pregunta,meta:'Pregunta del érgon',desc:q.texto,
  links:[bien,golondrina,examen,enigma],proposicion:argumento};
 D[examen]={kind:'Examinación',title:e.titulo,meta:'Comprensión',desc:e.texto,opciones:e.opciones,links:destinos(examen)};
 D[enigma]={kind:'Enigma',title:a.titulo,meta:'Abierto',desc:a.pregunta,more:[a.texto,...a.desarrollo,preguntaDeFondo(graph)].join('\n\n'),links:destinos(enigma).filter(k=>graph.nodes.get(k)?.label!=='Interrogante')};
 D[bien].links=[...new Set([pregunta,...D[bien].links])];
 for(const k of claves)for(const id of D[k].links)if(!D[id])throw Error('Destino pendiente en la lectura de §27 · '+id);
}
