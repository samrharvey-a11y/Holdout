const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true}),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a);
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);await p.tap('#bNew');await p.tap('#fresh');
await ev(()=>{window.requestAnimationFrame=()=>0;window.setup=()=>{reset();open_(null);for(const z of zs)z.dead=2;sweep();for(const n of nat)if(n&&(hyp(n.x-C,n.z-C)<9||hyp(n.x-C-20,n.z-C)<9))rmNat(n);reveal(C+20,C,7);Object.assign(res,{wood:500,stone:500,scrap:500,iron:0,fuel:0})}});
const setup=()=>ev(()=>setup());
// every icon the game can ask for has a picture
const need=await ev(()=>[...RK,...RKS,...AGES.flatMap(a=>[a.i,...(a.l||[]).map(t=>t[4])]),...Object.values(DIE).map(d=>d[2]),'noise','weapon','rate','range','dmg','rest',...Object.keys(B),...Object.keys(W),...Object.keys(TRK),...Object.keys(GEAR),...Object.keys(JOBS),...Object.keys(ZK),...Object.values(TREE).flat().map(t=>t[5]),...Object.values(PLAN).map(q=>q.i),...FEATS.map(f=>f[1]),'feat','split','horse','gear',...'people remove upgrade tick trade info post build tech you menu god day night speed bag mood quest cook grave bell squad follow guard dog view ping mast back'.split(' ')]);
const files=fs.readdirSync(__dirname+'/icons').map(f=>f.replace(/\.\w+$/,''));assert.deepEqual(need.filter(k=>!files.includes(k)),[]);
assert.deepEqual(await ev(l=>l.filter(k=>{const e=document.createElement('i');e.className='ic ic-'+k;document.body.append(e);const n=getComputedStyle(e).backgroundImage=='none';e.remove();return n}),need),[]);
// upgrades take two taps, survive a refresh in between, and closing works
await setup();await ev(()=>{window.b1=addB('turret',C+2,C+3);draw(.02);openRing({b:b1})});
await p.tap('#ring [data-a=trkdmg]');assert.equal(await ev(()=>b1.tr.dmg),undefined);await ev(()=>hud());await p.tap('#ring [data-a=trkdmg]');assert.deepEqual(await ev(()=>[b1.tr.dmg,res.wood]),[1,488]);
await p.tap('#ring [data-a=wepxbow]');await p.tap('#ring [data-a=wepxbow]');assert.equal(await ev(()=>b1.w),'xbow');
await ev(()=>{res.wood=0;hud()});await p.tap('#ring [data-a=trkrate]');assert.match(await p.textContent('#ring .rc'),/Not enough/);await p.tap('#ring [data-a=trkrate]');assert.equal(await ev(()=>b1.tr.rate),undefined);
await ev(()=>{b1.hp=1;hurtB(b1,99);hud()});assert.equal(await ev(()=>ringOn),null,'ring closes when its building goes');
// the opening animation plays once, not on every refresh
// what's gained and used a minute: spending and gathering both count, over a new day too, and old amounts drop off after a minute
await setup();assert.deepEqual(await ev(()=>{const go=(s,f)=>{for(let i=0;i<s*4;i++){tt+=.25;if(f)f(i);hud()}};opts.rate=false;res.wood=100;had=flo=null;use=[{},{}];hud();const r=[document.querySelectorAll('#res em').length];$('rtog').click();go(60,i=>{if(i%8==0)res.wood+=2;if(i==100)res.wood-=30});r.push(perMin('wood'));day++;tally();use=[{},use[0]];go(30,i=>{if(i%8==0)res.wood+=2});r.push(Math.abs(perMin('wood')[0]-60)<5);go(62);r.push(perMin('wood'),document.querySelectorAll('#res em').length>1);res.wood+=9;go(3);r.push(/\+9/.test($('res').textContent));$('rtog').click();r.push(document.querySelectorAll('#res em').length,opts.rate);return r}),[0,[60,30],true,[0,0],true,true,0,false]);
// tapping a wall can turn it into a gate that lines up with the wall, and never loses the wall if there isn't enough wood
await setup();assert.deepEqual(await ev(()=>{const W=i=>G[idx(C+5,C+i)];for(let i=0;i<3;i++)addB('wall',C+5,C+i);res.wood=3;ringDo(W(1),'gate');const r=[W(1).t];res.wood=50;W(1).hp-=9;draw(.02);openRing({b:W(1)});r.push(!!document.querySelector('#ring [data-a=gate]'));ringDo(W(1),'gate');draw(.02);hud();r.push(W(1).t,W(1).vert,res.wood,blds.filter(b=>b.x==C+5).length);for(const b of[W(0),W(1),W(2)])rmB(b);return r}),['wall',true,'gate',true,42,3]);
await setup();assert.deepEqual(await ev(()=>{b1=addB('turret',C+2,C+3);draw(.02);openRing({b:b1});const n=()=>rEl.getAnimations({subtree:true}).length>0?1:0,a=n();b1.hp-=9;b1.tr.dmg=1;hud();return[a,n()]}),[1,0]);
// a press held across a refresh still counts
await setup();await ev(()=>{b1=addB('turret',C+2,C+3);draw(.02);openRing({b:b1})});await p.waitForTimeout(250);const bx=await p.locator('#ring [data-a=trkhp]').boundingBox();await p.mouse.move(bx.x+31,bx.y+31);await p.mouse.down();await ev(()=>{b1.hp-=9;hud()});await p.mouse.up();assert.equal(await ev(()=>ringArm),'trkhp');
// every ring opens and stays on the screen, on a small phone and sideways
for(const v of[[320,568],[390,800],[740,360]]){await p.setViewportSize({width:v[0],height:v[1]});await setup();
 const bad=await ev(()=>{size();Object.keys(TREE).forEach(k=>TREE[k].forEach(t=>tech.add(t[0])));const out=[],see=n=>{draw(.02);if(!ringOn)return out.push(n+' closed');const top=$('top').getBoundingClientRect().bottom;/* a tray scrolls inside itself, so it's the tray that has to fit */for(const q of rEl.classList.contains('tray')?[rEl]:rEl.children){rEl.getAnimations().forEach(a=>a.finish());const r=q.getBoundingClientRect();if(q.tagName=='BUTTON'&&q.getAnimations)q.getAnimations().forEach(a=>a.finish());if(r.left<0||r.right>innerWidth||r.top<top-1||r.bottom>innerHeight)out.push(n+' '+(q.dataset.a||'card'))}};
  for(const t in B){if(t=='fire')continue;const x=addB(t,C+3,C+3);for(const w of t=='turret'?Object.keys(W):[0]){if(w)x.w=w;openRing({b:x});see(t+(w||''))}rmB(x)}openRing({b:HQ});see('fire');const r=recruit();for(const j in JOBS){r.dj=j;openRing({p:r});see(j)}return out});assert.deepEqual(bad,[],v+'')}
