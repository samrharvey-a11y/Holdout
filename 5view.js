/* ================= screens and prompts that go with the plan for tonight =================
   buttons here use data-a="x:what:details", and xDo() does them all */
/* what to show, so day one isn't full of things you can't use yet */
const known=k=>solo()&&'ore iron plank gear oil steel copper circuit sample serum'.includes(k)?res[k]>0||has({plank:'sawmill',gear:'toolmaker',oil:'steam',steel:'steelworks',copper:'electric',circuit:'assembler',sample:'lab',serum:'lab'}[k]||'kiln'):k=='wood'||k=='stone'||k=='food'||res[k]>0||(k=='scrap'?day>2:k=='fuel'?has('auto')||has('motor'):has('smelt'));
const jobOn=j=>(!JOBS[j].need||has(JOBS[j].need))&&(j=='crafter'?blds.some(b=>JOBAT[b.t]=='crafter'):j=='transporter'?has('carts')||cnt('shed')>0:j=='medic'?has('clinic')||ppl.length>4:true);
/* machines belong in the solo world, and most camp buildings don't */
const fitsMode=t=>solo()?!!B[t].solo||BUILD_S.includes(t):!B[t].solo;
const showB=t=>fitsMode(t)&&(!B[t].need||has(B[t].need)||tech.size>0)&&!(t=='mast'&&(gs.gm=='trek'||gs.last||gs.gm=='story'&&chap().n!='The signal'));
const bitten=p=>p.bit&&(day>=p.bit||cnt('clinic')>0);
const someone=(s,j,n)=>ppl.some(p=>p[s+'j']=='rest')?`x:staff:${s}:${j}:${n}`:'x:sheet:people';

/* trees that gatherers can get to, from the fire or a drop-off */
const reachWood=()=>{const ds=drops();let n=0;for(const o of nat)if(o&&yld(o)=='wood'&&ds.some(d=>hyp(o.x-d.x,o.z-d.z)<(d.hq?CAMP[camp].r+7:9))&&++n>11)break;return n};
/* what would let someone new join tomorrow: icon, words, and the button that sorts it out */
function joinFix(){const j=noJoin(),con=blds.some(b=>b.t=='shelter'&&b.con),n=ppl.filter(p=>p.dj=='farmer').length;return{cap:()=>['upgrade','The camp is full. A bigger fire takes '+cost(nextCamp().c),'Campfire','x:fire'],max:()=>['people','The camp is as big as it gets','',''],
 beds:()=>con?['shelter','Every bed is taken, but a shelter is going up','','']:['shelter',ppl.length?'Every bed is taken, so nobody new can join':'There\'s nowhere for anyone to sleep','Build a shelter','x:build:shelter'],
 food:()=>['food',`Nobody new can join without ${eat()+2} food by morning. You have ${res.food}`,cnt('farm')?'Farming':'Build a farm',cnt('farm')?someone('d','farmer',n+1):'x:build:farm'],'':()=>['people',`Someone new can join in the morning`,'','']}[j]()}
const joinLine=()=>{const j=noJoin(),f=joinFix();return line(f[0],`<b>${ppl.length}/${room()}</b> people. ${f[1]}.`,f[2],f[3],j&&j!='max')};

