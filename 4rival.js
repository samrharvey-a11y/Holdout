/* ================= the camp next door =================
   gs.r = what you know about them. A computer runs them, or a friend does from their own full game (live).
   trust runs from 0 to 100. st = their stores, did = what you've done today, held = your people they've caught, offer = what they'd like to swap */
const NEAR=[{n:'Ridgeway',lead:'Marla',t:56,d:'Farmers, mostly. Marla remembers every kindness and every slight.'},{n:'Low Mill',lead:'Old Tam',t:46,d:'Careful people behind a good wall. Old Tam trades fairly and trusts slowly.'},{n:'Crow Hill',lead:'Viv',t:34,d:'They\'ve had a hard year. Viv will do whatever keeps her people fed.'}];
const newNear=()=>{const w=pickR(NEAR);return{n:w.n,lead:w.lead,d:w.d,trust:w.t,ppl:6,guard:5,st:{wood:60,stone:45,food:50,scrap:20,ore:0,iron:4,fuel:3},did:{},offer:null,out:null,held:[],news:'They\'ve seen your smoke, and you\'ve seen theirs.',gone:'',pact:0,live:0,day:1}};
const rSite=()=>zones.find(q=>q.k=='rival'),near=()=>gs.r&&!gs.r.gone&&gs.r;
const rSide=()=>{const q=rSite();if(!q)return'north';const x=q.x-C,z=q.z-C;return Math.abs(x)>Math.abs(z)?x>0?'east':'west':z>0?'south':'north'};
const mood1=r=>r.trust>=75?'They think of you as friends':r.trust>=55?'They like you':r.trust>=35?'They\'re wary of you':r.trust>=15?'They don\'t trust you':'They hate you';
const trust=n=>{const r=gs.r;if(r)r.trust=clamp(r.trust+n,0,100)};
/* friends next door make your own nights easier */
const rivalF=()=>gs.r?(gs.r.help==day?.75:1)*(gs.r.pact?.75:1):1;
const guardUp=()=>Math.min(.85,.2+.1*ppl.filter(p=>p.nj=='patrol'&&!p.patient).length+.04*ppl.filter(p=>p.nj=='gunner'&&!p.patient).length+(dog?.15:0));
const rate1=()=>.85+gs.r.trust/400,rSwap=(g,t)=>Math.max(1,Math.floor(LOT[g]*VAL[g]*rate1()/VAL[t]));
const give=o=>{for(const k in o)res[k]+=o[k]},text=o=>Object.keys(o).map(k=>o[k]+' '+k).join(' and ')||'nothing';
function refugees(n){let c=0;while(c<n&&ppl.length<CAMP[camp].cap){look(recruit());c++}return c}
/* their fire goes out */
function rFall(how){const r=gs.r,q=rSite(),n=refugees(2);r.gone=how;r.ppl=0;r.offer=null;if(r.out){give(r.out.g);r.out=null}if(q){q.dead=1;q.m.visible=false}const back=r.held.length;for(const p of r.held)backP(p);r.held=[];return`The fire at ${r.n} has gone out. ${n?(n>1?'Two people':'One person')+' made it to your gate. ':'Nobody came. '}${back?'Your people walked home by themselves. ':''}`}
/* each morning: how their night went, then what they think of you */
function rDawn(){const r=gs.r;if(!r)return'';r.did={};r.warn=0;if(r.gone||r.live)return'';let t='';const d=T.zCount(day-1)*DIFF[lev].z*(r.lured?1.7:1)*(r.stood?.55:1),f=4+r.guard+r.ppl*1.2,lose=Math.random()<clamp((d/f-.55)*.95,0,.92)?Math.ceil(r.ppl*(d>f*1.5?.34:.17)):0;
 r.day=day;r.lured=0;r.stood=0;r.guard=Math.min(45,r.guard+1);r.ppl-=lose;const s=r.st;s.food+=Math.round(r.ppl*rnd(-.6,1));s.wood+=r.ppl*3;s.stone+=r.ppl*2;s.scrap+=r.ppl;s.iron+=day>5?2:0;s.fuel+=day>5?1:0;for(const k in s)s[k]=clamp(s[k],0,260);
 if(s.food<=0&&r.ppl>2)r.ppl--;if(!lose&&r.ppl<12&&Math.random()<.3)r.ppl++;
 if(r.ppl<2){t=rFall('fell');r.news='Nobody is left there.';return t}
 r.news=lose?`They lost ${lose} last night.`:'They had a quiet night.';if(r.trust!=50)r.trust+=r.trust<50?1:-1;if(r.pact){const k=pickR(['food','wood','scrap']),n=k=='scrap'?8:18;res[k]+=n;return`${r.n} sent ${n} ${k}. `}
 r.offer=null;const p=Math.random();
 if(r.trust>=62&&p<.6){if(p<.25){r.warn=day;r.news+=' Their lookouts have told you what\'s coming tonight.';t=`${r.n} sent word about tonight's attack. `}else if(p<.42){r.help=day;t=`${r.lead} is lending you fighters tonight, so the attack will be a quarter smaller. `}else{const k=pickR(['food','wood','stone']);const n=Math.min(20,s[k]);s[k]-=n;res[k]+=n;t=`${r.n} left ${n} ${k} at your gate. `}}
 else if(r.trust<32&&day>3&&p<.55){if(p<.2){const k=['food','wood','stone','scrap'].sort((a,b)=>res[b]-res[a])[0];if(Math.random()<guardUp()){trust(-2);t=`Your night watch chased off someone from ${r.n}, with a bag of your ${k}. `}else{const n=Math.round(res[k]*.18);res[k]-=n;s[k]+=n;t=n?`${n} ${k} went missing in the night. The footprints lead towards ${r.n}. `:''}}else if(p<.35){gs.ease*=1.3;t=`Somebody from ${r.n} laid a trail of food to your camp. Tonight's attack will be a third bigger. `}else{r.raid=30;t=`Fighters are gathering at ${r.n}. Expect them today. `}}
 else if(s.food<r.ppl*3&&r.trust>=25){r.offer={g:{food:20},t:{}};t=`${r.n} is hungry, and asks for 20 food. They can't pay. `}
 else if(p<.75&&r.trust>=25){const g=pickR(['food','wood','stone','scrap']),v=k=>k==g?0:s[k]*VAL[k],k=Object.keys(s).sort((a,b)=>v(b)-v(a))[0],n=Math.min(s[k],Math.max(1,Math.floor(LOT[g]*VAL[g]*(1+r.trust/500)/VAL[k])));if(n&&k!=g){r.offer={g:{[g]:LOT[g]},t:{[k]:n}};t=`${r.n} has offered a swap. `}}
 return t}