await p.setViewportSize({width:390,height:800});await ev(()=>size());
// refunds: all, then less with damage; half once built, less with damage; repairs count
await setup();assert.deepEqual(await ev(()=>{const t=o=>{const x=Object.assign(addB('shelter',C+4,C,o),{});return x},r=[];let x=t({con:5});r.push(refund(x));hurtB(x,maxHp(x)*.5/T.frail);if(x.gone)r.push('gone');else r.push(refund(x));if(!x.gone)rmB(x);x=t();r.push(refund(x));hurtB(x,maxHp(x)*.5);r.push(refund(x));mend(x,999);r.push(refund(x));return r}),[{wood:18,stone:6},{wood:9,stone:3},{wood:9,stone:3},{wood:5,stone:2},{wood:9,stone:3}]);
// every armour upgrade draws, and takes the last one's pieces off
await setup();assert.deepEqual(await ev(()=>{const r=[];draw(.02);const n=P.body.parent.children.length,m=P.A.children.length;while(gear.armour<GEAR.armour.v.length-1){for(const k of rks())res[k]=999;gearUp('armour');draw(.02);r.push([P.body.parent.children.length-n,P.A.children.length-m])}gear.armour=0;draw(.02);r.push(P.body.parent.children.length-n);return r}),[[1,0],[1,1],[1,1],[1,1],[1,1],[1,1],0]);
// every bow upgrade looks different in your hands
await setup();assert.equal(await ev(()=>{const r=new Set();for(gear.bow=1;gear.bow<GEAR.bow.v.length;gear.bow++){P.act='bow';draw(.02);r.add(P.tool.visible&&P.tool.geometry.uuid)}gear.bow=0;return r.has(false)?0:r.size}),6);
// the bow hangs on your back, unless it's in your hands, you're carrying a bag, or you have none
await setup();assert.deepEqual(await ev(()=>{const t=(l,act,w)=>{gear.bow=l;P.act=act;P.bag.wood=w;draw(.02);return!!(P.sling&&P.sling.visible)},r=[t(0,null,0),t(1,null,0),t(4,null,0),t(4,'bow',0),t(4,null,5),t(4,null,0),t(0,null,0)];P.act=null;return r}),[false,true,true,false,false,true,false]);
// wild builds pay back into the drop-off, so cancelling can't carry stock home
assert.deepEqual(await ev(()=>{const d=addB('depot',C+20,C);d.store={wood:30,stone:30,ore:0,fuel:0};const w=res.wood,ok=place('turret',C+22,C+2),s={...d.store};place('remove',C+22,C+2);return[ok,s.wood,d.store.wood,res.wood-w]}),[1,18,30,0]);
// god mode: plenty, no harm, no saving, and the real camp comes back
await setup();await ev(()=>{day=4;res.wood=77;save();sheet({k:'menu'})});const real=await ev(()=>localStorage.getItem(KEY));
await p.tap('[data-a="god:on"]');assert.equal(await ev(()=>res.iron),999);assert.deepEqual(await ev(()=>{hurtP(P,1e4);hurtB(HQ,1e5);return[P.hp,over]}),[100,false]);
await p.tap('[data-a="god:sp5"]');assert.equal(await ev(()=>gspeed),5);await p.fill('#gday','12');await p.tap('[data-a="god:day"]');assert.deepEqual(await ev(()=>[day,night,panel]),[12,false,null]);
assert.equal(await ev(()=>{const t=time;loop(lt+40);return Math.round((time-t)*100)}),20,'five steps a frame');
// spawner: every kind arrives by day, heads for the camp, and survives into the next morning's clean-up
const q=await ev(()=>{const c=k=>zs.filter(z=>z.k==k&&(z.goal=='fire'||z.goal=='farm')).length,b4=Object.fromEntries(Object.keys(ZK).map(k=>[k,c(k)]));window.cnt4=k=>c(k)-b4[k];godDo('open');return Object.keys(ZK)});
for(const k of q)await p.click(`[data-a="god:z${k}"]`);assert.deepEqual(await ev(q=>q.map(cnt4),q),q.map(()=>1));
await p.click('[data-a="god:n5"]');await p.click('[data-a="god:zwalk"]');assert.equal(await ev(()=>cnt4('walk')),6);
await p.click('[data-a="god:person"]');await p.click('[data-a="god:tech"]');await p.click('[data-a="god:map"]');assert.deepEqual(await ev(()=>[ppl.length>0,tech.size,seen.every(x=>x),zones.every(q=>q.seen)]),[true,70,true,true]);
assert(await ev(()=>{open_(null);const w=zs.filter(z=>z.k=='walk'&&z.goal=='fire'),d=()=>w.reduce((s,z)=>s+hyp(z.x-C,z.z-C),0),a=d();for(let i=0;i<60;i++)step(.05);return d()<a-6}),'walkers head for the fire');
assert(await ev(()=>{const n=zs.filter(z=>z.goal=='fire').length;godDo('dawn');const m=zs.filter(z=>z.goal=='fire').length;for(let i=0;i<100;i++)step(.05);return n>5&&m==n&&zs.every(z=>Number.isFinite(z.x)&&Number.isFinite(z.z))}),'raiders stay after dawn');
await ev(()=>{sheet({k:'god'})});await p.click('[data-a="god:clear"]');assert.equal(await ev(()=>raid()),false);
const cap=await ev(()=>{godDo('n20');for(let i=0;i<30;i++)godDo('zrun');open_(null);const n=zs.length,t=performance.now();for(let i=0;i<60;i++)step(.03);return[n,(performance.now()-t)/60]});assert.equal(cap[0],300);console.log('300 enemies: '+cap[1].toFixed(1)+' ms a step');
await ev(()=>{godDo('clear');godDo('dawn')});
await ev(()=>{godDo('dusk');step(.02)});assert.equal(await ev(()=>night),true);await ev(()=>{godDo('dawn');fresh();saveT=99;step(.02)});
const noAt=s=>s.replace(/"at":\d+/,'');assert.equal(noAt(await ev(()=>localStorage.getItem(KEY))),noAt(real),'save untouched');
await p.tap('#bGod');await p.tap('[data-a="god:off"]');assert.deepEqual(await ev(()=>[god,gspeed,day,res.wood,res.iron]),[false,1,4,77,0]);
// each extra player makes the attack bigger, and it all still arrives by half way through the night
await setup();assert.deepEqual(await ev(()=>{const night9=()=>{night=false;day=9;zs.forEach(z=>z.dead=2);sweep();god=true;dusk();const n=toSpawn.length;while(night&&toSpawn.length)step(.05);god=false;return[n,night&&time<T.night*.55]},link=()=>{const l={conn:{close(){}},key:'K'+net.links.length};seat(l);net.links.push(l);return l},a=night9(),x=link(),b=night9(),y=link(),z=link(),c=night9();[x,y,z].forEach(drop);return[a,b,c,pls.length]}),[[21,true],[32,true],[53,true],1]);
for(const k of['people','you','menu','log','help'])await ev(k=>sheet({k}),k);for(const t of ['turret','trader','depot','shed'])await ev(t=>{const x=addB(t,C+4,C+4);sheet({k:'info',b:x});rmB(x)},t);
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
