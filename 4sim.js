/* ================= economy ================= */
const can=c=>Object.keys(c).every(k=>res[k]>=c[k]),pay=(c,f=1)=>{for(const k in c)res[k]-=Math.floor(c[k]*f)};
const cost=c=>Object.keys(c).map(k=>c[k]+' '+k).join(', ');
const cnt=t=>blds.filter(b=>b.t==t&&ready(b)).length,beds=()=>cnt('shelter')*(2+has('bunks')+has('open')+has('family')),capN=()=>CAMP[camp].cap+3*(has('open')+has('family')),room=()=>Math.min(beds(),capN()),
 /* why nobody can join tomorrow, as things stand. '' = someone can, max = there's no bigger camp to be had. Each morning they eat first, and a newcomer needs 2 more */
 noJoin=()=>ppl.length>=capN()?nextCamp()?'cap':'max':ppl.length>=beds()?'beds':res.food<eat()+2?'food':'';
const hunger=p=>Math.max(1,1+JOBS[p.dj].e+JOBS[p.nj].e+(p.trait=='eater'?2:p.trait=='light'?-1:0)-(has('kitchen')?1:0));
/* people eat a quarter more in the cold */
const cold1=()=>winter()||wx=='cold',eat=()=>solo()?SW.food*pls.length:Math.ceil(((has('kitchen')?1:2)+ppl.reduce((s,p)=>s+hunger(p),0))*(cold1()?1.25:1))*(gs.rule=='hungry'?2:1);
/* food above this many breakfasts starts to spoil each morning. A kitchen keeps it longer */
const keeps=()=>eat()*(has('kitchen')?5:3);
/* how fast crops grow today */
/* healing takes food: the more someone is hurt, the more they eat. h = how much they'd heal */
function meal(p,h){if(res.food<1)return h*T.slow;p.ate=(p.ate||0)+h;if(p.ate>=T.heal){p.ate-=T.heal;res.food--;pop('-1 food',p.x,p.z)}return h}
function growth(){if(solo())return(has('lamps')?1.6:winter()&&!has('green')?.5:1)*(wx=='rain'||wx=='storm'?1.35:wx=='dry'&&!has('irrigate')?.5:1);const both=has('hardy')&&has('green'),hurt=k=>both?1:has('hardy')?(1+k)/2:k;let k=both?1.25:1;k*=winter()&&!has('green')?hurt(.5):season()==2?1.25:1;if(wx=='rain')k*=1.35;else if(wx=='storm')k*=hurt(.4);else if(wx=='dry'&&!has('irrigate'))k*=hurt(.35);else if(wx=='cold'&&!has('green'))k*=hurt(.5);return k}
const penN=()=>has('stock')?7:4,crewOf=b=>SHED[b.lv].crew+(has('convoy')?2:0);
/* what a still may use: never tomorrow's breakfast */
const brewF=()=>T.still[0]/(has('alloy')?2:1),brewOK=()=>res.food>=brewF()+eat()*1.5,/* is there work for a crafter here */work1=b=>b.t=='hut'?rs.length>0:b.t=='still'?brewOK():res.ore>1&&res.wood>0;
const depCap=()=>has('stores')?300:has('crates')?140:60,sum=o=>o.wood+o.stone+o.ore+o.fuel+(o.oil||0)+(o.copper||0)+(o.sample||0)+(o.scrap||0),bagCap=()=>GEAR.bag.v[gear.bag]*(P.role=='gatherer'?1.25:1)*(has('trails')?1.5:1)|0;
const wildDepots=()=>blds.filter(b=>b.t=='depot'&&ready(b)&&isWild(b)),drops=()=>[HQ,...blds.filter(b=>(b.t=='depot'||b.t=='store')&&ready(b))];
const nearDepot=(x,z)=>wildDepots().filter(b=>hyp(b.x-x,b.z-z)<=T.wildRange).sort((a,b)=>sum(b.store)-sum(a.store))[0];
/* spend drop-off stock first when building in the wild */
const canAt=(c,d)=>Object.keys(c).every(k=>res[k]+((d&&d.store[k])||0)>=c[k]);
function payAt(c,d){for(const k in c){let n=c[k];if(d&&d.store[k]){const u=Math.min(n,d.store[k]);d.store[k]-=u;n-=u}res[k]-=n}}
/* everything a building was made from, upgrades included */
function madeOf(b){if(b.hq)return solo()?{wood:150,stone:100}:{wood:30*camp,stone:20*camp};const r={},add=c=>{for(const k in c||{})r[k]=(r[k]||0)+c[k]};add(bCost(b.t,b.mt));if(b.t=='turret')add(W[b.w].c);if(b.t=='shed'){if(b.lv>1)add(SHED[2].c);if(b.lv>2)add(SHED[b.lv].c)}return r}
const fixCost=b=>{const c=madeOf(b),f=T.repair*(1-b.hp/maxHp(b)),r={};for(const k in c){const n=Math.ceil(c[k]*f);if(n)r[k]=n}return r};
const price=k=>({[k]:Math.ceil(LOT[k]*(1+T.glut*(glut[k]||0)))}),swap=(a,b)=>({[b]:Math.floor(LOT[a]*VAL[a]*.8/VAL[b])});
/* can this go here? returns '' if yes, or the reason */
const wellAt=(t,x,z)=>zones.find(q=>q.k==WELL[t][0]&&hyp(q.x-x-.5,q.z-z-.5)<q.r+1);
/* a finished ring of walls, gates, water or cliffs round this square, with a drop-off inside: an outpost as good as camp ground */
function walled(x,z){const l=[idx(x,z)],s=new Set(l);let d=0;for(const i of l){const X=i%N,Y=i/N|0;if(l.length>250||X<1||Y<1||X>N-2||Y>N-2)return false;if(G[i]&&G[i].t=='depot'&&ready(G[i]))d=1;for(const j of[i-1,i+1,i-N,i+N]){const b=G[j];if(!s.has(j)&&!hard(j)&&!(b&&(b.t=='wall'||b.t=='gate')&&ready(b))){s.add(j);l.push(j)}}}return!!d}
/* clear squares between a building and a wall c squares below it. An infirmary only needs its two where the beds stick out, and an outpost is tight, so nothing there needs more than one */
const wallGap=(t,c,wild)=>t=='clinic'?c==2?2:1:Math.min(wild?1:9,B[t].wr!=null?B[t].wr:B[t].room);
function whyNot(t,x,z,plan,mt){if(!inb(x,z)||x<1||z<1||x>N-2||z>N-2)return'Off the map';const i=idx(x,z),D=B[t];if(t=='fire'){const n=fireNo(x,z);if(n)return n}if(G[i])return'Something is there';if(!seen[i])return'You haven\'t explored there';if(wat[i]==1)return'You can\'t build on water';if(wat[i]==3)return'The ship is in the way';if(t=='fisher'&&seaNear(x,z)<10)return seaNear(x,z)?'Closer to the sea':'Only by the sea';if(nat[i])return'Clear that first';if(gs.rule=='nowall'&&(t=='wall'||t=='gate'))return'No walls today';if(t=='bore'&&!hillAt(x,z)&&!hillAt(x,z,4))return'Only in the hills or the snow';if(t=='cure'&&blds.some(b=>b.t=='cure'))return'One is enough';if(t=='cure'&&hyp(x+.5-HX,z+.5-HZ)>CURE.near)return'Build it closer to the fire';if(WELL[t]&&!wellAt(t,x,z))return t!='lodge'?'Only on a quarry':'Only in an old grove';
 const wild=!solo()&&hyp(x+.5-HX,z+.5-HZ)>CAMP[camp].r,d=wild?nearDepot(x,z):null;if(wild&&!plan){if(!D.wild&&!(d&&walled(x,z)))return d?'Wall this outpost in first, with no gaps':'Too far out. Upgrade the campfire, or wall in an outpost';if(D.wild==1&&!d)return'Out here, build within '+T.wildRange+' squares of a drop-off'}
 if(zones.some(q=>!q.dead&&(q.k=='nest'||q.k=='den')&&hyp(q.x-x-.5,q.z-z-.5)<2.2))return'Not on top of that';
 for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const b=inb(x+a,z+c)&&G[idx(x+a,z+c)];if(!b||b.t=='trap'||t=='trap')continue;const m=Math.max(Math.abs(a),Math.abs(c));const w=b.t=='wall'||b.t=='gate',me=t=='wall'||t=='gate';let need;if(b.hq)need=1;else if(w&&me)need=0;else if(me)need=wallGap(b.t,-c,wild);else if(w)need=wallGap(t,c,wild);else need=Math.max(D.room,B[b.t].room);
  if(m<=need)return b.hq?'Leave a gap around the fire':'Needs '+need+' clear square'+(need>1?'s':'')+' from the '+B[b.t].n.toLowerCase()}
 if(!plan&&!canAt(bCost(t,mt),d))return'Not enough: needs '+cost(bCost(t,mt));if(zs.some(q=>hyp(q.x-x-.5,q.z-z-.5)<.8))return'Something is in the way';return''}
/* all of the cost back while it's going up, half once it's built, less any damage. Wild buildings pay back into the drop-off that supplied them */
function refund(b){const f=(b.con?1:.5)*(1-Math.min(1,b.hurt||0)),c=bCost(b.t,b.mt),r={};for(const k in c){const n=Math.round(c[k]*f);if(n)r[k]=n}return r}
function giveAt(c,d){for(const k in c){let n=c[k];if(d&&k in d.store){const u=Math.max(0,Math.min(n,depCap(d)-sum(d.store)));d.store[k]+=u;n-=u}res[k]+=n}}
function place(t,x,z,free){if(!inb(x,z))return'';if(t=='remove'){const b=G[idx(x,z)];if(b&&b.t=='span')return'';if(b&&!b.hq){if(b.store&&sum(b.store)){if(isWild(b))addPile(b.x+.5,b.z+.5,b.store);else for(const k in b.store)res[k]+=b.store[k]}/* whatever a machine was holding */for(const o of[b.inq,b.out])for(const k in o||{})res[k]+=o[k];if(b.it)res[b.it]=(res[b.it]||0)+1;if(b.held)res.sample+=b.held;snd('wall');rmB(b);giveAt(refund(b),isWild(b)?nearDepot(x,z):null);return 1}return''}
 const mt=free&&free.mt,w=whyNot(t,x,z,0,mt);if(w)return G[idx(x,z)]?'':w;if(t=='fire'){pay(B.fire.c);moveFire(x+1,z+1);return 1}payAt(bCost(t,mt),isWild({x,z})?nearDepot(x,z):null);snd('build');put(t,x,z,free);return 1}
/* swap a wall for a gate. If a gate can't go there, the wall stays as it was */
function toGate(b){rmB(b);if(place('gate',b.x,b.z,{mt:b.mt})!==1)addB('wall',b.x,b.z,{hp:b.hp,hurt:b.hurt,mt:b.mt})}
function put(t,x,z,free){const b=addB(t,x,z,Object.assign({con:B[t].t},free));b.hp=maxHp(b)*.25;ruins=ruins.filter(r=>r.x!=x||r.z!=z)}
/* where each piece of a ready-made outpost would go. no = why it can't be placed */
/* the squares of a plan's wall. The corners are cut so every wall is close enough to the drop-off */
function rimOf(r){const l=[];if(r)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const m=Math.max(Math.abs(a),Math.abs(b)),e=Math.abs(a)+Math.abs(b);if(r>3?m==r&&e<9||e==8&&m<r:m==r)l.push([a,b])}return l}
/* the most a plan can cost, before you've picked a spot */
function planCost(k){const n=rimOf(PLAN[k].r).length,c={};for(const[t,q]of[['depot',1],['turret',1],['wall',Math.max(0,n-1)],['gate',n?1:0]])for(const r in B[t].c)if(q)c[r]=(c[r]||0)+B[t].c[r]*q;return c}
function planAt(k,x,z){const r=PLAN[k].r,l=[['depot',x,z]],c={...B.depot.c},add=(t,X,Z)=>{l.push([t,X,Z]);for(const q in B[t].c)c[q]=(c[q]||0)+B[t].c[q]};let no=whyNot('depot',x,z,1);
 if(!no&&blds.some(b=>b.t=='depot'&&Math.max(Math.abs(b.x-x),Math.abs(b.z-z))<=r))no='There\'s a drop-off here already';
 const s=[[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,2],[2,-2],[-2,-2]].find(([a,b])=>!whyNot('turret',x+a,z+b,1));if(s)add('turret',x+s[0],z+s[1]);else no=no||'No room for the bow stand';
 /* the gate faces the camp */
 const dx=HX-x,dz=HZ-z,ew=Math.abs(dx)>Math.abs(dz),ga=ew?Math.sign(dx)*r:0,gb=ew?0:Math.sign(dz)*r;
 for(const[a,b]of rimOf(r)){const t=a==ga&&b==gb?'gate':'wall';if(!whyNot(t,x+a,z+b,1))add(t,x+a,z+b)}
 const d=nearDepot(x,z);if(!no&&!canAt(c,d))no='Not enough: needs '+cost(c);return{l,c,no,d}}
function placePlan(k,x,z){const q=planAt(k,x,z);if(q.no)return q.no;payAt(q.c,q.d);for(const[t,a,b]of q.l)put(t,a,b);snd('build');return 1}
/* what came in and went out. shortcut: things that cancel out inside one step aren't counted, fine until something trades every step */
function tally(){if(had&&!god)for(const k of rks()){const d=res[k]-(had[k]||0),u=use[0][k]=use[0][k]||[0,0];if(d>0)u[0]+=d;else u[1]-=d}had={...res}}
function gain(k,n,x,z){n=Math.round(n);if(!n)return;if(k=='food'&&quest&&quest.k=='food')quest.h+=n;res[k]+=n;pop('+'+n+' '+k,x,z)}
function store(b,bag,x,z){let left=0;for(const k in bag){if(!bag[k])continue;if(b.hq||!isWild(b))gain(k,bag[k],x,z),bag[k]=0;else{const u=Math.min(bag[k],depCap(b)-sum(b.store));if(u>0){b.store[k]+=u;bag[k]-=u;pop('+'+u+' '+k,x,z,1)}left+=bag[k]}}snd('tend');return left}

/* ================= people ================= */
const freeName=()=>{const f=NAMES.filter(n=>!ppl.some(p=>p.name==n));return pickR(f.length?f:NAMES)};
const lvl=(p,j)=>{const x=(p.sk[j]||0);return x>=60?3:x>=25?2:x>=8?1:0};
const pMax=p=>90*(has('train')?1.5:1)*(has('coats')?1.25:1)*(has('plate')?1.4:1)*(p.trait=='tough'?1.4:1);
function recruit(name,trait){const p=Object.assign(person(JOBS.rest.c,HX+rnd(-1,1),HZ+2.4),{nid:++nids,name:name||freeName(),trait:trait||pickR(Object.keys(TRAIT)),dj:'rest',nj:'rest',sk:{},cd:0,bag:emptyBag(),focus:'auto',mo:60,ph:rnd(0,6)});p.x=p.g.position.x;p.z=p.g.position.z;p.hp=pMax(p);ppl.push(p);return p}
function look(p){const j=shift()=='n'?p.nj:p.dj,w=j=='rest'&&p.dj!='rest'&&shift()=='n'?p.dj:j;if(p.col!=w){p.col=w;recol(p,JOBS[w].c,w,[...p.name].reduce((a,c)=>a*7+c.charCodeAt(0)&1023,3))}}
const shift=()=>night||time>T.day-T.dusk?'n':'d';
/* ---- working day and night. `tir` is how many nights in a row someone has done both, and it drops by one for each they don't.
   One night is worth about a quarter of a day. Two in a row lose more than they gain. Then they refuse, and then they leave ---- */
const both=p=>p.dj!='rest'&&p.nj!='rest'&&p.trait!='owl',worn=p=>Math.max(0,(p.tir||0)-(has('masters')?1:0)),tired=p=>worn(p)>0,zest=p=>T.tired[Math.min(worn(p),T.tired.length-1)],
 /* refusing tonight, or about to */onStrike=p=>!!p.no||!night&&both(p)&&worn(p)>=T.strike;
function strike(){const l=[];for(const p of ppl)if(p.trait!='owl'&&worn(p)>=T.strike&&p.wd>T.day*.3){p.no=1;if(p.nj!='rest'){p.mu=(p.mu||0)+1;l.push(p)}}
 if(l.length){say(listOf(l.map(p=>p.name))+(l.length>1?' refuse':' refuses')+' to work tonight after too many double shifts.'+(l.some(p=>p.mu>=T.quit)?' Someone is packing their things.':' If it happens again, they\'ll leave.'),8);snd('bad')}}
