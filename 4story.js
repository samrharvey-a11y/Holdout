/* ================= ways to play, and the stories that come out of them =================
   gs holds all of it: plain data, so it saves and reaches friends as it is.
   gm = mode, last = the night rescue comes (0 = never), dead = everyone lost, choice = this morning's cards, ease = how big tonight's attack is,
   rule and date = the daily challenge, stop, stops, due and road = Migration, h = the horde player's points and queue */
const MODE={/* started from its own button, not from the list of ways to play */learn:{n:'Tutorial',i:'info',s:'A practice camp',d:'A practice camp'},camp:{n:'Camp',i:'shelter',s:'Build, defend and last as long as you can',d:'Build, defend and last as long as you can'},solo:{n:'Solo world',i:'windmill',early:1,s:'You, a dog and a huge open world. Build machines, all the way to a cure',d:'You, a dog and a huge open world. Build machines and belts that chop, mine, farm and fight for you, all the way to a cure for everyone. The later ages are new, so they may need balancing. Friends can still join'},story:{n:'Campaign',i:'quest',s:'Eight camps, one story. Your best people and your choices carry on',d:'Eight camps, each with its own goal. Your best people carry on to the next, and so do your choices. About two hours in all, saved as you go'},rival:{n:'Rival camps',i:'rival',s:'Another camp shares the valley. Trade, help, steal, or join up',d:'Another camp shares the valley. Trade, help, steal, or join up. A friend can link their own camp to yours and be the neighbour'},trek:{n:'Migration',i:'horse',s:'A huge horde is always behind you. Pack what fits and keep moving',d:'A huge horde is always behind you. Pack what fits, choose who comes, and keep moving'},horde:{n:'Play as the horde',i:'walk',s:'One of you sends the zombies while the others hold the camp. Needs a friend',d:'One of you spends points on zombies while the others hold the camp. Needs a friend to join'},daily:{n:'Daily challenge',i:'day',d:'One map and one strange rule a day, the same for everybody'}};
const LEN=[{n:'Quick',last:10,stops:3,d:'About half an hour'},{n:'An evening',last:25,stops:6,d:'Over an hour'},{n:'Long haul',last:0,stops:12,d:'As long as you like, over many sittings'}];
const lenText=()=>{const l=LEN[opts.len];return l.d+(opts.gm=='trek'?`. ${l.stops} stops to the coast`:l.last?`. Rescue comes after night ${l.last}`:opts.gm=='horde'?'. Rescue comes after night 40':'. Build a radio mast to call for rescue')};
const RULE={nowall:['No walls','Walls and gates can\'t be built'],winter:['Always winter','Crops grow slowly and the wolves are hungry'],run:['Everything runs','Every walker is a sprinter'],fog:['Thick fog','You can\'t see far, and neither can your stands'],boss:['A boss every night','Smaller than usual, but every single night'],tiny:['Small fire','The campfire can\'t be upgraded'],glass:['Made of glass','Buildings have half the health'],hungry:['Big appetites','Everyone eats twice as much']};
/* the daily map comes from the date, so everyone gets the same one */
const ruleOn=d=>Object.keys(RULE)[Math.floor(Date.parse(d)/864e5)%8],landOn=d=>Object.keys(LAND)[hash(d)%4];
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function fixed(k,f){if(gs.gm!='daily')return f();let a=hash(gs.date+k);rand=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{return f()}finally{rand=Math.random}}
const newGs=(gm='camp',len=2)=>({gm,len,last:LEN[len].last,dead:[],choice:null,ease:1,boost:0,pet:0,rule:'',date:'',stop:1,stops:0,came:1,due:0,road:null,h:null,m:0,cp:null,size:80,pre:null,done:0,fin:0,n:0,at:null,hx:0,big:1,boat:6,deeds:[],left:[],r:null,fl:[],sc:null,sd:0,tale:[],w:null,two:0,/* the day the player last changed jobs, and whether the mayor may not build */mh:0,nb:0,/* how many of each enemy this camp has killed */zk:{}});
/* called on an empty world, before the map is made */
function setGame(){gs=newGs(opts.gm,opts.len);
 if(gs.gm=='daily'){gs.date=today();gs.len=0;gs.last=10;gs.rule=ruleOn(gs.date);lev=1;hc=false;land=landOn(gs.date);if(gs.rule=='fog')wx=nwx='fog'}
 if(gs.gm!='solo')gs.size=N;
 if(gs.gm=='solo'){gs.w=newW();gs.last=0;hc=false;land='forest';for(const k of RKS)res[k]=0;res.food=SW.larder}
 if(gs.gm=='learn'){gs.len=2;gs.last=0;gs.tu=0;lev=0;hc=false;land='forest'}
 if(gs.gm=='horde'){gs.last=gs.last||40;gs.h={p:0,q:[]}}
 if(gs.gm=='story'){gs.len=2;gs.last=0;gs.cp=newCp();land=CH[0].land}
 if(gs.gm=='rival')gs.r=newNear();
 if(gs.gm=='trek'){gs.last=0;gs.stops=LEN[gs.len].stops;gs.due=4;gs.road=roads()}}
