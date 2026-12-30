// The solo world's dead city, electric age, late hordes and quick builds: node electrictest.js
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);await ev(()=>{window.requestAnimationFrame=()=>0;Object.assign(opts,{gm:'solo',tips:false,pop:false})});
// every world has substations you can walk to, the nearest not too far, with ruins around and clear roads
let r=await ev(()=>{const out=[];for(let i=0;i<8;i++){reset();const t=zones.filter(q=>q.k=='city'),d=Math.min(...t.map(q=>hyp(q.x-C,q.z-C)));const F=new Float32Array(N*N);field(F,hq4.map(([x,z])=>idx(x,z)));out.push([t.length>2,d<80,t.every(q=>F[idx(q.x,q.z)]<1e8&&hillAt(q.x,q.z,3)&&nat.filter(n=>n&&n.k=='copper'&&hyp(n.x-q.x,n.z-q.z)<6).length>2),nat.filter(n=>n&&n.k=='tower').length>40,nat.every(n=>!n||n.k!='tower'&&n.k!='ruin'||!isRoad(n.x,n.z)||!hillAt(n.x,n.z,3)),zones.some(q=>q.k=='tar')].map(Number).join(''))}return out});
assert.deepEqual([...new Set(r)],['111111']);
// a world from before the city gets one, and nothing seen or built is touched
r=await ev(()=>{reset();open_(null);const a=gs.w.a-2.1,x=C+Math.cos(a)*58|0,z=C+Math.sin(a)*58|0;delete gs.w.c;for(const q of[...zones])if(q.k=='city'){S.remove(q.g);zones.splice(zones.indexOf(q),1)}for(const n of nat)if(n&&['copper','tower','ruin'].includes(n.k))rmNat(n);landMap();reveal(x,z,12);for(let i=-3;i<4;i++){const n=nat[idx(x+i,z)];if(n)rmNat(n);addB('wall',x+i,z)}for(const k of['wind','steam'])tech.add(k);
 save();const d=getSave('solo');delete d.res.copper;const seenN=nat.filter(n=>n&&seen[idx(n.x,n.z)]).length;reset(d);const n1=zones.length;save();reset(getSave('solo'));return{cu:res.copper,walls:blds.length,same:nat.filter(n=>n&&seen[idx(n.x,n.z)]).length==seenN,city:zones.filter(q=>q.k=='city').length>1,once:zones.length==n1,mark:gs.at&&gs.at.l}});
assert.deepEqual(r,{cu:0,walls:7,same:true,city:true,once:true,mark:'Dead city '});
const yard=()=>ev(()=>{closeRing();zs.forEach(z=>S.remove(z.g));zs.length=0;for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<34)rmNat(n);for(const b of[...blds])rmB(b);reveal(C,C,40);for(const k of rks())res[k]=300;tech.clear();for(const k of['belts','wind','steam','electric'])tech.add(k);Object.assign(gs.w,{rt:1e9,hn:99,h:0,q:[],fight:0,hz:0});day=2;wx='clear';night=false;time=5;P.x=C-8;P.z=C-8;P.cd=0;P.out=0;P.hp=100;hungry=0;raiders=0;
 window.go=s=>{for(let i=0;i<s*20;i++)step(.05)};window.mk1=(t,x,z,d)=>{const q=addB(t,C+x,C+z);if(d!=null)q.dir=d;return q}});