/* each dawn: who did both shifts, who gets to rest, and who has had enough. At most one leaves a morning */
function restUp(len){let s='';const q=ppl.find(p=>p.no&&p.mu>=T.quit&&!p.vip);if(q){if(q.cart)dropCart(q);S.remove(q.g);ppl.splice(ppl.indexOf(q),1);for(const p of ppl)cheer(p,-4);s=q.name+' has left, worn out from working day and night. '}
 for(const p of ppl){if(p.trait!='owl')p.tir=p.wd>T.day*.3&&p.wn>len*.3?(p.tir||0)+1:Math.max(0,(p.tir||0)-1);if(!p.tir)p.mu=0;p.wd=p.wn=p.no=0;if(p.one!=null){p.nj=p.one;p.one=null}}return s}
/* the first time anyone gets two jobs, say what it costs */
function twoJobs(){if(!gs.two&&ppl.some(both)){gs.two=1;say('Someone now works day and night. One night gets you a bit extra. Two in a row lose more than they gain. After three they refuse, and then they leave.',12)}}
/* tonight only: day workers fill the empty stands, and go back to their own jobs at dawn */
function cover(){const was=new Map(ppl.map(p=>[p,p.nj]));CMD.staff('n','gunner',Math.min(ppl.length,stands()));for(const p of ppl)if(p.nj!=was.get(p)&&p.dj!='rest')p.one=was.get(p);twoJobs()}
const listOf=l=>l.join(', ').replace(/, ([^,]*)$/,' and $1');
/* anyone inside a Choker's cloud */
let foulT=-1,fouls=[];const gassed=o=>{if(foulT!=tt){foulT=tt;fouls=zs.filter(z=>z.k=='choke'&&!z.dead)}return fouls.some(z=>dist(z,o)<CLOUD.r)},lungs=o=>gassed(o)?CLOUD.k:1;
const speed=p=>2.7*lungs(p)*(p.trait=='quick'?1.2:1)*(has('paths')?1.25:1)*(hungry?.75:1)*(p.hp<pMax(p)*.4?.75:1);
const pace=(p,j)=>(1+.2*lvl(p,j))*(has('meals')?1.2:1)*(has('hands')?1.25:1)*zest(p)*lungs(p)*(hungry?.6:1)*(p.trait=='clumsy'?.85:1)*(p.trait=='dark'&&night?.6:1)*(weary?.5:1)*(chill?.7:1)*(.75+p.mo/200);
/* mood runs from 0 to 100, and 50 is an ordinary day's work. These are what changes it each morning */
const moods=p=>{const r=[hungry?['Went hungry',-20]:['Enough to eat',3]];const tw=both(p)&&!onStrike(p)?worn(p)+1:worn(p)-1;if(tw>0)r.push(['Worn out',tw>2?-18:tw>1?-10:-4]);else if(p.dj=='rest'||p.nj=='rest')r.push(['Time to rest',4]);if(cnt('cook')&&!hungry)r.push(['Hot meals',8]);if(cnt('grave'))r.push(['A place to remember',2]);if(weary)r.push(['Woken by the bell',-5]);if(chill)r.push(['Freezing',-12]);else if(wx=='storm'||wx=='cold')r.push(['Grim weather',-3]);const f=pal(p),e=stuck(p);if(f)r.push(['Has a friend here',f.dj==p.dj&&p.dj!='rest'?6:3]);if(e)r.push(['Stuck working with '+e.name,-9]);return r};
const cheer=(p,n)=>{p.mo=clamp(p.mo+n,0,100)},moodOf=p=>p.mo>=75?'Happy':p.mo>=45?'Content':p.mo>=25?'Unhappy':'Miserable';
/* someone is gone, and the rest feel it */
function mourn(p){remember(p,'Fell on '+(night?'night ':'day ')+day);const f=pal(p);if(f)cheer(f,-15);S.remove(p.g);ppl.splice(ppl.indexOf(p),1);const g=cnt('grave');for(const q of ppl)cheer(q,g?-7:-15);say(full(p)+' has died.'+(f?' '+f.name+' has lost their closest friend.':'')+(ppl.length?g?' The camp said goodbye at the graveyard.':' With no graveyard, they may not stay dead.':''),6);snd('bad')}
function xp(p,j,n){const a=lvl(p,j);p.sk[j]=(p.sk[j]||0)+n*(has('masters')?2:1);if(lvl(p,j)>a){snd('up');say(p.name+' is now a level '+lvl(p,j)+' '+JOBS[j].n.toLowerCase()+'.',4)}}
const act=(p,a,tool)=>{p.act=a;p.want=tool};
const foes=(x,z,r)=>{for(const q of zs)if(!q.dead&&hyp(q.x-x,q.z-z)<r)return true;return false};
const nearest=(l,p,r,f)=>{let b=null,bd=r;for(const o of l){if(!o||f&&!f(o))continue;const c=o.hq||o.t?cen(o):o,d=hyp(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b=o}}return b};

/* ---- dawn and dusk ---- */
function dawn(){if(solo())return dawnS();tally();if(night&&gs.last&&day>=gs.last)return rescued();const sWas=season(),len=time+T.dusk;night=false;time=0;for(const z of zs)if(z.k=='wolf'&&z.goal=='farm')z.goal='roam';/* anyone still on their way keeps coming */const left=toSpawn.length+zs.filter(z=>z.goal=='fire'||z.goal=='farm').length;if(!left)bell=0;weary=rung;rung=0;for(const k in glut)glut[k]=Math.max(0,glut[k]-1);gs.ease=1;
 let txt='You made it through night '+day+'. ';if(left)txt+=left+' raider'+(left>1?'s are':' is')+' still here, so finish them off. ';if(weary)txt+='The bell wore everyone out, so work is half speed today. ';day++;pickSides();const need=eat();
 if(res.food>=need){res.food-=need;hungry=0;/* the cold keeps it fresh */const bad=Math.max(0,Math.floor((res.food-keeps())*(cold1()?.1:.25)));if(bad){res.food-=bad;txt+=bad+' food spoiled. '}}else{res.food=0;hungry++;if(hungry>1&&ppl.some(p=>!p.vip)){const p=pickR(ppl.filter(p=>!p.vip));S.remove(p.g);ppl.splice(ppl.indexOf(p),1);txt+='Two mornings without enough food, and '+p.name+' has left. '}else txt+='There wasn\'t enough food. Everyone is slow today. '}
 for(const p of ppl)cheer(p,moods(p).reduce((s,m)=>s+m[1],0)+Math.round((60-p.mo)*.25));txt+=restUp(len);
 for(const b of blds){b.deals=4;if(b.t=='pen'&&ready(b)){if(res.food>=b.n&&b.care>=1){res.food-=b.n;b.give=b.n*(has('breed')?5:3.4)*(has('herds')?1.75:1);if(b.n<penN())b.n++}else b.give=0;b.care=0}}
 let k=has('radio')?2:1;const got=[];while(k--&&ppl.length<room()&&res.food>=2&&!hungry)got.push(recruit());
 /* now and then one more turns up, if there's a bed and another breakfast put by. Never more than one, so the radio is always worth having */const extra=k<0&&!hungry&&ppl.length<room()&&res.food>=eat()+2&&Math.random()<T.more;if(extra){got.push(recruit());txt+='A nice surprise at the gate! '}
 if(got.length)txt+=got.map(p=>p.name+' ('+TRAIT[p.trait][0].toLowerCase()+')').join(', ').replace(/, ([^,]*)$/,' and $1')+' joined. ';else{const j=ppl.length>=room()?noJoin():'food';if(j!='max')txt+='Nobody joined. '+{cap:'The camp is full, so upgrade the campfire. ',beds:'Every bed is taken, so build a shelter. ',food:'There wasn\'t enough food for one more. '}[j]}
 for(const p of pls)p.hp=Math.min(pmax(p),p.hp+40);HQ.hp=Math.min(HQ.max,HQ.hp+HQ.max*.12);
 wx=nwx;nwx=pickWx(day+1);chill=0;txt+=weather();if(BAD[nwx])txt+='Tomorrow: '+WX[nwx].toLowerCase()+'. '+BAD[nwx]()+' ';if(season()!=sWas)txt+=SEASON[season()]+' has come. '+(winter()&&!has('green')?'Crops barely grow, everyone eats more, and wolves are hungry. ':'');
 /* the last twelve come up just outside the camp, where gatherers can reach them */for(let i=0;i<46;i++){const a=rnd(0,6.283),d=rnd(CAMP[camp].r+2,CAMP[camp].r+7),x=(i>33?HX+Math.cos(a)*d:rnd(1,N-1))|0,z=(i>33?HZ+Math.sin(a)*d:rnd(1,N-1))|0;if(hyp(x-HX,z-HZ)>CAMP[camp].r+1&&!G[idx(x,z)]&&!nat[idx(x,z)]&&!wat[idx(x,z)]&&!zones.some(q=>hyp(q.x-x,q.z-z)<q.r+1.2)&&!blds.some(b=>Math.abs(b.x-x)<3&&Math.abs(b.z-z)<3))addNat(x,z,Math.random()<.7?'wood':'stone')}
 denBack();for(const q of zones)guards(q);for(const n of nat)if(n&&n.rich&&n.n<90){const e=dugOut(n);n.n=Math.min(90,n.n+(n.k=='fuel'||n.k=='ore'?25:15));if(e)tellN(n)}newEvent();if(quest&&day>quest.end)questFail();if(!quest&&day>2&&ppl.length&&Math.random()<.65){newQuest();txt+=questText(quest)+' '}txt+=stories()+rDawn();if(gs.gm=='story'&&chap().n=='The signal'&&cnt('mast'))gs.n++;gs.choice=null;if(day>2&&day%2)deal3();if(gs.h)gs.h.p=hBudget(),gs.h.q=[];if(gs.gm=='trek'&&day==gs.due)txt+='The huge horde arrives tonight. Pack up and go! ';if(gs.last&&day==gs.last)txt+='Tonight is the last night. Rescue comes at dawn. ';for(const p of ppl)look(p);snd('dawn');say(txt,10);tally();use=[{},use[0]];if(!left)save()}
/* bad weather is known a day ahead, and this is how to get ready for it */
const coldWood=()=>6+3*ppl.length,BAD={storm:()=>'Lightning will hit buildings and crops will barely grow, so keep food and materials.',cold:()=>`Keep ${coldWood()} wood for the fire, or everyone freezes. Crops slow down and everyone eats more.`,dry:()=>has('irrigate')?'Your irrigation will keep the crops going.':'Crops will grow at a third of the speed, so stock up on food or research Irrigation.'};
function pickWx(d){if(gs.rule=='fog')return'fog';const s=gs.rule=='winter'?3:((d-1)/T.seasonDays|0)%4;if(d<3)return'clear';if(d>4&&Math.random()<.28)return s==3?'cold':s==1?'dry':s==2?Math.random()<.6?'storm':'cold':Math.random()<.6?'storm':'dry';return Math.random()<.5?'clear':Math.random()<.6?'rain':'fog'}
function weather(){boltT=rnd(8,20);if(wx=='storm')return'A storm has rolled in. ';if(wx=='dry')return'A drought has set in. ';if(wx!='cold')return'';const n=coldWood();if(res.wood>=n){res.wood-=n;return`A cold snap. The fire burned ${n} extra wood to keep everyone warm. `}res.wood=0;chill=1;for(const p of ppl)p.hp=Math.max(10,p.hp-pMax(p)*.25);for(const p of pls)p.hp=Math.max(10,p.hp-25);return'A cold snap, and not enough wood to keep warm. Everyone is hurt and slow today. '}
/* lightning never finishes a building off */
function bolt(){const b=pickR(blds.filter(b=>ready(b)&&b.t!='farm'&&!flatT(b.t)));if(!b)return;const d=Math.min(maxHp(b)*.25,b.hp-5);if(d>0)hurtB(b,d);bolt1(b.x+.5,b.z+.5);pop('Lightning',b.x+.5,b.z+.5);snd('thunder')}

/* ---- jobs your survivors ask for, one at a time ---- */
const zname=q=>(ZONE[q.zk]||[''])[0].toLowerCase();
const questText=q=>({kill:`${q.by} wants the camp to feel safer. Kill ${q.n} enemies.`,clear:`${q.by} wants the ${zname(q)} cleared of enemies.`,rescue:`${q.by} heard someone calling for help. Find them before dark.`,build:`${q.by} would love a ${q.t&&B[q.t].n.toLowerCase()}. Build one.`,food:`${q.by} is worried about supplies. Bring in ${q.n} food.`})[q.k];
const questNow=q=>q.k=='clear'?q.h+' left':q.k=='rescue'||q.k=='build'?'':Math.min(q.h,q.n)+'/'+q.n;
function newQuest(k){const zo=zones.filter(q=>['quarry','wreck','grove'].includes(q.k)&&zs.filter(z=>!z.dead&&z.hz1===q).length>1),bu=['cook','grave','bell'].filter(t=>!blds.some(b=>b.t==t)),l=['kill'];if(zo.length)l.push('clear','clear');if(ppl.length<room())l.push('rescue','rescue');if(bu.length)l.push('build');if(cnt('farm'))l.push('food');k=k||pickR(l);
 quest={k,by:pickR(ppl).name,h:0,n:k=='kill'?12+3*day:k=='food'?20+4*ppl.length:0,base:kills,end:day+(k=='rescue'?0:2),scrap:10+3*day};if(k=='rescue')newEvent(null,'person');if(k=='build')quest.t=pickR(bu);if(k=='clear'){const q=pickR(zo);Object.assign(quest,{zi:zones.indexOf(q),zk:q.k,x:q.x,z:q.z,h:zs.filter(z=>!z.dead&&z.hz1===q).length})}}
function questStep(){const q=quest;if(q.k=='kill')q.h=kills-q.base;if(q.k=='clear')q.h=zs.filter(z=>!z.dead&&z.hz1===zones[q.zi]).length;if(q.k=='clear'?!q.h:q.k=='build'?cnt(q.t):q.n&&q.h>=q.n)questDone()}
function questDone(){const q=quest;quest=null;res.scrap+=q.scrap;for(const p of ppl)cheer(p,p.name==q.by?25:8);say(`Done! ${q.by} is delighted, and everyone's mood is up. You got ${q.scrap} scrap.`,7);snd('up')}
function questFail(){const p=ppl.find(p=>p.name==quest.by);if(p){cheer(p,-8);say(p.name+' is disappointed that nobody helped.',5)}quest=null}
const nests=()=>zones.filter(q=>q.k=='nest'&&!q.dead).length;
const attack=()=>T.zCount(hard1())*(1+T.friend*(bodies().length-1))*DIFF[lev].z*noise().f*gs.ease*rivalF()*(gs.cp?gs.cp.big*oldFriends():1)*(lastNight()?2:1)*(late()?2.5+(day-gs.due):1);
/* tonight's attack. The same all day, so scouts can report it */
function raidPlan(){if(!gs.ease)return[];const day=hard1(),f=(zones.some(q=>q.k=='nest')?.55+.15*nests():1)+(nests()?0:Math.max(0,day-15)*.04),n=Math.round(attack()*f),l=[];
 for(let i=0;i<n;i++)l.push(day>8&&i%14==9?'choke':day>6&&i%12==6?'bloat':day>5&&i%8==7?'brute':day>4&&i%6==5?'spit':day>1&&i%4==3||gs.rule=='run'?'run':'walk');
 if(day>2&&(cnt('farm')||cnt('pen')))for(let i=0;i<1+(day/3|0);i++)l.splice(1+i*2,0,'grub');
 l.splice(n>>1,0,...boss1());for(const r of risen())l.push(r);return l}