/* short games skip the slowest part */
function headStart(){if(solo())return;if(gs.gm=='story'){Object.assign(res,CH[0].res);return arrive1()}if(gs.gm=='learn'||gs.gm=='camp'&&gs.len)return;const n=gs.gm=='trek'?3:2;for(const k of['wood','stone','food'])res[k]+=30;res.scrap+=10;for(let i=0;i<n;i++)look(recruit());suggest();if(gs.h)gs.h.p=hBudget()}
/* the day number that decides how big attacks are. On the road camps are new, so it climbs more slowly */
const hard1=()=>solo()?hardS():gs.gm=='trek'?1+(day-1)*.55|0:gs.gm=='story'?Math.max(1,CH[gs.m].h+gs.cp.hx+(day-1)*.7|0):day;
const lastNight=()=>gs.last&&day==gs.last,late=()=>gs.gm=='trek'&&day>=gs.due;
/* players with a body. The horde player only watches */
const bodies=()=>pls.filter(p=>!p.horde),hordePl=()=>pls.find(p=>p.horde);

/* ---- noise: loud things bring more zombies, and a quiet camp gets fewer. 5 is ordinary ---- */
/* word of the big machines gets out as soon as they're worked out, before one is even built */
const TNOISE={heavy:4,mortar:2,guns:3,barrels:3,motor:2,flood:2};
function noise(){const l=[],add=(n,t)=>l.push([t,n]);for(const b of blds)if(ready(b)){if(b.w=='gatling')add(3,'Gatling gun');if(b.w=='cannon')add(3,'Cannon');if(b.t=='mortar')add(2,'Mortar');if(b.t=='shed'&&b.lv==3)add(3,'Trucks');if(b.t=='smelter'&&ppl.some(p=>p.nj=='crafter'))add(2,'Smelter at night');if(b.t=='mine')add(1,'Shaft mine');if(b.t=='pit')add(1,'Stone pit');if(b.t=='mast')add(2,'Radio mast')}for(const k in TNOISE)if(has(k))add(TNOISE[k],techOf(k)[1]+' tech');
 const n=l.reduce((s,x)=>s+x[1],0),t={};for(const[k]of l)t[k]=(t[k]||0)+1;return{n,f:n<5?.92+.016*n:Math.min(1.8,1+.03*(n-5)),w:n<5?'Quiet':n<8?'Ordinary':n<15?'Loud':'Deafening',l:Object.keys(t).map(k=>k+(t[k]>1?' x'+t[k]:''))}}

