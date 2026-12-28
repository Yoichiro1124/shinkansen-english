{
const $=s=>document.querySelector(s), KEY='shinkansen-english-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={spk:'M3 9v6h4l6 5V4L7 9zM15.5 8a5 5 0 0 1 0 8M18 5a9 9 0 0 1 0 14',mic:'M12 2a4 4 0 0 0-4 4v6a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4zM4.5 11h2.2a5.3 5.3 0 0 0 10.6 0h2.2a7.5 7.5 0 0 1-6.4 7.4V22h-2.2v-3.6A7.5 7.5 0 0 1 4.500 11z',bk:'M15.500 3.500 7 12l8.500 8.500 2-2L11 12l6.500-6.500z',lock:'M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z',star:'M12 2l3 6.700 7.200.7-5.400 4.900 1.500 7.200L12 17.800l-6.300 3.700 1.500-7.200L1.800 9.400 9 8.700z'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"${n=='spk'?' stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="fill:none"':''}/></svg>`;
const stars=n=>`<span class="stars" role="img" aria-label="ほし ${n}こ">${[1,2,3].map(k=>`<svg viewBox="0 0 24 24" class="${k<=n?'f':''}"><path d="${P.star}"/></svg>`).join('')}</span>`;

/* ---------- 保存 (この端末 + アカウント) ---------- */
let kids={}, db=null, uid=null, chain=Promise.resolve();
try{kids=JSON.parse(localStorage[KEY]||'{}')}catch{}
const local=()=>{try{localStorage[KEY]=JSON.stringify(kids)}catch{}};
const push=id=>{ if(!db)return; const v=JSON.parse(JSON.stringify(kids[id])); chain=chain.then(()=>db.doc(`data/users/${uid}/${id}`).set(v)).catch(()=>{}); };
const save=k=>{k.t=Date.now();local();push(k.id)};
const list=()=>Object.values(kids).filter(k=>!k.deleted).sort((a,b)=>a.id<b.id?-1:1);
const top=(a={},b={})=>{const o={...a};for(const k in b)o[k]=Math.max(o[k]||0,b[k]);return o};
function merge(a,b){ if(!a)return b;if(!b)return a;if(a.deleted)return a;if(b.deleted)return b;
  return{...((a.t||0)>=(b.t||0)?a:b),down:top(a.down,b.down),up:top(a.up,b.up),pr:top(a.pr,b.pr),miss:top(a.miss,b.miss)}}
async function sync(){ if(!db)return; try{ const s=await db.collection('data/users/'+uid).get(), remote={};
  s.docs.forEach(d=>{const v=d.data();if(v&&v.id)remote[v.id]=JSON.parse(JSON.stringify(v))});
  const before=JSON.stringify(kids), same=(a,b)=>{const f=x=>x&&JSON.stringify([x.name,x.train,x.level,x.last,x.deleted,...['down','up','pr','open','miss'].map(m=>Object.entries(x[m]||{}).sort())]);return f(a)===f(b)};
  for(const id of new Set([...Object.keys(kids),...Object.keys(remote)])){kids[id]=merge(kids[id],remote[id]);if(!same(kids[id],remote[id]))push(id)}
  local(); if(before!==JSON.stringify(kids)&&['users','home','lines'].includes(S.view))render();
 }catch{} }
// こだまの記録は最初の版からの down/up に、ほかの列車は pr['列車.方向.駅'] に入る
const MD=id=>MODES.find(m=>m.id==id)||MODES[0], M=()=>MD(S.mode), len=m=>m.st.length-1;
const got=(k,m,d,n)=>(m.id=='kodama'?k[d]?.[n]:k.pr?.[`${m.id}.${d}.${n}`])||0;
const put=(k,m,d,n,v)=>{if(m.id=='kodama')k[d][n]=v;else(k.pr=k.pr||{})[`${m.id}.${d}.${n}`]=v};
const at=(k,m,d)=>{let n=0;while(n<len(m)&&got(k,m,d,n))n++;return n};      // クリアした区間数
const both=(k,m)=>at(k,m,'down')+at(k,m,'up'), full=(k,m)=>both(k,m)==2*len(m);
const total=k=>MODES.reduce((a,m)=>a+both(k,m),0);
const inLine=l=>MODES.filter(m=>m.l==l), lineDone=(k,l)=>inLine(l).every(m=>full(k,m));
const isOpen=(k,l)=>l==0||!!k.open?.[l]||lineDone(k,l-1);
const canRide=(k,i)=>{const t=TR[i];return t.by?!!k&&full(k,MD(t.by)):(k?total(k):0)>=t.need};
const idx=(m,d,n)=>d=='down'?n:len(m)-n, stn=(m,d,n)=>ST[m.st[idx(m,d,n)]]; // n番目に着く駅
const trOf=(k,m)=>m.l==0?k.train:m.tr;                                       // 会話の路線は実際の車両で走る
const lastMode=k=>k.last||(Object.keys(k.down||{}).length+Object.keys(k.up||{}).length?'kodama':'nozomi');
const themeOf=(m,n)=>(m.l?TALK[m.l-1]:SETS)[m.off+n];
function items(m,n){ const t=themeOf(m,n), w=t.w, j=MODES.indexOf(m), o=[];
  if(!m.l&&m.per>w.length){const p=SETS[n?Math.floor(Math.random()*n):1].w;return[...w,p[Math.floor(Math.random()*p.length)]]} // こだまは前の単語のふくしゅう つき
  for(let i=0;i<m.per;i++)o.push(w[(i+(m.l?j:0))%w.length]); return o }

/* ひきつぎコード: ログインなしで別の端末へ記録を移す */
const code=()=>btoa([...new TextEncoder().encode(JSON.stringify(list()))].map(b=>String.fromCharCode(b)).join(''));
const nums=(o,max)=>Object.fromEntries(Object.entries(o&&typeof o=='object'?o:{}).filter(([k,n])=>k.length<120&&Number.isInteger(n)&&n>=0).map(([k,n])=>[k,Math.min(n,max)]));
const clean=v=>v&&/^k[a-z0-9]{0,24}$/.test(v.id)&&typeof v.name=='string'&&v.name.trim()?{id:v.id,name:v.name.trim().slice(0,10),train:TR[v.train]?+v.train:0,level:['easy','normal','strict'].includes(v.level)?v.level:'normal',last:MODES.some(m=>m.id==v.last)?v.last:'nozomi',
  down:nums(v.down,3),up:nums(v.up,3),pr:nums(v.pr,3),open:nums(v.open,1),miss:nums(v.miss,9999),t:Number.isFinite(v.t)?Math.min(v.t,Date.now()):0}:null;
function load(txt){ try{ const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(txt.replace(/\s/g,'')),c=>c.charCodeAt(0)))).map(clean).filter(Boolean);
  for(const k of a){kids[k.id]=kids[k.id]?.deleted?k:merge(kids[k.id],k);push(k.id)} local(); return a.length }catch{return 0} }

/* ---------- 休憩 ----------
   PLAY だけ遊んだら REST だけ休む。端末ごとに数える(名前を変えても続けて遊べない)。
   数えるのは、画面が出ていて1分以内にさわっている間だけ。REST以上はなれていたら数え直す */
const PLAY=5*6e4, REST=10*6e4, PV=['home','lines','play','ride'];
let R={p:0,u:0,l:0}, touched=Date.now(), prev=Date.now();
try{R={...R,...JSON.parse(localStorage[KEY+'-rest']||'{}')}}catch{}
if(R.u>Date.now()+REST)R.u=Date.now()+REST;
const keepR=()=>{try{localStorage[KEY+'-rest']=JSON.stringify(R)}catch{}}, due=()=>R.p>=PLAY, resting=()=>R.u>Date.now();
const mmss=()=>{const s=Math.max(0,Math.ceil((R.u-Date.now())/1000));return`${Math.floor(s/60)}ふん ${s%60}びょう`};
function rest(){ tk++;quit?.();quit=null;hush();R={p:0,u:Date.now()+REST,l:Date.now()};keepR();S.back=S.view;S.view='rest';render();scrollTo(0,0);
  tone([[659,0,.4],[523,.35,.4],[392,.7,.8]]);later(()=>say('たくさん走りました。これから10分間、休憩します。','ja'),1500) }
