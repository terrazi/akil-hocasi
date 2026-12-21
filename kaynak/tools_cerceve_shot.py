from playwright.sync_api import sync_playwright
import tempfile, sys
MOCK = open('/home/claude/ders/tools_kabuk.py').read().split('MOCK = """')[1].split('"""')[0]
ids = sys.argv[1].split(',')
idx = [int(x) for x in sys.argv[2].split(',')]
vw = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': vw, 'height': 900 if vw > 700 else 800})
    ctx.add_init_script(MOCK); pg = ctx.pages[0]
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    for i in ids:
        pg.evaluate(f"__ba.dersAc('{i}')"); pg.wait_for_timeout(400)
        for k in idx:
            try:
                pg.evaluate(f'__ba.Oy.sahne({k}, true)')
            except Exception as e:
                print('tıklanamadı', i, k); continue
            pg.wait_for_timeout(700)
            pg.locator('#iz-sahne').screenshot(path=f'/home/claude/ders/shots/cerceve_{i}_{k}.png')
            print('ok', i, k)
    ctx.close()