/* ---- the fallen: named, remembered, and sometimes back ---- */
const full=p=>p.name+(p.nick?` "${p.nick}"`:'');
function remember(p,how,due){const b=!due&&cnt('grave')?1:0;gs.dead.push({n:p.name,k:p.nick||'',t:p.trait,d:day,how,pal:p.pal||'',c:JOBS[p.dj=='rest'?p.nj:p.dj].c,b,r:b?0:due||(Math.random()<.7?day+1+(Math.random()*3|0):0)});if(gs.dead.length>40)gs.dead.shift();return gs.dead.length-1}
/* who comes back tonight. A graveyard lays everyone to rest */
const risen=()=>cnt('grave')?[]:gs.dead.map((d,i)=>[d,i]).filter(([d])=>!d.b&&d.r&&day>=d.r).map(([,i])=>'back:'+i);
function rest1(z){const d=gs.dead[z.who];if(!d)return;d.b=1;for(const p of ppl)cheer(p,3);say(d.n+' is at rest now.',5)}

/* ---- friends, grudges and nicknames, worked out each morning ---- */
const NICK={gunner:['Deadeye','Hawk','One-shot'],patrol:['Ironside','Bear','Thunder'],any:['Scrapper','Frying Pan','Trouble']};
const pal=p=>p.pal&&ppl.find(q=>q.name==p.pal),foe=p=>p.foe&&ppl.find(q=>q.name==p.foe),stuck=p=>{const f=foe(p);return f&&(f.dj==p.dj&&p.dj!='rest'||f.nj==p.nj&&p.nj!='rest')&&f};
function stories(){let t='';const best=[...ppl].filter(p=>!p.nick&&(p.lucky||p.nk>4)).sort((a,b)=>(b.nk||0)-(a.nk||0))[0];
 if(best){best.nick=best.lucky?'Lucky':pickR((NICK[best.nj]||NICK.any).filter(n=>!ppl.some(p=>p.nick==n)))||'Lucky';t+=`Everyone is calling ${best.name} "${best.nick}" after last night. `}
 for(const p of ppl)p.nk=p.lucky=0;
 if(ppl.length>1&&Math.random()<.4){const a=pickR(ppl),b=pickR(ppl.filter(q=>q!==a));if(Math.random()<.65){if(!pal(a)&&!pal(b)&&a.foe!=b.name){a.pal=b.name;b.pal=a.name;t+=`${a.name} and ${b.name} have become friends. `}}else if(!foe(a)&&!foe(b)&&a.pal!=b.name){a.foe=b.name;b.foe=a.name;t+=`${a.name} and ${b.name} have fallen out. Keep them on different jobs. `}}
 return t}
/* bites show at dusk. An infirmary with a medic saves most people */
function bites(){for(const p of[...ppl])if(p.bit&&day>=p.bit){p.bit=0;if(cnt('clinic')&&ppl.some(q=>q!==p&&(q.dj=='medic'||q.nj=='medic'))&&Math.random()<.75){say(p.name+' has beaten the bite. The medic never left their side.',7);cheer(p,20);continue}
 const i=remember(p,'Turned on night '+day,day);gs.dead[i].b=2;const c=gs.dead[i].c;S.remove(p.g);ppl.splice(ppl.indexOf(p),1);for(const q of ppl)cheer(q,-10);riseZ(p.x,p.z,i,c);say(p.name+' has turned, inside the camp!',8);snd('bad')}}
const riseZ=(x,z,i)=>{const d=gs.dead[i]||{};return addZ('back',x,z,{goal:'fire',who:i,nm:d.n,col:d.c})};
function exile(p){if(!p.bit)return;remember(p,'Sent away on day '+day,day+1);S.remove(p.g);ppl.splice(ppl.indexOf(p),1);for(const q of ppl)cheer(q,-6);say(p.name+' walked out through the gate without looking back.',7);snd('bad')}

/* ---- dawn choices: three cards, pick one, and none of them are free ----
   when = can it turn up, no = why it can't be picked, go = what happens, and what to say. w is a survivor's name, fixed when the card is dealt */