/* twice a second */
function rivalStep(){const r=gs.r;if(!r)return;if(r.live)r.up=net.far?1:0;/* guests can't see the link itself */if(r.live&&!net.far&&r.out){give(r.out.g);r.out=null}
 if(r.raid&&!night&&time>r.raid&&!r.gone){r.raid=0;const n=2+(day/3|0),q=rSite(),a=Math.atan2(q.z-C,q.x-C);for(let i=0;i<n;i++){const[x,z]=dry(C+Math.cos(a+rnd(-.2,.2))*(CAMP[camp].r+9),C+Math.sin(a+rnd(-.2,.2))*(CAMP[camp].r+9));addZ('rogue',x,z,{goal:'fire',soft:i%2==0})}flowDirty=true;say(`${n} fighters from ${r.n} are coming from the ${rSide()}!`,7);snd('bad')}}

/* ---- what you can do about them. Most things once a day ---- */
const SNEAK={steal:'steal from them',sabo:'break something'};
function caught(p,why){const r=gs.r;if(!ppl.includes(p))return;r.held.push(ofP(p));S.remove(p.g);ppl.splice(ppl.indexOf(p),1);trust(-20);say(`${p.name} was caught ${why}, and ${r.n} is keeping them. You can pay for their return.`,8);snd('bad')}
const fighters=()=>ppl.filter(p=>(p.dj=='patrol'||p.nj=='patrol')&&!p.down&&!p.patient);
/* why you can't do something right now, or nothing if you can */
function rNo(k,p){const r=near();if(!r)return'They\'re gone';if(r.live&&!r.up)return'You\'ve lost touch with them';if(r.did[k]&&k!='swap')return'Already done today';
 if(k=='swap')return r.did.swap>2?'Three swaps a day is enough':r.out?'They haven\'t answered yet':'';if(k=='guard')return fighters().length<2?'Needs 2 soldiers':r.pact?'You\'re one camp now':'';if(k=='lure')return res.food<15?'Needs 15 food':night?'Not in the dark':r.pact?'You\'re one camp now':'';
 if(k=='free')return!r.held.length?'Nobody is being held':res.food<30?'Needs 30 food':'';if(Object.hasOwn(SNEAK,k))return r.pact?'You\'re one camp now':night?'Not in the dark':p&&(p.down||p.patient||p.vip)?'They\'re not up to it':'';
 if(k=='raid')return r.live?'Not against a friend\'s camp':r.pact?'You\'re one camp now':night?'Not in the dark':fighters().length<4?'Needs 4 soldiers':'';if(k=='pact')return r.pact?'Already joined':r.live?r.mine?'Waiting for them to agree':'':r.trust<80?'They need to trust you more':day<6?'Too soon. Ask from day 6':'';return''}