function resume(){ R={p:0,u:0,l:Date.now()};keepR();touched=Date.now();tk++;hush();const v=S.back||'home';S.view=v;S.back=null;
  if(v=='play'&&S.play)return ask(); if(v=='ride'&&S.ride&&!S.ride.stop){render();return arrive()} render() }
function tick(){ const now=Date.now(),dt=Math.min(now-prev,2000);prev=now;
  if(R.u){ if(now<R.u){const e=$('#left');if(e){e.textContent=mmss();$('#rb').style.width=100-(R.u-now)/REST*100+'%'}return}
    R={p:0,u:0,l:now};keepR();if(S.view=='rest'){render();melody();later(()=>say('休憩、おわりです。出発できます。','ja'),1700)}return }
  if(!document.hidden&&PV.includes(S.view)&&now-touched<6e4){ if(now-R.l>=REST)R.p=0; R.p+=dt;R.l=now;keepR() }
  document.body.classList.toggle('warn',PV.includes(S.view)&&R.p>=PLAY-6e4);
  if(due()&&!document.hidden&&(S.view=='home'||S.view=='lines'||(S.view=='ride'&&S.ride.stop&&now-S.ride.stop>8000)||(S.view=='play'&&R.p>=PLAY+6e4&&!S.play.ok&&!rec)))rest() }

/* ---------- 音 ---------- */
let ac,tts=null,utt,sq=0;
const tone=(ns,t='triangle')=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();ns.forEach(([f,s,l])=>{const o=ac.createOscillator(),g=ac.createGain(),b=ac.currentTime+s;o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.001,b);g.gain.linearRampToValueAtTime(.18,b+.02);g.gain.exponentialRampToValueAtTime(.001,b+l);o.connect(g).connect(ac.destination);o.start(b);o.stop(b+l)})}catch{}};
const good=()=>tone([[784,0,.2],[1047,.13,.45]]), bad=()=>tone([[330,0,.2],[277,.16,.3]],'sine'), melody=()=>tone([[523,0,.3],[659,.2,.3],[784,.4,.3],[1047,.6,.3],[880,.8,.3],[1047,1,.8]]);
const cloud=(t,l)=>tts?Promise.resolve(tts.speak(t,{language:l,rate:l=='en'?.85:1})).catch(()=>{}):Promise.resolve();
function hush(){sq++;try{speechSynthesis.cancel()}catch{} try{tts?.stop()}catch{}}
const kata=t=>t.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
const yomi=t=>/^[はへ]/.test(t)?kata(t):t;                    // 文頭の「は」「へ」が助詞(わ・え)と読まれるのを防ぐ
const KOK=new Set('東京 品川 新横浜 小田原 熱海 三島 静岡 浜松 豊橋 名古屋 京都 新大阪 新神戸 姫路 岡山 福山 広島 新山口 博多 熊本 鹿児島中央 上野 大宮 宇都宮 福島 仙台 盛岡 八戸 新青森 秋田 山形 高崎 長岡 新潟 軽井沢 長野 富山 金沢 福井'.split(' '));
const eki=n=>KOK.has(n)?n:kata(ST[n][0]);                      // 読みまちがえやすい駅はカタカナで読ませる
const JN={Kagoshima:'鹿児島'}; for(const n in ST)JN[ST[n][1]]=n=='川内'?'仙台':eki(n); for(const m of MODES)JN[m.e]=yomi(m.n); JN.Sendai='仙台';
const JR=new RegExp('\\b('+Object.keys(JN).sort((a,b)=>b.length-a.length).join('|')+')\\b');
const segs=t=>t.split(JR).map((x,i)=>i%2?[JN[x],'ja']:[x.trim(),'en']).filter(([x])=>/[^\s.,!?]/.test(x));
async function say(text,l='en',rate=l=='en'?.75:1){ hush(); const me=sq;
  for(const[t,g]of Array.isArray(text)?text:l=='en'?segs(text):[[text,l]]){ if(me!=sq)return; await one(t,g,g==l?rate:.95) } }
function one(text,l,rate){
  if(!('speechSynthesis' in window))return cloud(text,l);
  const vs=speechSynthesis.getVoices(), mine=vs.filter(v=>v.lang.toLowerCase().startsWith(l));
  if(vs.length&&!mine.length)return cloud(text,l);
  return new Promise(res=>{ let began=0,fin=0; const end=()=>{if(!fin){fin=1;res()}}, alt=()=>{if(!fin&&!began){fin=1;cloud(text,l).then(res)}};
    const u=utt=new SpeechSynthesisUtterance(text);u.lang=l=='en'?'en-US':'ja-JP';u.rate=rate;
    const v=mine.find(v=>/en[-_]us/i.test(v.lang)&&/google|samantha|aria|jenny/i.test(v.name))||mine.find(v=>/en[-_]us|ja/i.test(v.lang))||mine[0]; if(v)u.voice=v;
    u.onstart=()=>began=1;u.onend=end;u.onerror=e=>/interrupted|canceled/.test(e.error)?end():alt();
    speechSynthesis.speak(u);setTimeout(alt,2000);setTimeout(end,5000+text.length*220)});
}

