# DOM real y módulos de consulta reales; API y validadores simulados.
# Ejecutar con CHROMIUM_PATH=/usr/bin/chromium python test/browser/n1u20.3c-editorial.py
import os, re, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]/'public'
raw='1\n{"parrafo_nro":27}\nBien humano.\nλόγος\n{"parrafo_nro":45}\nPrincipio.\nἀρχή\n'
hash_=hashlib.sha256(raw.encode()).hexdigest()
def nucleus(id,p,gr):
 return {'id':id,'unidad':'ergon' if p==27 else 'elogio','formulacion':'Formulación '+id,'voz':'nuestra','estado':'propuesto','limite':'No deducir equivalencias.','evidencias':[{'obra':'EN','libro':1,'subunidad':'s'+str(p),'parrafo_local':p,'gr_ancla':gr}],'manifestaciones':[],'relaciones':[]}
ns=[nucleus('n04',27,'λόγος'),nucleus('n14',45,'ἀρχή'),nucleus('n08',27,'λόγος')]
t={'de':'n04','a':'n14','tipo':'abre','pregunta':'¿En qué sentido es un principio?','justificacion':'Examinar el fin.','voz':'nuestra','estado':'propuesto'}
pilot={'nucleos':ns,'transiciones':[t,{**t,'a':'n08','pregunta':'¿Depende de la suerte?'}],'horizontes_abiertos':[{'desde':'n14','estado':'pendiente','pregunta':'¿Actividad divina?','referencias':['EN X.7–8']}],'familias_relacion':{},'revision_catalogo':'historica','texto':{'archivo':'EN_libro1_v8.txt','sha256':hash_},'estado':'propuesto'}
lectura={'revision':'rev','txt':raw,'sha256_texto':hash_,'tags':{'unidades':[]}}
stub='''
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parseBook=()=>({chapters:[{paragraphs:[{number:27,es:'Bien humano.',gr:'λόγος'},{number:45,es:'Principio.',gr:'ἀρχή'}]}]});
const buildTagTrees=l=>({issues:[]});
const inspectNuclei=(p,g,b)=>({issues:[],nodes:new Map(p.nucleos.map(n=>[n.id,n])),concepts:new Map(),paragraphs:new Map(b.chapters[0].paragraphs.map(p=>[p.number,p]))});
const inspectSemanticContract=()=>[],inspectProposedSenses=()=>[],inspectHorizons=()=>[],downloadJSON=()=>{};
const renderLLMMarkdown=esc,controlesTamanoLector=()=>'',actualizarLectura=()=>{},cambiarTamanoLector=()=>{};
'''
files=['js/lab/semanticQuery.js','js/lab/semanticResearch.js','js/lab/semanticReview.js','js/lab/semanticContinuations.js','js/lab/semanticDialogueReadiness.js','js/lab/labCorpus.js','js/lab/labQuestionTransfer.js','js/lab/evidencePresentation.js','js/views/labSemanticQueryView.js']
bundle=stub+'\n'+'\n'.join((ROOT/p).read_text() for p in files)
bundle=re.sub(r'^export ', '', re.sub(r'^import .*?;\s*$', '',bundle, flags=re.M), flags=re.M)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox']);page=browser.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<!doctype html><html><body></body></html>')
 page.evaluate('''([l,p])=>{window.lectura=l;window.pilot=p;window.posts=[];window.badTrace=false;window.fetch=async(url,opts={})=>{if(url==='/api/labo/lectura')return new Response(JSON.stringify(l));if(url.startsWith('/lab/'))return new Response(JSON.stringify(p));if(url==='/api/llm/chat'){const q=JSON.parse(opts.body);posts.push(q);return new Response(JSON.stringify(window.simulateResponse(q)));}throw Error(url);};}''',[lectura,pilot])
 page.add_script_tag(content='(()=>{'+bundle+'''
 window.simulateResponse=q=>{const check=inspectNuclei(pilot,null,parseBook());const query=q.semanticQuery||SEMANTIC_EXAMPLES[2][1];const r=runSemanticQuery(query,pilot,check,{revision:lectura.revision,textHash:lectura.sha256_texto,transitionNotes:TRANSITION_NOTES});const packet=buildSemanticContext(r,check,q.question);return {revision:lectura.revision,answer:'Respuesta simulada [E1]',model:'simulado',remaining:4,sources:packet.parrafos.map((p,i)=>({...p,label:'E'+(i+1),reference:p.id})),graphTrace:{schema:'agora.semantic-dialogue.v1',consulta:query,filas:r.rows.length,total:r.total,truncado:r.truncado,nucleos:badTrace?['n99']:[...new Set(r.rows.flatMap(x=>[x.n.id,...(x.s?[x.s.id]:[])]))],sha256:lectura.sha256_texto,revision_catalogo:pilot.revision_catalogo,modo:q.semanticQuery?'manual':'automatico',...(q.semanticPreviousId?{antecedente:q.semanticPreviousId}:{})}}};
 window.view=createLabSemanticQueryView();document.body.replaceChildren(view.el);})();''')
 def click(s):page.locator(s).click()
 def status(t):expect(page.locator('[data-dialogue-status]')).to_contain_text(t)
 def posts():return page.evaluate('window.posts')
 expect(page.locator('[data-run]')).to_be_enabled();page.locator('[data-example]').select_option('2');click('[data-run]');page.locator('[data-question]').fill('¿Qué es el bien humano?');click('[data-dialogue]');status('Consulta terminada');assert len(posts())==1
 panel=page.locator('.semantic-editorial-continuations').first;panel.locator(':scope > summary').click();panel.locator(':scope > details > summary').click();expect(panel.get_by_text('Apertura hacia los fines',exact=True)).to_be_visible();expect(panel.get_by_text('Otras continuaciones registradas',exact=True)).to_be_visible();print('PASS clasificación explícita y otras opciones visibles')
 panel.locator('[data-editorial-to=n14]').click();status('Nueva consulta editorial n04 → n14');expect(page.locator('[data-question]')).to_have_value(t['pregunta']);expect(page.locator('[data-query]')).to_have_value("MATCH (n:Nucleo)-[:CONTINUA_CON]->(s:Nucleo) WHERE n.id = 'n04' AND s.id = 'n14' RETURN n, s LIMIT 12");expect(page.locator('[data-results] h2')).to_contain_text('1 de 1 filas');assert len(posts())==1;print('PASS selección reconstruye una sola transición sin POST')
 expect(page.locator('[data-continuation]')).to_have_text('');click('[data-dialogue]');status('Consulta terminada');assert 'semanticPreviousId' not in posts()[-1];assert page.locator('[data-answer] > article').count()==2;print('PASS contexto nuevo sin antecedente, turno anterior conservado')
 panel2=page.locator('.semantic-editorial-continuations').last;panel2.locator(':scope > summary').click();panel2.locator(':scope > details > summary').last.click();expect(panel2.get_by_text('EN X.7–8',exact=True)).to_be_visible();assert panel2.locator('[data-editorial-from=n14]').count()==0;print('PASS horizonte externo solo informativo')
 page.evaluate('window.badTrace=true');click('[data-dialogue]');status('Consulta terminada');expect(page.locator('[data-answer] > article').last).to_contain_text('Continuaciones no disponibles');assert page.locator('[data-answer] > article').last.locator('[data-editorial-to]').count()==0;print('PASS alcance incompatible no ofrece navegación')
 assert not errors,errors;browser.close()
