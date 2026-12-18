/* One rAF loop for the whole page (Scrolltide engine). Lenis only smooths; sections read their own progress. */
(function(){
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,range=(v,a,b)=>clamp((v-a)/(b-a));
const smooth=t=>t*t*(3-2*t),easeOutCubic=t=>1-(1-t)**3;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const subs=new Set();let lenis=null;
if(!reduced&&window.Lenis)lenis=new Lenis({lerp:.09,smoothWheel:true,wheelMultiplier:.9});
(function loop(t){lenis&&lenis.raf(t);subs.forEach(f=>f(t));requestAnimationFrame(loop)})(0);
const onFrame=f=>{subs.add(f);return()=>subs.delete(f)};
function drive(section,render){let last=-1;return onFrame(()=>{
 const r=section.getBoundingClientRect(),vh=innerHeight;
 if(r.bottom<0||r.top>vh)return;
 const p=clamp(-r.top/Math.max(1,r.height-vh));
 if(Math.abs(p-last)<.00005)return;last=p;render(p,r,vh)})}
window.Scroll={clamp,lerp,range,smooth,easeOutCubic,drive,onFrame,reduced};
/* reveals: hidden only once the js class is on <html> */
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('main .card,main .lead figure,main details,main .gal img,main .panel,main .checker,main .quote,main .stats div,main .tw,main section>h2').forEach(el=>{
  if(el.closest('.stage'))return;
  el.setAttribute('data-reveal','');const i=[...el.parentElement.children].indexOf(el);el.style.setProperty('--i',Math.min(i,6))});
 const els=document.querySelectorAll('[data-reveal]');
 if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('is-in'));return}
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach(e=>io.observe(e));
});
})();
/* ---- shared chrome: mobile menu, scroll progress, back-to-top ---- */
document.addEventListener('DOMContentLoaded',()=>{
 const menu=document.querySelector('.menu'),links=document.getElementById('links');
 if(menu&&links){
  const set=o=>{links.classList.toggle('open',o);menu.setAttribute('aria-expanded',String(o))};
  menu.onclick=()=>set(!links.classList.contains('open'));
  links.onclick=e=>{if(e.target.closest('a'))set(false)};
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 }
 const bar=document.createElement('div');bar.id='progress';bar.setAttribute('aria-hidden','true');
 const top=document.createElement('button');top.id='top';top.type='button';top.setAttribute('aria-label','العودة للأعلى');top.textContent='↑';
 document.body.append(bar,top);
 top.onclick=()=>window.scrollTo({top:0,behavior:Scroll.reduced?'auto':'smooth'});
 Scroll.onFrame(()=>{const h=document.documentElement.scrollHeight-innerHeight,p=h>0?scrollY/h:0;
  bar.style.transform=`scaleX(${p})`;top.classList.toggle('on',scrollY>innerHeight*.8)});
});