/* ---------- 発音の判定 ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition; let micOff=!SR, rec=null, quit=null;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const VOC=new Set(SETS.flatMap(s=>s.w.map(w=>w.en)));
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=c}return p[b.length]};
const sim=(a,b)=>1-lev(a,b)/Math.max(a.length,b.length,1);
const snd=s=>s.replace(/ph/g,'f').replace(/th|z/g,'s').replace(/ck|c|q/g,'k').replace(/v/g,'b').replace(/l/g,'r').replace(/[aeiouhwy ]/g,'').replace(/(.)\1+/g,'$1');
function judgeW(alts,word,level){ const ok=[word,word.replace(/ /g,''),...(HOMO[word]||'').split(' ').filter(Boolean)];
  for(const a of alts){ const n=norm(a), ts=[n,n.replace(/ /g,''),...n.split(' ')];
    if((' '+n+' ').includes(' '+word+' ')||ts.some(t=>t&&ok.some(o=>t==o||(o.length>2&&(t==o+'s'||t+'s'==o)))))return true;
    if(level=='strict'||ts.some(t=>VOC.has(t)))continue;               // べつの単語にきこえたら あいまい判定はしない
    if(ts.some(t=>t&&(sim(t,word)>=(level=='easy'?.55:.72)||(level=='easy'&&snd(word).length>1&&sim(snd(t),snd(word))>=.75))))return true;
  } return false }
// 文の判定: 言うべき単語が、順番どおりにどれだけ聞こえたか
const NUM='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const nw=n=>n<20?NUM[n]:n<100?TENS[Math.floor(n/10)]+(n%10?' '+NUM[n%10]:''):n<1000?NUM[Math.floor(n/100)]+' hundred'+(n%100?' '+nw(n%100):''):n<1e6?nw(Math.floor(n/1000))+' thousand'+(n%1000?' '+nw(n%1000):''):String(n);
const words=s=>norm(s.toLowerCase().replace(/[’‘]/g,"'").replace(/(\d),(\d)/g,'$1$2').replace(/:00/g,'').replace(/can't|cannot/g,'can not').replace(/won't/g,'will not').replace(/n't/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ll\b/g,' will').replace(/'d\b/g,' would').replace(/'ve\b/g,' have').replace(/'s\b/g,' is').replace(/\bmr\b/g,'mister').replace(/\bokay\b/g,'ok').replace(/(\d+)(st|nd|rd|th)?/g,(_,n)=>' '+nw(+n)+' ')).split(' ').filter(Boolean);
const eq=(a,b)=>a==b||sim(a,b)>=.7||(HOMO[b]||'').split(' ').includes(a);
function part(heard,text){ const a=words(heard),b=words(text); let p=Array(b.length+1).fill(0);
  for(const x of a){const c=[0];for(let j=1;j<=b.length;j++)c[j]=eq(x,b[j-1])?p[j-1]+1:Math.max(p[j],c[j-1]);p=c} return p[b.length]/(b.length||1) }
const judgeS=(alts,text,level)=>alts.some(a=>part(a,text)>=({easy:.5,normal:.7,strict:.9}[level]||.7));
function listen(word,level,sent,cb){ const judge=sent?judgeS:judgeW; // cb(結果, きこえた言葉)
  hush(); const r=rec=new SR(); let done=0,heard=[]; r.lang='en-US';r.interimResults=true;r.maxAlternatives=5;
  const fin=x=>{if(done)return;done=1;clearTimeout(tm);if(rec==r)rec=null;try{r.abort()}catch{}cb(x,heard[0]||'')};
  quit=()=>{done=1;clearTimeout(tm);rec=null;try{r.abort()}catch{}};
  const tm=setTimeout(()=>{try{r.stop()}catch{};setTimeout(()=>fin(heard.length&&judge(heard,word,level)?'ok':heard.length?'ng':'none'),900)},sent?12000:7000);
  r.onresult=e=>{ const x=e.results[e.results.length-1]; heard=[...x].map(a=>a.transcript.trim()).filter(Boolean);
    if(judge(heard,word,x.isFinal?level:'strict'))fin('ok'); else if(x.isFinal)fin(heard.length?'ng':'none') };
  r.onerror=e=>{ if(/not-allowed|service-not-allowed|audio-capture|language-not/.test(e.error))fin('off'); else fin(e.error=='network'?'net':'none') };
  r.onend=()=>fin(heard.length?(judge(heard,word,level)?'ok':'ng'):'none');
  try{r.start()}catch{fin('off')} }

/* ---------- 絵 ---------- */
let uq=0;
const NOSE={ a:{d:'M0 72C20 52 78 12 190 4',w:215,c:'M104 34Q136 14 172 12L180 26Q150 30 122 38Z',l:[58,51]},
 r:{d:'M2 58C0 24 40 4 116 4',w:215,c:'M50 30Q66 13 104 12V32H52Z',l:[24,52]}, l:{d:'M0 76C70 62 170 10 284 4',w:300,c:'M170 34Q210 14 250 13L256 26Q220 28 190 38Z',l:[96,51]} };
const car=(t,x,first)=>{const id='c'+uq++, z=NOSE[t.k], h=t.th||46, body=first?`${z.d}L460 4V84H14Q0 84 ${z.d.slice(1).split('C')[0]}Z`:'M4 4H456V84H4Z', y0=t.by0||70;
  let w='';for(let i=first?z.w:30;i<435;i+=27)w+=`<rect x="${i}" y="27" width="16" height="14" rx="4" fill="${t.k=='r'?'#eaf4ff':'#24365e'}"/>`;
  const band=t.k=='r'?'M0 24H460V46H0Z':!first?'M0 49H460V56H0Z':t.k=='l'?'M10 73Q150 48 250 49H460V56H250Q160 56 30 74Z':'M50 62Q120 48 200 49H460V56H200Q130 56 70 66Z';
  return`<g transform="translate(${x})">${first?'':'<rect x="-8" y="12" width="16" height="68" fill="#4b566e"/>'}<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${t.c}"/><g clip-path="url(#${id})">${t.top?`<path d="${first?`M0 0H460V${h}H270Q150 ${h} 0 ${h+30}Z`:`M0 0H460V${h}H0Z`}" fill="${t.top}"/>`:''}<rect y="${y0}" width="460" height="${86-y0}" fill="${t.b}"/><path d="${band}" fill="${t.s}"/><rect y="4" width="460" height="6" fill="#fff" opacity="${t.top?.25:.6}"/></g>${w}${first?`<path d="${z.c}" fill="#16233f"/><circle cx="${z.l[0]}" cy="${z.l[1]}" r="6" fill="#fff3b0"/>`:''}</g>`};