/* what's coming: whatever the horde player has queued, or the usual */
const tonight=()=>hordePl()&&gs.h.q.length?gs.h.q.map(x=>x.split(':')[0]):raidPlan().map(x=>x.split(':')[0]);
/* the last night brings them all */
const boss1=()=>late()?['boss','caller']:lastNight()?BOSS.slice(0,gs.last<15?2:4):bosses(day);
const plural=(n,s)=>n+' '+s+(n>1?'s':'');
/* a scout has to have been out today to know anything (p.eyes) */
const spy=()=>!night&&time>T.day-45&&ppl.some(p=>p.dj=='scout'&&p.eyes==day&&!p.down&&!p.patient);
const spyText=()=>{const l=tonight();return!l.length?'nothing at all is coming':`${l.length} enemies from the ${dirs().join(', ')}: ${Object.keys(ZK).filter(k=>l.includes(k)).map(k=>plural(l.filter(x=>x==k).length,ZK[k].n.toLowerCase())).join(', ')}`};
function dusk(){save();clearEvent();if(quest&&quest.k=='rescue')questFail();for(const z of zs)/* never where someone could see it go */if(z.ev&&!z.dead&&[...bodies(),...ppl].every(p=>dist(z,p)>18))z.dead=2;sweep();const from=know()?dirs():0,mine=hordePl()&&gs.h.q.length;toSpawn=toSpawn.concat(mine?gs.h.q.splice(0):raidPlan());if(hordePl()&&!mine)gs.h.p=0;for(const k of toSpawn)if(k.startsWith('back:'))gs.dead[k.slice(5)].b=2;const bs=mine?[]:boss1();gs.choice=null;night=true;flowDirty=true;dirtyT=0;time=0;spawnT=0;bites();
 /* raiders go for wild buildings. They are extra, and never count against the camp attack */
 const wd=gs.ease?wilds():[];if(wd.length){const ds=wd.filter(b=>b.t=='depot');let r=1+(day*.2|0);for(const d of ds)r+=zones.some(q=>['quarry','wreck','grove'].includes(q.k)&&hyp(q.x-d.x,q.z-d.z)<9)?1+(day*.2|0):1;if(wd.some(b=>b.t=='span'))r+=2+day;r=Math.min(r,14-zs.filter(z=>z.sq).length);
  for(let i=0;i<r;i++){const d=pickR(ds.length?ds:wd),a=Math.atan2(d.z-HZ,d.x-HX)+rnd(-1,1),[x,z]=dry(clamp(d.x+Math.cos(a)*13,1,N-2),clamp(d.z+Math.sin(a)*13,1,N-2));addZ(day>6&&i%6==5?'brute':i%4==3?'run':'walk',x,z,{goal:'wild',sq:1})}}
 if(cnt('pen'))for(const z of zs)if(z.k=='wolf'&&Math.random()<.4)z.goal='farm';
 snd('dusk');for(const p of ppl)look(p);say((lastNight()?'The last night. Hold on until dawn. ':'Night '+day+'. ')+(toSpawn.length?from?'They\'re coming from the '+from.join(', ')+'.':'They\'re coming, and nobody knows from where.':'Not a sound out there.')+bs.map(k=>` A ${ZK[k].n} is with them. ${ZK[k].b}.`).join('')+(wd.length?' Raiders are heading for your buildings in the wild.':''),7)}
/* a second boss joins in after day 20 */
const bosses=d=>d%5?gs.rule=='boss'?[BOSS[d%4]]:[]:d>20?[BOSS[(d/5-1)%4],BOSS[(d/5)%4]]:[BOSS[d/5-1]];
function addZ(k,x,z,o){const q=ZK[k],D=DIFF[lev],own=solo(),nest=o&&o.hz1&&o.hz1.k=='nest',lv=nest?Math.max(NEST.lv*nestK(),hard1()):hard1(),hp=T.zHp(lv)*q.h*D.hp*(own?SW.hp*(1+SW.tough*Math.max(0,hardS()-SW.late)):1)*(q.b?D.b*(gs.rule=='boss'?.4:1):1);zs.push(Object.assign(zombieMesh(k,x,z,o&&o.col),{k,x,z,hp,sp:q.sp*rnd(.92,1.08),dmg:q.d*(1+lv*.015)*D.d*(nest?day<NEST.late[0]?NEST.d:NEST.late[1]:1)*(own?SW.dmg:1),cd:0,ph:rnd(0,6),goal:'fire'},o));const w=zs[zs.length-1];w.max=hp;return w}
/* k can carry more: 'back:3' is the fourth person you lost, and 'walk:north' comes from the north */
function spawn(k,gap=15){const[t,w]=k.split(':'),s=SIDES.includes(w)?w:pickR(sides),a={north:-1.57,south:1.57,west:3.14,east:0}[s]+rnd(-.45,.45),r=Math.max(CAMP[camp].r+gap,land=='island'&&gap>9?28:0),[x,z]=dry(clamp(HX+Math.cos(a)*r,1,N-2),clamp(HZ+Math.sin(a)*r,1,N-2));k=t;if(k=='back')return riseZ(x,z,w);return addZ(k,x,z,{goal:k=='grub'?'farm':'fire',soft:k!='grub'&&!ZK[k].b&&Math.random()<.5})}
function end(w,h,x){over=true;if(!w)toFar({f:'fell'});const dl=gs.gm=='daily';$('again').sure=0;$('again').textContent='Start from day 1';$('eh').textContent=h||(w?'The nests are gone':'The fire went out');$('et').textContent=x||(w?`You cleared the wild on day ${day}, with ${ppl.length} survivor${ppl.length==1?'':'s'} and ${kills} kills. There are still zombies out there, so you can carry on for as long as you last.`:`You lasted until night ${day}, with ${ppl.length} survivor${ppl.length==1?'':'s'} and ${kills} kills.${gs.dead.length?' You remember '+gs.dead.map(d=>d.n).slice(-10).join(', ')+'.':''}`);if(dl){$('et').textContent+=dailyText(w);forget('daily')}$('share').style.display=dl?'':'none';$('share').textContent='Copy my score';$('share').txt=dl?shareText(w):'';$('endless').style.display=w&&!dl&&gs.gm!='trek'&&gs.gm!='story'?'':'none';$('next').style.display=w&&gs.gm=='story'&&!gs.fin?'':'none';$('pEnd').classList.toggle('go',w&&(solo()||gs.gm=='story'&&!gs.fin));$('next').textContent=gs.m==CH.length-1?'Choose who gets on':'Choose who carries on';$('redo').style.display=gs.gm=='story'&&!w?'':'none';$('retry').style.display=w||dl?'none':'';$('escore').innerHTML=scoreBox(w);open_('pEnd')}

/* ================= damage ================= */
/* explosions leave the ground brown for a while */
const scars=[],scarG=new THREE.CircleGeometry(1,9);
function scar(x,z,r){if(r<1||hard(idx(clamp(x|0,0,N-1),clamp(z|0,0,N-1))))return;const o=new THREE.Mesh(scarG,new THREE.MeshLambertMaterial({color:lin(0x4f3722),transparent:true,opacity:.6,depthWrite:false}));o.rotation.x=-Math.PI/2;o.rotation.z=rnd(0,6);o.scale.setScalar(r*.85);o.position.set(x,.022+scars.length*.0004,z);S.add(o);scars.push({o,l:120});if(scars.length>40)scarOff(0)}
function scarOff(i){const s=scars.splice(i,1)[0];S.remove(s.o);s.o.material.dispose()}
/* lightning: a jagged streak down onto x,z, and a scorch mark */
function bolt1(x,z){relay('bolt1',x,z);scar(x,z,1);const g=new THREE.PlaneGeometry(.22,11,1,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const row=i>>1;p.setX(i,p.getX(i)*(1.6-row*.12)+(row==9?0:rnd(-.1,.1)+(row%2?.45:-.35)*(1-row/14)));p.setY(i,p.getY(i)+5.5)}const o=new THREE.Mesh(g,bm(0xdff2ff,.95));o.material.side=THREE.DoubleSide;o.position.set(x,.3,z);S.add(o);boom.push({o,l:.45,r:1,own:1})}
function puff(x,z,r){relay('puff',x,z,r);scar(x,z,r);const o=new THREE.Mesh(PRIM.d,bm(0xffb35c,.99));o.position.set(x,.4,z);S.add(o);boom.push({o,l:.3,r})}
/* dz hurts zombies, db buildings and dp people, less at the edge */
function blast(x,z,r,dz,db,dp){snd('boom');puff(x,z,r);if(dp)for(const p of[...bodies(),...ppl]){const d=hyp(p.x-x,p.z-z);if(d<r&&!(p.out>0)&&!p.down&&!p.up&&!p.mount&&!(tt<(p.safe||0)))hurtP(p,dp*(1-.5*d/r))}for(const q of zs)if(!q.dead&&hyp(q.x-x,q.z-z)<r)hurtZ(q,dz);if(db)for(const b of [...blds])if(hyp(b.x+.5-x,b.z+.5-z)<r)hurtB(b,db)}
/* armour takes 12 off every hit, so big hits matter. through = it goes straight past */
/* a Bloater going up: walls close by are gone and those further off crack, and other buildings are left standing, just. The fire, the bridge and the cure machine only take a knock, as losing one ends the game */
function burst(z){z.dead=1;blast(z.x,z.z,BURST.r+.6,30,0,BURST.you*(1+.03*day));jolt=noShake?null:{x:z.x,z:z.z,r:14,t:.3};for(const b of[HQ,...blds]){const c=cen(b),d=hyp(c.x-z.x,c.z-z.z),w=b.t=='wall'||b.t=='gate',m=b.hq?0:maxHp(b);if(b.hq||b.t=='span'||b.t=='cure'){if(d<BURST.near)hurtB(b,BURST.fire)}else if(w){if(d<BURST.far)hurtB(b,d<BURST.r?1e9:m*BURST.crack)}else if(d<BURST.near)hurtB(b,m*BURST.hit)}}
/* a Bloater stops beside someone, or against a building (fb), and hisses. fz = how far through its fuse. Getting away calms it, a stun starts it again, and killing it in time means no blast at all */
function fuse(z,vict,dt){if(z.st>0){z.fz=0;return false}const R=z.fz>0?BURST.calm:BURST.light,p=nearest(vict,z,R);/* any building it passes will do, not only one in its way */z.fb=z.goal=='fire'&&nearest([HQ,...blds],z,6,b=>!flatT(b.t)&&b.t!='trap'&&b.t!='cage'&&dist(cen(b),z)<(z.fz>0?BURST.calm:BURST.wall+(b.hq?.7:0)))||null;if(!p&&!z.fb){z.fz=z.tell=0;return false}if(!z.fz)snd('hiss');z.tell=4;z.fz=(z.fz||0)+dt;const c=p||cen(z.fb);z.ry=Math.atan2(c.x-z.x,c.z-z.z);if(z.fz>=BURST.fuse)burst(z);return true}
/* nothing is knocked or nudged into a wall, or out the other side */
const wallAt=(x,z)=>!inb(x|0,z|0)||!!blk(x|0,z|0)||hard(idx(x|0,z|0));
/* knock a zombie back, in small steps so it stops at whatever is behind it. kb = seconds left of it being seen to fly */
function shoveZ(z,dx,dz){const n=Math.ceil(hyp(dx,dz)/.2);z.kb=.3;for(let i=0;i<n&&!wallAt(z.x+dx/n,z.z+dz/n);i++){z.x+=dx/n;z.z+=dz/n}solid(z,.25)}
function hurtZ(z,d,by,through){if(z.dead)return;if(z.k=='plate'&&!through)d=Math.max(2,d-12);z.hp-=d;z.hit=.12;z.mad=6;/* hurt a guard at the nest and they all come. A stray caught further off wakes nobody, or your patrols would bring a whole nest home */if(z.hz1&&z.hz1.k=='nest'&&hyp(z.x-z.hz1.x,z.z-z.hz1.z)<z.hz1.r+4)for(const o of zs)if(o.hz1===z.hz1)o.mad=6;if(z.hp<=0){z.dead=1;kills++;gs.zk[z.k]=(gs.zk[z.k]||0)+1;if(by)by.nk=(by.nk||0)+1;if(z.who!=null)rest1(z);const g=ZK[z.k].g;if(g)gain('scrap',g,z.x,z.z);if(z.k=='wolf')gain('food',2,z.x,z.z);}}
/* solo: half of what a building cost is left where it fell, on a heap that's already close by if there is one. Rounded down, so belts leave nothing */
function salvage(b){const s=emptyBag(),c=bCost(b.t,b.mt);let n=0;for(const k in c){const v=c[k]>>1;s[k]=(s[k]||0)+v;n+=v}if(!n)return;const p=piles.find(p=>hyp(p.x-b.x-.5,p.z-b.z-.5)<2.5);if(p)for(const k in s)p.s[k]=(p.s[k]||0)+s[k];else addPile(b.x+.5,b.z+.5,s);const w=gs.w||gs;if(!w.sv){w.sv=1;say('Half of what a building cost is left where it fell. Walk over it to pick it up.',7)}}
/* a bell when the camp is hit, and every so often while it goes on */let almT=-99;
/* belts lie flat, and nothing breaks them */const flatT=t=>t=='belt'||t=='cross';
function hurtB(b,d){if(b.gone||flatT(b.t)||/* made to hold them, so they can't break it */b.t=='cage'||(god||gs.gm=='learn')&&b.hq)return;if(b.con>0)d*=T.frail;if(has('strong')&&!b.hq&&isWild(b))d*=.5;b.hp-=d;if(!b.hq)b.hurt=(b.hurt||0)+d/maxHp(b);b.shake=.15;b.hurtT=tt;snd('wall');if(b.t!='trap'&&!isWild(b)&&tt-almT>8){almT=tt;snd('bell')}if(b.hp>0)return;if(b.hq){b.hp=0;return solo()?fireOut():end(false)}if(b.t=='span'){rmB(b);return chapterLost('The bridge is lost','The tower came down on night '+day+', and the crossing went with it.')}
 if(b.t=='depot'){if(!solo())ruins.push({t:b.t,x:b.x,z:b.z});if(isWild(b)){const s=emptyBag();let lost=0;for(const k in s){s[k]=b.store[k]*.35|0;lost+=b.store[k]-s[k]}rmB(b);if(sum(s))addPile(b.x+.5,b.z+.5,s);say('A wild drop-off was destroyed'+(lost?', and '+Math.round(lost)+' resources with it.':'.'),6)}else{let lost=0;for(const k of['wood','stone','ore','fuel']){const l=res[k]*.12|0;res[k]-=l;lost+=l}rmB(b);say('A drop-off in camp was destroyed. You lost '+lost+' resources.',6)}snd('bad');return}
 if(solo()){if(b.t=='cure'&&!b.con)cureLost();dyFell(b);rmB(b);return salvage(b)}ruins.push({t:b.t,x:b.x,z:b.z,w:b.w,tr:b.tr,lv:b.lv,vert:b.vert,mt:b.mt});rmB(b);salvage(b);if(b.t=='trap'&&has('blasts'))blast(b.x+.5,b.z+.5,2.4,40+4*day)}
const back1=p=>{p.guard=tt+T.grace;p.cd=T.grace;p.hcd=tt+T.grace};
function hurtP(v,d){if(god&&v.pl||tt<(v.guard||0))return;if(!v.pl&&has('shield')&&soldier(v))d*=.7;if(!v.pl&&has('phalanx')&&soldier(v))d*=.6;v.hp-=d;v.hurt=.2;snd('hit');if(v.hp>0)return;v.hp=0;if(v.pl){if(v.out>0||solo()&&downS(v))return;if(solo())dy().out++;v.save=0;v.out=pls.length>1?15:cnt('clinic')?4:8;const s=sum(v.bag);if(s){addPile(v.x,v.z,v.bag);v.bag=emptyBag()}snd('down');tell(v,'You\'re down. '+(pls.length>1?'A friend can get you up, or you\'ll be back':'Back')+' at the fire in '+v.out+' seconds.'+(s?' You dropped your bag.':''),4)}
 else if(!v.down){v.down=(night||raiders?T.raidDown:T.downTime)*(has('first')?2:1);v.up=0;v.path=null;if(v.cart||sum(v.bag)){const b=v.cart||v.bag;if(sum(b))addPile(v.x,v.z,b);v.cart=null;v.bag=emptyBag()}if(hc)return mourn(v);snd('down');say(v.name+' is down! Stand beside them, or send a medic. '+Math.ceil(v.down)+' seconds.',5)}}
function sweep(){for(let i=zs.length;i--;)if(zs[i].dead){S.remove(zs[i].g);zs.splice(i,1)}}
/* wolves move back into an empty den after a while, unless something has been built there */
function denBack(){for(const q of zones)if(q.k=='den'&&q.dead&&day>=(q.back||0)&&Math.random()<DEN.p&&!blds.some(b=>hyp(b.x-q.x,b.z-q.z)<5)&&bodies().every(p=>dist(p,q)>8)){q.dead=0;q.hp=160;q.m.visible=true;guards(q);if(q.seen)say('Howling in the night. Wolves have moved back into a den.',6)}}
function hurtSite(q,d){if(q.dead)return;if(q.k=='nest')d/=1+NEST.crowd*Math.max(0,bodies().filter(p=>dist(p,q)<12).length-1);q.hp-=d;q.hit=.15;q.t=tt;if(q.hp<=0){q.dead=1;q.m.visible=false;for(const s of squads)if(s.q===q){s.o='patrol';s.q=null}blast(q.x,q.z,3,60,0);q.back=day+DEN.days;if(q.k=='nest'){res.scrap+=150;res.iron+=60;say('Nest destroyed. '+nests()+' left. You found 150 scrap and 60 iron.',8);if(!nests()&&!won&&['camp','horde','rival'].includes(gs.gm)){won=true;end(true)}}else{res.food+=15;say('Den cleared. They may be back in a few days.',6)}snd('up')}}

