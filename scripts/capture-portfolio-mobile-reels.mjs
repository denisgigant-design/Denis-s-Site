import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const base='https://denisgigant-design.github.io/';
const sites=[
 {index:0,url:base+'Najwywo/',type:'perfume',ready:'#stage'},
 {index:1,url:base+'Gregs-detail-/',type:'scroll'},
 {index:2,url:'https://id-preview--6d8c8be9-ddb3-46af-9d47-ec7c207e3ad5.lovable.app/',type:'scroll'},
 {index:3,url:base+'Inspiring-parfumes-demo/',type:'perfume',ready:'#stage'},
 {index:4,url:base+'UNVEILED-coffee/',type:'coffee',ready:'.stage'},
 {index:5,url:base+'Liffey-one/',type:'liffey',ready:'.tour-copy h1'},
 {index:6,url:base+'UNVEILED-VIRTUAL-STORE/',type:'clothes',ready:'#railName'}
];
const site=sites[Number(process.argv[2])];
assert.ok(site,'Supply a valid project index');
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const dir='/tmp/mobile-reel'+site.index;
await mkdir(dir,{recursive:true});
await mkdir('dennis',{recursive:true});
async function open(width,height,mobile=false,scale=1){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:scale,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const page=await ctx.newPage();
 if(site.type==='clothes')await page.route('**/perfumes/**',r=>r.abort());
 const response=await page.goto(site.url,{waitUntil:'domcontentloaded',timeout:90000});
 assert.ok(response?.ok(),'Website unavailable: '+site.url+' '+response?.status());
 if(site.ready)await page.locator(site.ready).waitFor({state:'visible',timeout:45000});
 await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'})});
 await page.waitForTimeout(6000);
 if(site.type==='coffee'){
  await page.waitForFunction(()=>document.querySelector('.stage')?.classList.contains('decode-ready')||document.querySelector('.stage')?.classList.contains('video-ready'),{},{timeout:65000});
 }
 if(site.type==='clothes')assert.equal(await page.locator('#fallback').isVisible(),false,'Clothing WebGL failed');
 return {page,ctx};
}
const clamp=(v)=>Math.max(0,Math.min(1,v));
const ease=t=>t*t*(3-2*t);
try {
 const {page,ctx}=await open(390,844,true,1);
 const session=await ctx.newCDPSession(page);
 const span=await page.evaluate(type=>{
  if(type==='coffee')return document.querySelector('.journey').offsetHeight-document.querySelector('.stage').offsetHeight;
  if(type==='liffey')return document.querySelector('#track').offsetHeight-innerHeight;
  if(type==='clothes')return window.MaisonJoinedMetrics?.()?.distance || Math.max(1,document.querySelector('#railJourney').offsetHeight-document.querySelector('#showroom').offsetHeight);
  return Math.max(0,document.documentElement.scrollHeight-innerHeight);
 },site.type);
 const frames=360, fps=30, hashes=new Set();
 const actualStates=new Set();
 const perfumes=site.type==='perfume';
 if(!perfumes)assert.ok(span>0,'Missing scroll journey');
 async function capture(i){
  const shot=await session.send('Page.captureScreenshot',{format:'jpeg',quality:90,fromSurface:true,captureBeyondViewport:false});
  const png=Buffer.from(shot.data,'base64');
  const small=await sharp(png).resize(390,844,{fit:'contain',background:'#0c0c0c'}).png().toBuffer();
  hashes.add(createHash('sha256').update(small).digest('hex'));
  await sharp(small).toFile(dir+'/frame-'+String(i).padStart(3,'0')+'.png');
 }
 for(let i=0;i<frames;i++){
  const p=ease(clamp((i-6)/(frames-13)));
  if(perfumes){
   if(i===24||i===180){
    const j=i===24?0:Math.min(2,await page.locator('.gallery-bay').count()-1);
    await page.locator('.gallery-bay').nth(j).evaluate(el=>el.click());
   }
   if(i===140||i===294)await page.locator('button[aria-label="Back to the collection"]').first().evaluate(el=>el.click()).catch(()=>{});
   if(i%12===0)actualStates.add(await page.locator('#stage').getAttribute('data-state'));
   await page.waitForTimeout(75);
  } else {
   const y=site.type==='clothes'?await page.evaluate(p=>{const m=window.MaisonJoinedMetrics?.();return m?m.start+m.distance*p:document.querySelector('#railJourney').offsetTop+p*1000},p):site.type==='coffee'?(p<.78?span*p/.78:span+(p-.78)/.22*844*1.35):span*p;
   await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),Math.round(y));
   await page.waitForTimeout(site.type==='liffey'||site.type==='coffee'?130:75);
   if(site.type==='clothes'&&i%8===0)actualStates.add(await page.locator('#railName').textContent());
   if(site.type==='liffey'&&i%8===0)actualStates.add(await page.locator('#tour-title').textContent());
   if(site.type==='coffee'&&i%8===0)actualStates.add(await page.locator('.stage').getAttribute('data-frame'));
  }
  await capture(i);
 }
 assert.ok(hashes.size>=30,'Too few distinct screenshots: '+hashes.size);
 if(['coffee','liffey','clothes','perfume'].includes(site.type))assert.ok(actualStates.size>=2,'Scene did not change: '+JSON.stringify([...actualStates]));
 const output='dennis/reel'+site.index+'-mobile-calm.mp4';
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',dir+'/frame-%03d.png','-an','-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',output]);
 const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,avg_frame_rate,width,height','-of','json',output],{encoding:'utf8'}));
 assert.equal(Number(meta.streams[0].nb_frames),frames);
 assert.equal(meta.streams[0].avg_frame_rate,'30/1');
 console.log('Verified',site.index,meta.streams[0],hashes.size,'unique frames, scenes',Array.from(actualStates));
 await ctx.close();
}finally{await browser.close()}
