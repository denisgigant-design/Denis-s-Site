
(function(){
var root=document.getElementById('hwf'),cv=root.querySelector('canvas'),ctx=cv.getContext('2d');
var BG='#050507',INK=[211,214,222],WARM=[165,68,245],INKS='rgb(211,214,222)',GAP=6,RAD=80,CROP=.2,GRAIN=.5,WORD='vanta',FW=700;
var FF='"Space Grotesk","Inter Tight",Inter,"Helvetica Neue",Arial,sans-serif';
var reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
var w=0,h=0,dpr=1,px=-1e5,py=-1e5,raf=0,vis=true,awake=true,ring={x:0,y:0,t:-1},dots=new Float32Array(0),n=0,tile=null;
function layout(){w=Math.max(1,root.clientWidth);h=Math.max(1,root.clientHeight);dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
 GAP=Math.max(3,Math.round(w/160));RAD=Math.min(90,w*.115);
 var mk=document.createElement('canvas');mk.width=w;mk.height=h;var m=mk.getContext('2d',{willReadFrequently:true});if(!m)return;
 m.font=FW+' 100px '+FF;var fit=m.measureText(WORD).width>0?(w*.92/m.measureText(WORD).width)*100:0;
 m.font=FW+' '+fit+'px '+FF;var bx=m.measureText(WORD),cap=bx.actualBoundingBoxAscent||fit*.72;
 m.fillStyle='#000';m.textBaseline='alphabetic';m.fillText(WORD,(w-bx.width)/2,(h+cap-(bx.actualBoundingBoxDescent||0))/2);
 var img=m.getImageData(0,0,w,h).data,cols=Math.ceil(w/GAP),rows=Math.ceil(h/GAP),t=[];
 for(var gy=0;gy<rows;gy++)for(var gx=0;gx<cols;gx++){var s=0;
  for(var sy=0;sy<3;sy++)for(var sx=0;sx<3;sx++){var x=Math.min(w-1,Math.floor(gx*GAP+(sx+.5)*GAP/3)),y=Math.min(h-1,Math.floor(gy*GAP+(sy+.5)*GAP/3));s+=img[(y*w+x)*4+3]}
  var cov=s/(9*255);if(cov<.06)continue;var hx=gx*GAP+GAP/2,hy=gy*GAP+GAP/2;t.push(hx,hy,0,0,hx,hy,Math.sqrt(Math.min(1,cov))*GAP*.56)}
 dots=new Float32Array(t);n=t.length/7;
 awake=true}
function draw(now){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 var idle=px<-1e4,theta=now*.00083,ax=idle?w*(.5+.39*Math.cos(theta)):px,ay=idle?h*(.53+.17*Math.sin(theta)):py;
 var r=reduced?0:RAD,age=ring.t<0?1e9:now-ring.t,rr=age*.9,moving=false;
 for(var i=0;i<n;i++){var j=i*7,x=dots[j],y=dots[j+1],vx=dots[j+2],vy=dots[j+3],hx=dots[j+4],hy=dots[j+5];
  if(!reduced){
   if(age<900){var dx=hx-ring.x,dy=hy-ring.y,d=Math.sqrt(dx*dx+dy*dy)+.001,band=1-Math.min(1,Math.abs(d-rr)/26);if(band>0){var f=band*3.2*(1-age/900);vx+=dx/d*f;vy+=dy/d*f}}
   var ex=x-ax,ey=y-ay,d2=ex*ex+ey*ey;
   if(r>0&&d2<r*r){var dd=Math.sqrt(d2)+.001,ff=(1-dd/r)*(idle?RAD*.018:2.6);vx+=ex/dd*ff;vy+=ey/dd*ff}
   vx=(vx+(hx-x)*.05)*.84;vy=(vy+(hy-y)*.05)*.84;x+=vx;y+=vy;
   if(Math.abs(vx)+Math.abs(vy)>.02||Math.abs(x-hx)+Math.abs(y-hy)>.05)moving=true;else{x=hx;y=hy;vx=0;vy=0}
   dots[j]=x;dots[j+1]=y;dots[j+2]=vx;dots[j+3]=vy}
  var k=Math.min(1,Math.hypot(x-hx,y-hy)/(RAD*.29));
  ctx.fillStyle=k>.02?'rgb('+Math.round(INK[0]+(WARM[0]-INK[0])*k)+','+Math.round(INK[1]+(WARM[1]-INK[1])*k)+','+Math.round(INK[2]+(WARM[2]-INK[2])*k)+')':INKS;
  ctx.beginPath();ctx.arc(x,y,dots[j+6],0,6.2832);ctx.fill()}

 awake=!reduced}
var last=0;function loop(now){raf=0;if(!vis)return;if(now-last>=30){last=now;draw(now);}if(awake)raf=requestAnimationFrame(loop)}
function wake(){awake=true;if(!raf&&vis)raf=requestAnimationFrame(loop)}
function loc(e){var b=cv.getBoundingClientRect();return[(e.clientX-b.left)*w/(b.width||w),(e.clientY-b.top)*h/(b.height||h)]}
root.addEventListener('pointermove',function(e){var p=loc(e);px=p[0];py=p[1];wake()});
root.addEventListener('pointerleave',function(){px=py=-1e5;wake()});
root.addEventListener('pointerdown',function(e){if(reduced||e.target.closest('a,button'))return;var p=loc(e);ring={x:p[0],y:p[1],t:performance.now()};wake()});

root.addEventListener('pointercancel',function(){px=py=-1e5;wake()});
new ResizeObserver(function(){layout();wake()}).observe(root);
new IntersectionObserver(function(es){vis=es[0]?es[0].isIntersecting:true;if(vis)wake()}).observe(root);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){layout();wake()});
layout();draw(performance.now());wake();
})();

