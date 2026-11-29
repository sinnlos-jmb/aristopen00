"""Offline regression: real router and navigation modules, stub experiment views.
Run from repository root with Python Playwright + Chromium installed.
No backend, corpus or LLM requests are made.
"""
from pathlib import Path
import re
import shutil
from playwright.sync_api import sync_playwright


def source(path):
    return re.sub(r'^import .*?;\n', '', Path(path).read_text(encoding='utf-8'), flags=re.M).replace('export ', '')

code = '\n'.join(source(p) for p in ('public/js/lab/labCatalogGroups.js', 'public/js/lab/labNavigation.js', 'public/js/router.js'))
code += '''
const app=document.getElementById('app');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const update=createLabNavigation(app,esc);
const ids=LAB_GROUPS.flatMap(g=>g.items.map(([id])=>id)).concat('editor');
const experiments=Object.fromEntries(ids.map(id=>[id,{id,title:id}]));
window.disposals=[];
const view=(id)=>{const el=document.createElement('section');el.dataset.view=id;el.textContent=id;return {el,destroy(){disposals.push(id);}};};
const routes=Object.fromEntries(ids.map(id=>['/lab/'+id,()=>view(id)]));
routes['/lab']=()=>{const v=view('catalogo');v.el.innerHTML=renderLabGroups(experiments,esc);return v;};
routes['/chat']=()=>view('chat');
window.router=createRouter({routes,notFound:()=>view('inicio'),onChange:update});router.start();
'''
css=Path('public/css/lab-dialogue-n1u20.css').read_text(encoding='utf-8')
with sync_playwright() as p:
    exe=shutil.which('chromium') or shutil.which('chromium-browser')
    browser=p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else p.chromium.launch()
    page=browser.new_page(viewport={'width':360,'height':700})
    page.set_content(f'<style>:root{{--border:#ddd;--text:#222;--accent:#245;--bg-elevated:white;--bg-subtle:#eee;--f-ui:Arial}}{css}</style><div id="frame"><div id="app"></div></div>')
    page.add_script_tag(content=code)
    page.evaluate("location.hash='/lab/nucleos'")
    page.wait_for_selector('[data-view=nucleos]')
    assert page.locator('.lab-context').count()==1
    assert page.locator('.lab-context [aria-current=page]').get_attribute('href')=='#/lab/nucleos'
    page.evaluate("window.originalBar=document.querySelector('.lab-context')")
    page.locator('.lab-context a[href="#/lab/consultas-semanticas"]').click()
    page.wait_for_selector('[data-view=consultas-semanticas]')
    assert page.evaluate("originalBar===document.querySelector('.lab-context')")
    assert page.locator('.lab-context [aria-current=page]').get_attribute('href')=='#/lab/consultas-semanticas'
    assert page.evaluate("disposals.includes('nucleos') && document.querySelector('#app').children.length===1")
    assert page.evaluate("document.activeElement.dataset.labRoute==='consultas-semanticas'")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.go_back()
    page.wait_for_selector('[data-view=nucleos]')
    assert page.locator('.lab-context [aria-current=page]').get_attribute('href')=='#/lab/nucleos'
    page.locator('.lab-context__back').click()
    page.wait_for_selector('[data-view=catalogo]')
    assert page.locator('.lab-context').count()==0
    assert page.evaluate("document.activeElement.id==='lab-group-investigacion'")
    page.evaluate("location.hash='/lab/editor'")
    page.wait_for_selector('[data-view=editor]')
    assert 'Taller editorial' in page.locator('.lab-context').inner_text()
    assert page.locator('.lab-context__tabs').count()==0
    page.evaluate("location.hash='/chat'")
    page.wait_for_selector('[data-view=chat]')
    assert page.locator('.lab-context').count()==0
    browser.close()
print('Navegación: enlace directo, cambio de vista, historial, foco de retorno, alias, salida pública y ciclo de vida: correctos.')
