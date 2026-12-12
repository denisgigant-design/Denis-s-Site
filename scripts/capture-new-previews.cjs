const { chromium } = require('playwright');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs/promises');
const { once } = require('node:events');
const config = {
  'unveiled-finest':[0,'Najwywo'], 'gg-auto-detail':[1,'Gregs-detail-'],
  'maliks-barbers':[2,'https://id-preview--6d8c8be9-ddb3-46af-9d47-ec7c207e3ad5.lovable.app/'],
  'inspired-original':[3,'Inspiring-parfumes-demo'], 'unveiled-coffee':[4,'UNVEILED-coffee'],
  'liffey-one':[5,'Liffey-one'], 'unveiled-store':[6,'UNVEILED-VIRTUAL-STORE'],
  vesper:[7,'Vesper'], kairos:[8,'Landscapes'], 'inspired-revamp':[9,'Inspiring-parfumes-demo']
};
const [key,mode]=process.argv.slice(2);
if(!config[key] || !['desktop','mobile'].includes(mode)) throw Error('Expected project and device');
const [index,site]=config[key], mobile=mode==='mobile';
const [w,h]=mobile?[450,800]:[1600,900];
const url=site.startsWith('https:')?site:'https://denisgigant-design.github.io/'+site+'/';
const dir='dennis/previews/'+key, base=dir+'/'+mode, video=base+'.mp4';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const ff=(args)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});
async function click(page,selector,wait=1200){
 const el=page.locator(selector).first();
 if(!await el.count()){console.warn('Missing optional control '+selector);return false;}
 try{await el.click({timeout:1800,force:true});}
 catch(e){await el.evaluate(node=>node.click()).catch(()=>{});}
 await delay(wait);return true;
}
async function slide(page,selector,ms=2300){
 await page.evaluate(async({selector,ms})=>{
  const el=document.querySelector(selector);if(!el)return;
  const a=scrollY,b=el.getBoundingClientRect().top+a,start=performance.now();
  await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/ms);window.scrollTo({top:a+(b-a)*(.5-.5*Math.cos(Math.PI*t)),behavior:'instant'});if(t<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});
 },{selector,ms});
 await delay(700);
}
(async()=>{
 let browser,rec; await fs.mkdir(dir,{recursive:true});
 const raw=base+'.capture.mkv', png=base+'.png';
 try {
  browser=await chromium.launch({headless:false,args:['--kiosk','--no-first-run','--disable-infobars','--hide-scrollbars','--window-position=0,0','--window-size='+w+','+h,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
  const page=await context.newPage();
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  if(!response?.ok()) throw Error('HTTP '+response?.status());
  await page.evaluate(()=>document.fonts.ready);
  await delay(7500);
  await page.waitForFunction(()=>!Array.from(document.querySelectorAll('#showroom-loader,.intro-loader')).some(el=>{const s=getComputedStyle(el);return !el.hidden&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.5;}),{},{timeout:35000}).catch(()=>console.warn('Loader timeout'));
  await page.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.body.style.scrollBehavior='auto';window.scrollTo(0,0)});
  await delay(1200);
  await page.screenshot({path:png});
  ff(['-i',png,'-c:v','libwebp','-quality','94',base+'.webp']);
  // Capture the real browser display at 30 fps, rather than upconverting Playwright's video.
  rec=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-y','-f','x11grab','-draw_mouse','0','-framerate','30','-video_size',w+'x'+h,'-i',process.env.DISPLAY+'+0,0','-an','-c:v','libx264','-preset','ultrafast','-crf','16','-pix_fmt','yuv420p',raw],{stdio:['pipe','ignore','inherit']});
  await delay(800);
  if(key==='vesper'){
   await click(page,'#turn',2300);await click(page,'#next',2000);await click(page,'#cap',1900);
   await click(page,'#cap',800);await slide(page,'#iris');await delay(900);
   await slide(page,'#rose',1900);await slide(page,'#ambre',1900);await delay(1200);
  }else if(key==='kairos'){
   await slide(page,'#eden');await delay(2100);await click(page,'#eden [data-spin]',2300);
   await slide(page,'#vesper',2500);await delay(2200);
   await slide(page,'#sanctus',2500);await delay(2300);
   await slide(page,'#movement',2100);await delay(1200);
  }else if(key==='inspired-revamp'||key==='inspired-original'){
   await click(page,'#turn-product',2300);await click(page,'#hero-next',2200);
   await slide(page,'#opening-edit');await slide(page,'#campaign',2200);
   await click(page,'#ip-next',1200);
   await slide(page,'#collection',2700);await delay(2300);
   await slide(page,'#winter-edit',2400);await delay(1000);
  }else{
   // Smooth, real scroll through the existing sites, including their scroll-triggered features.
   await page.evaluate(async()=>{
    const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    const distance=Math.min(max,innerHeight*5.5),duration=18000,start=performance.now();
    await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/duration);window.scrollTo({top:distance*(.5-.5*Math.cos(Math.PI*t)),behavior:'instant'});if(t<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});
   });
   if(key==='unveiled-store'||key==='unveiled-coffee'||key==='unveiled-finest'){
    const control=page.locator('button[aria-label*="Next" i],button[aria-label*="Rotate" i],button[data-next]').first();
    if(await control.count()&&await control.isVisible())await control.click({force:true,timeout:1500}).catch(()=>{});
    await delay(1500);
   }
  }
  await page.evaluate(async()=>{const a=scrollY,start=performance.now();await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/2800);window.scrollTo({top:a*(.5+.5*Math.cos(Math.PI*t)),behavior:'instant'});if(t<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});});
  await delay(800);
  rec.stdin.write('q\n');const [code]=await once(rec,'exit');rec=null;if(code!==0)throw Error('Recorder exited '+code);
  ff(['-i',raw,'-an','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','-r','30',video]);
  const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate,avg_frame_rate,nb_frames,duration','-of','json',video],{encoding:'utf8'})).streams[0];
  console.log('Verified '+key+' '+mode,JSON.stringify(meta));
  if(meta.width!==w||meta.height!==h||meta.r_frame_rate!=='30/1'||meta.avg_frame_rate!=='30/1'||Number(meta.nb_frames)<300)throw Error('Invalid video '+JSON.stringify(meta));
 }finally{
  if(rec){rec.stdin.write('q\n');await once(rec,'exit').catch(()=>{});}
  if(browser)await browser.close();
  await fs.rm(raw,{force:true});await fs.rm(png,{force:true});
 }
})().catch(e=>{console.error(e);process.exit(1)});
