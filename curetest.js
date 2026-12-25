// The solo world's cure machine, its five nights and the ending: node curetest.js
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);await ev(()=>{window.requestAnimationFrame=()=>0;Object.assign(opts,{gm:'solo',tips:false,pop:false})});
const yard=()=>ev(()=>{closeRing();for(const z of zs)z.dead=2;sweep();for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<34)rmNat(n);for(const b of[...blds])rmB(b);reveal(C,C,40);for(const k of rks())res[k]=300;tech.clear();for(const k of['belts','wind','steam','electric','lab','cage','darter','cure','vaccine','stone','steelw'])tech.add(k);Object.assign(gs.w,{rt:1e9,hn:99,h:0,q:[],fight:0,hz:0,cured:0,nt:[],cp:0,cn:0,done:0,wt:0,warn:null});day=2;wx='clear';night=false;time=5;P.x=C-8;P.z=C-8;P.cd=0;P.out=0;P.hp=100;hungry=0;raiders=0;P.gear.w=PW();
 window.go=s=>{for(let i=0;i<s*20;i++)step(.05)};window.mk1=(t,x,z,d)=>{const q=addB(t,C+x,C+z);if(d!=null)q.dir=d;return q};window.zed=(k,x,z)=>{const q=addZ(k,C+x,C+z);q.hp=q.max=9000;return q}});
// it goes near the fire, there's only ever one, and it does nothing by day
await ev(()=>{reset();open_(null)});await yard();let r=await ev(()=>{const far=whyNot('cure',C+14,C),ok=whyNot('cure',C+5,C+1),a=mk1('cure',5,1),two=whyNot('cure',C-5,C+1);for(const[x,z]of[[8,5],[9,3]]){const d=mk1('dynamo',x,z);d.inq.oil=9}a.inq.serum=40;go(2);return[far,ok,two,a.idle,gs.w.cp,gs.w.q.length,a.inq.serum]});
assert.deepEqual(r,['Build it closer to the fire','','One is enough','Ready. It starts when it gets dark',0,0,40]);
// at night it works, eats serum and calls one horde from all sides, and only the one
r=await ev(()=>{day=30;const b=cureB();night=true;time=9;go(1);const w=gs.w.q.length,s=new Set(gs.w.q.map(q=>Math.round(Math.atan2(q[2]-C,q[1]-C)/1.5708+4)%4)).size;gs.w.q=[];gs.w.fight=0;go(20);return[b.on,w>20,s,gs.w.q.length,+gs.w.cp.toFixed(1),b.inq.serum]});
assert.deepEqual([...r.slice(0,4)],[1,true,4,0]);assert(r[4]>=.4&&r[4]<=.5&&r[5]>=29&&r[5]<=31,JSON.stringify(r));
// with no power it stops and loses nothing. A battery keeps it going for a while
r=await ev(()=>{const b=cureB(),d=blds.filter(b=>b.t=='dynamo');for(const q of d)q.off=1;go(1);const p=gs.w.cp;go(3);const stop=[b.idle,gs.w.cp==p,b.stop];for(const q of d)q.off=0;tech.add('battery');gs.w.cp=.1;const clr=()=>{gs.w.q=[];for(const z of zs)z.dead=2;sweep()};clr();go(1);for(const q of d)q.off=1;time=10;const p2=gs.w.cp;go(10);const runs=gs.w.cp>p2+.15;time=33;go(24);clr();const flat=b.idle;for(const q of d)q.off=0;go(1);return[...stop,runs,flat,b.idle]});assert.deepEqual(r,['No power',true,1,true,'No power','']);
// a night's work is all it does in one night
r=await ev(()=>{const b=cureB();gs.w.cp=1.98;gs.w.ct=2;time=33;go(3);const a=[gs.w.cp,b.idle,!!b.stop];day++;go(1);return[...a,gs.w.cp>2]});assert.deepEqual(r,[2,'Done for tonight',false,true]);
// losing it costs the night in progress. The casing doubles its health
r=await ev(()=>{const b=cureB(),h=maxHp(b);tech.add('casing');const c=maxHp(b)/h;gs.w.cp=2.7;hurtB(b,1e5);return[c,gs.w.cp,!cureB(),whyNot('cure',C+5,C+1)]});assert.deepEqual(r,[2,2,true,'']);
// people you cured come back to help on those nights, and hurt what comes near
r=await ev(()=>{tech.add('volun');gs.w.cured=12;gs.w.cn=0;for(const z of zs)z.dead=2;sweep();const no=VOLN();gs.w.cn=day;time=5;const z=zed('walk',9,.5);go(4);draw(.05);const l=[no,VOLN(),z.hp<9000,VOLS.length];z.dead=2;night=false;draw(.05);return[...l,VOLS.length]});assert.deepEqual(r,[0,4,true,4,0]);
// the progress is saved with the world
r=await ev(()=>{tech.add('volun');save();const d=getSave('solo');reset(d);open_(null);return[gs.w.cp,age(),has('volun')]});assert.deepEqual(r,[2,5,true]);
// five nights and it's done: ordinary ones are cured, big ones fall, and you win. Carry on and attacks are half the size
await yard();r=await ev(()=>{day=40;kills=7;const b=mk1('cure',5,1);const d=mk1('dynamo',8,5);d.inq.oil=9;b.inq.serum=40;gs.w.cp=4.97;gs.w.ct=5;gs.w.cn=day;night=true;time=5;go(.5);zed('walk',12,0);zed('brute',-12,0);go(2);const a=[gs.w.done,gs.w.cured,zs.length,over,b.idle];for(let i=0;i<120&&!over;i++){step(.05);draw(.05)}return[...a,over,won,$('eh').textContent,$('endless').style.display]});assert.deepEqual(r,[40,1,0,false,'Finished',true,true,'The cure','']);
assert.match(await p.textContent('#et'),/day 40 .*1 person back.* 7 you killed/);await ev(()=>open_('pEnd'));await p.click('#endless');
r=await ev(()=>{gs.w.q=[];wave(40,'horde');const a=gs.w.q.length;gs.w.q=[];gs.w.done=0;wave(40,'horde');const b=gs.w.q.length;gs.w.q=[];gs.w.done=40;save();reset(getSave('solo'));return[over,+(a/b).toFixed(1),gs.w.done,cureB().inq.serum>0]});assert.deepEqual(r,[false,.5,40,true]);
// a store and a belt can go right beside it and keep it fed
await yard();assert.deepEqual(await ev(()=>{day=2;over=false;mk1('cure',5,1);const no=[whyNot('belt',C+4,C+1),whyNot('store',C+4,C+2)];mk1('dynamo',8,5).inq.oil=9;mk1('belt',4,1).dir=0;mk1('store',3,1).pick='serum';go(20);return[no,cureB().inq.serum>3,res.serum<297]}),[['',''],true,true]);
// screens, with it running and with it done
for(const d of[0,40])assert(await ev(d=>{gs.w.done=d;open_(null);night=true;openRing({b:cureB()});for(let i=0;i<5;i++)draw(.05);closeRing();sheet({k:'danger'});return /cure machine|finished the cure/.test($('sbody').textContent)},d));await ev(()=>sheet({k:'ages'}));assert.match(await p.textContent('#sbody'),/Call for help/);
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