/* ================= you ================= */
let inp;const pmax=(p=P)=>GEAR.armour.v[p.gear.armour]*(solo()?(gs.w.die=='few'?.7+.1*gs.w.lives:1)*Math.max(.4,1-.2*hungry)*(has('vaccine')?1.5:1):1);
/* step off a stand on the side you're heading for, unless a wall is in the way */
function hop(){const m=P.mount,l=hyp(inp.x,inp.z),x=m.x+.5+inp.x/l*.95,z=m.z+.5+inp.z/l*.95,X=x|0,Z=z|0;P.mount=null;if(!inb(X,Z)||shut(idx(X,Z)))return;const r=route(P.x|0,P.z|0,X,Z);if(r&&r.length<5){P.x=x;P.z=z}}
/* the horde player floats over the map */
function walk(dt){if(rolling(dt))return;if(P.horde){P.x=clamp(P.x+inp.x*14*dt,1,N-1);P.z=clamp(P.z+inp.z*14*dt,1,N-1);return}const l=hyp(inp.x,inp.z);if(l>.12){if(P.mount)hop();const k=Math.min(1,l)/l*GEAR.boots.v[gear.boots]*dt*(hungry?.85:1)*lungs(P)*(P.ch!=null?.55:1);P.x+=inp.x*k;P.z+=inp.z*k;P.ry=Math.atan2(inp.x,inp.z);P.mv=1;/* walk the way a belt runs and it carries you along */const f=solo()&&!P.mount&&rideOf(P.x,P.z,inp.x/l,inp.z/l);if(f){P.x+=f[0]*beltSp()*dt;P.z+=f[1]*beltSp()*dt}}solid(P,.3,1);if(!P.mount)unstick(P)}
/* someone built where you're standing, or you were pushed in: step out to the nearest open square */
const openAt=(x,z)=>{const b=inb(x,z)&&blk(x,z);return inb(x,z)&&!hard(idx(x,z))&&(!b||b.t=='gate'||b.t=='trap')};
function unstick(p){const x=p.x|0,z=p.z|0;if(openAt(x,z))return;let q=null,m=1e9;for(let a=-6;a<7;a++)for(let c=-6;c<7;c++){const d=hyp(x+a+.5-p.x,z+c+.5-p.z);if(d<m&&openAt(x+a,z+c)){m=d;q=[x+a+.5,z+c+.5]}}if(q)[p.x,p.z]=q}
/* what your hits do, and the role you've picked */
const pDmg=k=>lungs(P)*(solo()&&k=='weapon'?wepStat(wepOf(P)).d*(P.role=='fighter'?1.25:1):GEAR[k].v[gear[k]]*(P.role=='fighter'?1.25:1));
function setRole(k){if(!Object.hasOwn(ROLE,k)||P.role==k||P.role&&P.roleDay==day)return false;P.role=k;P.roleDay=day;snd('up');return true}
function stepPlayer(dt){P.mv=0;P.act=null;if(P.horde){P.mount=null;if(!P.remote)walk(dt);return}if(P.out>0){P.mount=null;P.ch=null;P.act='down';P.out-=dt;if(P.out<=0){P.x=HX;P.z=HZ+2;P.tp++;P.hp=pmax()*.6;P.act=null;back1(P);snd('rise')}return}
 if(P.role=='medic'){for(const p of ppl)if(!p.down&&dist(p,P)<3)p.hp=Math.min(pMax(p),p.hp+2*dt);for(const p of pls)if(!(p.out>0)&&dist(p,P)<3)p.hp=Math.min(pmax(p),p.hp+1.5*dt)}
 /* a friend's own screen works out where they walk */
 if(P.remote)P.mv=P.rmv;else walk(dt);P.mount=null;reveal(P.x,P.z,wx=='fog'?5:7);
 if(!night&&!foes(P.x,P.z,8)&&!(solo()&&hungry))P.hp=Math.min(pmax(),P.hp+1.2*dt);
 /* hurt and by the fire, you eat to heal */if(P.hp<pmax()-1&&res.food>=1&&hyp(P.x-HX,P.z-HZ)<3.2&&!foes(P.x,P.z,4)){const h=Math.min((solo()?9:4)*dt,pmax()-P.hp),n=solo()?SW.heal:T.heal;P.hp+=h;if((P.ate=(P.ate||0)+h)>=n){P.ate-=n;res.food--;pop('-1 food',P.x,P.z,1)}}else if(P.hp>pmax())P.hp=pmax();
 if(P.hp<pmax()&&nearest(blds,P,3,b=>b.t=='clinic'&&ready(b)))P.hp=Math.min(pmax(),P.hp+meal(P,2.5*dt));
 if(sum(P.bag)){const d=nearest(drops(),P,2.2,o=>o!==P.noU);if(d)store(d,P.bag,P.x,P.z);if(sum(P.bag))P.noU=d||P.noU}if(P.noU&&dist(cen(P.noU),P)>4)P.noU=null;
 /* what was emptied out of a bag goes back in one, once you've stepped away from it */for(const p of [...piles])if(p.bg){if(p.by===P){if(dist(p,P)>2.5)p.by=null;continue}if(dist(p,P)<1.3){for(const k in p.s){const u=Math.min(p.s[k],bagCap()-sum(P.bag));if(u>0){P.bag[k]=(P.bag[k]||0)+u;p.s[k]-=u}}if(!sum({...emptyBag(),...p.s})){S.remove(p.g);piles.splice(piles.indexOf(p),1)}}}else if(dist(p,P)<1.3){for(const k in p.s)gain(k,p.s[k],p.x,p.z);S.remove(p.g);piles.splice(piles.indexOf(p),1)}
 if(tt<(P.safe||0)){P.act='roll';return}
 const face=(o,a)=>{P.ry=Math.atan2(o.x-P.x,o.z-P.z);P.act=a||'swing'};
 if(P.ch!=null){const z=nearest(zs,P,3.5,q=>!q.dead);if(z)face(z);P.act='charge';return}
 const pal=bodies().find(p=>p!==P&&p.out>0&&dist(p,P)<1.8),med=P.role=='medic'?2:1;if(pal){face(pal,'heal');pal.save=(pal.save||0)+dt*med;if(pal.save>2){pal.out=pal.save=0;pal.hp=pmax(pal)*.4;pal.act=null;back1(pal);snd('rise');say(P.name+' got '+pal.name+' back up.',4)}return}
 const down=ppl.find(p=>p.down&&dist(p,P)<1.6);if(down){face(down,'heal');down.save=(down.save||0)+dt*med;if(down.save>2)revive(down);return}
 const work=n=>{face({x:n.x+.5,z:n.z+.5},digAct(n.k)[0]);if(sum(P.bag)>=bagCap()){P.act=null;if(!(P.full>tt)){P.full=tt+4;tell(P,'Your bag is full. Unload at the campfire or a drop-off.',3)}return}if(P.cd<=0){dig(n,P.bag,bagCap());P.cd=.36/(solo()?wepStat(wepOf(P))[n.k=='wood'?'chop':'mine']:1)/(has('tools')?1.4:1)/(P.role=='gatherer'?1.4:1)}};
 P.cd-=dt;/* held down on purpose, so it comes before any enemy */const hn=P.dg!=null&&nat[P.dg];if(hn&&hn.n>seamMin(hn)){const d=hyp(hn.x+.5-P.x,hn.z+.5-P.z);if(d<1.6)return work(hn);if(d<8)return}const z=nearest(zs,P,1.85+(solo()?wepStat(wepOf(P)).far:0),q=>!q.dead);if(z){face(z);if(P.cd<=0){snd('hit');P.sw=.25;if(solo())return hitS(z);hurtZ(z,pDmg('weapon'));const d=dist(z,P)||1;if(z.k!='brute'&&!ZK[z.k].b)shoveZ(z,(z.x-P.x)/d*.35,(z.z-P.z)/d*.35);P.cd=.45}return}
 if(event&&event.hid&&dist(P,event)<7)found();
 if(event&&hyp(event.x+.5-P.x,event.z+.5-P.z)<1.6){face({x:event.x+.5,z:event.z+.5},'heal');event.t+=dt;if(event.t>1.2)loot();return}
 const q=zones.find(q=>(q.k=='nest'||q.k=='den')&&!q.dead&&hyp(q.x-P.x,q.z-P.z)<2.6);if(q){face(q);if(P.cd<=0){P.sw=.25;hurtSite(q,pDmg('weapon'));snd('hit');P.cd=.45}return}
 const t=nearest(blds,P,1.3,b=>armed(b)&&ready(b)&&!b.op);if(t&&!P.mv&&(night||foes(P.x,P.z,12))){t.op=P;P.mount=t;return}
 const c=nearest(blds,P,1.8,b=>b.con>0);if(c){face(cen(c),'hammer');raise(c,dt*2*(P.role=='builder'?2:1)*(foes(P.x,P.z,8)?.5:1));return}
 /* stand still and your bow finds the nearest enemy */
 const far=gear.bow&&!P.mv&&nearest(zs,P,7,q=>!q.dead);if(far){face(far,'bow');if(P.cd<=0){P.cd=gear.bow>3?.55:.95;P.sw=.2;snd('arrow');const k=pDmg('bow');fire(P.x,.9,P.z,()=>[far.x,far.z],Math.max(.06,dist(far,P)*.022),mA,0,()=>hurtZ(far,k))}return}
 const f=nearest(blds,P,1.35,b=>(b.t=='farm'||b.t=='pen'&&(b.care<1||b.give))&&ready(b)&&!b.by&&!minded(b));if(f&&!P.mv){face(cen(f),'hoe');f.by=P;tend(f,dt*1.2);return}
 const r=nearest(blds,P,1.8,b=>b.hp<maxHp(b)-1)||HQ.hp<HQ.max-1&&hyp(P.x-HX,P.z-HZ)<2.6&&HQ;if(r&&!foes(P.x,P.z,7)){if(mend(r,mendR(r)*(P.role=='builder'?2:1)*dt)){face(cen(r),'hammer');return}if(!(P.nag>tt)){P.nag=tt+5;tell(P,'Repairing this '+(r.hq?'campfire':B[r.t].n.toLowerCase())+' takes '+cost(fixCost(r))+'. You\'re short of '+r.lack+'.',4)}}
 if(solo()&&!P.mv&&workMach(dt))return;
 const n=nearN(P,1.45);if(n)return work(n);
 const w=nearest(blds,P,1.7,b=>(b.t=='hut'&&rs.length||(b.t=='smelter'||b.t=='still')&&work1(b)||WELL[b.t]&&sum(P.bag)<bagCap())&&ready(b));if(w){if(w.t=='hut'){face(cen(w),'read');rsAt(w).t+=dt*.9*study()}else if(WELL[w.t]){face(cen(w),w.t!='lodge'?'mine':'chop');shaft(w,P.bag,dt*(P.role=='gatherer'?1.4:1)*(has('tools')?1.4:1))}else{face(cen(w),'hammer');smelt(w,dt)}}}
/* in the solo world a rich seam runs dry but never disappears, or the machine beside it would have nothing left. Each dawn it fills up a bit */
const seamMin=n=>solo()&&n.rich&&['wood','stone','ore','oil','copper'].includes(n.k)?1:0;
function nearN(p,r){let b=null,bd=r;const cx=p.x|0,cz=p.z|0;for(let x=cx-2;x<=cx+2;x++)for(let z=cz-2;z<=cz+2;z++){const n=inb(x,z)&&nat[idx(x,z)];if(!n||n.n<=seamMin(n))continue;const d=hyp(x+.5-p.x,z+.5-p.z)-(n.rich?.2:0);if(d<bd&&!minded(n)){bd=d;b=n}}return b}
function revive(p){if(p.down<3&&(night||raiders))p.lucky=1;p.down=0;p.save=0;p.hp=pMax(p)*.3;back1(p);p.patient=1;p.g.rotation.x=0;snd('rise');say(p.name+' is back up'+(cnt('clinic')?' and heading for the infirmary.':'.'),4)}
/* how it looks and sounds: the pose, the tool in their hand, the noise */
const digAct=k=>k=='wood'?['chop','axe','chop']:k=='fuel'||k=='oil'?['siphon','jerry','tend']:k=='sample'?['heal','kit','tend']:['mine','pick','mine'];
/* dug out until dawn. Friends aren't sent how much is left, only when this changes */
const dugOut=n=>seamMin(n)>0&&n.n<=1,tellN=n=>{for(const l of net.links)l.nat.push([n.x,n.z,n.k,n.n,n.rich])};
function dig(n,bag,cap){let q=n.rich?has('drill')?3:2:1;q=Math.min(q,n.n-seamMin(n),cap-sum(bag));n.n-=q;n.sh=.15;const k=yld(n);bag[k]=(bag[k]||0)+q;snd(digAct(n.k)[2]);pop('+'+q+' '+k,n.x+.5,n.z+.5,1);if((k=='fuel'||n.k=='ruin')&&Math.random()<.35)gain('scrap',1,n.x+.5,n.z);if(n.n<=0)rmNat(n);else if(dugOut(n)){tellN(n);pop('Dug out for today',n.x+.5,n.z+.5)}}
/* dig ore from a mine. Everyone in it shares the work */
function shaft(b,bag,dt){b.m2=(b.m2||0)+dt/WELL[b.t][2];if(b.m2<1)return;b.m2--;const g=WELL[b.t][1],n=g=='ore'&&has('deep')?2:1;bag[g]+=n;snd(g=='wood'?'chop':'mine');pop('+'+n+' '+g,b.x+.5,b.z+.5,1);return true}
/* what a hut is working on. A spare hut helps with the first */
const study=()=>1+STUDY.more*clamp(cnt('hut')-1,0,3);
const rsAt=b=>rs[blds.filter(o=>o.t=='hut'&&ready(o)).indexOf(b)]||rs[0];
function tend(b,dt){if(b.t=='pen'){if(b.give){gain('food',b.give,b.x+.5,b.z+.5);b.give=0;snd('tend')}b.care+=dt/6;return}const w=T.cropWork*(has('compost')?.85:1);b.gr=(b.gr||0)+dt/w*growth();if(b.gr>=1){b.gr=0;gain('food',T.cropFood+(has('irrigate')?2:0)+(has('bumper')?3:0),b.x+.5,b.z+.5);snd('tend');return true}}
/* put dt seconds of work into an unfinished building */
function raise(b,dt){const u=Math.min(b.con,dt);b.con-=u;b.hp=Math.min(maxHp(b),b.hp+maxHp(b)*.75*u/B[b.t].t);if(b.con<1e-6){b.con=0;snd('build');gridV++}}
/* health a second. It follows how long the building takes to put up, so tougher walls don't take longer to mend */
const mendR=b=>b.hq?26:Math.max(26,maxHp(b)*1.2/B[b.t].t);
/* repairs use up what the building was made from. False if something has run out */
function mend(b,n){const m=maxHp(b),c=madeOf(b),d=isWild(b)?nearDepot(b.x,b.z):null;n=Math.min(n,m-b.hp);b.lack=Object.keys(c).find(k=>!canAt({[k]:1},d));if(b.lack){b.short=tt+5;return false}
 /* pay a whole unit up front, then use it up */
 b.paid=b.paid||{};for(const k in c){b.paid[k]=(b.paid[k]||0)-c[k]*T.repair*n/m;if(b.paid[k]<-1e-6){const u=Math.ceil(-b.paid[k]);payAt({[k]:u},d);b.paid[k]+=u}}
 b.hp=Math.min(m,b.hp+n);b.hurt=b.hp==m?0:Math.max(0,(b.hurt||0)-n/m);if(Math.random()<.04)snd('build');return true}
function smelt(b,dt){b.m2=(b.m2||0)+dt/(b.t=='still'?T.still[1]:3.2)*(has('forgers')?2:1);b.hot=.4;if(b.m2>=1){b.m2=0;if(b.t=='still'){if(!brewOK())return;res.food-=brewF();gain('fuel',1,b.x+.5,b.z+.5);snd('forge');return true}if(res.ore<2||res.wood<1)return;res.ore-=has('alloy')?1:2;res.wood--;gain('iron',1,b.x+.5,b.z+.5);snd('forge');return true}}

/* ================= survivors ================= */
let claimed;const free=o=>!claimed.has(o),take=o=>(claimed.add(o),o);
/* a place by the fire with nothing built on it and nobody else in it, looked for again whenever something is built */
function seatOf(p){if(p.seat&&p.seat.v==gridV)return p.seat;const i=ppl.indexOf(p),a0=i*1.3+.8+(p.sitN||0)*.9,open=(x,z)=>[-.3,.3].every(a=>[-.3,.3].every(b=>{const j=idx(x+a|0,z+b|0);return!G[j]&&!nat[j]&&!hard(j)}))&&!ppl.some(q=>q!==p&&q.seat&&hyp(q.seat.x-x,q.seat.z-z)<.6);
 for(let r=2.4;r<CAMP[camp].r+2;r+=.7)for(let k=0;k<16;k++){const a=a0+(k%2?1:-1)*(k+1>>1)*.393,x=HX+Math.cos(a)*r,z=HZ+Math.sin(a)*r;if(open(x,z))return p.seat={x,z,v:gridV}}
 return p.seat={x:HX+Math.cos(a0)*2.4,z:HZ+Math.sin(a0)*2.4,v:gridV}}
