/* =========================================================
   app.js: logic of the inner pages (departments, courses, admission, life, contact)
   - DATA: official study plans & grading rules, from the Student Guide (July 2026)
   - pages{}: one function per page, selected by <body data-page="...">
   ========================================================= */
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
const P=t=>t.trim().split('\n').map(l=>l.split('|'));
const COMMON={'1.1':`HM001|English language 1|2|
IS101|Fundamentals of Information Systems|3|
CS101|Introduction to Computer Science|3|
MTH102|Linear Algebra|3|
MTH101|Mathematics 1|3|
PH101|Physics|3|`,'1.2':`CS103|Discrete Structure|3|
ELC101|Electronics|3|PH101
HM002|English language 2|2|HM001
MTH103|Mathematics 2|3|MTH101
MTH104|Probability and Statistics 1|3|MTH101
CS102|Structured programming|3|CS101`,'2.1':`IS201|Database Systems|3|IS101
HM003|Human Rights & Anti-Corruption|2|
ELC201|Logic Design|3|ELC101
CS201|Object Oriented Programming|3|CS102
HM004|Russian language 1|2|
CS202|Signal and System|3|MTH103
IS202|System Analysis and Design|3|IS101`,'2.2':`CS205|Algorithms|3|CS102
CS203|Data Structure|3|CS201
AI201|Introduction to Artificial Intelligence|3|MTH102
—|Math & Basic Science Elective|3|حسب الاختيار
CS204|Operating Systems|3|CS102
HM005|Russian language 2|2|HM004
SW201|Software Engineering|3|CS102`};
const ME=n=>`—|Major elective ${n}|3|حسب الاختيار`,UE='—|University elective|2|حسب الاختيار';
const SPEC={
ai:{'3.1':`DS307|Cloud Computing|3|CS204
CS302|Computer Architecture and Organization|3|ELC201
AI301|Machine Learning|3|AI201
${ME(1)}
${ME(2)}
SW303|User Interface Design|3|`,'3.2':`AI306|Computational Perception|3|AI201
AI304|Computer Vision|3|AI201
${ME(3)}
AI302|Natural Language Processing|3|AI201
AI305|Pattern Recognition|3|AI201
AI303|Speech Recognition|3|AI201`,'4.1':`AI402|Computational Cognitive Systems|3|AI306
AI403|Deep Learning|3|AI301
AI404|Graduation Project 1|3|
AI401|Intelligent Algorithms|3|AI301
${ME(4)}
${ME(5)}`,'4.2':`AI406|AI Applications|3|AI401 / AI304
AI407|Graduation Project 2|3|AI404
${ME(6)}
${ME(7)}
AI405|Multi Agent Systems|3|AI402
${UE}`},
ds:{'3.1':`DS304|Data Visualization|3|MTH202
DS303|Exploratory Data Analysis|3|MTH202
DS302|Fundamental of Data Science|3|MTH202
AI301|Machine Learning|3|
${ME(1)}
${ME(2)}`,'3.2':`DS306|Advanced Database Systems|3|IS201
DS307|Cloud Computing|3|CS204
DS301|Data Mining & Big Data Analysis|3|IS201
DS305|Fundamental of Simulation|3|MTH202
${ME(3)}
${ME(4)}`,'4.1':`DS402|Advanced Machine Learning|3|AI301
DS403|Applied Data Science|3|DS302
DS401|Feature Engineering|3|AI301
DS406|Graduation Project 1|3|
${ME(5)}
${ME(6)}`,'4.2':`DS407|Graduation Project 2|3|DS406
DS405|Integrated Systems and Big Data Analytics|3|DS301
${ME(7)}
${ME(8)}
DS404|Social Media Analytics|3|DS303
${UE}`},
cb:{'3.1':`CB302|Computer Architecture|3|ELC201
CB301|Computer Networks|3|
CB303|Cryptography|3|ELC201
CB304|Introduction to Cyber-Security|3|ELC201
${ME(1)}
${ME(2)}`,'3.2':`CB309|Hardware Security|3|CB302
CB307|Introduction to Cyber Attacks|3|CB304
${ME(3)}
CB305|Network Security|3|CB304
CB308|Real-Time Auditing & Defense|3|CB304
CB306|Software Security|3|CB304`,'4.1':`CB403|Advanced Cryptography|3|CB303
CB401|Cyber Attack Countermeasures|3|CB307
CB402|Digital Forensics|3|CB308
CB406|Graduation Project 1|3|
${ME(4)}
${ME(5)}`,'4.2':`CB404|Ethical Hacking|3|CB308
CB405|Penetration Testing & Vulnerabilities Discovery|3|CB307
CB407|Graduation Project 2|3|CB406
${ME(6)}
${ME(7)}
${UE}`},
se:{'3.1':`AI301|Machine Learning|3|CS201
${ME(1)}
SW304|Software Project Management|3|SW201
SW301|Software Requirements Engineering|3|SW201
SW303|User Interface Design|3|SW201
SW302|Web Engineering & Development|3|CS102`,'3.2':`SW307|Agile Software Development|3|SW201
CB304|Introduction to Cyber-Security|3|ELC201
${ME(2)}
${ME(3)}
SW306|Software Design Patterns|3|SW201
SW305|Software Development for Mobile Devices|3|SW201`,'4.1':`SW403|Agile Project Management|3|SW307
SW406|Graduation Project 1|3|SW304
${ME(4)}
${ME(5)}
SW402|Reusable Software Architecture|3|SW201
SW401|Software Testing & Quality Assurance|3|SW201`,'4.2':`SW407|Graduation Project 2|3|SW406
${ME(6)}
${ME(7)}
SW405|Safety Critical Software Systems|3|SW201
SW404|Software Metrics|3|SW201
${UE}`}};
const ELEC={
ai:'Operations Research|Fundamentals of Cognitive Interaction with Robots|Computational Learning Theory|Language Modeling|Computer Graphics|Embedded Systems|Image Processing|Software Development for Mobile Devices|User Models|Handwriting Recognition|Expert Systems|Architecture of Intelligence|Intelligent Systems|Artificial Intelligence in Games|Cognitive Modeling|Cognitive Engineering|Cognitive Natural Networks|Language and Speech Technology|Statistical Language Modeling|AI for Robotics|Intelligent Autonomous Robotics|Software Testing & QA|Advanced Knowledge Representation and Reasoning|Selected Topics in AI (1, 2)',
ds:'Operations Research|Advanced Operating Systems|Natural Language Processing|Deep Learning|Information Retrieval and Web Search|Business Intelligence|Business Analytics|Data Science Tools and Techniques|Biostatistics|Advanced Big Data Analysis|Statistics for Data Science|Decision Support for Data Science|Applied Multivariate Analysis|Applied Continuous Data for Regression Capstone|Applied Discrete Data for Classification Capstone|Text Analytics|Applied Time Series Capstone|Advanced Topics in Statistics|Applied Data Science and Statistics Capstone|Advanced Techniques of High Dimensional Data|Web Mining|Multi-Objective Optimization and Decision Making|Selected Topics in DS (1, 2)',
cb:'Operations Research|Cloud Computing|Usable Security|Blockchain & Cryptocurrencies|Cyber Security for Internet of Things|Reverse Engineering & Disassemblers|Threat Detection and Mitigation|Firewalls and Web Application Firewall|Cybercrime Investigator|Cryptanalysis|Selected Topics in Networks (1, 2)|Computer Networks Defense|Deep Learning|Theory of Computation|Data Mining & Big Data Analysis|Internet of Things',
se:'Operations Research|Development Real-time Software|Software Construction|Embedded Systems|Cloud Computing|Artificial Intelligence in Games|Natural Language Processing|Component-Based Software Developments|Software Verification & Validation|Service-oriented Architectures|Selected Topics in Software Engineering (1, 2)|Automation Testing|Software Maintenance|Deep Learning|Theory of Computation|Data Mining & Big Data Analysis'};
const DEPTS={
ai:{n:'الذكاء الاصطناعي',h:'أ.م.د. محمود خالد',d:'يُعدّ متخصصين في تصميم الأنظمة الذكية، من تعلّم الآلة والتعلّم العميق إلى الرؤية الحاسوبية ومعالجة اللغات والتعرّف على الكلام.',t:['Machine Learning','Deep Learning','Computer Vision','Natural Language Processing','Speech Recognition','Multi Agent Systems']},
ds:{n:'علوم البيانات',h:'د. دعاء وجدي',d:'يركّز على تحليل البيانات الضخمة واستخراج المعرفة منها، وتصوير البيانات ودعم اتخاذ القرار.',t:['Exploratory Data Analysis','Data Visualization','Data Mining & Big Data','Feature Engineering','Advanced Machine Learning','Social Media Analytics']},
cb:{n:'الأمن السيبراني',h:'د. محمد نبيل',d:'يُعدّ متخصصين في حماية الأنظمة والشبكات والبيانات، وكشف الهجمات والتحقيق الرقمي واختبار الاختراق.',t:['Cryptography','Network Security','Digital Forensics','Ethical Hacking','Penetration Testing','Software Security']},
se:{n:'هندسة البرمجيات',h:'أ.م.د. محمد علي',d:'يغطي دورة حياة البرمجيات: تحليل المتطلبات والتصميم والتطوير والاختبار وإدارة المشاريع بمنهجيات Agile.',t:['Requirements Engineering','Web Engineering & Development','Agile Development','Design Patterns','Mobile Development','Testing & Quality Assurance']}};
const GR=[['A+',4,96],['A',3.7,92],['A-',3.4,88],['B+',3.2,84],['B',3,80],['B-',2.8,76],['C+',2.6,72],['C',2.4,68],['C-',2.2,64],['D+',2,60],['D',1.5,55],['D-',1,50],['F',0,0]];
const rate=g=>g>=3.5?'ممتاز':g>=3?'جيد جدًا':g>=2.5?'جيد':g>=2?'مقبول':g>=1?'ضعيف':'ضعيف جدًا';

