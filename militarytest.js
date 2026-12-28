// Military page, plus and minus buttons, scout labels, healing with food, leftover raiders, spikes, fuel, crops, carts and the score: node militarytest.js
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:1366,height:768}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));const ev=(f,a)=>p.evaluate(f,a),is=async(n,f,want=true)=>{const g=await ev(f);assert.deepEqual(g,want,n+' '+JSON.stringify(g))},shot=n=>p.screenshot({path:__dirname+'/mil_'+n+'.png'});
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);await p.click('#bNew');await p.click('#fresh');
await ev(()=>{window.requestAnimationFrame=()=>0;Object.assign(opts,{gm:'camp',tips:false,pop:false,jobs:true});window.calm=()=>{for(const z of zs)z.dead=2;sweep();toSpawn=[];quest=null;wx=nwx='clear'};
 window.setup=()=>{reset();open_(null);calm();for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<34)rmNat(n);reveal(C,C,40);clearEvent();Object.assign(res,{wood:900,stone:900,scrap:900,food:900,iron:100,fuel:50});time=0;gs.ease=0};window.hire=(dj,nj='rest',t='light')=>{const p=recruit('T'+ppl.length,t);p.dj=dj;p.nj=nj;return p};window.run=(s,f)=>{for(let i=0;i<s*20;i++){f&&f();step(.05)}};window.show=()=>{for(let i=0;i<12;i++)draw(.05);hud();drawJobs()}});
