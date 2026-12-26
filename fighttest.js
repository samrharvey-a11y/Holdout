// Swinging, dodging, and zombies that rear back first: node fighttest.js
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);
await ev(()=>{window.requestAnimationFrame=()=>0;Object.assign(opts,{gm:'solo',tips:false,pop:false});window.go=s=>{for(let i=0;i<s*20;i++)step(.05)};
 window.yard=()=>{if(P.ch!=null)P.ch=null;closeRing();for(const z of zs)S.remove(z.g);zs.length=0;for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<30)rmNat(n);for(const q of[...blds])rmB(q);reveal(C,C,40);day=2;night=false;time=5;wx='clear';hungry=0;Object.assign(gs.w||{},{rt:1e9,hn:99,h:0,q:[]});Object.assign(P,{x:C+15,z:C+15,cd:9e9,hp:100,out:0,ch:null,open:0,safe:0,dcd:0,hcd:0,rt:0});inp.x=inp.z=0};
 window.zed=(k,x,z=0)=>{const q=addZ(k,P.x+x,P.z+z,{goal:'guard',hx:P.x+x,hz:P.z+z});q.sp=0;q.hp=q.max=5000;return q};reset();open_(null)});
// any zombie that reaches you hurts at once and keeps hurting, and survivors too. Not a wolf, a stunned one, one out of reach, or while you dodge
assert.deepEqual(await ev(()=>{const t=(k,x,f)=>{yard();const z=zed(k,x);z.dmg=4;f&&f(z);step(.05);return+(100-P.hp).toFixed(1)};yard();const z=zed('walk',.8);z.dmg=4;let n=0,h=P.hp;const hp=()=>{z.wu=9;z.vt=null;step(.05);if(P.hp<h)n++;h=P.hp};for(let i=0;i<80;i++)hp();return{walk:t('walk',.8),brute:t('brute',.8),spit:t('spit',.8),wolf:t('wolf',.8),far:t('walk',1.6),stun:t('walk',.8,z=>z.st=1),dodge:t('walk',.8,()=>P.safe=tt+1),n}}),{walk:1.8,brute:1.8,spit:1.8,wolf:0,far:0,stun:0,dodge:0,n:5});
// the rest is about the hit after it rears back, so touching is off
await ev(()=>{FT.touch=0});
// a zombie rears back before it hits, and still hits once a second
assert.deepEqual(await ev(()=>{yard();const z=zed('walk',.8);z.dmg=2;step(.05);const a=[z.tell,P.hp];go(.45);const mid=P.hp;go(.25);const hit=P.hp<100;P.hp=100;const h=P.hp;go(10);return[a,mid,hit,Math.round((h-P.hp)/z.dmg/FT.hurt)]}),[[1,100],100,true,10]);
// step away in time and it misses. A dodge does the same, and makes the next swing a full one
assert.deepEqual(await ev(()=>{yard();const z=zed('walk',.8);step(.05);P.x-=1.5;go(.7);const away=[P.hp,z.tell];yard();zed('walk',.8);go(.4);const did=dodgeDo(),again=dodgeDo();P.cd=9e9;go(.25);return{away,did,again:!!again,hp:P.hp,open:P.open>tt,said:pops.some(q=>/Dodged/.test(q.t))}}),{away:[100,0],did:1,again:false,hp:100,open:true,said:true});
// a big one slams everyone around it, and marks where
assert.deepEqual(await ev(()=>{yard();const z=zed('brute',.9);step(.05);const t=z.tell;go(.5);for(let i=0;i<4;i++)draw(.05);const safe=P.hp==100;go(.6);const hit=P.hp<100;yard();const y=zed('brute',.9);step(.05);P.x-=slamR(y);go(1.1);return[t,safe,hit,P.hp]}),[2,true,true,100]);
// a full swing hits all of those in front, not behind, stuns them, shoves them and goes through armour. A short one does nothing
let r=await ev(()=>{yard();const l=[zed('plate',1),zed('walk',1.4,.6),zed('walk',1.4,-.6)],bk=zed('walk',-1.9),far=zed('walk',4),d=pDmg('weapon');swingDo(1);go(.1);swingDo(0);const early=5000-l[0].hp;P.hcd=0;swingDo(1);go(.8);const n=swingDo(0);return{early,n,by:l.map(z=>+((5000-z.hp)/d).toFixed(1)),stun:l.map(z=>z.tell),shoved:l[0].x-P.x>1.5,rest:[bk.hp,far.hp],wait:swingDo(1)}});
assert.deepEqual(r,{early:0,n:3,by:[1.8,1.8,1.8],stun:[3,3,3],shoved:true,rest:[5000,5000],wait:undefined});
// in a crowd, only the nearest three take all of it
assert.deepEqual(await ev(()=>{yard();const l=[0,1,2,3,4].map(i=>zed('walk',.9+i*.15,(i-2)*.35)),d=pDmg('weapon');swingDo(1);go(.8);swingDo(0);return l.map(z=>+((5000-z.hp)/d).toFixed(1)).sort()}),[.9,.9,1.8,1.8,1.8]);
// stunned ones don't hit, bosses can't be stunned, and you walk slower and stop hitting while you charge
r=await ev(()=>{yard();const z=zed('walk',.8),w=zed('boss',1.2);w.dmg=0;swingDo(1);go(.8);P.hp=100;swingDo(0);const s=[z.st>0,w.tell!=3&&w.hp<5000];w.dead=2;sweep();go(.5);const hp=P.hp;yard();const v=()=>{const x=P.x;inp.x=1;go(1);inp.x=0;return P.x-x};const a=v();swingDo(1);const c=v()/a;yard();const q=zed('walk',1.5);P.cd=0;swingDo(1);go(1);const held=q.hp;P.ch=null;go(.5);return{s,hp,c:+c.toFixed(2),held,then:q.hp<5000}});
assert.deepEqual(r,{s:[true,true],hp:100,c:.55,held:5000,then:true});
// a nest can be swung at. Rolling can't take you through a wall. Being down stops everything
r=await ev(()=>{yard();const q=zones.find(q=>q.k=='nest');P.x=q.x+2;P.z=q.z;const h=q.hp;swingDo(1);tt+=1;swingDo(0);const nest=q.hp<h;yard();for(let i=-3;i<4;i++)addB('wall',(P.x|0)+2,(P.z|0)+i);zed('walk',-3);fightUI();const x=P.x;inp.x=1;dodge();const roll=P.rt>0;go(.5);inp.x=0;const wall=P.x<(x|0)+2&&P.x>x;yard();P.hp=1;hurtP(P,99);return{nest,roll,wall,out:P.out>0,no:[dodgeDo(),swingDo(1)]}});
assert.deepEqual(r,{nest:true,roll:true,wall:true,out:true,no:[undefined,undefined]});
// survivors in an ordinary camp still take what they used to
assert.deepEqual(await ev(()=>{opts.gm='camp';reset();yard();P.x=C;const q=recruit();q.hp=1e4;const a=q.hp;q.x=C+15;q.z=C+15;const z=addZ('walk',C+15.8,C+15,{goal:'guard',hx:C+15,hz:C+15});for(let i=0;i<200;i++){q.x=C+15;q.z=C+15;z.x=C+15.8;z.z=C+15;z.hp=1e6;z.st=0;stepZ(.05);tt+=.05}opts.gm='solo';return Math.round((a-q.hp)/z.dmg)}),10);
// touches: hold to charge, let go to swing, double tap to dodge. Fingers are real ones, sent through the browser
await ev(()=>{reset();open_(null);yard();draw(.05);fightUI()});const cdp=await p.context().newCDPSession(p),T=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id=1])=>({x,y,id}))}),wait=ms=>p.waitForTimeout(ms),tap=async(x,y)=>{await T('touchStart',[x,y]);await wait(30);await T('touchEnd')};
const fresh=o=>ev(o=>{closeRing();Object.assign(P,{ch:null,hcd:0,dcd:0,rt:0,safe:0,open:0});for(const z of zs)S.remove(z.g);zs.length=0;if(o)zed('walk',1.6);fightUI();draw(.05)},o),ui=()=>ev(()=>fightUI());
// with nothing near, a tap builds and a hold does nothing
await tap(300,560);assert(await ev(()=>!!ringOn&&!P.ch));await fresh(0);await T('touchStart',[300,560]);await wait(260);await ui();assert(await ev(()=>P.ch==null));await T('touchEnd');
// near an enemy, hold still and let go
await fresh(1);await T('touchStart',[300,560]);await wait(60);await ui();assert(await ev(()=>P.ch==null));await wait(200);await ui();assert(await ev(()=>P.ch!=null));await ev(()=>go(.8));await T('touchMove',[260,560]);assert(await ev(()=>inp.x<-.5&&P.ch!=null));await T('touchEnd');assert(await ev(()=>P.ch==null&&zs[0].hp<5000&&!ringOn&&!inp.x));
// a drag only walks, and the other thumb can swing while you do
await fresh(1);await T('touchStart',[80,600]);await T('touchMove',[120,600]);await wait(260);await ui();assert(await ev(()=>P.ch==null&&inp.x>.5));const zm=await ev(()=>zoom);await T('touchStart',[120,600],[320,500,2]);await wait(260);await ui();assert(await ev(()=>P.ch!=null&&inp.x>.5));await T('touchMove',[60,600],[320,500,2]);await wait(60);assert(await ev(()=>inp.x<-.3));await ev(()=>go(.8));await T('touchEnd',[320,500,2]);assert(await ev(()=>P.ch==null&&zs[0].hp<5000));assert.equal(await ev(()=>zoom),zm);
// walking with one thumb and double tapping with the other rolls the way you walk
await fresh(1);await T('touchStart',[60,600],[320,500,2]);await wait(30);await T('touchEnd',[320,500,2]);await wait(60);await T('touchStart',[60,600],[322,502,3]);assert(await ev(()=>P.rt>0&&P.rx<-.9));await T('touchEnd');
// a double tap on its own rolls away, and never opens the build ring. One tap on open ground does nothing
await fresh(1);await tap(300,560);await wait(60);await tap(302,561);assert(await ev(()=>P.rt>0&&P.rx<-.9&&P.safe>tt));await wait(400);assert(await ev(()=>!ringOn&&!panel));await fresh(1);await tap(300,560);await wait(400);assert(await ev(()=>!ringOn&&P.rt<=0));
// one tap on a building still opens it
await fresh(1);const at=await ev(()=>{addB('wall',(P.x|0)-2,P.z|0);draw(.05);return scr((P.x|0)-1.5,.5,(P.z|0)+.5)});await tap(at[0],at[1]);await wait(400);assert(await ev(()=>ringOn&&ringOn.b&&ringOn.b.t=='wall'));
// placing buildings and menus turn it all off
await fresh(1);await ev(()=>{setMode('wall');fightUI()});assert(await ev(()=>!fightOn));await ev(()=>{setMode(null);fightUI();charge(1);sheet({k:'you'});fightUI()});assert(await ev(()=>P.ch==null&&!fightOn));await ev(()=>open_(null));
// a mouse swings with the right button and double-clicks to roll towards the cursor. Keys work too
// hold a tree in a fight and you walk to it and chop, whatever is biting you. Let go and you fight again
for(const touch of[0,1]){await fresh(1);const at=await ev(()=>{P.cd=0;const x=(P.x|0)+2,z=P.z|0;addNat(x,z,'wood');nat[idx(x,z)].n=60;P.vx=P.x;P.vz=P.z;draw(.01);const v=new THREE.Vector3(x+.5,.9,z+.5).project(cam);return[(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]});
if(touch)await T('touchStart',at);else{await p.mouse.move(...at);await p.mouse.down()}await wait(260);const w=await ev(()=>{const h=zs[0].hp;for(let i=0;i<40;i++){fightUI();step(.05);draw(.05)}return[P.bag.wood>0,P.dg!=null,zs[0].hp==h||hyp(zs[0].x-P.x,zs[0].z-P.z)>1.9]});if(touch)await T('touchEnd');else await p.mouse.up();assert.deepEqual([...w,await ev(()=>P.dg==null&&!inp.x)],[true,true,true,true])}
await fresh(1);await p.mouse.move(195,200);await p.mouse.down({button:'right'});assert(await ev(()=>P.ch!=null));await ev(()=>go(.8));await p.mouse.up({button:'right'});assert(await ev(()=>P.ch==null&&zs[0].hp<5000));await fresh(1);await p.mouse.dblclick(195,200);assert(await ev(()=>P.rt>0&&P.rz<-.8));
await fresh(1);await p.keyboard.down('e');assert(await ev(()=>P.ch!=null));await ev(()=>go(.8));await p.keyboard.up('e');assert(await ev(()=>P.ch==null&&zs[0].hp<5000));await p.keyboard.press(' ');assert(await ev(()=>P.rt>0));
// the same in every mode
assert.deepEqual(await ev(()=>['camp','story','trek','rival','horde','daily','solo'].filter(m=>{opts.gm=m;reset();open_(null);yard();P.x=C+9;P.z=C+9;const z=zed('walk',.8),y=zed('walk',.8,.4);step(.05);fightUI();const a=fightOn&&z.tell==1;charge(1);go(.8);charge(0);const b=z.hp<5000&&y.hp<5000;dodge();return!(a&&b&&P.rt>0&&P.safe>tt)})),[]);
await ev(()=>{for(let i=0;i<10;i++){step(.05);draw(.05)}});
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