/* ---- what's wrong: everything that needs doing, worst first. n = how bad, a = the button that sorts it out ---- */
function wrongs(){if(solo())return wrongsS();const l=[],add=(n,i,t,b,a)=>l.push({n,i,t,b,a}),at=o=>`x:at:${o.x}:${o.z}`,any=t=>blds.some(b=>b.t==t),on=(s,j)=>ppl.filter(p=>p[s+'j']==j).length,need=eat(),name=p=>p.name;
 const dn=ppl.filter(p=>p.down);if(dn.length)add(100,'medic',name(dn[0])+' is down and needs help','Show me',at(dn[0]));
 if(!night&&raiders){const z=nearest(zs,{x:HX,z:HZ},99,z=>!z.dead&&z.goal=='fire');if(z)add(95,'walk','Raiders are still in the area','Show me',at(z))}
 const bi=ppl.find(bitten);if(bi)add(90,'back',`${bi.name} has been bitten`+(day>=bi.bit?' and turns tonight':''),'Decide','x:who:'+bi.nid);
 if(gs.gm=='trek'&&gs.due-day<2&&!night)add(day>=gs.due?92:60,'horse',day>=gs.due?'The huge horde arrives tonight':'The huge horde arrives tomorrow night','Pack up','x:pack');
 if(lastNight())add(50,'radio','Tonight is the last night','See report','x:sheet:dusk');
 const st=stands(),em=st-ppl.filter(p=>p.nj=='gunner'&&!onStrike(p)).length-bodies().length;if(!any('turret'))add(85,'turret','There\'s no bow stand','Build one','x:build:turret');else if(em>0&&ppl.length)add(45+em*3,'gunner',plural(em,'stand')+' will be empty tonight','Fill tonight','x:gunners');
 if(!any('farm'))add(75,'farm','Nothing is growing','Build a farm','x:build:farm');else if(res.food<need){const w=farmers(),n=on('d','farmer');n<w?add(80,'food',`Tomorrow needs ${need} food and you have ${res.food}`,'Add a farmer',someone('d','farmer',n+1)):add(72,'food',`Tomorrow needs ${need} food and you have ${res.food}`,'Build a farm','x:build:farm')}
 /* a night without anyone new is a night wasted */const nj=noJoin(),jf=joinFix();if(jf[2]&&!lastNight()&&!(nj=='food'&&(res.food<need||!any('farm'))))add(!any('shelter')&&nj=='beds'?70:nj=='cap'&&!can(nextCamp().c)?46:64,...jf);
 const id=ppl.filter(p=>p.dj=='rest'&&p.nj=='rest');if(id.length)add(65,'rest',id.length==1?id[0].name+' has no job':id.length+' people have no job','Give jobs','x:suggest');
 const sk=ppl.filter(p=>!night&&onStrike(p)),wo=ppl.filter(p=>both(p)&&tired(p));if(sk.length)add(88,'rest',listOf(sk.map(name))+(sk.length>1?' refuse':' refuses')+' to work tonight'+(sk.some(p=>p.mu>=T.quit-1)?', and will leave':''),'Night off','x:ease');else if(wo.length)add(62,'rest',(wo.length>1?wo.length+' people are':wo[0].name+' is')+' worn out from working day and night','Night off','x:ease');
 if(BAD[nwx]&&(nwx!='cold'||res.wood<coldWood()))add(nwx=='cold'?55:20,'wood',WX[nwx]+' tomorrow. '+BAD[nwx](),'Resources','x:sheet:use');
 const hu=ppl.filter(p=>p.patient);if(hu.length&&!cnt('clinic')&&has('clinic'))add(48,'clinic',plural(hu.length,'person').replace('persons','people')+' hurt, with no infirmary','Build one','x:build:clinic');else if(hu.length&&cnt('clinic')&&!on('d','medic')&&!on('n','medic'))add(40,'medic',plural(hu.length,'person').replace('persons','people')+' hurt, with no medic','Add a medic',someone('d','medic',1));
 const br=blds.filter(b=>!b.con&&!isWild(b)&&b.hp<maxHp(b)*.6);if(br.length&&!on('d','builder')&&!on('n','builder'))add(35,'build',br.length+' badly damaged building'+(br.length>1?'s':''),ppl.length?'Add a builder':'Show me',ppl.length?someone('d','builder',1):at(br[0]));
 if(day>1&&!any('hut'))add(38,'tech','No research hut, so no new tech','Build one','x:build:hut');else if(rs.length<cnt('hut')&&Object.keys(TREE).some(b=>TREE[b].some((t,i)=>!has(t[0])&&open1(b,i)&&can(t[3]))))add(37,'tech',rs.length?'A research hut has nothing to do':'The research hut has nothing to do','Choose','x:sheet:tech');
 /* wood is in everything, and the trees by the camp are usually gone within the week */const tr=reachWood();if(day>2&&tr<12)add(56,'wood',tr?'The trees near camp are nearly gone':'There are no trees left near camp',has('carts')?'Drop-off in the woods':'Learn Carts',has('carts')?'x:build:depot':'x:sheet:tech');
 if(on('d','transporter')&&!any('shed'))add(33,'shed','Transporters have no cart shed','Build one','x:build:shed');
 const fd=wildDepots().find(b=>sum(b.store)>=depCap(b));if(fd)add(28,'depot','A drop-off is full','Show me',at(fd));
 if(near()&&gs.r.offer)add(26,'rival',gs.r.n+' is waiting for an answer','See offer','x:sheet:rival');if(near()&&gs.r.held.length)add(58,'rival',gs.r.held[0].name+' is being held at '+gs.r.n,'Help','x:sheet:rival');
 const sq=ppl.find(stuck);if(sq)add(15,'mood',`${sq.name} and ${sq.foe} hate working together`,'Change','x:who:'+sq.nid);
 if(has('carts')&&!wildDepots().length&&day>3)add(10,'scout','No drop-off in the wild. Quarries have the most','Map','x:sheet:map');
 return l.sort((a,b)=>b.n-a.n)}