function hang(p,dt,sp){/* walled off from it, so try further round */if(p.noway>1){p.seat=null;p.sitN=(p.sitN||0)+1;p.noway=0}const{x,z}=seatOf(p);if(goTo(p,x,z,.5,dt,sp)){p.ry=Math.atan2(HX-p.x,HZ-p.z);p.act=night?'sit':null;return true}}
/* big buildings fit three people, side by side */
/* places are kept for whoever is posted there */
const roomIn=(b,p)=>p.at===b||ppl.filter(q=>q!==p&&q.job2===b&&q.at!==b).length<3-(+b.post||0),spare=(b,p)=>!b.post||p.at===b,spotAt=(b,p)=>{const[x,z]=[[0,1.05],[-1.05,.35],[1.05,.35]][Math.max(0,ppl.filter(q=>q.job2===b).indexOf(p))]||[0,1.05];return[b.x+.5+x,b.z+.5+z]};
const wellFor=(p,k)=>nearest(blds,p,99,b=>WELL[b.t]&&WELL[b.t][1]==k&&ready(b)&&roomIn(b,p)&&!foes(b.x+.5,b.z+.5,6));
/* how much there is to gather around a spot */
function around(x,z,r=8){let s=0;for(let X=Math.max(0,x-r|0);X<Math.min(N,x+r+1);X++)for(let Z=Math.max(0,z-r|0);Z<Math.min(N,z+r+1);Z++){const n=nat[idx(X,Z)];if(n&&seen[idx(X,Z)]&&hyp(X-x,Z-z)<=r)s+=n.n}return s}
/* a foreman's next drop-off: the best patch of whatever is shortest, anywhere explored, that no drop-off covers */
function siteFor(){if(!can(B.depot.c))return null;const ds=blds.filter(b=>b.t=='depot');
 for(const k of want()){const l=[];for(const n of nat)if(n&&yld(n)==k&&seen[idx(n.x,n.z)]&&!(n.bad>tt)&&hyp(n.x-HX,n.z-HZ)>CAMP[camp].r+6&&!ds.some(d=>hyp(d.x-n.x,d.z-n.z)<10)&&!ppl.some(p=>p.plan&&hyp(p.plan.x-n.x,p.plan.z-n.z)<10)&&!zones.some(q=>!q.dead&&(q.k=='nest'||q.k=='den')&&hyp(q.x-n.x,q.z-n.z)<9)&&!foes(n.x,n.z,9))l.push([Math.min(around(n.x,n.z,5),250)/6-hyp(n.x-HX,n.z-HZ)*.8,n]);
  for(const[,n]of l.sort((a,b)=>b[0]-a[0]).slice(0,4))for(let r=2;r<6;r++)for(let a=0;a<6.28;a+=.7){const x=n.x+Math.round(Math.cos(a)*r),z=n.z+Math.round(Math.sin(a)*r);if(!whyNot('depot',x,z))return{x,z,n}}}
 return null}
/* scouts turn things up as they walk: today's crate first, then seams while there's little left to mine, supplies, and now and then a person */
function scoutFind(p){if(event&&!event.sc){event.sc=1;found();return say(`${p.name} found ${event.k=='person'?'someone who needs help':'a crate of supplies'} ${Math.round(hyp(event.x-HX,event.z-HZ))} squares out. Fetch it before dark.`,6)}
 const n=k=>nat.filter(o=>o&&o.rich&&o.k==k).length,k=n('ore')<=n('fuel')?'ore':'fuel',x0=p.x|0,z0=p.z|0;
 if(n(k)<9?Math.random()<.6:n(k)<18&&Math.random()<.25){let c=0;for(let i=0;i<30&&c<3;i++){const x=x0+rnd(-3,4)|0,z=z0+rnd(-3,4)|0;if(!inb(x,z)||x==x0&&z==z0||nat[idx(x,z)]||G[idx(x,z)]||wat[idx(x,z)]||zoneAt(x,z,1))continue;addNat(x,z,k,60,1);c++}if(c){reveal(p.x,p.z,5);snd('up');return say(`${p.name} found ${k=='ore'?'an iron seam':'a stash of fuel'} ${Math.round(hyp(p.x-HX,p.z-HZ))} squares out.`,5)}}
 if(Math.random()<.12&&ppl.length<room()){const q=recruit();q.x=p.x;q.z=p.z;snd('up');return say(`${p.name} met ${q.name}, who has joined you.`,6)}
 const[g,a]=pickR([['scrap',5],['fuel',2],['iron',2]]);gain(g,a+day/5,p.x,p.z)}
