// Checks maps, difficulty, bosses, roles, reviving, bows, mood, weather, requests, survivor gear and the tutorial
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:900,height:700}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));const ev=(f,a)=>p.evaluate(f,a);let bad=0;
const is=async(n,f,want=true)=>{let a;try{a=await ev(f)}catch(e){a=e.message.slice(0,300)}if(JSON.stringify(a)!=JSON.stringify(want)){bad++;console.log('FAIL',n,JSON.stringify(a),'want',JSON.stringify(want))}};
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(300);
// the tutorial shows after starting, moves on, skips and turns off, and remembers
assert.equal(await p.isVisible('#tut'),false);await p.click('#bNew');await p.selectOption('#pStart [data-opt=diff]','2');await p.selectOption('#pStart [data-opt=land]','river');await p.click('#fresh');await p.waitForSelector('#tut b');
await is('choices',()=>[lev,land,wat.includes(1),opts.tut],[2,'river',true,0]);await ev(()=>{P.x=C+4;P.z=C+4});await p.waitForFunction(()=>opts.tut==1);await p.click('[data-tut=skip]');assert.match(await p.textContent('#tut'),/Place a bow stand|Unload/);
await p.click('[data-tut=off]');assert.equal(await p.isVisible('#tut'),false);await is('remembered',()=>JSON.parse(localStorage.getItem('holdout-opts')).tips,false);
await p.click('#bMenu');await p.click('[data-a=tut]');await p.waitForSelector('#tut b');await is('restarted',()=>opts.tips);await ev(()=>{opts.tips=false});
await ev(()=>{window.requestAnimationFrame=()=>0;window.run=(s,f)=>{for(let i=0;i<s*20&&!over;i++){step(.05);f&&f()}};window.hire=(dj,nj,t='owl')=>{const p=recruit('T'+ppl.length,t);p.dj=dj;p.nj=nj||'rest';return p};
 window.setup=(l='forest',d=1)=>{opts.land=l;opts.diff=d;reset();open_(null);for(const z of zs)z.dead=2;sweep();for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<14)rmNat(n);reveal(C,C,16);clearEvent();Object.assign(res,{wood:500,stone:500,scrap:500,food:900,iron:100,fuel:50});time=5;P.role='fighter';P.role=undefined};
 window.nite=()=>{night=true;time=1;toSpawn=['walk'];spawnT=99}});
