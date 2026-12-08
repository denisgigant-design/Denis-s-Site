import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const index=Number(process.argv[2]);
assert.ok(index===0||index===3);
const url='https://denisgigant-design.github.io/'+(index===0?'Najwywo/':'Inspiring-parfumes-demo/');
const dir='/tmp/perfume-'+index;await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
try {
 const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:.5,reducedMotion:'no-preference'});
 const page=await context.newPage();
 page.on('pageerror',e=>console.log('Page error',e.message));
 await page.route('**/showroom-webgl.js*',async route=>{
  const response=await route.fetch();
  let src=await response.text();
  const old=/renderer\.setAnimationLoop\(time => \{\s*try \{\s*render\(time\);\s*\} catch \(error\) \{\s*fallback\(error\);\s*\}\s*\}\);/;
  assert.ok(old.test(src),'Could not find showroom animation loop');
  src=src.replace(old,`window.__captureRender=(time,progress)=>{stage.dataset.progress=String(progress);render(time);};window.__captureRender(1000,0);`);
  src=src.replace('antialias: true','antialias: false').replace(/renderer\.transmissionResolutionScale\s*=\s*[^;]+;/,'renderer.transmissionResolutionScale = .55;');
  await route.fulfill({response,body:src,contentType:'application/javascript'});
 });
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForFunction(()=>typeof window.__captureRender==='function',{},{timeout:120000});
 await page.locator('#showroom3d canvas').waitFor({state:'visible',timeout:30000});
 await page.evaluate(()=>document.fonts.ready);
 const session=await context.newCDPSession(page);
 const frames=210,fps=30,hashes=new Set();
 const ease=t=>t*t*(3-2*t);
 for(let i=0;i<frames;i++){
  const p=i/(frames-1);
  const position=p<.5?ease(p*2):1-ease((p-.5)*2);
  await page.evaluate(({time,position})=>{
   window.__captureRender(time,position);
  },{time:1034+i*1000/fps,position});
  const data=await session.send('Page.captureScreenshot',{format:'jpeg',quality:90,fromSurface:true,captureBeyondViewport:false});
  const buf=await sharp(Buffer.from(data.data,'base64')).resize(640,400,{fit:'contain',background:'#0c0c0c'}).png().toBuffer();
  hashes.add(createHash('sha256').update(buf).digest('hex'));
  await writeFile(dir+'/frame-'+String(i).padStart(3,'0')+'.png',buf);
  if(i%30===0)console.log('Captured perfume',index,'frame',i);
 }
 assert.ok(hashes.size>=100,'Insufficient unique showroom frames: '+hashes.size);
 const output='dennis/reel'+index+'-smooth.mp4';
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',dir+'/frame-%03d.png','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',output]);
 const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,avg_frame_rate','-of','json',output],{encoding:'utf8'}));
 assert.equal(Number(meta.streams[0].nb_frames),frames);assert.equal(meta.streams[0].avg_frame_rate,'30/1');console.log('Verified perfume',index,meta.streams[0],hashes.size,'unique frames');
 await context.close();
}finally{await browser.close()}