function nodeFor(p,k){const ds=drops();let b=null,bd=1e9,dep=null;for(const d of ds){const c=cen(d);if(!d.hq&&isWild(d)&&sum(d.store)>=depCap()||d.fm&&ppl.filter(q=>q!==p&&q.dj=='gatherer'&&q.dep===d).length>4)continue;const R2=d.hq?CAMP[camp].r+7:9;for(let x=Math.max(0,c.x-R2|0);x<Math.min(N,c.x+R2);x++)for(let z=Math.max(0,c.z-R2|0);z<Math.min(N,c.z+R2);z++){const n=nat[idx(x,z)];if(!n||k&&yld(n)!=k||!seen[idx(x,z)]||!n.rich&&claimed.has(n)||n.bad>tt)continue;const q=hyp(x+.5-c.x,z+.5-c.z)+hyp(x+.5-p.x,z+.5-p.z)*.35-(n.rich?10:0);if(q<bd){bd=q;b=n;dep=d}}}p.dep=dep;if(b&&foes(b.x+.5,b.z+.5,6)){b.bad=tt+12;return null}return b}
const want=()=>{const r=[['wood',res.wood],['stone',res.stone*1.3],['ore',has('smelt')?res.ore*2+res.iron:1e9],['fuel',res.fuel*4+(day<4?1e6:0)]];return r.sort((a,b)=>a[1]-b[1]).map(a=>a[0])};
const rush=()=>has('fury')?1.4:1;
function fight(p,z,dt,sp,dmg){const d=dist(p,z);if(has('sbow')&&d<6&&d>1.7){p.path=null;p.ry=Math.atan2(z.x-p.x,z.z-p.z);act(p,'bow','spear');if(p.cd<=0){p.cd=1.2/rush()/zest(p);p.sw=.2;snd('arrow');fire(p.x,.9,p.z,()=>[z.x,z.z],Math.max(.06,d*.022),mA,0,()=>hurtZ(z,14*(1+.2*lvl(p,'patrol')),p));xp(p,'patrol',.35)}return}if(!goTo(p,z.x,z.z,1.4,dt,sp*1.25)){act(p,null,'spear');return}p.ry=Math.atan2(z.x-p.x,z.z-p.z);act(p,'stab','spear');if(p.cd<=0){p.cd=.7/rush()/zest(p)/lungs(p);p.sw=.25;snd('hit');hurtZ(z,dmg*(p.trait=='brawl'?1.4:1)*(has('train')?1.3:1)*(has('edge')?1.3:1)*(has('steel')?1.6:1)*(1+.2*lvl(p,'patrol')),p);xp(p,'patrol',.35)}}
function stepPeople(dt){claimed=new Set();budget=6;const sh=shift();for(const p of ppl)if(p.job2&&!p.job2.gone&&fitsIn(p.job2)<2)claimed.add(p.job2);
 /* a squad on patrol hunts together, going for whatever threatens your people or wild sites */
 if(sh=='d')for(const s of squads){const pt=ppl.filter(p=>p.dj=='patrol'&&squads[p.sq||0]===s&&!p.down&&!p.patient);if(!pt.length||s.o!='patrol'){s.t=null;continue}const mid={x:pt.reduce((s,p)=>s+p.x,0)/pt.length,z:pt.reduce((s,p)=>s+p.z,0)/pt.length};if(!s.t||s.t.dead||Math.random()<dt*.5){const ws=blds.filter(isWild),out=ppl.filter(p=>p.dj!='patrol'&&hyp(p.x-HX,p.z-HZ)>CAMP[camp].r-1);s.t=nearest(zs,mid,99,z=>!z.dead&&seen[idx(z.x|0,z.z|0)]&&(ws.some(b=>hyp(b.x-z.x,b.z-z.z)<11)||out.some(p=>dist(p,z)<9)||bodies().some(p=>dist(p,z)<8)||z.k=='wolf'&&hyp(z.x-HX,z.z-HZ)<24||hyp(z.x-HX,z.z-HZ)<CAMP[camp].r+6))}}
 /* the bell: empty stands fill first, and everyone else fights */
 const wk=blds.some(b=>b.post);for(const p of ppl)p.at=wk?postOf(p):null;
 let posts=bell?blds.filter(b=>armed(b)&&ready(b)&&!isWild(b)).length-ppl.filter(p=>p.nj=='gunner'&&!p.down&&!p.patient).length:0;
 const duty=p=>bell?p.nj=='gunner'||posts-->0?'gunner':'patrol':sh=='n'||raiders&&(p.nj=='gunner'||p.nj=='patrol')?p.no?'rest':p.nj:p.dj;
 for(const p of [...ppl]){p.mv=0;p.up=0;p.act=null;p.want=null;p.cd-=dt;const mx=pMax(p);if(p.hp>mx)p.hp=mx;
  if(p.down){p.down-=dt;p.act='down';if(p.down<=0)mourn(p);continue}
  if(p.fol){follow(p,dt);continue}
  const j=p.down||p.patient?p.nj:duty(p),sp=speed(p),k=pace(p,j),sq=squads[p.sq||0],held=j=='patrol'&&!bell&&sq.o!='patrol';const old=p.job2,at=p.at&&JOBAT[p.at.t]==j?p.at:null;p.job2=null;if(old)claimed.delete(old);
  if(hyp(p.x-HX,p.z-HZ)>CAMP[camp].r)reveal(p.x,p.z,j=='scout'?has('lookout')?10:7:4);
  if(p.hp<mx*(j=='gunner'?.3:.45))p.patient=1;
  /* the hurt leave work until they've recovered */
  if(p.patient){const c=nearest(blds,p,99,b=>b.t=='clinic'&&ready(b)&&ppl.filter(q=>q.bed===b&&q!==p).length<(has('surgery')?5:3));p.bed=c;if(p.cart)dropCart(p);if(c){const sl=ppl.filter(q=>q.bed===c).indexOf(p),bd=BEDS[sl]||BEDS[1];if(goTo(p,c.x+.5+bd[0],c.z+.5+bd[1],.45,dt,sp)){p.act='lie';p.ry=0;p.up=.28;p.bx=c.x+.5+bd[0];p.bz=c.z+.5+bd[1];p.hp+=meal(p,dt*(has('first')?1.5:1)*(.8+(c.doc>0?.6:0))*(has('surgery')?2:1))}if(p.hp>=mx*.75)p.patient=p.bed=null}else{if(hang(p,dt,sp)){p.act='sit';p.hp+=meal(p,dt*(has('first')?.38:.25))}if(p.hp>=mx*.7)p.patient=null}if(p.patient)continue}
  if(j!='rest'&&(sh=='n'||p.dj!='rest')){const w=sh=='n'?'wn':'wd';p[w]=(p[w]||0)+dt}
  if(j=='rest'&&!p.cart&&p.hp<mx)p.hp=Math.min(mx,p.hp+meal(p,dt*.5));
  const near1=nearest(zs,p,1.7,z=>!z.dead&&!(j=='scout'&&z.k=='wolf'));
  if(near1&&j!='patrol'&&!(j=='gunner'&&dist(p,near1)>1.5)){p.ry=Math.atan2(near1.x-p.x,near1.z-p.z);p.job2=old;act(p,'swing','club');if(p.cd<=0){p.cd=.8;p.sw=.2;hurtZ(near1,has('edge')?8:6,p);snd('hit')}continue}
  /* night: everyone caught outside comes home first */
  if(sh=='n'&&(p.cart&&sum(p.cart)||sum(p.bag))){const d=nearest(drops(),p,99,b=>!isWild(b)||b.hq)||HQ,c=cen(d);if(goTo(p,c.x,c.z,d.hq?1.8:1.3,dt,sp*1.15)){if(p.cart)dropCart(p,d);store(d,p.bag,p.x,p.z)}else if(p.cart)act(p,'push');continue}
  if(p.cart&&j!='transporter')dropCart(p);
  if(sh=='n'&&hyp(p.x-HX,p.z-HZ)>CAMP[camp].r+1&&!held&&!(at&&isWild(at))){p.job2=null;goTo(p,HX,HZ,CAMP[camp].r-3,dt,sp*1.15);continue}
  let done=false;
  switch(j){
  case'farmer':{const use=o=>o.t=='farm'||o.care<1||o.give;let b=at&&use(at)?at:old&&!old.gone&&spare(old,p)&&(old.t=='farm'||old.t=='pen'&&(old.care<1||old.give))&&free(old)?old:null;b=b||nearest(blds,p,99,o=>o.t=='pen'&&ready(o)&&spare(o,p)&&use(o)&&free(o))||nearest(blds,p,99,o=>o.t=='farm'&&ready(o)&&spare(o,p)&&free(o));if(b){done=true;p.job2=take(b);if(goTo(p,b.x+.5,b.z+.5,b.t=='pen'?1.25:.75,dt,sp)){p.ry=Math.atan2(b.x+.5-p.x,b.z+.5-p.z);const ph=(tt*.18+p.ph)%3;act(p,b.t=='pen'?'water':ph<2?'hoe':'water',b.t=='pen'||ph>=2?'can':'hoe');b.by=p;if(tend(b,dt*k*(p.trait=='green'?1.3:1)))p.job2=null;xp(p,j,dt*.07)}}break}
  case'gatherer':{const fo=foc(p,j),cp=(12+4*lvl(p,j))*(p.trait=='strong'?1.5:1)*(has('trails')?1.5:1)|0,l=sum(p.bag);if(l&&p.hand&&p.hand.t>tt&&p.hand.to.cart){done=true;const o=p.hand.to;if(goTo(p,o.x,o.z,1.2,dt,sp)){let r=p.hand.cp-sum(o.cart);for(const k in p.bag){const u=Math.min(r,p.bag[k]);p.bag[k]-=u;o.cart[k]=(o.cart[k]||0)+u;r-=u}p.hand=null;snd('tend')}}
   else if(l>=cp||p.home&&l){p.home=1;done=true;const d=nearest(drops(),p,99,o=>o.hq||!isWild(o)||sum(o.store)<depCap(o)),c=cen(d);if(goTo(p,c.x,c.z,d.hq?1.8:1.3,dt,sp)){store(d,p.bag,p.x,p.z);if(!sum(p.bag))p.home=0}}
   else{p.home=0;let n=at&&!foes(at.x+.5,at.z+.5,6)?at:old&&(WELL[old.t]?!old.gone&&roomIn(old,p):nat[idx(old.x,old.z)]===old&&(old.rich||free(old)))?old:null;if(!n&&budget>0){for(const w of fo!='auto'?[fo]:want())if(n=wellFor(p,w)||nodeFor(p,w))break}
    const boss=p.dep&&p.dep.fm&&ppl.some(q=>q.site===p.dep&&dist(q,p)<11)?1.2:1;
    if(n&&n.t){done=true;p.job2=n;if(goTo(p,...spotAt(n,p),.35,dt,sp)){p.ry=Math.atan2(n.x+.5-p.x,n.z+.5-p.z);act(p,n.t!='lodge'?'mine':'chop',n.t!='lodge'?'pick':'axe');if(shaft(n,p.bag,dt*k*(has('tools')?1.4:1)))xp(p,j,.2)}else if(p.noway>2)p.job2=null}
    else if(n){done=true;p.job2=n;if(!n.rich)take(n);if(goTo(p,n.x+.5,n.z+.5,1.15,dt,sp)){p.ry=Math.atan2(n.x+.5-p.x,n.z+.5-p.z);act(p,...digAct(n.k));if(p.cd<=0){dig(n,p.bag,cp);p.cd=.8/k/(has('tools')?1.4:1)/boss;xp(p,j,.09)}}else if(p.noway>1){n.bad=tt+30;p.job2=null;p.noway=0}}}break}
  case'transporter':done=haul(p,dt,sp,old);break;
  /* walks round looking at everything, with a list */
  case'mayor':{done=true;if(!p.go||!(p.go.t>tt)){const l=blds.filter(b=>!isWild(b)),c=l.length?cen(pickR(l)):{x:HX,z:HZ};p.go={x:c.x,z:c.z,t:tt+9}}if(goTo(p,p.go.x,p.go.z,1.7,dt,sp*.7))act(p,'read','book');else if(p.noway>1){p.go=null;p.noway=0}break}
  /* fm = 1 is one they set up themselves, 2 is one you sent them to */
  case'foreman':{const own=o=>o.fm&&!ppl.some(q=>q!==p&&q.dj=='foreman'&&q.site===o),sent=blds.find(o=>o.fm==2&&own(o));let b=p.site&&!p.site.gone&&p.site.fm&&(p.site.fm==2||!sent)?p.site:sent||blds.find(own);p.site=b||null;p.chk=(p.chk||0)-dt;
    if(b){const dry=p.chk<=0?(p.chk=3,p.dry=around(b.x,b.z,9)<12&&!blds.some(o=>WELL[o.t]&&hyp(o.x-b.x,o.z-b.z)<9)):p.dry;
     /* run dry and emptied: pack up, unless you've built something round it */
     if(dry&&!sum(b.store)){p.site=null;p.chk=p.dry=0;if(b.fm==2)say(p.name+' has left the drop-off. There\'s nothing left to gather near it.',5);if(b.fm==2||blds.some(o=>o!==b&&isWild(o)&&hyp(o.x-b.x,o.z-b.z)<8))b.fm=0;else place('remove',b.x,b.z);break}
     if(foes(b.x+.5,b.z+.5,7))break;done=true;if(goTo(p,b.x+.5,b.z+.5,1.5,dt,sp)){p.ry=Math.atan2(b.x+.5-p.x,b.z+.5-p.z);if(b.con>0){act(p,'hammer','hammer');raise(b,dt*2*k)}else act(p,'read','book');xp(p,j,dt*.05)}break}
    if(!cnt('shed')||!ppl.some(q=>q.dj=='transporter'))break;
    if(!p.plan&&p.chk<=0){p.chk=4;p.plan=siteFor()}
    if(p.plan){done=true;const{x,z,n}=p.plan;if(goTo(p,x+.5,z+.5,1.5,dt,sp*1.2)){if(place('depot',x,z)===1){p.site=G[idx(x,z)];p.site.fm=1;p.dry=false;say(p.name+' is setting up a drop-off for '+yld(n)+'.',4)}else n.bad=tt+20;p.plan=null}else if(p.noway>1){n.bad=tt+90;p.plan=null;p.noway=0}}break}
  case'builder':{const eng=has('engineer'),base=at,near=o=>base?hyp(o.x-base.x,o.z-base.z)<=T.wildRange:!isWild(o)||!night,
     /* something stood here, and can go back up */
     gap=o=>free(o)&&!(o.bad>tt)&&canAt(bCost(o.t,o.mt),isWild(o)?nearDepot(o.x,o.z):null)&&!foes(o.x+.5,o.z+.5,eng?1.2:8)&&near(o)&&(!isWild(o)||o.t=='depot'||nearDepot(o.x,o.z)),
     redo=r=>{done=true;take(r);if(goTo(p,r.x+.5,r.z+.5,1.4,dt,sp*(eng?1.2:1))){if(place(r.t,r.x,r.z,{w:r.w,tr:r.tr,lv:r.lv,vert:r.vert,mt:r.mt})!==1)r.bad=tt+3}else if(p.noway>1){r.bad=tt+20;p.noway=0}},
     /* drop-offs and gates first, before the walls use up the wood */lost=t=>nearest(ruins,p,99,o=>o.t==t&&gap(o)),hole=eng&&(lost('gate')||lost('wall'));if(hole){redo(hole);break}
     const ok=o=>free(o)&&(eng||!foes(o.x+.5,o.z+.5,6))&&near(o),fire1=HQ.hp<HQ.max-1&&!(HQ.short>tt)&&!foes(HX,HZ,8)&&near(HQ)&&free(HQ);let b=fire1?HQ:nearest(blds,p,99,o=>(o.con>0||eng&&o.hp<maxHp(o)-1&&!(o.short>tt))&&ok(o))||nearest(blds,p,99,o=>o.hp<maxHp(o)-1&&!(o.short>tt)&&ok(o));if(b){done=true;p.job2=take(b);const c=cen(b);if(goTo(p,c.x,c.z,b.hq?1.9:1.35,dt,sp*(eng?1.2:1))){p.ry=Math.atan2(c.x-p.x,c.z-p.z);act(p,'hammer','hammer');if(b.con>0)raise(b,dt*2*k*(foes(b.x,b.z,8)&&!eng?.5:1));else mend(b,mendR(b)*(eng?1.3:.77)*k*dt);xp(p,j,dt*.09)}else if(p.noway>2)p.job2=null}
   else{const r=lost('depot')||lost('gate')||nearest(ruins,p,99,gap);if(r)redo(r)}
   /* nothing to mend, so wait at the outpost */if(!done&&base){done=true;goTo(p,base.x+.5,base.z+.5,1.6,dt,sp)}break}
  case'gunner':{let b=at||(old&&!old.gone&&armed(old)&&ready(old)&&free(old)&&!isWild(old)&&spare(old,p)?old:null);
    /* nothing to shoot here, but an empty stand has a target: move */
    if(b&&(night||raiders)&&!b.post){const hot=o=>nearest(zs,cen(o),gRange(o),z=>!z.dead);if(hot(b))p.dull=0;else if((p.dull=(p.dull||0)+dt)>1.5){p.dull=0;const q=nearest(blds,p,99,o=>o!==b&&armed(o)&&ready(o)&&free(o)&&!isWild(o)&&spare(o,p)&&(!o.op||o.op===p)&&hot(o));if(q)b=q}}
    b=b||nearest(blds,p,99,o=>armed(o)&&ready(o)&&free(o)&&!isWild(o)&&spare(o,p)&&(!o.op||o.op===p));if(b){done=true;p.job2=take(b);if(goTo(p,b.x+.5,b.z+.5,1.12,dt,sp)){p.up=b.t=='mortar'?.6:.62;p.bx=b.x+.5;p.bz=b.z+.5;b.op=p;if(b.aim!=null)p.ry=b.aim;act(p,b.w=='bow'&&b.t!='mortar'?'bow':'crew',b.w=='bow'&&b.t!='mortar'?'bow':null)}else if(p.noway>2)p.job2=null}break}
  case'medic':{const d=nearest(ppl,p,99,q=>q.down&&free(q)&&(!night||hyp(q.x-HX,q.z-HZ)<CAMP[camp].r+4));if(d){done=true;take(d);if(goTo(p,d.x,d.z,1,dt,sp*1.4)){act(p,'heal','kit');d.save=(d.save||0)+dt*k;if(d.save>2){revive(d);xp(p,j,2)}}}
   else{/* a medic stops to patch up any hurt player who comes close */const h=nearest(bodies(),p,3,q=>!(q.out>0)&&q.hp<pmax(q));if(h){done=true;h.hp=Math.min(pmax(h),h.hp+dt*5*k);p.ry=Math.atan2(h.x-p.x,h.z-p.z);act(p,'heal','kit');xp(p,j,dt*.1);if((h.aid=(h.aid||0)+dt)>1){h.aid=0;pop('+health',h.x,h.z)}break}
    const c=at||nearest(blds,p,99,b=>b.t=='clinic'&&ready(b)&&roomIn(b,p)&&ppl.some(q=>q.bed===b))||nearest(blds,p,99,b=>b.t=='clinic'&&ready(b)&&roomIn(b,p));if(c){done=true;p.job2=c;const pa=ppl.filter(q=>q.bed===c&&q.act=='lie'),q=pa[(tt/5|0)%Math.max(1,pa.length)];if(goTo(p,q?q.x:c.x+.5,q?q.z+.1:c.z+1.4,q?.75:.3,dt,sp)){if(q){act(p,'heal','kit');p.ry=Math.atan2(q.x-p.x,q.z-p.z);c.doc=.5;q.hp+=meal(q,dt*k*.25);xp(p,j,dt*.12)}}if(pa.length&&dist(p,cen(c))<2.6)c.doc=.5}}break}
  /* crafters stay where there's work, and new ones go to the emptiest building */
  case'crafter':{const fo=foc(p,j),in_=o=>JOBAT[o.t]=='crafter'&&(fo=='auto'?o.t!='still'||res.fuel<40||p.at===o:o.t==fo||p.at===o)&&ready(o)&&roomIn(o,p),busy1=o=>in_(o)&&work1(o),n=o=>ppl.filter(q=>q.job2===o).length;let b=at||(old&&!old.gone&&busy1(old)?old:null);if(!b){const l=blds.filter(busy1),m=Math.min(...l.map(n));b=nearest(l,p,99,o=>n(o)==m)||nearest(blds,p,99,in_)}const ty=b&&b.t;if(b){done=true;p.job2=b;if(goTo(p,...spotAt(b,p),.35,dt,sp)){p.ry=Math.atan2(b.x+.5-p.x,b.z+.5-p.z);if(ty=='hut'){act(p,'read','book');const r=rsAt(b);if(r){r.t+=dt*k*study()*(p.trait=='book'?1.4:1);xp(p,j,dt*.1)}}else if(work1(b)){act(p,'hammer','hammer');if(smelt(b,dt*k))xp(p,j,.4)}}}break}
  case'scout':{/* they run from zombies, but know how to deal with wolves */const wo=nearest(zs,p,7,z=>!z.dead&&z.k=='wolf');if(wo&&!nearest(zs,p,5,z=>!z.dead&&z.k!='wolf')){done=true;p.want='spear';fight(p,wo,dt,sp,45);break}if(!p.go||p.go.t<tt||(p.go.old?dist(p.go,p)<1.8:seen[idx(p.go.x,p.go.z)])){p.go=null;let bd=1e9;for(let i=0;i<70;i++){const x=rnd(1,N-1)|0,z=rnd(1,N-1)|0;if(seen[idx(x,z)]||nat[idx(x,z)]||wat[idx(x,z)]==1)continue;const d=hyp(x-p.x,z-p.z)+hyp(x-HX,z-HZ)*.8;if(d<bd){bd=d;p.go={x,z,t:tt+25}}}
     /* nowhere new to look, so go over old ground */
     if(!p.go){const a=rnd(0,6.28),r=rnd(CAMP[camp].r+4,N/2-2),[x,z]=dry(HX+Math.cos(a)*r,HZ+Math.sin(a)*r);p.go={x:x|0,z:z|0,t:tt+25,old:1}}}const f=nearest(zs,p,5,z=>!z.dead);if(f&&!(p.run>0))p.run=2.5;p.run=(p.run||0)-dt;if(hyp(p.x-HX,p.z-HZ)>CAMP[camp].r)p.eyes=day;if(p.go||p.run>0){done=true;p.run>0?goTo(p,HX,HZ,6,dt,sp*1.5):goTo(p,p.go.x+.5,p.go.z+.5,1,dt,sp*1.3);if(p.noway>1){p.go=null;p.noway=0}act(p,null,'scope');if(p.mv){xp(p,j,dt*.05);if(hyp(p.x-HX,p.z-HZ)>CAMP[camp].r+4&&(p.fnd=(p.fnd||0)+dt*k*(has('lookout')?1.5:1))>22){p.fnd=0;scoutFind(p)}}}break}
  case'patrol':{done=true;p.want='spear';const dm=has('raid')?22.5:15,home=night||bell,at=held?sq.o=='follow'?sq.pl:sq.q||sq:{x:HX,z:HZ},lim=held?12:home?CAMP[camp].r+2:999,z=nearest(zs,p,held?8:home?14:7,q=>!q.dead&&dist(q,at)<lim);if(z){if(p.noway<2||!p.noway){fight(p,z,dt,sp,dm);break}}
    if(held&&sq.o!='attack'){const i=ppl.filter(q=>(q.sq||0)==(p.sq||0)).indexOf(p),r=.9+.3*i;goTo(p,at.x+Math.cos(i*2.4)*r,at.z+Math.sin(i*2.4)*r,p.mv||dist(p,at)>r+1.5?.4:1.2,dt,sp*1.4);break}
    if(held){if(goTo(p,at.x,at.z,2.4,dt,sp)){p.ry=Math.atan2(at.x-p.x,at.z-p.z);act(p,'stab','spear');if(p.cd<=0){p.cd=.7/rush()/zest(p);p.sw=.25;hurtSite(sq.q,dm*(has('train')?1.3:1)*(has('edge')?1.3:1)*(has('steel')?1.6:1)*(1+.2*lvl(p,j)));snd('hit')}}break}
    if(!home&&sq.t&&!sq.t.dead){fight(p,sq.t,dt,sp,dm);break}
    if(sh=='d'&&!home){const w=wildDepots(),wk=ppl.filter(q=>['gatherer','foreman','transporter'].includes(q.dj)&&hyp(q.x-HX,q.z-HZ)>CAMP[camp].r);if(!p.go||goTo(p,p.go.x,p.go.z,1.6,dt,sp*.8)||p.noway>1){const a=rnd(0,6.28),d=wk.length&&Math.random()<.6?pickR(wk):w.length&&Math.random()<.85?cen(pickR(w)):{x:HX,z:HZ},r=d.x!=HX?3:CAMP[camp].r+2;p.go={x:clamp(d.x+Math.cos(a)*r,1,N-1),z:clamp(d.z+Math.sin(a)*r,1,N-1)};p.noway=0}}else hang(p,dt,sp);break}
  }
  if(!done){hang(p,dt,sp);if(j=='rest'&&night&&p.act=='sit')p.act='sleep'}}}
/* each shed runs its own carts. The fastest fill first */
function shedOf(p){let i=ppl.filter(q=>q.dj=='transporter').indexOf(p);for(const b of blds.filter(b=>b.t=='shed'&&ready(b)).sort((a,b)=>SHED[b.lv].sp-SHED[a.lv].sp)){const n=crewOf(b);if(i<n)return b;i-=n}return null}
function dropCart(p,at){if(p.cart){if(at)store(at,p.cart,p.x,p.z);else if(sum(p.cart))addPile(p.x,p.z,p.cart);p.cart=null}if(p.cm){p.g.remove(p.cm);p.cm=null;p.clv=0}}
/* the building someone has been posted to, if any. The first people in that job fill the places, so if one falls the next steps in */
const jobNow=p=>shift()=='n'||raiders&&(p.nj=='gunner'||p.nj=='patrol')?p.no?'rest':p.nj:p.dj;
function postOf(p){const j=jobNow(p);let n=ppl.filter(q=>jobNow(q)==j&&!q.down&&!q.patient).indexOf(p);if(n>=0)for(const b of blds)if(b.post&&JOBAT[b.t]==j&&ready(b)&&(b.t!='depot'||isWild(b))&&(n-=+b.post)<0)return b;return null}
/* one tap sends one more, and one more after it's full sends them back. If nobody has the job, someone who's resting takes it */
function sendTo(b,n=((+b.post||0)+1)%(fitsIn(b)+1)){const was=+b.post||0;b.post=n;if(b.post<was){for(const p of ppl)if(p.job2===b)p.job2=null;return}postAll(b)}
/* find enough people for every place you've asked to fill */
function postAll(b){const j=JOBAT[b.t],s=JOBS[j].s.includes(shift())?shift():shift()=='n'?'d':'n',n=blds.reduce((a,o)=>a+(JOBAT[o.t]==j&&(o.t!='depot'||isWild(o))?+o.post||0:0),0);if(ppl.filter(p=>p[s+'j']==j).length<n)CMD.staff(s,j,n)}
/* the drop-off this transporter has been sent to, if there's anything there to fetch */
function runOf(p){let n=ppl.filter(q=>q.dj=='transporter'&&!q.down&&!q.patient).indexOf(p);if(n>=0)for(const b of wildDepots())if(b.hl&&(n-=b.hl)<0)return sum(b.store)>4?b:null;return null}
/* send one more transporter, or a foreman, to a drop-off. Someone resting takes the job if nobody has it */
function sendJob(b,j){if(j=='foreman')b.fm=b.fm?0:2;else b.hl=((b.hl||0)+1)%4;const n=blds.reduce((s,o)=>s+(j=='foreman'?o.fm?1:0:o.hl||0),0),on=()=>ppl.filter(p=>p.dj==j).length;if((j=='foreman'?b.fm:b.hl)&&on()<n){CMD.staff('d',j,n);if(on()<n)tell(P,'Nobody is free to be a '+j+'. Take someone off another day job first.',5)}}
function haul(p,dt,sp,old){const sh=shedOf(p);if(!sh)return false;const lv=p.cart&&p.clv||sh.lv,s=SHED[lv],cp=s.cap*(p.trait=='strong'?1.5:1)*(1+.1*lvl(p,'transporter'))*(has('haulage')?1.5:1)*(has('trails')?1.5:1)|0;
 /* the fullest drop-off, less what the other carts out there will take */
 const pick=()=>{let d=runOf(p),bv=4;if(d)return d;for(const q of wildDepots()){const c=ppl.filter(o=>o!==p&&o.job2===q&&o.cart).length*cp,v=sum(q.store)-c;if(v>bv){bv=v;d=q}}return d};
 if(!p.cart){const w=pick();if(!w)return false;if(goTo(p,sh.x+.5,sh.z+.5,1.5,dt,sp)){p.cart=emptyBag();p.cm=cartMesh(p.g,lv);p.clv=lv;p.back=0;p.job2=w;/* horses never eat what people need tonight */if(s.burn){const[f,n]=s.burn;p.fast=res[f]>=n+(f=='food'?eat():0)?1:0;if(p.fast)res[f]-=n}}return true}
 act(p,'push');const v=s.sp*(s.burn&&!p.fast?.55:1)*(p.trait=='quick'?1.2:1)*(hungry?.75:1)*(weary?.5:1)*zest(p)*(1+.05*lvl(p,'transporter'))*(has('haulage')?1.2:1);
 if(p.back){if(goTo(p,sh.x+.5,sh.z+.5,1.5,dt,v)){xp(p,'transporter',sum(p.cart)*.05);dropCart(p,HQ)}return true}
 const d=old&&!old.gone&&old.store?old:pick();if(!d){p.back=1;return true}
 p.job2=d;if(goTo(p,d.x+.5,d.z+.5,1.5,dt,v)){p.ld=(p.ld||0)+dt;if(p.ld>1.2){let r=cp-sum(p.cart);for(const k of['fuel','ore','stone','wood']){const u=Math.min(r,d.store[k]);d.store[k]-=u;p.cart[k]+=u;r-=u}
  /* still room? Gatherers close by bring over what they're holding */const l=r>0&&p.ld<9?ppl.filter(q=>q.dj=='gatherer'&&!q.down&&!q.patient&&sum(q.bag)>3&&dist(q,d)<10):[];for(const q of l)q.hand={to:p,t:tt+.5,cp};if(!l.length){p.ld=0;p.back=1;p.job2=null;snd('tend')}}}else if(p.noway>1){p.back=1;p.noway=0}return true}

