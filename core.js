/* © 2026 TechByNoam (Noam Edery). All rights reserved. */
/* ליבה משותפת: פונקציות עזר ורשימת התיקים */
window.CASES=[];
window.CUR={pins:[]};
window.F=(id,t)=>`<mark class="f${CUR.pins.includes(id)?' on':''}" data-f="${id}" tabindex="0" role="button" title="הצמדה לציר הזמן">${t}</mark>`;
window.QA=rows=>rows.map(([q,a])=>`<p class="q">${q}</p><p class="a">${a}</p>`).join('');
window.face=function(f){
  const sk=f.skin,h=f.hair;
  const hairs={
    short:`<path d="M35 54 Q36 24 60 22 Q85 23 86 54 Q81 37 60 35 Q41 37 35 54Z" fill="${h}"/>`,
    bald:`<path d="M35 64 Q34 48 39 44 L40 64Z M85 64 Q86 48 81 44 L80 64Z" fill="${h}"/>`,
    buzz:`<path d="M36 52 Q39 27 60 26 Q81 27 84 52 Q78 38 60 37 Q42 38 36 52Z" fill="${h}" opacity=".9"/>`,
    curly:[[40,40],[48,30],[60,26],[72,30],[80,40],[36,52],[84,52],[54,34],[66,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="${h}"/>`).join(''),
    long:`<path d="M36 46 Q40 24 60 24 Q80 24 84 46 Q80 34 62 36 Q48 36 36 52Z" fill="${h}"/>`,
    bob:`<path d="M33 66 Q30 26 60 24 Q90 26 87 66 L80 66 Q82 38 60 37 Q38 38 40 66Z" fill="${h}"/>`,
    bun:`<circle cx="60" cy="22" r="11" fill="${h}"/><path d="M35 54 Q36 28 60 28 Q84 28 85 54 Q80 40 60 39 Q40 40 35 54Z" fill="${h}"/>`,
    side:`<path d="M35 56 Q34 24 62 22 Q88 24 86 50 Q70 34 46 40 Q38 44 35 56Z" fill="${h}"/>`
  };
  const back=f.style==='long'?`<path d="M32 50 Q30 110 44 118 L76 118 Q90 110 88 50Z" fill="${h}"/>`:'';
  const acc={
    glasses:`<g fill="none" stroke="#111" stroke-width="2"><circle cx="51" cy="59" r="7"/><circle cx="69" cy="59" r="7"/><line x1="58" y1="59" x2="62" y2="59"/></g>`,
    square:`<g fill="none" stroke="#111" stroke-width="2.4"><rect x="43" y="53" width="15" height="11" rx="2"/><rect x="62" y="53" width="15" height="11" rx="2"/><line x1="58" y1="58" x2="62" y2="58"/></g>`,
    whistle:`<path d="M48 100 Q60 116 72 100" stroke="#ddd" stroke-width="2" fill="none"/><rect x="57" y="112" width="12" height="7" rx="2" fill="#c0c0c0"/>`,
    arm:`<rect x="20" y="118" width="20" height="10" rx="2" fill="#ffcf3a" transform="rotate(-18 30 123)"/><text x="30" y="127" font-size="9" font-family="Rubik" font-weight="800" text-anchor="middle" transform="rotate(-18 30 123)">C</text>`,
    zip:`<line x1="60" y1="100" x2="60" y2="140" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`,
    tie:`<path d="M56 100 L64 100 L62 108 L66 132 L60 138 L54 132 L58 108Z" fill="#7a1020"/>`,
    collar:`<path d="M46 98 L60 112 L74 98" stroke="#f1f1f1" stroke-width="5" fill="none"/>`,
    hood:`<path d="M30 112 Q32 94 60 92 Q88 94 90 112" stroke="#000" stroke-opacity=".35" stroke-width="6" fill="none"/>`,
    earring:`<circle cx="34" cy="70" r="2.4" fill="#e0b040"/><circle cx="86" cy="70" r="2.4" fill="#e0b040"/>`,
    lanyard:`<path d="M48 98 L58 124 M72 98 L62 124" stroke="#2b6cb0" stroke-width="3"/><rect x="53" y="122" width="14" height="10" rx="1" fill="#fff"/>`,
    stubble:`<path d="M37 66 Q40 88 60 88 Q80 88 83 66 Q78 82 60 84 Q42 82 37 66Z" fill="#000" opacity=".18"/>`,
    patch:`<rect x="86" y="104" width="12" height="14" rx="2" fill="#f2f2ea" transform="rotate(16 92 111)"/><rect x="87" y="107" width="10" height="2" fill="#c8102e" transform="rotate(16 92 111)"/><text x="92" y="117" font-size="7" font-family="Rubik" font-weight="800" text-anchor="middle" transform="rotate(16 92 111)">4</text>`
  };
  const hard=f.mood==='hard';
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="#2a3135"/>${back}
  <path d="M10 124 Q14 98 60 94 Q106 98 110 124Z" fill="${f.shirt}"/>
  <rect x="52" y="80" width="16" height="18" fill="${sk}"/>
  <ellipse cx="34" cy="60" rx="4" ry="7" fill="${sk}"/><ellipse cx="86" cy="60" rx="4" ry="7" fill="${sk}"/>
  <ellipse cx="60" cy="58" rx="25" ry="29" fill="${sk}"/>
  <ellipse cx="60" cy="72" rx="25" ry="14" fill="#000" opacity=".12"/>
  ${hairs[f.style]||''}
  <g fill="#1a1410"><circle cx="51" cy="59" r="2.6"/><circle cx="69" cy="59" r="2.6"/></g>
  <g stroke="${f.style==='bald'?'#555':h}" stroke-width="2.4" stroke-linecap="round"><line x1="45" y1="50" x2="55" y2="${hard?53:49}"/><line x1="65" y1="${hard?53:49}" x2="75" y2="50"/></g>
  <path d="M60 60 Q57 70 61 71" stroke="rgba(0,0,0,.35)" stroke-width="1.6" fill="none"/>
  <path d="M52 77 Q60 ${hard?75:80} 68 77" stroke="#6a3a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  ${f.beard?`<path d="M35 62 Q37 90 60 90 Q83 90 85 62 Q81 80 60 82 Q39 80 35 62Z" fill="${h}" opacity=".6"/>`:''}
  ${(f.acc||'').split(' ').map(a=>acc[a]||'').join('')}</svg>`;
};
/* מסגרת "צילום מצלמה" גנרית */
window.camFrame=(inner,label,stamp,aria)=>`<svg viewBox="0 0 400 260" role="img" aria-label="${aria}">
<defs><pattern id="sl${label.length}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".22"/></pattern><radialGradient id="vg${label.length}" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient></defs>
<g style="filter:blur(.6px)">${inner}</g><rect width="400" height="260" fill="url(#sl${label.length})"/><rect width="400" height="260" fill="url(#vg${label.length})"/>
<text x="10" y="20" font-family="monospace" font-size="13" fill="#fff" direction="ltr">${label}</text>
<text x="390" y="250" font-family="monospace" font-size="13" fill="#fff" text-anchor="end" direction="ltr">${stamp}</text><circle cx="380" cy="16" r="5" fill="#e33"/></svg>`;

/* תמונת ראיה */
window.EV=(src,alt,stamp)=>`<figure class="evph"><img src="${src}" alt="${alt}" loading="lazy">${stamp?`<figcaption>${stamp}</figcaption>`:''}</figure>`;

/* קודים לערכת ההדפסה ולבדיקה באתר: דטרמיניסטיים לפי מזהה התיק */
window.caseCodes=function(C){
const letters=['א','ב','ג','ד','ה','ו'];
/* deterministic random, seeded by case id */
let seed=[...('casefiles-'+C.id)].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(lo,hi,used)=>{let v;do{v=lo+Math.floor(rnd()*(hi-lo+1))}while(used.has(v));used.add(v);return v};

/* codes */
const sus=C.people.filter(p=>p.sus);
let S,W,Hw,sums;
for(;;){
  const u1=new Set(),u2=new Set(),u3=new Set();
  S=Object.fromEntries(sus.map(p=>[p.id,pick(101,899,u1)]));
  W=shuffle(C.acc.why).map(([id,t],i)=>({id,t,l:letters[i],v:pick(11,98,u2)}));
  Hw=shuffle(C.acc.how).map(([id,t],i)=>({id,t,l:letters[i],v:pick(11,98,u3)}));
  sums=new Map();let ok=true;
  for(const p of sus)for(const w of W)for(const h of Hw){const k=S[p.id]+w.v+h.v;if(sums.has(k)){ok=false;break}sums.set(k,[p.id,w.id,h.id])}
  if(ok)break;
}
const UNLOCK=pick(2000,9899,new Set());
const keyRows=[];
for(const [k,[p,w,h]] of sums){
  const okP=p===C.sol.who,okW=w===C.sol.why,okH=h===C.sol.how;let t;
  if(okP&&okW&&okH)t=`הכרעה נכונה. מספר הפתיחה: ${UNLOCK}`;
  else if(!okP)t='החשוד לא נכון. בדקו שוב את האליבי.';
  else if(!okW&&!okH)t='החשוד נכון. המניע והשיטה לא.';
  else if(!okW)t='החשוד והשיטה נכונים. המניע לא.';
  else t='החשוד והמניע נכונים. השיטה לא.';
  keyRows.push([k,t]);
}
const used=new Set(sums.keys());
const gateCodes={};
for(const g of Object.keys(C.gates)){
  gateCodes[g]=shuffle(C.gates[g].o.map((o,i)=>i)).map(i=>{const c=pick(120,990,used);keyRows.push([c,i===C.gates[g].a?`נכון. פתחו את מעטפה ${g}.`:'עוד לא. חזרו למסמכים.']);return {i,c,t:C.gates[g].o[i]}});
}
keyRows.sort((a,b)=>a[0]-b[0]);

return {S,W,Hw,UNLOCK,gateCodes,keyRows,sums};
};

/* גימטריה: שם → מספרים לפי אותיות, לפענוח רק אחרי ההכרעה */
window.GEM={'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ך':20,'ל':30,'מ':40,'ם':40,'נ':50,'ן':50,'ס':60,'ע':70,'פ':80,'ף':80,'צ':90,'ץ':90,'ק':100,'ר':200,'ש':300,'ת':400};
window.gem=name=>name.split(/\s+/).map(w=>[...w].filter(ch=>GEM[ch]).map(ch=>GEM[ch]).join(' · ')).filter(Boolean).join('  /  ');
/* מסתיר את שם האשם בטקסט: שם מלא, שם פרטי ושם משפחה הופכים ל-X */
window.anon=(C,html)=>{const p=C.people.find(x=>x.id===C.sol.who);const parts=p.name.replace(/^רפ״ק\s+/,'').split(/\s+/);
  let s=html.split(p.name).join('X');const others=C.people.filter(x=>x.id!==p.id).map(x=>x.name).join(' ');for(const w of parts.filter(w=>w.length>2&&!others.includes(w)))s=s.replace(new RegExp(`(^|[^\\u0590-\\u05FF])([ובלמשהכ]{0,2})${w}(?![\\u0590-\\u05FF])`,'g'),(m,a,b)=>a+(b?b+'־':'')+'X');return s};