const CMDR={
 gift(k){if(!Object.hasOwn(LOT,k)||res[k]<LOT[k])return;const r=gs.r;r.did.gift=1;res[k]-=LOT[k];if(r.live)toFar({f:'gift',g:{[k]:LOT[k]}});else{r.st[k]+=LOT[k];trust(4+LOT[k]*VAL[k]/3)}say(`You sent ${LOT[k]} ${k} to ${r.n}.`,5);snd('up')},
 swap(g,t){const r=gs.r;if(!Object.hasOwn(LOT,g)||!Object.hasOwn(LOT,t)||g==t||res[g]<LOT[g])return;const n=rSwap(g,t);if(r.live){r.did.swap=(r.did.swap||0)+1;res[g]-=LOT[g];r.out={g:{[g]:LOT[g]},t:{[t]:n}};toFar({f:'offer',...r.out});return say('Your offer is on its way.',4)}
  if(r.trust<20)return tell(P,r.lead+' won\'t deal with you.',5);if(r.st[t]<n)return tell(P,`They don't have ${n} ${t} to spare.`,5);r.did.swap=(r.did.swap||0)+1;res[g]-=LOT[g];r.st[g]+=LOT[g];r.st[t]-=n;res[t]+=n;trust(2);snd('build')},
 yes(){const r=gs.r,o=r.offer;if(!o||!can(o.g))return;r.offer=null;pay(o.g);give(o.t);snd('up');if(r.live)return toFar({f:'yes'});for(const k in o.g)r.st[k]+=o.g[k];for(const k in o.t)r.st[k]-=o.t[k];trust(Object.keys(o.t).length?4:16);say(Object.keys(o.t).length?'Done. Both camps are better off.':r.lead+' won\'t forget that.',5)},
 no(){const r=gs.r,o=r.offer;if(!o)return;r.offer=null;if(r.live)return toFar({f:'no'});if(!Object.keys(o.t).length){trust(-8);say(r.n+' will go hungry tonight.',5)}},
 back(){if(gs.r.out)toFar({f:'drop'})},
 guard(){const r=gs.r;r.did.guard=1;gs.ease*=1.15;if(r.live)toFar({f:'stood'});else{r.stood=1;trust(14)}say(`Two soldiers will stand watch at ${r.n} tonight. Your own attack will feel a little bigger.`,6);snd('up')},
 lure(){const r=gs.r;r.did.lure=1;res.food-=15;gs.ease*=.6;if(r.live)toFar({f:'lure'});else{r.lured=1;if(Math.random()<.6){trust(-28);say(`The horde will go to ${r.n} tonight. Somebody there saw you do it.`,7);return}}say(`A trail of food leads to ${r.n}. The horde will follow it tonight.`,6);snd('howl')},
 free(){const r=gs.r;res.food-=30;if(r.live)toFar({f:'gift',g:{food:30}});else{r.st.food+=30;trust(5)}const n=r.held.map(p=>p.name);for(const p of r.held)backP(p);r.held=[];say(n.join(' and ')+(n.length>1?' are':' is')+' home.',6);snd('up')},
 steal(p){sneak('steal',p)},sabo(p){sneak('sabo',p)},
 raid(){const r=gs.r,f=fighters(),pow=f.reduce((s,p)=>s+3+2*lvl(p,'patrol'),0),d=r.guard*.6+r.ppl;r.did.raid=1;if(Math.random()<clamp(pow/(pow+d)*1.25,.05,.92)){const o={};for(const k in r.st)if(o[k]=Math.floor(r.st[k]*.6),!o[k])delete o[k];give(o);rFall('taken');for(const p of ppl)cheer(p,-20);say(`${r.n} is yours. You took ${text(o)}. Nobody is celebrating.`,10);snd('bad')}
  else{trust(-100);r.guard=Math.max(2,r.guard-4);const l=f.sort(()=>Math.random()-.5).slice(0,Math.min(2,f.length-1));for(const p of l)mourn(p);say(`They were ready for you. ${l.map(p=>p.name).join(' and ')} didn't come back.`,9)}},
 pact(){const r=gs.r;if(r.live){r.mine=1;toFar({f:'pact'});if(!r.wants)return say('You\'ve asked to join your camps together. They need to agree.',6)}pactDone()}};