const byName=n=>ppl.find(p=>p.name==n),lose=(p,how)=>{remember(p,how);S.remove(p.g);ppl.splice(ppl.indexOf(p),1)};
const CARD={
 strangers:{n:'Two strangers',i:'people',d:()=>'Two people are at the gate. One hides a bite, and will turn in two nights unless a medic and an infirmary save them.',no:()=>ppl.length+2>capN()?'The camp is full':'',go(){const a=recruit(),b=recruit();pickR([a,b]).bit=day+1;look(a);look(b);return`${a.name} and ${b.name} have joined you. One of them is hiding a bite.`}},
 decoy:{n:'A quiet night',i:'night',d:()=>'Leave half your food out in the wild. Tonight\'s attack is half the size.',no:()=>res.food<20?'Needs 20 food':'',go(){res.food=res.food/2|0;gs.ease=.5;return'The food is out there. Tonight will be quieter.'}},
 trade:{n:'A deal with raiders',i:'squad',when:()=>ppl.length>3,w:1,d:w=>`They want ${w}. Hand them over and nothing comes tonight. Nobody will forget it.`,no:w=>byName(w)?'':'They\'ve gone',go(w){lose(byName(w),'Handed over on day '+day);gs.ease=0;for(const p of ppl)cheer(p,-22);return w+' is gone. Tonight will be silent.'}},
 gamble:{n:'A sealed crate',i:'scrap',d:()=>'Pay 25 scrap for a crate you can\'t look inside. It could be iron, fuel or nothing at all.',no:()=>res.scrap<25?'Needs 25 scrap':'',go(){res.scrap-=25;const r=Math.random();if(r<.4){res.iron+=18;return'18 iron! Worth every bolt.'}if(r<.75){res.fuel+=14;return'14 fuel, still sealed.'}return'Bricks. Somebody out there is laughing.'}},
 extra:{n:'Work through the night',i:'build',when:()=>ppl.length>1,d:()=>'Everyone gives up their rest to haul in 45 wood and 45 stone. They\'ll be miserable.',go(){res.wood+=45;res.stone+=45;for(const p of ppl)cheer(p,-14);return'45 wood and 45 stone, and a lot of sore backs.'}},
 party:{n:'A feast',i:'food',when:()=>ppl.length>1,d:()=>'Spend 30 food on a proper feast. Everyone\'s mood goes up a lot, and the noise brings a few more zombies tonight.',no:()=>res.food<30?'Needs 30 food':'',go(){res.food-=30;gs.ease=1.15;for(const p of ppl)cheer(p,22);return'Singing, dancing, and one very bad joke. Everyone feels better.'}},
 scavenge:{n:'One dangerous trip',i:'scout',when:()=>ppl.length>2,w:1,d:w=>`${w} knows a place with 45 scrap and 8 iron. One time in four, nobody comes back from there.`,no:w=>byName(w)?'':'They\'ve gone',go(w){const p=byName(w);if(Math.random()<.25){mourn(p);return w+' never came back.'}res.scrap+=45;res.iron+=8;cheer(p,10);return w+' is back, filthy and grinning, with 45 scrap and 8 iron.'}},
 engine:{n:'Run the generator',i:'gear',when:()=>rs.length>0,d:()=>'Research goes four times faster today, even with nobody in the hut. Tonight\'s attack is a third bigger.',go(){gs.boost=day;gs.ease=1.33;return'It roars into life. Half the valley can hear it.'}},
 cure:{n:'A box of medicine',i:'medic',when:()=>ppl.some(p=>p.bit||p.hp<pMax(p)*.7||p.patient),d:()=>'Swap 15 scrap for enough medicine to heal everyone, bites included.',no:()=>res.scrap<15?'Needs 15 scrap':'',go(){res.scrap-=15;for(const p of ppl){p.hp=pMax(p);p.patient=p.bit=0}for(const p of pls)p.hp=pmax(p);return'Everyone is patched up, and nobody is hiding a bite any more.'}},
 bury:{n:'Bring them home',i:'grave',when:()=>gs.dead.some(d=>!d.b),d:()=>'Spend 15 stone and the morning burying everyone you\'ve lost. None of them will come back.',no:()=>res.stone<15?'Needs 15 stone':'',go(){res.stone-=15;for(const d of gs.dead)if(!d.b)d.b=1;for(const p of ppl)cheer(p,8);return'You said their names out loud. They can rest now.'}},
 letgo:{n:'Turn them all away',i:'gate',d:()=>'Keep the gate shut and get on with the day. Nothing gained, nothing lost.',go:()=>'You kept the gate shut.'}};
