/* © 2026 TechByNoam (Noam Edery). All rights reserved. */
{
const $=s=>document.querySelector(s);
const KEY='casefiles-v3';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODES={
  rookie:{n:'טירון',clock:72*60,hint:120,read:120,mult:.8,d:'72 שעות מעצר. עובדות מודגשות, רמזים זולים. מתאים לפעם הראשונה.'},
  detective:{n:'בלש',clock:48*60,hint:240,read:120,mult:1,d:'48 שעות מעצר. עובדות מודגשות. האיזון שהתיק נבנה בשבילו.'},
  chief:{n:'מפקח',clock:36*60,hint:360,read:150,mult:1.25,d:'36 שעות מעצר. העובדות לא מודגשות: צריך לזהות לבד מה חשוב. הניקוד מוכפל ב־1.25.'}
};
const DIFF=['','בינוני','קשה','קשה מאוד'];
const blankCase=mode=>({mode,started:false,env:[1],read:[],pins:[],ins:[],status:{},notes:{},free:'',hints:0,skips:0,retry:0,clock:MODES[mode].clock,result:null,tab:'file'});
let G={snd:false,cur:null,cases:{}};
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v)G=Object.assign(G,v)}catch(e){}
let C=null,S=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
const M=()=>MODES[S.mode];
const readCost=()=>Math.max(30,Math.round(M().clock*.55/C.docs.length/5)*5);
const P=id=>C.people.find(p=>p.id===id);
const pic=p=>C.photos?`<img src="img/${C.id}-${p.id}.jpg" alt="${p.name}" loading="lazy">`:face(p.f);
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('show'),2400)};
const flash=()=>{if(RM)return;const f=$('#flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')};
const fmt=m=>{m=Math.max(0,m);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};

