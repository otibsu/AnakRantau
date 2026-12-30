from playwright.sync_api import sync_playwright
import json, os, time
from pathlib import Path
out=Path(os.environ.get('AR_TEST_OUT','/tmp/ar-tests'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 ctx=browser.new_context(viewport={'width':1280,'height':720},device_scale_factor=1)
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto('http://localhost:8080/',wait_until='domcontentloaded');page.wait_for_function('window.__AR_GAME__ !== undefined',timeout=60000);page.wait_for_timeout(700)
 page.screenshot(path=str(out/'intro.png'))
 page.locator('#startBtn').click();page.locator('#nameInput').fill('Rantau Test');page.get_by_role('button',name='Rambut',exact=True).click();page.get_by_role('button',name='Ikal',exact=True).click();page.get_by_role('button',name='Bulat',exact=True).click();page.get_by_role('button',name='Busana',exact=True).click();page.get_by_role('button',name='Kawung',exact=True).click();page.wait_for_timeout(600);page.screenshot(path=str(out/'creator.png'))
 page.locator('#launchBtn').click();page.wait_for_timeout(500);page.screenshot(path=str(out/'world.png'))
 assert page.locator('#playerName').inner_text()=='Rantau Test'
 assert page.evaluate('window.__AR_GAME__.profile.print===2 && window.__AR_GAME__.profile.eyewear===2 && window.__AR_GAME__.profile.hair===2')
 pos=page.evaluate('window.__AR_GAME__.player.position.z');page.keyboard.down('w');page.wait_for_timeout(1100);page.keyboard.up('w');assert page.evaluate('window.__AR_GAME__.player.position.z')<pos
 # UI travel and work
 page.locator('#mapExpand').click();page.get_by_role('button',name='Kawasan Industri',exact=False).click();page.wait_for_timeout(200);page.locator('#interactBtn').click()
 for _ in range(3):page.get_by_role('button',name='Susun peti').click()
 assert page.evaluate('window.__AR_GAME__.profile.cash')==4500
 page.locator('#mapExpand').click();page.get_by_role('button',name='Sasana Rantau',exact=False).click();page.wait_for_timeout(200);page.locator('#interactBtn').click()
 for _ in range(5):page.get_by_role('button',name='Lakukan repetisi').click()
 assert page.evaluate('window.__AR_GAME__.profile.training')==1
 # shop
 page.locator('#mapExpand').click();page.get_by_role('button',name='Pasar Rantau',exact=False).click();page.wait_for_timeout(200);page.locator('#interactBtn').click()
 page.locator('.shop-card').filter(has_text='Kaos bata').get_by_role('button',name='Beli').click();assert page.evaluate('window.__AR_GAME__.profile.shirt')=='brick';page.locator('#modalClose').click()
 # AI duel, verify hit using keyboard and forced close distance (test fixture)
 page.locator('#menuBtn').click();page.get_by_role('button',name='Kompetisi',exact=False).click();page.get_by_role('button',name='Bela diri',exact=False).click();page.get_by_role('button',name='Lawan komputer',exact=False).click()
 page.wait_for_timeout(350);page.screenshot(path=str(out/'duel.png'))
 page.evaluate("var g=window.__AR_GAME__;g.match.opp.position.set(g.player.position.x+1.2,.33,g.player.position.z)")
 page.keyboard.down('j');page.wait_for_timeout(1100);page.keyboard.up('j');assert page.evaluate('window.__AR_GAME__.match.hp[1]')<100
 page.evaluate("window.__AR_GAME__.match.hp[1]=0");page.wait_for_timeout(250);assert 'Kamu menang' in page.locator('#modalBody').inner_text();page.get_by_role('button',name='Kembali ke kota').click()
 # panco via UI
 page.locator('#menuBtn').click();page.get_by_role('button',name='Kompetisi',exact=False).click();page.get_by_role('button',name='Panco',exact=False).click();page.get_by_role('button',name='Lawan teman',exact=False).click()
 page.wait_for_timeout(200);page.screenshot(path=str(out/'panco.png'));old=page.evaluate('window.__AR_GAME__.match.value');page.locator('#pancoLeft').click();assert page.evaluate('window.__AR_GAME__.match.value')>old
 page.keyboard.press('Escape');page.wait_for_timeout(200)
 # race checkpoints via fixture
 page.locator('#menuBtn').click();page.get_by_role('button',name='Kompetisi',exact=False).click();page.get_by_role('button',name='Balap sepeda',exact=False).click();page.get_by_role('button',name='Mulai balapan').click()
 page.wait_for_timeout(200);page.screenshot(path=str(out/'race.png'))
 for n in range(1,9):
  page.evaluate("(n)=>{let g=window.__AR_GAME__;g.player.position.set(g.route[n][0],.02,g.route[n][1])}",n);page.wait_for_function("(n)=>!window.__AR_GAME__.match || window.__AR_GAME__.match.next>n",arg=n)
 assert page.evaluate('window.__AR_GAME__.profile.races')==1
 page.get_by_role('button',name='Kembali ke kota').click()
 # persistent local profile and service worker
 page.reload();page.wait_for_function('window.__AR_GAME__ !== undefined');page.locator('#continueBtn').click();assert page.locator('#playerName').inner_text()=='Rantau Test'
 page.wait_for_function("navigator.serviceWorker.controller!==null")
 print('DESKTOP',json.dumps({'errors':errors,'cash':page.evaluate('window.__AR_GAME__.profile.cash'),'xp':page.evaluate('window.__AR_GAME__.profile.xp')}))
 # mobile separate context
 mobile=browser.new_context(viewport={'width':393,'height':852},device_scale_factor=1,is_mobile=True,has_touch=True)
 mp=mobile.new_page();mp.on('pageerror',lambda e:errors.append(str(e)))
 mp.goto('http://localhost:8080/');mp.wait_for_function('window.__AR_GAME__ !== undefined');mp.locator('#startBtn').click();mp.locator('#nameInput').fill('Mobile');mp.screenshot(path=str(out/'mobile-creator.png'));mp.locator('#launchBtn').click();mp.wait_for_timeout(350);mp.screenshot(path=str(out/'mobile-world.png'))
 assert mp.locator('#joystick').is_visible() and mp.locator('#menuBtn').is_visible()
 assert not errors,errors
 print('MOBILE PASS; PWA controller active; no page errors')
 browser.close()