let whyOn=false,whyHtml='';
function drawWhy(){const l=(tutHtml&&day<2)||P.horde||night||panel=='pStart'?[]:wrongs().slice(0,3),h=!l.length?'':`<button data-a="x:why" class="rb top" title="What's wrong?" aria-label="What's wrong? ${plural(l.length,'thing')}" aria-expanded="${whyOn}"><b>!</b>${l.length>1&&!whyOn?`<i class="badge">${l.length}</i>`:''}</button>`+(whyOn?l.map(q=>`<button data-a="${q.a}">${ic(q.i)}<span>${q.t}</span><b>${q.b}</b></button>`).join(''):'');if(h!=whyHtml){whyHtml=h;$('why').innerHTML=h}}
$('why').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a.slice(2).split(':');if(a[0]=='why')whyOn=!whyOn;else xDo(...a);drawWhy()};

/* ---- the evening report. How much it says about the raid depends on who's been out looking ---- */
const line=(i,t,b,a,bad)=>`<div class="ln ${bad?'bad':''}">${ic(i)}<span>${t}</span>${b?`<button data-a="${a}">${b}</button>`:''}</div>`;
function raidLine(){const sc=ppl.filter(p=>p.dj=='scout'&&!p.down&&!p.patient),big=lastNight()?'This is the last night, and it will be enormous. ':late()?'The huge horde is here. ':boss1().length?'Something huge is with them. ':'',ask=sc.length?'':'Send a scout',go=someone('d','scout',1);
 if(!gs.ease)return line('night','Nothing is coming tonight.');
 if(know()){const t=spyText(),bs=hordePl()&&gs.h.q.length?[]:boss1(),r=risen().map(x=>gs.dead[x.slice(5)].n);return line('scout',cap1(t)+'.'+bs.map(b=>` A ${ZK[b].n}: ${ZK[b].b[0].toLowerCase()+ZK[b].b.slice(1)}.`).join('')+(r.length?` Your scout swears one of them is ${r.join(', and another is ')}.`:''),'','',1)}
 return line('scout',big+(sc.length?`${sc[0].name} hasn't reported back yet. Scouts know more ${time<T.day-45?'later in the day':'when they\'ve been outside the camp today'}.`:'Nobody has been out to look, so you don\'t know how many there are or where from.'),ask,go,1)}