/* ---------- סאונד ---------- */
const A={c:null,hum:[]};
function ac(){if(!A.c){try{A.c=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(A.c&&A.c.state==='suspended')A.c.resume().catch(()=>{});return A.c}
function nb(c,d){const b=c.createBuffer(1,Math.max(1,c.sampleRate*d|0),c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;return b}
function sfx(k){
  if(!G.snd)return;const c=ac();if(!c)return;const t=c.currentTime,g=c.createGain();g.connect(c.destination);
  const noise=(d,type,f,vol)=>{const s=c.createBufferSource();s.buffer=nb(c,d);const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;s.connect(fl);fl.connect(g);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.start(t)};
  const tone=(f1,f2,d,vol,type)=>{const o=c.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(g);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.start(t);o.stop(t+d)};
  if(k==='key')noise(.025,'highpass',2600,.05);
  if(k==='paper')noise(.32,'bandpass',1700,.12);
  if(k==='thud')tone(150,42,.32,.55);
  if(k==='pin')tone(1400,900,.08,.08,'triangle');
  if(k==='lock'){tone(320,300,.06,.12,'square');setTimeout(()=>sfx('thud'),90)}
  if(k==='sting'){[220,233,330].forEach((f,i)=>{const o=c.createOscillator(),gg=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;o.type='sawtooth';o.frequency.value=f;o.connect(lp);lp.connect(gg);gg.connect(c.destination);gg.gain.setValueAtTime(.0001,t);gg.gain.exponentialRampToValueAtTime(.07,t+.05+i*.04);gg.gain.exponentialRampToValueAtTime(.0008,t+2.2);o.start(t);o.stop(t+2.3)})}
  if(k==='buzz')tone(120,110,.35,.12,'sawtooth');
}
function hum(on){
  const c=on?ac():A.c;if(!c)return;
  A.hum.forEach(n=>{try{n.stop()}catch(e){}});A.hum=[];
  if(!on)return;
  const g=c.createGain();g.gain.value=.0001;g.connect(c.destination);g.gain.exponentialRampToValueAtTime(.05,c.currentTime+2);
  [50,100,151].forEach((f,i)=>{const o=c.createOscillator();o.frequency.value=f;const gg=c.createGain();gg.gain.value=[.5,.18,.06][i];o.connect(gg);gg.connect(g);o.start();A.hum.push(o)});
  const s=c.createBufferSource();s.buffer=nb(c,3);s.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;const ng=c.createGain();ng.gain.value=.25;s.connect(lp);lp.connect(ng);ng.connect(g);s.start();A.hum.push(s);
}
function setSnd(on){G.snd=on;save();hum(on);document.querySelectorAll('.sndBtn').forEach(b=>{b.textContent=on?'סאונד: פועל':'סאונד: כבוי';b.setAttribute('aria-pressed',on)})}

/* ---------- מכונת כתיבה ---------- */
function type(el,html,speed=22){
  return new Promise(res=>{
    const tmp=document.createElement('div');tmp.innerHTML=html;const txt=tmp.textContent;
    if(RM||speed===0){el.innerHTML=html;res();return}
    let i=0;el.classList.add('caret');
    const step=()=>{if(el.dataset.skip)i=txt.length;
      i=Math.min(txt.length,i+2);el.textContent=txt.slice(0,i);if(i%4===0)sfx('key');
      if(i<txt.length)setTimeout(step,speed);else{el.classList.remove('caret');el.innerHTML=html;res()}};
    step();
  });
}

/* ---------- מעבר בין מסכים ---------- */
function show(view){['lobby','intro','app','check'].forEach(v=>$('#'+v).hidden=v!==view);window.scrollTo(0,0)}
function loadCase(id){
  C=CASES.find(c=>c.id===id);S=G.cases[id];G.cur=id;window.CUR=S;save();
  document.body.classList.toggle('hide-marks',S.mode==='chief');
  $('#caseNo').textContent=`תיק ${C.no} · ${C.title}`;$('#caseUnit').textContent=`${C.unit} · דרגה: ${M().n}`;
}

/* ---------- ארכיון ---------- */
/* ערכות הדפסה זמינות: מספר עמודים */
const PRINTS={match:{pages:33,mb:1.1},leak:{pages:36,mb:0.8},escape:{pages:35,mb:0.8},diamond:{pages:34,mb:0.7},live:{pages:36,mb:0.7}};
function printDlg(id){
  const c=CASES.find(x=>x.id===id),p=PRINTS[id];
  dlg.innerHTML=`<article class="paper"><button class="x" data-close>סגירה</button><div class="hd"><div><div class="meta">תיק ${c.no} · ערכת הדפסה</div><h2>${c.title}: לשחק על נייר</h2></div><span class="stamp">PDF</span></div>
  <p>חוברת של ${p.pages} עמודי A4: תדריך, לוח חשודים, שלוש מעטפות עם דפי שער, דף טיוטה, רמזים, מפתח קודים וסיכום מוצפן. אפשר לשחק לבד או בקבוצה, בלי מנחה.</p>
  <p style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><a class="btn pri" href="pdf/${id}.pdf" download="תיק ${c.no} ${c.title} - ערכת הדפסה.pdf">הורדת החוברת (${p.mb}MB)</a><a class="btn" href="pdf/${id}-sheet.pdf" download="תיק ${c.no} - דף טיוטה.pdf">דף טיוטה בלבד</a></p>
  <p class="tip">הדפיסו דף טיוטה לכל שחקן. מי שמסדר את הדפים עוצר בדף "עצרו" ולא מסתכל על מה שאחריו. בסוף בודקים את הפתרון במפתח הקודים או באתר.</p></article>`;
  dlg.showModal();sfx('paper');
}
function helpDlg(){
  dlg.innerHTML=`<article class="paper help"><button class="x" data-close>סגירה</button><div class="hd"><div><div class="meta">ארכיון התיקים · מדריך קצר</div><h2>איך משחקים</h2></div><span class="stamp">חובה לקרוא</span></div>
  <p>אתם חוקרים ביחידה משטרתית. בכל תיק קרה משהו: משחק נמכר, קוד דלף, מישהו מת. המטרה: להבין <b>מי</b> עשה את זה, <b>למה</b> ו<b>איך</b>, ולהוכיח את זה בראיות, לפני שזמן המעצר נגמר.</p>
  <ol>
   <li><b>בוחרים תיק ודרגת קושי.</b> טירון (72 שעות מעצר), בלש (48) או מפקח (36, בלי הדגשות, וניקוד מוכפל).</li>
   <li><b>שולחן הראיות.</b> המסמכים מחולקים לשלוש מעטפות: דוחות, כתבות, הודעות, צילומי מצלמות וחקירות. כל מסמך שפותחים עולה זמן מעצר, אז כדאי לבחור בתבונה.</li>
   <li><b>חקירות.</b> נכנסים לחדר החקירות ושומעים את הנחקר עונה. שימו לב למה שאומרים, וגם למה שלא מתיישב עם מסמכים אחרים.</li>
   <li><b>מסמנים עובדות.</b> משפטים מודגשים במסמך הם עובדות. לוחצים עליהן כדי להצמיד אותן ל<b>ציר הזמן</b>. בדרגת מפקח הן לא מודגשות, וצריך למצוא אותן לבד.</li>
   <li><b>פריצות דרך.</b> כשמצמידים שתי עובדות שקשורות זו לזו, נפתחת פריצת דרך שמסבירה מה גיליתם. זה הסימן שאתם בכיוון.</li>
   <li><b>דפי שער.</b> כדי לפתוח את המעטפה הבאה צריך לענות נכון על שאלה. תשובה שגויה עולה שעה.</li>
   <li><b>תקועים?</b> כפתור "רמז" למעלה נותן כיוון, במחיר של זמן מעצר ונקודות.</li>
   <li><b>כתב אישום.</b> כשאתם בטוחים: בוחרים חשוד, מניע, שיטה ועד שלוש ראיות. אחר כך מקבלים ציון ואת הסיפור המלא.</li>
  </ol>
  <h3>ניקוד</h3>
  <table><tr><th>חשוד נכון</th><td>40</td></tr><tr><th>מניע נכון</th><td>20</td></tr><tr><th>שיטה נכונה</th><td>20</td></tr><tr><th>ראיות טובות</th><td>עד 20</td></tr><tr><th>רמז, ניסיון חוזר או זמן שנגמר</th><td>מורידים נקודות</td></tr></table>
  <h3>טוב לדעת</h3>
  <p>ההתקדמות נשמרת בדפדפן שלכם, אז אפשר לעצור ולחזור. כל חבר משחק במכשיר שלו בקצב שלו. רוצים לשחק סביב שולחן? בכל תיק יש כפתור <b>"להדפסה"</b> עם חוברת מלאה, בלי מנחה.</p>
  <p style="margin-top:14px"><button class="pri" data-close>יאללה, לתיקים</button></p></article>`;
  dlg.showModal();sfx('paper');
}
function lobby(){
  if(location.hash.startsWith('#check'))history.replaceState(null,'',location.pathname+location.search);
  G.cur=null;save();show('lobby');
  $('#cases').innerHTML=CASES.map((c,i)=>{const s=G.cases[c.id];
    const st=!s?'תיק פתוח, טרם נחקר':s.result?(s.result.who===c.sol.who?`פוענח · ${s.result.score} נקודות`:'נסגר בלי הרשעה'):`בחקירה · ${s.read.length}/${c.docs.length} מסמכים · ${MODES[s.mode].n}`;
    return `<article class="folder" style="--r:${['-1.2deg','.9deg','-.6deg'][i%3]}">
     <div class="cover">${c.coverImg?`<img src="${c.coverImg}" alt="" loading="lazy">`:c.cover}${s&&s.result&&s.result.who===c.sol.who?'<span class="cstamp">פוענח</span>':''}</div>
     <div class="fb"><div class="fno">תיק ${c.no} · ${c.genre}</div><h2>${c.title}</h2>
     <div class="diff" aria-label="רמת קושי: ${DIFF[c.diff]}">${[1,2,3].map(n=>`<i class="${n<=c.diff?'on':''}"></i>`).join('')}<span>${DIFF[c.diff]}</span></div>
     <p>${c.blurb}</p><div class="fst">${st}</div>${s&&!s.result?`<div class="prog" aria-label="התקדמות"><i style="width:${Math.round(100*(s.read.length+s.ins.length)/(c.docs.length+c.ins.length))}%"></i></div>`:''}
     <div class="fact">${s?`<button class="pri" data-open="${c.id}">${s.result?'לצפות בסגירה':'המשך חקירה'}</button><button data-restart="${c.id}">פתיחה מחדש</button>`:`<button class="pri" data-open="${c.id}">פתיחת התיק</button>`}${PRINTS[c.id]?`<button data-print="${c.id}">להדפסה</button>`:''}</div></div></article>`}).join('');
}
function chooseMode(id){
  const c=CASES.find(x=>x.id===id);
  dlg.innerHTML=`<div class="gate"><div class="who-says">תיק ${c.no} · ${c.title}</div><h2 style="font-size:26px">באיזו דרגה תחקור?</h2>
  <div class="modes">${Object.entries(MODES).map(([k,m])=>`<button data-mode="${id}:${k}"><b>${m.n}</b><span>${m.d}</span></button>`).join('')}</div><div><button data-close>חזרה לארכיון</button></div></div>`;
  dlg.showModal();
}
function startCase(id,mode){
  G.cases[id]=blankCase(mode);save();dlg.close();loadCase(id);intro();
}
function openCase(id){
  if(!G.cases[id])return chooseMode(id);
  loadCase(id);
  if(!S.started)return intro();
  show('app');render();
}

/* ---------- פתיח ---------- */
function intro(){
  show('intro');$('#introNo').textContent=`תיק ${C.no} · חסוי`;$('#introBg').src=C.introImg||'img/scene-room.jpg';
  const box=$('#lines');box.innerHTML='';$('#go').classList.remove('show');let alive=true;intro.stop=()=>{alive=false};
  (async()=>{for(const [t,c] of C.intro){if(!alive)return;const p=document.createElement('p');p.className=c;box.appendChild(p);await type(p,t,c==='big'?60:30);if(!alive)return;await new Promise(r=>setTimeout(r,RM?0:500))}if(alive)$('#go').classList.add('show')})();
}
function enter(withSound){
  if(intro.stop)intro.stop();S.started=true;S.tab='file';save();setSnd(withSound);
  show('app');render();openDoc(C.docs[0].id);
}

/* ---------- שעון ---------- */
function spend(min,why){
  const before=S.clock;S.clock=Math.max(0,S.clock-min);save();hud();
  if(why)toast(`${why} · ${fmt(S.clock)} שעות נשארו`);
  if(before>0&&S.clock===0){sfx('buzz');toast('זמן המעצר נגמר. החשודים שוחררו, אבל אפשר עדיין להגיש כתב אישום.')}
}
function hud(){
  const c=$('#clock');c.textContent=fmt(S.clock);c.classList.toggle('low',S.clock<=12*60);
  $('#insN').textContent=`${S.ins.length}/${C.ins.length}`;
}

/* ---------- תצוגות ---------- */
const TABS=[['file','שולחן הראיות'],['people','לוח החשודים'],['notes','ציר זמן ופריצות דרך'],['accuse','כתב אישום']];
function tabs(){$('#tabs').innerHTML=TABS.map(([k,t])=>`<button role="tab" data-tab="${k}" aria-selected="${S.tab===k}">${t}${k==='notes'&&S.pins.length?`<span class="cnt">${S.pins.length}</span>`:''}</button>`).join('')}
function vFile(){
  const rot=['-1.2deg','.8deg','-.5deg'];
  return `<section class="view"><h2>שולחן הראיות</h2><p class="lead">החומר מגיע במעטפות. חקירות (מסומנות בנקודה אדומה) נפתחות בחדר החקירות, ושאר המסמכים על השולחן. כדי לפתוח מעטפה חדשה צריך לענות על שאלת ביקורת. ${S.mode==='chief'?'בדרגת מפקח העובדות לא מודגשות. לחיצה על משפט חשוב עדיין מצמידה אותו.':''}</p>
  <div class="table"><div class="envs">${[1,2,3].map(n=>{const open=S.env.includes(n);const ds=C.docs.filter(d=>d.env===n);
   return `<div class="env${open?'':' locked'}" id="env${n}" style="--r:${rot[n-1]}">${open?'':'<span class="seal">חתום</span>'}<h3>${C.env[n]}</h3><div class="sub">${ds.length} פריטים${open?` · ${ds.filter(d=>S.read.includes(d.id)).length} נקראו`:''}</div>
   ${open?`<ul class="doclist">${ds.map(d=>`<li><button data-doc="${d.id}" class="${S.read.includes(d.id)?'seen':''} ${d.qa?'iv':''}">${d.title}<span>${S.read.includes(d.id)?'נקרא':d.kind}</span></button></li>`).join('')}</ul>`
   :`<button style="margin-top:14px;background:#2a2012;color:#f2e6c9;border-color:#2a2012" data-gate="${n}" ${S.env.includes(n-1)?'':'disabled'}>שבירת החותם</button>`}</div>`}).join('')}</div></div></section>`;
}
function vPeople(){
  const rot=['-2deg','1.5deg','-1deg','2.2deg','-1.6deg'];
  const sus=C.people.filter(p=>p.sus);
  return `<section class="view"><h2>לוח החשודים</h2><p class="lead">${sus.length} חשודים. סמנו כל אחד בחותמת ורשמו על הכרטיס שלו מניע ואליבי. הלוח נשמר.</p>
  <div class="cork"><div class="ppl">${sus.map((p,i)=>{const st=S.status[p.id]||'';
   return `<article class="pol" style="--r:${rot[i%5]}"><div class="ph">${pic(p)}${st?`<div class="bigstamp"><span class="${st}">${st==='sus'?'חשוד':'נוקה'}</span></div>`:''}</div>
   <h3>${p.name}</h3><div class="r">${p.role}</div>
   <div class="acts"><button data-st="${p.id}:sus">חשוד</button><button data-st="${p.id}:clear">נוקה</button><button data-st="${p.id}:" aria-label="ניקוי חותמת">נקה</button></div>
   <textarea data-note="${p.id}" aria-label="הערות על ${p.name}" placeholder="מניע? אליבי? מי מאשר?"></textarea></article>`}).join('')}</div></div>
  <h3 style="margin-top:30px;font-size:22px">דמויות נוספות בתיק</h3><div class="minor">${C.people.filter(p=>!p.sus).map(p=>`<div class="mi">${pic(p)}<div><b>${p.name}</b><span>${p.role}</span></div></div>`).join('')}</div></section>`;
}
function vNotes(){
  const list=S.pins.filter(id=>C.facts[id]).sort((a,b)=>C.facts[a][0].localeCompare(C.facts[b][0]));
  return `<section class="view"><h2>פריצות דרך: ${S.ins.length} מתוך ${C.ins.length}</h2><p class="lead">פריצת דרך נפתחת כשמצמידים שתי עובדות שמתחברות זו לזו. לא כל פריצת דרך מובילה לאשם.</p>
  <div class="ins">${C.ins.map(x=>S.ins.includes(x.id)?`<div class="icard"><b>${x.t}</b><p>${x.d}</p></div>`:`<div class="icard lock"><b>??? חסוי</b><p>שתי עובדות עוד לא חוברו.</p></div>`).join('')}</div>
  <h2 style="font-size:28px">ציר הזמן</h2><p class="lead">העובדות שהצמדתם, לפי סדר הזמן.</p>
  ${list.length?`<ol class="tl">${list.map(id=>{const [,d,t,doc]=C.facts[id];const dd=C.docs.find(x=>x.id===doc);return `<li><div class="card"><span class="when">${d}</span><span class="txt">${t}</span><span class="src">מתוך: ${dd.title}</span><button data-unpin="${id}">הסר</button></div></li>`}).join('')}</ol>`
  :`<div class="empty">עוד אין עובדות על הלוח. פתחו מסמך ולחצו על פרט מודגש.</div>`}
  <h3 style="margin:30px 0 8px;font-size:22px">פנקס החוקר</h3><textarea class="big" id="free" aria-label="פנקס החוקר" placeholder="השערות, שאלות פתוחות, קשרים בין מסמכים"></textarea></section>`;
}
function vAccuse(){
  if(S.result)return vResult();
  return `<section class="view"><h2>כתב אישום</h2><p class="lead">${S.env.includes(3)?'בחרו את האשם, את המניע, את השיטה, ובין 3 ל־5 ראיות. כתב אישום שגוי ישחרר את האשם.':'אפשר להגיש כבר עכשיו, אבל רוב הראיות עדיין במעטפות סגורות.'}</p>
  <form class="acc" id="accForm">
  <fieldset><legend>מי האשם?</legend><div class="who">${C.people.filter(p=>p.sus).map(p=>`<label><input type="radio" name="who" value="${p.id}" required>${pic(p)}${p.name}</label>`).join('')}</div></fieldset>
  <fieldset><legend>למה?</legend>${C.acc.why.map(([v,t])=>`<label class="opt"><input type="radio" name="why" value="${v}" required>${t}</label>`).join('')}</fieldset>
  <fieldset><legend>איך?</legend>${C.acc.how.map(([v,t])=>`<label class="opt"><input type="radio" name="how" value="${v}" required>${t}</label>`).join('')}</fieldset>
  <fieldset><legend>הראיות שמכריעות את התיק (3 עד 5)</legend>${C.acc.ev.map(([v,t])=>`<label class="opt"><input type="checkbox" name="ev" value="${v}">${t}</label>`).join('')}</fieldset>
  <div><button class="pri" type="submit" style="font-size:19px;padding:12px 26px">הגשת כתב האישום</button></div></form></section>`;
}
function vResult(){
  const r=S.result,sol=C.sol;
  if(r.who!==sol.who&&!r.reveal)return `<section class="view"><h2 style="color:var(--red)">החשוד שוחרר.</h2>
   <p class="lead" style="font-size:20px">הפרקליטות קראה את כתב האישום נגד ${P(r.who).name} והחזירה אותו תוך שעה. הראיות לא מחזיקות, והאליבי מחזיק. מי שבאמת עשה את זה הולך עכשיו הביתה.</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="pri" id="retry">לחזור לתיק (מינוס 15 נקודות)</button><button id="reveal">לחשוף את הפתרון</button></div></section>`;
  const ok=r.who===sol.who;
  const row=(lab,good)=>`<div>${lab}<br><span class="${good?'ok':'bad'}">${good?'נכון':'לא נכון'}</span></div>`;
  return `<section class="view"><h2>${ok?'התיק פוצח.':'הפתרון המלא'}</h2>
  ${ok?`<div class="score">${r.score}<span style="font-size:.3em;color:var(--mut)"> נקודות · ${M().n}</span></div>`:''}
  <div class="res">${row('האשם: '+P(r.who).name,ok)}${row('המניע',r.why===sol.why)}${row('השיטה',r.how===sol.how)}<div>ראיות<br><b>${r.evOk} מכריעות, ${r.evBad} מטעות</b></div><div>פריצות דרך<br><b>${S.ins.length} מתוך ${C.ins.length}</b></div><div>זמן מעצר שנותר<br><b>${fmt(S.clock)}</b></div></div>
  <article class="paper" style="max-height:none">
  <div class="hd"><div><h2>${sol.title}</h2><div class="meta">${sol.date}</div></div><span class="stamp">פוענח</span></div>
  <div id="conf"></div>
  <h2 style="font-size:22px;margin-top:22px">בדיקת האליבי של שאר החשודים</h2>${sol.alibi}
  </article>
  <p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button class="pri" data-lobby>חזרה לארכיון התיקים</button><button data-restart="${C.id}">פתיחת התיק מחדש</button></p></section>`;
}
function render(){
  tabs();hud();
  $('#main').innerHTML={file:vFile,people:vPeople,notes:vNotes,accuse:vAccuse}[S.tab]();
  document.querySelectorAll('[data-note]').forEach(t=>t.value=S.notes[t.dataset.note]||'');
  const fr=$('#free');if(fr)fr.value=S.free||'';
  const cf=$('#conf');if(cf)playConf(cf);
}
async function playConf(el){
  const st=S,cc=C,typed=st.result.typed;
  for(const p of cc.sol.conf){if(!el.isConnected)return;const x=document.createElement('p');el.appendChild(x);await type(x,p,typed?0:12)}
  if(st.result){st.result.typed=true;save()}
}

/* ---------- דיאלוגים ---------- */
const dlg=$('#dlg'),brk=$('#brk');
function markRead(d){if(!S.read.includes(d.id)){S.read.push(d.id);save();if(d.id!==C.docs[0].id)spend(readCost(),'מסמך חדש נפתח')}}
function docBody(d){
  if(d.qa){const short=P(d.who).name.split(' ')[0];return `<div class="meta">${d.when} · חוקר/ת: ${C.bossFull}</div>`+QA(d.qa().map(([q,a])=>[C.boss+': '+q,short+': '+a]))}
  return d.body();
}
function openDoc(id){
  const d=C.docs.find(x=>x.id===id);if(!d)return;
  if(d.qa)return openScene(d);
  markRead(d);sfx('paper');
  dlg.innerHTML=`<article class="paper"><button class="x" data-close>סגירה</button><div class="hd"><div><div class="meta">${C.env[d.env]} · ${d.kind} · תיק ${C.no}</div><h2>${d.title}</h2></div><span class="stamp">חסוי</span></div>${docBody(d)}</article>`;
  dlg.showModal();dlg.querySelector('.paper').scrollTop=0;
}
let scene=null;
function openScene(d){
  const first=!S.read.includes(d.id);markRead(d);sfx('lock');
  const p=P(d.who);const rows=d.qa();
  dlg.innerHTML=`<div class="scene"><div class="stage"><div class="cone"></div><div class="sus">${pic(p)}</div><div class="tbl"></div>
   <div class="plate">${p.name}<small>${p.role.split(' · ')[0]}</small></div><div class="rec" id="rec">00:00</div></div>
   <div class="log" id="log" aria-live="polite"></div>
   <div class="ctl"><button class="pri" id="nextQ">השאלה הראשונה</button><button id="allQ">כל הפרוטוקול</button><button data-close>יציאה מהחדר</button></div></div>`;
  dlg.showModal();
  scene={d,rows,i:0,busy:false,t0:Date.now()};
  scene.tick=setInterval(()=>{const r=$('#rec');if(r&&scene)r.textContent=fmt(Math.floor((Date.now()-scene.t0)/1000))},1000);
  if(!first)showAll();
}
async function nextQ(){
  if(!scene||scene.busy||scene.i>=scene.rows.length)return;
  scene.busy=true;const [q,a]=scene.rows[scene.i++];const log=$('#log');const short=P(scene.d.who).name.split(' ')[0];
  const qe=document.createElement('div');qe.className='lq';log.appendChild(qe);await type(qe,C.boss+': '+q,18);
  await new Promise(r=>setTimeout(r,RM?0:450));
  if(!scene)return;
  const ae=document.createElement('div');ae.className='la';log.appendChild(ae);await type(ae,short+': '+a,24);
  log.scrollTop=log.scrollHeight;if(!scene)return;scene.busy=false;
  const b=$('#nextQ');if(b){const end=scene.i>=scene.rows.length;b.textContent=end?'סוף החקירה':'השאלה הבאה';b.disabled=end}
}
function showAll(){
  if(!scene)return;const short=P(scene.d.who).name.split(' ')[0];
  document.querySelectorAll('#log .caret').forEach(e=>e.dataset.skip=1);
  setTimeout(()=>{if(!scene)return;$('#log').innerHTML=scene.rows.map(([q,a])=>`<div class="lq">${C.boss}: ${q}</div><div class="la">${short}: ${a}</div>`).join('');scene.i=scene.rows.length;scene.busy=false;const b=$('#nextQ');if(b){b.textContent='סוף החקירה';b.disabled=true}},RM?0:60);
}
function gate(n){
  const g=C.gates[n];sfx('lock');
  dlg.innerHTML=`<div class="gate"><div class="who-says">${C.bossFull}, בקשר</div><h2 style="font-size:26px">${C.env[n]}</h2><p style="margin:0;font-size:19px">${g.q}</p><div class="opts">${g.o.map((o,i)=>`<button data-ans="${n}:${i}">${o}</button>`).join('')}</div><p id="gmsg" style="margin:0;color:#ff4d5e" aria-live="polite"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button data-skip="${n}">לפתוח בלי לענות (מינוס 4 שעות)</button><button data-close>חזרה</button></div></div>`;
  dlg.showModal();
}
function unlock(n){
  if(!S.env.includes(n))S.env.push(n);save();dlg.close();S.tab='file';render();sfx('thud');flash();
  setTimeout(()=>{const e=$('#env'+n);if(e){e.classList.add('opening');e.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}},80);
  toast(C.env[n]+' נפתחה');
}
function pin(id){
  const i=S.pins.indexOf(id);
  if(i<0){S.pins.push(id);sfx('pin');toast('הוצמד לציר הזמן')}else{S.pins.splice(i,1);toast('הוסר מציר הזמן')}
  save();document.querySelectorAll(`mark[data-f="${id}"]`).forEach(m=>{m.classList.toggle('on',S.pins.includes(id));m.classList.remove('pulse');void m.offsetWidth;m.classList.add('pulse')});tabs();
  checkIns();
}
function checkIns(){
  const hit=C.ins.find(x=>!S.ins.includes(x.id)&&x.need.every(n=>S.pins.includes(n)));
  if(!hit)return;S.ins.push(hit.id);save();hud();
  setTimeout(()=>{sfx('sting');flash();
   brk.innerHTML=`<div class="brk"><div class="k">פריצת דרך ${S.ins.length} מתוך ${C.ins.length}</div><h2>${hit.t}</h2><p>${hit.d}</p><button class="pri" data-closebrk>להמשיך בחקירה</button></div>`;
   brk.showModal()},RM?0:350);
}
function hint(){
  const i=Math.min(S.hints,C.hints.length-1);
  if(S.hints<C.hints.length&&!S.result){S.hints++;spend(M().hint)}
  sfx('paper');
  dlg.innerHTML=`<div class="gate"><div class="who-says">פתק מ${C.bossFull}</div><h2 style="font-size:24px">רמז ${i+1} מתוך ${C.hints.length}</h2><p style="margin:0;font-family:'Frank Ruhl Libre';font-size:20px">${C.hints[i]}</p><p style="margin:0;color:var(--mut);font-size:14px">כל רמז עולה ${M().hint/60} שעות מעצר ו־5 נקודות.</p><div><button data-close>הבנתי</button></div></div>`;
  dlg.showModal();
}

/* ---------- אירועים ---------- */
document.addEventListener('click',e=>{
  const zi=e.target.closest('figure.evph img');
  if(zi){const z=$('#zm');z.innerHTML=`<div class="zm"><img src="${zi.getAttribute('src')}" alt="${zi.alt}"><button data-closezm>סגירה</button></div>`;z.showModal();sfx('paper');return}
  if(e.target.closest('[data-closezm]')||e.target.id==='zm'){$('#zm').close();return}
  const t=e.target.closest('button,mark');if(!t)return;const ds=t.dataset;
  if(ds.open){openCase(ds.open);return}
  if(ds.restart){const b=t;if(!b.dataset.arm){b.dataset.arm=1;const old=b.textContent;b.textContent='לחצו שוב לאישור';setTimeout(()=>{delete b.dataset.arm;b.textContent=old},3000);return}delete G.cases[ds.restart];save();chooseMode(ds.restart);return}
  if(ds.mode){const [id,m]=ds.mode.split(':');startCase(id,m);return}
  if('lobby' in ds){dlg.close();hum(false);lobby();return}
  if(t.id==='enterSound'){enter(true);return}
  if(t.id==='enterQuiet'){enter(false);return}
  if(t.id==='skipIntro'){if(intro.stop)intro.stop();const box=$('#lines');box.innerHTML=C.intro.slice(-3).map(([x,c])=>`<p class="${c}">${x}</p>`).join('');$('#go').classList.add('show');return}
  if(t.id==='hintBtn'){hint();return}
  if(t.classList.contains('sndBtn')){setSnd(!G.snd);return}
  if(t.id==='retry'){S.retry++;S.result=null;S.tab='file';save();render();return}
  if(t.id==='reveal'){S.result.reveal=true;save();render();return}
  if(t.id==='nextQ'){nextQ();return}
  if(t.id==='allQ'){showAll();return}
  if(ds.tab){S.tab=ds.tab;save();render();window.scrollTo({top:0});return}
  if('help' in ds){helpDlg();return}
  if(ds.print){printDlg(ds.print);return}
  if(ds.doc){openDoc(ds.doc);return}
  if(ds.gate){gate(+ds.gate);return}
  if(ds.ans){const [n,i]=ds.ans.split(':').map(Number);if(C.gates[n].a===i)unlock(n);else{sfx('buzz');spend(60);$('#gmsg').textContent='לא נכון. איבדת שעה. חזור למסמכים, או נסה שוב.'}return}
  if(ds.skip){S.skips++;spend(240);unlock(+ds.skip);return}
  if('close' in ds){dlg.close();return}
  if('closebrk' in ds){brk.close();return}
  if(ds.st){const [id,v]=ds.st.split(':');S.status[id]=v;save();if(v)sfx('thud');render();return}
  if(ds.f){pin(ds.f);return}
  if(ds.unpin){pin(ds.unpin);render();return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('mark.f')){e.preventDefault();pin(e.target.dataset.f)}});
dlg.addEventListener('close',()=>{if(scene){clearInterval(scene.tick);scene=null}if(S&&!$('#app').hidden&&(S.tab==='file'||S.tab==='notes'))render()});
document.addEventListener('input',e=>{const t=e.target;if(!S)return;if(t.dataset.note){S.notes[t.dataset.note]=t.value;save()}if(t.id==='free'){S.free=t.value;save()}});
document.addEventListener('submit',e=>{
  if(e.target.id!=='accForm')return;e.preventDefault();
  const fd=new FormData(e.target);const ev=fd.getAll('ev');
  if(ev.length<3||ev.length>5){toast('בחרו בין 3 ל־5 ראיות');sfx('buzz');return}
  const good=C.acc.ev.filter(x=>x[2]).map(x=>x[0]);
  const evOk=ev.filter(v=>good.includes(v)).length,evBad=ev.length-evOk;
  const who=fd.get('who'),why=fd.get('why'),how=fd.get('how'),sol=C.sol;
  let sc=(who===sol.who?40:0)+(why===sol.why?20:0)+(how===sol.how?20:0)+Math.max(0,Math.min(20,evOk*7)-evBad*5)-(S.hints+S.skips)*5-S.retry*15-(S.clock===0?10:0);
  S.result={who,why,how,evOk,evBad,score:Math.max(0,Math.round(Math.min(100,sc)*M().mult))};save();
  sfx('thud');flash();
  dlg.innerHTML=`<div class="gate" style="text-align:center"><div class="who-says">הפרקליטות</div><h2 style="font-size:30px" id="verd"></h2></div>`;dlg.showModal();
  type($('#verd'),'בודקים את כתב האישום...',40).then(()=>setTimeout(()=>{dlg.close();S.tab='accuse';render();window.scrollTo({top:0});sfx(who===sol.who?'sting':'buzz')},RM?0:900));
});

/* ---------- הפעלה ---------- */
G.snd=false;
/* בדיקת פתרון לערכת ההדפסה: #check/<case> */
function checkView(id){
  const K0=CASES.find(c=>c.id===id);if(!K0){lobby();return}
  const K=caseCodes(K0),sus=K0.people.filter(p=>p.sus);let wrong=0;
  const radios=(name,items)=>items.map(([v,t],i)=>`<label class="chk-o"><input type="radio" name="${name}" value="${v}"><span>${t}</span></label>`).join('');
  const gates=Object.keys(K0.gates).map(g=>`<div class="chk-b"><h3>שער: לפני מעטפה ${g}</h3><p>${K0.gates[g].q}</p>${radios('g'+g,K.gateCodes[g].map(x=>[x.i,x.t]))}<button class="pri" data-chkgate="${g}">בדיקה</button><p class="chk-r" id="gr${g}" aria-live="polite"></p></div>`).join('');
  $('#check').innerHTML=`<div class="wrap chk"><button class="back" data-lobby>→ ארכיון</button><div class="k">תיק ${K0.no} · ערכת הדפסה</div><h1>${K0.title}: בדיקה</h1>
  <p class="mut">בודקים כאן תשובה בלי לראות את הפתרון. כל כתב אישום שגוי: −15 נקודות.</p>${gates}
  <div class="chk-b"><h3>כתב אישום</h3><h4>מי</h4>${radios('who',sus.map(p=>[p.id,`<b dir="ltr">${K.S[p.id]}</b> ${p.name}`]))}
  <h4>למה</h4>${radios('why',K.W.map(w=>[w.id,`<b>${w.l}</b> ${w.t}`]))}<h4>איך</h4>${radios('how',K.Hw.map(h=>[h.id,`<b>${h.l}</b> ${h.t}`]))}
  <button class="pri" data-chkacc>הגשת כתב אישום</button><p class="chk-r" id="ar" aria-live="polite"></p></div></div>`;
  show('check');
  $('#check').onclick=ev=>{
    const g=ev.target.closest('[data-chkgate]');const val=n=>($(`#check input[name="${n}"]:checked`)||{}).value;
    if(g){const n=g.dataset.chkgate,v=val('g'+n);if(v==null)return;const ok=+v===K0.gates[n].a;$('#gr'+n).textContent=ok?`נכון. פתחו את מעטפה ${n}.`:'עוד לא. חזרו למסמכים.';$('#gr'+n).className='chk-r '+(ok?'ok':'no');sfx(ok?'sting':'buzz');return}
    if(ev.target.closest('[data-chkacc]')){const w=val('who'),y=val('why'),h=val('how');if(!w||!y||!h){$('#ar').textContent='צריך לבחור חשוד, מניע ושיטה.';return}
      const code=K.S[w]+K.W.find(x=>x.id===y).v+K.Hw.find(x=>x.id===h).v,t=K.keyRows.find(r=>r[0]===code)[1],ok=t.startsWith('הכרעה');if(!ok)wrong++;
      $('#ar').innerHTML=`<b dir="ltr">${code}</b> · ${t}${wrong&&!ok?` <small>(ניסיונות שגויים: ${wrong})</small>`:''}`;$('#ar').className='chk-r '+(ok?'ok':'no');sfx(ok?'sting':'buzz');
      if(ok&&!$('#chkSum')){const p=K0.people.find(x=>x.id===K0.sol.who),why=K0.acc.why.find(x=>x[0]===K0.sol.why)[1],how=K0.acc.how.find(x=>x[0]===K0.sol.how)[1];
        $('#ar').insertAdjacentHTML('afterend',`<button class="pri" id="chkSumBtn">קריאת סיכום התיק</button><article class="paper" id="chkSum" hidden style="max-height:none;margin-top:14px">
        <div class="hd"><div><div class="meta">תיק ${K0.no} · מספר פתיחה ${K.UNLOCK}</div><h2>${K0.sol.title}</h2></div><span class="stamp">נסגר</span></div>
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">${K0.photos?`<img src="img/${K0.id}-${p.id}.jpg" alt="" style="width:96px;height:96px;object-fit:cover;border-radius:4px">`:''}<div><b style="font-size:22px">${p.name}</b><br>${p.role}<br><b>למה:</b> ${why}<br><b>איך:</b> ${how}</div></div>
        <h3>הראיות</h3><ul>${K0.acc.ev.filter(x=>x[2]).map(x=>`<li>${x[1]}</li>`).join('')}</ul>
        <h3>האליבי של כל אחד</h3>${K0.sol.alibi}${K0.sol.broken?`<p><b>${p.name}: האליבי נשבר.</b> ${K0.sol.broken}</p>`:''}
        <h3>ההודאה · ${K0.sol.date}</h3>${K0.sol.conf.map(x=>`<p><i>${x}</i></p>`).join('')}${K0.sol.epi?`<p class="tip"><b>סוף הסיפור.</b> ${K0.sol.epi}</p>`:''}</article>`);
        $('#chkSumBtn').onclick=()=>{$('#chkSum').hidden=false;$('#chkSumBtn').remove()}}}
  };
}
const chkM=location.hash.match(/^#check\/(\w+)/);
if(chkM)checkView(chkM[1]);
else if(G.cur&&G.cases[G.cur]&&CASES.find(c=>c.id===G.cur)){openCase(G.cur)}else lobby();
window.addEventListener('hashchange',()=>{const m=location.hash.match(/^#check\/(\w+)/);if(m)checkView(m[1])});
}