// pylons carry power from a generator to machines far away. Cut the line and they stop. It burns oil only while it's needed
await yard();r=await ev(()=>{const d=mk1('dynamo',5,5);d.inq.oil=5;go(2);const idle=d.inq.oil;const ps=[14,24].map(x=>mk1('pylon',x,5)),s=mk1('sawmill',29,5);s.inq.wood=10;go(3);const on=[s.pw,d.on,s.out.plank>0,ps[1].grid,d.inq.oil<5];rmB(ps[0]);go(1);const cut=[s.pw,s.idle,ps[1].grid];mk1('pylon',14,5);go(1);d.off=1;go(1);return{idle,on,cut,off:s.pw}});
assert.deepEqual(r,{idle:5,on:[1,1,true,'1/18',true],cut:[0,'No power','0/0'],off:0});
// panels work by day only, are used before oil, and make no noise. Too many machines and some go without
r=await ev(()=>{for(const b of[...blds])rmB(b);const s=mk1('solar',5,5),d=mk1('dynamo',7,5);d.inq.oil=9;for(let i=0;i<4;i++){const m=mk1('sawmill',4+i,8);m.inq.wood=10}go(1);const day1=[s.use,d.use];night=true;time=20;gs.w.hn=99;go(1);const n=[s.use,d.use];night=false;time=5;for(let i=0;i<20;i++)mk1('pump',1+i%7,10+(i/7|0));go(1);const pw=blds.filter(b=>b.pw).length;rmB(d);go(1);return{day1,n,pw,left:blds.filter(b=>b.pw).length}});
assert.deepEqual(r,{day1:[4,0],n:[0,4],pw:22,left:4});
// copper to circuits, by machine
await yard();r=await ev(()=>{const d=mk1('dynamo',5,8);d.inq.oil=9;for(let i=0;i<4;i++)addNat(C+2,C+3+i,'copper',50,1);const s=mk1('salvager',4,5);mk1('belt',5,5,0);const a=mk1('assembler',6,5);a.inq.gear=9;mk1('belt',7,5,0);mk1('store',8,5);const c=res.circuit;go(30);return res.circuit-c});assert(r>=5&&r<=8,'circuits '+r);
// copper by hand, and unloading it
assert(await ev(()=>{for(const b of[...blds])rmB(b);addNat(C+5,C+15,'copper',20,1);P.x=C+5.5;P.z=C+16.6;const c=res.copper;go(5);const got=P.bag.copper;P.x=C+.5;P.z=C+2;go(2);return got>3&&res.copper>=c+got}));
// armour takes the sting out of small hits, but not lightning, which jumps between them
await yard();r=await ev(()=>{const a=addZ('plate',C+30,C),h=a.hp;hurtZ(a,17);const small=h-a.hp;hurtZ(a,42);const big=h-small-a.hp;a.dead=2;sweep();const d=mk1('dynamo',5,8);d.inq.oil=9;mk1('tesla',5,5);const l=[0,1,2,3,4,5].map(i=>{const z=addZ('plate',C+12+i*.8,C+5.5,{goal:'guard',hx:C+13,hz:C+5});z.hp=z.max=900;return z});go(1);return{small,big,hit:l.filter(z=>z.hp<900).length,by:900-Math.min(...l.map(z=>z.hp))}});
assert.deepEqual([r.small,r.big],[5,30]);assert(r.hit==4&&r.by%32==0,JSON.stringify(r));
// a drone mends and reloads, from your stores
await yard();r=await ev(()=>{const d=mk1('dynamo',5,8);d.inq.oil=9;mk1('drone',5,5);const w=mk1('wall',10,5),g=mk1('thrower',9,9),far=mk1('wall',5,-12);w.hp=20;far.hp=20;const s=res.stone;go(6);return[w.hp>60,g.inq.stone>=10,s-res.stone>=10,far.hp]});assert.deepEqual(r,[true,true,true,20]);
// silencers, and turning noisy machines off leaves the power on
assert.deepEqual(await ev(()=>{const a=tickMach();tech.add('quiet');const q=tickMach()/a;hush(1);const o=blds.filter(b=>b.off).map(b=>b.t);hush(0);return[+q.toFixed(2),o]}),[.6,['drone']]);
// belts carry you along if you walk their way
await yard();r=await ev(()=>{const run=(x,z,n)=>{P.x=C+x;P.z=C+z;inp.x=1;inp.z=0;go(1);inp.x=0;return P.x-C-x};const plain=run(0,12.5);for(let x=0;x<18;x++)mk1('belt',x,14,0);const on=run(.5,14.5);for(const b of blds)b.dir=2;const back=run(.5,14.5);return[on-plain>1.8,Math.abs(back-plain)<.1]});assert.deepEqual(r,[true,true]);
// a staircase of belts carries you smoothly along the diagonal, both ways, with another running the opposite way right beside it. Walking just off a belt still counts, and a square away doesn't
await yard();r=await ev(()=>{const run=(x,z,ix,iz)=>{P.x=C+x;P.z=C+z;inp.x=ix;inp.z=iz;go(1.5);inp.x=inp.z=0;return[hyp(P.x-C-x,P.z-C-z),Math.abs((P.x-C-x)*iz-(P.z-C-z)*ix)]},a=run(2.5,-9,1,1)[0],s=run(2.5,-9,1,0)[0];
 for(let i=0;i<14;i++){mk1('belt',i,i,0);mk1('belt',i+1,i,1);/* the other way */mk1('belt',i+3,i,2);mk1('belt',i+2,i,3)}const d=run(1.2,.8,1,1),u=run(15.4,12.6,-1,-1),e=run(1.9,.9,1,1);for(const b of[...blds])rmB(b);for(let i=0;i<18;i++)mk1('belt',i,14,0);
 return[d,u,e].map(q=>[q[0]-a>2.7,q[1]<.4]).concat([[run(.5,13.7,1,0)[0]-s>2.7,run(.5,12.9,1,0)[0]-s<.1]])});assert.deepEqual(r,[[true,true],[true,true],[true,true],[true,true]]);
