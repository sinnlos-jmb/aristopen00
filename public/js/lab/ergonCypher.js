import {NODE_LABELS,REL_TYPES} from './ergonQueryGraph.js';
import {compileGraphQuery,runGraphQuery} from './graphQuery.js';

export const ERGON_SCHEMA={labels:NODE_LABELS,relations:REL_TYPES};
export const compileErgonQuery=source=>compileGraphQuery(source,ERGON_SCHEMA);
export const runErgonQuery=(source,graph)=>runGraphQuery(source,graph,ERGON_SCHEMA);
export const ERGON_EXAMPLES=[
 {title:'1 · Nodos y etiquetas',query:'MATCH (p:Proposicion) RETURN p.id, p.formulacion LIMIT 20',guide:'MATCH selecciona nodos con una etiqueta. RETURN elige las columnas. LIMIT acota los resultados.'},
 {title:'2 · Fichas y articulaciones',query:"MATCH (f:Ficha)-[:USA_ARTICULACION]->(a:Articulacion) RETURN f.id, a.id, a.tipo LIMIT 20",guide:'La dirección es de composición, no inferencia. Las subfichas deben estar desplegadas si consultás el grafo visible.'},
 {title:'3 · Roles de una proposición',query:"MATCH (a:Articulacion)-[r:CONTIENE_PROPOSICION]->(p:Proposicion) WHERE p.id = 'prop.ach89.menor' RETURN a.id, r.rol, p.formulacion",guide:'La misma proposición aparece como premisa y contexto. El rol pertenece a la relación.'},
 {title:'4 · Núcleo gramatical del sujeto',query:"MATCH (p:Proposicion)-[:SUJETO]->(s:Sintagma)-[:NUCLEO_GRAMATICAL]->(o:Ocurrencia)-[:TIENE_LEXEMA]->(l:Lexema) WHERE l.id = 'lex.es.funcion' RETURN p.id, p.formulacion, l.lema",guide:'Recorre la estructura sintáctica por identidades; no compara cadenas de frases.'},
 {title:'5 · Del lema a la ficha',query:"MATCH (l:Lexema)<-[:USA_LEXEMA]-(p:Proposicion)<-[:CONTIENE_PROPOSICION]-(a:Articulacion)<-[:USA_ARTICULACION]-(f:Ficha) WHERE l.id = 'lex.es.funcion' RETURN DISTINCT f.id, a.id",guide:'Las flechas inversas recorren relaciones en sentido contrario sin invertir su significado. USA_LEXEMA es un índice derivado.'},
 {title:'6 · Nexo conjunto',query:"MATCH (p:Proposicion)-[:ENTRADA]->(n:Nexo)-[:SALIDA]->(c:Proposicion) WHERE n.id = 'nexo:art.ach89.silogismo:a1' RETURN p.id, n, c.id",guide:'Cada fila es un camino. El nexo conserva TODAS las entradas en desde: ninguna premisa aislada demuestra la conclusión.'},
 {title:'7 · Evidencias y momentos',query:"MATCH (p:Proposicion)-[:FUNDAMENTADO_EN]->(e:Evidencia)-[:LOCALIZADO_EN]->(s:Subunidad)<-[:CONTIENE_SUBUNIDAD]-(m:Momento) WHERE p.id = 'prop.ergon.p04' RETURN s.id, m.id, e.gr_ancla",guide:'La conclusión textual está fundamentada en los momentos III y IV. Esto no crea una inferencia.'},
 {title:'8 · Manifestaciones y conceptos',query:"MATCH (n:Nucleo)-[:CONTIENE_MANIFESTACION]->(m:Manifestacion)-[:MANIFIESTA]->(c:Concepto) WHERE n.id = 'n02' RETURN m.id, c.id, m.determinacion",guide:'El sentido y el concepto se recuperan a través de manifestaciones contextualizadas, no por equivalencia de lemas.'}
];