// only a scout puts a label on something to find
await is('labels',()=>{const r=[];for(const k of['person','crate']){setup();day=3;newEvent({k,x:C+15,z:C,hid:1});const p=hire('scout');P.x=C+12;P.z=C;run(.1);r.push(!event.hid,!!event.sc);scoutFind(p);r.push(!!event.sc)}return r},[true,false,true,true,false,true]);
await is('hidden at first',()=>{setup();day=3;newEvent();const r=[event.k,!!event.hid,!!event.sc];calm();return r},['person',true,false]);
await is('asked to look',()=>{setup();day=4;newEvent(null,'person');const r=[!!event.hid,event.sc];for(const z of zs)z.dead=2;clearEvent();return r},[false,1]);
// scouts fight wolves, and run from the rest
await is('wolves',()=>{const go=k=>{setup();const s=hire('scout');s.x=C+25;s.z=C;const z=addZ(k,C+27,C,{goal:'guard',hx:C+27,hz:C});P.x=C;for(let i=0;i<12*20&&!z.dead;i++)step(.05);return[!!z.dead,s.down>0,s.hp>0]};const w=go('wolf');return[w[0],w[1],go('walk')[0]]},[true,false,false]);
// healing uses food, more for someone hurt worse, and is slow with none
const ate=await ev(()=>[30,60].map(d=>{setup();const c=addB('clinic',C+4,C),q=hire('rest');q.x=C+3;q.z=C;q.hp=pMax(q)-d;q.patient=1;const f=res.food;run(100);return[f-res.food,Math.round(q.hp)]}));assert(ate[0][0]>=1&&ate[1][0]>ate[0][0],'food for healing '+ate);console.log('food eaten healing 30 and 60:',JSON.stringify(ate));
await is('slow without',()=>{const go=f=>{setup();res.food=f;const q=hire('rest');q.x=C+2;q.z=C;q.hp=20;run(10);return q.hp-20};return go(0)<go(500)*.6},true);
await is('you by the fire',()=>{setup();P.x=C+2;P.z=C+1;P.hp=20;const f=res.food;run(12);return[P.hp>50,f-res.food>=2]},[true,true]);
// nobody disappears at dawn
await is('still coming',()=>{setup();gs.ease=1;gs.last=0;hire('gunner');night=true;time=T.night-.01;toSpawn=['walk','boss','run'];spawnT=9;const k0=kills;addZ('walk',C+20,C,{goal:'fire'});step(.05);const r=[night,toSpawn.length,raid()];spawnT=0;gs.ease=0;for(let i=0;i<20*20&&toSpawn.length;i++)step(.05);r.push(toSpawn.length,zs.filter(z=>!z.dead&&z.goal=='fire').length+kills-k0>3,zs.some(z=>z.k=='boss'));return r},[false,3,true,0,true,true]);
await is('saved too',()=>{toSpawn=['walk'];save();const d=getSave();reset(d);const n=toSpawn.length;toSpawn=[];return n},1);
// weaker spikes
await is('spikes',()=>{setup();day=10;const t=addB('trap',C+8,C),z=addZ('brute',C+8.5,C+.5,{goal:'guard',hx:C+8.5,hz:C+.5});z.hp=z.max=9999;P.x=C-8;let n=0;while(!t.gone&&n++<2000){z.x=C+8.5;z.z=C+.5;z.wu=0;step(.05)}const d=9999-z.hp;return[!!t.gone,d>150&&d<320]},[true,true]);
// frames and hardy crops together
await is('crops',()=>{setup();wx='clear';day=1;const a=growth();wx='cold';tech.add('green');tech.add('hardy');const b=growth();return[+(b/a).toFixed(2)]},[1.25]);
// carts carry more with trail packs, and heavy guns burn fuel
await is('fuel',()=>{setup();const t=addB('turret',C+4,C,{w:'cannon'}),g=hire('rest','gunner');night=true;time=1;toSpawn=['walk'];spawnT=999;gs.ease=1;gs.last=0;const f=res.fuel;run(8);const z=addZ('brute',C+10,C,{goal:'guard',hx:C+10,hz:C});z.hp=z.max=1e6;for(let i=0;i<900;i++){z.x=C+10;z.z=C;time=5;step(.05)}const r=[f-res.fuel>0];res.fuel=0;for(let i=0;i<900;i++){z.x=C+10;z.z=C;time=5;step(.05)}show();r.push(t.dry);return r},[true,2]);
await is('stills',()=>{setup();const b=addB('still',C+4,C),f=res.food,u=res.fuel;for(let i=0;i<200&&res.fuel==u;i++)smelt(b,.1);return[f-res.food,res.fuel-u]},[6,1]);
// plus and minus, on the panel and on the page
await ev(()=>{setup();for(let i=0;i<4;i++)hire('rest');open_(null);show()});const n=j=>ev(j=>ppl.filter(p=>p.dj==j).length,j);
await p.click('#jobs [data-job=farmer] [data-step="1"]');await p.click('#jobs [data-job=farmer] [data-step="1"]');assert.equal(await n('farmer'),2);await p.click('#jobs [data-job=farmer] [data-step="-1"]');assert.equal(await n('farmer'),1);await shot('jobs');
await ev(()=>sheet({k:'people'}));await p.click('#sbody [data-job=gatherer] [data-step="1"]');assert.equal(await n('gatherer'),1);await shot('people');await is('no one left',()=>{for(const q of ppl)q.dj='farmer';render();return document.querySelector('#sbody [data-job=gatherer] [data-step="1"]').disabled},true);
// Military: orders, stands, and every upgrade from one page
await ev(()=>{setup();open_(null);for(const t of['heavy','barb','mortar'])tech.add(t);['bow','xbow','ballista','cannon','repeater','gatling'].forEach((w,i)=>addB('turret',C-6+i*2,C-6,{w,tr:{dmg:i}}));addB('mortar',C+7,C+3);hire('patrol','patrol');hire('rest','gunner');show()});
await p.click('#bOrd');assert.match(await p.textContent('#sbody'),/squad/i);await shot('orders');await p.click('[data-a="x:mil:stands"]');assert.equal(await p.locator('.ml button').count(),7);await shot('stands');
await p.locator('.ml button').nth(1).click();await p.click('[data-a="x:sup:wepballista"]');await is('upgraded',()=>blds.filter(armed)[1].w,'ballista');await p.click('[data-a="x:sup:trkdmg"]');await is('trained',()=>blds.filter(armed)[1].tr.dmg,2);
await ev(()=>{for(let i=0;i<18;i++)addB('turret',C-9+i,C+8)});for(const[w,h]of[[1366,768],[1024,600]]){await p.setViewportSize({width:w,height:h});await ev(()=>render());await is('fits '+w,()=>$('sbody').scrollHeight<=$('sbody').clientHeight+1);await shot('many'+w)}
await p.setViewportSize({width:360,height:740});await ev(()=>{render();document.querySelector('.ml button').click()});await shot('phone');await is('phone width',()=>$('sbody').scrollWidth<=$('sbody').clientWidth+1);await ev(()=>{sheet({k:'people'})});await shot('phonejobs');await is('jobs width',()=>$('sbody').scrollWidth<=$('sbody').clientWidth+1);
// the score
await ev(()=>{god=false;opts.hi={};day=12;kills=140;ppl.length;gs.dead=[{n:'Ann',d:3}];end(false)});assert.match(await p.textContent('#escore'),/Your first score/);await shot('endphone');await p.setViewportSize({width:1366,height:768});await shot('end');
await is('best is kept',()=>[opts.hi.camp===score(false),JSON.parse(localStorage['holdout-opts']).hi.camp===opts.hi.camp,score(true)>score(false)+900],[true,true,true]);
await is('no best with god mode',()=>{over=false;god=true;kills=9999;end(false);const r=opts.hi.camp<9999;god=false;return r},true);
await is('sound',()=>'rise1'in SFX);
assert.deepEqual(errs,[]);console.log('military page and the rest ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