// the night after a horde is quiet, a second attack each night starts on night 8, and friends make them a bit bigger
await yard();r=await ev(()=>{const w=gs.w,n=[],nt=d=>{day=d;night=true;time=7.95;w.q=[];w.rt=1e9;w.h=0;let c=0;const wv=()=>{if(w.q.length){c++;w.q=[]}};for(const t of[7.95,31.95]){time=t;step(.1);wv()}return c};gs.ease=1;w.hn=99;w.lh=11;const q=[nt(7),nt(8),nt(12),nt(13)];w.lh=undefined;q.push(nt(12));night=false;return q});assert.deepEqual(r,[1,2,0,2,2]);
// late hordes are bigger, tougher and armoured, and beating one pays once
await yard();r=await ev(()=>{const early=(day=5,hordeN()),h5=addZ('walk',C+30,C).max;day=25;gs.w.hz=4;const late=hordeN(),h25=addZ('walk',C+30,C).max/T.zHp(hard1());for(const z of zs)z.dead=2;sweep();wave(hordeB(),'horde');const k=gs.w.q.map(q=>q[0]),n=k.length;gs.w.q=gs.w.q.slice(0,2);go(20);const c=res.circuit;for(const z of zs)z.dead=2;sweep();go(1);const got=res.circuit-c;go(2);return{early,late,tough:h25>1.4,plate:k.includes('plate'),boss:k.filter(x=>BOSS.includes(x)).length,got,again:res.circuit-c-got}});
assert(r.early<25&&r.late>55&&r.tough&&r.plate&&r.boss==2&&r.got==18&&r.again==0,JSON.stringify(r));
const tap=async s=>{await p.waitForTimeout(200);const q=await p.locator(s).boundingBox();assert(q,s+' is missing. There is '+await ring());await p.mouse.click(q.x+q.width/2,q.y+20)};
// the build panel: tap open ground, one tap to build. Holding one only shows what it does. A phone shows one kind at a time, and opens on the last one
const ring=()=>ev(()=>[...rEl.querySelectorAll('[data-a]')].map(q=>q.dataset.a));await yard();await ev(()=>{P.x=P.vx=cx.x=C;P.z=P.vz=cx.z=C+3;draw(.05);openRing({s:[C+3,C+5]});for(let i=0;i<20;i++)draw(.05)});assert(await ev(()=>rEl.classList.contains('tray')));
const hold=async s=>{const q=await p.locator(s).boundingBox();await p.locator(s).dispatchEvent('pointerdown',{pointerType:'touch',clientX:q.x+20,clientY:q.y+20});await p.waitForTimeout(550);await p.locator(s).dispatchEvent('pointerup',{pointerType:'touch'});await p.locator(s).dispatchEvent('click');await p.waitForTimeout(80)};
if(await ev(()=>!wideB()))await tap('#ring [data-a=inPower]');await hold('#ring [data-a=putpylon]');assert.deepEqual(await ev(()=>[blds.length,rEl.querySelector('.rc').textContent.includes(B.pylon.d)]),[0,true]);
await tap('#ring [data-a=putpylon]');assert.deepEqual(await ev(()=>blds.map(b=>b.t+(b.x-C)+(b.z-C))),['pylon35']);
await ev(()=>{setMode(null);openRing({s:[C+3,C+7]})});assert(await p.locator('#ring [data-a=putpylon]').count());await ev(()=>closeRing());
// screens and drawing
await ev(()=>{for(const b of[...blds])rmB(b);for(const k of['solar','tesla','drone','assembler'])tech.add(k);['dynamo','pylon','solar','salvager','assembler','tesla','drone'].forEach((t,i)=>mk1(t,2+i%4*2,4+(i>>2)*2));go(1);for(const b of blds){openRing({b});closeRing()}for(let i=0;i<20;i++)draw(.05);sheet({k:'ages'})});assert.match(await p.textContent('#sbody'),/High voltage/);assert(await ev(()=>!!wireM));
// the map draws the city once you've seen it
await ev(()=>{reveal(C,C,118);miniBase=0;const c=document.createElement('canvas');c.width=c.height=240;drawMap(c.getContext('2d'),240,1)});
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