function deal3(){const l=Object.keys(CARD).filter(k=>k!='letgo'&&(!CARD[k].when||CARD[k].when())).sort(()=>Math.random()-.5).slice(0,2);gs.choice=[...l,'letgo'].map(k=>({k,w:CARD[k].w?pickR(ppl.filter(p=>!p.vip)).name:''}))}
function choose(i){const c=gs.choice&&gs.choice[i];if(!c)return;const K=CARD[c.k];if(K.no&&K.no(c.w))return;gs.choice=null;const t=K.go(c.w);for(const p of ppl)look(p);say(t,8);snd('up')}

/* ---- the dog: finds things, barks at raids, and does as it likes ---- */
let dog=null;const DOGS=['Biscuit','Pickle','Muffin','Waffle','Noodle','Turnip'];
function getDog(name,x,z){dog={name,x,z,fnd:0,t:0,...dogMesh(x,z)}}
function stepDog(dt){if(!dog)return;const d=dog;d.mv=0;d.zz=0;const near=night&&nearest(zs,{x:HX,z:HZ},CAMP[camp].r+5,z=>!z.dead&&(z.goal=='fire'||z.goal=='farm'));
 if((d.bark=(d.bark||0)-dt)<=0&&near){d.bark=rnd(3,6);d.ry=Math.atan2(near.x-d.x,near.z-d.z);pop('Woof!',d.x,d.z)}
 /* out in the open world, it never leaves you */if(solo()){if(dist(d,P)>26){d.x=P.x;d.z=P.z}}else if(night||foes(d.x,d.z,6)){if(goTo(d,HX+1.7,HZ+1.9,.4,dt,4.6)&&!near)d.zz=1;return}
 if((d.t-=dt)<=0||!d.w||d.w.out>0||d.w.down||!ppl.includes(d.w)&&!pls.includes(d.w)){d.t=rnd(8,18);d.w=pickR([...bodies(),...ppl])}
 if(d.w)goTo(d,d.w.x+Math.sin(d.t|0),d.w.z+Math.cos(d.t|0),1,dt,4.2);
 if((d.fnd+=dt)>45){d.fnd=0;const[k,n]=pickR([['scrap',4],/* on your own, this alone would feed you */solo()?['stone',4]:['food',3],['wood',5]]);gain(k,n,d.x,d.z)}}
function petDog(){if(!dog)return;pop('♥',dog.x,dog.z);if(gs.pet!=day){gs.pet=day;for(const p of ppl)cheer(p,2);say(dog.name+' is a very good dog. Everyone smiles.',4)}}
/* what you know about tonight: 2 = everything, 1 = which way, 0 = nothing. The first two nights are free */
const know=()=>spy()||gs.r&&gs.r.warn==day?2:0;
const dirs=()=>{const q=gs.h&&hordePl()?[...new Set(gs.h.q.map(x=>x.split(':')[1]))]:[];return q.length?q:sides};

/* ---- the horde player ---- */
const HCOST={walk:2,run:3,grub:3,spit:4,bloat:5,choke:6,brute:8,boss:28,ram:25,caller:28,douse:26},FRENZY=12;
const hBudget=()=>Math.round(attack()*2.7);
let rage=0;const callRescue=()=>{if(gs.last||!cnt('mast')||gs.gm=='trek'||gs.gm=='story')return;gs.last=day+1;snd('bell');say('Somebody answered! They\'ll be here at first light after night '+(day+1)+'. So will every zombie for miles.',9)};
function hordeDo(a,k,s){const h=gs.h;if(!h||!P.horde||over)return;
 if(a=='add'){const n=Object.hasOwn(HCOST,k)&&HCOST[k];if(!n||!SIDES.includes(s)||h.p<n||h.q.length+toSpawn.length+zs.length>150)return;h.p-=n;night?toSpawn.push(k+':'+s):h.q.push(k+':'+s)}
 else if(a=='undo'&&h.q.length)h.p+=HCOST[h.q.pop().split(':')[0]];
 else if(a=='frenzy'&&night&&h.p>=FRENZY&&rage<=0){h.p-=FRENZY;rage=8;snd('howl');say('The horde is in a frenzy!',4)}}
