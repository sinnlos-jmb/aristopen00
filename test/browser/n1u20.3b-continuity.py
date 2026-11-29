# Prueba opcional con DOM real de Chromium y vista real; API, lector y validadores simulados.
# No usa MariaDB, Express ni OpenRouter. CHROMIUM_PATH=/usr/bin/chromium si es necesario.
import os, re, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]/'public'
raw='1\n{"parrafo_nro":27}\nRazón.\nλόγος\n'
hash_=hashlib.sha256(raw.encode()).hexdigest()
e={'obra':'EN','libro':1,'unidad':'ergon','subunidad':'1098a16-18','parrafo_local':27,'gr_ancla':'λόγος'}
m={'id':'razon','concepto':'estatico:logos','sentido':'razon','expreso':True,'evidencia':0,'determinacion':'Razón'}
n={'id':'n04','unidad':'ergon','formulacion':'Actividad excelente','voz':'nuestra','estado':'propuesto','limite':'No deducir equivalencias.','evidencias':[e],'manifestaciones':[m,{**m,'id':'palabra','sentido':None,'sentido_candidato':'lenguaje','expreso':False}],'relaciones':[]}
pilot={'nucleos':[n,{**n,'id':'n02','formulacion':'Función humana','manifestaciones':[m]}],'transiciones':[],'familias_relacion':{},'revision_catalogo':'historica','texto':{'archivo':'EN_libro1_v8.txt','sha256':hash_},'estado':'propuesto','propuestas_sentidos':[]}
lectura={'revision':'rev','txt':raw,'sha256_texto':hash_,'tags':{'unidades':[]}}
stub='''
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parseBook=()=>({chapters:[{paragraphs:[{number:27,es:'Razón.',gr:'λόγος'}]}]});
const buildTagTrees=l=>({issues:[]});
const inspectNuclei=(p,g,b)=>({issues:[],nodes:new Map(p.nucleos.map(n=>[n.id,n])),concepts:new Map([['estatico:logos',{uid:'estatico:logos',id:'logos',label:'Lógos'}]]),paragraphs:new Map(b.chapters[0].paragraphs.map(p=>[p.number,p]))});
const inspectSemanticContract=()=>[],inspectProposedSenses=()=>[],inspectHorizons=()=>[],TRANSITION_NOTES={},downloadJSON=()=>{};
const renderLLMMarkdown=esc,controlesTamanoLector=()=>'',actualizarLectura=()=>{},cambiarTamanoLector=()=>{};
'''
files=['js/lab/semanticQuery.js','js/lab/semanticResearch.js','js/lab/semanticDialogueReadiness.js','js/lab/labCorpus.js','js/lab/labQuestionTransfer.js','js/lab/evidencePresentation.js','js/views/labSemanticQueryView.js']
bundle=stub+'\n'+'\n'.join((ROOT/p).read_text() for p in files)
bundle=re.sub(r'^export ', '', re.sub(r'^import .*?;\s*$', '',bundle, flags=re.M), flags=re.M)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox']);page=browser.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<!doctype html><html><body></body></html>')
 page.evaluate('''([l,p])=>{window.lectura=l;window.pilot=p;window.posts=[];window.failContinuation=false;window.fetch=async(url,opts={})=>{if(url==='/api/labo/lectura')return new Response(JSON.stringify(window.lectura));if(url.startsWith('/lab/'))return new Response(JSON.stringify(window.pilot));if(url==='/api/llm/chat'){const q=JSON.parse(opts.body);posts.push(q);return new Response(JSON.stringify({answer:'Respuesta '+posts.length+' [E1]',model:'simulado',remaining:5,sources:[{label:'E1',reference:'EN I · 1098a7',es:'Razón.',gr:'λόγος'}],graphTrace:{schema:'agora.semantic-dialogue.v1',consulta:q.semanticQuery||window.defaultQuery,filas:3,total:3,modo:q.semanticQuery?'manual':'automatico',...(q.semanticPreviousId&&!window.failContinuation?{antecedente:q.semanticPreviousId}:{})}}));}throw Error(url);};}''',[lectura,pilot])
 page.add_script_tag(content='(()=>{'+bundle+'\nwindow.defaultQuery=SEMANTIC_EXAMPLES[0][1];window.queueFocus=queueSemanticFocus;window.takeFocus=takeSemanticFocus;window.mount=()=>{window.view?.destroy();window.view=createLabSemanticQueryView();document.body.replaceChildren(window.view.el)};window.mount();})();')
 def click(s):page.locator(s).click()
 def status(t):expect(page.locator('[data-dialogue-status]')).to_contain_text(t)
 def posts():return page.evaluate('window.posts')
 expect(page.locator('[data-run]')).to_be_enabled();click('[data-run]');expect(page.locator('[data-results] h2')).to_have_text('3 de 3 filas · 2 núcleos visibles');assert page.locator('[data-results] article').count()==2;print('PASS agrupación real de tres filas en dos núcleos')
 page.locator('[data-question]').fill('¿Qué es la razón?');click('[data-dialogue]');status('Consulta terminada');assert len(posts())==1;first=posts()[0];assert 'semanticPreviousId' not in first
 page.locator('[data-continue-turn]').first.click();expect(page.locator('[data-question]')).to_have_value('');assert len(posts())==1;expect(page.locator('[data-continuation]')).to_contain_text('Continuación preparada');page.locator('[data-question]').fill('¿Y su actividad?');click('[data-dialogue]');status('Consulta terminada');assert posts()[1]['semanticPreviousId']==first['requestId'];assert posts()[1]['semanticQuery']==first['semanticQuery'];assert page.locator('[data-answer] article').count()==2;print('PASS continuación explícita conserva turno y consulta')
 page.locator('[data-answer] article').last.locator('button.agora-citation').click();assert page.locator('[data-answer] article').last.locator('[data-semantic-source=E1]').evaluate('e=>e.open');assert not page.locator('[data-answer] article').first.locator('[data-semantic-source=E1]').evaluate('e=>e.open');print('PASS citas aisladas por turno')
 page.locator('[data-continue-turn]').last.click();page.locator('[data-query]').fill(first['semanticQuery']+' ');expect(page.locator('[data-continuation]')).to_have_text('');click('[data-run]');page.locator('[data-question]').fill('Pregunta independiente');click('[data-dialogue]');status('Consulta terminada');assert 'semanticPreviousId' not in posts()[-1];print('PASS cambiar consulta cancela el antecedente')
 page.locator('[data-continue-turn]').last.click();page.locator('[data-question]').fill('Sigue');page.evaluate('window.failContinuation=true');click('[data-dialogue]');status('El servidor no confirmó el antecedente');assert page.locator('[data-answer] article').count()==3;print('PASS servidor antiguo no se presenta como continuidad confirmada')
 click('[data-new-research]');assert page.locator('[data-answer] article').count()==0;assert len(posts())==4;print('PASS nueva investigación limpia pantalla sin llamar al proveedor')
 page.locator('[data-question]').fill('Pregunta trasladada');click('[data-open-nucleus="n04"]');ctx=page.evaluate("takeFocus('nucleos')");assert ctx=={'id':'n04','revision':'rev','textHash':hash_,'question':'Pregunta trasladada'};assert len(posts())==4;print('PASS traslado saliente contiene identidad y pregunta exclusivamente')
 page.evaluate('([ctx])=>{queueFocus("consultas-semanticas",ctx);mount()}',[ctx]);expect(page.locator('[data-query]')).to_have_value("MATCH (n:Nucleo)-[:FUNDAMENTADO_EN]->(e:Evidencia) WHERE n.id = 'n04' RETURN n, e LIMIT 12");status('Núcleo trasladado: n04');expect(page.locator('[data-question]')).to_have_value('Pregunta trasladada');assert len(posts())==4;print('PASS recepción reconstruye consulta local sin POST')
 page.evaluate('([ctx])=>{queueFocus("consultas-semanticas",{...ctx,revision:"otra"});mount()}',[ctx]);status('no coincide con el corpus activo');assert len(posts())==4;print('PASS traslado obsoleto rechazado')
 assert not errors,errors;browser.close()
