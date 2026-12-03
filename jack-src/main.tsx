import React,{useRef,useEffect,useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useScroll,useTransform,useReducedMotion,MotionConfig,type MotionValue} from 'framer-motion'
import {X,ArrowLeft,ArrowRight} from 'lucide-react'
import {icons,portrait,shots,gifs,services,projects,bio} from './data'
import './style.css'

const email='mailto:?subject=Project%20enquiry%20for%20Jack'
const tags={div:motion.create('div'),nav:motion.create('nav'),h2:motion.create('h2')}
function FadeIn({as='div',delay=0,duration=.7,x=0,y=30,children,className=''}:{as?:keyof typeof tags,delay?:number,duration?:number,x?:number,y?:number,children:ReactNode,className?:string}){
 const Tag=tags[as]
 return <Tag className={className} initial={{opacity:0,x,y}} whileInView={{opacity:1,x:0,y:0}} viewport={{once:true,margin:'50px',amount:0}} transition={{delay,duration,ease:[.25,.1,.25,1]}}>{children}</Tag>
}
function ContactButton(){return <a href={email} className="contact inline-block rounded-full px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base font-medium text-white uppercase tracking-widest whitespace-nowrap hover:brightness-125 transition">Contact Me</a>}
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
 <FadeIn as="nav" y={-20} className="relative z-20 flex justify-between px-6 md:px-10 pt-6 md:pt-8 text-sm md:text-lg lg:text-[1.4rem] font-medium uppercase tracking-wider">{['About','Price','Projects','Contact'].map((n,i)=><a className="hover:opacity-70 transition-opacity duration-200" key={n} href={['#about','#price','#projects',email][i]}>{n}</a>)}</FadeIn>
 <div className="overflow-hidden mt-6 sm:mt-4 md:-mt-5"><FadeIn delay={.15} y={40}><h1 className="hero-heading w-full font-black uppercase tracking-tight leading-none whitespace-nowrap text-center text-[14vw] sm:text-[15vw] md:text-[16vw] lg:text-[17.5vw]">Hi, i&rsquo;m jack</h1></FadeIn></div>
 <div className="absolute pointer-events-none left-1/2 -translate-x-1/2 z-10 w-[280px] sm:w-[360px] md:w-[440px] lg:w-[520px] top-1/2 -translate-y-1/2 sm:top-auto sm:translate-y-0 sm:bottom-0"><FadeIn delay={.6}><Magnet><img src={portrait} alt="Jack" className="portrait w-full object-contain object-bottom"/></Magnet></FadeIn></div>
 <div className="relative z-20 mt-auto flex justify-between items-end gap-2 px-6 md:px-10 pb-7 sm:pb-8 md:pb-10">
 <FadeIn delay={.35} y={20}><p className="intro font-light uppercase tracking-wide leading-snug max-w-[160px] sm:max-w-[220px] md:max-w-[260px]">a 3d creator driven by crafting striking and unforgettable projects</p></FadeIn>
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
 return <section ref={ref} aria-label="Design previews" className="pt-24 sm:pt-32 md:pt-40 pb-10 flex flex-col gap-3 overflow-hidden">{[gifs.slice(0,11),gifs.slice(11)].map((row,i)=><div key={i} className="flex w-max gap-3 will-change-transform" style={{marginLeft:-432*row.length}}>{row.concat(row,row).map((src,j)=><img key={j} src={src} loading="lazy" alt="" className="w-[420px] h-[270px] rounded-2xl object-cover shrink-0"/>)}</div>)}</section>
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
const corners=['top-[4%] left-[1%] sm:left-[2%] md:left-[4%] w-[120px] sm:w-[160px] md:w-[210px]','bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] w-[100px] sm:w-[140px] md:w-[180px]','top-[4%] right-[1%] sm:right-[2%] md:right-[4%] w-[120px] sm:w-[160px] md:w-[210px]','bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] w-[130px] sm:w-[170px] md:w-[220px]']
function AboutSection(){return <section id="about" className="relative min-h-screen flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-20">
 {icons.map((src,i)=><FadeIn key={i} className={'absolute pointer-events-none '+corners[i]} x={i<2?-80:80} y={0} duration={.9} delay={[.1,.25,.15,.3][i]}><img className="w-full" src={src} loading="lazy" alt=""/></FadeIn>)}
 <div className="relative flex flex-col items-center gap-16 sm:gap-20 md:gap-24"><div className="grid justify-items-center gap-10 sm:gap-14 md:gap-16"><FadeIn as="h2" y={40} className="hero-heading">About me</FadeIn><AnimatedText/></div><ContactButton/></div>
 </section>}
