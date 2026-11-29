# Prueba opcional de navegador. Requiere Python + Playwright + Chromium.
# No usa red, MariaDB, Express ni OpenRouter; las API y los validadores son dobles de prueba.
import os
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import json, hashlib
ROOT=Path(__file__).resolve().parents[2]/'public'
raw='1\n{"parrafo_nro":27}\nRazón.\nλόγος\n'
hash_=hashlib.sha256(raw.encode()).hexdigest()
e={'obra':'EN','libro':1,'unidad':'ergon','subunidad':'1098a16-18','parrafo_local':27,'gr_ancla':'λόγος'}
m={'id':'razon','concepto':'estatico:logos','sentido':'razon','expreso':True,'evidencia':0,'determinacion':'Razón'}
n={'id':'n04','unidad':'ergon','formulacion':'Actividad excelente','voz':'nuestra','estado':'propuesto','limite':'No deducir equivalencias.','evidencias':[e],'manifestaciones':[m],'relaciones':[]}
pilot={'nucleos':[n],'transiciones':[],'familias_relacion':{},'revision_catalogo':'historica','texto':{'archivo':'EN_libro1_v8.txt','sha256':hash_},'estado':'propuesto','incremento':'N1-U.19.3.5e','propuestas_sentidos':[]}
lectura={'revision':'rev','txt':raw,'sha256_texto':hash_,'tags':{'unidades':[]}}
stubs={


 '/js/lab/tagTreesGraph.js':"export const buildTagTrees=l=>({issues:l.testIssues||[]});",
 '/js/lab/semanticNuclei.js':"export const inspectNuclei=(p,g,b)=>({issues:[],nodes:new Map(p.nucleos.map(n=>[n.id,n])),concepts:new Map([['estatico:logos',{uid:'estatico:logos',id:'logos',label:'Lógos'}]]),paragraphs:new Map(b.chapters[0].paragraphs.map(p=>[p.number,p]))});",
 '/js/lab/semanticContract.js':"export const inspectSemanticContract=()=>[];const inspectProposedSenses=()=>[];",
 '/js/lab/semanticHorizon.js':"export const inspectHorizons=()=>[];",
 '/js/lab/semanticReview.js':"export const TRANSITION_NOTES={};",
 '/js/lab/session.js':"export const downloadJSON=()=>{};",
}
import re
# Browser's DOM is real; fetch and source validators are simulated.
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True)
 page=browser.new_page(); errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
 page.set_content('<!doctype html><html><body></body></html>')
 page.evaluate("""()=>{Object.defineProperty(globalThis,'crypto',{value:{},configurable:true});window.posts=[];window.fetch=async(url,opts={})=>{if(url==='/api/labo/lectura')return new Response(JSON.stringify(window.testState.lectura));if(url.startsWith('/lab/'))return new Response(JSON.stringify(window.testPilot));if(url==='/api/llm/chat'){const payload=JSON.parse(opts.body);window.posts.push(payload);const status=window.testState.post_status;if(status!==200)return new Response(JSON.stringify({error:'Modelo no disponible'}),{status});return new Response(JSON.stringify({answer:'**Explicación de prueba** [E1] y [E99]. `<script> [E1]`',model:'simulado',remaining:5,sources:[{label:'E1',reference:'EN I · 1098a7',es:'Razón.',gr:'λόγος'}],graphTrace:{schema:'agora.semantic-dialogue.v1',consulta:payload.semanticQuery||'consulta automática',filas:1,total:1,modo:payload.semanticQuery?'manual':'automatico'}}));}throw Error('URL inesperada: '+url);};}""")
 bundle='\n'.join(stubs.values())+'\n'+'\n'.join(((ROOT/p).read_text().split('\nfunction languageIndex(',1)[0] if p=='js/reader/text.js' else (ROOT/p).read_text()) for p in ['shared/escape-html.js','js/reader/text.js','js/lab/semanticQuery.js','js/lab/semanticResearch.js','js/lab/semanticDialogueReadiness.js','js/lab/labCorpus.js','js/lab/labQuestionTransfer.js','js/lab/evidencePresentation.js','js/lab/llmMarkdown.js','js/reader/fontPreferences.js','js/views/labSemanticQueryView.js'])
 bundle=re.sub(r'^export ', '', re.sub(r'^import .*?;\s*$', '',bundle, flags=re.M), flags=re.M)
 page.add_script_tag(content='(()=>{'+bundle+'\nwindow.queueDraft=queueLabQuestion;window.takeDraft=takeLabQuestion;window.mountTest=()=>{window.testView?.destroy();window.testView=createLabSemanticQueryView();document.body.replaceChildren(window.testView.el);};})();')
 state={'lectura':lectura,'post_status':200}
 def load():
  page.evaluate('([state,pilot])=>{window.testState=state;window.testPilot=pilot;window.mountTest();}',[state,pilot]);expect(page.locator('[data-status]')).not_to_have_text('Cargando datos activos…')
 def posts():return page.evaluate('window.posts')
 def click(s):page.locator(s).click()
 def status(t):expect(page.locator('[data-dialogue-status]')).to_contain_text(t)
 load(); assert page.evaluate('!crypto.subtle'); print('Ausencia de Web Crypto simulada')
 expect(page.locator('[data-readiness]')).to_contain_text('automático disponible'); assert page.locator('[data-dialogue]').count()==page.locator('[data-auto]').count()==1
 click('[data-auto]');status('Escribí una pregunta');assert len(posts())==0;print('PASS pregunta vacía visible')
 page.locator('[data-question]').fill('¿Qué significa lógos?');click('[data-dialogue]');status('Ejecutá primero');assert len(posts())==0;print('PASS manual sin consulta visible')
 click('[data-auto]');status('Consulta terminada');assert len(posts())==1 and 'semanticQuery' not in posts()[0] and posts()[0]['semanticHash']==hash_;expect(page.locator('[data-answer]')).to_contain_text('Explicación de prueba');print('PASS automático envía POST y muestra respuesta')
 click('[data-run]');expect(page.locator('[data-results]')).to_contain_text('1 de 1 filas · 1 núcleos visibles');click('[data-dialogue]');status('Consulta terminada');assert len(posts())==2 and posts()[1]['semanticQuery'].startswith('MATCH');print('PASS manual envía POST y muestra respuesta')
 state['post_status']=503;page.evaluate('window.testState.post_status=503');click('[data-auto]');status('HTTP 503: Modelo no disponible');assert page.locator('[data-auto]').is_enabled();print('PASS error de servidor visible, botones recuperados')
 state['lectura']={**lectura,'sha256_texto':'f'*64};load();expect(page.locator('[data-readiness]')).to_contain_text('difiere');click('[data-auto]');status('No se enviará al LLM');assert len(posts())==3;print('PASS hash diferente bloquea POST con diagnóstico')
 state['lectura']={k:v for k,v in lectura.items() if k!='sha256_texto'};load();click('[data-auto]');status('Reiniciá Express');assert len(posts())==3;print('PASS servidor antiguo diagnosticado')
 state['lectura']={**lectura,'testIssues':[{'id':'bad'}]};load();click('[data-auto]');status('incidencias de integridad');assert len(posts())==3;print('PASS incidencias bloquean POST con diagnóstico')
 state['lectura']=lectura;state['post_status']=200;load()
 page.evaluate("queueDraft('consultas-semanticas','¿Qué es el bien?')");load();expect(page.locator('[data-question]')).to_have_value('¿Qué es el bien?');assert len(posts())==3
 click('[data-auto]');status('Consulta terminada');assert len(posts())==4
 expect(page.locator('[data-semantic-answer-text] strong')).to_have_text('Explicación de prueba')
 assert page.locator('button.agora-citation').count()==1
 assert page.locator('[data-semantic-answer-text] code').inner_text()=='<script> [E1]'
 click('button.agora-citation');assert page.locator('[data-semantic-source=E1]').evaluate('(e)=>e.open && e.parentElement.open')
 expect(page.locator('[data-semantic-source=E1] [lang=grc]')).to_have_text('λόγος')
 click('[data-reader-font-step="2"]');expect(page.locator('[data-reader-font-value]')).to_have_text('20 px')
 assert page.locator('.semantic-query-view').evaluate("e=>e.style.getPropertyValue('--agora-reader-font-size')")=='20px'
 click('[data-transfer]');assert page.evaluate("location.hash")=='#/lab/consultas';assert page.evaluate("takeDraft('consultas')")=='¿Qué es el bien?';assert len(posts())==4
 print('PASS borrador, Markdown seguro, cita local, tipografía y transferencia sin generación adicional')
 assert not errors,errors
 browser.close()