/* ================= zombies and wolves ================= */
const bleeds=p=>p.hp<(p.pl?pmax(p):pMax(p))*T.blood[0];
function stepZ(dt){const vict=[...bodies(),...ppl].filter(p=>!(p.out>0)&&!p.up&&!p.down&&!p.mount);
 for(const z of [...zs]){if(z.dead)continue;/* anything but a wolf that strays this close goes for the camp */if((z.goal=='guard'||z.goal=='roam')&&z.k!='wolf'&&hyp(z.x-HX,z.z-HZ)<CAMP[camp].r+4)z.goal='fire';/* far from everyone on the big map, they stay put */if(N>80&&(z.goal=='guard'||z.goal=='roam')&&bodies().every(p=>Math.abs(p.x-z.x)>34||Math.abs(p.z-z.z)>34))continue;if(z.hit>0)z.hit-=dt;z.cd-=dt;const reach=.95+ZK[z.k].s*.12;if(z.k=='bloat'&&fuse(z,vict,dt)){z.mv=0;continue}touch(z,vict,reach);if(winding(z,vict,dt)){z.mv=0;continue}z.mv=0;z.mad=(z.mad||0)-dt;const still=z.goal=='guard'||z.goal=='roam';
  if(z.away>tt){const s=z.sp*dt,x=z.x,q=z.z;z.x=clamp(x+Math.sin(z.ra)*s,1,N-1);z.z=clamp(q+Math.cos(z.ra)*s,1,N-1);solid(z,.25);z.ry=z.ra;z.mv=1;z.mad=3;if(hyp(z.x-x,z.z-q)<s*.5)z.ra+=1.2;continue}
  const v=nearest(vict,z,still?(z.k=='wolf'?7:5.5)+(z.mad>0?6:0):z.k=='bloat'?BURST.hunt:rout?1.5:z.mad>0?4:2.6);const cx=clamp(z.x|0,0,N-1),cz=clamp(z.z|0,0,N-1);
  if(v&&dist(v,z)<reach){z.ry=Math.atan2(v.x-z.x,v.z-z.z);if(z.cd<=0)rear(z,v);continue}
  const on=G[idx(cx,cz)];if(on&&on.t=='trap'&&ready(on)){z.tr=(z.tr||0)-dt;if(z.tr<=0){z.tr=.7;hurtZ(z,(10+day*.6)*(has('traps')?2:1));hurtB(on,has('traps')?2:4)}if(z.dead)continue}
  if(still){const d=hyp(z.x-z.hx,z.z-z.hz);let tx,tz,s;if(v&&(d<13||z.mad>0)&&!(z.k=='wolf'&&hyp(z.x-HX,z.z-HZ)<CAMP[camp].r*.8&&!z.mad)){tx=v.x;tz=v.z;s=z.sp*(bleeds(v)?T.blood[1]:1)}else{if(!z.wp||hyp(z.wp.x-z.x,z.wp.z-z.z)<.6||z.wt<tt){const r=z.k=='wolf'?rnd(2,9):rnd(0,2.4),a=rnd(0,6.28);z.wp={x:z.hx+Math.cos(a)*r,z:z.hz+Math.sin(a)*r};z.wt=tt+rnd(4,9);z.idle=rnd(0,3)}if(z.idle>0){z.idle-=dt;continue}tx=z.wp.x;tz=z.wp.z;s=z.sp*.4}
   const e=hyp(tx-z.x,tz-z.z)||1;z.x+=(tx-z.x)/e*s*dt;z.z+=(tz-z.z)/e*s*dt;z.ry=Math.atan2(tx-z.x,tz-z.z);z.mv=1;const ox=z.x,oz=z.z;solid(z,.25);if(v&&hyp(ox-z.x,oz-z.z)>s*dt*.5){const b=blk(clamp(z.x+Math.sin(z.ry)*.8|0,0,N-1),clamp(z.z+Math.cos(z.ry)*.8|0,0,N-1));if(b&&!b.hq&&z.cd<=0&&z.k!='wolf'){z.cd=1;z.sw=.2;hurtB(b,z.dmg*(isWild(b)?3:1))}}continue}
  /* the Howler brings more, but not for ever */
  if(z.k=='caller'&&z.goal=='fire'&&(z.call=(z.call||3)-dt)<=0&&(z.n=z.n||0)<10&&zs.length<150){z.call=7;z.n++;z.sw=.25;snd('howl');for(let i=0;i<2;i++){const[x,y]=dry(z.x+rnd(-2,2),z.z+rnd(-2,2));addZ('walk',x,y,{goal:'fire'})}}
  if(z.k=='scream'&&z.goal=='fire'&&screams(z,vict,dt))continue;
  if((z.k=='spit'||z.k=='douse')&&z.goal=='fire'){const b=hyp(z.x-HX,z.z-HZ)<5?HQ:!rout&&z.k=='spit'&&nearest(blds,z,4.4,o=>o.t!='trap'&&/* can't be broken, so it'd spit at one for ever */o.t!='cage'&&!flatT(o.t));if(b){const c=cen(b);z.ry=Math.atan2(c.x-z.x,c.z-z.z);if(z.cd<=0){z.cd=1.9;z.sw=.2;snd('spit');fire(z.x,1,z.z,()=>[c.x,c.z],.35,z.k=='douse'?waterS:spitM,0,()=>{if(b.hq||!b.gone)hurtB(b,z.dmg)})}continue}}
  let F=solo()?sick(z)&&flowW[idx(cx,cz)]<=MACH.cage.pull?flowW:flow:rout&&z.goal!='wild'?flow:z.goal=='farm'?flowF:z.goal=='wild'?flowW:z.soft&&flowU[idx(cx,cz)]<1e8?flowU:flow;if(F[idx(cx,cz)]>=1e8){if(z.goal=='farm'){if(z.k=='wolf'){z.goal='roam';continue}z.goal='fire';F=flow}else if(z.goal=='wild'){z.goal='guard';z.hx=z.x;z.hz=z.z;continue}}
  if((F===flowF||F===flowU)&&on&&on.t=='farm'){if(z.cd<=0){z.cd=.8;z.sw=.25;hurtB(on,z.dmg)}continue}
  let bx=cx,bz=cz,bv=1e9;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const X=cx+a,Z=cz+c;if(!inb(X,Z)||a&&c&&(blk(X,cz)||blk(cx,Z)||hard(idx(X,cz))||hard(idx(cx,Z))))continue;const i=idx(X,Z),w=F[i]+(F[i]?F.sc[i]:0)+(a&&c?.42:0);if(w<bv){bv=w;bx=X;bz=Z}}
  let tx=bx+.5,tz=bz+.5,fast=1;if(v&&clearLine(z,v.x,v.z)){tx=v.x;tz=v.z;fast=bleeds(v)?T.blood[1]:1;bx=clamp(z.x+Math.sign(tx-z.x)*.5|0,0,N-1);bz=clamp(z.z+Math.sign(tz-z.z)*.5|0,0,N-1)}
  const b=blk(bx,bz);if(b&&hyp(bx+.5-z.x,bz+.5-z.z)<1.12+(b.hq?.1:0)){z.ry=Math.atan2(bx+.5-z.x,bz+.5-z.z);if(z.cd<=0){hurtB(b,z.dmg*(z.k=='ram'&&(b.t=='wall'||b.t=='gate')?4:1)*(!b.hq&&isWild(b)?3:1)*(z.goal=='farm'&&b.t=='pen'?1.6:1));z.cd=1;z.sw=.25;if(b.t=='trap')hurtZ(z,9+day*.6);else if(b.t=='wall'&&has('spikes'))hurtZ(z,solo()?4:9)}}
  else{const e=hyp(tx-z.x,tz-z.z);if(e>.02){const s=Math.min(z.sp*dt*(rage>0?1.6:1)*fast,e);z.x+=(tx-z.x)/e*s;z.z+=(tz-z.z)/e*s;z.ry=Math.atan2(tx-z.x,tz-z.z);z.mv=1}}}
 /* they nudge apart. Lined up by x first, so each only looks at its neighbours: the big map holds hundreds */const row=[...zs].sort((a,b)=>a.x-b.x);for(let i=0;i<row.length;i++)for(let j=i+1;j<row.length;j++){const a=row[i],b=row[j],dx=a.x-b.x;if(dx<-.6)break;const dz=a.z-b.z,d=hyp(dx,dz);if(d<.55&&d>.001){const k=(.55-d)/d*.25;for(const[q,s]of[[a,k],[b,-k]]){const x=q.x+dx*s,y=q.z+dz*s;if(!wallAt(x,y)||wallAt(q.x,q.z)){q.x=x;q.z=y}}}}
 sweep();
 for(const q of zones)if(q.k=='nest'&&!q.dead)stepNest(q,dt)}
/* a Screamer stops when a player is close (see), throws its head back and screams: everything wandering nearby comes, and a few more from further off. Stun it part way and that scream is lost, so it waits before the next. time is long enough to run over from where it sees you. yl = seconds of scream left */
const YELL={see:10,time:2.6,wait:9,most:2,hear:24,more:2};
function screams(z,vict,dt){if(z.yl>0&&z.tell!=5){z.yl=0;z.call=YELL.wait;pop('Silenced',z.x,z.z)}if(z.yl>0){if((z.yr=(z.yr||0)-dt)<=0){z.yr=.4;yell(z.x,z.z)}if((z.yl-=dt)>0)return true;z.tell=0;z.call=YELL.wait;z.n=(z.n||0)+1;
  for(const o of zs)if((o.goal=='guard'||o.goal=='roam')&&o.k!='wolf'&&!o.dead&&dist(o,z)<YELL.hear)o.goal='fire';for(let i=0;i<YELL.more;i++)addZ(i?'walk':'run',...farOff(z.x,z.z,rnd(0,6.28),18),{goal:'fire'});return true}
 if((z.call=(z.call||0)-dt)>0||(z.n||0)>=YELL.most||!nearest(bodies(),z,YELL.see,p=>vict.includes(p)))return false;z.yl=YELL.time;z.yr=0;z.tell=5;snd('scream');return true}
const yellG=new THREE.RingGeometry(.86,1,32).rotateX(-Math.PI/2);
function yell(x,z){relay('yell',x,z);const o=new THREE.Mesh(yellG,bm(0xf3d0e8,.9));o.position.set(x,.5,z);S.add(o);boom.push({o,l:.3,r:6})}
/* guns only turn on a nest with nothing else in range, and while someone is there fighting it (q.on), or you could clear one from home */
const nestIn=(c,r)=>zones.find(q=>q.k=='nest'&&!q.dead&&q.on&&dist(q,c)<r),hitNest=(q,d)=>hurtSite(q,d*NEST.gun);
/* a nest calls for help while anyone is near, sends out something worse each time it loses a quarter of its health, and heals once it's left alone */
function stepNest(q,dt){const n=bodies().filter(p=>dist(p,q)<8).length,out=(k,mad)=>{const a=rnd(0,6.28),x=q.x+Math.cos(a)*2,z=q.z+Math.sin(a)*2;addZ(k,...dry(x,z),{goal:'guard',hz1:q,hx:x,hz:z,mad})};
 q.on=!!n||squads.some(s=>s.q===q)&&ppl.some(p=>p.want=='spear'&&dist(p,q)<8);if(!q.on){if(q.hp<nestHp()&&!(tt-q.t<NEST.rest))q.hp=Math.min(nestHp(),q.hp+nestHp()*NEST.heal*dt);if(q.hp>=nestHp())q.w=0;return}
 const more=Math.max(1,n),w=Math.min(3,Math.floor((1-q.hp/nestHp())*4));q.cd=(q.cd||0)-dt;
 if(q.cd<=0&&zs.filter(z=>z.hz1===q).length<NEST.most*nestK()*more){q.cd=NEST.call/nestK()/more;out(Math.random()<.35?'run':'walk',6)}
 if(w>(q.w||0)){const[k,c]=NEST.wave[w-1];q.w=w;for(let i=0;i<Math.round(c*more);i++)out(k,12);snd('howl');jolt=noShake?null:{x:q.x,z:q.z,r:14,t:.35};say(k=='boss'?'A Giant climbs out of the nest!':'The nest screams, and more climb out.',4)}}

/* ================= buildings ================= */
const mA=new THREE.MeshBasicMaterial({color:0xf3e3b0}),shotM=new THREE.MeshBasicMaterial({color:0xffe08a}),spitM=new THREE.MeshBasicMaterial({color:0xc97fd0}),shellM=new THREE.MeshBasicMaterial({color:0x2b2b2b}),waterS=new THREE.MeshBasicMaterial({color:0x7fc4dd});
const zapM=new THREE.MeshBasicMaterial({color:0x8fe8ff}),MATS=[mA,shotM,spitM,shellM,waterS,zapM];
function fire(x,y,z,aim,l,mt,arc,fn,len){relay('shot',x,y,z,...aim(),l,MATS.indexOf(mt),arc||0,len||0);const o=new THREE.Mesh(uBox,mt);if(arc)o.scale.setScalar(.28);else o.scale.set(.06,.06,len||.4);o.position.set(x,y,z);S.add(o);shots.push({o,aim,l,L:l,arc,y,fn})}
const wOf=b=>b.t=='mortar'?{n:'Mortar',dmg:45,rate:3.1,range:14,splash:2}:W[b.w];
const gDmg=b=>wOf(b).dmg*(1+.2*(b.tr.dmg||0))*(has('barb')?1.25:1)*(has('guns')?1.35:1)*(has('barrels')?1.2:1),gRate=b=>wOf(b).rate/(1+.15*(b.tr.rate||0))/(has('quick')?1.25:1),gRange=b=>wOf(b).range*(1+.08*(b.tr.range||0))*(has('barrels')?1.2:1)*(has('flood')?night?1.2:1:wx=='fog'?.75:wx=='storm'?.85:1);
function stepB(dt){for(const b of [...blds]){if(has('mending')&&isWild(b)&&ready(b)&&b.hp<maxHp(b)&&tt-(b.hurtT??-9)>6)b.hp=Math.min(maxHp(b),b.hp+maxHp(b)*.02*dt);if(fitsIn(b)>1)b.nw=ppl.filter(p=>p.job2===b).length;
  if(b.con){raise(b,dt*(foes(b.x+.5,b.z+.5,8)?.5:1));continue}
  if(b.doc>0)b.doc-=dt;if(b.hot>0)b.hot-=dt;if(!armed(b))continue;b.cd-=dt;const g=b.op,q=g&&!g.pl?g:null;if(!g&&!(has('auto')&&res.fuel>0))continue;
  const c=cen(b),w=wOf(b),mo=b.t=='mortar',ok=q=>!q.dead&&(!mo||dist(q,c)>3.5),/* Bloaters and Chokers first, before they reach the wall */z=nearest(zs,c,gRange(b),q=>(q.k=='bloat'||q.k=='choke')&&ok(q))||nearest(zs,c,gRange(b),ok)||nestIn(c,gRange(b));if(!z)continue;b.aim=Math.atan2(z.x-c.x,z.z-c.z);if(b.cd>0)continue;
  const k=gDmg(b)*(g&&g.role=='fighter'?1.25:1)*(q?(1+.15*lvl(q,'gunner'))*(q.trait=='sharp'?1.25:1)*(hungry?.7:1)*zest(q):1)*(g?lungs(g):1);b.cd=gRate(b)/(g?1:.4);b.kick=.12;if(q){q.sw=.2;xp(q,'gunner',b.cd*.13)}if(!g){b.fu=(b.fu||0)+1;if(b.fu>=T.auto){b.fu=0;res.fuel--}}
  /* big weapons use scrap, and jam without it */
  b.dry=0;if(w.ammo&&(b.am=(b.am||0)+1)>=w.ammo){if(res.scrap>0){res.scrap--;b.am=0}else b.dry=1}
  if(w.burn&&(b.fb=(b.fb||0)+1)>=w.burn){if(res.fuel>0){res.fuel--;b.fb=0}else b.dry=2}if(b.dry)b.cd*=2;
  if(mo||w.splash){snd('boom');const x=z.x,y=z.z;fire(c.x,1.2,c.z,()=>[x,y],mo?.8:.25,shellM,mo?4:.6,()=>{blast(x,y,w.splash,k,0);if(z.k=='nest')hitNest(z,k)})}
  else{snd(b.w=='gatling'?'shot':'arrow');fire(c.x,1.15,c.z,()=>[z.x,z.z],Math.max(.06,dist(z,c)*.022),b.w=='gatling'?shotM:mA,0,()=>{if(z.k=='nest')return hitNest(z,k);hurtZ(z,k,q);if(w.pierce){let n=w.pierce;for(const o of zs)if(n&&o!==z&&!o.dead&&dist(o,z)<1.4){hurtZ(o,k*.6);n--}}},b.w=='ballista'?1:.5)}}
 stepShots(dt)}
