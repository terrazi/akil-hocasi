import asyncio, json
from playwright.async_api import async_playwright
KEYS="earth garlic island clock happy kiss cry fever sick surprised crazy watch hourglass alarm stopwatch crescent partly_cloudy fire_extinguisher crutch cupid wink kum_saati".replace('_',' ').split()
KEYS="earth|garlic|island|clock|happy|kiss|cry|fever|sick|surprised|crazy|watch|hourglass|alarm clock|stopwatch|crescent|crescent moon|partly cloudy|fire extinguisher|crutch|cupid|wink|palm tree|clover|broken heart|blue heart|service bell|check mark|skull and crossbones|sarımsak|hilal|desk|globe|apple|dog".split('|')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1100,'height':800})
        hat=[]; pg.on('pageerror', lambda e: hat.append(str(e)))
        await pg.goto('file:///home/claude/ders/dist/index.html'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate("""(K) => K.map(w => { const B = window.__ba; const h = B.kk4Ciz(w, 64); return [w, B.kk4Var(w), (h||'').length, (h||'').slice(0,60)]; })""", KEYS)
        for x in r: print(x[0], x[1], x[2], x[3][:40])
        await b.close(); print('hatalar:', hat)
asyncio.run(main())