const mini=(i,c='')=>`<svg class="${c}" viewBox="0 0 460 90" aria-hidden="true">${car(TR[i]||TR[0],0,true)}</svg>`;
const roof=(y,w,h,c)=>`<path d="M${-w} ${y}Q${-w*.72} ${y-4} ${-w*.55} ${y-h}H${w*.55}Q${w*.72} ${y-4} ${w} ${y}Z" fill="${c}"/>`;
const castle=(r,g)=>`<path d="M-150 0L-112 -62H112L150 0Z" fill="#8d939c"/><path d="M20 0L10 -62H112L150 0Z" fill="#737a85"/>`+[[-62,96,50],[-124,72,46],[-180,48,40]].map(([y,w,h])=>`<rect x="${-w}" y="${y-h}" width="${2*w}" height="${h}" fill="#fff"/><rect x="${w*.3}" y="${y-h}" width="${w*.7}" height="${h}" fill="#dfe6f0"/>`+[-.6,-.2,.2,.6].map(k=>`<rect x="${w*k-6}" y="${y-h+16}" width="12" height="16" fill="#3a4a68"/>`).join('')+roof(y-h+2,w*1.35,24,r)).join('')+(g?`<path d="M-30 -240q-14 -6 -10 -26q8 12 20 14zM30 -240q14 -6 10 -26q-8 12 -20 14z" fill="#ffc400"/>`:'');
const sea=c=>`<rect x="-900" y="-70" width="1900" height="130" fill="${c}"/><path d="M-160 -44h90M20 -30h120M-60 -14h70M170 -50h60M-300 -22h80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
const blds=a=>a.map(([x,w,h,c])=>`<rect x="${x}" y="${-h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x+w*.62}" y="${-h}" width="${w*.38}" height="${h}" opacity=".12"/>`+Array.from({length:Math.floor(h/30)},(_,i)=>`<path d="M${x+10} ${-h+18+i*30}h${w-20}" stroke="#ffe98a" stroke-width="9" stroke-dasharray="11 9"/>`).join('')).join('');
const fj=`<path d="M-400 10C-210 -50 -110 -190 -56 -236H56C110 -190 210 -50 400 10Z" fill="#4a6fb5"/><path d="M56 -236C110 -190 210 -50 400 10H120C90 -90 40 -170 20 -236Z" fill="#38569a"/><path d="M-56 -236H56C74 -220 98 -192 118 -166L84 -178 62 -140 30 -172 0 -130 -30 -172 -60 -142 -84 -178 -118 -166C-98 -192 -74 -220 -56 -236Z" fill="#fff"/>`;
const LM={ city:()=>blds([[-220,80,130,'#7d9fd0'],[-130,70,200,'#5f83bd'],[-50,90,150,'#93b2dc'],[50,66,230,'#4f73b0'],[126,96,120,'#86a6d6']]),
 tower:()=>blds([[-260,80,110,'#86a6d6'],[-170,70,150,'#6d90c8'],[110,80,140,'#7d9fd0'],[200,80,100,'#93b2dc']])+`<path d="M-80 0Q-20 -110 -8 -250H8Q20 -110 80 0H54Q0 -70 -54 0Z" fill="#e8481f"/><path d="M-40 -96H40M-24 -170H24" stroke="#fff" stroke-width="16"/><path d="M0 -245V-290" stroke="#e8481f" stroke-width="7"/>`,
 castle:()=>castle('#55617a'), gold:()=>castle('#2f8f6d',1), fuji:()=>fj,
 tea:()=>`<g transform="translate(-60 -10) scale(.6)">${fj}</g><path d="M-420 30Q-160 -120 120 -50T520 30Z" fill="#3f9b46"/>`+[0,1,2,3].map(i=>`<path d="M${-330+i*50} ${10+i*4}Q-120 ${-88+i*26} 120 ${-26+i*16}T430 ${22+i*6}" fill="none" stroke="#6cc25a" stroke-width="12" stroke-linecap="round"/>`).join(''),
 sea:()=>sea('#1f86d6')+`<path d="M-110 -74H50L24 -40H-84Z" fill="#fff"/><path d="M-110 -74H50L42 -62H-101Z" fill="#e8481f"/><path d="M-62 -76V-104H10V-76Z" fill="#e6eef8"/><path d="M-36 -104V-128H-14V-104Z" fill="#ffc400"/>`,
 lake:()=>`<path d="M-500 -50Q-300 -170 -140 -90T160 -110T560 -50Z" fill="#5a8fb0"/>`+sea('#3aa0dc')+`<path d="M-40 -48V-130L30 -58Z" fill="#fff"/><path d="M-70 -48H46L26 -28H-52Z" fill="#c93a1e"/>`,
 pagoda:()=>[0,1,2,3,4].map(i=>{const y=-i*44,w=62-i*7;return`<rect x="${-w*.6}" y="${y-40}" width="${w*1.2}" height="42" fill="#b8452a"/><path d="M${-w*.3} ${y-26}h${w*.6}" stroke="#fff3dc" stroke-width="12"/>`+roof(y-32,w*1.5,18,'#3b4455')}).join('')+'<path d="M0 -226V-282" stroke="#c79a2b" stroke-width="7"/>',
 torii:()=>sea('#2a8fd0')+`<path d="M-100 -160Q0 -186 100 -160V-182Q0 -206 -100 -182Z" fill="#2d3548"/><path d="M-92 -146H92V-162H-92ZM-78 -104H78V-118H-78ZM-62 -20L-52 -150H-34L-40 -20ZM62 -20L52 -150H34L40 -20Z" fill="#e2431e"/>`,
 bridge:()=>sea('#1f86d6')+`<path d="M-600 -92H700" stroke="#e8eef7" stroke-width="13"/><path d="M-150 -30V-230M150 -30V-230" stroke="#fff" stroke-width="16"/><path d="M-500 -96Q-260 -110 -150 -228Q0 20 150 -228Q260 -110 500 -96" fill="none" stroke="#fff" stroke-width="6"/>`,
 volcano:()=>sea('#2a8fd0')+`<path d="M-330 -40Q-140 -90 -60 -206L-30 -196 10 -210 50 -194Q140 -80 340 -40Z" fill="#7b6a72"/><path d="M50 -194Q140 -80 340 -40H90Q70 -120 10 -210Z" fill="#62545e"/><path d="M-330 -40Q-140 -74 0 -56T340 -40Z" fill="#4f9a55"/><path d="M-20 -206a26 26 0 0 1 -6 -48a34 34 0 0 1 40 -44a30 30 0 0 1 56 12a26 26 0 0 1 -14 50q-30 6 -36 30z" fill="#e9edf3"/>`,
 snow:()=>`<path d="M-560 10L-330 -170 -230 -90 -60 -250 90 -110 210 -200 560 10Z" fill="#7a92c4"/><path d="M-60 -250L90 -110 40 -60 10 10H-10ZM210 -200L560 10H260Z" fill="#6079b0"/><path d="M-330 -170L-404 -112 -360 -122 -330 -96 -300 -124 -266 -118ZM-60 -250L-146 -170 -100 -182 -62 -140 -24 -184 16 -178ZM210 -200L130 -150 176 -154 212 -122 246 -156 286 -154Z" fill="#fff"/>`,
 dino:()=>`<path d="M-520 10Q-300 -120 -100 -60T300 -70T540 10Z" fill="#5fa987"/><path d="M-210 -40Q-130 -60 -90 -110Q-30 -160 40 -130Q70 -190 70 -250Q74 -290 122 -286Q170 -280 166 -256Q150 -244 112 -246Q116 -150 84 -90V-4H50V-60H-30V-4H-64V-66Q-130 -30 -210 -40Z" fill="#4c9a3d"/><path d="M-60 -76Q0 -50 84 -96V-4H50V-60H-30V-4H-64V-66Z" opacity=".14"/><circle cx="118" cy="-268" r="6" fill="#10254f"/><path d="M132 -254Q150 -250 162 -256" stroke="#10254f" stroke-width="4" fill="none"/>`,
 hills:()=>`<path d="M-520 10Q-330 -190 -130 -90Q40 -250 210 -90Q350 -160 540 10Z" fill="#5fa987"/><path d="M40 -168Q130 -168 210 -90Q350 -160 540 10H100Z" fill="#478f70"/>`};
const rep=f=>[-1200,0,1200].map(x=>`<g transform="translate(${x})">${f}</g>`).join('');
const tree=(x,s,c)=>`<g transform="translate(${x} 372) scale(${s})"><path d="M0 0V-26" stroke="#7a4b2a" stroke-width="8"/><circle cy="-44" r="27" fill="${c}"/><path d="M6 -70a27 27 0 0 1 0 52q14 -26 0 -52z" opacity=".15"/></g>`;
function scene(station,dir,train,mv){ const t=TR[train]||TR[0], L=LM[ST[station][2]]();
 return`<svg class="${mv?'mv':''} ${dir=='up'?'r':''}" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <g fill="#fff" opacity=".85"><path d="M330 92a26 26 0 0 1 44-22a34 34 0 0 1 62 8a22 22 0 0 1 8 43H346a18 18 0 0 1-16-29z"/><path d="M800 140a22 22 0 0 1 38-18a29 29 0 0 1 52 7a18 18 0 0 1 6 36H814a15 15 0 0 1-14-25z"/></g>
 <g class="far"><g transform="translate(600 322)">${L}</g></g>
 <g class="hill">${rep('<path d="M0 336Q150 296 300 330T600 326T900 332T1200 336V500H0Z" fill="#74c365"/>'+tree(90,.8,'#3a9550')+tree(400,1,'#4aa75c')+tree(450,.7,'#3a9550')+tree(820,.9,'#4aa75c')+tree(1080,.75,'#3a9550'))}</g>
 <rect y="372" width="1200" height="128" fill="#5bb04f"/>
 <g class="fore">${rep('<g stroke="#6b7894" stroke-width="7" fill="none"><path d="M100 400V250H150M700 400V250H750"/></g><path d="M80 420h50v80h-50zM380 420h50v80h-50zM680 420h50v80h-50zM980 420h50v80h-50z" fill="#aab4c4"/>')}</g>
 <path d="M0 262H1200" stroke="#6b7894" stroke-width="2.500"/>
 <rect width="1200" height="500" fill="#0a1238" style="opacity:var(--night)"/>
 <g ${dir=='up'?'transform="translate(1200) scale(-1 1)"':''}><g transform="translate(345 308)">${car(t,0,true)}${car(t,460)}${car(t,920)}</g></g>
 <rect y="394" width="1200" height="30" fill="#d9dfe8"/><rect y="414" width="1200" height="10" fill="#b3bdcc"/>
</svg>` }

const FACE=[['#f6cfae','#3a2a22','#1d4fa8',1],['#e8b48c','#6b3f22','#e0447f'],['#f9dcc4','#d9a441','#0b7548'],['#9a6240','#1d1512','#f0a81c'],['#f3c7a2','#22252e','#c93a1e',1]];
const face=n=>{const[k,h,c,cap]=FACE[n%FACE.length],long=n%2;return`<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M8 130Q12 92 60 92T112 130Z" fill="${c}"/><path d="M60 92Q100 92 112 130H78Z" opacity=".14"/>${long?`<path d="M22 60Q18 14 60 14T98 60V96H22Z" fill="${h}"/>`:''}<path d="M50 80h20v18q-10 9 -20 0z" fill="${k}"/><circle cx="60" cy="56" r="33" fill="${k}"/><path d="M27 54Q28 18 60 20T93 54Q84 36 62 36T27 54Z" fill="${h}"/>${cap?`<path d="M24 34Q28 6 60 6T96 34Z" fill="#1b2a52"/><path d="M22 33H98L92 42H28Z" fill="#0f1a38"/><path d="M26 27H94" stroke="#ffc400" stroke-width="4"/>`:''}<circle cx="48" cy="58" r="4" fill="#1b2238"/><circle cx="72" cy="58" r="4" fill="#1b2238"/><path d="M48 70Q60 84 72 70Z" fill="#b3261e"/><circle cx="40" cy="68" r="5" fill="#f08c7a" opacity=".5"/><circle cx="80" cy="68" r="5" fill="#f08c7a" opacity=".5"/></svg>`};