function side(h){if(gs.gm!='horde'||night||!!h==!!P.horde)return;if(h&&!pls.some(p=>p!==P&&!p.horde))return tell(P,'Someone has to run the camp.',4);if(h)for(const k in P.bag){res[k]+=P.bag[k];P.bag[k]=0}P.horde=h?1:0;P.mount=null;P.out=0;P.x=C;P.z=C+2;P.tp++;say(P.name+(h?' has joined the horde.':' is back with the camp.'),5)}

/* ---- Migration: pack up, choose a road, start again somewhere new ---- */
const PERK={cache:['Old supplies','60 wood, 40 stone and 25 scrap left behind'],seams:['Rich ground','Iron and fuel close to camp'],folk:['Friendly faces','Someone there wants to join'],hidden:['Hidden valley','The horde takes a night longer to find you']};
const RISK={wolves:['Wolves','A den close to camp'],close:['On your heels','The horde arrives a night sooner'],bare:['Bare land','Half the trees'],cold:['Bitter cold','A cold snap on the first morning'],crowd:['Already taken','Zombies are waiting there']};
const roads=()=>{const s=o=>Object.keys(o).sort(()=>Math.random()-.5),l=s(LAND),p=s(PERK),r=s(RISK);return[0,1,2].map(i=>({l:l[i],p:p[i],r:r[i]}))};
/* how much you can carry, and how much room each thing takes. The hurt ride on the carts */
const KIT=20,HURT=25,hurt1=p=>!!(p.down||p.patient),kits=()=>blds.filter(b=>ready(b)&&!isWild(b)&&(b.t=='mortar'||b.t=='turret'&&(b.w!='bow'||Object.keys(b.tr).length)));
const packCap=go=>40+20*bodies().length+12*go.filter(p=>!hurt1(p)).length+blds.reduce((s,b)=>s+(b.t=='shed'&&ready(b)?SHED[b.lv].cap*SHED[b.lv].crew:0),0),packUse=(goods,go,kt)=>RK.reduce((s,k)=>s+(goods[k]||0),0)+HURT*go.filter(hurt1).length+KIT*kt.length;
const roadFood=go=>(has('kitchen')?1:2)+go.reduce((s,p)=>s+hunger(p),0);
/* everyone needs two nights' rest before moving again */
const rested=()=>day>=gs.came+2;
let pending=null;
function trek(n,goods,leave,kt){const last=gs.stop>=gs.stops,o=gs.road&&gs.road[n];if(gs.gm!='trek'||night||over||pending||!rested()||!o&&!last||!goods||!Array.isArray(leave)||!Array.isArray(kt))return;
 const g={};for(const k of RK)g[k]=clamp(Math.floor(+goods[k]||0),0,res[k]);const go=ppl.filter(p=>!leave.includes(p.nid)),kb=kits().filter(b=>kt.includes(idx(b.x,b.z)));if(packUse(g,go,kb)>packCap(go))return tell(P,'That\'s more than you can carry.',4);
 /* it swaps the whole world, so it waits for the start of the next step */
 pending=()=>last?arrive(go):travel(o,g,go,kb)}
