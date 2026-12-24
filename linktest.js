// Two full games link as neighbours through a local copy of the matchmaking service: npm i playwright peer, then node linktest.js
const {chromium}=require('playwright'),assert=require('assert'),{PeerServer}=require('peer');
(async()=>{const srv=PeerServer({port:9124,host:'127.0.0.1',path:'/'}),b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const errs=[],open=async(n,gm='rival')=>{const c=await b.newContext({viewport:{width:390,height:640}}),p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.stack.slice(0,300)));await p.addInitScript(()=>{window.peerOpts={host:'127.0.0.1',port:9124,path:'/',config:{iceServers:[]}}});await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForFunction(()=>typeof net!='undefined'&&panel=='pStart');
 await p.evaluate(([n,gm])=>{Object.assign(opts,{tips:false,pop:false,gm,len:2,land:'forest'});setName(n);reset();open_(null);Object.assign(res,{wood:300,stone:300,food:300,scrap:100});for(let i=0;i<3;i++)recruit(n[0]+i,'quick').dj='patrol';hostGame()},[n,gm]);await until(p,()=>net.code);return p};
const until=(p,f,a)=>p.waitForFunction(f,a,{timeout:9000,polling:50}).catch(e=>{throw Error('gave up waiting for '+f)}),code=p=>p.evaluate(()=>net.code);
const[a,c,d]=await Promise.all([open('Sam'),open('Alex'),open('Kim','camp')]);
// linking is refused where it can't work, and goes through the real screen where it can
await a.evaluate(()=>sheet({k:'rival'}));await a.fill('#lcode',await code(d));await a.click('[data-a="x:link"]');await until(a,()=>/aren't playing Rival/.test(net.msg));
await a.fill('#lcode',(await code(c)).toLowerCase());await a.click('[data-a="x:link"]');await until(a,()=>gs.r.n=="Alex's camp");await until(c,()=>gs.r.n=="Sam's camp"&&gs.r.live&&gs.r.food==300);await a.evaluate(()=>open_(null));
const cmd=(p,...x)=>p.evaluate(x=>CMD.rival(...x),x),sneak=(p,k)=>p.evaluate(k=>{gs.r.did={};CMD.rival(k,ppl[0])},k);
await cmd(a,'gift','wood');await until(c,()=>res.wood==325);
// a swap: held while they think, then paid, refused or taken back, and nothing appears from nowhere
const tot=async()=>(await Promise.all([a,c].map(p=>p.evaluate(()=>[res.food,res.stone])))).reduce((s,x)=>[s[0]+x[0],s[1]+x[1]]);const t0=await tot();
await cmd(a,'swap','food','stone');assert.equal(await a.evaluate(()=>res.food),280);await until(c,()=>gs.r.offer&&gs.r.offer.g.stone>0&&gs.r.offer.t.food==20);await cmd(c,'yes');await until(a,()=>!gs.r.out&&res.stone>300);assert.deepEqual(await tot(),t0);
await cmd(a,'swap','food','stone');await until(c,()=>gs.r.offer);await cmd(c,'no');await until(a,()=>!gs.r.out&&res.food==280);await cmd(a,'swap','food','stone');await until(c,()=>gs.r.offer);await cmd(a,'back');await until(a,()=>!gs.r.out&&res.food==280);await until(c,()=>!gs.r.offer);assert.deepEqual(await tot(),t0);
// stealing: the camp being robbed decides. Caught people are held until paid for
await c.evaluate(()=>{Math.random=()=>.99});await sneak(a,'steal');await until(a,()=>res.wood+res.stone+res.food>860);await until(c,()=>res.wood<325||res.stone<300);
await c.evaluate(()=>{Math.random=()=>.01;gs.r.tsteal=0});await sneak(a,'steal');await until(a,()=>gs.r.held.length==1&&ppl.length==4);const f=await c.evaluate(()=>res.food);await cmd(a,'free');await until(a,()=>ppl.length==5);await until(c,f=>res.food==f+30,f);
// leading the horde over, once a day, and standing guard
await c.evaluate(()=>{gs.ease=1;gs.r.lureD=0});await cmd(a,'lure');await until(c,()=>gs.ease>1.3);await a.evaluate(()=>{gs.r.did={};CMD.rival('lure')});await cmd(a,'guard');await until(c,()=>gs.r.help==day);assert(await c.evaluate(()=>gs.ease<1.4));
// rubbish from the other side is ignored
await a.evaluate(()=>{for(const m of['{bad','null','5',JSON.stringify({f:'constructor'}),JSON.stringify({f:'gift',g:{wood:-50,iron:1e9,__proto__:{x:1},evil:5}}),JSON.stringify({f:'yes'}),JSON.stringify({f:'sum',n:'<b>Al</b>',day:'x'}),JSON.stringify({f:'offer',g:5}),'x'.repeat(5000)])net.far.send(m)});await until(c,()=>res.iron==200);assert.deepEqual(await c.evaluate(()=>[res.wood>0,res.evil,/</.test(gs.r.n)]),[true,undefined,false]);
// a friend can still join one of the linked camps
await d.evaluate(()=>location.reload());await d.waitForFunction(()=>typeof net!='undefined'&&panel=='pStart');await d.click('#bShowJoin');await d.fill('#jcode',await code(a));await d.click('#bJoin');await until(d,()=>net.role=='guest'&&gs.r&&gs.r.live);await d.evaluate(()=>{sheet({k:'rival'})});assert.equal(await d.isVisible('#lcode'),false);await a.evaluate(()=>{gs.r.did={}});await until(d,()=>gs.r.did&&!gs.r.did.gift&&!rNo('gift'));const w=await c.evaluate(()=>res.wood);await d.evaluate(()=>{sheet({k:'rival'});view.gv='wood';render()});await d.click('[data-a="x:r:gift"]');await until(c,w=>res.wood==w+25,w);
// joining together takes both
await c.evaluate(()=>{gs.r.offer=null});await cmd(a,'pact');await until(c,()=>gs.r.wants==1);assert.equal(await a.evaluate(()=>over),false);await cmd(c,'pact');await until(a,()=>over&&gs.r.pact);await until(c,()=>over&&gs.r.pact);await Promise.all([a,c].map(p=>p.evaluate(()=>$('endless').click())));
// their fire going out, then the link
await a.evaluate(()=>{camp=2});await c.evaluate(()=>{HQ.hp=1;hurtB(HQ,99)});await until(a,()=>gs.r.gone=='fell'&&ppl.length>5);await c.evaluate(()=>closePeer());await until(a,()=>!net.far);
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close();srv.close?.()}process.exit(0)})().catch(e=>{console.error(String(e.stack).slice(0,900));process.exit(1)})