/* ---------- 画面 ---------- */
let S={v:2,view:'users'}, tk=0;
const K=()=>kids[S.kid], LN=()=>LINES[M().l], col=()=>`--lc:${LN().c};--c:${S.dir=='up'?'var(--up)':LN().c}`;
const it=()=>S.play.it[S.play.q[S.play.i]];
const bar=(v,c)=>`<div class="bar"><i style="width:${v*100}%;background:${c}"></i></div>`;
const kindOf=(m,d)=>m.l==0?(d=='down'?'たんごを おぼえる':'こえに だして いう'):(d=='down'?'こえに だして いう':'えいかいわ');
const V={
users(){ const l=list(); return`<main id="users"><div class="scene">${scene('三島','down',l[0]?.train||0)}</div><div class="wrap">
 <h1>${l.length?'だれが うんてんする？':'しんかんせん えいご'}</h1>${l.length?'':'<p style="text-align:center;margin-bottom:18px">えいごを おぼえて、にほんじゅうを しんかんせんで はしろう！</p>'}
 <div class="kids">${l.map(k=>`<button class="kid" data-a="pick" data-v="${esc(k.id)}">${mini(k.train)}<b>${esc(k.name)}</b><span>ぜんぶで ${total(k)}えき クリア</span></button>`).join('')}
 <button class="kid add" data-a="new"><b>＋</b>うんてんしを ふやす</button></div>
 <div class="foot"><button class="pl hold" data-h="parent">おうちのかた（ながおし）</button></div></div></main>`},
form(){ const f=S.form,k=f.edit?K():null; return`<main id="form" class="wrap"><form id="f"><h1>${f.edit?'へんこうする':'あたらしい うんてんし'}</h1>
 <label for="nm">なまえ<input id="nm" maxlength="10" autocomplete="off" required value="${esc(f.name)}" placeholder="ひらがなで いれてね"></label>
 <div>すきな しんかんせん<div class="trs" style="margin-top:6px">${TR.map((t,i)=>{const ok=canRide(k,i);return`<button type="button" data-a="tr" data-v="${i}" class="${f.train==i?'on':''}" aria-pressed="${f.train==i}" ${ok?'':'disabled'}>${mini(i)}${ok?t.n:t.by?`${MD(t.by).n}を ぜんぶ クリアで のれるよ`:`${t.need}えき クリアで のれるよ`}</button>`}).join('')}</div></div>
 <div class="row"><button type="button" class="pl" data-a="cancel">やめる</button><button class="go">きめた！</button></div></form></main>`},
lines(){ const k=K(); return`<main id="lines"><div class="lh"><button class="pl" data-a="users">${ic('bk')}${esc(k.name)}</button><button class="pl" data-a="edit">しゃりょうを かえる</button></div>
 ${LINES.map((l,i)=>{const o=isOpen(k,i),ms=inLine(i),p=i&&!o?inLine(i-1):[],left=p.reduce((a,m)=>a+2*len(m)-both(k,m),0);
 return`<section class="ln ${o?'':'lk'}" style="--lc:${l.c}"><h2>${l.n}<small>${l.t}</small></h2>${o?'':`<p>${ic('lock')}${isOpen(k,i-1)?`${LINES[i-1].n}を あと ${left}えきで はしれるよ`:'まえの ろせんを クリアすると はしれるよ'}</p>`}
 <div class="ms">${ms.map(m=>`<button data-a="mode" data-v="${m.id}" class="${m.id==lastMode(k)?'on':''}" ${o?'':'disabled'}>${mini(trOf(k,m),'t')}<b>${m.n}</b><span class="nw">${len(m)}えき</span> <span class="nw">1えき ${m.per}もん</span>${o?bar(at(k,m,'down')/len(m),l.c)+bar(at(k,m,'up')/len(m),'var(--up)'):''}${full(k,m)?'ぜんぶ クリア！':''}</button>`).join('')}</div></section>`}).join('')}</main>`},
home(){ const k=K(),m=M(),d=S.dir,N=len(m),n=at(k,m,d),end=n>=N, tr=trOf(k,m);
 const nodes=[...Array(N+1).keys()].map(i=>{const e=d=='down'?N-i:i,s=got(k,m,d,e-1),done=e<=n,next=e==n+1,nm=stn(m,d,e)[0]; // 右=東京側
  return`<button class="${done?'done':next?'next':'lock'} ${e==n?'here':''} ${d}" ${e==0||e>n+1?'disabled':''} data-a="go" data-v="${e-1}" aria-label="${nm}${done&&e?' クリアずみ':next?' つぎの えき':''}"><i></i>${e==n?mini(tr,'t'):''}<span>${nm}</span>${e&&done?stars(s):''}</button>`}).join('');
 return`<main id="home" style="${col()};display:flex;flex-direction:column"><div class="scene">${scene(m.st[idx(m,d,n)],d,tr)}<div class="over"><button class="pl" data-a="users">${ic('bk')}${esc(k.name)}</button><button class="pl" data-a="lines">${m.n}　かえる</button></div></div>
 <div class="dirs">${['down','up'].map(x=>`<button class="${x} ${d==x?'on':''}" data-a="dir" data-v="${x}" aria-pressed="${d==x}"><b>${x=='down'?'くだり':'のぼり'}</b>${kindOf(m,x)}</button>`).join('')}</div>
 <div class="map" id="map" tabindex="0" aria-label="ろせんず">${nodes}</div>
 <div class="dep">${end?`<p style="margin-bottom:8px">${stn(m,d,N)[0]}に とうちゃく！ ぜんぶ クリア！</p><div class="row"><button class="pl" data-a="go" data-v="${[...Array(N).keys()].sort((a,b)=>got(k,m,d,a)-got(k,m,d,b))[0]}">もういちど れんしゅう</button><button class="go" data-a="lines">ほかの でんしゃ</button></div>`
 :`<p style="margin-bottom:8px">つぎは ${stn(m,d,n+1)[0]}（${themeOf(m,n).t}）</p><button class="go" data-a="go" data-v="${n}">しゅっぱつ！</button>`}</div></main>`},
play(){ const p=S.play,m=M(),lv=LN().lv,w=it(),L=p.phase=='learn'?p.it.length*2:p.phase=='quiz'?p.it.length+p.q.length:p.q.length,pc=((p.phase=='quiz'?p.it.length:0)+p.i)/L*100;
 const pic=`<div class="pic ${lv?'sp':''}" aria-hidden="true">${w.pic}</div>`, en=`<b class="${lv?'st':'big'} en" lang="en">${w.en}</b>`;
 const mic=micOff||p.ok?'':`<button class="mic ${rec?'on':''}" data-a="mic" aria-label="マイクを おして はなす">${ic('mic')}</button>`;
 const help=`<div class="row"><button class="pl" data-a="hear" ${p.ok?'disabled':''}>${ic('spk')}もういちど きく</button>${(micOff||p.tries>=3)&&!p.ok?`<button class="pl hold" data-h="adult">おうちのかたが 合格に する（ながおし）</button>`:''}</div>
  ${micOff?'<p style="font-size:14px;max-width:34em">このがめんでは マイクの じどうはんていが つかえません。おうちのかたが きいて はんてい してください。</p>':''}`;
 let b;
 if(p.phase=='learn')b=`<p class="msg">きいて おぼえよう</p><div class="tk">${pic}${en}<span class="sm">${w.ja}</span></div><div class="row"><button class="pl" data-a="hear">${ic('spk')}もういちど</button><button class="go" data-a="nextw">つぎ</button></div>`;
 else if(p.phase=='quiz')b=`<div class="tk">${pic}<b class="big">${w.ja}</b><span class="sm">は えいごで どれ？</span></div>
  <div class="ch">${p.opts.map(o=>`<button class="en ${p.ok&&o==p.q[p.i]?'ok':p.bad.includes(o)?'no':p.sel==o?'on':''}" lang="en" data-a="sel" data-v="${o}" ${p.ok||p.bad.includes(o)?'disabled':''}>${ic('spk')}${p.it[o].en}</button>`).join('')}</div>
  <p class="msg" aria-live="polite">${p.msg||'おして きいて みよう'}</p><button class="go" data-a="dec" ${p.sel==null||p.ok?'disabled':''}>これに する！</button>`;
 else if(p.phase=='talk'){ const jp=lv==1||p.hint||p.step, tx=lv<3||p.hint||p.step;
  b=`<div class="talk">${face(m.st.length+S.stage+p.q[p.i])}<div class="bub">${tx?`<b class="en" lang="en">${w.q}</b>`:'<b>よく きいて みよう</b>'}${jp?`<span>${w.qj}</span>`:''}<div class="row"><button class="pl" data-a="hearq">${ic('spk')}きく</button>${jp?'':'<button class="pl" data-a="hint">ヒント</button>'}</div></div></div>`
  +(p.step?`<div class="tk">${en}<span class="sm">${w.ja}</span></div><p class="msg" aria-live="polite">${p.msg||'せいかい！ こえに だして こたえよう'}</p>${mic}${help}`
  :`<p class="msg" aria-live="polite">${p.msg||'なんて こたえる？'}</p><div class="ch v">${p.opts.map(o=>`<button class="en ${p.bad.includes(o)?'no':p.sel==o?'on':''}" lang="en" data-a="sel" data-v="${o}" ${p.bad.includes(o)?'disabled':''}>${ic('spk')}<span>${p.it[o].en}${jp?`<small lang="ja">${p.it[o].ja}</small>`:''}</span></button>`).join('')}</div><button class="go" data-a="dec" ${p.sel==null?'disabled':''}>こう こたえる！</button>`) }
 else b=`<div class="tk">${pic}${en}<span class="sm">${w.ja}</span></div><p class="msg" aria-live="polite">${p.msg||(micOff?'まねして いって みよう':'きいたら マイクを おして いってね')}</p>${mic}${help}`;
 return`<main id="play" style="${col()};display:flex;flex-direction:column"><div class="top"><button class="bk" data-a="home" aria-label="もどる">${ic('bk')}</button><div class="rail" role="progressbar" aria-label="すすみぐあい" aria-valuenow="${Math.round(pc)}">${mini(trOf(K(),m),'flip').replace('<svg',`<svg style="left:${pc}%"`)}</div></div><div class="stage">${b}</div></main>`},
ride(){ const r=S.ride,m=M(),d=S.dir,e=S.stage+1,s=stn(m,d,e),k=K(),i=idx(m,d,e),w=ST[m.st[i+1]],o=ST[m.st[i-1]]; // 左=下り側
 return`<main id="ride" style="${col()};display:flex;flex-direction:column"><div class="scene">${scene(m.st[i],d,trOf(k,m),!r.stop)}</div><div class="info">${r.stop?`<div class="sign"><b>${s[0]}</b><small>${m.st[i]}　${s[1]}</small><div><span>${w?'◀ '+w[0]:''}</span><span>${o?o[0]+' ▶':''}</span></div></div>
 ${stars(r.stars)}<p>${s[3]}</p>${(r.news||[]).map(x=>`<p class="new">${x}</p>`).join('<br>')}
 <div class="row" style="margin-top:14px"><button class="pl" data-a="home">ちずを みる</button>${r.line?`<button class="go" data-a="lines">あたらしい ろせんへ</button>`:e<len(m)?`<button class="go" data-a="go" data-v="${e}">つぎの えきへ</button>`:`<button class="go" data-a="lines">ほかの でんしゃ</button>`}</div>`
 :`<h1>ごうかく！</h1><div class="led" id="led" aria-live="polite"></div><button class="pl" data-a="skip">アナウンスを とばす</button>`}</div></main>`},
rest(){ const k=K(),on=resting(),m=M();return`<main id="rest" style="${col()};display:flex;flex-direction:column"><div class="scene">${scene(m.st[0],S.dir||'down',trOf(k,m))}</div><div class="info">${on?`<h1>きゅうけい ちゅう</h1><p>しんかんせんも おやすみ。とおくを みたり、おみずを のんだり しよう。</p><p class="left">あと <b id="left">${mmss()}</b></p><div class="bar"><i id="rb" style="width:${100-(R.u-Date.now())/REST*100}%;background:var(--yel)"></i></div><button class="pl hold" data-h="endrest">おうちのかたが きゅうけいを おわらせる（ながおし）</button>`
 :`<h1>しゅっぱつ できるよ！</h1><p>しっかり やすめたね。</p><button class="go" data-a="resume">つづきから</button>`}</div></main>`},
parent(){ return`<main id="parent" class="wrap"><div class="row" style="justify-content:space-between"><h1>おうちのかたへ</h1><button class="pl" data-a="users">${ic('bk')}もどる</button></div>
 ${list().map(k=>{const ms=Object.entries(k.miss).sort((a,b)=>b[1]-a[1]).slice(0,8),id=esc(k.id);return`<section class="pc"><div class="row" style="justify-content:space-between"><h2>${esc(k.name)}</h2>${S.del==k.id?`<span class="row"><span class="red">記録もすべて消えます</span><button class="pl red" data-a="delok" data-v="${id}">削除する</button><button class="pl" data-a="delno">やめる</button></span>`:`<button class="pl red" data-a="del" data-v="${id}">削除</button>`}</div>
 <div class="two">${LINES.map((l,i)=>{const a=inLine(i).reduce((x,m)=>x+both(k,m),0),n=inLine(i).reduce((x,m)=>x+2*len(m),0),free=i==0||lineDone(k,i-1);return`<div class="lr"><span>${l.k}</span><span>${a} / ${n}駅</span>${bar(a/n,l.c)}${free?'':`<label class="ck" for="op${i}${id}"><input type="checkbox" id="op${i}${id}" data-op="${i}" data-k="${id}" ${k.open?.[i]?'checked':''}>クリア前でも遊べるようにする</label>`}</div>`}).join('')}</div>
 <label for="lv${id}">発音の判定<select id="lv${id}" data-lv="${id}">${[['easy','やさしい（近ければ合格）'],['normal','ふつう'],['strict','きびしい（正しく聞き取れたら合格）']].map(([v,t])=>`<option value="${v}" ${k.level==v?'selected':''}>${t}</option>`).join('')}</select></label>
 <div>${ms.length?'まちがえやすいことば: '+ms.map(([w,n])=>`<span class="en" lang="en">${esc(w)}</span>（${Number(n)}回）`).join('、'):'まちがえたことばはまだありません'}</div></section>`}).join('')}
 <section class="pc"><h2>べつの端末へのひきつぎ</h2><p>今の端末で「コードをコピー」を押し、別の端末のこの画面に貼り付けて「読みこむ」を押します。両方の端末に記録があるときは、進んでいるほうが残ります。</p>
 <label for="cd">ひきつぎコード<textarea id="cd" rows="3" autocomplete="off" spellcheck="false"></textarea></label><div class="row"><button class="pl" data-a="copy">コードをコピー</button><button class="pl" data-a="load">読みこむ</button></div><p id="cm" aria-live="polite"></p></section>
 <section class="pc"><h2>つかいかた</h2><p>東海道・山陽新幹線は英単語です。下りは単語を選び、上りは声に出します。のぞみ、ひかり、こだまの順に、止まる駅と問題が増えます。</p><p>ひとつの路線の列車をすべて、上りも下りもクリアすると、次の路線が開きます。順番は、山陽・九州（簡単な英会話）、東北（標準的な英会話）、上越・北陸（応用英会話）です。この3路線は、下りが文を声に出す練習、上りが相手の質問に答える英会話です。</p><p>5分遊ぶと、10分の休憩に入ります。問題の途中では止まらず、答え終わったところで休憩になり、終わると続きから再開できます。時間は端末ごとに数えるので、名前を変えても休憩は続きます。休憩の画面のボタンを長押しすると、早く終わらせられます。</p><p>駅は実際の列車の代表的な停車駅です。停車駅は列車や時期によって変わります。車内アナウンスの乗り換え案内は2026年12月時点の主な路線で、実際の旅行の案内には使わないでください。</p><p>発音の判定はブラウザの音声認識を使います。音声は、お使いのブラウザの提供元に送られて文字になる場合があります。このアプリは録音を保存しません。</p><p>判定は、その単語や文に聞こえたかどうかで決まります。小さな子の声は、正しく言えていても聞き取られないことがあります。その場合は判定を「やさしい」にするか、3回目以降に出る「合格にする」を長押ししてください。</p><p>${db?'記録はあなたのアカウントに保存され、同じアカウントで開いた別の端末でも続きから遊べます。':'記録はこの端末のブラウザに保存されています。'}</p><claude-share></claude-share></section></main>`}
};
const SKEY=KEY+'-screen', valid=s=>s&&s.v==2&&V[s.view];
const persist=()=>{try{sessionStorage[SKEY]=JSON.stringify({at:Date.now(),S})}catch{}};
function render(){ if(!['users','parent'].includes(S.view)&&!(S.view=='form'&&!S.form.edit)&&(!K()||K().deleted))S={v:2,view:'users'};
 if(resting()&&PV.includes(S.view)){S.back=S.view;S.view='rest'}
 document.body.classList.toggle('warn',PV.includes(S.view)&&R.p>=PLAY-6e4);
 $('#app').innerHTML=V[S.view](); persist();
 if(S.view=='home'){const m=$('#map'),h=m.querySelector('.here');if(h)m.scrollLeft=h.offsetLeft-m.offsetLeft-m.clientWidth/2+h.offsetWidth/2} }
