/* ================= Solo world: its screens ================= */
/* a picture of a weapon, or of one part on its own */
const wepPic=(h,l,x)=>`<svg class="wp" viewBox="${l?'0 0 100 40':h?'60 0 46 40':'48 0 26 40'}" aria-hidden="true">${l?PART.l[l].s:''}${x?PART.x[x].s:''}${h?PART.h[h].s:''}</svg>`;
const canLearn=()=>cnt('bench')>0&&lessons().some(t=>!has(t[0])&&!locked(t)&&can(t[3])),hordeIn=()=>gs.w.hn-day;
const hordeTxt=()=>{const n=hordeIn();return n<=0?'tonight':n==1?'tomorrow night':'in '+n+' nights'};
const dots=(n,m)=>`<u class="dots">${'●'.repeat(n)}${'○'.repeat(m-n)}</u>`;
/* the tap ring for each building */
function ringSolo(b){const l=[],about={a:'about',i:'info',l:'About'},hp=stat('hp',Math.ceil(b.hp),'Health');
 if(b.hq){const w=gs.w;return{n:'Campfire',h:b.hp/b.max,s:hp+(b.hp<b.max-1?`<em>${ic('build')}${cs(fixCost(b))} Stand beside it to mend it</em>`:'')+stat('food',eat(),'Eaten each morning')+(w.die=='few'?stat('rest',w.lives,'Lives left'):''),l:[{a:'tech',i:'tech',l:'Learn'},{a:'danger',i:'noise',l:'Danger'},about]}}
 const D=B[b.t],m=MACH[b.t]||{},rm=()=>{const r=refund(b);l.push({a:'rm',i:'remove',l:'Remove',t:'Remove it?',d:Object.keys(r).length?'You get back':'Too damaged to get anything back',c:r,plain:1})};
 if(b.con>0){rm();l.push(about);return{n:D.n,h:b.hp/maxHp(b),s:`<em>Building ${100*(1-b.con/D.t)|0}%</em><em>Stand beside it to go three times faster</em>`,l}}
 let s=hp;if(b.t=='bench')l.push({a:'craft',i:'weapon',l:'Weapon'},{a:'tech',i:'tech',l:'Learn'});
 if(b.t=='store'){s=rks().filter(k=>res[k]>0).map(k=>stat(k,res[k],k)).join('')||hp;for(const k of rks())if(res[k]>0||b.pick==k)l.push({a:'snd'+k,i:k,l:cap1(k),on:b.pick==k,tip:b.pick==k?'Stop sending '+k+' out':'Send '+k+' out on a belt'})}
 if(POW[b.t])s+=stat('gear',(b.use||0)+'/'+POW[b.t]()[0],'Machines it powers');if(GRID[b.t])s+=stat('tesla',b.grid||'0/0','Power in use on this grid, and how much there is')+(b.t=='pylon'||b.t=='solar'?`<em>${b.t=='solar'&&night?'No sun at night':+(b.grid||'').split('/')[1]?'Connected':'No power reaches it'}</em>`:'');if(b.t=='belt')l.push({a:'turn',i:'turn',l:'Turn',tip:finger?'Turn it a quarter':'Turn it a quarter. A right-click does the same'});if(b.t=='store'&&b.pick)l.push({a:'keep',i:'bag',l:KEEPS[b.kp|0]?'Keep '+KEEPS[b.kp|0]:'Keep some',on:!!b.kp,pips:b.kp|0,max:3,tip:'How much to hold back for building, instead of sending it all out'});if(b.t=='belt')l.push({a:'split',i:'split',l:'Split',on:!!b.two,tip:b.two?'Only send things straight on':'Share things between straight on, left and right'});if(b.t=='belt'&&has('cross'))l.push({a:'xing',i:'cross',l:'Crossing',t:'Belt crossing',d:'Let another belt cross over here',c:B.cross.c});
 if(b.t=='lookout')s+=`<em>${gs.w.ls?'They\'re coming from '+sidesT():'Nothing in sight'}</em>`;
 if(b.t=='farm')s+=stat('food',Math.round((b.gr||0)*100)+'%','Grown');
 if(!['bench','lookout','store','pylon','solar'].includes(b.t)&&MACH[b.t])l.unshift({a:'off',i:b.off?'speed':'rest',l:b.off?'Turn on':'Turn off',on:!!b.off});
 if(m.near||b.t=='reaper')s+=stat(b.t=='reaper'?'farm':m.near[0],b.nn||0,'In reach');
 for(const k in m.i||m.burn||{})s+=stat(k,(b.inq[k]||0)+(m.o?'/'+m.i[k]:''),'Loaded');for(const k in b.out||{})if(b.out[k])s+=`<span title="Made">&rarr;${ic(k)}${b.out[k]}</span>`;
 if(b.held)s+=stat('walk',b.held,'Samples left in this one');
 if(b.t=='cure')s+=stat('night',Math.floor((gs.w.cp||0)*100/CURE.nights)+'%','How much of the cure is done');
 if(m.i||m.p||m.burn||m.hold)s+=b.idle?`<em class="no">${b.idle}</em>`:m.burn&&!b.on?'<em>Nothing is using it</em>':m.range||m.mend?'<em>Ready</em>':rateOf(b)?`<em>${perS(rateOf(b))} ${m.near&&m.near.length>1?'':m.near?m.near[0]:m.o[0]} a second</em>`:'<em>Working</em>';
 l.push(about);rm();return{n:D.n,h:b.hp/maxHp(b),s,l}}