const mixed=l=>{const r={};for(const x of l)r[x]=(r[x]||0)+1;return Object.keys(r).map(k=>plural(r[k],ZK[k].n.toLowerCase())).join(', ')};
const memorial=()=>`<h3>Remembered</h3>`+([...gs.dead].reverse().map(d=>`<div class="ln">${ic(d.b==1?'grave':'back')}<span><b>${d.n}${d.k?` "${d.k}"`:''}</b>, ${TRAIT[d.t][0].toLowerCase()}. ${d.how}.${d.pal?' '+d.pal+'\'s closest friend.':''}<small>${d.b==1||cnt('grave')?'At rest':d.b==2?'Walking with the dead':'Never buried'}</small></span></div>`).join('')||'<p>Nobody yet. Long may it last.</p>');
Object.assign(VIEWS,{
 dusk(){const e=eat(),st=stands(),g=ppl.filter(p=>p.nj=='gunner'&&!p.patient&&!onStrike(p)).length,em=Math.max(0,st-g-bodies().length),hu=ppl.filter(p=>p.patient||p.down),q=noise(),f=res.food/e,rest=wrongs().filter(w=>!['gunner','food','farm','medic','clinic','radio','shelter','upgrade'].includes(w.i)).slice(0,3);
  return[night?'Night '+day:'Before night '+day,(night?'':raidLine())+(near()&&!night?line('rival',gs.r.help==day?`${gs.r.n} is standing with you tonight, so the attack is a quarter smaller.`:gs.r.offer?`${gs.r.n} is waiting for an answer.`:gs.r.pact?`${gs.r.n} will help tonight.`:gs.r.live&&!gs.r.up?`You've lost touch with ${gs.r.n}.`:`${gs.r.n}: ${gs.r.live?gs.r.news.toLowerCase().replace(/\.$/,''):mood1(gs.r).toLowerCase()}.`,'Visit','x:sheet:rival'):'')+
   line('turret',!st?'You have no stands to shoot from.':em?`${plural(em,'stand')} of ${st} will be empty, even with you on one.`:`All ${st>1?st+' stands':'of your stands'} can be filled.`,!st?'Build one':em&&ppl.some(p=>p.nj=='rest')?'Fill tonight':'',!st?'x:build:turret':'x:gunners',!st||em)+
   line('food',res.food<e?`Breakfast needs ${e} food and you have ${res.food}. Everyone will be slow tomorrow.`:`Enough food for ${f|0} breakfast${(f|0)==1?'':'s'}.`,res.food<e?'Farming':'',cnt('farm')?someone('d','farmer',ppl.filter(p=>p.dj=='farmer').length+1):'x:build:farm',res.food<e)+
   (lastNight()?'':joinLine())+
   line('medic',hu.length?`Hurt: ${hu.map(p=>p.name).join(', ')}.`:ppl.length?'Nobody is hurt.':'You\'re on your own.',hu.length&&!cnt('clinic')&&has('clinic')?'Infirmary':'','x:build:clinic',hu.length)+
   (n=>line(n>0?'bell':'rest',`${q.w} camp${q.l.length?': '+q.l.join(', ').toLowerCase():''}. ${n?`Attacks are ${Math.abs(n)}% ${n>0?'bigger':'smaller'}.`:''}`))(Math.round(q.f*100-100))+
   rest.map(w=>line(w.i,w.t,w.b,w.a,w.n>50)).join('')+
   (night||P.horde?'':`<div class="row">${time<T.day-T.dusk?btn('x:night','Skip to dusk','','1','main'):''}</div>`)]},
 card(){return['This morning',gs.choice?`<p>Pick one. The others are gone by tonight.</p><div class="cards">${gs.choice.map((c,i)=>{const K=CARD[c.k],no=K.no&&K.no(c.w);return`<button data-a="x:card:${i}" ${no?'disabled':''}>${ic(K.i)}<b>${K.n}</b><span>${K.d(c.w)}</span>${no?`<small class="no">${no}</small>`:''}</button>`}).join('')}</div>`:'<p>Already decided.</p>']},
 dead(){return['People you\'ve lost',memorial()]},
 trek(){const last=gs.stop>=gs.stops,go=ppl.filter(p=>!view.lv.includes(p.nid)),cp=packCap(go),kb=kits(),us=packUse(view.g,go,kb.filter(b=>view.kt.includes(idx(b.x,b.z)))),no=!rested()?`Everyone needs rest. You can leave on day ${gs.came+2}`:night?'Not in the dark':us>cp?'Too much to carry':'';
  return[last?'The road to the coast':`Leaving stop ${gs.stop} of ${gs.stops}`,`<p>${day>=gs.due?'<b class="no">The huge horde arrives tonight.</b>':`The huge horde arrives on night ${gs.due}.`} ${last?'The sea is one journey away.':'What you can\'t carry is left behind. Tech and your campfire level come with you.'}</p><div class="load ${us>cp?'over':''}"><i style="width:${Math.min(100,100*us/cp)}%"></i><b>${us} of ${cp} carried</b></div>`+
   (last?'':RK.filter(k=>res[k]).map(k=>`<label class="vol">${cap1(k)} <span><input type="range" min="0" max="${res[k]}" value="${view.g[k]||0}" data-pack="${k}" aria-label="${cap1(k)} to take"><b>${view.g[k]||0}</b></span></label>`).join('')+`<p class="note">You'll eat ${roadFood(go)} food on the way.</p>`)+
   (ppl.length?`<h3>Who comes</h3><p class="note">Healthy people carry 12 each. Anyone hurt rides, and takes up ${HURT}. Whoever stays won't survive.</p><div class="jobs">${ppl.map(p=>{const s=view.lv.includes(p.nid);return`<button data-a="x:leave:${p.nid}" class="${s?'':'on'}">${ic(s?'remove':hurt1(p)?'medic':'tick')}${p.name}${s?', staying':hurt1(p)?', hurt':''}</button>`}).join('')}</div>`:'')+
   (!last&&kb.length?`<h3>Weapons to take</h3><p class="note">Each takes up ${KIT}, and is set up for you when you arrive.</p><div class="jobs">${kb.map(b=>{const i=idx(b.x,b.z);return`<button data-a="x:kit:${i}" class="${view.kt.includes(i)?'on':''}">${ic(b.t=='mortar'?'mortar':b.w)}${wOf(b).n}</button>`}).join('')}</div>`:'')+
   (last?'':`<h3>Where next</h3><div class="cards">${gs.road.map((r,i)=>`<button data-a="x:road:${i}" class="${view.n==i?'on':''}" aria-pressed="${view.n==i}"><b>${LAND[r.l][0]}</b><span class="up">${PERK[r.p][0]}: ${PERK[r.p][1].toLowerCase()}</span><span class="no">${RISK[r.r][0]}: ${RISK[r.r][1].toLowerCase()}</span></button>`).join('')}</div>`)+
   `<div class="row">${btn('x:go',no||(view.sure?`Tap again. ${ppl.length-go.length} will be left to die`:last?'Head for the coast':'Move out'),'',!no,'main')}</div>`]}});
