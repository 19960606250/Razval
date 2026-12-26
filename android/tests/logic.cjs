const fs=require("fs"),vm=require("vm"),assert=require("node:assert/strict");
const html=fs.readFileSync(process.argv[2]||__dirname+'/../app/src/main/assets/index.html','utf8');
const script=html.split('<script>')[1].split('</script>')[0];
assert(!/buyPro|restorePro|isPro|requirePro|billingclient/.test(html));
function element(){
 const kids={};
 return {style:{},firstChild:{},classList:{toggle(){},remove(){},add(){}},setAttribute(){},scrollIntoView(){},
  click(){if(!this.disabled)this.onclick()},querySelector(k){return kids[k]??={}}};
}
function start(language,store){
 const els=Object.fromEntries(Array.from(html.matchAll(/ id="(\w+)"/g),m=>[m[1],element()]));
 for(const k of ['old','reportBox','bubble','msg'])els[k].hidden=true;
 if(els.slider)els.slider.value='0';
 const wheels=Array.from(html.matchAll(/data-w="(\w+)"/g),m=>Object.assign(element(),{dataset:{w:m[1]}}));
 const env={scrollTo(){},document:{body:element(),getElementById:id=>els[id],querySelectorAll:()=>wheels,documentElement:{}},
 navigator:{language},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
 AndroidApp:{sensorsAvailable:()=>true,share:(text,ru)=>env.reportOut={text,ru}},
 performance:{now:()=>env.now},now:0,setInterval:f=>env.tick=f,confirm:()=>true,clearTimeout(){},setTimeout(){}};
 env.requestAnimationFrame=f=>env.frame=f;env.window=env;vm.createContext(env);vm.runInContext(script,env);
 return {env,els,wheels,run:s=>vm.runInContext(s,env)};
}
function auto(e,ww,i,y){
 ww[i].click();
 for(let n=0;n<110;n++){e.now+=20;e.onNativeSensor(y,-90,0,e.now)}
}
for(const language of ['ru-RU','en-US','de-DE']){
 {
  const {els:b,env:e,run:r,wheels:ww}=start(language,{});
  b.toe.click();b.practiceMode.click();
  for(let i=0;i<4;i++){
   ww[i].click();
   const sign=i%2===0?1:-1;
   b.goal.value='0,10';b.goal.oninput();
   b.practice.value=-0.6*sign;b.practice.oninput();
   assert.equal(r('correction(sel,sourceAngle(),targetValue()).delta'),sign*0.7);
   assert.equal(r('correction(sel,sourceAngle(),targetValue()).inward'),true);
   b.playTurn.click();e.frame(700);assert(Math.abs(r('animationAngle')+sign*0.25)<0.001);
   e.frame(1400);assert.equal(r('animationAngle'),sign*0.1);
   assert.equal(b.motion.textContent,r("t('align')"));
   assert(!r('any(records)'));
   b.practice.value=sign*0.6;b.practice.oninput();
   assert.equal(r('correction(sel,sourceAngle(),targetValue()).inward'),false);
   b.goal.value='bad';b.goal.oninput();assert(b.playTurn.disabled);
   b.goal.value='-0.10';b.goal.oninput();assert(!b.playTurn.disabled);
  }
  b.measureMode.click();assert.equal(b.goal.value,'');
  e.onNativeSensor(0,0);b.zero.click();e.onNativeSensor(1,0);auto(e,ww,3,1);
  b.goal.value='0';b.goal.oninput();b.useSaved.click();
  assert(r('usingSaved'));assert.equal(r('sourceAngle()'),r('records.toe.RR'));
  b.practiceMode.click();assert.equal(b.goal.value,'-0.10');
  b.measureMode.click();assert.equal(b.goal.value,'0');
 }
 if(html.includes('id="slider"')){
  const store={};
  const {els,run,wheels}=start(language,store);
  els.measureMode.click();els.camber.click();
  const move=x=>{els.slider.value=String(x);els.slider.oninput()};
  move(1.7);els.hold.click();move(-2.2);
  assert.equal(run('fmt(value())'),language==='ru-RU'?'+1,70°':'+1.70°');
  wheels[1].click();els.hold.click();
  assert(Math.abs(run('records.camber.RF')+2.2)<0.001);
  els.toe.click();assert(els.hold.disabled);move(0);els.zero.click();move(1.2);els.hold.click();
  assert(Math.abs(run('records.toe.RF')-1.2)<0.001);
  const next=start(language,store);
  assert(Math.abs(next.run('records.camber.LF')-1.7)<0.001);
  console.log(language,'demo OK');continue;
 }
 const store={garageAlignAndroidV1:'{"camber":{"LF":0.5}}'};
 let {env,els,wheels,run}=start(language,store);
 assert.equal(els.old.hidden,false);
 assert.equal(run('lang'),language==='ru-RU'?'ru':'en');
 assert(els.hold.disabled && els.zero.disabled);
 env.onNativeSensor(179,0,0);assert(!els.zero.disabled);
 env.onNativeSensor(179,0,1);assert(!els.hold.disabled);
 els.zero.click();
 for(let i=0;i<80;i++)env.onNativeSensor(179,1,1);
 els.hold.click();env.onNativeSensor(179,5,1);
 assert(Math.abs(run('records.camber.LF')-1)<0.001);
 els.toe.click();assert(els.hold.disabled);els.zero.click();
 for(let i=0;i<80;i++)env.onNativeSensor(-179,0,1);
 auto(env,wheels,0,-179);assert(Math.abs(run('records.toe.LF')-2)<0.001);
 wheels[1].click();assert(els.hold.hidden);
 auto(env,wheels,1,-179);assert(Math.abs(run('records.toe.RF')-2)<.001);
 els.report.click();els.lang.click();els.share.click();
 assert.equal(env.reportOut.ru,language!=='ru-RU');
 assert(env.reportOut.text.includes(language==='ru-RU'?'Front left':'Переднее левое'));
 assert(!env.reportOut.text.includes('undefined'));
 env.now+=1700;env.tick();assert.equal(run('value()'),null);
 els.hold.click();assert(els.hold.disabled);
 const next=start(language,store);
 assert.equal(next.run('lang'),run('lang'));assert(next.run('any(records)'));
 next.els.clear.click();assert(!next.run('any(records)'));assert(next.run('any(legacy)'));
 const test=start(language,{});
 const {els:b,env:e,run:r}=test;
 for(const m of ['camber']){
  b[m].click();
  for(let i=0;i<4;i++){
   const sample=a=>{for(let j=0;j<100;j++)e.onNativeSensor(a,a,1)};
   sample(i);b.zero.click();sample(2*i+1);b.hold.click();sample(10);
   assert(Math.abs(r('value()')-i-1)<0.001);
   assert(Math.abs(r('records[mode][sel]')-i-1)<0.001);
   b.next.click();
  }
  for(let i=0;i<4;i++){
   assert(Math.abs(r('zero[mode][sel]')-i)<0.001);
   assert(Math.abs(r('records[mode][sel]')-i-1)<0.001);
   b.next.click();
  }
  b.hold.click();b.undo.click();assert(Math.abs(r('records[mode].LF')-1)<0.001);
 }
 console.log(language,'OK');
}
for(const ref of ['LF','RF','LR','RR']){
 const {els:b,env:e,run:r}=start('ru-RU',{});
 b.toe.click();b.relative.click();
 r("pick='"+ref+"';onNativeSensor(179,0)");
 b.take.click();assert.equal(r('base'),ref);
 e.confirm=()=>{throw Error('Unexpected confirmation')};
 b.relative.click();assert.equal(r('relativeMode'),false);
 b.relative.click();assert.equal(r('base'),ref);
 b.camber.click();b.toe.click();b.relative.click();assert.equal(r('base'),ref);
 for(let i=0;i<3;i++){
  e.now+=800;
  r("smooth=null;onNativeSensor(wrap(origin+(pick[0]===base[0]?0:180)+(pick[0]==='L'?-0.3:0.3)),0)");
  b.take.click()
 }
 assert.equal(r("Object.keys(angles).length"),4);
 assert.equal((b.rack.innerHTML.match(/внутрь/g)||[]).length,3);
 b.backR.click();assert.equal(r("Object.keys(angles).length"),3);
 e.now+=800;r("smooth=null;onNativeSensor(wrap(origin+(pick[0]===base[0]?0:180)+(pick[0]==='L'?0.3:-0.3)),0)");b.take.click();
 assert.ok(b.rack.innerHTML.includes('наружу'));
 console.log(ref,'OK')
}
for(const locale of ['ru','en'])for(const ref of ['LF','RF','LR','RR']){
 const {env:e,els:b,run:r}=start(locale,{});
 const select=w=>b.rack.onclick({target:{closest:()=>({dataset:{r:w}})}});
 const flat=y=>{for(let n=0;n<120;n++)e.onNativeSensor(y,-90,0)};
 b.toe.click();flat(179);b.zero.click();flat(-0.6);
 assert(Math.abs(r('value()')-0.4)<1e-6);
 b.relative.click();select(ref);flat(179);b.take.click();
 for(const [n,angle] of [0.2,-12.5,0.4].entries()){
  const w=r('pick');
  flat(179+angle-(n===1?0:180));assert(!b.take.disabled);
  b.take.click();assert(Math.abs(r('angles.'+w)-angle)<1e-6);
 }
 const w=r('Object.keys(angles)[1]');select(w);flat(-1);b.take.click();
 assert(Math.abs(r('angles.'+w))<1e-6);assert.equal(r('Object.keys(angles).length'),4);
 b.backR.click();e.resetSensor();assert.equal(r('base'),ref);assert(b.take.disabled);
 flat(-1);b.take.click();assert.equal(r('Object.keys(angles).length'),4);
 console.log(locale,ref,'flat OK')
}
for(const speed of [0,0.14,-0.21,'jump','change','stop']){
 const {env:e,els:b,run:r}=start('ru',{});
 const sample=(ms,turn=0)=>{
  e.now=ms;
  const y=179+(typeof speed==='number'?speed:0.12)*ms/1000+turn+
   (speed==='jump'&&ms>5000?2:0)+(speed==='change'&&ms>16000?0.02*(ms-16000)/1000:0);
  e.onNativeSensor((y+540)%360-180,-90,0,ms,'GAME');
 };
 b.toe.click();sample(0);b.calibrate.click();
 if(speed==='stop'){sample(400);e.resetSensor();assert(!r('trial'));continue}
 for(let i=50;i<=42000;i+=50)sample(i);
 if(typeof speed==='string'){assert.equal(r('verdict'),'bad');assert.equal(r('bias'),0);continue}
 assert.equal(r('verdict'),'ok');b.zero.click();
 for(let i=42050;i<=102000;i+=50)sample(i);
 assert(Math.abs(r('value()'))<0.001);
 for(let i=102050;i<=107000;i+=50)sample(i,Math.min(.05,(i-102000)/40000));
 assert(Math.abs(r('value()')-.05)<0.001);
 b.relative.click();r("pick='LR';drawR()");b.take.click();
 for(let i=107050;i<=112000;i+=50)sample(i,180.25);
 assert(Math.abs(r('deviation()')-.2)<0.001);
 console.log('bias test OK',speed)
}