const go=(v,x={})=>{tk++;quit?.();quit=null;hush();S={...S,view:v,...x};if(due()&&(v=='home'||v=='lines'))return rest();render();scrollTo(0,0)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const later=(f,ms)=>{const t=tk;setTimeout(()=>t==tk&&f(),ms)};
const sayE=t=>say(t,'en',[.75,.8,.88,.95][LN().lv]);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function ask(){ if(due())return rest(); const p=S.play,c=p.q[p.i];Object.assign(p,{sel:null,bad:[],ok:0,msg:'',tries:0,step:0,hint:0});
 if(p.phase=='quiz'||p.phase=='talk')p.opts=shuf([c,...shuf(p.it.map((_,i)=>i).filter(i=>i!=c)).slice(0,2)]);
 tk++;render(); later(()=>p.phase=='quiz'?say(yomi(it().ja)+'は、どれ？','ja'):sayE(p.phase=='talk'?it().q:it().en),350) }
function start(n){ const m=M(),w=items(m,n),q=shuf(w.map((_,i)=>i)),phase=m.l?(S.dir=='up'?'talk':'speak'):(S.dir=='up'?'speak':'learn');
 go('play',{stage:n,play:{phase,i:0,it:w,opts:[],bad:[],tries:0,q:phase=='learn'?w.map((_,i)=>i):q,miss:[]}});ask() }
function miss(){const p=S.play,c=p.q[p.i];if(!p.miss.includes(c)){p.miss.push(c);const k=K(),e=it().en;k.miss[e]=(k.miss[e]||0)+1;save(k);return true}}
function pass(){ const p=S.play;p.ok=1;p.msg='せいかい！';good();render();if(p.phase=='quiz')later(()=>sayE(it().en),350);
 later(()=>{if(++p.i<p.q.length)ask();else clear()},1900) }
function clear(){ const k=K(),m=M(),n=S.play.miss.length,s=n==0?3:n==1?2:1,ride=TR.map((_,i)=>canRide(k,i)),op=LINES.map((_,i)=>isOpen(k,i));
 put(k,m,S.dir,S.stage,Math.max(got(k,m,S.dir,S.stage),s));save(k);
 const nl=LINES.findIndex((_,i)=>!op[i]&&isOpen(k,i)), news=[...TR.flatMap((t,i)=>!ride[i]&&canRide(k,i)?[`${t.n}を えらべるように なったよ！`]:[]),...(nl>0?[`${LINES[nl].n}が はしれるように なったよ！`]:[])];
 go('ride',{play:null,ride:{stars:s,news,line:nl>0}});arrive() }
/* 車内アナウンス: [画面の文, 読み上げる文(文字か [文,言語] の配列), 言語]
   言い回しは実際の自動放送の型にならう。0,1=JR東海・西日本・九州、2,3=JR東日本 */
const andEn=a=>a.length<2?a[0]:a.length==2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1];
function announce(){ const m=M(),d=S.dir,e=S.stage+1,N=len(m),nm=i=>m.st[idx(m,d,i)],s=stn(m,d,e),t=stn(m,d,N),last=e==N,sy=eki(nm(e)),ty=eki(nm(N)),east=m.l>1, o=[];
 const ja=(a,b)=>o.push([a,b,'ja']), en=(a,b)=>o.push([a,b,'en']);
 if(e==1){ ja('きょうも しんかんせんを ごりようくださいまして、ありがとうございます。','今日も、新幹線をご利用くださいまして、ありがとうございます。');
  ja(`この でんしゃは、${m.n}ごう、${t[0]}ゆきです。`,`この電車は、${yomi(m.n)}号、${ty}行きです。`);
  const mid=[...Array(N-1).keys()].map(i=>i+1);
  if(EACH.includes(m.id))ja(`${t[0]}まで、かくえきに とまります。`,`終点、${ty}まで、各駅に止まります。`);
  else if(mid.length<10)ja(`とちゅうの ていしゃえきは、${mid.map(i=>stn(m,d,i)[0]).join('、')}です。`,`途中の停車駅は、${mid.map(i=>eki(nm(i))).join('、')}です。`);
  en(`Ladies and gentlemen, welcome to the Shinkansen. This is the ${m.e} superexpress bound for ${t[1]}.`) }
 ja(`つぎは、${last?'しゅうてん、':''}${s[0]}に とまります。`,`次は、${last?'終点、':''}${sy}に、止まります。`); en(`The next stop is ${s[1]}.`);
 ja(`まもなく、${last?'しゅうてん、':''}${s[0]}です。`,`まもなく、${last?'終点、':''}${sy}です。`);
 const w=norikae(nm(e),m), w3=w.slice(0,3), more=w.length>3;
 if(w.length)ja(`${w.map(x=>x.ja).join('、')}は、おのりかえです。`,`${w.map(x=>x.y).join('、')}は、お乗り換えです。`);
 ja('おおりの かたは、おわすれものの ないよう、おしたくください。','お降りの方は、お忘れ物のないよう、お支度ください。');
 if(last)ja('きょうも しんかんせんを ごりようくださいまして、ありがとうございました。','今日も、新幹線をご利用くださいまして、ありがとうございました。');
 en(last?`Ladies and gentlemen, we will soon arrive at ${s[1]}, our final stop.`:east?`We will soon be arriving at ${s[1]}.`:`Ladies and gentlemen, we will soon make a brief stop at ${s[1]}.`);
 if(w.length){ const nmE=w3.map(x=>'the '+x.en.replace('=','').replace('|',' ').trim()), all=[...nmE,...(more?['other lines']:[])], pre=east?'Please change here for ':'Passengers changing to ', post=east?'.':`, please transfer here at ${s[1]}.`;
  // 路線名だけ日本語の声で読む
  const say3=[[pre,'en']]; w3.forEach((x,i)=>{const[p,q]=x.en.split('|');if(x.en[0]=='=')say3.push(['the '+x.en.slice(1),'en']);else{say3.push([i==w3.length-1&&!more&&i?'and the':'the','en'],[x.y.replace(/(新幹線|線|鉄道|電鉄|モノレール|ライトレール)$/,'').replace(/^(地下鉄|特急)/,''),'ja']);if(q)say3.push([q+(i<w3.length-1||more||!east?',':'.'),'en'])}});
  if(more)say3.push(['and other lines','en']); if(!east)say3.push(...segs(post.slice(2)));
  const join=[];for(const[x,g]of say3){const l=join[join.length-1];if(l&&l[1]==g)l[0]=l[0].trim()+' '+x;else join.push([x,g])}
  en(pre+andEn(all)+post,join) }
 if(last)en('Thank you for traveling with us, and we look forward to serving you again.');
 return o }
