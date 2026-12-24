/* ================= the campaign: eight camps, one after another =================
   gs.m = which chapter, gs.cp = everything needed to start it again, gs.done = its goal is met, gs.at = a place to point at.
   goal() gives [finished, how it's going]. pick = the two choices made on the way to the next one, and each changes how it starts */
const alive=()=>ppl.filter(p=>!p.fol).length,past=n=>`Night ${Math.min(day,n)} of ${n}`,folk=n=>`${alive()} of ${n} people`;
const CH=[
 {n:'First fire',land:'forest',camp:1,h:1,take:3,min:2,res:{wood:50,stone:40,food:50,scrap:10},tech:[],
  s:'Three of you got out of the city. There\'s wood here, and clean water. It will do.',g:'Survive 3 nights, and have at least 3 people at the end.',goal:()=>[day>3&&alive()>2,past(3)+', '+folk(3)],
  w:'It isn\'t much of a camp, but it held. From the hill you can see a river, and a bridge with a light on it.',
  pick:[{n:'Take the family',i:'people',d:'Two people ask to come along. They\'ll eat 25 of your food before you get there.',go(o){o.ppl=2;o.res.food=-25}},{n:'Take their food',i:'food',d:'Trade them your old camp for 40 food. It\'s a good camp. It won\'t hold with only two.',go(o){o.res.food=40;o.mood=-12}}]},
 {n:'The bridge',land:'river',camp:2,h:5,take:5,min:3,res:{wood:90,stone:70,food:70,scrap:35},tech:['spikes'],
  s:'Everyone still alive on this side of the river has to cross here. Somebody has to keep the crossing open.',g:'Keep the bridge tower standing for 4 nights. Raiders will go for it, so build stands nearby.',goal:()=>[day>4,past(4)],
  start(){const b=wat.reduce((l,w,i)=>w==2?[...l,i]:l,[]).sort((a,c)=>hyp(a%N-C,(a/N|0)-C)-hyp(c%N-C,(c/N|0)-C))[0]||idx(C+13,C),x=b%N,z=b/N|0,d=hyp(x-C,z-C);let best=null,bd=99;for(let a=-4;a<5;a++)for(let c=-4;c<5;c++){const X=x+a,Z=z+c,i=idx(X,Z);if(!inb(X,Z)||wat[i]||G[i]||hyp(X-C,Z-C)>d||zoneAt(X,Z,0))continue;const q=hyp(a,c);if(q>1.2&&q<bd){bd=q;best=[X,Z]}}const[X,Z]=best||[C+9,C];if(nat[idx(X,Z)])rmNat(nat[idx(X,Z)]);addB('span',X,Z);reveal(X,Z,7);gs.at={x:X+.5,z:Z+.5,l:'Bridge tower '}},
  w:'Forty-one people crossed in four nights. One of them says there\'s a doctor in the woods, if she\'s still alive.',
  pick:[{n:'Burn the bridge',i:'day',d:'Fewer zombies will follow you. There are still people on the other side.',go(o){o.hx=-2;o.mood=-22}},{n:'Leave it standing',i:'gate',d:'One more person catches you up, with 25 scrap. So will everything else.',go(o){o.ppl=1;o.res.scrap=25;o.hx=1}}]},
 {n:'The doctor',land:'forest',camp:2,h:7,take:5,min:3,res:{wood:90,stone:60,food:80,scrap:40},tech:['clinic'],
  s:'Dr Moss is holed up in a cabin in the woods. She has food until day 4, and there are zombies at the door.',g:'Reach the cabin by the end of day 4, walk Dr Moss home, and keep her alive until the next morning.',goal:()=>{const p=ppl.find(p=>p.vip);return[!!p&&!p.fol&&!p.down&&!!gs.n&&day>gs.n,!p?`Find Dr Moss. ${plural(Math.max(0,5-day),'day')} left`:p.fol?'Walk Dr Moss home':'Keep her safe tonight']},fail:()=>ppl.some(p=>p.vip)?0:zones.some(q=>q.k=='cabin'&&q.dead)?['Dr Moss is gone','She came all that way with you, and it wasn\'t enough.']:day>4&&['Too late','The light in the cabin went out on the fourth night. Nobody got there in time.'],
  start(){let x,z,i=0;do{const a=rnd(0,6.28);x=C+Math.cos(a)*24|0;z=C+Math.sin(a)*24|0}while(++i<400&&(zoneAt(x,z,4)||wat[idx(x,z)]||flow[idx(x,z)]>1e8));for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const n=nat[idx(x+a,z+c)];if(n)rmNat(n)}addZone({k:'cabin',x,z,r:3,hp:0,seen:1});guards(zones[zones.length-1]);gs.at={x,z,l:'Dr Moss '}},
  w:'She was asleep on the table with a frying pan in her hand. She has one box of medicine left, and winter is coming.',
  pick:[{n:'Use it on your people',i:'medic',d:'Everyone starts the winter well, and in better spirits.',go(o){o.mood=15}},{n:'Give it to the village',i:'people',d:'A child there is very ill. Two of the grown-ups come with you, but your own people wanted that medicine.',go(o){o.ppl=2;o.mood=-10}}]},
 {n:'The long winter',land:'forest',camp:2,h:8,take:7,min:4,res:{wood:140,stone:80,food:120,scrap:50},tech:['bunks'],rule:'winter',
  s:'The snow came early. Crops barely grow, the wolves are hungry, and cold snaps eat firewood.',g:'Survive 6 nights with at least 4 people left.',goal:()=>[day>6&&alive()>3,past(6)+', '+folk(4)],fail:()=>day>8&&['The camp went quiet','Too few of you were left to carry on.'],
  w:'The ice is breaking up. There are people on the road with nothing left, and they\'ve seen your smoke.',
  pick:[{n:'Share what\'s left',i:'food',d:'Two of them join you. You set off with 50 less food.',go(o){o.ppl=2;o.res.food=-50;o.mood=8}},{n:'Shut the gate',i:'gate',d:'You keep everything, and find 50 food on the road that somebody had dropped. Nobody talks about it.',go(o){o.res.food=50;o.mood=-25}}]},
 {n:'Retake the town',land:'town',camp:3,h:11,take:9,min:5,res:{wood:140,stone:140,food:130,scrap:90,iron:20},tech:['smelt'],
  s:'This was home for some of you. The nests are in the old streets now.',g:'Destroy 2 zombie nests. Choose soldiers in People, then tap a nest to send them.',goal:()=>{const n=zones.filter(q=>q.k=='nest'&&q.dead).length;return[n>1,`${Math.min(n,2)} of 2 nests destroyed`]},
  w:'Somebody rang the church bell. Under the town hall there are two doors, and time to open one before the smoke gets in.',
  pick:[{n:'The armoury',i:'xbow',d:'Two crossbow stands to take with you. There was knocking behind the other door.',go(o){o.kit=2;o.mood=-18}},{n:'The cellar',i:'people',d:'Three people, half starved. The weapons are lost.',go(o){o.ppl=3;o.res.food=-15;o.mood=12}}]},
 {n:'The foundry',land:'river',camp:3,h:12,take:10,min:6,res:{wood:150,stone:150,food:140,scrap:90,ore:30},tech:['radio'],
  s:'There\'s a radio mast in pieces on the back of a cart. It needs iron, and fuel to run it.',g:'Have 45 iron and 15 fuel in store. Quarries have ore, wreck yards have fuel, and crafters run a smelter.',goal:()=>[res.iron>44&&res.fuel>14,`${Math.min(45,res.iron)} of 45 iron, ${Math.min(15,res.fuel)} of 15 fuel`],
  w:'The carts are loaded. Three men who raided you last month are sitting by the road, hungry, with their hands up.',
  pick:[{n:'Give them work',i:'builder',d:'Two of them come. Everyone sleeps with one eye open.',go(o){o.ppl=2;o.mood=-8}},{n:'Take their boots',i:'boots',d:'40 scrap and 20 food, and three men left on a cold road.',go(o){o.res.scrap=40;o.res.food=20;o.mood=-15}}]},
 {n:'The signal',land:'island',camp:3,h:14,take:11,min:6,res:{wood:190,stone:150,food:150,scrap:120,iron:45,fuel:15},tech:['radio'],
  s:'High ground, water all round, and three bridges in. If anybody is listening, they\'ll hear you from here.',g:'Build a radio mast, under Camp, and keep it standing for 3 nights. It hums, and they can hear it.',goal:()=>[gs.n>2,cnt('mast')?`${gs.n} of 3 nights on the air`:'Build the radio mast'],
  w:'A voice, very faint: "We have a boat. Four days. How many are you?"',
  pick:[{n:'Tell only them',i:'night',d:'Keep the signal short. The boat has 6 seats.',go(o){o.boat=6}},{n:'Tell everyone',i:'radio',d:'Leave the mast calling. They\'ll send a bigger boat, with 12 seats. Everything else for miles will hear it too.',go(o){o.boat=12;o.big=1.3}}]},
 {n:'The last boat',land:'island',camp:4,h:16,take:14,min:7,last:4,res:{wood:230,stone:200,food:170,scrap:150,iron:40,fuel:20},tech:['mortar'],
  s:'The boat comes at first light after night 4. So will everything within a hundred miles.',g:'Survive until dawn after night 4. The last night will be enormous.',goal:()=>[false,past(4)],w:'There it is, coming in through the mist with its engine off.',pick:[]}];
