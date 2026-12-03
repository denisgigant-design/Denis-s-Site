import React,{useRef,useEffect,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useScroll,useTransform,useReducedMotion,MotionConfig,type MotionValue} from 'framer-motion'
import {ArrowUpRight} from 'lucide-react'
import {TIERS,CARE,STEPS,PROMO,portrait,shots,links,services,projects,bio} from './data'
import './style.css'

const whatsapp='https://wa.me/353857775684'
const tags={div:motion.create('div'),nav:motion.create('nav'),h2:motion.create('h2')}
function FadeIn({as='div',delay=0,duration=.7,x=0,y=30,children,className=''}:{as?:keyof typeof tags,delay?:number,duration?:number,x?:number,y?:number,children:ReactNode,className?:string}){
 const Tag=tags[as]
 return <Tag className={className} initial={{opacity:0,x,y}} whileInView={{opacity:1,x:0,y:0}} viewport={{once:true,margin:'50px',amount:0}} transition={{delay,duration,ease:[.25,.1,.25,1]}}>{children}</Tag>
}
function ContactButton(){return <a href={whatsapp} className="contact inline-block rounded-full px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base font-medium text-white uppercase tracking-widest whitespace-nowrap hover:brightness-125 transition">Contact Me</a>}
function Magnet({children,padding=150,strength=3}:{children:ReactNode,padding?:number,strength?:number}){
 const box=useRef<HTMLDivElement>(null),reduce=useReducedMotion()
 useEffect(()=>{
  if(reduce)return
  const el=box.current!,inner=el.firstElementChild as HTMLElement
  function reset(){inner.style.transition='transform .6s ease-in-out';inner.style.transform='none'}
  function move(e:PointerEvent){
   if(e.pointerType!=='mouse')return
   const b=el.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
   if(Math.abs(x)>b.width/2+padding||Math.abs(y)>b.height/2+padding)return reset()
   inner.style.transition='transform .3s ease-out'
   inner.style.transform='translate3d('+x/strength+'px,'+y/strength+'px,0)'
  }
  window.addEventListener('pointermove',move);document.addEventListener('pointerleave',reset)
  return ()=>{window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',reset);reset()}
 },[padding,strength,reduce])
 return <div ref={box}><div className="will-change-transform">{children}</div></div>
}
function HeroSection(){return <header className="hero relative h-screen flex flex-col overflow-clip">
 <FadeIn as="nav" y={-20} className="relative z-20 flex justify-between px-6 md:px-10 pt-6 md:pt-8 text-sm md:text-lg lg:text-[1.4rem] font-medium uppercase tracking-wider">{['About','Price','Projects','Contact'].map((n,i)=><a className="hover:opacity-70 transition-opacity duration-200" key={n} href={['#about','#price','#projects',whatsapp][i]}>{n}</a>)}</FadeIn>
 <div className="overflow-hidden mt-6 sm:mt-4 md:-mt-5"><FadeIn delay={.15} y={40}><h1 className="hero-heading w-full font-black uppercase tracking-tight leading-none whitespace-nowrap text-center text-[14vw] sm:text-[15vw] md:text-[16vw] lg:text-[17.5vw]">Hi, I&rsquo;m Dennis</h1></FadeIn></div>
 <div className="absolute pointer-events-none left-1/2 -translate-x-1/2 z-10 w-[280px] sm:w-[360px] md:w-[440px] lg:w-[520px] top-1/2 -translate-y-1/2 sm:top-auto sm:translate-y-0 sm:bottom-0"><FadeIn delay={.6}><Magnet><img src={portrait} alt="3D avatar of Dennis" className="portrait w-full object-contain object-bottom"/></Magnet></FadeIn></div>
 <div className="relative z-20 mt-auto flex justify-between items-end gap-2 px-6 md:px-10 pb-7 sm:pb-8 md:pb-10">
 <FadeIn delay={.35} y={20}><p className="intro font-light uppercase tracking-wide leading-snug max-w-[160px] sm:max-w-[220px] md:max-w-[260px]">VANTA Studio · Dublin, Ireland. Web design, SEO and interactive 3D.</p></FadeIn>
 <FadeIn delay={.5} y={20}><ContactButton/></FadeIn></div>
 </header>}
function MarqueeSection(){
 const ref=useRef<HTMLElement>(null),reduce=useReducedMotion()
 useEffect(()=>{
  const el=ref.current!
  function draw(){const x=reduce?0:(innerHeight-el.getBoundingClientRect().top)*.3-200
   Array.from(el.children).forEach((row,i)=>{(row as HTMLElement).style.transform='translateX('+(i?-x:x)+'px)'})}
  draw();addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw)
  return ()=>{removeEventListener('scroll',draw);removeEventListener('resize',draw)}
 },[reduce])
 return <section ref={ref} aria-label="VANTA website previews" className="reels flex flex-col gap-3 overflow-hidden pb-10">{[[0,2,3,1],[1,3,2,0]].map((row,i)=><div key={i} className="flex w-max gap-3 will-change-transform" style={{marginLeft:-432*row.length}}>{Array.from({length:5},()=>row).flat().map((n,j)=><a key={j} href={links[n]} tabIndex={-1} target="_blank" rel="noopener noreferrer"><img src={reduce||i?shots[n][0]:'./reel'+n+'.webp'} loading="lazy" alt={projects[n]} className="w-[420px] h-[270px] rounded-2xl object-cover"/></a>)}</div>)}</section>
}
function Dots(){
 useEffect(()=>{const script=document.createElement('script');script.src='./dots.js';document.body.append(script);return ()=>script.remove()},[])
 return <div id="hwf" aria-label="VANTA"><canvas aria-hidden/></div>
}
function Letter({c,i,p}:{c:string,i:number,p:MotionValue<number>}){
 const opacity=useTransform(p,[i/bio.length,(i+1)/bio.length],[.2,1])
 return <span className="relative"><span className="invisible">{c}</span><motion.span className="absolute inset-0" style={{opacity}}>{c}</motion.span></span>
}
function AnimatedText(){
 const ref=useRef<HTMLParagraphElement>(null),{scrollYProgress}=useScroll({target:ref,offset:['start 0.8','end 0.2']}),reduce=useReducedMotion()
 let i=0
 return <p ref={ref} className="bio font-medium text-center leading-relaxed max-w-[560px]"><span className="sr-only">{bio}</span><span aria-hidden>{reduce?bio:bio.split(' ').map((word,k)=>{const start=i;i+=word.length+1;return <React.Fragment key={k}><span className="whitespace-nowrap">{Array.from(word,(c,j)=><Letter key={j} c={c} i={start+j} p={scrollYProgress}/>)}</span> </React.Fragment>})}</span></p>
}
function AboutSection(){return <section id="about" className="relative min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-20">

 <div className="relative flex flex-col items-center gap-16 sm:gap-20 md:gap-24"><div className="grid justify-items-center gap-10 sm:gap-14 md:gap-16"><FadeIn as="h2" y={40} className="hero-heading">About me</FadeIn><AnimatedText/></div><ContactButton/></div>
 </section>}