async function arrive(){ const t=tk; melody(); await wait(1700);
 for(const[show,read,l]of announce()){ if(t!=tk)return; const el=$('#led');if(el){el.textContent=show;el.lang=l;el.classList.toggle('lg',show.length>46)} await Promise.all([say(read||show,l,l=='en'?.88:1),wait(2600)]); await wait(300) }
 if(t==tk)stopTrain() }
const stopTrain=()=>{tk++;hush();S.ride.stop=Date.now();good();render()};
const A={ users:()=>go('users',{del:null}), lines:()=>go('lines',{play:null}), new:()=>go('form',{form:{name:'',train:0}}), edit:()=>go('form',{form:{name:K().name,train:K().train,edit:1}}),
 cancel:()=>go(S.form.edit?'lines':'users'), tr:v=>{S.form.name=$('#nm').value;S.form.train=+v;render()},
 pick:v=>{let m=lastMode(kids[v]);if(!isOpen(kids[v],MD(m).l))m='nozomi';go('home',{kid:v,mode:m,dir:S.dir||'down'})},
 mode:v=>{const k=K();if(!isOpen(k,MD(v).l))return;if(k.last!=v){k.last=v;save(k)}go('home',{mode:v,dir:at(k,MD(v),'down')==len(MD(v))?'up':'down'})},
 dir:v=>go('home',{dir:v}), home:()=>go('home',{play:null}), go:v=>start(+v), skip:()=>stopTrain(), resume:()=>{if(!resting())resume()},
 hear:()=>{if(rec){quit?.();render()}sayE(it().en)}, hearq:()=>{if(rec){quit?.();render()}sayE(it().q)}, hint:()=>{S.play.hint=1;render()},
 nextw:()=>{const p=S.play;if(++p.i>=p.q.length){p.phase='quiz';p.i=0;p.q=shuf(p.q)}ask()},
 sel:v=>{S.play.sel=+v;S.play.msg='';render();sayE(S.play.it[v].en)},
 dec:()=>{const p=S.play;if(p.sel==p.q[p.i]){if(p.phase=='quiz')return pass();p.step=1;p.msg='';good();render();return}
  if(miss()&&p.phase=='quiz')p.q.push(p.q[p.i]);p.bad.push(p.sel);p.sel=null;p.msg='おしい！ もういちど えらんでね';bad();render()},
 mic:()=>{ if(rec){quit?.();S.play.msg='';return render()} const t=tk,p=S.play;p.msg='どうぞ！ いって みよう';
  listen(it().en,K().level,M().l>0,(r,h)=>{ if(t!=tk)return; if(r=='ok')return pass();
   if(r=='off'){micOff=true;p.msg='';return render()}
   if(r=='net')p.msg='いま はんてい できなかったよ。もういちど',p.tries++;
   else if(r=='none')p.msg='きこえなかったよ。もういちど',p.tries++;
   else{p.tries++;miss();bad();p.msg=`「${esc(h)}」って きこえたよ。もういちど！`;later(()=>rec||sayE(it().en),700)} render() });
  if(rec)render() },
 copy:async()=>{const t=$('#cd');t.value=code();t.select();let ok=0;try{await navigator.clipboard.writeText(t.value);ok=1}catch{try{ok=document.execCommand('copy')}catch{}}$('#cm').textContent=ok?'コピーしました。':'コードを表示しました。長押しなどでコピーしてください。'},
 load:()=>{const n=load($('#cd').value);if(n)render();$('#cm').textContent=n?`${n}人分の記録を読みこみました。`:'コードを読みこめませんでした。全体を貼り付けたか確かめてください。'},
 del:v=>{S.del=v;render()}, delno:()=>{S.del=null;render()}, delok:v=>{kids[v]={id:v,deleted:true,t:Date.now()};local();push(v);S.del=null;list().length?render():go('users')} };
