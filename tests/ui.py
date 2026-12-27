from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
 for locale,width in [('ru-RU',320),('en-US',390),('ru-RU',768)]:
  page=browser.new_page(locale=locale,viewport={'width':width,'height':820})
  errors=[]
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.add_init_script("window.AndroidApp={sensorsAvailable:()=>true,share:(text,ru)=>window.result=[text,ru]}")
  page.goto(url)
  run=page.evaluate
  ru=locale.startswith('ru')
  assert run("document.documentElement.lang")==locale[:2]
  assert page.title()==("Развал и Схождение" if ru else "Kozlov Align")
  assert run("document.querySelector('.logo').naturalWidth>0")
  assert page.is_disabled('#hold')
  assert run("document.documentElement.scrollWidth<=innerWidth")
  run("onNativeSensor(179,4)")
  assert page.is_enabled('#hold')
  run("$('zero').click();for(let i=0;i<70;i++)onNativeSensor(179,5);$('hold').click();onNativeSensor(179,8)")
  assert abs(run('records.camber.LF')-1)<0.001
  run("$('toe').click();$('zero').click();for(let i=0;i<70;i++)onNativeSensor(-179,1)")
  assert not page.is_visible('#hold')
  page.click('.lf')
  run('for(let i=1;i<=120;i++)onNativeSensor(-179,-90,0,clock+20)')
  assert abs(run('records.toe.LF')-2)<0.001
  run("document.querySelector('.rf').click()")
  assert page.is_hidden('#hold')
  run("$('report').click();$('lang').click();$('share').click()")
  assert run("result[1]")== (not ru)
  assert ('Front left' if ru else 'Переднее левое') in run('result[0]')
  assert run("document.documentElement.scrollWidth<=innerWidth")
  page.reload()
  assert run('lang')!=locale[:2] and run('any(records)') and page.is_disabled('#hold')
  run("onNativeSensor(0,0,0)")
  assert page.is_enabled('#zero')
  page.on('dialog',lambda d:d.accept())
  page.click('#clear')
  assert not run('any(records)')
  page.click("#toe");run("onNativeSensor(10,-90,0,0)");page.click("#calibrate")
  run("for(let i=100;i<=42000;i+=100)onNativeSensor(10+i*.00012,-90,0,i)")
  assert run("verdict")=="ok"
  run("resetSensor()")
  page.click("#toe");page.click("#relative");page.click("[data-r=LR]")
  for y in (179,-1,179.2,-1.2):
   run("y=>{for(let n=0;n<100;n++)onNativeSensor(y,-90,0)}",y)
   assert page.is_enabled("#take");page.click("#take",timeout=3000)
  assert run("Object.keys(angles).length===4")
  assert run("document.documentElement.scrollWidth<=innerWidth")
  assert not errors,errors
  print(locale,width,'OK')
  page.close()
 browser.close()
