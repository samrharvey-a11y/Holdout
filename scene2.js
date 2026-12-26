const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true});let n=0;p.on('pageerror',e=>{process.exitCode=1;n++<4&&console.log('ERR',e.stack.slice(0,500))});
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(400);await p.tap('#bNew');await p.tap('#fresh');const ev=f=>p.evaluate(f);
// real touch: build mode placement
await p.tap('#bBuild');await p.waitForTimeout(100);await p.tap('#ring [data-a=putturret]');const q=await ev(()=>{for(let x=C+1;x<C+5;x++)for(let z=C+2;z<C+6;z++)if(nat[idx(x,z)])rmNat(nat[idx(x,z)]);return scr(C+2.5,0,C+3.5)});await p.touchscreen.tap(q[0],q[1]);await p.waitForTimeout(200);console.log('touch build',await ev(()=>blds.map(b=>b.t+b.con.toFixed(1))+' tip:'+$('tip').textContent));assert.equal(await ev(()=>blds.filter(b=>b.t=='turret').length),1,'bow stand placed');await p.tap('#tdone');
await ev(()=>{const r=recruit();r.x=C+2;r.z=C+3});await p.waitForTimeout(1800);const s=await ev(()=>{const c=ppl[0].g.position;return scr(c.x,.7,c.z)});await p.touchscreen.tap(s[0],s[1]);await p.waitForTimeout(150);console.log('tap person',await ev(()=>$('ring').textContent));await p.tap('#ring [data-a=jobd]');assert.equal(await ev(()=>$('sh').textContent==ppl[0].name),true,'person sheet');await p.tap('[data-a=setdfarmer]');assert.equal(await ev(()=>ppl[0].dj),'farmer');await p.tap('#sclose');
console.log(await ev(()=>{window.requestAnimationFrame=()=>0;window.R0=R.render.bind(R);window.run=s=>{R.render=()=>0;for(let i=0;i<s*30;i++){step(1/30);if(over)break;if(i%2==0)draw(1/15)}R.render=R0;draw(.02);hud()};
 Object.assign(res,{wood:900,stone:900,scrap:900,food:900,iron:200,fuel:40});tech.add('carts').add('smelt').add('pens');const z=zones.find(q=>q.k=='quarry');for(const w of zs)if(hyp(w.x-z.x,w.z-z.z)<24)w.dead=2;sweep();reveal(z.x,z.z,10);
 let d;for(let x=-7;x<8&&!d;x++)for(let y=-7;y<8&&!d;y++)if(hyp(x,y)>4.5&&!whyNot('depot',z.x+x,z.z+y)&&place('depot',z.x+x,z.z+y)===1)d=blds[blds.length-1];
 let sh;for(let i=0;i<300&&!sh;i++){const x=C+rnd(-8,8)|0,y=C+rnd(-8,8)|0;if(place('shed',x,y)===1)sh=1}for(const b of blds)if(b.con)b.con=.01;
 for(let i=0;i<4;i++){const r=recruit();r.dj=['gatherer','gatherer','transporter','patrol'][i];r.x=z.x+i-2;r.z=z.z+1;look(r);r.focus='ore'}
 let k=0;for(let i=0;i<60&&k<3;i++){const x=d.x+rnd(-4,4)|0,y=d.z+rnd(-4,4)|0;if(place('turret',x,y)===1)k++}for(let i=-3;i<3;i++)place('wall',d.x+i,d.z+4);
 P.x=z.x+1;P.z=z.z+2;const r0=res.ore;time=5;run(14);window.Z=z;const a=JSON.stringify(d.store);time=20;run(35);window.oreHome=res.ore-r0;return[a,JSON.stringify(d.store),'ore home',res.ore-r0,ppl.map(p=>p.dj+':'+p.act+(p.back?'back':'')).join()].join(' ')}));
assert(await ev(()=>oreHome)>0,'ore carted home');
await ev(()=>{const t=ppl.find(p=>p.dj=='transporter');for(let i=0;i<900&&!(t&&t.cart&&hyp(t.x-C,t.z-C)>12);i++)run(.1);if(t){P.x=t.x+1;P.z=t.z+1.5}run(.3);cx.x=P.x;cx.z=P.z;draw(.01)});await p.screenshot({path:'e1.png'});
await ev(()=>{P.x=Z.x+1;P.z=Z.z+2;run(1);cx.x=P.x;cx.z=P.z;draw(.01)});await p.screenshot({path:'e2.png'});
await ev(()=>{day=17;wx='rain';for(let i=0;i<200;i++){R.render=()=>0;draw(.05)}R.render=R0;const d=zones.find(q=>q.k=='den');P.x=d.x+4;P.z=d.z+4;P.hp=100;reveal(d.x,d.z,9);run(.8);cx.x=d.x+1;cx.z=d.z+3;draw(.01)});await p.screenshot({path:'e3.png'});
console.log(await ev(()=>{const o=[];gear.weapon=6;gear.armour=4;for(const q of zones.filter(q=>q.k=='nest')){P.out=0;P.g.visible=true;P.hp=270;P.x=q.x+2;P.z=q.z+1;reveal(q.x,q.z,8);let i=0;while(!q.dead&&i++<9000&&!over){P.hp=270;night=false;time=30;P.x=q.x+2.2;P.z=q.z+.6;step(1/30)}o.push(q.dead,i)}return o+' '+over+' '+panel+' '+$('eh').textContent}));
assert.deepEqual(await ev(()=>[nests(),won,panel,$('eh').textContent]),[0,true,'pEnd','The nests are gone']);
await ev(()=>{open_(null);const q=zones.find(q=>q.k=='nest');});await ev(()=>showMap(1));await p.screenshot({path:'e4.png'});
await b.close()})()
