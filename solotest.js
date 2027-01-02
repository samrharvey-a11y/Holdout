const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:900,height:700}}),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a),open=async()=>{await p.waitForTimeout(400);await ev(()=>{window.requestAnimationFrame=()=>0})};
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await open();
// chosen and started from the home screen
await p.click('#bNew');await p.click('[data-gm=solo]');await p.click('#bOpts');await p.click('#pStart [data-die=few]');await p.click('#fresh');
let r=await ev(()=>{draw(.02);hud();return{N,C,gm:gs.gm,die:gs.w.die,ppl:ppl.length,dog:!!dog,nat:nat.filter(Boolean).length,drawn:nat.filter(n=>n&&n.g).length,z:zones.length,hills:hillA.filter(v=>v==1||v==4).length/N/N,x:P.x-C,ore:nat.some(n=>n&&n.k=='ore'),people:getComputedStyle($('bPeople')).display}});
assert.deepEqual([r.N,r.C,r.gm,r.die,r.ppl,r.dog,r.ore,r.people],[240,120,'solo','few',0,true,true,'none']);assert(r.nat>2000&&r.nat<6000,'things on the map '+r.nat);assert(r.drawn>50&&r.drawn<700,'only what is near is drawn: '+r.drawn);assert(r.z>25&&r.hills>.2&&r.hills<.6&&Math.abs(r.x)<1,JSON.stringify(r));
// walking swaps what's drawn
assert.deepEqual(await ev(()=>{const old=[...shown];P.x=C+80;P.z=C;P.vx=P.x;P.vz=P.z;cx.x=P.x;natNear();const bad=nat.filter(n=>n&&!!n.g!=nearCam(n.x,n.z)).length;const back=old.filter(n=>n.g&&!nearCam(n.x,n.z)).length;P.x=C;P.z=C+2;cx.x=C;natNear();return[bad,back]}),[0,0]);
// a clear, well-stocked test yard, far enough from trouble
const yard=()=>ev(()=>{zs.forEach(z=>S.remove(z.g));zs.length=0;for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<18)rmNat(n);for(const b of[...blds])rmB(b);reveal(C,C,20);Object.assign(res,{wood:900,stone:900,food:200,scrap:200,ore:200,iron:200,plank:200,gear:50});tech.clear();gs.w.rt=1e9;gs.w.hn=99;gs.w.h=0;day=2;night=false;time=5;P.x=C;P.z=C+2;P.cd=0;
 window.go=(s,f)=>{for(let i=0;i<s*20;i++){step(.05);if(f&&f())return i/20}return s};window.mk1=(t,x,z)=>{const q=addB(t,C+x,C+z);return q}});
await yard();
// what can be built here, and nothing from camps
assert.deepEqual(await ev(()=>[CMD.build('shelter',C+5,C),CMD.build('belt',C+5,C),CMD.build('bench',C+5,C),whyNot('wall',C+15,C)]),['','',1,'']);
assert.equal(await ev(()=>{go(8);return blds[0].con}),0);
// learning: locked ages, prices, and the workbench
assert.deepEqual(await ev(()=>{const w=res.wood,a=learnS('sawmill'),b=learnS('belts');return[a,b,has('belts'),w-res.wood,learnS('belts')]}),[false,true,true,40,false]);
// dragging a belt round a corner, then onto a store, then past a line that belongs to something else
r=await ev(()=>{const k=1,path=[[4,4],[5,4],[6,4],[6,5],[6,6]];mk1('store',6,7);let l=[-9,-9];for(const[x,z]of[...path,[6,7]]){layBelt(C+x,C+z,...l,k);l=[C+x,C+z]}const at=([x,z])=>G[idx(C+x,C+z)].dir,first=path.map(at);
 l=[-9,-9];for(const[x,z]of[[8,5],[7,5],[6,5]]){layBelt(C+x,C+z,...l,2);l=[C+x,C+z]}l=[C+6,C+5];layBelt(C+5,C+5,...l,2);return[first,path.map(at),at([7,5])]});