/* what to take, if you don't want to think about it: food first, then whatever is hardest to find */
function autoPack(){const g={};let r=packCap(ppl)-packUse({},ppl,[]);for(const[k,m]of[['food',roadFood(ppl)*3],['iron',999],['scrap',999],['fuel',999],['wood',50],['stone',40],['ore',999],['wood',999],['stone',999],['food',999]]){const n=clamp(Math.min(res[k]-(g[k]||0),m),0,Math.max(0,r));g[k]=(g[k]||0)+n;r-=n}return g}
function packIn(t){const k=t.dataset.pack,go=ppl.filter(p=>!view.lv.includes(p.nid)),kb=kits().filter(b=>view.kt.includes(idx(b.x,b.z))),cp=packCap(go),was=view.g[k]||0,left=cp-packUse(view.g,go,kb)+was;view.g[k]=clamp(Math.min(+t.value,left),0,res[k]);t.value=view.g[k];t.nextElementSibling.textContent=view.g[k]}

/* every x: button */
function xDo(k,a,b,c){if(Object.hasOwn(XTRA,k))return XTRA[k](a,b,c);const redraw=()=>panel=='sheet'?render():hud(),flip=(l,v)=>{const i=l.indexOf(v);i<0?l.push(v):l.splice(i,1);view.sure=0};
 if(k=='at'){open_(null);camAt={x:+a,z:+b,t:performance.now()+3500};return}
 if(k=='who'){const p=ppl.find(p=>p.nid==a);return p&&sheet({k:'person',p})}
 if(k=='build'){open_(null);return setMode(a)}
 if(k=='sheet'&&a=='map'){open_(null);return showMap(1)}if(k=='sheet')return sheet({k:a,tab:'Defence'});if(k=='pack')return sheet({k:'trek',g:autoPack(),lv:[],kt:[],n:0});
 if(k=='fire'){open_(null);camAt={x:HX,z:HZ,t:performance.now()+6e4};cx.x=cx.z=HZ;draw(0);return openRing({b:HQ})}
 if(k=='staff')cmd('staff',a,b,+c);if(k=='gunners')cmd('cover');if(k=='ease')cmd('ease');if(k=='mil')view.mt=a;if(k=='st')view.st=a;if(k=='sup'){const b=blds.filter(armed).find(b=>at1(b)==view.st)||blds.find(armed);if(b&&/^(wep|trk)/.test(a))cmd('ring',b,a)}if(k=='tip')cmd('tip',a);if(k=='key')view.kb=view.kb==a?'':a;if(k=='keys0'){opts.keys={...KEY0};keep()}if(k=='maybuild')cmd('maybuild',!!gs.nb);if(k=='suggest'){cmd('suggest');if(!panel)return sheet({k:'people'})}
 if(k=='preset')cmd('preset',a);if(k=='eco')view.ec=a;if(k=='upre')cmd('usepre',+a);if(k=='spre'){if((gs.pre||[])[a]&&view.sure!='pre'+a)view.sure='pre'+a;else{view.sure=0;cmd('savepre',+a)}}else if(view&&k!='exile'&&k!='go')view.sure=0;
 if(k=='psrc'){const p=blds.find(o=>at1(o)==a);if(p)cmd('post',p,(+p.post||0)+ +b)}
 /* the whole of one material: add where there's room, take from the last */if(k=='src'){if(a=='food')cmd('staff','d','farmer',worksAt(a)[0]+ +b);else{const l=sitesOf(a),q=+b>0?l.find(o=>(+o.post||0)<fitsIn(o)):l.reverse().find(o=>+o.post);if(q)cmd('post',q,(+q.post||0)+ +b)}}if(k=='night'){popN=day;cmd('dusk');return open_(null)}
 if(k=='card'){cmd('choose',+a);return open_(null)}
 if(k=='give'){view.gv=a;if(view.gt==a||!view.gt&&a=='scrap')view.gt=a=='food'?'scrap':'food'}if(k=='get')view.gt=a;if(k=='deal')cmd('deal',view.b,view.gv||'food',view.gt||'scrap');
 if(k=='exile'){const p=ppl.find(p=>p.nid==a);if(p&&view.sure){cmd('exile',p);return open_(null)}view.sure=1}
 if(k=='side'){cmd('side',+a);return open_(null)}
 if(k=='leave')flip(view.lv,+a);if(k=='kit')flip(view.kt,+a);if(k=='road')view.n=+a;
 if(k=='go'){if(view.lv.length&&!view.sure)view.sure=1;else{cmd('trek',view.n,view.g,view.lv,view.kt);return open_(null)}}
 redraw()}