const reachOf=t=>SRC(t)?SRC(t)()[1]:MACH[t]?MACH[t].mend||MACH[t].grab||MACH[t].range||(MACH[t].near?4.3:t=='reaper'?2.8:t=='fisher'?4.3:0):0;
/* screens of the ordinary game that mean something else here */
const SWAP={dusk:'danger',tech:'ages',people:'you',squads:'you',trek:'danger'};
Object.assign(TOPIC,{danger:'noise',ages:'tech',craft:'weapon'});
/* on its own on a phone, and beside the rest of your gear on a big screen */
function weaponPage(){const w=wepOf(P),v=view.w||(view.w={h:w.h,l:w.l,x:w.x}),q=wepStat(v),o=wepStat(w),c=partCost(v,w.own),same=['h','l','x'].every(k=>v[k]==w[k]),no=same?'In your hand':!atBench()?'Stand by a workbench':can(c)?'':'Not enough yet',
   bar1=(i,n,x,y,m)=>`<div class="wb" title="${n}">${ic(i)}<span>${n}</span><i style="--w:${clamp(x/m*100,4,100)}%;--o:${clamp(y/m*100,4,100)}%"></i><b class="${x>y+.01?'up':x<y-.01?'no':''}">${n=='Damage'?Math.round(x):x.toFixed(1)}</b></div>`,
   row=(s,n)=>`<h3>${n}</h3><div class="parts">${Object.keys(PART[s]).filter(k=>w.own.includes(s+'.'+k)||Object.keys(PART[s][k].c).every(known)).map(k=>{const p=PART[s][k],own=!k||w.own.includes(s+'.'+k);return`<button data-a="x:part:${s}:${k}" class="${v[s]==k?'on':''}" aria-pressed="${v[s]==k}">${k?wepPic(s=='h'&&k,s=='l'&&k,s=='x'&&k):'<span class="wp">-</span>'}<span>${p.n}</span><small>${own?k?'Yours':'':cs(p.c)}</small></button>`}).join('')}</div>`;
  return`<div class="wtop">${wepPic(v.h,v.l,v.x)}<b>${wepName(v)}</b><p>${[q.all?'Cuts through groups':'',q.burn?'Sets them on fire for 3 seconds, armour or not':'',q.shove>.8?'Knocks them flying':'',q.chop>1?`Chops ${Math.round(q.chop*100-100)}% faster`:'',q.pierce?'Goes through armour':'',q.zap?'Lightning jumps to two more':'',q.leech?`Each kill heals you ${q.leech}, and cures anything ordinary`:'',q.mine>1?`Mines ${Math.round(q.mine*100-100)}% faster`:''].filter(Boolean).join('. ')||'Better than nothing'}.</p></div>`+
   bar1('dmg','Damage',q.d,o.d,80)+bar1('rate','Hits a second',1/q.cd,1/o.cd,4)+bar1('range','Reach',1.4+q.far,1.4+o.far,2.8)+row('h','Head')+row('l','Handle')+row('x','Extra')+
   `<div class="td" style="--b:var(--fire)">${ic('weapon')}<div><b>${wepName(v)}</b><p>${Object.keys(c).length?cs(c):same?'':'You already have these parts'}</p></div>${`<button data-a="x:forge" class="main" ${no?'disabled':''}>${no||'Make it'}</button>`}</div>`}
