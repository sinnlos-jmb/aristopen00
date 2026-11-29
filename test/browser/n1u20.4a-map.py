# Vista real + módulos de investigación reales. API, lector/validadores y constructor
# de índice de fichas simulados; no usa MariaDB ni OpenRouter.
# CHROMIUM_PATH=/usr/bin/chromium python test/browser/n1u20.4a-map.py
import json, hashlib, os, re, posixpath
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]/'public'
raw='1\n{"parrafo_nro":27}\nBien humano.\nλόγος\n{"parrafo_nro":45}\nPrincipio.\nἀρχή\n'
hash_=hashlib.sha256(raw.encode()).hexdigest()
def nucleus(id,unit,p,gr,sub):
 return {'id':id,'unidad':unit,'formulacion':'Formulación '+id,'voz':'nuestra','estado':'propuesto','limite':'No deducir equivalencias.','evidencias':[{'obra':'EN','libro':1,'unidad':unit,'subunidad':sub,'parrafo_local':p,'gr_ancla':gr}],'manifestaciones':[],'relaciones':[]}
ns=[nucleus('n04','ergon',27,'λόγος','1098a16-18'),nucleus('n14','elogio',45,'ἀρχή','1102a2-4')]
t={'de':'n04','a':'n14','tipo':'abre','pregunta':'¿En qué sentido es un principio?','justificacion':'Examinar el fin.','voz':'nuestra','estado':'propuesto'}
pilot={'nucleos':ns,'transiciones':[t],'horizontes_abiertos':[{'desde':'n14','estado':'pendiente','pregunta':'¿Actividad divina?','referencias':['EN X.7–8']}],'familias_relacion':{},'revision_catalogo':'rev','texto':{'archivo':'EN_libro1_v8.txt','sha256':hash_},'estado':'propuesto'}
lectura={'revision':'rev','txt':raw,'sha256_texto':hash_,'tags':{'unidades':[{'id':n['unidad'],'subunidades':[{'id':e['subunidad']} for e in n['evidencias']]} for n in ns]}}
files={'/lab/n1u5-fichas-explicativas.json':{'fuente':{'revision':'rev'},'fichas':[]},'/lab/n1u6-puentes-explicativos.json':{'fuente':{'revision':'rev'},'puentes':[]},'/lab/n1u7-fichas-red-piloto.json':{'fuente':{'revision':'rev'},'fichas':[]}}
stubs={
 '/js/reader/text.js':"export const parseBook=()=>({chapters:[{paragraphs:[{number:27,es:'Bien humano.',gr:'λόγος'},{number:45,es:'Principio.',gr:'ἀρχή'}]}]});",
 '/js/lab/tagTreesGraph.js':"export const buildTagTrees=()=>({issues:[]});",
 '/js/lab/semanticNuclei.js':"export const inspectNuclei=(p,g,b)=>({issues:[],nodes:new Map(p.nucleos.map(n=>[n.id,n])),concepts:new Map(),paragraphs:new Map(b.chapters[0].paragraphs.map(p=>[p.number,p]))});",
 '/js/lab/semanticContract.js':"export const inspectSemanticContract=()=>[]; export const inspectProposedSenses=()=>[];",
 '/js/lab/semanticHorizon.js':"export const inspectHorizons=()=>[];",
 '/js/lab/session.js':"export const downloadJSON=()=>{};",
 '/js/lab/llmMarkdown.js':"import {esc} from '../ui.js'; export const renderLLMMarkdown=esc;",
 '/js/reader/fontPreferences.js':"export const controlesTamanoLector=()=>''; export const actualizarLectura=()=>{}; export const cambiarTamanoLector=()=>{};",
 '/labo/js/vectorial-engine.js':"export const buildSheetLinks=()=>new Map([['1098a16-18',[{id:'faq.lab.felicidad',title:'¿Qué es la felicidad?'},{id:'faq.lab.ergon',title:'Función propia'}]]]);",
}
stubs['/js/ui.js']="import {esc} from '../shared/escape-html.js';\nexport {esc};"
fixture='<html lang="es"><head><style>:root{--bg:#faf9f6;--bg-subtle:#f0efe9;--bg-elevated:white;--border:#e0ddd6;--accent:#3a7bc8}*{box-sizing:border-box}body{margin:10px;font-family:monospace}button,textarea{font:inherit}textarea{max-width:100%}.nuc-card{border:1px solid var(--border);padding:10px;margin:10px 0}.agora-evidence{display:grid;grid-template-columns:1fr 1fr;gap:10px}pre{overflow-wrap:anywhere}</style></head><body></body></html>'
# Empaquetado de prueba en about:blank; mantiene el aislamiento de cada módulo ES.
# No abre sockets ni navega hacia dominios de prueba.
modules={}
def bundle(path):
 if path in modules:return
 source=stubs.get(path)
 if source is None:source=(ROOT/path.lstrip('/')).read_text()
 def imp(m):
  target=posixpath.normpath(posixpath.join(posixpath.dirname(path),m[2]));bundle(target)
  return 'const {'+m[1]+'}=mods['+json.dumps(target)+'];'
 source=re.sub(r"import\s*\{([^}]+)\}\s*from\s*['\"]([^'\"]+)['\"]\s*;",imp,source)
 exports=re.findall(r'\bexport\s+(?:async\s+)?(?:function|const|let|class)\s+(\w+)',source)
 for x in re.findall(r'export\s*\{([^}]+)\}\s*;',source):exports.extend(y.strip() for y in x.split(','))
 source=re.sub(r'export\s*\{[^}]+\}\s*;','',source)
 source=re.sub(r'\bexport\s+(?=(?:async\s+)?(?:function|const|let|class)\b)','',source)
 modules[path]='mods['+json.dumps(path)+']=(()=>{'+source+'\nreturn {'+','.join(exports)+'};})();'
