/* Home page: three scroll moments. All copy for the path lives in CONTENT. */
(function(){
const {clamp,lerp,range,smooth,easeOutCubic,drive,reduced}=Scroll;
const $=s=>document.querySelector(s);
const CONTENT={
 hours:[0,34,73,109,144],
 levels:[
  {t:'المستوى الأول',b:'أساسيات الحوسبة: البرمجة المهيكلة والرياضيات والفيزياء ومقدمة في نظم المعلومات. (حتى 34 ساعة)'},
  {t:'المستوى الثاني',b:'هياكل البيانات والخوارزميات وقواعد البيانات، وأول مقرر في الذكاء الاصطناعي، وتدريب داخلي 50 ساعة. (حتى 73 ساعة)'},
  {t:'المستوى الثالث',b:'مقررات التخصص والاختيارية، وتدريب خارجي لا يقل عن 50 ساعة في شركات مثل IBM وAmazon وITI. (حتى 109 ساعات)'},
  {t:'المستوى الرابع',b:'مشروع التخرج على فصلين، ثم درجة بكالوريوس الحاسبات. (حتى 144 ساعة)'}],
 points:[[1100,520],[870,420],[600,310],[330,200],[90,100]]};

/* ---- 1. The flight: campus pushes in, dissolves into the faculty building ----
 0.08–0.70 campus pushes in     0.30–0.70 faculty building arrives
 0.20–0.34 first copy lifts away 0.50–0.60 stats in, 0.78–0.86 out
 0.86–0.94 closing call in       0.82–1.00 apron climbs (hand-off to the page ground) */
const fl=$('#flight'),campus=fl.querySelector('.campus'),college=fl.querySelector('.college');
const cA=fl.querySelector('.copy--a'),cB=fl.querySelector('.copy--b'),cC=fl.querySelector('.copy--c'),apron=fl.querySelector('.apron');
const pct=$('#pct'),lbl=$('#lbl');let lab='';
drive(fl,p=>{
 campus.style.transform=`scale(${lerp(1,1.45,easeOutCubic(range(p,.08,.7)))})`;
 campus.style.opacity=String(1-smooth(range(p,.3,.62)));
 college.style.opacity=String(smooth(range(p,.3,.7)));
 college.style.transform=`scale(${lerp(1.3,1,easeOutCubic(range(p,.3,.8)))})`;
 cA.style.opacity=String(1-smooth(range(p,.2,.34)));cA.style.transform=`translate3d(0,${-range(p,.2,.34)*6}vh,0)`;
 cB.style.opacity=String(smooth(range(p,.5,.6))*(1-smooth(range(p,.78,.86))));
 const c=smooth(range(p,.86,.94));cC.style.opacity=String(c);cC.style.pointerEvents=c>.5?'auto':'none';
 apron.style.transform=`translate3d(0,${(1-smooth(range(p,.82,1)))*100}%,0)`;
 pct.textContent=String(Math.round(p*100)).padStart(3,'0');
 const l=p>.46?'Faculty of AI':'Campus';if(l!==lab){lab=l;lbl.textContent=l}
});
const clock=$('#clock'),fmt=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Cairo'});
const tick=()=>clock.textContent=fmt.format(new Date());tick();setInterval(tick,20000);

/* ---- 2. The path: four levels draw themselves to 144 credit hours ----
 the stage's 0.06–0.92 window is split evenly across four legs */
const path=$('#path'),legsG=$('#legs'),ghost=$('#ghost'),nodes=$('#nodes'),rider=$('#rider'),seg=[...$('#seg').children];
const P=CONTENT.points,T=CONTENT.hours,NS='http://www.w3.org/2000/svg',legs=[];
for(let i=0;i<4;i++){
 const [x0,y0]=P[i],[x1,y1]=P[i+1],dx=(x1-x0)*.5,d=`M${x0} ${y0}C${x0+dx} ${y0} ${x1-dx} ${y1} ${x1} ${y1}`;
 const g=document.createElementNS(NS,'path');g.setAttribute('d',d);ghost.append(g);
 const l=document.createElementNS(NS,'path');l.setAttribute('d',d);l.setAttribute('pathLength','1');l.setAttribute('stroke-dasharray','1 1');l.setAttribute('stroke-dashoffset','1');l.setAttribute('stroke',i%2?'#eaeef6':'#ff4d5e');l.setAttribute('vector-effect','non-scaling-stroke');legsG.append(l);legs.push(l)}
const nodeEls=P.map((pt,i)=>{const n=document.createElement('div');n.className='node'+(i?'':' on');n.style.left=pt[0]/12+'%';n.style.top=pt[1]/6+'%';n.innerHTML=`<span class="mono">${T[i]}h</span>`;nodes.append(n);return n});
const hours=$('#hours'),stT=$('#st-t'),stB=$('#st-b');let cur=-1;
const show=i=>{stT.textContent=CONTENT.levels[i].t;stB.textContent=CONTENT.levels[i].b};show(0);
drive(path,p=>{
 const u=range(p,.06,.92)*4,a=clamp(Math.floor(u),0,3);
 legs.forEach((l,i)=>l.setAttribute('stroke-dashoffset',String(1-easeOutCubic(clamp(u-i)))));
 const k=easeOutCubic(clamp(u-a)),leg=legs[a],pt=leg.getPointAtLength(leg.getTotalLength()*k);
 rider.style.display='block';rider.style.left=pt.x/12+'%';rider.style.top=pt.y/6+'%';
 hours.textContent=String(Math.round(lerp(T[a],T[a+1],k)));
 nodeEls.forEach((n,i)=>n.classList.toggle('on',u>=i-.001&&(i==0||u>=i)));
 seg.forEach((s,i)=>s.classList.toggle('on',i<=a&&u>0));
 if(a!==cur){cur=a;show(a)}
});

/* ---- 3. The reel: stills slide sideways; the one nearest the focus line is sharp ----
 in RTL the new frame arrives from the left, so the track moves right */
const log=$('#log'),track=$('#track'),cards=[...track.children],imgs=cards.map(c=>c.querySelector('img'));
const bar=$('#rbar'),now=$('#now');let focus=0,travel=0;
function measure(){track.style.transform='none';const r=cards[0].getBoundingClientRect();focus=r.left+r.width/2;travel=cards[0].offsetLeft-cards[cards.length-1].offsetLeft}
measure();addEventListener('resize',measure);addEventListener('load',measure);
drive(log,p=>{
 const k=range(p,.04,.96),vw=innerWidth;
 track.style.transform=`translate3d(${k*travel}px,0,0)`;
 const rects=cards.map(c=>c.getBoundingClientRect());let near=0,best=1e9;
 rects.forEach((r,i)=>{const off=(r.left+r.width/2-focus)/vw,a=clamp(Math.abs(off)*1.6);
  cards[i].style.opacity=String(1-a*.55);cards[i].style.transform=`scale(${1-a*.07})`;
  if(!reduced)imgs[i].style.transform=`translate3d(${off*60}px,0,0) scale(1.15)`;
  if(Math.abs(off)<best){best=Math.abs(off);near=i}});
 bar.style.transform=`scaleX(${k})`;now.textContent=String(near+1).padStart(2,'0');
});

/* ---- closing wordmark: measured, not guessed in vw ---- */
const mark=$('#mark'),span=mark.firstElementChild;
function fit(){span.style.fontSize='100px';const w=span.getBoundingClientRect().width;span.style.fontSize=(100*mark.clientWidth/w)+'px'}
fit();addEventListener('resize',fit);document.fonts&&document.fonts.ready.then(fit);
})();