Object.assign(VIEWS,{
 ages(){const a=view.a==null?age():view.a,A=AGES[a],open=ageOpen(a),L=A.l||[],i=view.i==null?Math.max(0,L.findIndex(t=>!has(t[0]))):view.i,t=L[i],no=!t?'':has(t[0])?'Done':!open?'Locked':locked(t)?t[5]:!cnt('bench')?'Build a workbench':can(t[3])?'':'Not enough yet';
  const les=(a,i)=>(AGES[a].l||[]).map((t,j)=>`<button data-a="x:les:${j}:${a}" class="tile ${has(t[0])?'got':!ageOpen(a)||locked(t)?'shut':can(t[3])?'can':''} ${i==j?'on':''}">${ic(has(t[0])?'tick':t[4])}<b>${t[1]}</b></button>`).join('');
  return['Learn',(roomy()?`<div class="cols">${AGES.map((q,j)=>`<section class="${ageOpen(j)?'':'shut'}"><h3>${ic(q.i)} ${q.n}</h3><div class="les">${les(j,j==a?i:-1)}</div></section>`).join('')}</div>`:`<div class="ages">${AGES.map((q,j)=>`<button data-a="x:age:${j}" class="${j==a?'on':''} ${ageOpen(j)?'':'shut'}" aria-pressed="${j==a}">${ic(q.i)}<span>${q.n}</span></button>`).join('')}</div>`+
   `<div class="tiles les">${les(a,i)}</div>`)+`<div class="td" style="--b:var(--fire)">${ic(t[4])}<div><b>${t[1]}</b><p>${t[2]}</p><small>${has(t[0])?'':cs(t[3])}</small></div>${has(t[0])?'':`<button data-a="x:learn:${t[0]}" class="main" ${no?'disabled':''}>${no||'Learn'}</button>`}</div>`]},
 craft(){return roomy()?VIEWS.you():['Your weapon',weaponPage()]},
 danger(){const w=gs.w,l={};for(const b of blds)if(b.on)l[b.t]=(l[b.t]||0)+(MACH[b.t].z||0);const top=Object.keys(l).filter(k=>l[k]).sort((a,b)=>l[b]-l[a]);
  return['Danger',`<div class="load noise"><i style="width:${w.h}%"></i><b>Noise ${w.h|0} of 100</b></div><p>Running machines make noise and smoke. When this fills up, zombies come for whatever is loudest, and it starts again.</p><div class="row">${btn('x:hush:1',ic('rest')+' Turn noisy machines off')}${btn('x:hush:0',ic('speed')+' Turn them back on')}</div>`+(top.length?`<div class="stat">${top.slice(0,4).map(k=>`<span>${ic(k)}<b>${l[k]}</b>${B[k].n}</span>`).join('')}</div>`:'')+
   (cureB()&&!w.done?line('cure',`Night ${cureN()} of ${CURE.nights} for the cure machine. Whenever it runs, a horde comes from every side.`,'','',1):w.done?line('cure',`You finished the cure on day ${w.done}, so every attack is half the size.`):'')+line('boss',`A horde comes <b>${hordeTxt()}</b>. About ${hordeN()} zombies${w.hz?', with something huge':''}.`,'','',hordeIn()<2)+line('walk','A few zombies come every night but the one after a horde, and small groups come by day. You hear them a few seconds before they set off. A lookout gives you half a minute, and shows which way they\'re coming.')+line('bloat',`${nests()?plural(nests(),'nest')+' left out there. Each one you clear makes every attack smaller':'Every nest is gone'}.${nestsGone()?` Attacks are ${Math.round(100-100*SW.nest**nestsGone())}% smaller so far.`:''}`)+(hardS()>7?line('plate','Armoured zombies take 12 off every hit. Heavy weapons, cannons and lightning get through.'):'')+(hardS()>6?line('scream','A Screamer within 10 squares of you brings everything nearby, and more. Kill it before it finishes, or silence it with a full swing.'):'')+line('bag','Beat a horde and you keep what they were carrying.')+(w.cured?line('serum',`${folkN(w.cured)} cured and sent home.`):'')+
   line(DIE[w.die][2],`<b>${DIE[w.die][0]}.</b> ${w.die=='few'?`${w.lives} left, and you're weaker with each one you lose.`:DIE[w.die][1]+'.'}`)]}});
/* made and used a second, for the numbers under each resource */
const perS=n=>n>=10?n.toFixed(0):n>=.95?n.toFixed(1):n.toFixed(2),flowOf=k=>solo()&&gs.w.fl&&gs.w.fl[k]||[0,0];
/* the first time something dangerous is about to happen, say so properly */
const HEADS=[[()=>day==1&&time>T.day-28,'night','Night is coming','Zombies come every night. Tonight it\'s only a few. When you hear groaning, you have a few seconds to get ready. A Lookout gives you half a minute, and shows which way they\'re coming from.',FIGHT()],
 [()=>gs.w.h>=30,'noise','Your machines are loud','Every machine makes noise, and it adds up. When the round button on the right is full, zombies come for your loudest machine.','You can turn any machine off by tapping it, or turn them all off in Danger.'],
 [()=>hordeIn()<=1,'boss','A horde is coming','Every few nights a horde attacks, and it\'s far bigger than anything else. The number on the round button is how many nights are left.','Put walls and spikes around your fire, make a better weapon, and keep some food back to heal with.']];
function heads(){if(!opts.pop||net.on||god||panel||mode||ringOn||over||raiders)return;const i=HEADS.findIndex((h,i)=>!(opts.seenS>>i&1)&&h[0]());if(i<0)return;opts.seenS|=1<<i;keep();sheet({k:'heads',i})}
TOPIC.heads='noise';VIEWS.heads=()=>{const h=HEADS[view.i];return[h[2],`<div class="soon hd">${ic(h[1])}<p>${h[3]}</p><p><b>${h[4]}</b></p></div>${h[1]=='boss'?`<p class="mid">About ${hordeN()} zombies, ${hordeTxt()}.</p>`:''}<button data-a="x:shut" class="main wide">Got it</button>`]};
Object.assign(XTRA,{shut(){open_(null)},hush(v){cmd('hush',+v);render()},
 gsub(){gOpen=!gOpen;render()},gbal(){cmd('gather','auto',0);render()},topic(i){view.h=i===''?null:+i;render()},tek(b,i){if(view.tab==b&&view.sel===+i&&performance.now()-view.at<450&&TREE[b][+i][6]!=1)cmd('research',b,+i);view.tab=b;view.sel=+i;view.at=performance.now();render()},age(a){view.a=+a;view.i=null;render()},les(i,at){/* a second tap learns it */const a=+at;if(view.a!==a)view.i=null;view.a=a;const t=AGES[a].l[+i];if(view.i===+i&&performance.now()-view.at<450&&t)cmd('learn',t[0]);view.i=+i;view.at=performance.now();render()},
 learn(k){cmd('learn',k);view.i=null;render()},part(s,k){/* a second tap makes it */const v=view.w,w=wepOf(P),again=v[s]===(k||'')&&view.pt==s+k&&performance.now()-view.at<450;v[s]=k||'';view.pt=s+k;view.at=performance.now();if(again&&['h','l','x'].some(q=>v[q]!=w[q]))return XTRA.forge();render()},forge(){const w=view.w;cmd('craft',w.h,w.l,w.x);render()}});
/* what's wrong, for this world */
function wrongsS(){const l=[],add=(n,i,t,b,a)=>l.push({n,i,t,b,a}),at=o=>`x:at:${o.x|0}:${o.z|0}`,z=raiders&&nearest(zs,HQ,999,z=>!z.dead&&z.goal=='fire');
 if(z)add(95,'walk','Zombies are attacking','Show me',at(z));if(hordeIn()<1)add(90,'boss','The horde comes tonight','Danger','x:sheet:danger');
 if(!cnt('bench')&&day>1)add(80,'bench','There\'s no workbench','Build one','x:build:bench');if(res.food<eat())add(75,'food',`Tomorrow needs ${eat()} food and you have ${res.food}`,'Build a farm','x:build:farm');
 const cu=!gs.w.done&&cureB();if(cu&&cu.idle&&cu.idle!=DONE1&&!cu.idle.startsWith('Ready'))add(85,'cure','The cure machine: '+cu.idle.toLowerCase(),'Show me',at(cu));
 const nw=blds.filter(b=>b.idle=='No power');if(nw.length)add(60,'windmill',`${plural(nw.length,'machine')} with no power`,...(has('steam')?['Build a boiler','x:build:boiler']:['Build a windmill','x:build:windmill']));
 const br=blds.filter(b=>!b.con&&b.t!='belt'&&b.hp<maxHp(b)*.6);if(br.length)add(50,'build',`${plural(br.length,'damaged building')}. Stand beside to repair`,'Show me',at(br[0]));
 const id=blds.find(b=>b.idle&&b.idle!='Off'&&b.idle!='No power'&&b.t!='bench'&&b.t!='cage'&&b.t!='cure');if(id)add(30,id.t,`${B[id.t].n}: ${id.idle[0].toLowerCase()+id.idle.slice(1)}`,'Show me',at(id));if(canLearn())add(25,'tech','You can learn something new','Learn','x:sheet:tech');
 return l.sort((a,b)=>b.n-a.n)}
const TUTS=[
 ['Gather',(finger?'Drag anywhere to walk.':'Hold the mouse button to walk, or use W, A, S and D.')+' Stand next to a tree or rock and you gather by yourself. Empty your bag at the fire.',()=>res.wood>=30||blds.some(b=>b.t=='bench')],
 ['Build a workbench','Tap open ground, then Workbench. Everything starts here.',()=>cnt('bench')>0],
 ['Make a weapon','Tap the workbench, then Weapon. An axe chops wood much faster.',()=>wepOf(P).own.length>2],
 ['Grow food','Build a farm plot, and stand by it to work it. You and each friend eat '+SW.food+' food a morning, and you eat to heal by the fire. Go hungry and you get weaker every day.',()=>blds.some(b=>b.t=='farm')],
 ['Learn how to make a furnace','Open Learn. Each thing you learn costs materials, and some of them open up new machines.',()=>has('kiln')],
 ['Find the hills','They\'re {way}. Orange rocks are iron ore. Bring some home. It can be a long walk back in the dark.',()=>res.ore>=6||res.iron>0||has('wind')],
 ['Make iron','Build a furnace and stand beside it. You load it and take the iron by yourself.',()=>res.iron>=4||has('wind')],
 ['Belts and a store','Learn Rope belts, then build a store. Drag belts from a machine to the store to empty it for you.',()=>blds.some(b=>b.t=='belt')],
 ['The age of wind','Learn it, then put a windmill and a tree feller near some trees. Run a belt to a store, and you never chop wood again.',()=>blds.some(b=>b.on&&b.t=='feller')],
 ['Find the marsh','The tar pits are {way}. Go there and bring back oil. Mind the spitters. You need planks and gears too, so build a sawmill and a toolmaker.',()=>res.oil>=10||has('steam')],
 ['The age of steam','Learn it, then build a boiler. It powers more machines than a windmill, and further away, but it has to be fed. Run a belt of wood to it.',()=>blds.some(b=>b.on&&b.t=='boiler')],
 ['Find the dead city','It\'s {way}. Go there and strip copper from the wrecks. The armoured ones shrug off small hits, so bring a heavy weapon.',()=>res.copper>=8||has('electric')],
 ['The age of electricity','Learn it, then build a generator and feed it oil. Pylons carry its power as far as you like, so machines can go anywhere.',()=>blds.some(b=>b.on&&b.t=='dynamo')],
 ['Find the snow','It\'s {way}, up past the hills. The labs there still have samples in the ice, and whoever guarded them. The cold hurts, so be quick or learn Heated coats first.',()=>res.sample>=8||has('lab')],
 ['The age of the lab','Learn it, then build a laboratory. It turns samples and food into serum, so you and the lab eat from the same store.',()=>res.serum>0||blds.some(b=>b.on&&b.t=='lab')],
 ['Catch one alive','The ice won\'t give you enough samples. Learn Cages and put one outside your walls, on the way zombies come. A Lookout shows you where. Every one it grabs is worth 6, and they can\'t break it.',()=>blds.some(b=>b.held>0)],
 ['Find the hospital ship','It\'s on the coast, {way}. The plans for a cure are on board. Go by day, because the drowned come ashore at night.',()=>!!gs.w.log||has('cure')],
 ['The cure','Turn some back with a dart tower, if you like: everyone you cure can come to help at the end. When you have the serum, learn The cure at the end of the lab age.',()=>has('cure')],
 ['Build the cure machine','Put it by the fire, inside your best defences. It needs a lot of power, and it goes through about 23 serum a night.',()=>!!cureB()||!!gs.w.done],
 ['Five nights','It works in the dark, and every night it works they come from all sides. Fill it before dusk. If it stops, get it going again and you only lose time.',()=>!!gs.w.done],
 ['It\'s your world now','Machines make noise, and noise brings zombies. The round button on the right shows how loud you are, and when the next horde comes.',()=>false]];
const tutL=()=>tutM()?TUT:solo()?TUTS:[];
/* choosing how you can lose, before a new world */
const diePick=()=>`<div class="modes solo-die">${Object.entries(DIE).map(([k,d])=>`<button type="button" data-die="${k}" class="${opts.die==k?'on':''}" aria-pressed="${opts.die==k}">${ic(d[2])}<span>${d[0]}</span></button>`).join('')}</div><p class="note wide">${DIE[opts.die][1]}.${opts.sbest?` Your longest run is day ${opts.sbest}.`:''}</p>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-die]');if(!b)return;const p=b.closest('.picks');opts.die=b.dataset.die;keep();showPicks();if(p)p.querySelector(`[data-die=${opts.die}]`).focus()});
