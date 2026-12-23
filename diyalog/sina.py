from playwright.sync_api import sync_playwright as P
import shutil
with P() as p:
    ex=shutil.which('google-chrome') or shutil.which('chromium'); a=['--no-sandbox','--autoplay-policy=no-user-gesture-required']
    b=p.chromium.launch(executable_path=ex,args=a) if ex else p.chromium.launch(args=a)
    g=b.new_page(viewport={'width':390,'height':844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file:///home/claude/dil/diyalog/Diyalog deneme.html'); g.wait_for_timeout(300)
    print('eksik',g.evaluate("V.flatMap(d=>d.c.flatMap(c=>c.w.map(w=>tem(w[0])).concat('c:'+c.k+c.m)).concat(Object.keys(d.o)).filter(k=>!d.s[k]))"))
    g.click('.ton summary'); g.evaluate("(()=>{const e=document.querySelectorAll('[data-ton]')[2];e.value=.9;e.dispatchEvent(new Event('change',{bubbles:true}))})()"); g.wait_for_timeout(400)
    print('ton',g.evaluate('[su.playbackRate,su.preservesPitch,ton]')); g.screenshot(path='d1.png'); g.click('.ton summary')
    g.click('[data-w="1.0"]'); g.click('[data-w="1.1"]'); g.click('[data-w="6.4"]'); g.click('[data-o="6"]'); g.wait_for_timeout(300); print(g.inner_text('#liste')); g.screenshot(path='d2.png')
    g.click('[data-d="1"]'); g.wait_for_timeout(200); g.select_option('#rol','Jack'); g.click('#tum'); g.wait_for_timeout(9000); print('sira',g.evaluate("document.querySelector('.cal')?.dataset.c")); g.click('[data-o="7"]'); g.click('[data-w="9.7"]'); g.click('[data-w="9.8"]'); g.wait_for_timeout(200); g.screenshot(path='d3.png'); print(g.inner_text('#liste')); print('tasma',g.evaluate('document.documentElement.scrollWidth-innerWidth'),er)
from PIL import Image
s=Image.new('RGB',(1190,844),'grey')
for i in(1,2,3): s.paste(Image.open(f'd{i}.png'),((i-1)*400,0))
s.save('d.png')
