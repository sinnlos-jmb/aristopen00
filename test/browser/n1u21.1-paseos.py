# Vista y motor reales, corpus/validadores/API simulados. No usa MariaDB ni OpenRouter.
# CHROMIUM_PATH=/usr/bin/chromium python test/browser/n1u21.1-paseos.py
import json, hashlib, os, re, posixpath
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]/'public'
ids=['n04','n05','n06','n12','n08','n09','n14','n15','n03','n07','n16']
paragraphs=[{'number':i+1,'es':'Pasaje '+id,'gr':'λόγος'} for i,id in enumerate(ids)]
raw='1\n'+''.join(json.dumps({'parrafo_nro':p['number']})+'\n'+p['es']+'\n'+p['gr']+'\n' for p in paragraphs)
hash_=hashlib.sha256(raw.encode()).hexdigest()
ns=[{'id':id,'unidad':'u','formulacion':'Formulación '+id,'limite':'No deducir equivalencias.','voz':'nuestra','estado':'propuesto','evidencias':[{'obra':'EN','libro':1,'unidad':'u','subunidad':'sub'+str(i),'parrafo_local':i+1,'gr_ancla':'λόγος'}],'manifestaciones':[],'relaciones':[]} for i,id in enumerate(ids)]
ts=[{'de':de,'a':a,'tipo':'abre','pregunta':f'¿{de} a {a}?','justificacion':'Propuesta editorial.','voz':'nuestra','estado':'propuesto'} for de,a in [('n04','n08'),('n04','n09'),('n04','n14'),('n08','n09'),('n09','n14'),('n14','n15'),('n05','n03'),('n05','n07'),('n06','n14'),('n12','n16')]]
pilot={'nucleos':ns,'transiciones':ts,'horizontes_abiertos':[{'desde':'n14','estado':'pendiente','pregunta':'¿Actividad divina?','referencias':['EN X.7–8']}],'familias_relacion':{},'revision_catalogo':'rev','texto':{'archivo':'EN_libro1_v8.txt','sha256':hash_},'estado':'propuesto'}
lectura={'revision':'rev','txt':raw,'sha256_texto':hash_,'tags':{'unidades':[{'id':'u','subunidades':[{'id':e['subunidad']} for n in ns for e in n['evidencias']]}]}}
stubs={
 '/js/reader/text.js':'export const parseBook=()=>({chapters:[{paragraphs:'+json.dumps(paragraphs,ensure_ascii=False)+'}]});',
 '/js/lab/tagTreesGraph.js':'export const buildTagTrees=()=>({issues:[]});',
 '/js/lab/semanticNuclei.js':'export const inspectNuclei=(p,g,b)=>({issues:[],nodes:new Map(p.nucleos.map(n=>[n.id,n])),concepts:new Map(),paragraphs:new Map(b.chapters[0].paragraphs.map(p=>[p.number,p]))});',
 '/js/lab/semanticContract.js':'export const inspectSemanticContract=()=>[]; export const inspectProposedSenses=()=>[];',
 '/js/lab/semanticHorizon.js':'export const inspectHorizons=()=>[];',
 '/js/reader/fontPreferences.js':'export const controlesTamanoLector=()=>""; export const actualizarLectura=()=>{}; export const cambiarTamanoLector=()=>{};',
 '/js/ui.js':"export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;').replaceAll(\"'\",'&#39;');",
 '/js/lab/llmMarkdown.js':"import {esc} from '../ui.js'; export const renderLLMMarkdown=esc;",
}
modules={}
def bundle(path):
 if path in modules:return
 source=stubs.get(path)
 if source is None:source=(ROOT/path.lstrip('/')).read_text(encoding='utf-8')
 def imp(m):
  target=posixpath.normpath(posixpath.join(posixpath.dirname(path),m[2]));bundle(target)
  return 'const {'+m[1]+'}=mods['+json.dumps(target)+'];'
 source=re.sub(r"import\s*\{([^}]+)\}\s*from\s*['\"]([^'\"]+)['\"]\s*;",imp,source)
 exports=re.findall(r'\bexport\s+(?:async\s+)?(?:function|const|let|class)\s+(\w+)',source)
 source=re.sub(r'\bexport\s+(?=(?:async\s+)?(?:function|const|let|class)\b)','',source)
 modules[path]='mods['+json.dumps(path)+']=(()=>{'+source+'\nreturn {'+','.join(exports)+'};})();'