function rivalDo(k,a,b){if(gs.gm!='rival'||!Object.hasOwn(CMDR,k)||over)return;if(!['yes','no','back'].includes(k)&&rNo(k,a&&a.nid?a:null)||!near())return;if(Object.hasOwn(SNEAK,k)&&!ppl.includes(a))return;CMDR[k](a,b)}
function pactDone(){const r=gs.r;r.pact=1;r.offer=null;for(const p of r.held)backP(p);r.held=[];won=true;for(const p of ppl)cheer(p,25);end(true,'One camp',`On day ${day} the gates between you and ${r.n} were taken off their hinges. ${ppl.length+r.ppl} people, two fires, one long table. ${gs.dead.length?'You remember '+gs.dead.map(d=>d.n).slice(-10).join(', ')+'. ':''}You can carry on together, and share the nights between you.`)}
function sneak(k,p){const r=gs.r;r.did[k]=1;if(r.live){r.who=p.nid;return toFar({f:'try',k,n:p.name})}
 const ok=Math.random()<clamp(.8-r.guard*.012+(p.trait=='quick'?.08:0)+.05*lvl(p,'scout'),.25,.92);if(!ok)return caught(p,k=='steal'?'in their stores':'behind their wall');
 if(k=='sabo'){r.guard=Math.max(2,r.guard-7);trust(-4);return say(`${p.name} cut through their wall and got away. ${r.n} will have a bad night.`,6)}
 const l=['food','wood','stone','scrap','iron','fuel'].sort((a,b)=>r.st[b]*VAL[b]-r.st[a]*VAL[a]).slice(0,2),o={};for(const x of l){const n=Math.round(r.st[x]*.3);if(n){o[x]=n;r.st[x]-=n}}give(o);trust(-7);say(`${p.name} is back with ${text(o)}. ${r.n} will wonder where it went.`,6);snd('up')}

/* ---- a friend's camp next door. Each game runs by itself, and these messages go between the two hosts ---- */
const toFar=m=>{if(net.far&&net.far.open)net.far.send(JSON.stringify(m))};
const goods=(o,m=200)=>{const r={};if(o&&typeof o=='object')for(const k of RK)if(Number.isFinite(o[k])&&o[k]>0)r[k]=Math.min(m,Math.floor(o[k]));return r};
const farSum=()=>toFar({f:'sum',n:(net.name||P.name),day,ppl:ppl.length+bodies().length,food:res.food,guard:ppl.filter(p=>p.nj=='gunner'||p.nj=='patrol').length,night});
function farOpen(c){net.far=c;const h=gs.r?gs.r.held:[],q=rSite();if(gs.r&&gs.r.gone&&q){q.dead=0;q.m.visible=true}gs.r={...newNear(),held:h,live:1,up:1,pact:gs.r&&gs.r.live?gs.r.pact:0,n:'Next door',lead:'Your friend',d:'A real camp, run by a real person.',news:'You can see their fire from here.'};farSum();
 c.on('data',s=>{if(net.far!==c||typeof s!='string'||s.length>1000)return;let m;try{m=parse(s)}catch(e){return}if(m&&gs.r&&gs.r.live&&!over)fromFar(m)});
 c.on('close',()=>{if(net.far!==c)return;net.far=null;if(gs.r&&gs.r.live)gs.r.up=0,say('You\'ve lost touch with '+gs.r.n+'.',6);status('The link to the other camp has gone.')});status('Your camps are linked.');say('Another camp has lit its fire across the valley.',7);snd('up')}