assert.deepEqual(r,[[0,0,1,1,1],[0,0,1,1,1],2]);
// things ride along and end up in the store. Nothing is lost or made
assert.deepEqual(await ev(()=>{go(1);const w=res.stone,s=G[idx(C+4,C+4)];let n=0;for(let i=0;i<200;i++){if(n<8&&!s.it&&!s.con){s.it='stone';s.p=0;n++}step(.05)}go(6);return[n,res.stone-w,blds.filter(b=>b.it).length]}),[8,8,0]);
// what's on a belt comes back when you remove it
assert.equal(await ev(()=>{const b=G[idx(C+4,C+4)],w=res.stone;b.it='stone';place('remove',b.x,b.z);const n=res.stone-w;mk1('belt',4,4).dir=0;return n}),1);
// a full line waits
assert.equal(await ev(()=>{const e=G[idx(C+6,C+6)];e.dir=0;const s=G[idx(C+4,C+4)];for(let i=0;i<400;i++){if(!s.it){s.it='ore';s.p=0}step(.05)}return[...'01234'].every((_,i)=>G[idx(...[[C+4,C+4],[C+5,C+4],[C+6,C+4],[C+6,C+5],[C+6,C+6]][i])].it=='ore')}),true);
// nothing is knocked through a wall, or left standing in one, and zombies set out from well clear of the base
await yard();assert.deepEqual(await ev(()=>{for(let i=-3;i<4;i++)mk1('wall',9,i);const z=addZ('walk',C+8.6,C+.5);shoveZ(z,3,0);const a=z.x<C+9,k=z.kb>0;z.dead=2;const b=mk1('wall',0,6);P.x=b.x+.5;P.z=b.z+.5;unstick(P);const o=openAt(P.x|0,P.z|0);for(let i=0;i<30;i++)mk1('wall',12+i,-8);wave(40,'horde');const d=Math.min(...gs.w.q.flatMap(q=>blds.map(b=>hyp(b.x-q[1],b.z-q[2]))));gs.w.q=[];gs.w.fight=0;return[a,k,o,d>7]}),[true,true,true,true]);
// a Bloater goes off beside any building, even with nobody about
await yard();assert.equal(await ev(()=>{const b=mk1('store',8,0);const z=addZ('bloat',C+9.8,C+.5,{goal:'fire'});P.x=C-12;P.z=C;const h=b.hp;go(4);return b.gone||b.hp<h}),true);
// a Screamer only screams with a player within 10 squares, not at buildings. It calls what's wandering nearby and a few more, and stunning it stops the scream
await yard();assert.deepEqual(await ev(()=>{P.x=C-12;P.z=C;mk1('store',8,0);const n=addZ('walk',C+30,C,{goal:'guard',hx:C+30,hz:C}),z=addZ('scream',C+13,C+.5,{goal:'fire'});z.hp=z.max=999;go(.4);const far=z.yl||0;P.x=C+5;go(.4);const t=z.tell;z.st=.4;z.tell=3;go(4);const no=n.goal;z.call=0;go(3.2);const l=[far,t,no,n.goal,zs.filter(q=>q.goal=='fire'&&!q.dead).length];for(const q of zs)q.dead=2;sweep();return l}),[0,5,'guard','fire',4]);
// beside the fire you mend it, once it's quiet
await yard();assert.deepEqual(await ev(()=>{HQ.hp=HQ.max-60;const w=res.wood;P.x=HX;P.z=HZ+2;go(6);const l=[HQ.hp>HQ.max-60,res.wood<w];HQ.hp=HQ.max;return l}),[true,true]);
// a power cell's lightning jumps on, and fire burns through armour
await yard();assert.deepEqual(await ev(()=>{P.x=C-8;P.z=C-8;const a=addZ('walk',C-7,C-8),b=addZ('walk',C-6,C-8),c=addZ('plate',C-7,C-3);for(const z of[a,b,c]){z.hp=z.max=9000}const w=P.gear.w;P.gear.w={...w,x:'cell'};hitS(a);const j=b.hp<9000;c.burn=2;c.bd=10;P.gear.w=w;go(1);const l=[j,wepStat({...w,x:'cell'}).zap>0,c.hp<=9000-5];for(const z of zs)z.dead=2;sweep();return l}),[true,true,true]);
// iron walls cost iron, and wind goes with power
assert.deepEqual(await ev(()=>{const a=B.wall.c.iron;tech.add('stone');tech.add('steelw');const b=B.wall.c.iron;tech.delete('steelw');tech.delete('stone');return[a,b,B.windmill.tab,B.boiler.tab]}),[undefined,1,'Power','Power']);
// stopping the clock: nothing moves, you can still build, and never with friends
assert.deepEqual(await ev(()=>{halt();const t=time,n=blds.length;for(let i=0;i<20;i++)if(!halted())step(.05);CMD.build('wall',C+5,C+9);const l=[halted(),time==t,blds.length-n];halt();l.push(halted());return l}),[true,true,1,false]);
await yard();
// the diary: what came, what fell and what was put back, in the save and the backup, and never sent to friends as part of gs
assert.deepEqual(await ev(()=>{const d0=diary.length;wave(5,'night');const n=gs.w.q.length;gs.w.q=[];const a=addB('wall',C-9,C+9,{con:0}),b=addB('trap',C-9,C+11,{con:0});hurtB(a,1e6);hurtB(b,1e6);addB('wall',C-9,C+9,{con:0});const w=res.stone;res.stone=0;dyTick();res.stone=w;dawnS();const l=diary[d0],k=[l.in.night==n,l.lost.night,l.back,l.down,l.short.stone,l.day==day-1,l.players];save();const o=JSON.parse(backupText()).camps.solo.dy;load(JSON.parse(memSave));return[...k,o.l.length==diary.length,Object.values(fell),JSON.stringify(gs).includes('"lost"')]}),[true,{wall:1,trap:1},1,1,.5,true,1,true,['trap'],false]);
await yard();
// no fuel here: wrecks give scrap, old saves swap theirs, and a store shows what it sends
assert.deepEqual(await ev(()=>{const n={k:'fuel',x:C+9,z:C+9,n:30,rich:1},bag=emptyBag();dig(n,bag,20);res.fuel=7;const s=res.scrap;save();load(JSON.parse(memSave));return[bag.fuel,bag.scrap>0,sum(bag)==bag.scrap,rks().includes('fuel'),res.fuel,res.scrap-s,'fuel' in gearCost(5),AGES.length>0&&Object.values(PART).some(l=>Object.values(l).some(q=>q.c.fuel))]}),[0,true,true,false,0,7,false,false]);
// wind: a mill runs three machines, and no more
await yard();
assert.deepEqual(await ev(()=>{for(let i=0;i<4;i++)mk1('sawmill',5+i,8);go(.6);const a=blds.map(b=>b.pw);mk1('windmill',6,10);go(.6);const c=blds.filter(b=>b.pw).length;tech.add('sails');go(.6);return[a,c,blds.filter(b=>b.pw).length]}),[[0,0,0,0],3,4]);
// the whole chain: trees to feller to belt to sawmill to belt to store
await yard();
r=await ev(()=>{/* the dog's finds would spoil the count */if(dog)dog.fnd=-1e9;tech.add('belts');for(const[x,z]of[[4,9],[5,9],[6,9],[4,11]])addNat(C+x,C+z,'wood');mk1('windmill',8,12);mk1('feller',5,10);mk1('sawmill',8,10);mk1('store',11,10);for(const x of[6,7,9,10])mk1('belt',x,10);const s=[res.wood,res.plank];P.x=C-8;const loud=[];go(40);const on=new Set();go(6,()=>{for(const b of blds)if(b.on)on.add(b.t)});return{pl:res.plank-s[1],w:res.wood-s[0],h:gs.w.h,trees:nat.filter(n=>n&&hyp(n.x-C-5,n.z-C-10)<3).length,on:[...on].sort()}});
assert(r.pl>10&&r.pl<19,'planks '+r.pl);assert.equal(r.w,0);assert.equal(r.trees,4);assert(r.h>2,'noise '+r.h);assert.deepEqual(r.on,['feller','sawmill','windmill']);
// a store sends out what you pick, and a harvester farms
await yard();
r=await ev(()=>{tech.add('belts');const s=mk1('store',5,5),t=mk1('furnace',8,5);mk1('belt',6,5);mk1('belt',7,5);ringDo(s,'sndore');const o=res.ore;P.x=C-8;go(12);const got=t.inq.ore,x=o-res.ore;ringDo(s,'sndore');mk1('windmill',5,12);mk1('reaper',5,10);for(const[a,c]of[[4,9],[5,9],[6,9]])mk1('farm',a,c);for(const f of blds)if(f.t=='farm')f.gr=.95;go(60);const h=blds.find(b=>b.t=='reaper').out.food;return[got,x,s.pick,h]});
assert.deepEqual(r.slice(0,3),[10,12,'']);assert(r[3]>=10,'harvested '+r[3]);
// a machine can be turned off, and then it does nothing and makes no noise. Rates show while it works
await yard();
r=await ev(()=>{const f=mk1('furnace',5,5);f.inq={ore:20};f.b=0;Object.assign(f.inq,{wood:20});go(12);const fl=JSON.parse(JSON.stringify(gs.w.fl)),bar=f.m2>=0,rate=rateOf(f),n=total(f.out);ringDo(f,'off');go(15);const i=total(f.out),h=tickMach(),off=[f.off,f.on,idle1(f),total(f.out)];ringDo(f,'off');go(15);return{fl,bar,rate,n,i,h,off,back:total(f.out)}});
assert(r.rate>0&&r.fl.iron&&r.fl.iron[0]>0&&r.fl.ore[1]>0,'rates '+JSON.stringify(r));assert.deepEqual(r.off.slice(0,3),[1,0,'Off']);assert.equal(r.off[3],r.i);assert(r.i-r.n<=1&&r.back>r.i,'off and on '+JSON.stringify(r));
// spikes can't be walked over here, belts can, and spikes hurt what attacks them
r=await ev(()=>{for(const b of[...blds])rmB(b);const t=mk1('trap',5,5),b=mk1('belt',7,5),z=addZ('walk',C+5.5,C+4.4,{goal:'fire'});const p={x:C+5.5,z:C+5.2},q={x:C+7.5,z:C+5.2};solid(p,.3);solid(q,.3);return[!!blk(t.x,t.z),!!blk(b.x,b.z),p.z<C+5,q.z==C+5.2]});assert.deepEqual(r,[true,false,true,true]);
// a few come on the first night, with a warning first. Going hungry makes you weaker, and healing by the fire eats food
r=await ev(()=>{for(const z of zs)z.dead=2;sweep();raiders=0;gs.w.q=[];day=1;night=true;time=7;gs.w.hn=5;P.x=C+20;go(2);const w=/You hear groaning/.test($('msg').textContent),q=gs.w.q.length,early=zs.filter(z=>z.goal=='fire').length;go(14);const n=zs.filter(z=>z.goal=='fire').length;for(const z of zs)z.dead=2;sweep();raiders=0;gs.w.q=[];res.food=10;hungry=0;P.hp=40;P.x=C+2.4;P.z=C;go(4);const f=res.food,h=P.hp;res.food=0;const a=pmax();hungry=2;return{w,q,early,n,f,h,hung:eat()}});
assert(r.w,'you hear them first');assert(r.q>0&&r.early==0&&r.n>0&&r.n<5,'first night '+JSON.stringify(r));assert(r.f<10&&r.h>60,'healing '+JSON.stringify(r));assert.equal(r.hung,6);await yard();await ev(()=>{hungry=0;night=false;time=20;res.food=30});
// by hand: stand beside a furnace
assert(await ev(()=>{for(const b of[...blds])rmB(b);const f=mk1('furnace',3,3),i=res.iron;P.x=C+3.5;P.z=C+4.7;go(30);return res.iron-i})>=5);
// taking a machine down gives back what was inside
assert.deepEqual(await ev(()=>{const f=blds[0];f.inq={ore:7,wood:0};f.out={iron:2};const a=[res.ore,res.iron];place('remove',f.x,f.z);return[res.ore-a[0],res.iron-a[1]]}),[7,2]);
// weapons: parts cost once, need a workbench, and change what a hit does
await yard();
r=await ev(()=>{const no=craft('axe','stick','');mk1('bench',0,4);P.z=C+3;const s=res.stone,a=craft('axe','stick',''),paid=s-res.stone,s2=[res.iron,res.stone];craft('saw','spring','rag');const s3=res.stone;craft('axe','stick','');return{no,a,paid,again:s3-res.stone,n:wepName(P.gear.w),own:P.gear.w.own.length,bad:craft('constructor','stick','')}});
assert.deepEqual(r,{no:false,a:true,paid:14,again:0,n:'Axe',own:6,bad:false});
r=await ev(()=>{craft('saw','stick','rag');draw(.02);P.x=C+8;P.z=C+8;const a=addZ('walk',C+9,C+8,{goal:'guard',hx:C+9,hz:C+8}),b=addZ('walk',C+9.3,C+8.4,{goal:'guard',hx:C+9,hz:C+8});a.hp=b.hp=200;P.cd=0;step(.02);const h=[200-a.hp,200-b.hp];go(.7);return{h,burn:a.burn>0,tool:P.tl,pole:wepStat({h:'spike',l:'pole',x:''}).far>1}});
assert.equal(Math.round(r.h[0]),30);assert.equal(Math.round(r.h[1]),18);assert(r.burn&&r.pole);assert.equal(r.tool,'wsawstickrag');
// tapping a part twice makes the weapon
r=await ev(()=>{P.x=C;P.z=C+3;sheet({k:'craft'});view.w={...wepOf(P)};XTRA.part('h','axe');const one=wepOf(P).h;XTRA.part('h','axe');const two=wepOf(P).h;open_(null);return[one,two]});assert.deepEqual(r,['saw','axe']);
// a stone thrower shoots by itself, and uses stone
await yard();
assert(await ev(()=>{mk1('windmill',7,9);const t=mk1('thrower',7,7);t.inq.stone=20;P.x=C-10;const z=addZ('walk',C+12,C+7,{goal:'fire'});go(12);return z.dead&&t.inq.stone<20}));
// noise brings an attack on the loud machine, which can be broken, and the noise starts again
await yard();
r=await ev(()=>{mk1('windmill',12,9);const s=mk1('sawmill',12,7);s.inq.wood=10;s.hp=30;gs.w.h=99.99;P.x=C-14;P.z=C-14;go(1);const h=gs.w.h,q=gs.w.q.length+zs.length,m=log.find(l=>/drawn by the noise/.test(l));let g=go(70,()=>s.gone);return{h,q,m:!!m,gone:!!s.gone,g}});
assert(r.h<5&&r.q>=2&&r.m&&r.gone,JSON.stringify(r));
// day and night turn by themselves. A horde comes on its night, and the next is set
await yard();
r=await ev(()=>{gs.w.hn=2;time=T.day-.1;const f=res.food;go(1);const n=night,q=gs.w.q.length+zs.length,nx=gs.w.hn;for(const z of zs)z.dead=2;gs.w.q=[];sweep();time=T.night-.1;const d=day;go(.3);return{n,q,nx,d:day-d,ate:f-res.food,night}});
assert(r.n&&r.q>=6&&r.nx>=6&&r.nx<=10,JSON.stringify(r));assert.deepEqual([r.d,r.ate,r.night],[1,6,false]);
// saving, even at night, brings back machines, belts, cargo and the weapon
r=await ev(()=>{night=true;time=20;tech.add('belts');mk1('store',5,5);const b=mk1('belt',6,5);b.dir=2;b.it='gear';b.p=.4;const f=mk1('furnace',9,9);f.inq={ore:3,wood:2};f.out={iron:4};P.gear.w={h:'maul',l:'pole',x:'nails',own:[]};const w=()=>JSON.stringify([N,day,night,Math.round(time),res,gs.w,wepOf(P),blds.map(b=>[b.t,b.x,b.z,b.dir,b.it,b.inq,b.out]),nat.filter(Boolean).length,seen.reduce((a,c)=>a+c,0),hillA.reduce((a,c)=>a+c,0),zones.length]);const a=w();save();const size=localStorage.getItem('holdout3-solo').length;reset();reset(getSave('solo'));const c=w();draw(.02);return{same:a==c,a,c,size}});
assert(r.same,r.a.slice(0,400)+'\n'+r.c.slice(0,400));assert(r.size<6e5,'save size '+r.size);
// back to an ordinary camp and its small map, then here again
assert.deepEqual(await ev(()=>{opts.gm='camp';reset();draw(.02);const a=[N,C,G.length,nat.filter(n=>n&&!n.g).length,hq4[0][0],aG.length];opts.gm='solo';reset();draw(.02);return[...a,N]}),[80,40,6400,0,39,6400,240]);
// losing: three lives, one life, or none lost
await yard();
r=await ev(()=>{gs.w.die='few';gs.w.lives=3;const m=pmax();P.bag.wood=9;hurtP(P,1e4);const a=[gs.w.lives,over,P.out>0,piles.length,pmax()<m];go(9);const up=P.hp>0&&!(P.out>0);HQ.hp=1;hurtB(HQ,5);const b=[gs.w.lives,over,HQ.hp>100];hurtP(P,1e4);return{a,up,b,end:[over,$('eh').textContent.startsWith('You held out'),getSave('solo'),opts.sbest>=2]}});
assert.deepEqual(r,{a:[2,false,true,1,true],up:true,b:[1,false,true],end:[true,true,null,true]});
r=await ev(()=>{reset();gs.w.die='one';hurtP(P,1e4);const a=over;reset();gs.w.die='bed';for(let i=0;i<5;i++){P.out=0;hurtP(P,1e4)}return[a,over]});assert.deepEqual(r,[true,false]);
// with a friend still up, going down costs nothing
assert.deepEqual(await ev(()=>{gs.w.die='one';P.out=0;const q=newPl(PCOL[1],C);pls.push(q);hurtP(P,1e4);const a=over;hurtP(q,1e4);const c=over;over=false;pls.pop();S.remove(q.g);return[a,c]}),[false,true]);
// half of what a fallen building cost is left on the ground, on one heap for neighbours, and walking over it puts it in stock. Taking one down leaves nothing
await yard();assert.deepEqual(await ev(()=>{over=false;for(const p of[...piles])S.remove(p.g);piles.length=0;gs.w.sv=0;P.x=C-8;P.z=C-8;const kill=b=>hurtB(b,1e5);kill(mk1('belt',9,9));const a=piles.length;kill(mk1('steelworks',5,5));kill(mk1('store',6,5));kill(mk1('store',12,5));place('remove',mk1('store',9,-5).x,C-5);const c=[piles.length,gs.w.sv];
 const w={};for(const t of['steelworks','store'])for(const k in B[t].c)w[k]=(w[k]||0)+(B[t].c[k]>>1);const same=Object.keys(w).every(k=>piles[0].s[k]==w[k]);save();reset(getSave('solo'));say('Something for the log to show later on.');const kept=piles.length;const was={...res};P.x=C+5.5;P.z=C+6.3;go(.2);return[a,...c,same,kept,piles.length,Object.keys(w).every(k=>res[k]-was[k]==w[k])]}),[0,2,1,true,2,1,true]);