const arrive=go=>{won=true;const n=ppl.length-go.length;end(true,'You reached the coast',`After ${gs.stops} stops and ${day} days you can smell the sea. ${go.length} of you made it${n?`, and ${n} had to be left at the last camp`:''}. ${gs.dead.length?'You remember '+gs.dead.map(d=>d.n).slice(-8).join(', ')+'.':'Nobody was lost on the way.'}`);};
/* swap the whole world for a new one, keeping whatever o says comes along */
function moveTo(o){const k={lev,kills,glut,use,hc,gs:o.gs},nm=P.name,dn=dog&&dog.name,me=o.me||ofPl(P),m=o.mates||{...mates,...Object.fromEntries(net.links.map(l=>[l.key,ofPl(l.q)]))};
 blank();({lev,kills,glut,use,hc,gs}=k);({day,camp,tech,land}=o);rs=o.rs||[];mates=m;had=flo=null;pickSides();Object.assign(res,o.goods);Object.assign(P,me);P.name=nm;gear=P.gear;setTool(P,PTOOL[gear.weapon]);
 time=0;wx='clear';nwx=o.nwx||pickWx(day+1);HQ.max=HQ.hp=CAMP[camp].hp;genWorld();reveal(C,C,CAMP[camp].r+3);waterMesh(wat);campMesh();calcFlow();
 for(const p of o.who){const q=backP(p);q.down=0;if(!(q.hp>0))q.hp=pMax(q);q.x=C+rnd(-2,2);q.z=C+rnd(1.8,3)}if(dn)getDog(dn,C+2,C+3);
 for(const b of o.kit){let ok=0;for(let r=b.t=='shed'?5:4;r<CAMP[camp].r&&!ok;r++)for(let a=0;a<6.28&&!ok;a+=.5){const x=C+Math.cos(a)*r|0,z=C+Math.sin(a)*r|0;const n=nat[idx(x,z)];if(n&&n.k!='ruin')rmNat(n);if(!whyNot(b.t,x,z,1)){addB(b.t,x,z,b);ok=1}}}}
/* everyone is in, so tell them where they are */
function settle(t){seenDirty=1;richMap();for(const l of net.links)seat(l);say(t,12);snd('dawn');save();if(!panel||panel=='sheet'||panel=='pEnd')open_(null)}
function travel(o,g,go,kb){for(const p of ppl)if(!go.includes(p))remember(p,'Left behind at stop '+gs.stop,day+1);const lost=ppl.length-go.length,ate=roadFood(go),hung=g.food<ate,
  kit=kb.map(b=>({t:b.t,w:b.w,tr:b.tr})),sh=blds.filter(b=>b.t=='shed'&&ready(b)).sort((a,b)=>SHED[b.lv].cap-SHED[a.lv].cap)[0];if(sh)kit.push({t:'shed',lv:sh.lv});g.food=Math.max(0,g.food-ate);
 moveTo({land:o.l,day:day+1,camp,tech,rs,goods:g,kit,who:go.map(ofP),nwx:o.r=='cold'?'cold':'',gs:{...gs,choice:null,ease:1,stop:gs.stop+1,came:day+1,due:day+4+(o.p=='hidden')-(o.r=='close'),road:roads()}});hungry=hung?1:0;for(const p of ppl)cheer(p,-8*lost);
 if(o.p=='cache'){res.wood+=60;res.stone+=40;res.scrap+=25}if(o.p=='folk'&&ppl.length<capN())look(recruit());
 if(o.p=='seams')for(let i=0;i<8;i++){const a=i*.785,x=C+Math.cos(a)*(CAMP[camp].r+4)|0,z=C+Math.sin(a)*(CAMP[camp].r+4)|0,n=nat[idx(x,z)];if(n&&n.k!='ruin')rmNat(n);if(!nat[idx(x,z)]&&!wat[idx(x,z)]&&!zoneAt(x,z,0))addNat(x,z,i%2?'ore':'fuel',60,1)}
 if(o.r=='bare')for(const n of[...nat])if(n&&n.k=='wood'&&Math.random()<.5)rmNat(n);
 if(o.r=='wolves'){for(let i=0;i<60;i++){const a=rnd(0,6.28),x=C+Math.cos(a)*(CAMP[camp].r+7)|0,z=C+Math.sin(a)*(CAMP[camp].r+7)|0;if(!inb(x,z)||nat[idx(x,z)]||wat[idx(x,z)]||zoneAt(x,z,4))continue;const q={k:'den',x,z,r:2.6,hp:160};addZone(q);guards(q);break}}
 if(o.r=='crowd')for(let i=0;i<8;i++){const a=i*.785,[x,z]=dry(C+Math.cos(a)*(CAMP[camp].r+3),C+Math.sin(a)*(CAMP[camp].r+3));addZ(i%3==2?'run':'walk',x,z,{goal:'guard',hx:x,hz:z})}
 newEvent();settle(`Stop ${gs.stop} of ${gs.stops}: ${LAND[land][0].toLowerCase()}. ${PERK[o.p][0]}, but ${RISK[o.r][0].toLowerCase()}. The horde catches up on night ${gs.due}.${lost?' Nobody talks about who you left.':''}`)}

