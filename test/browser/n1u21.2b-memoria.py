# Vista y motor reales, corpus/validadores/API simulados. No usa MariaDB ni OpenRouter.
# CHROMIUM_PATH=/usr/bin/chromium python test/browser/n1u21.2b-memoria.py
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
 page.evaluate('''([l,p])=>{window.lectura=l;window.pilot=p;window.posts=[];window.failure=0;window.configured=true;window.memory=true;window.remaining=6;window.legacy=false;window.sessionFailure=false;window.memoryState="aprobado";window.badSource=false;window.fetch=async(url,opts={})=>{if(url==='/api/labo/lectura')return new Response(JSON.stringify(l));if(url==='/lab/n1u1935e-nucleos-semanticos.json')return new Response(JSON.stringify(p));if(url==='/api/llm/session'){if(sessionFailure)return new Response('{}',{status:503});return new Response(JSON.stringify({configured:window.configured,remaining:window.remaining,...(legacy?{}:{paseoMemoryEnabled:window.memory})}));}if(url==='/api/llm/chat'){const q=JSON.parse(opts.body);posts.push(q);if(failure)return new Response(JSON.stringify({error:failure===404?'Todavía no hay una explicación compatible almacenada.':'Error simulado',remaining:window.remaining}),{status:failure});const a=window.simulate(q);if(q.semanticReuse&&!legacy){Object.assign(a,{reused:true,memoryId:'42',memoryState:window.memoryState,incomplete:false,usage:null,provider:'openrouter',remaining:window.remaining});}else{window.remaining=Math.max(0,window.remaining-1);Object.assign(a,{memoryStored:true,remaining:window.remaining});}if(badSource)a.sources[0].es='Texto ajeno';return new Response(JSON.stringify(a));}throw Error(url);};}''',[lectura,pilot])
 page.add_script_tag(content='(()=>{const mods={};'+''.join(modules.values())+'''
 const {runSemanticQuery,buildSemanticContext}=mods['/js/lab/semanticQuery.js'];
 const {TRANSITION_NOTES}=mods['/js/lab/semanticReview.js'];
 const {inspectNuclei}=mods['/js/lab/semanticNuclei.js'];const {parseBook}=mods['/js/reader/text.js'];
 window.simulate=q=>{const check=inspectNuclei(pilot,null,parseBook());const r=runSemanticQuery(q.semanticQuery,pilot,check,{revision:lectura.revision,textHash:lectura.sha256_texto,transitionNotes:TRANSITION_NOTES});const packet=buildSemanticContext(r,check,q.question);return {answer:'Explicación de prueba [E1]',revision:lectura.revision,remaining:5,sources:packet.parrafos.map((p,i)=>({...p,label:'E'+(i+1),reference:p.id})),graphTrace:{schema:'agora.semantic-dialogue.v1',presentacion:'paseo',consulta:q.semanticQuery,filas:r.rows.length,total:r.total,truncado:r.truncado,nucleos:[...new Set(r.rows.flatMap(r=>[r.n.id,...(r.s?[r.s.id]:[])]))],sha256:lectura.sha256_texto,revision_catalogo:pilot.revision_catalogo,...(q.semanticPreviousId?{antecedente:q.semanticPreviousId}:{})}}};
 window.mount=()=>{window.view?.destroy();window.view=mods['/js/views/labPaseosView.js'].createLabPaseosView();document.body.replaceChildren(view.el);};mount();})();''')
 def posts():return page.evaluate('window.posts')
 def count():return len(posts())
 def mode(name):
  page.locator('.paseo-modes summary').click();page.locator('[data-mode='+name+']').click()
 def mount(**kwargs):
  page.evaluate('(values)=>{Object.assign(window,values);window.mount()}',kwargs)
  expect(page.locator('[data-theme-id]')).to_have_count(4)
 expect(page.locator('[data-theme-id]')).to_have_count(4);assert count()==0;expect(page.locator('.paseo-modes summary')).to_contain_text('Reutilizar explicaciones');assert page.locator('.paseo-inner').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1');print('PASS 1: inicio en memoria y 375px, sin POST')
 page.locator('[data-theme-id=felicidad]').click();expect(page.locator('[data-next]')).to_have_count(3);assert count()==1 and posts()[-1]['semanticReuse'] is True;expect(page.locator('.paseo-turn')).to_contain_text('aprobada editorialmente');expect(page.locator('.paseo-modes summary')).to_contain_text('6 generaciones');page.locator('.agora-citation').click();expect(page.locator('[data-semantic-source=E1]')).to_have_attribute('open','');assert count()==1;print('PASS 2: un clic recupera variante aprobada, fuentes y cupo conservado')
 page.evaluate('window.memoryState="propuesto"');page.locator('[data-next=n08]').click();expect(page.locator('[data-next=n09]')).to_be_visible();page.locator('[data-next=n09]').click();expect(page.locator('[data-free]')).to_be_visible();assert all(x.get('semanticReuse') for x in posts());expect(page.locator('.paseo-turn').last).to_contain_text('pendiente de revisión');print('PASS 3: pasos guiados recuperados, alternativas y estado propuesto')
 page.locator('[data-free]').click();page.locator('[data-free-form] textarea').fill('¿Por qué?');assert count()==3;expect(page.locator('[data-free-form]')).to_contain_text('puede consumir un crédito');page.locator('[data-free-form] button[type=submit]').click();expect(page.locator('.paseo-path')).to_contain_text('4 pasos');assert count()==4 and 'semanticPreviousId' not in posts()[-1] and 'semanticReuse' not in posts()[-1];expect(page.locator('.paseo-modes summary')).to_contain_text('Reutilizar explicaciones');expect(page.locator('.paseo-modes summary')).to_contain_text('5 generaciones');print('PASS 4: pregunta propia con autorización explícita, sin antecedente ficticio; vuelve a memoria')
 page.evaluate('window.failure=404');page.locator('[data-next=n14]').click();expect(page.locator('[data-read]')).to_be_visible();expect(page.get_by_role('alert')).to_contain_text('Todavía no hay');before=count();assert before==5 and posts()[-1]['semanticReuse'];page.wait_for_timeout(200);assert count()==before;page.locator('[data-read]').click();expect(page.locator('.paseo-turn').last).to_contain_text('Lectura editorial');assert count()==before;expect(page.locator('.paseo-path')).to_contain_text('5 pasos');print('PASS 5: memoria vacía no genera; lectura local explícita conserva recorrido')
 page.evaluate('window.failure=404');page.locator('[data-next=n15]').click();expect(page.locator('[data-retry]')).to_have_text('Generar este paso con IA');before=count();page.evaluate('window.failure=0');page.locator('[data-retry]').click();expect(page.locator('.paseo-turn').last).to_contain_text('Guardada para reutilizar');assert count()==before+1 and 'semanticReuse' not in posts()[-1];expect(page.locator('.paseo-modes summary')).to_contain_text('Reutilizar explicaciones');print('PASS 6: generar un solo paso sin cambiar preferencia')
 mount(configured=False,remaining=0,failure=0,memory=True);before=count();page.locator('[data-theme-id=felicidad]').click();expect(page.locator('[data-next]')).to_have_count(3);assert count()==before+1 and posts()[-1]['semanticReuse'];page.locator('.paseo-modes summary').click();expect(page.locator('[data-mode=generate]')).to_be_disabled();print('PASS 7: memoria operativa sin clave ni cupo')
 page.evaluate('window.failure=503');page.locator('[data-next=n08]').click();expect(page.locator('[data-read]')).to_be_visible();expect(page.locator('[data-retry]')).to_have_count(0);before=count();page.locator('[data-read]').click();expect(page.locator('.paseo-turn').last).to_contain_text('Lectura editorial');assert count()==before;print('PASS 8: caída de memoria sin IA, salida local')
 mount(configured=True,remaining=6,memory=False,legacy=True,failure=0);before=count();expect(page.locator('.paseo-modes summary')).to_contain_text('Lectura editorial');page.locator('.paseo-modes summary').click();expect(page.locator('[data-mode=reuse]')).to_be_disabled();page.locator('[data-theme-id=virtud]').click();expect(page.locator('[data-next=n03]')).to_be_visible();assert count()==before;print('PASS 9: servidor sin capacidad de memoria, nunca envía selector ignorado')
 mount(configured=True,remaining=1,legacy=False,memory=True,failure=0);mode('generate');before=count();page.locator('[data-theme-id=felicidad]').click();expect(page.locator('[data-next]')).to_have_count(3);expect(page.locator('.paseo-modes summary')).to_contain_text('Reutilizar explicaciones');page.locator('[data-next=n08]').click();expect(page.locator('[data-next=n09]')).to_be_visible();assert count()==before+2 and 'semanticReuse' not in posts()[-2] and posts()[-1]['semanticReuse'];print('PASS 10: al agotar el cupo vuelve a memoria, no intenta generar')
 mount(configured=True,remaining=6,memory=True,failure=409);page.locator('[data-theme-id=felicidad]').click();expect(page.get_by_role('alert')).to_contain_text('Recargá Paseos');expect(page.locator('[data-read]')).to_have_count(0);expect(page.locator('[data-next]')).to_have_count(0);print('PASS 11: cambio de revisión bloquea recuperación y lectura del paso')
 mount(configured=True,remaining=6,memory=True,failure=0,badSource=True);page.locator('[data-theme-id=felicidad]').click();expect(page.get_by_role('alert')).to_contain_text('fuentes');expect(page.locator('[data-next]')).to_have_count(0);expect(page.locator('.paseo-turn')).to_have_count(0);print('PASS 12: respuesta recuperada con fuentes incompatibles no se acepta')
 mount(sessionFailure=True,badSource=False);before=count();expect(page.locator('.paseo-modes summary')).to_contain_text('Lectura editorial');page.locator('[data-theme-id=felicidad]').click();expect(page.locator('[data-next]')).to_have_count(3);assert count()==before;print('PASS 13: si no se confirman capacidades, no hay llamada POST')
 assert not errors,errors;browser.close()