bundle('/js/views/labSemanticQueryView.js')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':1000,'height':850});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(fixture)
 page.add_style_tag(content=(ROOT/'css/lab-research-map-n1u204a.css').read_text())
 page.evaluate("""([l,p,f])=>{window.lectura=l;window.pilot=p;window.sheetFiles=f;window.posts=[];window.bad=false;window.stale=false;window.fetch=async(url,opts={})=>{if(url==='/api/labo/lectura')return new Response(JSON.stringify(l));if(url==='/lab/n1u1935e-nucleos-semanticos.json')return new Response(JSON.stringify(p));if(url in f)return new Response(JSON.stringify({...f[url],fuente:{revision:window.stale?'otra':'rev'}}));if(url==='/api/llm/chat'){const q=JSON.parse(opts.body);posts.push(q);return new Response(JSON.stringify(window.simulateResponse(q)));}throw Error(url);};}""",[lectura,pilot,files])
 page.add_script_tag(content='(()=>{const mods={};'+''.join(modules.values())+"""
 const {runSemanticQuery,buildSemanticContext}=mods['/js/lab/semanticQuery.js'];
 const {TRANSITION_NOTES}=mods['/js/lab/semanticReview.js'];
 const {inspectNuclei}=mods['/js/lab/semanticNuclei.js'];
 const {parseBook}=mods['/js/reader/text.js'];
 window.simulateResponse=q=>{const query=q.semanticQuery||"MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = 'n04' RETURN n, e LIMIT 12";const check=inspectNuclei(pilot,null,parseBook());const r=runSemanticQuery(query,pilot,check,{revision:lectura.revision,textHash:lectura.sha256_texto,transitionNotes:TRANSITION_NOTES});const packet=buildSemanticContext(r,check,q.question);return {revision:lectura.revision,answer:'Respuesta simulada [E1]',model:'simulado',remaining:5,sources:packet.parrafos.map((p,i)=>({...p,label:'E'+(i+1),reference:p.id})),graphTrace:{schema:'agora.semantic-dialogue.v1',consulta:query,filas:r.rows.length,total:r.total,truncado:r.truncado,nucleos:window.bad?['n99']:[...new Set(r.rows.flatMap(x=>[x.n.id,...(x.s?[x.s.id]:[])]))],sha256:lectura.sha256_texto,revision_catalogo:pilot.revision_catalogo,modo:q.semanticQuery?'manual':'automatico'}}};
 window.mount=()=>{window.view?.destroy();window.view=mods['/js/views/labSemanticQueryView.js'].createLabSemanticQueryView();document.body.replaceChildren(view.el);};mount();})();""")
 def posts():return page.evaluate('window.posts')
 expect(page.locator('[data-readiness]')).to_contain_text('Corpus verificado')
 expect(page.locator('[data-query-panel]')).not_to_have_attribute('open','');expect(page.locator('[data-query]')).not_to_be_visible();page.locator('[data-question]').fill('¿Qué es el bien humano?');page.locator('[data-auto]').click();expect(page.locator('[data-dialogue-status]')).to_contain_text('Consulta terminada');assert len(posts())==1 and 'semanticQuery' not in posts()[0];print('PASS pregunta inicial sin Cypher visible')
 m=page.locator('.research-map').first;expect(m.locator('[data-map-node]')).to_have_count(1);expect(m.locator('.research-map-edge')).to_have_count(0);expect(m.get_by_role('link',name='¿Qué es la felicidad? · Abrir ficha y grafo ↗')).to_have_attribute('href','/#/fichas/felicidad');expect(m.get_by_role('link').first).to_have_attribute('target','_blank');expect(m.get_by_text('Apoyo compartido: 1098a16-18').first).to_be_visible();print('PASS mapa de turno y fichas con apoyo exacto')
 m.get_by_text('Leer los pasajes (1 anclas)').click();m.get_by_text('EN I · 1098a16-18 · §27').click();expect(m.get_by_text('Bien humano.',exact=True)).to_be_visible();assert len(posts())==1;print('PASS lectura bilingüe local')
 panel=page.locator('.semantic-editorial-continuations').first;panel.locator(':scope > summary').click();panel.locator(':scope > details > summary').click();panel.locator('[data-editorial-to=n14]').click();expect(page.locator('[data-context-summary]')).to_contain_text('1 de 1 filas');assert len(posts())==1;page.locator('[data-dialogue]').click();expect(page.locator('[data-dialogue-status]')).to_contain_text('Consulta terminada');m2=page.locator('.research-map').last;expect(m2.locator('[data-map-node]')).to_have_count(2);expect(m2.locator('.research-map-edge')).to_have_count(1);m2.locator('[data-map-node=n14]').click();expect(m2.get_by_text('No hay fichas con estos apoyos exactos en el catálogo activo.')).to_be_visible();assert len(posts())==2;print('PASS transición dirigida y selección de nodo sin POST')
 m2.locator('[data-map-investigate=n14]').click();expect(page.locator('[data-dialogue-status]')).to_contain_text('Contexto del núcleo n14 preparado');expect(page.locator('[data-query]')).to_have_value("MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = 'n14' RETURN n, e LIMIT 12");assert len(posts())==2 and page.locator('[data-answer] > article').count()==2;print('PASS investigar un núcleo conserva los turnos, no genera')
 page.set_viewport_size({'width':375,'height':800});assert m2.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1');print('PASS mapa responsive en 375 px')
 page.evaluate("window.bad=true");page.locator('[data-dialogue]').click();expect(page.locator('[data-answer] > article').last).to_contain_text('Mapa no disponible');assert page.locator('[data-answer] > article').last.locator('[data-map-node]').count()==0;print('PASS traza incompatible no publica mapa')
 page.evaluate("window.bad=false;window.stale=true;window.mount()");expect(page.locator('[data-readiness]')).to_contain_text('Corpus verificado');page.locator('[data-question]').fill('¿Qué es el bien humano?');page.locator('[data-auto]').click();expect(page.locator('.research-map')).to_contain_text('Las fichas no están disponibles para esta revisión');assert page.locator('.research-map a').count()==0;print('PASS revisión de fichas incompatible no bloquea diálogo')
 assert not errors,errors;browser.close()
