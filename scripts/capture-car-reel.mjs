import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const base='https://denisgigant-design.github.io/';
const url=base+'Gregs-detail-/';
const dir='/tmp/car-reel';await mkdir(dir,{recursive:true});
const response=await fetch(url);assert.ok(response.ok);
let html=await response.text();
const embedded=html.match(/(<script\b[^>]*\bid=["']vd["'][^>]*>)([\s\S]*?)(<\/script>)/i);
assert.ok(embedded,'Embedded car film not found');
await writeFile(dir+'/original.mp4',Buffer.from(embedded[2].trim(),'base64'));
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','json',dir+'/original.mp4'],{encoding:'utf8'}));
const duration=Number(probe.format.duration);assert.ok(duration>5);
const frames=240,fps=30;
// Decode the original film once, at 240 evenly spaced samples. Every captured
// website frame gets the exact corresponding video image; no browser video seeks.
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',dir+'/original.mp4','-vf','fps='+((frames+2)/duration)+',scale=960:-2','-frames:v',String(frames),dir+'/car-%03d.jpg']);
const images=await Promise.all(Array.from({length:frames},(_,i)=>readFile(dir+'/car-'+String(i+1).padStart(3,'0')+'.jpg').then(b=>'data:image/jpeg;base64,'+b.toString('base64'))));
html=html.replace(embedded[0],embedded[1]+embedded[3]);
// Capture-only changes: replace the native video with its exact decoded frames,
// preserve the original hero UI, stage labels and progress bar.
html=html.replace(/try\{const bin=atob\(b64\)[\s\S]*?setTimeout\(go,2500\);/, `let cur=0,tgt=0,dur=${duration},ready=false,ul=0; const snapshot=document.createElement('img');snapshot.id='capture-car';snapshot.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';v.after(snapshot);v.style.visibility='hidden';document.querySelector('#load')?.remove();`);
assert.ok(html.includes('capture-car'),'Unable to prepare car capture');
html=html.replace('requestAnimationFrame(swFrame);','').replace('requestAnimationFrame(labFrame);','');
// Keep original station transitions but remove easing lag during offline capture.
html=html.replace('cur+=diff*.14;','cur=tgt;');
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
try {
 const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:.5,reducedMotion:'reduce'});
 const page=await context.newPage();
 await page.route(url,r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
 await page.route('**/@paper-design/**',r=>r.abort());
 const result=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});assert.ok(result?.ok());
 await page.locator('#capture-car').waitFor({state:'attached',timeout:20000});
 await page.evaluate(()=>document.fonts.ready);
 const hashes=new Set();
 const session=await context.newCDPSession(page);
 for(let i=0;i<frames;i++){
  const p=i/(frames-1);
  await page.evaluate(async({src,p})=>{
   const img=document.getElementById('capture-car');
   img.src=src;await img.decode();
   const sec=document.getElementById('scrub');
   window.scrollTo({top:Math.round(sec.offsetTop+(sec.offsetHeight-innerHeight)*Math.min(.997,p)),behavior:'instant'});
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  },{src:images[i],p});
  const data=await session.send('Page.captureScreenshot',{format:'jpeg',quality:92,fromSurface:true,captureBeyondViewport:false});
  const buf=await sharp(Buffer.from(data.data,'base64')).resize(640,400,{fit:'contain',background:'#0c0c0c'}).png().toBuffer();
  hashes.add(createHash('sha256').update(buf).digest('hex'));
  await writeFile(dir+'/frame-'+String(i).padStart(3,'0')+'.png',buf);
  if(i%30===0)console.log('Captured car frame',i);
 }
 assert.ok(hashes.size>=180,'Insufficient unique car frames: '+hashes.size);
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',dir+'/frame-%03d.png','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart','dennis/reel1.mp4']);
 const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,avg_frame_rate','-of','json','dennis/reel1.mp4'],{encoding:'utf8'}));
 assert.equal(Number(meta.streams[0].nb_frames),frames);assert.equal(meta.streams[0].avg_frame_rate,'30/1');console.log('Verified car',meta.streams[0],hashes.size,'unique frames');
 await context.close();
}finally{await browser.close()}