const chap=()=>CH[gs.m];
/* what the last choice and the last camp hand on. Kept so the chapter can be started again */
function arrive1(){const c=chap(),k=gs.cp;while(ppl.length<c.min)recruit();for(let i=0;i<k.ppl&&ppl.length<CAMP[camp].cap;i++)recruit();for(const p of ppl)cheer(p,k.mood);c.start&&c.start();suggest();for(const p of ppl)look(p)}
const newCp=()=>({who:[],tech:[],res:{},ppl:0,mood:0,hx:0,big:1,boat:gs&&gs.boat||6,kit:0});
function beginChapter(m,k){const c=CH[m],cp=JSON.parse(JSON.stringify(k)),g={};for(const r of RK)g[r]=Math.max(0,(c.res[r]||0)+(cp.res[r]||0));
 moveTo({land:c.land,day:1,camp:c.camp,tech:new Set([...cp.tech,...c.tech]),goods:g,me:cp.me,mates:cp.mates,who:cp.who.map(p=>({...p,vip:0,fol:0,down:0,bit:0,patient:0,hp:null})),kit:Array.from({length:cp.kit},()=>({t:'turret',w:'xbow',tr:{}})),
  gs:{...newGs('story',2),dead:gs.dead,deeds:gs.deeds,left:gs.left,m,cp:k,last:c.last||0,rule:c.rule||'',big:cp.big,boat:cp.boat}});
 arrive1();newEvent();settle(`Chapter ${m+1}: ${c.n}. ${c.g}`)}
