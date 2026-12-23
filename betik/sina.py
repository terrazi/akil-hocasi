from playwright.sync_api import sync_playwright as P
import glob,shutil
with P() as p:
    ex=shutil.which('google-chrome') or shutil.which('chromium')
    b=p.chromium.launch(executable_path=ex,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']) if ex else p.chromium.launch()
    g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file:///home/claude/dil/okuma/Tikla-oku deneme.html'); 
    for w in('4.1','4.2','5.0'): g.click(f'[data-w="{w}"]'); g.wait_for_timeout(300)
    print(g.inner_text('#liste')); print('kaynak',g.evaluate('su.src.length'),'sure',g.evaluate('su.duration'))
    print('eksik ses',g.evaluate("V.flatMap(d=>d.c.flatMap(c=>c.w.map(w=>tem(w[0])).concat('c:'+c.m)).concat(Object.keys(d.o)).filter(k=>!d.s[k]))"))
    g.screenshot(path='/home/claude/dil/s1.png'); g.click('[data-d="1"]')
    for w in('0.1','0.2','0.3'): g.click(f'[data-w="{w}"]')
    g.click('[data-t="0"]'); print(g.inner_text('#liste')); g.click('#tum'); g.wait_for_timeout(3500); print('çalan cümle',g.evaluate("document.querySelector('.cal')?.dataset.c")); g.screenshot(path='/home/claude/dil/s2.png'); print('tasma',g.evaluate('document.documentElement.scrollWidth-innerWidth'),er)
