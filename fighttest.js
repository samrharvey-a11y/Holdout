// Swinging, dodging, and zombies that rear back first: node fighttest.js
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);
await ev(()=>{window.requestAnimationFrame=()=>0;Object.assign(opts,{gm:'solo',tips:false,pop:false});window.go=s=>{for(let i=0;i<s*20;i++)step(.05)};
 window.yard=()=>{if(P.ch!=null)P.ch=null;closeRing();for(const z of zs)S.remove(z.g);zs.length=0;for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<30)rmNat(n);for(const q of[...blds])rmB(q);reveal(C,C,40);day=2;night=false;time=5;wx='clear';hungry=0;Object.assign(gs.w||{},{rt:1e9,hn:99,h:0,q:[]});Object.assign(P,{x:C+15,z:C+15,cd:9e9,hp:100,out:0,ch:null,open:0,safe:0,dcd:0,hcd:0,rt:0});inp.x=inp.z=0};
 window.zed=(k,x,z=0)=>{const q=addZ(k,P.x+x,P.z+z,{goal:'guard',hx:P.x+x,hz:P.z+z});q.sp=0;q.hp=q.max=5000;return q};reset();open_(null)});
// a zombie rears back before it hits, and still hits once a second
assert.deepEqual(await ev(()=>{yard();const z=zed('walk',.8);z.dmg=2;step(.05);const a=[z.tell,P.hp];go(.3);const mid=P.hp;go(.25);const hit=P.hp<100;P.hp=100;const h=P.hp;go(10);return[a,mid,hit,Math.round((h-P.hp)/z.dmg/FT.hurt)]}),[[1,100],100,true,10]);
// step away in time and it misses. A dodge does the same, and makes the next swing a full one
assert.deepEqual(await ev(()=>{yard();const z=zed('walk',.8);step(.05);P.x-=1.5;go(.6);const away=[P.hp,z.tell];yard();zed('walk',.8);go(.3);const did=dodgeDo(),again=dodgeDo();P.cd=9e9;go(.25);return{away,did,again:!!again,hp:P.hp,open:P.open>tt,said:pops.some(q=>/Dodged/.test(q.t))}}),{away:[100,0],did:1,again:false,hp:100,open:true,said:true});
// a big one slams everyone around it, and marks where
assert.deepEqual(await ev(()=>{yard();const z=zed('brute',.9);step(.05);const t=z.tell;go(.5);for(let i=0;i<4;i++)draw(.05);const safe=P.hp==100;go(.5);const hit=P.hp<100;yard();const y=zed('brute',.9);step(.05);P.x-=slamR(y);go(1);return[t,safe,hit,P.hp]}),[2,true,true,100]);
// a full swing hits all of those in front, not behind, stuns them, shoves them and goes through armour. A short one does nothing
let r=await ev(()=>{yard();const l=[zed('plate',1),zed('walk',1.4,.6),zed('walk',1.4,-.6)],bk=zed('walk',-1.9),far=zed('walk',4),d=pDmg('weapon');swingDo(1);go(.1);swingDo(0);const early=5000-l[0].hp;P.hcd=0;swingDo(1);go(.8);const n=swingDo(0);return{early,n,by:l.map(z=>+((5000-z.hp)/d).toFixed(1)),stun:l.map(z=>z.tell),shoved:l[0].x-P.x>1.5,rest:[bk.hp,far.hp],wait:swingDo(1)}});
assert.deepEqual(r,{early:0,n:3,by:[2.6,2.6,2.6],stun:[3,3,3],shoved:true,rest:[5000,5000],wait:undefined});
// stunned ones don't hit, bosses can't be stunned, and you walk slower and stop hitting while you charge
r=await ev(()=>{yard();const z=zed('walk',.8),w=zed('boss',1.2);w.dmg=0;swingDo(1);go(.8);P.hp=100;swingDo(0);const s=[z.st>0,w.tell!=3&&w.hp<5000];w.dead=2;sweep();go(.5);const hp=P.hp;yard();const v=()=>{const x=P.x;inp.x=1;go(1);inp.x=0;return P.x-x};const a=v();swingDo(1);const c=v()/a;yard();const q=zed('walk',1.5);P.cd=0;swingDo(1);go(1);const held=q.hp;P.ch=null;go(.5);return{s,hp,c:+c.toFixed(2),held,then:q.hp<5000}});
assert.deepEqual(r,{s:[true,true],hp:100,c:.55,held:5000,then:true});
// a nest can be swung at. Rolling can't take you through a wall. Being down stops everything
r=await ev(()=>{yard();const q=zones.find(q=>q.k=='nest');P.x=q.x+2;P.z=q.z;const h=q.hp;swingDo(1);tt+=1;swingDo(0);const nest=q.hp<h;yard();for(let i=-3;i<4;i++)addB('wall',(P.x|0)+2,(P.z|0)+i);zed('walk',-3);fightUI();const x=P.x;inp.x=1;dodge();const roll=P.rt>0;go(.5);inp.x=0;const wall=P.x<(x|0)+2&&P.x>x;yard();P.hp=1;hurtP(P,99);return{nest,roll,wall,out:P.out>0,no:[dodgeDo(),swingDo(1)]}});
assert.deepEqual(r,{nest:true,roll:true,wall:true,out:true,no:[undefined,undefined]});
// survivors in an ordinary camp still take what they used to
assert.deepEqual(await ev(()=>{opts.gm='camp';reset();yard();P.x=C;const q=recruit();q.hp=1e4;const a=q.hp;q.x=C+15;q.z=C+15;const z=addZ('walk',C+15.8,C+15,{goal:'guard',hx:C+15,hz:C+15});for(let i=0;i<200;i++){q.x=C+15;q.z=C+15;z.x=C+15.8;z.z=C+15;z.hp=1e6;z.st=0;stepZ(.05);tt+=.05}opts.gm='solo';return Math.round((a-q.hp)/z.dmg)}),10);
// the buttons show up only when something's near, work by touch, and the keys work too
await ev(()=>{reset();open_(null);yard();fightUI()});assert(!await p.locator('#fight').isVisible());await ev(()=>{zed('walk',1.6);fightUI();draw(.05)});assert(await p.locator('#fight').isVisible());
const s=await p.locator('#bSwing').boundingBox(),d=await p.locator('#dock').boundingBox();assert(s.width>=60&&s.y+s.height<=d.y+2&&s.x+s.width<=390);
await p.mouse.move(s.x+30,s.y+30);await p.mouse.down();assert(await ev(()=>P.ch!=null));await ev(()=>{go(.8);fightUI()});assert(await ev(()=>$('bSwing').classList.contains('full')));await p.mouse.up();assert(await ev(()=>P.ch==null&&zs[0].hp<5000));
await ev(()=>{P.hcd=0});await p.keyboard.down('e');assert(await ev(()=>P.ch!=null));await ev(()=>{tt+=1});await p.keyboard.up('e');assert(await ev(()=>P.ch==null));await p.keyboard.press(' ');assert(await ev(()=>P.rt>0&&P.safe>tt));
await ev(()=>{P.rt=0;P.dcd=0});await p.locator('#bDodge').tap();assert(await ev(()=>P.rt>0));
// opening a menu lets go of a swing, and the buttons go away
await ev(()=>{P.hcd=0;charge(1);sheet({k:'you'});fightUI()});assert(await ev(()=>P.ch==null&&!fightOn));await ev(()=>{open_(null);for(let i=0;i<10;i++){step(.05);draw(.05)}});
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