function chapterWon(){const c=chap(),x=CH.length-1;gs.done=1;night=false;time=Math.min(time,T.day-20);save();won=true;end(true,c.n+(gs.m<x?': done':''),c.w)}
const chapterLost=(h,t)=>end(false,h,t);
/* called twice a second */
function storyStep(){if(gs.done)return chapterWon();const c=chap(),f=c.fail&&!night&&c.fail();if(f)return chapterLost(...f);
 const q=zones.find(q=>q.k=='cabin'&&!q.dead);if(q&&bodies().some(p=>!(p.out>0)&&hyp(p.x-q.x,p.z-q.z)<2.4)){q.dead=1;const p=recruit('Dr Moss','book');Object.assign(p,{vip:1,fol:1,x:q.x,z:q.z+1.6,dj:'medic',nj:'rest'});p.sk.medic=30;look(p);gs.at={x:C,z:C,l:'Home '};say('"You took your time." Dr Moss is with you. Walk her home, and keep zombies off her.',9);snd('up')}
 if(!night&&c.goal()[0])chapterWon()}
/* someone who can't go anywhere alone keeps close to the nearest player */
function follow(p,dt){const b=nearest(bodies(),p,99,q=>!(q.out>0))||{x:C,z:C};goTo(p,b.x,b.z,1.4,dt,3.9);if(hyp(p.x-C,p.z-C)<4){p.fol=0;gs.n=day;gs.at=null;say(p.name+' is safe by the fire. Keep it that way until morning.',7);snd('up');look(p)}}
/* who goes on: the most experienced, unless you choose */
const bestOf=n=>[...ppl].map(p=>[(p.vip?1e3:0)+(p.nick?40:0)+Object.values(p.sk).reduce((a,b)=>a+b,0),p.nid]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
const seats=()=>gs.m==CH.length-1?gs.boat:CH[gs.m+1].take;
function march(i,go){const c=chap(),lastC=gs.m==CH.length-1,o=c.pick[i];if(gs.gm!='story'||!gs.done||pending||!Array.isArray(go)||!o&&!lastC)return;const on=ppl.filter(p=>go.includes(p.nid)),off=ppl.filter(p=>!go.includes(p.nid));if(on.length>seats())return;
 if(lastC)return pending=()=>{gs.fin=1;end(true,'The last boat',`${on.length?on.map(full).join(', ')+' '+(on.length>1?'are':'is')+' aboard with you.':'You are the only one aboard.'} ${off.length?`There was no seat for ${off.map(p=>p.name).join(', ')}. They stood on the shore until you couldn\'t see them. `:'Nobody was left on the shore. '}${gs.left.length?gs.left.length+' more are still keeping your fires going along the road. ':''}${gs.dead.length?'You remember '+gs.dead.map(d=>d.n).slice(-10).join(', ')+'. ':'You lost nobody at all. '}On the way you chose: ${gs.deeds.join(', ').toLowerCase()}. ${kills} kills.`);forget('story')};
 const k=newCp();o.go(k);gs.deeds.push(o.n);gs.left.push(...off.map(p=>p.name));Object.assign(k,{who:on.map(ofP),tech:[...tech],me:ofPl(P),mates:{...mates,...Object.fromEntries(net.links.map(l=>[l.key,ofPl(l.q)]))}});const m=gs.m+1,cp=JSON.parse(JSON.stringify(k));pending=()=>beginChapter(m,cp)}
/* a chapter that's been won can only be carried on from */
function redo(){if(gs.gm=='story'&&!pending&&!gs.fin&&!gs.done)pending=()=>beginChapter(gs.m,gs.cp)}
