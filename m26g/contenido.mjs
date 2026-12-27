// Decisiones editoriales del piloto. Cada grupo recupera una pregunta ya trabajada.
export const repasoFedro=[
 {tema:'La obra y la disposición',fichas:['completo',2,0]},
 {tema:'El deseo y el placer',fichas:['inicio',1,6]},
 {tema:'El juicio y la enseñanza',fichas:[7,8]}
]
export const vueltaFedro={
 titulo:'Al volver, ¿qué ha cambiado?',
 texto:'En cada circuito volvemos al mismo concepto. ¿Podría esa vuelta dejarnos ver una transformación de quien actúa o de la relación con los demás?',
 cambios:[
 'Formación · Fedro vuelve a ejercitarse. Esta vez puede contar con una disposición que antes estaba adquiriendo.',
 'Educación del deseo · Vuelve a relevar al compañero. Ahora podría alegrarlo el descanso del otro, incluso si nadie lo elogia.',
 'Investigación · Vuelve a repartir las tareas. Advertir la mano lastimada de un compañero le permite revisar el criterio que él mismo propuso.',
 'Educación intergeneracional · Vuelve a oírse la pregunta por el turno. Ahora es otro muchacho quien espera de Fedro una razón.'
 ],
 limite:'Una repetición también puede consolidar un vicio. ¿Cómo distinguir una vuelta que nos acerca a la excelencia de otra que nos aleja de ella?'
}
export function contextoFedro(parrafos){
 const v=vueltaFedro
 let texto=[
 'Sos un interlocutor filosófico de Ágora. Conversá en castellano con quien acaba de recorrer «De obedecer a decidir». Respondé a su pregunta libre, con precisión y de manera accesible. Podés discutir críticamente la hipótesis. No tomes otro examen. Si hacés una pregunta, dejá lugar para que el lector responda.',
 'Separá pasaje, interpretación y conjetura. Citá por § solo los textos adjuntos y distinguí las paráfrasis. Para otros libros señalá los límites de lo que podés verificar. No inventes palabras griegas ni citas. No presentes como tesis de Aristóteles la lectura de ἀλήθεια como desocultamiento ni nuestro itinerario de formación.',
 'Caso creado por el equipo. Fedro obedece al maestro, vuelve a la lucha y deja descansar al compañero. El maestro considera qué elogiar. Fedro duerme. En la escena del pan, deja el último trozo. Importa distinguir el acatamiento de la concordancia del deseo con la razón. El paseo pregunta cuándo decide por lo noble mismo. Todos reciben pan, pero el mismo muchacho recoge siempre los objetos. Fedro disiente del maestro, propone turnos y examina sus propias razones. Al final ocupa su lugar. §13 habla de los amigos y la verdad. El traslado al maestro es nuestro.',
 'Hipótesis abierta del proyecto. '+v.texto,...v.cambios,v.limite,
 'Exploramos las relaciones entre λόγος, ἀρετή y ἐνέργεια. El ejercicio podría revelar nuevas posibilidades de acción. El entusiasmo de Fedro solo sugiere un horizonte de semejanza con lo divino.',
 'Ética nicomáquea, Libro I. Traducción del proyecto con glosas griegas.'
 ].join('\n')
 const incluidos=[]
 for(const n of [45,32,51,52,13,33,27]){
  const p=parrafos.get(n)
  if(!p?.es)continue
  const linea='\n§'+n+' '+p.es
  if(texto.length+linea.length<=12000){texto+=linea;incluidos.push(n)}
 }
 return {texto,incluidos}
}
export function perfilesFedro(status){
 const nombres={luna:'Luna',terra:'Terra',sol:'Sol'}
 return Object.keys(nombres).flatMap(k=>['dit','openai'].flatMap(provider=>{
  const id=provider+'-'+k
  const p=status?.profiles?.find(t=>t?.id===id&&t.provider===provider)
  return p?[{id,nombre:nombres[k]+' · '+(provider==='dit'?'DIT':'OpenAI'),modelo:p.model}]:[]
 }))
}
export function consultaFedro(s,prompt,requestId){
 if(s.paso!==3||!s.perfiles.some(p=>p.id===s.perfil)||s.turnos.length>=3||s.fin||!prompt.trim())throw Error('Revisá el repaso, el perfil y los turnos disponibles.')
 const anterior=s.turnos.at(-1)
 return {requestId,profile:s.perfil,role:'maestro',length:'media',format:'texto',context:s.contexto.texto,prompt:prompt.trim(),...(anterior?{previousId:anterior.id}:{})}
}
