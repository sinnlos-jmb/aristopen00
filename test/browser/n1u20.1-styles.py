"""Offline CSS regression fixture. Requires Python playwright + Chromium.
Run from repository root: python test/browser/n1u20.1-styles.py
This does not run the full application or call MariaDB/OpenRouter.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

css = Path('public/css/lab-dialogue-n1u20.css').read_text(encoding='utf-8')
# Representative conflicting rules and exact theme tokens from app.css/Lab.
legacy = '''
:root{--bg-elevated:#fff;--bg-subtle:#f0efe9;--text:#1a1815;--border:#e0ddd6;--muted:#6b6760;--bg-hover:#e8e6df;--f-ui:Arial}
:root[data-theme=dark]{--bg-elevated:#131721;--bg-subtle:#1a1f2b;--text:#e9e4d8;--border:#2a3142;--muted:#8d8a93}
.chat__messages{display:flex;flex-direction:column;gap:8px}
.msg{display:flex;max-width:88%;gap:.6rem}.msg--user{align-self:flex-end;flex-direction:row-reverse}
.msg--bot{width:88%}.msg--bot .msg__body{flex:1;min-width:0}
.msg__text{font:1.05rem/1.45 Georgia;white-space:pre-wrap;border-top-left-radius:3px}
.msg--user .msg__text{background:transparent;color:var(--muted);font:italic .88rem Arial;border-left:2px solid gold}
.msg--definition .msg__text,.msg--synthesis .msg__text{font:1.15rem/1.55 Georgia;background:gold}
.msg--bridge .msg__text{font-style:italic;border-color:gold}
'''
late = '''.lq-view .lq-answer,.lq-view .lq-user-bubble{font-family:inherit;font-size:inherit;line-height:1.65}
.lq-user-bubble{font-style:italic;max-width:85%;border-left:2px solid gold;color:var(--muted)}
.lq-question{display:flex;justify-content:flex-end;padding-left:8%}.lq-assistant{padding-left:12px;border-left:2px solid gray}'''
body = '''<div class="view-chat" style="--agora-reader-font-size:18px"><section class="chat"><div class="chat__messages">
<div class="msg msg--user"><div class="msg__body"><div class="msg__text">¿Qué?</div></div></div>
<div class="msg msg--bot msg--definition"><div class="msg__avatar">Α</div><div class="msg__body"><div class="msg__text">Actividad del alma según la virtud completa en una vida entera. ἐνέργεια</div></div></div>
<div class="msg msg--bot msg--bridge"><div class="msg__body"><div class="msg__text">Otra respuesta.</div></div></div></div></section></div>
<div class="lq-view" style="--agora-reader-font-size:18px"><section class="lq-conversation"><article class="lq-turn"><div class="lq-question"><div class="lq-user-bubble">Pregunta</div></div><div class="lq-assistant"><div class="lq-answer"><p>Respuesta</p></div></div></article></section></div>'''
with sync_playwright() as p:
    import shutil
    exe=shutil.which('chromium') or shutil.which('chromium-browser')
    browser=p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else p.chromium.launch()
    page=browser.new_page()
    page.set_content(f'<html lang="es"><style>{legacy}</style><style>{css}</style><style>{late}</style>{body}</html>')
    for width in (1100,360):
        page.set_viewport_size({'width':width,'height':720})
        for theme in ('light','dark'):
            page.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
            for size in (14,18,30):
                page.evaluate('(s)=>document.querySelectorAll(".view-chat,.lq-view").forEach(x=>x.style.setProperty("--agora-reader-font-size",s+"px"))',size)
                data=page.evaluate('''()=>[...document.querySelectorAll('.msg__text,.lq-user-bubble,.lq-answer')].map(e=>{let s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.fontStyle,s.fontWeight,s.lineHeight,s.color,s.textAlign,s.borderLeftWidth,s.borderRadius,s.padding,s.backgroundColor,e.getBoundingClientRect().width]})''')
                assert all(x[:10]==data[0][:10] for x in data), data
                assert data[0][1]==f'{size}px' and data[0][6]=='justify' and 'Mono' in data[0][0]
                assert data[0][10]==data[3][10] and data[1][10]==data[2][10]==data[4][10] and data[0][10]!=data[1][10]
                assert data[0][11]<=data[1][11]+5 and abs(data[1][11]-data[2][11])<1 and data[3][11]<data[4][11],data
                # El ancho de la pregunta breve se ajusta al contenido, y el del bot
                # reserva exactamente 5px al final del área útil de cada diálogo.
                widths=page.evaluate("""()=>{
                    const box=e=>e.getBoundingClientRect();
                    const user=document.querySelector('.msg--user .msg__text'),bot=document.querySelector('.msg--bot .msg__text');
                    const q=document.querySelector('.lq-user-bubble'),a=document.querySelector('.lq-answer');
                    const content=document.querySelector('.chat__messages'),lab=document.querySelector('.lq-assistant');
                    const end=e=>{const r=box(e),s=getComputedStyle(e);return r.right-parseFloat(s.paddingRight)-parseFloat(s.borderRightWidth);};
                    const start=e=>{const r=box(e),s=getComputedStyle(e);return r.left+parseFloat(s.paddingLeft)+parseFloat(s.borderLeftWidth);};
                    const intrinsic=e=>{const range=document.createRange();range.selectNodeContents(e);const s=getComputedStyle(e);return range.getBoundingClientRect().width+parseFloat(s.paddingLeft)+parseFloat(s.paddingRight)+parseFloat(s.borderLeftWidth)+parseFloat(s.borderRightWidth);};
                    return {gap:end(content)-box(bot).right,labGap:end(lab)-box(a).right,userStart:box(user).left-start(content),labUserStart:box(q).left-box(document.querySelector('.lq-question')).left,botStart:box(bot).left-start(content),labBotStart:box(a).left-start(lab),short:box(user).width,available:end(content)-start(content),labShort:box(q).width,labAvailable:box(document.querySelector('.lq-question')).width,labIntrinsic:intrinsic(q),userIntrinsic:intrinsic(user)};
                }""")
                assert abs(widths['gap']-5)<1 and abs(widths['labGap']-5)<1,widths
                assert all(abs(widths[k])<1 for k in ('userStart','labUserStart','botStart','labBotStart')),widths
                assert widths['short']<widths['available'] and widths['labShort']<widths['labAvailable'],widths
                assert abs(widths['short']-widths['userIntrinsic'])<1,widths
                assert abs(widths['labShort']-widths['labIntrinsic'])<1,widths
                page.evaluate("""()=>{for(const e of document.querySelectorAll('.msg--user .msg__text,.lq-user-bubble')){e.dataset.old=e.textContent;e.textContent='ἀρετή'.repeat(150);}}""")
                assert page.evaluate("""()=>[...document.querySelectorAll('.msg--user .msg__text,.lq-user-bubble')].every(e=>e.scrollWidth<=e.clientWidth+1)""")
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                page.evaluate("""()=>{for(const e of document.querySelectorAll('.msg--user .msg__text,.lq-user-bubble'))e.textContent=e.dataset.old;}""")
    browser.close()
print('12 combinaciones de estilos: 2 temas × 2 anchos × 3 tamaños; correctas.')