/* ---- endings and scores ---- */
function rescued(){if(gs.gm=='story'){tally();return chapterWon()}const n=ppl.length;won=true;gs.last=0;end(true,'You\'ve been rescued',`They came at first light on day ${day+1}. ${n?`${ppl.map(full).join(', ')} climbed aboard with you.`:'You climbed aboard alone.'} ${!gs.r?'':gs.r.gone=='taken'?`Nobody mentioned ${gs.r.n}. `:gs.r.gone?`There was no smoke over ${gs.r.n}. `:gs.r.trust>54||gs.r.live||gs.r.pact?`They made a second trip, for ${gs.r.n}. `:`You flew over ${gs.r.n}. They were looking up, and nobody said anything. `}${kills} kills. ${gs.dead.length?'You remember '+gs.dead.map(d=>d.n).slice(-10).join(', ')+'.':'Nobody was left behind.'}`)}
/* what a finished game is worth, piece by piece: picture, name, how many, points for each */
const worth=w=>[['night','Nights',w?day:day-1,100],['weapon','Kills',kills,2],...(solo()?[['serum','Cured',gs.w.cured||0,10]]:[['people','Survivors',ppl.length,50],['grave','Lost',gs.dead.length,-20]]),['tech','Learned',tech.size,10],...(gs.gm=='story'?[['quest','Chapters',gs.m+(gs.fin?1:0),500]]:gs.gm=='trek'?[['horse','Stops',gs.stop||0,150]]:[]),...(w||won?[['tick','Won',1,1000]]:[])].filter(p=>p[2]);
const score=w=>Math.max(0,Math.round(worth(w).reduce((s,p)=>s+p[2]*p[3],0)*[.75,1,1.5,2][lev]));
/* the score on the last screen. Playing with god mode on, or on a friend's screen, never sets a best */
function scoreBox(w){const s=score(w),g=gs.gm,old=opts.hi[g]||0,mine=!god&&net.role!='guest'&&Object.hasOwn(MODE,g);if(mine&&s>old){opts.hi[g]=s;keep()}
 return`<div class="total"><b>${s}</b><small>${mine&&s>old?old?'Your best yet':'Your first score':old?'Best: '+Math.max(old,mine?s:0):'points'}</small></div><div class="pts">${worth(w).map(([i,n,c,v])=>`<span>${ic(i)}<b>${c}</b><small>${n}</small><i class="${v<0?'no':''}">${v*c>0?'+':''}${v*c}</i></span>`).join('')}${lev!=1?`<span>${ic('upgrade')}<b>x${[.75,1,1.5,2][lev]}</b><small>${DIFF[lev].n}</small></span>`:''}</div>`}
function dailyText(w){const s=score(w),b=opts.best&&opts.best.date==gs.date?opts.best.s:0;if(s>b){opts.best={date:gs.date,s};keep()}return` Score: ${s}. ${s>b?'Your best today.':'Your best today is '+b+'.'}`}
const shareText=w=>`Holdout daily ${gs.date}, ${RULE[gs.rule][0]}: ${w?'rescued':'fell on night '+day}, ${kills} kills, ${score(w)} points`;