/* swapping sides, offered only when it can happen */
const sideBtn=()=>gs.gm!='horde'?'':P.horde?btn('x:side:0',ic('people')+' Go back to the camp','Only by day'):btn('x:side:1',ic('walk')+' Play as the horde',hordePl()?hordePl().name+' is the horde':!net.on?'Needs a friend here to run the camp':'You choose what attacks, and from where',net.on&&!hordePl()&&!night);

/* ---- buttons at the side, and reports that open by themselves. With friends the game can't pause, so they wait to be tapped ---- */
let popD=0,popN=0;
function extras(){drawWhy();wideExtras();const g=gs.gm;if(P.horde)chip('gchip');else if(solo()){const n=hordeIn();chip('gchip','noise',`Noise ${gs.w.h|0} of 100. A horde comes ${hordeTxt()}`,n<2?'!':n,gs.w.h/100)}else if(g=='story')chip('gchip','blueprint',chap().goal()[1],gs.sc&&SCENE[gs.sc.k].pick?1:'');else if(g=='trek')chip('gchip','horse',day>=gs.due?'Pack up now!':'Pack up. Horde night '+gs.due,day>=gs.due?'!':'');else chip('gchip','radio',gs.last?lastNight()?'The last night':'Rescue after night '+gs.last:'');
 chip('pchip',halted()?'speed':'pause',solo()&&!net.on?halted()?'Carry on':'Pause and plan'+(finger?'':' (X)'):'');$('pchip').classList.toggle('on',halted());
 chip('dchip','quest',gs.choice&&!P.horde&&!night?'Choose one':'','!');hordeBar()}