// maps: everything can be reached, and raiders arrive without swimming or walking through walls
for(const l of['forest','river','town','island'])await is('map '+l,`(()=>{let out=[];for(let r=0;r<3;r++){setup('${l}');const far=zones.every(q=>flow[idx(q.x,q.z)]<1e8);const legs=zones.every(q=>route(C,C+2,q.x,q.z+2)||route(C,C+2,q.x+2,q.z)||route(C,C+2,q.x-2,q.z));nite();sides=['north','east','south','west'];const a=[];for(let i=0;i<24;i++)a.push(spawn('run'));let wet=0;P.x=C;P.z=C+2;god=true;gear.weapon=0;run(30,()=>{for(const z of zs)if(!z.dead&&hard(idx(z.x|0,z.z|0)))wet++});god=false;const got=a.filter(z=>z.dead||hyp(z.x-C,z.z-C)<4).length;const w=wat.join('');day=3;night=false;time=5;for(const z of zs)z.dead=2;sweep();save();const n=nat.filter(Boolean).length;reset(getSave());out.push(far&&legs&&got>=22&&wet<60&&w==wat.join('')&&land=='${l}'&&n==nat.filter(Boolean).length||[far,legs,got,wet,n])}return out})()`,[true,true,true]);
await is('old saves',()=>{setup();const d=getSave();for(const k of['lev','land','wat','nwx','chill','quest','role'])delete d[k];delete d.gear.bow;for(const p of d.p)delete p.mo;reset(d);run(1);return[lev,land,gear.bow,wat.includes(1)]},[1,'forest',0,false]);
await is('island crossings',()=>{setup('island');const t=wat.filter(x=>x==2).length;addB('turret',C+5,C);return[t>15,/water/.test(whyNot('wall',wat.indexOf(1)%N,wat.indexOf(1)/N|0))||!seen[wat.indexOf(1)]]},[true,true]);
await is('ruins',()=>{setup('town');addNat(C+5,C+2,'ruin',10);const n=nat[idx(C+5,C+2)];dig(n,P.bag,30);return[P.bag.stone,nat.filter(n=>n&&n.k=='ruin').length>150,nat.filter(n=>n&&n.k=='wood').length<250]},[1,true,true]);
await is('difficulty',()=>[0,1,2].map(d=>{setup('forest',d);day=5;const z=addZ('boss',C+20,C),w=addZ('walk',C+20,C);return[+(attack()/noise().f/T.zCount(5)).toFixed(2),+(z.max/T.zHp(5)/11).toFixed(2),+(w.dmg/8/1.075).toFixed(2)]}),[[.7,.56,.75],[1,1,1],[1.35,1.32,1.2]]);
// bosses take turns
await is('boss turns',()=>[4,5,10,15,20,25,30].map(d=>bosses(d).join('+')),['','boss','ram','caller','douse','boss+ram','ram+caller']);
await is('wallbreaker',()=>{const hit=k=>{setup();for(let i=-9;i<10;i++)for(const[x,z]of[[9,i],[-9,i],[i,9],[i,-9]])if(!G[idx(C+x,C+z)])addB('wall',C+x,C+z);for(const b of blds)b.hp=1e4;nite();const z=addZ(k,C+11,C+.5);z.dmg=10;P.x=C-5;run(8);return blds.reduce((s,b)=>s+1e4-b.hp,0)};const a=hit('ram'),c=hit('walk');return a>=c*3&&c>0||[a,c]});
await is('howler',()=>{setup();nite();const z=addZ('caller',C+25,C);z.sp=0;z.hp=1e6;god=true;run(100);god=false;const n=z.n;return[n,zs.length>10]},[10,true]);
await is('drencher',()=>{setup();nite();const z=addZ('douse',C+8,C);z.hp=1e6;P.x=C-6;run(20);return[HQ.hp<HQ.max-200,hyp(z.x-C,z.z-C)>3.5]},[true,true]);
// a friend can get you up
await is('revive',()=>{setup();const q=newPl(PCOL[1],C+9);q.name='Bo';q.z=C+9;pls.push(q);q.remote=1;hurtP(q,1e4);const a=q.out;P.x=C+9;P.z=C+8;run(1);const mid=q.out>0;run(1.3);const r=[a,mid,q.out>0,q.hp>30,Math.round(q.x-C)];P.x=C;hurtP(q,1e4);run(16);r.push(q.out>0,Math.round(q.z-C),q.tp);pls.pop();S.remove(q.g);return r},[15,true,false,true,9,false,2,1]);
await is('roles',()=>{setup();const r=[setRole('nope'),setRole('fighter'),pDmg('weapon')/15,setRole('gatherer'),bagCap()];day++;r.push(setRole('gatherer'),bagCap());save();P.role=null;reset(getSave());r.push(P.role,setRole('medic'));return r},[false,true,1.25,false,30,true,37,'gatherer',false]);
await is('builder role',()=>{const go=k=>{setup();P.role=k;P.x=C+5;P.z=C+4.6;place('hut',C+5,C+3);const b=blds[0];let s=0;while(b.con&&s<60){step(.05);s+=.05}return s};return +(go()/go('builder')).toFixed(1)>1.4});
await is('medic role',()=>{setup();P.role='medic';const p=hire('rest');p.x=P.x=C+3;p.z=P.z=C+1;p.hp=20;run(4);return p.hp>27});
// the bow shoots when you stand still, not when you walk
await is('bow',()=>{setup();P.x=C-9;const z=addZ('brute',C-4,C+2,{goal:'fire'});z.sp=0;z.hp=1e4;run(3);const a=z.hp;gear.bow=2;run(5);const c=z.hp;inp.z=.2;run(1);const d=z.hp;run(1);inp.z=0;return[a,c<1e4-60,z.hp==d]},[1e4,true,true]);
// mood
await is('mood',()=>{const go=(f,n=6)=>{setup();const p=hire('farmer','rest','light');f(p);for(let i=0;i<n;i++){wx=nwx='clear';quest=null;res.food=900;dawn();quest=null;for(const q of[...ppl])if(q!==p){ppl.splice(ppl.indexOf(q),1);S.remove(q.g)}}return p.mo},ok=go(()=>{}),cook=go(()=>addB('cook',C+4,C+4)),tiredM=go(p=>p.nj='gunner');return[tiredM<50,ok>70,cook>ok]},[true,true,true]);
await is('mood at work',()=>{setup();const p=hire('farmer');return[0,50,100].map(m=>{p.mo=m;return +(pace(p,'farmer')).toFixed(2)})},[.75,1,1.25]);
await is('grief',()=>[0,1].map(g=>{setup();if(g)addB('grave',C+4,C+4);const a=hire('rest'),b=hire('rest');a.down=.01;run(.1);return[ppl.length,b.mo]}),[[1,45],[1,53]]);
// weather, told a day ahead
await is('forecast',()=>{setup();day=6;nwx='storm';dawn();return[wx,/storm/i.test(log[0]+log[1])]},['storm',true]);
await is('storm',()=>{setup();addB('shelter',C+4,C+4);wx='storm';boltT=0;run(90);return blds.length==1&&blds[0].hp<maxHp(blds[0])*.6});
await is('cold snap',()=>{setup();const p=hire('rest');day=6;nwx='cold';res.wood=20;dawn();const a=[chill,res.wood];nwx='cold';res.wood=2;p.hp=pMax(p);const h=p.hp;dawn();a.push(chill,p.hp<h*.8);nwx='clear';dawn();a.push(chill);return a},[0,11,1,true,0]);
await is('drought',()=>{setup();const f=addB('farm',C+4,C),g=()=>{f.gr=0;tend(f,1);return f.gr},a=g();wx='dry';const b=g();tech.add('irrigate');return[b/a,g()/a]},[.5,1]);
// requests
await is('requests',()=>{const r=[];for(const k of['kill','clear','rescue','build','food']){setup();for(const q of zones)guards(q);day=3;addB('farm',C+4,C);const p=hire('rest');addB('shelter',C-5,C);newQuest(k);const s=res.scrap,q=quest,t=questText(q);if(/undefined|NaN/.test(t+questNow(q)))r.push(t);if(k=='kill')kills+=q.n;if(k=='clear')for(const z of zs)if(z.hz1===zones[q.zi])z.dead=1;if(k=='build')addB(q.t,C+5,C+5);if(k=='food')gain('food',q.n,C,C);if(k=='rescue')loot();sweep();run(1);r.push([k,quest==null,res.scrap-s>=q.scrap,p.mo])}return r},['kill','clear','rescue','build','food'].map(k=>[k,true,true,85]));
await is('missed request',()=>{setup();const p=hire('rest');newQuest('rescue');dusk();const a=[quest,p.mo];night=false;day=3;newQuest('kill');save();reset(getSave());a.push(quest.k);day=9;dawn();a.push(ppl.length>0&&!(quest&&quest.end<9));return a},[null,52,'kill',true]);
// survivor gear
await is('survivor gear',()=>{setup();const p=hire('patrol'),h=pMax(p),z=addZ('brute',C+5,C+2);z.sp=0;z.dmg=0;z.hp=1e5;p.x=C+1;p.z=C+2;tech.add('coats');tech.add('plate');const a=+(pMax(p)/h).toFixed(2);p.hp=100;hurtP(p,10);tech.add('shield');hurtP(p,10);const b=p.hp;p.hp=1e3;const at=()=>{const h=z.hp;p.x=C+3.7;run(6);return h-z.hp},c=at();tech.add('edge');tech.add('steel');const d=at();tech.add('sbow');p.x=C+1;run(3);return[a,b,d>c*1.8,p.act,dist(p,z)>3]},[1.75,83,true,'bow',true]);
// the screens
await ev(()=>{setup();addB('hut',C-6,C);hire('rest');newQuest('kill');sheet({k:'you'})});await p.click('[data-a=rolemedic]');await is('role button',()=>P.role,'medic');await p.click('[data-a=slotbow]');await p.click('[data-a=gearbow]');await is('bow bought',()=>gear.bow,1);
await ev(()=>{open_(null);hud()});await p.click('#qchip');assert.match(await p.textContent('#sbody'),/Kill 15 enemies/);await p.click('[data-a=noquest]');await is('said no',()=>quest,null);
await ev(()=>sheet({k:'tech',tab:'Survivors'}));await p.click('[data-a=res0]');await is('gear tech',()=>rs[0].k,'coats');await ev(()=>sheet({k:'person',p:ppl[0]}));assert.match(await p.textContent('#sbody'),/Content, mood/);
await is('every screen draws',()=>{for(const l of Object.keys(LAND)){setup(l);for(const w of Object.keys(WX)){wx=w;for(const k of Object.keys(ZK))addZ(k,C+rnd(-6,6),C+6);P.out=l=='town'?5:0;draw(.05);hud()}for(const t of['cook','grave'])openRing({b:addB(t,C+(t=='cook'?5:-5),C)})}return true});
assert.deepEqual(errs,[]);assert.equal(bad,0);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(String(e.stack).slice(0,900));process.exit(1)})