const H={endrest:()=>resume(), parent:()=>go('parent',{del:null}), adult:()=>{quit?.();pass()}};
document.addEventListener('click',e=>{const h=e.target.closest('[data-h]');if(h){if(e.detail===0)H[h.dataset.h]();return}
 const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v)});
for(const x of['pointerdown','keydown','scroll'])document.addEventListener(x,()=>touched=Date.now(),true);
let ht;const un=()=>{clearTimeout(ht);document.querySelectorAll('.hold.on').forEach(x=>x.classList.remove('on'))};
document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]');if(h){h.classList.add('on');ht=setTimeout(()=>{un();H[h.dataset.h]()},950)}});
for(const x of['pointerup','pointercancel'])document.addEventListener(x,un);
document.addEventListener('contextmenu',e=>e.target.closest('.hold')&&e.preventDefault());
document.addEventListener('input',e=>{if(e.target.id=='nm'){S.form.name=e.target.value;persist()}});
document.addEventListener('change',e=>{const d=e.target.dataset||{};if(d.lv){kids[d.lv].level=e.target.value;save(kids[d.lv])}
 if(d.op){const k=kids[d.k];k.open={...k.open,[d.op]:e.target.checked?1:0};save(k)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=S.form,name=$('#nm').value.trim();if(!name)return;
 if(f.edit){const k=K();k.name=name;k.train=f.train;save(k);go('lines')}
 else{const id='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);kids[id]={id,name,train:f.train,level:'normal',last:'nozomi',down:{},up:{},pr:{},miss:{}};save(kids[id]);go('home',{kid:id,mode:'nozomi',dir:'down',form:null})}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){quit?.();hush();if(S.view=='play')render()}else sync()});

/* ---------- 起動 ---------- */
function boot(d){ let s=d&&d.S; if(!valid(s)){s=null;try{const o=JSON.parse(sessionStorage[SKEY]||'null');if(o&&Date.now()-o.at<18e5)s=o.S}catch{}}
 if(valid(s))S=s; render();
 if(S.view=='ride'&&!S.ride.stop)arrive();
 if(S.view=='play'&&S.play.ok){S.play.ok=0;S.play.msg='';render()} }
setInterval(tick,1000);
const hot=window.claude?.hot; hot?.snapshot?.(()=>({S}));
hot?.ready?hot.ready(boot):boot(hot?.data);
if('speechSynthesis' in window)speechSynthesis.getVoices();
(async()=>{ const c=window.claude;if(!c?.use)return; c.use('tts').then(t=>tts=t).catch(()=>{});
 try{const[d,u]=await Promise.all([c.use('db'),c.use('user')]);if(!d||!u)return;uid=await u.id();if(!uid)return;db=d;sync()}catch{} })();
window.__t={segs,eki,announce,code,load,judgeW,judgeS,items,merge};
}