function farShut(){const c=net.far;net.far=null;if(c)c.close()}
const FAR={
 sum(m,r){const n=clean(m.n)||'Your friend';r.n=n+'\'s camp';r.lead=n;for(const[a,b]of[['day','day'],['ppl','ppl'],['guard','guard'],['food','food']])if(Number.isFinite(m[a]))r[b]=clamp(Math.floor(m[a]),0,9999);r.dark=!!m.night},
 gift(m,r){const g=goods(m.g);give(g);say(`${r.n} sent you ${text(g)}.`,7);snd('up')},
 offer(m,r){const g=goods(m.g),t=goods(m.t);if(r.offer)return toFar({f:'no'});r.offer={g:t,t:g};say(`${r.n} has offered a swap.`,6);snd('up')},
 yes(m,r){const o=r.out;if(!o)return;r.out=null;give(o.t);say(`${r.n} took your offer. You got ${text(o.t)}.`,6);snd('up')},
 no(m,r){const o=r.out;if(!o)return;r.out=null;give(o.g);say(`${r.n} turned your offer down.`,5)},
 drop(m,r){if(r.offer){r.offer=null;toFar({f:'no'})}},
 stood(m,r){r.help=night?day+1:day;say(`${r.n} is sending fighters to stand with you ${night?'tomorrow':'tonight'}.`,7);snd('up')},
 lure(m,r){if(r.lureD==day)return;r.lureD=day;gs.ease*=1.35;if(Math.random()<.5)say(`Somebody from ${r.n} laid a trail of food to your camp. The next attack will be bigger.`,8);snd('howl')},
 /* the camp being robbed decides how it went */
 try(m,r){if(!Object.hasOwn(SNEAK,m.k)||r['t'+m.k]==day)return;r['t'+m.k]=day;const ok=Math.random()>guardUp();if(!ok){say(`Your people caught ${clean(m.n)} from ${r.n} trying to ${m.k=='steal'?'rob the stores':'break a stand'}.`,8);snd('bad');return toFar({f:'res',k:m.k})}
  if(m.k=='sabo'){const b=pickR(blds.filter(b=>armed(b)&&ready(b)))||pickR(blds.filter(ready));if(b&&b.t!='farm')hurtB(b,Math.max(0,Math.min(maxHp(b)*.6,b.hp-5)));say('Something has been broken in the night. It doesn\'t look like zombies.',7);return toFar({f:'res',k:m.k,ok:1})}
  const g={};for(const k of['food','wood','stone','scrap','iron','fuel'].sort((a,b)=>res[b]*VAL[b]-res[a]*VAL[a]).slice(0,2)){const n=Math.min(60,Math.round(res[k]*.2));if(n){g[k]=n;res[k]-=n}}say('Somebody has been in the stores. '+cap1(text(g))+' is missing.',7);snd('bad');toFar({f:'res',k:m.k,ok:1,g})},
 res(m,r){const p=ppl.find(p=>p.nid==r.who);if(!r.who)return;r.who=0;if(!m.ok)return p&&caught(p,m.k=='steal'?'in their stores':'behind their wall');const g=goods(m.g,60);give(g);say((p?p.name:'Your thief')+(m.k=='steal'?' is back with '+text(g)+'.':' broke something and got away.'),6);snd('up')},
 pact(m,r){r.wants=1;if(r.mine)return pactDone();say(`${r.n} wants to join your camps together. Open their page to agree.`,9);snd('up')},
 fell(m,r){say(rFall('fell'),10);snd('bad')}};
function fromFar(m){if(Object.hasOwn(FAR,m.f))FAR[m.f](m,gs.r)}
/* the other game has moved on to something else, or it's time to send news */
let farT=0;function farTick(){if(!net.far)return;if(gs.gm!='rival'||!gs.r||!gs.r.live)return farShut();const t=performance.now();if(t-farT>2000){farT=t;farSum()}}
/* only a camp that's sharing a room code can link */
function linkCamp(code){code=String(code).toUpperCase().replace(/[^A-Z]/g,'');if(!net.code||!net.peer)return status('Get a room code first.');if(code.length!=6||code==net.code)return status(code==net.code?'That\'s your own code.':'A room code is 6 letters.');if(net.far)return;status('Linking...');
 const c=net.peer.connect('holdout-'+code,{reliable:true,metadata:{build:BUILD,far:1}});let t=setTimeout(()=>{t=0;c.close();status('Nobody answered. Check the code, and that their game is open in Rival camps.')},12000);
 c.on('data',function first(s){if(!t||net.far===c)return;let m={};try{m=parse(s)}catch(e){}clearTimeout(t);t=0;if(m.no){c.close();return status({build:'You have different versions of the game. Both refresh the page.',mode:'They aren\'t playing Rival camps.',busy:'They\'re already linked to another camp.'}[m.no]||'They can\'t link right now.')}if(m.f=='hi')farOpen(c)})}
/* someone else's camp is calling */
function farCall(c,d){const no=d.build!=BUILD?'build':gs.gm!='rival'||over||!gs.r?'mode':net.far?'busy':'';if(no){c.send(JSON.stringify({no}));return setTimeout(()=>c.close(),1000)}c.send(JSON.stringify({f:'hi'}));farOpen(c)}
