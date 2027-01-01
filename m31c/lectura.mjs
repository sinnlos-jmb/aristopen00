// Listas de búsqueda para II.1. Un cotejo por forma nunca crea un vínculo editorial.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {edicionII,mapaLectura} from '../public/js/reader/text.js'
import {validarEstructura,huellaEstructura} from '../public/js/lab/estructuraII.js'
export const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex')
export function exigir(v,s){if(!v)throw Error(s)}
function leer(p,h){
 const t=readFileSync(new URL(p,import.meta.url),'utf8').replaceAll('\r\n','\n')
 exigir(!h||sha(t)===h,'Revisar archivo de base '+p)
 return JSON.parse(t)
}
export const ed=leer('../m31a/edicion.json','7fc7513524fe275abc2c6f4ae1b294a4d19bc4d9aeda779012ebe279fe685808')
export const borrador=leer('../m31a/tagueo.json','6a75f35918711bbc876228e15816dc74b46c4f7e850ebdd1cdc0ace4aa6b3379')
export const estructura=leer('../m31b/estructura.json')
export const libro=edicionII(ed)
export const norma=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ς','σ').trim()
const filas=[
 ['φύσις','naturaleza','phusis physis','φύσει φύσιν','S04 y S07 distinguen el origen y la aptitud.'],
 ['φύω','aptitud natural','pephuka phuo','πεφυκότων πεφυκόσι','Comparar la piedra con quienes pueden recibir las virtudes.'],
 ['δύναμις','capacidad','dunamis dynamis potencia','δυνάμεις','En S08, el orden de adquisición se refiere a lo que nos llega por naturaleza.'],
 ['ἐνέργεια','actividad','energeia energeia_actividad','ἐνεργείας ἐνεργειῶν','Distinguir el sustantivo y la forma verbal de S10.'],
 ['ἐνεργέω','ejercer una actividad','energeo','ἐνεργήσαντες','Mantener abierta la dificultad hasta II.4.'],
 ['ἕξις','disposición','hexis','ἕξεις','Cotejar S22 y S24 con I.8 §32 y I.13 §52.'],
 ['ἔθος','hábito','ethos habito','ἔθους','En S03 interesa la proximidad entre hábito y ética.'],
 ['ἦθος','carácter','ethos caracter','','La transliteración ethos puede ocultar la diferencia entre η y ε.'],
 ['ἐθίζω','habituar','ethizo habituacion','ἐθίζεται ἐθισθείη ἐθίζῃ ἐθίζοντες ἐθιζόμενοι ἐθίζεσθαι','Comparar la dirección de la acción en S13 y S20.'],
 ['ἠθικός','ético','ethikos etica','ἠθικῆς ἠθικὴ ἠθικῶν','Distinguir el adjetivo de los dos sustantivos.'],
 ['ἀρετή','virtud','arete excelencia','ἀρετῆς ἀρετῶν ἀρεταί ἀρετὰς ἀρετὴ','Comparar adquisición, generación y destrucción.'],
 ['τέλος','fin','telos','','Remisión por investigar. S07 usa un verbo.'],
 ['τέλειος','completo','teleios','','Volver a la virtud completa de I.7.'],
 ['τελειόω','completar','teleioo','τελειουμένοις','El sujeto de «nos completamos» es decisivo para la investigación.'],
 ['λόγος','razón','logos','λόγῳ','S22 contiene ἑνὶ δὴ λόγῳ, «en una palabra». Revisar la locución antes de asignar un sentido.'],
 ['ψυχή','alma','psuche psyche','','Sujeto de investigación en I.13.'],
 ['ὄρεξις','deseo','orexis','','Comparar con el apetito y la formación del sentir.'],
 ['ἐπιθυμία','apetito','epithumia epithymia','ἐπιθυμίας','S21 distingue los apetitos y la ira.'],
 ['πρᾶξις','acción','praxis','','En los ejemplos figura el verbo.'],
 ['πράττω / πράσσω','actuar','pratto prasso','πράττοντες','S12, S19 y S20 permiten comparar el actuar y el llegar a ser.'],
 ['τέχνη','arte','techne','τεχνῶν τέχνη','Analogía auxiliar para el problema de la praxis.'],
 ['πόλις','ciudad','polis','πόλεσιν','Testimonio de los legisladores.'],
 ['νόμος','ley','nomos','','Distinguir el término ley de la referencia al legislador.'],
 ['νομοθέτης','legislador','nomothetes','νομοθέται νομοθέτου','Separar propósito, medio y posibilidad de errar.'],
 ['βούλημα','propósito','boulema intencion','βούλημα','Contrastar con βούλεται de I.13 §46.'],
 ['πολιτεία','régimen','politeia','πολιτεία πολιτείας','Dos formas contiguas en S14.'],
 ['εὐδαιμονία','felicidad','eudaimonia felicidad','','Horizonte de nuestra hipótesis del triángulo.'],
 ['γίγνομαι / γίνομαι','llegar a ser','ginomai gignomai','γίνονται γινόμεθα γινόμενον γίνεται ἐγίνοντο','Revisar por separado los verbos compuestos.'],
 ['φθείρω','destruir','phtheiro','φθείρεται','¿Qué distingue perder una virtud de adquirir una mala disposición?']
]
export const focos=filas.map(([lema,glosa,alias,formas,nota])=>({lema,glosa,nota,alias:[...lema.split(' / '),glosa,...alias.split(' ')],formas:formas?formas.split(' '):[]}))
const grupos=['ἐξ ἔθους','παρὰ φύσιν','διὰ τοῦ ἔθους','ἐνεργήσαντες πρότερον','φοβεῖσθαι ἢ θαῤῥεῖν','ἑνὶ δὴ λόγῳ','ἐκ τῶν ὁμοίων ἐνεργειῶν','εὐθὺς ἐκ νέων','τὸ πᾶν']
export const cod=r=>'S'+r.id.slice(-2)
export function localizar(s,forma,i){
 exigir(forma&&Number.isInteger(i)&&i>=0&&s.startsWith(forma,i),'Desplazamiento incorrecto · '+forma)
 let a=i,b=i+forma.length
 const letra=c=>!!c&&/[\p{L}\p{M}]/u.test(c)
 while(letra(s[a-1]))a--
 while(letra(s[b]))b++
 return s.slice(a,b)
}
export function capitulo(){
 exigir(sha(estructura)===huellaEstructura,'Estructura distinta de M3.1b')
 const mapa=mapaLectura([libro])
 validarEstructura(estructura,mapa,sha(libro))
 const marcas=[],tokens=[],sintagmas=[]
 let entradas=0
 for(const [i,r] of borrador.recortes.entries()){
  const s=estructura.recortes[i],p=mapa.refs.get(s.ref).p
  exigir(r.id===s.id&&s.ref===r.ref&&['gr','es'].every(l=>p[l].slice(...s[l])===r[l]),'Recorte cambiado '+r.id)
  const ref=cod(r)
  for(const m of r.manifestaciones){
   entradas++
   for(const j of m.ocurrencias){
    const completa=localizar(r.gr,m.forma,j)
    marcas.push({ref,concepto:m.conceptoLocal,forma:m.forma,completa,indice:j,parrafo:r.ref,desde:s.gr[0]+j,estado:completa===m.forma?'íntegra':'parcial'})
   }
  }
  for(const t of r.gr.matchAll(/[\p{Script=Greek}\p{M}]+/gu)){
   const forma=t[0],indice=t.index
   tokens.push({ref,forma,indice,parrafo:r.ref,desde:s.gr[0]+indice,marca:marcas.find(x=>x.ref===ref&&x.indice===indice&&x.forma===forma)?.concepto||''})
  }
  for(const frase of grupos){
   const pos=r.gr.indexOf(frase)
   if(pos!==-1&&localizar(r.gr,frase,pos)===frase)sintagmas.push({ref,frase,desde:s.gr[0]+pos,parrafo:r.ref})
  }
 }
 const busquedas=focos.map(f=>({...f,usos:tokens.filter(t=>f.formas.some(x=>norma(x)===norma(t.forma)))}))
 return {entradas,marcas,tokens,sintagmas,busquedas}
}