/* ---- helpers ---- */
const store={get(){try{return JSON.parse(localStorage.getItem('eru-plan'))||{}}catch{return{}}},set(v){try{localStorage.setItem('eru-plan',JSON.stringify(v))}catch{}}};
/** Credit-hour split of a program: shared courses, core, electives, university elective. */
function dist(pr){
 const sum=t=>P(t).reduce((a,r)=>a+(+r[2]),0);
 const d={common:Object.values(COMMON).reduce((a,t)=>a+sum(t),0),core:0,me:0,ue:0};
 Object.values(SPEC[pr]).forEach(t=>P(t).forEach(r=>{
  if(r[1].startsWith('Major elective'))d.me+=+r[2];else if(r[1]==='University elective')d.ue+=+r[2];else d.core+=+r[2]}));
 return d}
/** Every course of every program, once, with its location (for the global search). */
let INDEX=null;
function courseIndex(){
 if(INDEX)return INDEX;INDEX=[];
 Object.entries(COMMON).forEach(([k,t])=>P(t).forEach(r=>INDEX.push([...r,`مشترك · م${k[0]} ف${k[2]}`])));
 Object.entries(SPEC).forEach(([pr,o])=>Object.entries(o).forEach(([k,t])=>P(t).forEach(r=>{
  if(r[0]!=='—')INDEX.push([...r,`${DEPTS[pr].n} · م${k[0]} ف${k[2]}`])})));
 return INDEX}
