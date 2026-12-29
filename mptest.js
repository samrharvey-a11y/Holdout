// Browsers play together through a local copy of the matchmaking service: npm i playwright peer, then node mptest.js
const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert'),{PeerServer}=require('peer');
(async()=>{const srv=PeerServer({port:9123,host:'127.0.0.1',path:'/'}),b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const errs=[],open=async(n,file='Holdout rough draft.html')=>{const c=await b.newContext({viewport:{width:300,height:420}}),p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.stack.slice(0,300)));await p.addInitScript(()=>{window.peerOpts={host:'127.0.0.1',port:9123,path:'/',config:{iceServers:[]}}});await p.goto('file://'+__dirname+'/'+file);await p.waitForFunction(()=>typeof net!='undefined'&&panel=='pStart');await p.evaluate(()=>{opts.tips=false;keep()});return p};
const [h,g]=await Promise.all([open('host'),open('guest')]),until=(p,f,a)=>p.waitForFunction(f,a,{timeout:30000,polling:50}).catch(e=>{throw Error('gave up waiting for '+f)}),H=(f,a)=>h.evaluate(f,a),J=(f,a)=>g.evaluate(f,a);
const joinAs=async(p,code)=>{if(!await p.isVisible('#jcode'))await p.click('#bShowJoin');await p.fill('#jcode',code);await p.click('#bJoin')};
// the guest has a camp of their own, which must survive
await J(()=>{reset();day=7;save();localStorage.setItem('own',localStorage.getItem(KEY))});
await joinAs(g,'abc');assert.match(await g.textContent('#jmsg'),/6 letters/);await joinAs(g,'ZZZZZZ');await until(g,()=>/No camp has that code/.test($('jmsg').textContent));
await H(()=>{opts.land='river';opts.size=104});await h.click('#bNew');await h.click('#fresh');await H(()=>{for(const n of nat)if(n&&hyp(n.x-C,n.z-C)<9)rmNat(n);Object.assign(res,{wood:900,stone:900,scrap:900,food:900,iron:99});for(const z of zs)z.dead=2;sweep();const r=recruit('Ash','tough');r.x=C-3});
await h.click('#bMenu');await h.click('[data-a="net:open"]');await h.fill('#hname','Sam<b>');await h.click('[data-a="net:host"]');await until(h,()=>net.code);const code=await H(()=>net.code);
await joinAs(g,code.toLowerCase());await until(g,()=>net.role=='guest'&&pls.length==2);await until(h,()=>net.on);assert.deepEqual([await J(()=>N),await J(()=>HX)],[104,52]);
// what the connection server is told: the version, and never a name or a player's own code
assert.deepEqual(await H(()=>[Object.keys(net.links[0].conn.metadata),net.links[0].conn.peer.includes(net.links[0].key)]),[['build'],false]);
// both see the same world
const world=()=>JSON.stringify([nat.map((n,i)=>n?i+n.k+(n.rich?1:0):0).filter(Boolean),seen.reduce((a,x)=>a+x,0),blds.map(b=>[b.t,b.x,b.z,b.w,b.lv]).sort(),ppl.map(p=>[p.name,p.trait,p.dj,p.nj]),zones.map(q=>[q.k,q.x,q.z,!!q.dead]),camp,day,[...tech].sort(),piles.length]);
const same=async n=>{let a,c;for(let i=0;i<40;i++){[a,c]=[await H(world),await J(world)];if(a==c)return;await g.waitForTimeout(100)}assert.equal(c,a,n)};await same('joined');
assert.deepEqual(await J(()=>[P===pls[1],pls[0]!==P,gear===P.gear,panel]),[true,true,true,null]);
// menus don't pause the host any more
const t0=await H(()=>time);await h.waitForTimeout(500);assert(await H(()=>panel)=='sheet'&&await H(()=>time)>t0,'keeps running behind a menu');await h.click('#sclose');
// each sees the other walk
const gx=await J(()=>P.x);await g.keyboard.down('d');await g.waitForTimeout(700);await g.keyboard.up('d');await g.waitForTimeout(400);const gx2=await J(()=>P.x);assert(gx2>gx+1);assert(Math.abs(await H(()=>net.links[0].q.x)-gx2)<.1,'host sees the guest move');
const hx=await H(()=>P.x);await h.keyboard.down('a');await h.waitForTimeout(500);await h.keyboard.up('a');await g.waitForTimeout(700);assert(await H(()=>P.x)<hx-.5);assert(Math.abs(await J(()=>pls[0].x)-await H(()=>P.x))<.15,'guest sees the host move');
// the guest gathers into their own bag
await H(()=>{const q=net.links[0].q;for(let a=-1;a<2;a++)addNat((q.x|0)+a,(q.z|0)+1,'wood')});await g.keyboard.down('s');await g.waitForTimeout(300);await g.keyboard.up('s');await until(g,()=>P.bag.wood>2);assert.equal(await H(()=>P.bag.wood),0);await same('gathering');
// the guest builds, upgrades from the ring, researches, buys gear and gives jobs, all with real taps
await J(()=>{P.x=C+2.5;P.z=C+5.5});await g.waitForTimeout(900);await g.click('#bBuild');await g.click('#ring [data-a=putturret]');const spot=await J(()=>{const e=scr(C+1.5,0,C+3.5);return e});await g.mouse.click(spot[0],spot[1]);await until(h,()=>blds.some(b=>b.t=='turret'));await g.click('#tdone');
await H(()=>{const t=blds.find(b=>b.t=='turret');t.con=0;const k=addB('hut',C-5,C);k.con=0});await until(g,()=>blds.length==2&&blds.every(b=>!b.con));
await J(()=>openRing({b:blds.find(b=>b.t=='turret')}));for(let i=0;i<2;i++)await g.click('#ring [data-a=wepxbow]');await until(g,()=>blds.some(b=>b.w=='xbow'));
await J(()=>sheet({k:'tech',tab:'Food'}));await g.click('[data-a=res0]');await until(h,()=>rs.length&&rs[0].k=='compost');
await J(()=>sheet({k:'you'}));await g.click('[data-a=gearweapon]');await until(g,()=>gear.weapon==1);assert.deepEqual(await H(()=>[gear.weapon,net.links[0].q.gear.weapon]),[0,1]);
await J(()=>sheet({k:'people'}));await g.selectOption('select[data-s=n]','gunner');await until(h,()=>ppl[0].nj=='gunner');await until(g,()=>ppl[0].nj=='gunner');await J(()=>open_(null));
// a guest's sliders, squad orders and bell reach the host, and the results come back
await J(()=>sheet({k:'people'}));await g.locator('[data-staff=patrol]').fill('1');await until(h,()=>ppl[0].dj=='patrol');await J(()=>{open_(null);cmd('squad',0,'follow')});await until(h,()=>squads[0].pl===net.links[0].q);await until(g,()=>squads[0].pl===P&&orderText(squads[0])=='Following you');
await H(()=>{addB('bell',C-5,C+4)});await until(g,()=>cnt('bell')==1);await g.waitForTimeout(300);await g.click('#bBell');assert.equal(await H(()=>bell),0,'one tap only asks');await g.click('#bBell');await until(h,()=>bell==1);await until(g,()=>bell==1);await H(()=>{CMD.bell();rung=0;rmB(blds.find(b=>b.t=='bell'));CMD.squad(0,'patrol')});
// water, roles, requests, mood and reviving reach the guest
const w0=await H(()=>wat.join(''));assert(w0.includes('1'));assert.equal(await J(()=>wat.join('')),w0);await J(()=>sheet({k:'you'}));await g.click('[data-a=rolemedic]');await g.click('[data-a=rolemedic]');await until(h,()=>net.links[0].q.role=='medic');await until(g,()=>P.role=='medic');await J(()=>{open_(null);cmd('role','nope');cmd('role','__proto__')});
await H(()=>{newQuest('kill');ppl[0].mo=33});await until(g,()=>quest&&quest.k=='kill'&&ppl[0].mo==33);await J(()=>cmd('noquest'));await until(h,()=>!quest);await until(g,()=>!quest);
await H(()=>{for(const z of zs)z.dead=2;sweep();clearEvent();hurtP(net.links[0].q,1e4);const q=net.links[0].q;P.x=q.x+1;P.z=q.z});await until(g,()=>P.out>0);const fell=await H(()=>net.links[0].q.x);await until(g,()=>!(P.out>0));assert(Math.abs(await J(()=>P.x)-fell)<.5,'back up where they fell');assert.equal(await H(()=>net.links[0].q.role),'medic');
await H(()=>learn('stone'));await same('building');
// a guest puts down a whole outpost, and sees two techs at once and the day's use
await H(()=>{tech.add('blueprint');rs=[{k:'stone',t:1,T:900},{k:'barb',t:1,T:900}];const x=C+16;for(const n of [...nat])if(n&&hyp(n.x-x,n.z-C)<7)rmNat(n);for(let i=0;i<N*N;i++)if(hyp(i%N-x,(i/N|0)-C)<7)wat[i]=0;reveal(x,C,8)});await until(g,()=>has('blueprint')&&rs.length==2&&!nat[idx(C+16,C)]);await J(()=>cmd('plan','post',C+16,C));await until(g,()=>blds.some(b=>b.t=='depot'&&b.x==C+16));await until(g,()=>use[0].wood&&use[0].wood[1]>0);await J(()=>cmd('plan','__proto__',C-9,C));await H(()=>{rs=[]});await until(g,()=>!rs.length);await same('outpost');
// nonsense, cheats and HTML from the other side do nothing
const before=await H(()=>JSON.stringify([res.iron,ppl[0].dj,blds.length]));await J(()=>{for(const m of[{c:'build',a:['mortar',C+6,C+6]},{c:'build',a:['constructor',1,1]},{c:'build',a:['wall','x',null]},{c:'job',a:[{r:ppl[0].nid},'d','foreman']},{c:'job',a:[{r:ppl[0].nid},'d','<b>']},{c:'job',a:[{r:99999},'d','rest']},{c:'toString',a:[]},{c:'ring',a:[{r:1},'nope']},{c:'deal',a:[{r:blds[0].nid},0]},{m:['a',null]},{m:[1e999,0,0,0,0]},null,5])send(m);net.conn.send('{bad')});await g.waitForTimeout(400);
assert.equal(await H(()=>JSON.stringify([res.iron,ppl[0].dj,blds.length])),before);assert.equal(await J(()=>parse('{"a":"<img src=x onerror=1>\\"it\'s"}').a),"img src=x onerror=1it's");
// a night: the guest fights, goes down, and comes back at the fire
await H(()=>{time=T.day});await until(g,()=>night);await H(()=>{for(let i=0;i<60;i++)spawn('walk',9)});await until(g,()=>zs.length>30);
await H(()=>hurtP(net.links[0].q,1e4));await until(g,()=>P.out>0&&P.act=='down');assert.match(await g.textContent('#msg'),/down/);assert.doesNotMatch(await h.textContent('#msg'),/You're down/);await H(()=>{P.x=C-9;net.links[0].q.out=.5});
await H(()=>{net.links[0].q.out=.05});await until(g,()=>!(P.out>0)&&hyp(P.x-C,P.z-C-2)<1.5&&P.g.visible);
const rate=await H(async()=>{let n=0;const c=net.links[0].conn,s=c.send;c.send=function(x){n+=x.length;return s.call(this,x)};await new Promise(r=>setTimeout(r,2000));c.send=s;return n/2048});console.log('night traffic: '+rate.toFixed(0)+' KB a second');
// losing, then trying again, puts both back in the same camp
await H(()=>{HQ.hp=1;hurtB(HQ,99)});await until(g,()=>panel=='pEnd');assert.equal(await g.isVisible('#retry'),false);await h.click('#retry');await until(g,()=>panel==null&&!over&&!night);await same('retry');assert.equal(await J(()=>gear.weapon),1,'gear kept');
// two more join, each their own person; a fifth is turned away
const x=await open('third'),y=await open('fourth');for(const[p,n]of[[x,'Cat'],[y,'']]){await p.click('#bShowJoin');await p.fill('#jname',n);await joinAs(p,code);await until(p,()=>net.on)}
for(const p of[h,g,x,y])await until(p,()=>pls.length==4);const who=p=>p.evaluate(()=>[P.name,P.c]);assert.deepEqual(await Promise.all([h,g,x,y].map(who)),[['Samb',0xd9623b],['Player 2',0x4f8fd9],['Cat',0xe0b83c],['Player 4',0x59b39a]]);
for(const p of[x,y])assert.equal(await p.evaluate(world),await H(world));assert.deepEqual(await y.evaluate(()=>pls.map(p=>p.name).sort()),['Cat','Player 2','Player 4','Samb']);
const five=await open('fifth');await joinAs(five,code);await until(five,()=>/full/.test($('jmsg').textContent));await five.close();
// what one does shows for all, and their bags and messages stay their own
await x.evaluate(()=>cmd('build','wall',C+3,C-3));for(const p of[g,x,y])await until(p,()=>blds.some(b=>b.t=='wall'));await H(()=>{const q=n=>pls.find(p=>p.name==n);q('Cat').bag.ore=3;q('Player 4').gear.boots=2;hurtP(q('Cat'),1e4)});
await until(x,()=>/You're down/.test($('msg').textContent));await until(y,()=>gear.boots==2);for(const p of[h,g,y])assert.doesNotMatch(await p.textContent('#msg'),/You're down/);assert.deepEqual([await g.evaluate(()=>gear.boots),await x.evaluate(()=>gear.boots)],[0,0]);
// a full house on a busy night
await H(()=>{god=true;time=T.day});await until(y,()=>night);await H(()=>{for(let i=0;i<80;i++)spawn('walk',9)});await until(y,()=>zs.length>40);
const load=await H(async()=>{let n=0;for(const l of net.links){const s=l.conn.send;l.conn.send=function(x){n+=x.length;return s.call(this,x)}}await new Promise(r=>setTimeout(r,2000));for(const l of net.links)delete l.conn.send;const t=performance.now();for(let i=0;i<30;i++)pack();return[n/2048,(performance.now()-t)/30]});console.log('four players, '+await H(()=>zs.length)+' enemies: '+load[0].toFixed(0)+' KB a second in all, '+load[1].toFixed(1)+' ms to pack each update');
// one leaving doesn't disturb the others, and they come back to their own things
await y.reload();await until(h,()=>pls.length==3);await until(g,()=>pls.length==3);assert.equal(await x.evaluate(()=>net.on),true);await until(y,()=>panel=='pStart');await joinAs(y,code);await until(y,()=>net.on&&gear.boots==2);await H(()=>{god=false;for(const z of zs)z.dead=2;sweep();toSpawn.length=0;godDo('dawn')});
for(const p of[x,y])await p.close();await until(h,()=>pls.length==2);
// the guest drops out and comes back with their things; their own camp is untouched
await H(()=>{net.links[0].q.bag.stone=9});await g.reload();await until(h,()=>!net.on&&pls.length==1);assert.equal(await J(()=>localStorage.getItem(KEY)==localStorage.getItem('own')),true);assert.equal(await H(()=>{save();return Object.values(getSave().mates)[0].gear.weapon}),1);
await until(g,()=>panel=='pStart');await joinAs(g,code);await until(g,()=>net.on&&gear.weapon==1&&P.bag.stone==9);await same('rejoined');
// a ping, the dog and this morning's choice reach a friend, who can pick
await J(()=>cmd('ping','help',C+2,C+2));await until(h,()=>pings.length==1);await until(g,()=>pings.length==1);await H(()=>{getDog('Biscuit',C+2,C+2);gs.choice=[{k:'letgo',w:''}]});await until(g,()=>dog&&dog.name=='Biscuit'&&gs.choice);await J(()=>xDo('card','0'));await until(h,()=>!gs.choice);
// Migration: a friend packs up, and both arrive in the same new place with their own things
await H(()=>{Object.assign(opts,{gm:'trek',len:0});reset();open_(null)});await until(g,()=>gs.gm=='trek'&&ppl.length==3);await same('new mode');await H(()=>{day=3;net.links[0].q.gear.boots=2});await until(g,()=>rested()&&gear.boots==2);await J(()=>xDo('pack'));await g.click('[data-a="x:road:1"]');await g.click('[data-a="x:go"]');await until(h,()=>gs.stop==2);await until(g,()=>gs.stop==2&&pls.length==2&&gear.boots==2);await same('new stop');
// the horde: a friend swaps sides, buys zombies, and can't touch the camp
await H(()=>{Object.assign(opts,{gm:'horde'});reset();open_(null)});await until(g,()=>gs.gm=='horde');await J(()=>xDo('side','1'));await until(h,()=>bodies().length==1);await until(g,()=>P.horde&&$('hbar').children.length>0);await g.click('[data-h="s:east"]');await g.click('[data-h="k:walk"]');await until(h,()=>gs.h.q.join()=='walk:east');await until(g,()=>/East: 1 walker/i.test($('hbar').textContent));assert.equal(await J(()=>cmd('build','wall',C+4,C+4)),'');await g.click('[data-h=b]');await until(h,()=>bodies().length==2);await until(g,()=>!P.horde&&!$('hbar').children.length);
await H(()=>{Object.assign(opts,{gm:'camp',len:2});reset();open_(null)});await until(g,()=>gs.gm=='camp');
// a different version is turned away, and stopping tells the guest
const old='mptest-old.html';fs.writeFileSync(__dirname+'/'+old,fs.readFileSync(__dirname+'/Holdout rough draft.html','utf8').replace(/const BUILD='\w+'/,"const BUILD='old'"));try{const y=await open('old',old);await joinAs(y,code);await until(y,()=>/different versions/.test($('jmsg').textContent))}finally{fs.unlinkSync(__dirname+'/'+old)}
await H(()=>netDo('stop'));await until(g,()=>panel=='sheet'&&view.k=='lost');assert.equal(await H(()=>pls.length),1);
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close();srv.close&&srv.close();setTimeout(()=>process.exit(),200)}})().catch(e=>{console.error(e);process.exit(1)});