function ServicesSection(){return <section id="services" className="panel bg-white text-[#0C0C0C]">
 <FadeIn as="h2" className="mb-16 sm:mb-20 md:mb-28">Services</FadeIn>
 <div className="max-w-5xl mx-auto divide-y divide-black/15">{services.map(([name,desc],i)=><FadeIn key={name} delay={i*.1} className="flex items-center gap-[6vw] py-8 sm:py-10 md:py-12"><b className="num min-w-[20%]">0{i+1}</b><div><h3>{name}</h3><p className="description font-light leading-relaxed max-w-2xl opacity-60">{desc}</p></div></FadeIn>)}</div>
 </section>}
function Pricing(){
 const [now,setNow]=React.useState(Date.now)
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(id)},[])
 const sale=PROMO.on&&now<=Date.parse(PROMO.ends+'Z')
 const euro=(n:number)=>'€'+n.toLocaleString('en-IE')
 return <section id="price" className="bg-white text-black px-5 md:px-10 pb-32">
 <div className="mx-auto max-w-6xl">
 <h2>Pricing</h2>
 <p className="text-center mt-5 mb-10">{sale?'Black Friday Extended · 20% off one-time builds through 15 December 2026':'One-time website builds'}</p>
 <div className="grid md:grid-cols-3 gap-4">{TIERS.map(t=><article key={t.n} className={'rounded-3xl border p-7 flex flex-col '+(t.pop?'bg-[#16141e] text-white':'bg-[#f6f6f8]')}>
 <h3>{t.n}</h3><p className="mt-3">{t.d}</p><div className="mt-4">{sale&&<s className="opacity-60">{euro(t.p)}</s>}<strong className="block text-5xl">{euro(sale?t.p*(1-PROMO.pct/100):t.p)}</strong></div>
 <ul className="my-6 space-y-2">{t.f.map(item=><li key={item}>✓ {item}</li>)}</ul>
 <a className="contact mt-auto rounded-full py-3 text-white text-center" href={whatsapp+'?text='+encodeURIComponent('Hi Dennis, I’m interested in the '+t.n+' website package.')}>Ask about {t.n} ↗</a>
 </article>)}</div>
 <h3 className="mt-14 mb-5">Optional monthly care</h3><div className="grid sm:grid-cols-2 gap-6">{CARE.map(c=><div key={c.n}><b>{c.n} · {euro(c.p)}/month</b><p>{c.f.replace(': ', ' — ')}</p></div>)}</div>
 <p className="mt-6">You own the design and content after final payment. You can upgrade later by paying the difference.</p>
 <h3 className="mt-14 mb-5">How I work</h3><div className="grid sm:grid-cols-4 gap-6">{STEPS.map(([n,t],i)=><div key={n}><b>0{i+1} · {n}</b><p>{t}</p></div>)}</div>
 </div></section>
}
function LiveProjectButton({i}:{i:number}){return <a href={links[i]} target="_blank" rel="noopener noreferrer" aria-label={'Open '+projects[i]+' in a new tab'} className="ghost rounded-full border-2 border-current uppercase tracking-widest font-medium px-8 py-3 sm:px-10 sm:py-3.5 text-sm sm:text-base hover:bg-[#D7E2EA]/10 transition">Live Project <ArrowUpRight className="inline" size={16}/></a>}
function ProjectCard({i,p}:{i:number,p:MotionValue<number>}){
 const scale=useTransform(p,[i/projects.length,1],[1,1-(projects.length-1-i)*.03]),reduce=useReducedMotion()
 return <div className="stage sticky top-24 md:top-32 h-[85vh]">
 <motion.article style={{scale:reduce?1:scale,top:i*20}} className="card relative origin-top border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-8">
 <div className="meta flex items-center gap-3 md:gap-8 mb-4"><b className="num">0{i+1}</b><div className="mr-auto"><span className="uppercase tracking-widest text-xs sm:text-base opacity-60">{['3D showroom','Car detailing','Barbershop','Fragrance showroom'][i]}</span><h3>{projects[i]}</h3></div><LiveProjectButton i={i}/></div>
 <a className="collage" href={links[i]} target="_blank" rel="noopener noreferrer">{shots[i].map((src,j)=><img key={src} loading="lazy" src={src} alt={projects[i]+' view '+(j+1)}/>)}</a>
 </motion.article></div>
}
function ProjectsSection(){
 const stack=useRef<HTMLDivElement>(null)
 const {scrollYProgress}=useScroll({target:stack,offset:['start start','end end']})
 return <section id="projects" className="panel relative z-10 bg-[#0C0C0C] -mt-10 sm:-mt-12 md:-mt-14">
 <FadeIn as="h2" className="hero-heading mb-16">Projects</FadeIn>
 <div ref={stack} className="max-w-[1440px] mx-auto">{projects.map((n,i)=><ProjectCard key={n} i={i} p={scrollYProgress}/>)}</div>
</section>
}
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user"><main style={{overflowX:'clip'}}><HeroSection/><Dots/><MarqueeSection/><AboutSection/><ServicesSection/><Pricing/><ProjectsSection/><footer className="text-center pb-16 px-5"><ContactButton/><p className="mt-5">Dennis · VANTA Studio · Dublin, Ireland</p><a href="tel:+353857775684">+353 85 777 5684</a></footer></main></MotionConfig>)