function ServicesSection(){return <section id="price" className="panel bg-white text-[#0C0C0C]">
 <FadeIn as="h2" className="mb-16 sm:mb-20 md:mb-28">Services</FadeIn>
 <div className="max-w-5xl mx-auto divide-y divide-black/15">{services.map(([name,desc],i)=><FadeIn key={name} delay={i*.1} className="flex items-center gap-[6vw] py-8 sm:py-10 md:py-12"><b className="num min-w-[20%]">0{i+1}</b><div><h3>{name}</h3><p className="description font-light leading-relaxed max-w-2xl opacity-60">{desc}</p></div></FadeIn>)}</div>
 </section>}
function LiveProjectButton({open}:{open:()=>void}){return <button onClick={open} className="ghost rounded-full border-2 border-current uppercase tracking-widest font-medium px-8 py-3 sm:px-10 sm:py-3.5 text-sm sm:text-base hover:bg-[#D7E2EA]/10 transition">Live Project</button>}
function ProjectCard({i,p,open}:{i:number,p:MotionValue<number>,open:()=>void}){
 const scale=useTransform(p,[i/projects.length,1],[1,1-(projects.length-1-i)*.03]),reduce=useReducedMotion()
 return <div className="stage sticky top-24 md:top-32 h-[85vh]">
 <motion.article style={{scale:reduce?1:scale,top:i*28}} className="card relative origin-top border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-8">
 <div className="meta flex items-center gap-3 md:gap-8 mb-4"><b className="num">0{i+1}</b><div className="mr-auto"><span className="uppercase tracking-widest text-xs sm:text-base opacity-60">{i===1?'Personal':'Client'}</span><h3>{projects[i]}</h3></div><LiveProjectButton open={open}/></div>
 <div className="collage">{shots.slice(i*3,i*3+3).map((src,j)=><img key={src} loading="lazy" src={src} alt={projects[i]+' view '+(j+1)}/>)}</div>
 </motion.article></div>
}
function ProjectsSection(){
 const stack=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null),[idx,set]=useState(0)
 const {scrollYProgress}=useScroll({target:stack,offset:['start start','end end']})
 function step(d:number){set(v=>v-v%3+(v%3+d+3)%3)}
 return <section id="projects" className="panel relative z-10 bg-[#0C0C0C] -mt-10 sm:-mt-12 md:-mt-14">
 <FadeIn as="h2" className="hero-heading mb-16">Project</FadeIn>
 <div ref={stack} className="max-w-[1440px] mx-auto">{projects.map((n,i)=><ProjectCard key={n} i={i} p={scrollYProgress} open={()=>{set(i*3);dialog.current!.showModal()}}/>)}</div>
 <dialog ref={dialog} aria-label="Project gallery" onKeyDown={e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}}>
 <div className="flex items-center justify-between"><h3>{projects[Math.floor(idx/3)]}</h3><button aria-label="Close" onClick={()=>dialog.current!.close()}><X/></button></div>
 <img src={shots[idx]} alt={'Project view '+(idx%3+1)} className="w-full min-h-0 flex-1 object-contain"/>
 <div className="flex justify-center items-center gap-5"><button aria-label="Previous" onClick={()=>step(-1)}><ArrowLeft/></button>{idx%3+1} / 3<button aria-label="Next" onClick={()=>step(1)}><ArrowRight/></button></div>
 </dialog></section>
}
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user"><main style={{overflowX:'clip'}}><HeroSection/><MarqueeSection/><AboutSection/><ServicesSection/><ProjectsSection/></main></MotionConfig>)
