// N1-U.21.4e.1 · Muestra curada de la digitalización del proyecto.
// No contiene las notas personales ni los documentos completos. Los rangos
// identifican el párrafo original; fragmento es una cita breve de ese párrafo.
const arts={documentId:'1DwJhyQ84RSyMmlxauVAoJZnYQYbb2BnBHrabQROJwUQ',documentTitle:'Arisotle - Artics',revision:'AHj4eMSvl5AGHTPv1s8rj6aRVUVCK0DiMVRcQBhMFVUvX_o71HYCGqtiRPOVIT0oC64nJfZqE6ns61FthpeF8fcQ8Qi9xxwwUcSLPc_1RZk',tabId:'t.ip72db5phom7'};
const blair={documentId:'1_DpXGwYI0kcuvqOtLxRNTeXxSs_OHOAAQPw1oQBCOYQ',documentTitle:'books II on Aristotle',revision:'AHj4eMR6j961O7AMQ80GWLRUPD_-W6bEQqeM-nud4HELZLeztG_OgSjfNsQ6EcCPA8Tz3oJhC5mmzJIb2SVEpQ',tabId:'t.0'};
const books={documentId:'1wvOKBgHqbtw11TBGagODkcWR7HqWYVJ88WoCvUpxlbg',documentTitle:'books on Aristotle',revision:'AHj4eMRL6syTs2batP5l2QroZltlNssM5GiIj8De67W-vdHxIN4C3LBCn71fvl44SGLdI2cP2o-anJIsJ-Y_bhJ8jH2prD_2nkSsKb2cDuo'};
const source=(doc,start,end,section,excerpt,orientation)=>({...doc,startIndex:start,endIndex:end,section,excerpt,orientation,url:`https://docs.google.com/document/d/${doc.documentId}/edit?tab=${doc.tabId}`});
export const DIGITAL_BIBLIOGRAPHY=Object.freeze({
 'gomez-lobo-ergon':source(arts,954282,954791,'The Ergon Inference · introducción','he does not infer the notion of the human good from facts about human nature.','El autor anuncia que identificará las premisas y examinará los términos mal entendidos. La tesis anunciada no equivale a haber comprobado toda la demostración.'),
 'blair-energeia':source(blair,124552,124738,'II. ENERGEIA · Ethical applications, (1)','A man is called "good" because of his internal activities.7 These internal activities are not dependent on his position.8','Blair utiliza internal activity; contrastar esta decisión terminológica con la traducción activa de EN, sin sustituirla.'),
 'berti-il-bene':source(arts,618886,620123,'Il bene · examen de Aristóteles','il bene non è altro che il fine (τέλος), che poi significa compimento, perfezione.','El párrafo sitúa el bien humano y el bien de la ciudad en el examen del fin; no identifica sin más el bien humano con el absoluto.'),
 'bodeus-politica':source({...books,tabId:'t.x9apulktzzep'},368931,369514,'The Political Dimensions of Aristotle’s Ethics · Conclusion: Education, Ethics and Politics',"Aristotle's discussion of ethical problems corresponded to his most important concern, the instruction of the lawgiver.",'La interpretación de Bodéüs abre una pregunta sobre el destinatario y la finalidad política de la investigación ética.')
});
export const extraBibliography=Object.freeze([
 {id:'berti-il-bene',author:'Enrico Berti',work:'Il bene',topic:'El bien humano, los fines y la política'},
 {id:'bodeus-politica',author:'Richard Bodéüs',work:'The Political Dimensions of Aristotle’s Ethics',topic:'Unidad de ética y política; formación del legislador'}
]);
export function bibliographyWithDigitalSources(entries){
 return [...entries,...extraBibliography].map(entry=>{const digital=DIGITAL_BIBLIOGRAPHY[entry.id];return digital?{...entry,basis:'fragmento_digitalizado',digital}:{...entry,basis:'referencia_bibliografica'};});
}