$('gchip').onclick=()=>solo()?sheet({k:'danger'}):gs.gm=='story'?sheet({k:'brief'}):gs.gm=='trek'?xDo('pack'):sheet({k:'dusk'});$('pchip').onclick=()=>{halt();extras();$('pchip').blur()};$('dchip').onclick=()=>sheet({k:'card'});
function popUps(){farTick();if(over&&!panel&&!pending)return open_('pEnd');if(gs.gm=='story'&&!gs.seen&&!panel&&!net.on&&!over&&opts.pop){gs.seen=1;return sheet({k:'brief'})}if(gs.gm=='story'&&gs.sc&&gs.sc.new&&!panel&&!mode&&!ringOn&&!net.on&&!over&&(!night||gs.sc.k=='home')&&opts.pop){gs.sc.new=0;return sheet({k:'scene'})}if(tutM())return;if(solo())return heads();if(!opts.pop||net.on||god||panel||mode||ringOn||over||night||raiders||aimSq!=null)return;if(gs.choice&&popD!=day){popD=day;sheet({k:'card'})}else if(day>1&&time>T.day-30&&time<T.day-T.dusk&&popN!=day){popN=day;sheet({k:'dusk'})}}
$('share').onclick=()=>{const b=$('share'),t=b.txt,ok=s=>{b.textContent=s};(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>ok('Copied. Paste it to a friend'),()=>{$('et').textContent=t;ok('Copy it from above')})};

/* ---- the horde player's controls ---- */
let hside='north',hbHtml='';
function hordeBar(){const on=!!P.horde&&!over;document.body.classList.toggle('horde',on);if(!on){if(hbHtml)hbHtml=$('hbar').innerHTML='';return}
 const h=gs.h,q={};for(const x of h.q){const[k,s]=x.split(':');(q[s]=q[s]||[]).push(k)}
 const t=`<div class="hh"><b>${h.p}</b> points ${SIDES.map(s=>`<button data-h="s:${s}" class="${hside==s?'on':''}" aria-pressed="${hside==s}">${cap1(s)}${q[s]?' '+q[s].length:''}</button>`).join('')}</div><p>${night?'They arrive as you send them.':Object.keys(q).length?SIDES.filter(s=>q[s]).map(s=>cap1(s)+': '+mixed(q[s])).join('. ')+'.':'Choose a side, then who attacks tonight. Keep some points to send more during the night.'}</p><div class="hk">${Object.keys(HCOST).map(k=>`<button data-h="k:${k}" ${h.p<HCOST[k]?'disabled':''}>${ic(k)}<span>${ZK[k].n}</span><small>${HCOST[k]}</small></button>`).join('')}</div><div class="hh">${night?`<button data-h="f" ${h.p<FRENZY||rage>0?'disabled':''}>Frenzy for ${FRENZY}</button>`:`<button data-h="u" ${h.q.length?'':'disabled'}>Undo</button><button data-h="b">Back to the camp</button>`}</div>`;
 if(t!=hbHtml){const y=$('hbar').querySelector('.hk'),x=y?y.scrollLeft:0;hbHtml=t;$('hbar').innerHTML=t;$('hbar').querySelector('.hk').scrollLeft=x}}
$('hbar').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const[a,v]=b.dataset.h.split(':');if(a=='s')hside=v;if(a=='k')cmd('horde','add',v,hside);if(a=='u')cmd('horde','undo');if(a=='f')cmd('horde','frenzy');if(a=='b')cmd('side',0);hordeBar()};

/* ---- pings ---- */
const PING={help:['Help here','medic','#e2604a'],build:['Build here','build','#f0b43c'],look:['Look at this','view','#7fc4dd'],danger:['Danger here','boss','#c97fd0']},pings=[];
function addPing(k,x,z,n){if(!Object.hasOwn(PING,k))return;pings.push({k,x,z,n,t:9});if(pings.length>8)pings.shift();snd('up')}

