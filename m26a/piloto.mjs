// M2.6a · Cierre libro uno · El caso de Filón es una ficción pedagógica.
export function cierreUno(el,data,volver,esc){
 const pasos=[
 ['¿Qué vimos hacer al niño?',45,
 'Un muchacho más fuerte derribó ayer a Filón. Hoy, al verlo acercarse, Filón da un paso atrás. Otro niño, que ya ha luchado dos veces, se adelanta para ocupar su lugar. Su maestro lo llama. «Es tu turno. Vuelve y deja descansar a tu compañero». Filón vuelve a la arena y lucha hasta que el maestro da por terminado el ejercicio.',
 ['«Filón, ya eres valiente».','«Has vuelto a luchar y has dado descanso a tu compañero».','«Has hecho bien en escucharme».'],
 ['Atribuís a Filón una virtud. ¿Sabemos si volvió por lo noble de la acción, por vergüenza ante los demás o por temor a desagradar al maestro? ¿Qué habría que observar en otras ocasiones?',
 'Señalás lo que hizo y el bien que de ello resultó para otro. ¿Sabemos ya si Filón volvió para que su compañero pudiera descansar? El efecto de su acción nos invita a preguntar por su motivo.',
 'Reconocés su disposición a escuchar en esta ocasión. ¿A qué prestó atención Filón? Pudo oír que era su turno. Pudo advertir, además, el cansancio de su compañero. ¿Qué aprendería en cada caso?'],
 'En §45 el elogio (ἔπαινος) corresponde a la virtud y el encomio (ἐγκώμιον) a las obras. Aquí ἔργον es «obra». En §25 es «función propia». Con «nos dispone a hacer lo noble» (πρακτικοὶ τῶν καλῶν) expresamos lo que la virtud nos permite hacer. En la Retórica, σημεῖον es «signo» y ἕξις, «disposición». Una frase de reconocimiento puede señalar una obra sin constituir por sí sola un encomio.'],
 ['¿Qué queda cuando nadie actúa?',32,
 'Esa noche Filón duerme. Imaginá que, al cabo de los años, llega a ser valiente. También entonces habrá noches en que duerma. ¿En qué podría diferir el sueño del niño del sueño del hombre valiente?',
 ['En lo que hace mientras duerme','En lo que conserva al dormir'],
 ['En ambos casos duerme. ¿Dónde buscarías entonces la diferencia?','Una disposición puede permanecer mientras su ejercicio se interrumpe. ¿Qué permitiría reconocerla al despertar?'],
 'Elegimos «disposición» para ἕξις y «actividad» para ἐνέργεια. El paralelo con posesión y uso permite distinguir tener y ejercer.'],
 ['¿Qué ocurre con el deseo?',51,
 'Pasan los años. Después del ejercicio, Filón tiene hambre. Antes le costaba esperar a que todos recibieran su parte de pan. Hoy deja el último trozo para el compañero que aún no ha comido. ¿Cómo imaginás que lo hace?',
 ['Con esfuerzo, porque quiere comerlo','Con gusto, al pensar en su compañero'],
 ['Puede escuchar a la razón aun cuando su apetito se le resista. ¿Cambiaría algo si aprendiera a alegrarse de lo que ahora hace con esfuerzo?','Imaginaste una concordancia. ¿Cómo la distinguirías del gusto por recibir el elogio de los demás?'],
 '«Está dispuesta a escucharla y a obedecerla» recoge κατήκοον καὶ πειθαρχικόν. «Concuerda al unísono» conserva la imagen de ὁμοφωνεῖ.'],
 ['¿Qué significa decidir por sí mismo?',52,
 'Filón, ya adulto, vuelve a la palestra. El maestro dice ante los jóvenes que el más valiente es siempre el que nunca retrocede. Filón recuerda una ocasión en que dio un paso atrás para evitar que su compañero cayera sobre una piedra. «Maestro, ¿también entonces debí mantenerme firme?». ¿Qué te gustaría saber acerca de su intervención?',
 ['Si esperaba lucirse ante los jóvenes','Si quiso examinar con su maestro qué es el coraje'],
 ['Una objeción acertada también puede buscar el aplauso. ¿Cómo reconocería Filón en sí mismo ese deseo?','El amor a la verdad podría moverlo a disentir. ¿Estaría igualmente dispuesto a dejarse corregir por su maestro?'],
 'En §52, ἦθος es «carácter». Distinguimos ἔθος, «hábito» (§9), de ἐθισμός, «habituación» (§29). En §50 traducimos el verbo de la familia de προαίρεσις por «decidimos». En §13 el dual ἀμφοῖν φίλοιν se conserva en «aunque ambos nos sean queridos».']]
 const nodos={
 obra:['Obra · ἔργον',45,'Vimos a Filón volver a la arena. ¿Qué revela su obra acerca de su carácter?','elogio ejercicio decidir'],
 elogio:['Elogio · ἔπαινος',44,'¿Qué referencia emplea quien elogia? ¿Qué aprenderá Filón a valorar?','obra virtud deseo verdad'],
 decidir:['Decisión · προαίρεσις',50,'Una decisión puede encontrar resistencia. ¿Qué media entre decidir y obrar?','deseo ejercicio virtud'],
 ejercicio:['Actividad · ἐνέργεια',32,'Una disposición puede quedar inactiva. La felicidad exige ejercicio.','obra virtud felicidad'],
 virtud:['Virtud · ἀρετή',52,'La disposición digna de elogio permite preguntar por la excelencia del ejercicio.','ejercicio alma felicidad'],
 alma:['Alma · ψυχή',47,'La formación humana lleva al político a estudiar el alma.','naturaleza irracional razon virtud'],
 irracional:['Lo irracional · ἄλογον',51,'La distinción es funcional. Lo vegetativo y lo desiderativo participan de manera distinta.','alma vegetal deseo'],
 vegetal:['Lo vegetativo',51,'No participa de la razón.','irracional naturaleza'],
 deseo:['Lo desiderativo · ὀρεκτικόν',51,'Dentro de lo irracional, lo desiderativo puede escuchar a la razón y concordar con ella.','irracional razon decidir'],
 razon:['Lo que tiene λόγος',26,'Una parte posee razón y piensa. Otra la tiene en cuanto está dispuesta a obedecerla.','alma deseo recta verdad'],
 recta:['Recta razón · ὀρθὸς λόγος',51,'Pregunta nuestra para más adelante. ¿Cómo se aprende a concordar con la recta razón? La expresión no aparece aquí.','razon virtud'],
 naturaleza:['Naturaleza · φύσις',36,'Hipótesis nuestra. ¿Qué receptividad natural presupone la educación del deseo?','alma deseo divino'],
 felicidad:['Felicidad · εὐδαιμονία',27,'El argumento de la función conduce al ejercicio excelente en una vida entera.','ejercicio virtud divino'],
 verdad:['Honrar la verdad · ἀλήθεια',13,'Aristóteles habla de amigos. Trasladamos la pregunta a la palestra. ¿Puede Filón honrar al maestro disintiendo de él?','razon elogio decidir'],
 divino:['Lo divino · τὸ θεῖον',45,'El principio y la causa de los bienes se consideran dignos de honor y divinos. ¿Cómo ilumina esto la vida humana?','felicidad naturaleza']}
 const fuente=p=>{const t=data.check.paragraphs.get(p);return '<details><summary>Leer EN I.'+t.chapter+' · §'+p+'</summary><div class="doble"><p lang="grc">'+esc(t.gr)+'</p><p>'+esc(t.es)+'</p></div></details>'}
 const h=id=>data.pilot.horizontes_abiertos.find(t=>t.id===id)?.pregunta
 let i=-1,camino=['obra'],respuestas={}
 const vistos=new Set()
 const btn=(k,t)=>'<button type="button" class="btn" data-cierre="'+k+'">'+esc(t)+'</button>'
 function grafo(){
 const k=camino.at(-1),[nombre,p,t,vecinos]=nodos[k]
 return '<small>'+camino.map(v=>esc(nodos[v][0])).join(' → ')+'</small><h3>'+nombre+'</h3>'+t+fuente(p)+'<div class="ramas">'+vecinos.split(' ').map(v=>btn('ir-'+v,'↳ '+nodos[v][0])).join('')+'</div>'+(camino.length>1?btn('atras','← Volver un nodo')+btn('raiz','Reiniciar grafo'):'')
 }
 const preguntas=()=>['h_escuchar_decidir','h_escuchar_disentir'].map(id=>h(id)).filter(Boolean).map(t=>'<p>★ '+esc(t)+'</p>').join('')
 const intro=()=>`
 <section><small>Una escena imaginada en la palestra griega</small>
 <h2>El problema</h2>
 <p>A Filón (Φίλων) le gusta ver luchar a los mayores. Imita sus movimientos en la arena. Pero en las mañanas frías le cuesta dejar el manto. Cuando tiene hambre, procura abreviar el ejercicio para ir a comer. Y cuando la lucha se vuelve áspera, suele ceder su turno a otro.</p>
 <p>Su maestro le pide que vuelva. Filón le hace caso, aunque todavía no sabe juzgar por sí mismo cuándo conviene insistir y cuándo sería mejor detenerse.</p>
 <p><strong>¿Cómo aprende a decidir por sí mismo quien comienza obedeciendo a otro?</strong></p></section>
 <aside><h2>Nuestra primera respuesta</h2>
 <p>Al volver a la arena, Filón puede empezar a reparar en algo que hasta entonces apenas advertía. Cada vez que se aparta, otro tiene que luchar en su lugar. Con la práctica podría llegar a importarle el cansancio del compañero tanto como el suyo.</p>
 <p>Imitar y seguir indicaciones le dan ocasiones de actuar. Si su deseo es por naturaleza receptivo a la razón, quizá esas mismas acciones lo ayuden a adquirir una disposición para reconocer lo noble y decidir hacerlo por ello mismo.</p>
 <p>Pero también podría hacerse muy hábil en complacer al maestro. <strong>¿Qué está aprendiendo a amar Filón?</strong> ¿Y si un día tuviera buenas razones para disentir de quien le enseñó a escuchar?</p></aside>
 <details><summary>¿Cómo se aprende a obrar bien? · Una anticipación del Libro II</summary>
 <p>En II.1, 1103a26–b2, Aristóteles explica que llegamos a ser justos realizando acciones justas. La misma clase de acción que sirve para aprender puede luego ser ejercicio de lo aprendido.</p>
 <p>En II.4, 1105a28–b9, importa también cómo actúa quien ya posee la virtud. Ha de saber lo que hace, decidir hacerlo por ello mismo y obrar desde una disposición firme. ¿Qué cambia entre la primera vez que Filón vuelve a la arena y el día en que sabe dar razones de lo que hace?</p></details>
 <details><summary>Lo voluntario y la decisión · Una anticipación del Libro III</summary>
 <p>Filón puede volver de buen grado. En EN III.2, 1111b7–9, Aristóteles incluye a los niños en lo voluntario (ἑκούσιον) y distingue de ello la decisión (προαίρεσις). Que el niño obedezca de buen grado deja abierta la pregunta por el desarrollo de su capacidad de decidir.</p>
 <p>En III.12, 1119b13–18, compara al niño que vive según la indicación del pedagogo con la parte apetitiva que sigue a la razón. El maestro de la palestra pertenece a nuestro ejemplo. La comparación nos invita a volver a §51.</p>${fuente(51)}</details>
 <details><summary>Templanza, resistencia y coraje · Nuestra conjetura</summary>
 <p>El hambre despierta el deseo de comer. Para la templanza (σωφροσύνη) importa qué se desea, cuánto y cuándo. Soportar el frío o la fatiga plantea la cuestión de la resistencia. Cuando Filón teme otra caída, se abre una pregunta por el coraje (ἀνδρεία) y por aquello que merece afrontarse.</p>
 <p>¿Podría el hábito de evitar toda incomodidad dificultarle luego hacer frente a lo que teme? Una lucha de práctica apenas permite plantear el problema. El caso principal que examina Aristóteles es el peligro de muerte en la guerra. Véase EN III.6–7 y III.10–12.</p></details>`
 function balance(){
  const frase=data.check.paragraphs.get(45).es.match(/El elogio \(ἔπαινος\).*?\(ψυχικῶν\)\./su)?.[0]
  return `<section><h3>La obra y la virtud · EN I.12 §45</h3>
  ${frase?'<blockquote>'+esc(frase)+'</blockquote>':''}
  <p>Vimos a Filón volver y a su compañero descansar. Podemos reconocer el valor de lo que hizo. Aún nos queda averiguar qué lo movió y cómo obrará en otras circunstancias.</p>
  <p>En la <i>Retórica</i> I.9, 1367b, leemos «Las obras son signos de la disposición» (<span lang="grc">τὰ δ᾽ ἔργα σημεῖα τῆς ἕξεώς ἐστιν</span>). Traducción provisional nuestra. ¿Qué más querrías saber antes de llamar valiente a Filón?</p>
  <div class="esquema"><strong>«Vuelve y deja descansar a tu compañero»</strong><div>↓</div>
  <b>Filón vuelve a la lucha</b><div>¿Qué reconocemos?</div>
  <div class="opciones"><div>El carácter<br><b>«Ya eres valiente»</b></div><div>La obra<br><b>«Has vuelto»</b></div><div>La obediencia<br><b>«Me has escuchado»</b></div></div>
  <div>↓</div><strong>¿Qué permanece cuando deja de actuar? · §32</strong></div>
  <details><summary>¿Cuánto elogiar? · Analogía nuestra con la μεσότης</summary>
  <p>Si el maestro calla, Filón podría creer que su esfuerzo pasó inadvertido. Si lo proclama valiente, podría llevarlo a temer más la pérdida de ese título que el daño de una lucha imprudente.</p>
  <p>Por analogía con el término medio entre exceso y defecto, preguntamos a quién conviene elogiar, por qué, cuándo, cómo y en qué medida. Imaginemos otra intervención del maestro. «Filón, ¿viste cómo respiraba tu compañero cuando volviste?». ¿Hacia dónde dirige ahora la atención del niño?</p></details></section>`
 }
 function cierre(){
  return `<aside><h2>¿Puede el discípulo honrar al maestro disintiendo de él?</h2>
  <p>En §13, al examinar las ideas de sus amigos, Aristóteles considera un deber sagrado honrar más la verdad, «aunque ambos nos sean queridos» (ἀμφοῖν φίλοιν).</p>${fuente(13)}
  <p><strong>Hipótesis nuestra.</strong> Quizá Filón honre a su maestro al someter a examen, junto con él, aquello que aprendió en la palestra. La atención que de niño prestaba a sus palabras se dirige ahora también a las razones que podrían hacerlas verdaderas o falsas.</p>
  <p>¿Y si buscar todavía el juicio de alguien prudente fuera compatible con decidir por uno mismo? Compará §§10 y 51.</p>${fuente(10)+fuente(51)}
  <h3>Formación humana · Dos interrogantes abiertos</h3>${preguntas()}
  <details><summary>Otras preguntas del recorrido</summary>${['h_medida_elogio','h_obrar_virtuoso','h_hexis_capacidad'].map(h).filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')}</details></aside>`
 }
 function pintar(){
 const s=pasos[i]
 el.innerHTML=`<main class="paseo-inner ci26"><style>
 .ci26{max-width:920px;margin:auto;padding:1rem;line-height:1.6;overflow-wrap:anywhere}.ci26 h1,.ci26 h2{line-height:1.2}.ci26 button{white-space:normal;height:auto;margin:.3rem;padding:.65rem;cursor:pointer}.ci26 details,.ci26 section,.ci26 aside{margin:1em 0;padding:1em;border:1px solid color-mix(in srgb,currentColor 24%,transparent);border-radius:12px}.ci26 summary{cursor:pointer;font-weight:bold}.ci26 .doble,.ci26 .ramas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,215px),1fr));gap:1rem}.ci26 .doble p{white-space:pre-line}.ci26 [lang=grc]{font-family:Georgia,serif}.ci26 aside{border-left:4px solid #b18b4c}.ci26 .flujo{text-align:center;padding:.6rem}.ci26 .flujo b{display:block;border:1px solid currentColor;border-radius:8px;padding:.55rem;max-width:30em;margin:auto}.ci26 .ramas{border-top:1px solid currentColor;margin-top:1em;padding-top:.7rem}
 .ci26 .esquema{text-align:center;margin:1.2rem 0;padding:1rem;background:color-mix(in srgb,currentColor 4%,transparent);border-radius:12px}
 .ci26 .opciones{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:.7rem;margin:.8rem auto}
 .ci26 .opciones>*{padding:.7rem;border:1px solid currentColor;border-radius:9px}
 .ci26 button[aria-pressed=true]{box-shadow:inset 0 0 0 3px currentColor}
 .ci26 .opciones button{margin:0;width:100%;line-height:1.45}
 .ci26 .opciones button small{display:block;font-weight:400}
 .ci26 blockquote{margin:1em .2em;padding-left:1em;border-left:3px solid #b18b4c}
 .ci26 h2{scroll-margin-top:6rem}
 </style>${btn('salir','← Paseos')} <small>Cierre libro uno · Piloto editorial</small>
 <h1 tabindex="-1">De obedecer a decidir</h1>
 ${i<0?intro()+btn('sig','Empezar · En la palestra'):`<section>
 <small>Parada ${i+1} de 4 · Ejemplo nuestro · §${s[1]}</small><h2 tabindex="-1">${s[0]}</h2><p>${s[2]}</p>
 ${i===0?'<h3>En el lugar del maestro, ¿qué le dirías a Filón?</h3><p>Probá las tres respuestas. Podés volver a cualquiera para compararlas.</p>'+fuente(45):fuente(s[1])}
 <div class="opciones" role="group" aria-label="Respuestas">${s[3].map((t,j)=>`<button type="button" class="btn" data-cierre="op${j}" aria-pressed="${respuestas[i]===j}">${esc(t)}</button>`).join('')}</div>
 <div aria-live="polite" id="reflexion">${reflexion()}</div>
 ${i===0?'<div id="lectura45">'+balance()+'</div>':''}
 <details><summary>Decisiones filológicas · §${s[1]}</summary><p>${s[5]}</p>${i===0?fuente(25):i===3?fuente(9)+fuente(29)+fuente(50):''}</details>
 ${i===3?cierre():''}
 ${btn('ant','← Anterior')}${i<3?btn('sig','Siguiente · §'+pasos[i+1][1]+' →'):btn('inicio','Volver al comienzo')}</section>`}
 <details><summary>El paseo de un vistazo · Hipótesis de formación</summary><div class="flujo"><b>Filón imita a los mayores y escucha al maestro</b>↓ ¿Qué reconoce el elogio?<b>Volver a la lucha · La obra visible · §45</b>↓ ¿Qué permanece al dejar de actuar?<b>La disposición · §32</b>↓ ¿Qué cambia en el deseo? · §51<div class="doble"><b>Obedecer con resistencia</b><b>Concordar con la razón</b></div>↓ ¿Qué aprende a valorar?<b>Decidir por lo noble mismo · El carácter · §52</b>↓ ¿Hasta dónde lleva la escucha?<b>Disentir por amor a la verdad · §13</b></div></details>
 <section><h2>Explorar las conexiones</h2><p>Elegí un nodo vecino. Las conexiones son caminos de lectura. La virtud permite preguntar por la calidad de la actividad en cada caso.</p><div id="red26" aria-live="polite">${grafo()}</div></section></main>`
 el.querySelector(i<0?'h1':'h2').focus()
 }
 function reflexion(){
  const j=respuestas[i]
  if(j==null)return ''
  const ideas=pasos[i][4]
  if(i!==0)return '<aside>'+ideas[j]+'</aside>'
  const anteriores=[...vistos].filter(k=>k!==j)
  const card=k=>'<p><strong>'+['El carácter','La obra','La obediencia'][k]+'</strong></p><p>'+ideas[k]+'</p>'
  return '<aside>'+card(j)+'<small>'+vistos.size+' de 3 respuestas exploradas</small></aside>'+
   (anteriores.length?'<details><summary>Comparar con lo que exploraste</summary>'+anteriores.map(card).join('')+'</details>':'')
 }
 function click(e){
 const b=e.target.closest('[data-cierre]');if(!b)return
 const k=b.dataset.cierre
 if(k==='salir'){el.removeEventListener('click',click);volver();return}
 if(k.startsWith('op')){
 respuestas[i]=Number(k[2])
 el.querySelectorAll('[data-cierre^="op"]').forEach((a,j)=>a.setAttribute('aria-pressed',String(j===respuestas[i])))
 if(i===0){vistos.add(respuestas[i])}
 el.querySelector('#reflexion').innerHTML=reflexion();return}
 if(['sig','ant','inicio'].includes(k)){i=k==='inicio'?-1:i+(k==='sig'?1:-1);pintar();return}
 if(k==='raiz')camino=['obra'];else if(k==='atras')camino.pop();else camino.push(k.slice(3))
 const r=el.querySelector('#red26');r.innerHTML=grafo();r.querySelector('h3').tabIndex=-1;r.querySelector('h3').focus()
 }
 el.addEventListener('click',click);pintar()
}