bundle('/js/views/labPaseosView.js')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':375,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html lang="es"><head><style>:root{--bg-elevated:#fff;--bg-subtle:#eee;--border:#bbb;--text:#222;--muted:#666;--accent:#1672af;--f-ui:system-ui}*{box-sizing:border-box}body{margin:8px}</style></head><body></body></html>')
 page.add_style_tag(content=(ROOT/'css/lab-paseos-n1u21.css').read_text())
 page.evaluate('''([l,p])=>{window.lectura=l;window.pilot=p;window.posts=[];window.failure=0;window.configured=true;window.fetch=async(url,opts={})=>{if(url==='/api/labo/lectura')return new Response(JSON.stringify(l));if(url==='/lab/n1u1935e-nucleos-semanticos.json')return new Response(JSON.stringify(p));if(url==='/api/llm/session')return new Response(JSON.stringify({configured:window.configured,remaining:6}));if(url==='/api/llm/chat'){const q=JSON.parse(opts.body);posts.push(q);if(failure)return new Response(JSON.stringify({error:'Error simulado'}),{status:failure});return new Response(JSON.stringify(window.simulate(q)));}throw Error(url);};}''',[lectura,pilot])
 page.add_script_tag(content='(()=>{const mods={};'+''.join(modules.values())+'''
 const {runSemanticQuery,buildSemanticContext}=mods['/js/lab/semanticQuery.js'];
 const {TRANSITION_NOTES}=mods['/js/lab/semanticReview.js'];
 const {inspectNuclei}=mods['/js/lab/semanticNuclei.js'];const {parseBook}=mods['/js/reader/text.js'];
 window.simulate=q=>{const check=inspectNuclei(pilot,null,parseBook());const r=runSemanticQuery(q.semanticQuery,pilot,check,{revision:lectura.revision,textHash:lectura.sha256_texto,transitionNotes:TRANSITION_NOTES});const packet=buildSemanticContext(r,check,q.question);return {answer:'Explicación de prueba [E1]',revision:lectura.revision,remaining:5,sources:packet.parrafos.map((p,i)=>({...p,label:'E'+(i+1),reference:p.id})),graphTrace:{schema:'agora.semantic-dialogue.v1',presentacion:'paseo',consulta:q.semanticQuery,filas:r.rows.length,total:r.total,truncado:r.truncado,nucleos:[...new Set(r.rows.flatMap(r=>[r.n.id,...(r.s?[r.s.id]:[])]))],sha256:lectura.sha256_texto,revision_catalogo:pilot.revision_catalogo,...(q.semanticPreviousId?{antecedente:q.semanticPreviousId}:{})}}};
 window.mount=()=>{window.view?.destroy();window.view=mods['/js/views/labPaseosView.js'].createLabPaseosView();document.body.replaceChildren(view.el);};mount();})();''')
 def posts():return page.evaluate('window.posts')
 expect(page.locator('[data-theme-id]')).to_have_count(4);assert not posts();assert page.locator('.paseo-inner').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1');print('PASS cuatro temas, sin generación inicial, 375px')
 page.locator('.paseo-modes summary').click();page.locator('[data-mode=generate]').click();page.locator('[data-theme-id=felicidad]').click();expect(page.locator('[data-next]')).to_have_count(3);assert len(posts())==1 and posts()[0]['semanticPresentation']=='paseo';expect(page.locator('[data-free]')).to_have_count(0);print('PASS un clic, una generación, tres alternativas')
 page.locator('.agora-citation').click();expect(page.locator('[data-semantic-source=E1]')).to_have_attribute('open','');assert len(posts())==1;print('PASS abrir evidencia no genera')
 page.locator('[data-next=n08]').click();expect(page.locator('[data-next=n09]')).to_be_visible();page.locator('[data-next=n09]').click();expect(page.locator('[data-free]')).to_be_visible();assert len(posts())==3;assert page.locator('[data-next]').count()<=2;expect(page.locator('.paseo-history')).not_to_have_attribute('open','');print('PASS camino elegido y pregunta libre después de dos pasos')
 page.locator('[data-free]').click();page.locator('[data-free-form] textarea').fill('¿Por qué?');page.locator('[data-free-form] button[type=submit]').click();expect(page.locator('.paseo-path')).to_contain_text('4 pasos');assert len(posts())==4 and posts()[3]['semanticPreviousId']==posts()[2]['requestId'] and posts()[3]['semanticQuery']==posts()[2]['semanticQuery'];print('PASS pregunta libre con mismo contexto y antecedente')
 page.evaluate('window.failure=502');page.locator('[data-next=n14]').click();expect(page.locator('[data-read]')).to_be_visible();before=len(posts());page.locator('[data-read]').click();expect(page.locator('.paseo-note').last).to_contain_text('Lectura editorial');assert len(posts())==before;expect(page.get_by_text('Más allá de este paseo')).to_be_visible();print('PASS fallo de proveedor, lectura explícita sin llamada adicional')
 page.locator('[data-restart]').click();expect(page.locator('[data-theme-id]')).to_have_count(4);page.locator('.paseo-modes summary').click();page.locator('[data-mode=editorial]').click();page.locator('[data-theme-id=virtud]').click();expect(page.locator('[data-next=n03]')).to_be_visible();assert len(posts())==before;print('PASS nuevo tema no reinicia cupo ni activa IA')
 page.locator('.paseo-modes summary').click();page.locator('[data-mode=generate]').click();page.evaluate('window.failure=409');page.locator('[data-next=n03]').click();expect(page.get_by_role('alert')).to_contain_text('Recargá Paseos');expect(page.locator('[data-next]')).to_have_count(0);expect(page.locator('[data-read]')).to_have_count(0);print('PASS contexto obsoleto bloqueado')
 assert not errors,errors;browser.close()