/* ---- map views: tint the ground ---- */
let lens=0;const LENS=['Normal','Stand range','Raid routes','Too far to gather'],LTEXT=['','Green ground is covered by a stand. Brighter means more than one.','','Red ground is too far from the fire or a drop-off for gatherers.'];
let lensD=new Uint8Array(N*N*4);const lensT=new THREE.DataTexture(lensD,N,N,THREE.RGBAFormat),lensM=new THREE.Mesh(new THREE.PlaneGeometry(N,N),new THREE.MeshBasicMaterial({map:lensT,transparent:true,depthWrite:false}));lensM.rotation.x=-Math.PI/2;lensM.position.set(C,.06,C);lensM.renderOrder=2;lensM.visible=false;S.add(lensM);
const tint=(x,z,r,g,b,a)=>{if(!inb(x,z))return;const j=((N-1-z)*N+x)*4;lensD[j]=r;lensD[j+1]=g;lensD[j+2]=b;lensD[j+3]=Math.min(190,lensD[j+3]+a)};
/* follow the same route a raider would, from where they'd arrive */
function trail(s,o){const a={north:-1.57,south:1.57,west:3.14,east:0}[s]+o,r=Math.max(CAMP[camp].r+15,land=='island'?28:0),[X,Z]=dry(clamp(C+Math.cos(a)*r,1,N-2),clamp(C+Math.sin(a)*r,1,N-2));let x=X|0,z=Z|0;for(let n=0;n<200;n++){tint(x,z,240,110,50,70);let bv=flow[idx(x,z)],bx=x,bz=z;for(let i=-1;i<2;i++)for(let k=-1;k<2;k++){if(!i&&!k)continue;const p=x+i,q=z+k;if(!inb(p,q)||i&&k&&(blk(p,z)||blk(x,q)||hard(idx(p,z))||hard(idx(x,q))))continue;const w=flow[idx(p,q)];if(w<bv){bv=w;bx=p;bz=q}}if(bx==x&&bz==z)return;x=bx;z=bz}}
function paintLens(){lensM.visible=lens>0;if(!lens)return;lensD.fill(0);
 if(lens==1)for(const b of blds)if(armed(b)&&ready(b)){const r=gRange(b);for(let x=b.x-r|0;x<=b.x+r+1;x++)for(let z=b.z-r|0;z<=b.z+r+1;z++)if(hyp(x-b.x,z-b.z)<=r)tint(x,z,150,220,80,48)}
 if(lens==2&&know()){if(net.role=='guest'&&flowDirty)calcFlow();for(const s of dirs())for(const o of[-.4,-.2,0,.2,.4])trail(s,o)}
 if(lens==3){const ds=wildDepots();for(let i=0;i<N*N;i++){const x=i%N,z=i/N|0;if(seen[i]&&hyp(x-C,z-C)>CAMP[camp].r+7&&!ds.some(d=>hyp(d.x-x,d.z-z)<=9))tint(x,z,226,70,60,80)}}
 lensT.needsUpdate=true}
function setLens(n){if(solo())n=0;lens=n;drawLens();if(lens)note(lens==2?know()?'Orange shows the way raiders will come tonight, from the '+dirs().join(' and the ')+'.':'Nobody knows which way they\'ll come. Send a scout out first.':LTEXT[lens],6);paintLens()}
/* the map stays up while you play. Tap a place on it to look there */
let mapOn=false;
const drawLens=()=>{$('lens').innerHTML=LENS.map((t,i)=>`<button data-l="${i}" class="${i==lens?'on':''}" aria-pressed="${i==lens}">${t}</button>`).join('')};
function showMap(v=!mapOn){mapOn=!!v;$('mapbox').style.display=mapOn?'':'none';$('bMap').classList.toggle('on',mapOn);if(mapOn){closeRing();drawLens();mt=9}}
$('bMap').onclick=()=>showMap();$('mclose').onclick=()=>showMap(0);$('lens').onclick=e=>{const b=e.target.closest('[data-l]');if(b)setLens(+b.dataset.l)};
$('mini').onclick=e=>{const r=$('mini').getBoundingClientRect();camAt={x:MV[0]+(e.clientX-r.left)/r.width*MV[2],z:MV[1]+(e.clientY-r.top)/r.height*MV[2],t:performance.now()+5000};/* on a phone the map covers that place */if(innerWidth<700)showMap(0)};