// every screen draws, and the ring opens on everything
await yard();await ev(()=>{over=false;open_(null);for(const[i,t]of Object.keys(MACH).entries())mk1(t,5+i%4*2,5+(i>>2)*2);go(1);for(const b of[HQ,...blds]){openRing({b});closeRing()}for(const m of[null,'Basics','Gather','Make','Defence','Food']){openRing({s:[C-6,C-6],tab:m});closeRing()}});
for(const k of['ages','craft','danger','you','use','menu','help','log'])assert((await ev(k=>{sheet({k});return $('sbody').textContent.length},k))>20,k);
await ev(()=>sheet({k:'tech'}));assert.equal(await p.textContent('#sh'),'Learn');await p.click('[data-a="x:age:5"]');assert.match(await p.textContent('#sbody'),/Backup battery/);assert(await p.locator('#sbody .main').isDisabled());
// building a belt by dragging a real pointer
await ev(()=>{open_(null);tech.add('belts');for(const b of[...blds])rmB(b);P.vx=P.x;P.vz=P.z;zoom=1;for(let i=0;i<80;i++)draw(.05);setMode('belt')});
const at=(x,z)=>ev(([x,z])=>scr(C+x+.5,0,C+z+.5),[x,z]);const[a,q]=[await at(-5,5),await at(-1,5)];await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move((a[0]+q[0])/2,a[1]);await p.mouse.move(q[0],q[1]);await p.mouse.up();
assert.deepEqual(await ev(()=>{setMode(null);return blds.filter(b=>b.t=='belt').map(b=>[b.x-C,b.z-C,b.dir])}),[-5,-4,-3,-2,-1].map(x=>[x,5,0]));
// speed with a big factory and a horde
const ms=await ev(()=>{for(let z=-30;z<30;z+=3)for(let x=8;x<33;x++)if(!G[idx(C+x,C+z)]){for(const n of[nat[idx(C+x,C+z)]])if(n)rmNat(n);const b=mk1(x%8?'belt':'store',x,z);if(b.t=='belt')b.it='wood'}for(let i=0;i<60;i++)addZ('walk',C-25+i%10,C-20+(i/10|0),{goal:'fire'});let t=performance.now();for(let i=0;i<100;i++)step(.016);return(performance.now()-t)/100});console.log('a step takes',ms.toFixed(1),'ms with',await ev(()=>blds.length),'buildings');assert(ms<14,'slow: '+ms);
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