for(const locale of ['ru','en']){
 const {env:e,els:b,run:r,wheels:w}=start(locale,{});
 b.toe.click();e.onNativeSensor(179,-90,0);b.zero.click();assert(b.hold.hidden);
 const sample=(a,n)=>{for(let i=0;i<n;i++){e.now+=20;e.onNativeSensor(a,-90,0)}};
 sample(179,100);assert(!r('any(records)'));
 for(let i=0;i<4;i++){
  const angle=179+(i%2?180:0)+i*.2;
  sample(angle,100);auto(e,w,i,angle);
  assert(Math.abs(r('records.toe[wheels['+i+']]')-i*.2)<.001);
  assert.equal(r('Object.keys(records.toe).length'),i+1);
 }
 sample(178,150);assert(Math.abs(r('records.toe.RR')-.6)<.001);
 auto(e,w,3,178);assert(Math.abs(r('records.toe.RR')+1)<.001);
 b.undo.click();assert(Math.abs(r('records.toe.RR')-.6)<.001);
 w[0].click();for(let i=0;i<110;i++)sample(179+i*.01,1);
 assert.equal(r('records.toe.LF'),0);
 b.relative.click();sample(180,100);assert.equal(r('records.toe.LF'),0);
 console.log(locale,'shared zero OK');
}
{
 const {env:e,els:b,run:r}=start('ru',{});
 e.onNativeSensor(1,0,0,120);b.toe.click();e.onNativeSensor(10,-90,0,0);b.calibrate.click();
 for(let i=100;i<=42000;i+=100)e.onNativeSensor(10+i*.00012,-90,0,i);
 assert.equal(r('verdict'),'ok');
 console.log('timestamp restart OK')
}