const QUIZ=[
 {q:'أي مشروع تتحمس لتنفيذه؟',o:[['نظام يتعرف على الصور أو الكلام','ai'],['لوحة تحليل تكشف أنماطًا في بيانات ضخمة','ds'],['أداة تكشف الاختراقات وتحمي شبكة','cb'],['تطبيق ويب أو موبايل يستخدمه الناس','se']]},
 {q:'أي مقرر يشدّك أكثر؟',o:[['Computer Vision','ai'],['Data Visualization','ds'],['Cryptography','cb'],['Agile Software Development','se']]},
 {q:'أي نوع من المشكلات تستمتع بحلها؟',o:[['تعليم الحاسوب أن يتخذ قرارًا','ai'],['استخراج استنتاج من أرقام كثيرة','ds'],['التفكير مثل مهاجم لسد الثغرات','cb'],['تنظيم الأفكار في برنامج يعمل بلا أخطاء','se']]},
 {q:'أين تتخيل نفسك بعد التخرج؟',o:[['مهندس تعلّم آلة أو باحث','ai'],['محلل أو عالم بيانات','ds'],['محلل أمن معلومات أو مختبر اختراق','cb'],['مهندس برمجيات أو مدير منتج','se']]}];
const pages={
departments(){
 const tabs=$('#tabs'),box=$('#panel');
 tabs.innerHTML=Object.entries(DEPTS).map(([k,v])=>`<button class="tab" data-k="${k}">${v.n}</button>`).join('');
 const show=k=>{
  const v=DEPTS[k],d=dist(k),tot=d.common+d.core+d.me+d.ue;
  const seg=[['مقررات مشتركة',d.common,'s1'],['مقررات التخصص',d.core,'s2'],['اختيارية',d.me,'s3'],['متطلب جامعة',d.ue,'s4']];
  $$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.k==k));
  box.innerHTML=`<div><h2>${v.n}</h2><p>${v.d}</p><p><span class="pill">القائم بعمل رئيس القسم</span> ${v.h}</p><h4>أبرز المقررات</h4><ul>${v.t.map(i=>`<li dir="ltr" style="text-align:left">${i}</li>`).join('')}</ul></div>
  <div><h4>الدرجة العلمية</h4><p>بكالوريوس الحاسبات، لغة الدراسة الإنجليزية.</p><h4>توزيع الساعات (${tot})</h4><div class="stack" role="img" aria-label="توزيع الساعات المعتمدة">${seg.map(s=>`<i class="${s[2]}" style="flex:${s[1]}"></i>`).join('')}</div>
  <ul class="legend">${seg.map(s=>`<li><i class="${s[2]}"></i>${s[0]}: <b>${s[1]}</b></li>`).join('')}</ul><br><a class="btn" href="courses.html?d=${k}">شاهد الخطة الدراسية</a></div>`};
 tabs.onclick=e=>{if(e.target.dataset.k){show(e.target.dataset.k);history.replaceState(null,'','#'+e.target.dataset.k)}};
 show(DEPTS[location.hash.slice(1)]?location.hash.slice(1):'ai');
 /* "which program suits you?" quiz: one point per answer, highest total wins */
 const qb=$('#quiz');let i=0,score={ai:0,ds:0,cb:0,se:0};
 const ask=()=>{
  if(i>=QUIZ.length)return result();
  const q=QUIZ[i];
  qb.innerHTML=`<p class="mono">${i+1} / ${QUIZ.length}</p><h3>${q.q}</h3>`+q.o.map(([t,k])=>`<button class="opt" data-k="${k}" type="button">${t}</button>`).join('')};
 const result=()=>{
  const sorted=Object.entries(score).sort((a,b)=>b[1]-a[1]),top=sorted[0][0],n=QUIZ.length;
  qb.innerHTML=`<p class="eyebrow">نتيجتك</p><h3>أقرب برنامج لك: ${DEPTS[top].n}</h3>`+sorted.map(([k,v])=>`<div>${DEPTS[k].n} <span class="mono">${Math.round(v/n*100)}%</span><div class="meter"><i style="width:${v/n*100}%"></i></div></div>`).join('')+
   `<a class="btn" href="courses.html?d=${top}">شاهد خطته الدراسية</a><button class="btn ghost" id="again" type="button" style="margin-top:8px">أعد الاختبار</button>`};
 qb.onclick=e=>{
  const o=e.target.closest('.opt');
  if(o){score[o.dataset.k]++;i++;ask()}
  else if(e.target.id==='again'){i=0;score={ai:0,ds:0,cb:0,se:0};ask()}};
 ask();
},
courses(){
 const d=new URLSearchParams(location.search).get('d'),sv=store.get(),tbl=$('#tbl');
 ['prog','lvl','sem'].forEach(k=>{if(sv[k])$('#'+k).value=sv[k]});
 if(DEPTS[d])$('#prog').value=d;
 const row=r=>`<tr><td dir="ltr">${r[0]}</td><td dir="ltr" style="text-align:left">${r[1]}</td><td>${r[2]}</td><td dir="ltr">${r[3]||'—'}</td><td class="loc">${r[4]||''}</td></tr>`;
 const draw=()=>{
  const glob=$('#all').checked,q=$('#q').value.trim().toLowerCase(),pr=$('#prog').value,lv=$('#lvl').value,se=$('#sem').value,k=lv+'.'+se;
  tbl.classList.toggle('g',glob);$('#totline').hidden=glob;['prog','lvl','sem'].forEach(i=>$('#'+i).disabled=glob);
  if(glob){
   const l=q.length<2?[]:courseIndex().filter(r=>(r[0]+r[1]).toLowerCase().includes(q));
   $('#rows').innerHTML=l.slice(0,80).map(row).join('');
   $('#hint').textContent=q.length<2?'اكتب حرفين على الأقل للبحث في كل الخطط.':`${l.length} نتيجة${l.length>80?' (يظهر أول 80)':''}`;
   $('#ptitle').textContent='';
  }else{
   let txt=lv<3?COMMON[k]:SPEC[pr][k];
   if(pr=='se'&&k=='2.1')txt=txt.replace('System Analysis and Design|3|IS101','System Analysis and Design|3|CS101');
   const all=P(txt),l=all.filter(r=>(r[0]+r[1]).toLowerCase().includes(q));
   $('#rows').innerHTML=l.length?l.map(row).join(''):'<tr><td colspan="4">لا توجد مواد مطابقة.</td></tr>';
   $('#tot').textContent=all.reduce((a,r)=>a+(+r[2]),0);$('#hint').textContent='';
   $('#ptitle').textContent=`${DEPTS[pr].n} · المستوى ${lv} · الفصل ${se}`;
   store.set({prog:pr,lvl:lv,sem:se});
  }
  const pr2=$('#prog').value,n=(Object.values(SPEC[pr2]).join('\n').match(/Major elective/g)||[]).length;
  $('#elc').textContent=`خطة هذا البرنامج تضم ${n} مقررات اختيارية (${n*3} ساعة) تختارها من القائمة التالية.`;
  $('#el').innerHTML=ELEC[pr2].split('|').map(e=>`<div>• ${e}</div>`).join('');
 };
 ['prog','lvl','sem','all'].forEach(i=>$('#'+i).onchange=draw);$('#q').oninput=draw;
 $('#print').onclick=()=>window.print();draw();
},
admission(){
 const rows=$('#rows'),add=()=>{const r=document.createElement('div');r.className='crow';
  r.innerHTML=`<select aria-label="التقدير">${GR.map(g=>`<option value="${g[1]}">${g[0]} (${g[1]})</option>`).join('')}</select><input type="number" min="1" max="6" value="3" aria-label="الساعات"><button class="icon" type="button">حذف</button>`;
  r.lastChild.onclick=()=>r.remove();rows.append(r)};
 for(let i=0;i<4;i++)add();$('#add').onclick=add;
 $('#calc').onclick=()=>{let s=0,c=0;$$('.crow').forEach(r=>{const p=+$('select',r).value,h=+$('input',r).value||0;s+=p*h;c+=h});
  $('#out').textContent=c?`المعدل التراكمي: ${(s/c).toFixed(2)} من 4 — التقدير: ${rate(s/c)}`:'أضف مادة واحدة على الأقل.'};
},
life(){
 /* lightbox with keyboard support: Enter opens, Esc closes, arrows move between photos */
 const lb=$('#lb'),big=$('img',lb),imgs=$$('.gal img');let cur=0;
 const open=i=>{cur=(i+imgs.length)%imgs.length;big.src=imgs[cur].src;big.alt=imgs[cur].alt;lb.classList.add('on')};
 imgs.forEach((x,i)=>{x.tabIndex=0;x.setAttribute('role','button');x.onclick=()=>open(i);x.onkeydown=e=>{if(e.key=='Enter')open(i)}});
 lb.onclick=()=>lb.classList.remove('on');
 addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;
  if(e.key=='Escape')lb.classList.remove('on');if(e.key=='ArrowLeft')open(cur+1);if(e.key=='ArrowRight')open(cur-1)});
},
contact(){
 const f=$('#form');f.onsubmit=e=>{e.preventDefault();let ok=true;
  const chk=(id,t,m)=>{const el=$('#'+id),bad=!t(el.value.trim());$('#e-'+id).textContent=bad?m:'';el.setAttribute('aria-invalid',String(bad));if(bad)ok=false};
  chk('name',v=>v.length>=3,'اكتب اسمك (3 أحرف على الأقل)');
  chk('email',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),'اكتب بريدًا إلكترونيًا صحيحًا');
  chk('msg',v=>v.length>=10,'الرسالة لازم تكون 10 أحرف على الأقل');
  if(ok){f.reset();toast('تم إرسال رسالتك. شكرًا لك')}};
}};
document.addEventListener('DOMContentLoaded',()=>pages[document.body.dataset.page]?.());