function stepShots(dt){
 for(let i=shots.length;i--;){const s=shots[i],[x,z]=s.aim(),k=Math.min(1,dt/s.l);s.o.position.x+=(x-s.o.position.x)*k;s.o.position.z+=(z-s.o.position.z)*k;s.l-=dt;if(s.arc)s.o.position.y=s.y+Math.sin(Math.max(0,s.l/s.L)*Math.PI)*s.arc;else s.o.lookAt(x,.9,z);if(s.l<=0){S.remove(s.o);shots.splice(i,1);s.fn()}}
 for(let i=boom.length;i--;){const b=boom[i];b.l-=dt;b.o.scale.setScalar(b.r*(1-b.l/.3*(b.own?.25:.7)));b.o.material.opacity=Math.max(0,b.l/.3*(b.own?.6:1));if(b.l<=0){S.remove(b.o);if(b.own){b.o.geometry.dispose();b.o.material.dispose()}boom.splice(i,1)}}}
/* research */
const techOf=k=>{if(solo()){const t=AGES.flatMap(a=>a.l||[]).find(t=>t[0]==k);if(t)return t}for(const b in TREE)for(const t of TREE[b])if(t[0]==k)return t};
function open1(br,i){const l=TREE[br],h=j=>has(l[j][0]);return i==0||(i==1||i==2)&&h(0)||i==3&&h(1)&&h(2)||(i==4||i==5)&&h(3)||i==6&&h(4)&&h(5)||i>=7&&(l[i][6]==2?h(i-2):h(1)&&h(2)&&!lost1(br,i))}
/* the other half of a pair, and whether it's been picked */
const twin=(br,i)=>TREE[br].find((t,k)=>t[6]==1&&k!=i),lost1=(br,i)=>TREE[br][i][6]==2?lost1(br,i-2):TREE[br][i][6]&&[twin(br,i)[0]].some(k=>has(k)||rs.some(r=>r.k==k))
function research(br,i){const t=TREE[br][i];if(rs.length>=cnt('hut')||rs.some(r=>r.k==t[0])||has(t[0])||!open1(br,i)||!can(t[3]))return false;pay(t[3]);rs.push({k:t[0],t:0,T:t[4]});snd('tend');return true}
function learn(k){const f=blds.map(b=>b.hp/maxHp(b));tech.add(k);blds.forEach((b,i)=>b.hp=maxHp(b)*f[i]);if(['stone','steelw','spikes','bunks','surgery','crates','stores'].includes(k))for(const b of blds)if(['wall','gate','shelter','clinic','depot'].includes(b.t))bmesh(b);snd('up');say('Research done: '+techOf(k)[1]+'. '+techOf(k)[2]+'.',7)}
/* the next campfire, if there is one */
const nextCamp=()=>gs.rule=='tiny'||solo()?null:CAMP[camp+1];
function campUp(){const n=nextCamp();if(!n||!can(n.c))return false;pay(n.c);camp++;HQ.hp+=n.hp-HQ.max;HQ.max=n.hp;campMesh();reveal(HX,HZ,n.r+3);flowDirty=true;for(const b of blds)if(b.t=='depot'&&!isWild(b)&&sum(b.store)){for(const k in b.store)res[k]+=b.store[k];b.store=emptyBag()}snd('up');return true}
function setW(b,w){const c=W[w].c;if(!can(c)||W[w].need&&!has(W[w].need))return false;pay(c);b.w=w;bmesh(b);snd('up');return true}
function track(b,k){const l=b.tr[k]||0,c=trkCost(l);if(l>=TRKMAX||!can(c))return false;const f=b.hp/maxHp(b);pay(c);b.tr[k]=l+1;b.hp=maxHp(b)*f;snd('up');return true}
function lvUp(b,to){const n=b.t=='shed'&&SHEDUP[b.lv].includes(to)&&SHED[to];if(!n||n.need&&!has(n.need)||!can(n.c))return false;pay(n.c);b.lv=to;bmesh(b);snd('up');return true}
function gearUp(k){const l=gear[k];if(l>=GEAR[k].v.length-1||!can(gearCost(l)))return false;pay(gearCost(l));gear[k]++;if(k=='armour')P.hp+=GEAR.armour.v[l+1]-GEAR.armour.v[l];if(k=='weapon')setTool(P,PTOOL[l+1]);snd('up');return true}

let modeT=0;
function step(dt){if(pending){const f=pending;pending=null;return f()}if(over)return;tt+=dt;if(rage>0)rage-=dt;raiders=raid();if(raiders&&!solo()&&(softT-=dt)<=0){softT=2;softF();routF()}if(!raiders)rout=false;if(bell&&raiders)bell=2;if(bell==2&&!night&&!raiders){bell=0;say('The raiders are gone. Everyone can stand down.',5)}
 if(flowDirty&&(!solo()||raiders)&&(dirtyT-=dt)<=0){calcFlow();dirtyT=.35}time+=dt;if(gs.gm=='learn'&&!night&&gs.tu<NIGHT1)time=Math.min(time,30);
 for(const b of blds){b.op=null;b.by=null}
 if(solo()){stepSolo(dt);if(over)return}else{
 if(!night&&time-dt<T.day-T.dusk&&time>=T.day-T.dusk){for(const p of ppl)look(p);say('It\'s getting dark. Everyone is heading home.',5);strike()}
 if(!night&&time>T.day-45&&time-dt<=T.day-45){if(spy())say('Your scouts have seen tonight\'s attack: '+spyText()+'.',8);else if(dog&&gs.ease)say(dog.name+' is growling. Something is coming tonight.',6)}
 if(!night&&time>=T.day)dusk();
 spawnT-=dt;if(toSpawn.length&&spawnT<=0){spawn(toSpawn.shift());spawnT=T.night*.5/Math.max(attack(),4)}if(night){if(time>=T.night||!toSpawn.length&&!raid()&&(gs.ease||time>8)&&!(gs.h&&hordePl()&&gs.h.p>1))return dawn()}}
 if(!solo())mayStep(dt);stepPeople(dt);stepDog(dt);for(const q of pls)asPl(q,()=>stepPlayer(dt));stepZ(dt);if(over)return;stepB(dt);if(over)return;
 if(wx=='storm'&&(boltT-=dt)<=0){boltT=rnd(18,32);bolt();if(over)return}
 if(quest&&(questT-=dt)<=0){questT=.5;questStep()}
 if((modeT-=dt)<=0){modeT=.5;if(gs.gm=='story')storyStep();else if(gs.r)rivalStep();if(over)return}
 rs.forEach((r,i)=>{if(i<cnt('hut'))r.t+=dt*study()*(gs.boost==day?2:.5)});for(const r of rs.filter(r=>r.t>=r.T)){rs.splice(rs.indexOf(r),1);learn(r.k)}
 /* never save a lost position: a retry goes back to before the raid */
 tally();if((solo()||!night&&!raiders)&&(saveT+=dt)>15){saveT=0;save()}}
/* what someone is kept on, if it fits the job they're doing */
const foc=(p,j)=>(FOCUS[j]||[]).includes(p.focus)?p.focus:'auto';
/* one tap for the whole camp. Each is [name, picture, what it does, day jobs, night jobs]. Lists fill in order, best suited first */
const PRESET={balanced:['Balanced','people','A bit of everything'],
 gather:['Gather','gatherer','Hands on wood, stone and food by day. A few guard at night',()=>[['farmer',farmers()],['crafter',rs.length?1:0],['transporter',cnt('shed')&&wildDepots().length?1:0],['gatherer',99]],()=>[['gunner',Math.min(Math.ceil(stands()/2),ppl.length*.25|0)]]],
 dig:['Dig in','wall','Builders and soldiers by day. Up to half the camp guards at night',()=>[['farmer',farmers()],['builder',Math.ceil(ppl.length/3)],['patrol',Math.ceil(ppl.length/3)],['gatherer',99]],()=>[['gunner',Math.min(stands(),ppl.length*.4|0)],['builder',ppl.length*.1|0]]],
 all:['All hands','bell','Everyone fights tonight, then goes back to their own jobs. They\'re tired tomorrow',null,()=>[['gunner',stands()],['patrol',99]]]};
/* ---- your own three: how many do each job on each shift, what gatherers stick to, and who is posted where ---- */
const countJ=s=>ppl.reduce((o,p)=>(p[s]!='rest'&&(o[p[s]]=(o[p[s]]||0)+1),o),{});
function savePre(i){if(![0,1,2].includes(i))return;const g={};for(const p of ppl)if(p.dj=='gatherer'&&foc(p,'gatherer')!='auto'){const k=foc(p,'gatherer');g[k]=(g[k]||0)+1}gs.pre=[0,1,2].map(j=>j==i?{d:countJ('dj'),n:countJ('nj'),g,p:blds.filter(b=>b.post).map(b=>[b.x,b.z,+b.post])}:(gs.pre||[])[j]||null);say('Saved as preset '+(i+1)+'.',4)}
function usePre(i){const q=gs.pre&&gs.pre[i];if(!q)return;for(const p of ppl){p.dj=p.nj='rest';p.one=p.job2=null}for(const s of['n','d'])for(const j in q[s])CMD.staff(s,j,q[s][j]);CMD.gather('auto',0);for(const k in q.g)CMD.gather(k,q.g[k]);for(const b of blds)if(JOBAT[b.t]){const o=q.p.find(o=>o[0]==b.x&&o[1]==b.z);b.post=o?Math.min(o[2],fitsIn(b)):0}twoJobs();for(const p of ppl)look(p);const n=ppl.filter(p=>p.dj=='rest'&&p.nj=='rest').length;say(`Preset ${i+1} is on.`+(n?` ${folkN(n)} still ${n==1?'has':'have'} nothing to do.`:''),5)}
/* what one farmer grows in a day, with a little lost to walking. Winter and drought halve it */
const grows=()=>17*(has('irrigate')?1.4:1)*(has('bumper')?1.45:1)*growth(),farmers=()=>Math.min(cnt('farm')+cnt('pen'),Math.ceil(eat()/grows())),stands=()=>blds.filter(b=>armed(b)&&ready(b)&&(!isWild(b)||b.post)).length;
function preset(k){if(!Object.hasOwn(PRESET,k))return;const[n,,,d,g]=PRESET[k],m=ppl.find(p=>p.dj=='mayor');/* the night crew first, then day jobs for everyone else, so nobody gets both */for(const p of ppl)if(k=='all'){if(p.one==null)p.one=p.nj;p.nj='rest'}else{p.one=null;p.nj='rest';if(p!=m)p.dj='rest'}const free=()=>ppl.filter(p=>p.dj=='rest'&&p.nj=='rest').length;if(g){const o=ppl.map(p=>p.one);for(const[j,c]of g())if(c)CMD.staff('n',j,c);if(k=='all')ppl.forEach((p,i)=>p.one=o[i])}if(d)for(const[j,c]of d()){const w=ppl.filter(p=>p.dj==j).length,n=Math.min(c-w,free());if(n>0)CMD.staff('d',j,w+n)}if(k=='balanced')suggest();twoJobs();for(const p of ppl)look(p);say('Everyone has new jobs: '+n.toLowerCase()+'.',4)}
/* give anyone with nothing to do a job. Up to two in five guard at night, and nobody gets both shifts */
function suggest(){const n=(j,s)=>ppl.filter(p=>p[s]==j).length,wd=wildDepots().length,st=blds.filter(b=>armed(b)&&(!isWild(b)||b.post)).length,idle=p=>p.dj=='rest'&&p.nj=='rest';
 for(const p of ppl.filter(idle).sort((a,b)=>(b.sk.gunner||0)-(a.sk.gunner||0)))if(n('gunner','nj')<Math.min(st,ppl.length*.4|0))p.nj='gunner';
 for(const p of ppl)if(idle(p)){const need=[['farmer',Math.min(cnt('farm'),1)],['gatherer',1],['farmer',farmers()],['transporter',(wd||has('foreman'))&&cnt('shed')?1:0],['foreman',cnt('shed')&&n('transporter','dj')?Math.ceil(n('gatherer','dj')/5):0],['patrol',wd?2:ppl.length>4?1:0],['gatherer',3],['scout',ppl.length>4&&!solo()?1:0],['crafter',rs.length?1:0],['builder',ppl.length>4?1:0],['medic',cnt('clinic')?1:0],['crafter',Math.min(3,rs.length)+(cnt('smelter')&&res.ore>5?res.ore>40?2:1:0)+(cnt('still')&&res.fuel<20&&brewOK()?1:0)],['transporter',Math.min(2,wd)],['gatherer',4],['patrol',4],['gatherer',20]];for(const[j,c]of need)if(n(j,'dj')<c&&(!JOBS[j].need||has(JOBS[j].need))){p.dj=j;break}}
 for(const p of ppl)look(p)}
/* ---- the mayor: one decision at a time, by day. No research, no upgrades and no walls: those stay with the player ---- */
let mayT=0;const mayor=()=>ppl.find(p=>p.dj=='mayor'&&!p.down&&!p.patient&&!p.fol),fields=()=>Math.ceil(eat()/grows());
function mayStep(dt){if(night||raiders||shift()=='n'||(mayT-=dt)>0)return;mayT=MAYOR.every;const m=mayor();if(!m)return;if(gs.mh==day||!mayJobs())if(!gs.nb)mayBuild(m)}
function mayJobs(){const n=(s,j)=>ppl.filter(p=>p[s]==j),mv=(p,d,g)=>{p.dj=d;p.nj=g;p.job2=null;look(p);return true},w=ppl.find(p=>both(p)&&p.one==null);if(w)return mv(w,w.dj,'rest');if(ppl.some(p=>p.dj=='rest'&&p.nj=='rest')){suggest();return true}
 const g=n('dj','gatherer').filter(p=>p.nj=='rest'),f=n('dj','farmer'),need=fields();if(f.length<Math.min(cnt('farm'),need)&&g.length>1)return mv(g[0],'farmer','rest');if(f.length>need+1)return mv(f.at(-1),'gatherer','rest');
 if(n('nj','gunner').length<Math.min(stands(),ppl.length*.4|0)&&g.length>2)return mv(g[0],'rest','gunner');if(rs.length&&!n('dj','crafter').length&&g.length>2)return mv(g[0],'crafter','rest')}
function mayBuild(m){if(blds.some(b=>b.con>0&&!isWild(b)))return;const n=t=>blds.filter(b=>b.t==t).length,st=n('turret')+n('mortar'),up=nextCamp(),R=CAMP[camp].r-1;if(ppl.length>=CAMP[camp].cap&&up&&n('turret')>1){if(can(up.c)){campUp();say(m.name+' has made the campfire bigger.',5)}return}
 const t=[[!st,'turret',4],[n('farm')<Math.min(2,fields()),'farm',4],[beds()<=ppl.length&&beds()<CAMP[camp].cap,'shelter',4],[!n('hut'),'hut',4],[n('farm')<fields()+1,'farm',4],[st<Math.min(2+day*.5,ppl.length*.6+1),'turret',5],[has('clinic')&&!n('clinic'),'clinic',5],[has('carts')&&!n('shed'),'shed',5],[has('smelt')&&!n('smelter')&&res.ore>3,'smelter',5]].find(q=>q[0]);if(!t)return;
 const c={};for(const k in B[t[1]].c)c[k]=Math.ceil(B[t[1]].c[k]*MAYOR.cost);if(!can(c))return;for(let i=0;i<50;i++){const a=rnd(0,6.283),r=rnd(t[2],R),x=HX+Math.cos(a)*r|0,z=HZ+Math.sin(a)*r|0;if(whyNot(t[1],x,z))continue;if(place(t[1],x,z)===1){for(const k in c)res[k]-=c[k]-B[t[1]].c[k];say(m.name+' is putting up a '+B[t[1]].n.toLowerCase()+'.',4)}return}}
