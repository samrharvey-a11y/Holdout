// The tutorial: every step can be finished by doing it, it can't be lost, and it never touches your own camp: node learntest.js
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{for(const[w,h]of[[390,800],[1366,768]]){const p=await b.newPage({viewport:{width:w,height:h}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));const ev=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(500);
// a camp of your own, on day 7, to come back to
await p.click('#bNew');await p.click('#fresh');await ev(()=>{day=7;save()});await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(500);await p.click('#bLearn');await p.waitForSelector('#tut b');assert.match(await p.textContent('#tut'),/Next/);assert.doesNotMatch(await p.textContent('#tut'),/Skip/);
await ev(()=>{window.requestAnimationFrame=()=>0;window.run=(s,f)=>{for(let i=0;i<s*20;i++){f&&f();step(.05)}};window.at=(x,z)=>{P.x=x;P.z=z};window.put1=t=>{for(let r=3;r<9;r++)for(let a=0;a<6.2;a+=.3){const x=C+Math.cos(a)*r|0,z=C+Math.sin(a)*r|0;if(!whyNot(t,x,z)){cmd('build',t,x,z);return at(x+.5,z+1.6)}}};window.kill=()=>{for(const z of zs)if(z.goal=='fire')hurtZ(z,99)}});
const at=async(name,look)=>{const r=await ev(()=>{hud();tutor();const q=document.querySelector('.hint');return[TUT[gs.tu][0],q?q.id||q.dataset.a:tutMark?tutMark.l.trim():'']});assert.deepEqual(r,[name,look])};
await at('Walk about','');await ev(()=>at(C+4,C+4));await at('Gather','Tree');await ev(()=>{P.bag.wood=8});await at('Unload','Fire');await ev(()=>{at(C,C+2);run(.3)});await at('Build a bow stand','bBuild');
await p.click('#bBuild');await ev(()=>tutor());await p.waitForTimeout(100);if(w<700&&await p.locator('#ring [data-a=putturret]').count()==0)await p.click('#ring [data-a=inDefence]');await at('Build a bow stand','putturret');await ev(()=>{closeRing();put1('turret')});await at('Finish it','Bow stand');await ev(()=>run(5));await at('Put up walls','bBuild');
await ev(()=>{for(let i=0;i<3;i++)put1('wall')});await at('Grow food','bBuild');await ev(()=>{put1('farm');const f=blds.find(b=>b.t=='farm');at(f.x+.5,f.z+.5);run(14)});await at('Make room','bBuild');await ev(()=>{put1('shelter');run(14)});await at('Give out a job',w<700?'bPeople':'jobs');
await ev(()=>{ppl[0].dj='gatherer'});await at('Research','bBuild');await ev(()=>{put1('hut');run(14)});await at('Research','bTech');await ev(()=>cmd('research','Food',0));await at('Fight','Zombie');await ev(()=>run(.2,kill));await at('Night','Bow stand');
// left alone all night, the fire still can't be lost
await ev(()=>{run(1);HQ.hp=5;for(let i=0;i<4000&&!(day>1&&!night);i++){step(.05);if(night&&time>55)kill()}});assert.equal(await ev(()=>over),false);await at('Repair','Damaged');await ev(()=>{for(const b of blds)b.hp=maxHp(b)});await at('You\'re ready','');
await p.click('[data-tut=next]');await p.waitForTimeout(900);assert.deepEqual(await ev(()=>[panel,getSave('camp').day,!!getSave('learn'),opts.gm]),['pStart',7,false,'camp']);assert.deepEqual(errs,[]);await p.close()}
console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(String(e.stack).slice(0,900));process.exit(1)})
