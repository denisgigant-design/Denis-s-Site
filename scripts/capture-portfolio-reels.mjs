import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const base='https://denisgigant-design.github.io/';
const sites=[
 {index:4,slug:'UNVEILED-coffee',name:'coffee',ready:'.stage',span:()=>document.querySelector('.journey').offsetHeight-document.querySelector('.stage').offsetHeight},
 {index:5,slug:'Liffey-one',name:'liffey',ready:'.tour-copy h1',span:()=>document.querySelector('#track').offsetHeight-innerHeight},
 {index:6,slug:'UNVEILED-VIRTUAL-STORE',name:'unveiled-store',ready:'#railName',span:()=>document.querySelector('#railJourney').offsetHeight-document.querySelector('#showroom').offsetHeight}
];
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
async function open(site,width,height,mobile=false){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 const page=await context.newPage();
 if(site.index===6)await page.route('**/perfumes/**',r=>r.abort());
 const response=await page.goto(base+site.slug+'/',{waitUntil:'domcontentloaded',timeout:90000});
 assert.ok(response?.ok(),site.slug+' unavailable');
 await page.locator(site.ready).waitFor({state:'visible',timeout:45000});
 await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo({top:0,behavior:'instant'})});
 await page.waitForTimeout(5000);
 if(site.index===4){await page.waitForFunction(()=>document.querySelector('.stage')?.classList.contains('decode-ready')||document.querySelector('.stage')?.classList.contains('video-ready'),{},{timeout:35000}).catch(()=>console.warn('Coffee film still loading; collection footage will also be recorded'))}
 if(site.index===6)assert.equal(await page.locator('#fallback').isVisible(),false,'Clothing WebGL failed');
 return {page,context};
}
try{
 for(const site of sites){
  const dir='/tmp/reel'+site.index;
  await mkdir(dir,{recursive:true});
  const {page,context}=await open(site,1260,810);
  const frameCount=30,span=await page.evaluate(site.span);
  assert.ok(span>0,'Missing scroll journey '+site.slug);
  // Actual desktop screen captures: scroll the interactive site, not a pan across a still.
  const hashes=new Set();
  for(let i=0;i<frameCount;i++){
   let progress=i/(frameCount-1);
   const target=site.index===4&&progress>.73?span+(progress-.73)/.27*810*1.35:span*Math.min(1,progress/(site.index===4?.73:1));
   await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),Math.round(target));
   await page.waitForTimeout(site.index===6?380:650);
   const png=await page.screenshot({timeout:60000});
   const small=await sharp(png).resize(420,270,{fit:'contain',background:'#0c0c0c'}).png().toBuffer();
   hashes.add(createHash('sha256').update(small).digest('hex'));
   await sharp(small).toFile(dir+'/frame-'+String(i).padStart(3,'0')+'.png');
  }
  assert.ok(hashes.size>=8,site.slug+' did not visibly change during capture');
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','6','-i',dir+'/frame-%03d.png','-c:v','libwebp_anim','-loop','0','-quality','78','dennis/reel'+site.index+'.webp']);
  const meta=await sharp('dennis/reel'+site.index+'.webp',{animated:true}).metadata();
  assert.ok(meta.pages>1,site.slug+' produced a static image');
  console.log(site.slug+': '+meta.pages+' animation frames, '+hashes.size+' distinct screenshots');
  await context.close();
  // Refresh coffee stills using the actual viewport, so the desktop sweep never includes a phone mockup.
  if(site.index===4){
   for(const [name,w,h,mobile] of [['desktop',1600,900,false],['mobile',412,880,true]]){
    const capture=await open(site,w,h,mobile);
    const png=await capture.page.screenshot({timeout:60000});
    await sharp(png).webp({quality:90}).toFile('dennis/coffee-'+name+'.webp');
    await capture.context.close();
   }
  }
 }
 // Switch the coffee previews to verified local captures only after all assets are present.
 const fs=await import('node:fs/promises');
 const bundle='dennis/assets/index-BuQyFqCx.js';
 const source=await fs.readFile(bundle,'utf8');
 const old='["https://d2ol7oe51mr4n9.cloudfront.net/user_3K6yHjinDFOdY88pZQAXqR99XTI/d7e82820-a87b-401f-9606-5ded7f5b524b.jpg","https://d2ol7oe51mr4n9.cloudfront.net/user_3K6yHjinDFOdY88pZQAXqR99XTI/88f22184-0cf4-44e6-bea4-45b2e875ff13.jpg"]';
 const replacement='["./coffee-desktop.webp","./coffee-mobile.webp"]';
 if(!source.includes(old)&&!source.includes(replacement))throw Error('Coffee project references changed');
 await fs.writeFile(bundle,source.replace(old,replacement));
 const entry='dennis/index.html';
 const html=await fs.readFile(entry,'utf8');
 await fs.writeFile(entry,html.replaceAll('responsive-reels-15','responsive-reels-16'));
}finally{await browser.close()}
