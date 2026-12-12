const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const projects = [
  ['vesper',7,'https://denisgigant-design.github.io/Vesper/'],
  ['kairos',8,'https://denisgigant-design.github.io/Landscapes/'],
  ['inspired-revamp',9,'https://denisgigant-design.github.io/Inspiring-parfumes-demo/']
];
const modes = [
  ['desktop',1600,900,1280,720,false],
  ['mobile',390,844,390,844,true]
];
const ff = (args) => execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
(async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'portfolio-'));
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 let failures=0;
 try {
 for(const [name,index,url] of projects) for(const [mode,w,h,vw,vh,mobile] of modes){
  const key=name+'-'+mode;
  let context;
  try {
   context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,recordVideo:{dir:tmp,size:{width:vw,height:vh}},reducedMotion:'no-preference'});
   const page=await context.newPage();
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
   if(!response || !response.ok()) throw Error('HTTP '+response?.status());
   await page.evaluate(()=>document.fonts.ready).catch(()=>{});
   await page.waitForTimeout(6500);
   await page.waitForFunction(()=>!Array.from(document.querySelectorAll('#showroom-loader,.intro-loader')).some(el=>{const s=getComputedStyle(el);return !el.hidden && s.display!=='none' && s.visibility!=='hidden' && Number(s.opacity)>.5;}),{},{timeout:20000}).catch(()=>{});
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.waitForTimeout(1000);
   const png=path.join(tmp,key+'.png');
   await page.screenshot({path:png,animations:'allow'});
   ff(['-i',png,'-c:v','libwebp','-quality','90','dennis/'+key+'.webp']);
   await page.waitForTimeout(1200);
   await page.evaluate(async()=>{const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);const distance=Math.min(max,innerHeight*2.35);const start=performance.now();await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/5200);window.scrollTo(0,distance*(.5-.5*Math.cos(Math.PI*t)));if(t<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})});
   await page.waitForTimeout(800);
   const video=page.video();
   await context.close(); context=null;
   const file=await video.path();
   ff(['-sseof','-7','-i',file,'-an','-vf','fps=30,scale='+vw+':'+vh+':force_original_aspect_ratio=decrease,pad='+vw+':'+vh+':(ow-iw)/2:(oh-ih)/2,format=yuv420p','-c:v','libx264','-preset','medium','-crf','22','-movflags','+faststart','dennis/reel'+index+(mobile?'-mobile':'')+'-calm.mp4']);
   console.log('Captured '+key);
  } catch(e){failures++;console.error('Capture failed '+key,e);if(context)await context.close().catch(()=>{});}
 }
 } finally {await browser.close();await fs.rm(tmp,{recursive:true,force:true});}
 if(failures) throw Error(failures+' preview captures failed');
})().catch(e=>{console.error(e);process.exit(1)});
