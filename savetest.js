const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=f=>p.evaluate(f),open=async()=>{await p.waitForTimeout(400);await ev(()=>{window.requestAnimationFrame=()=>0})};
const day=()=>ev(()=>{const s=getSave();return s&&s.day});
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await open();
await p.click('#bNew');await p.click('#fresh');assert.equal(await ev(()=>panel),null,'no save: one tap starts');
// carried goods reach the pool once, and saving doesn't change the live game
assert.deepEqual(await ev(()=>{const r=recruit();r.cart={wood:0,stone:0,ore:50,fuel:0};r.bag.wood=7;const w=res.wood;save();save();const live=res.ore;reset(getSave());const a=[live,res.ore,res.wood-w];save();reset(getSave());return[...a,res.ore]}),[0,50,7,50]);
// losing, then retrying, leaves time before night
const t=await ev(()=>{day=9;time=T.day-.01;step(.05);const n=night;hurtB(HQ,1e6);const o=over;$('retry').click();let s=0;while(!night&&s<50){step(.05);s+=.05}return{n,o,s}});assert(t.n&&t.o);assert(t.s>9&&t.s<11,'seconds before night: '+t.s);
assert.equal(await ev(()=>{time=30;night=false;save();reset(getSave());return time}),30);
// game over screen: two taps, and the warning resets for the next game over
await ev(()=>{hurtB(HQ,1e6)});await p.click('#again');assert.equal(await day(),9);await p.click('#retry');await ev(()=>hurtB(HQ,1e6));assert.equal(await p.textContent('#again'),'Start from day 1');await p.click('#again');assert.equal(await day(),9);await p.click('#again');assert.equal(await day(),null);
// start screen: two taps
await ev(()=>{day=9;save()});await p.reload();await open();await p.click('#bNew');await p.click('#fresh');assert.equal(await day(),9);assert.match(await p.textContent('#fresh'),/again/);await p.click('#fresh');assert.equal(await day(),null);assert.equal(await ev(()=>panel),null);
const setup=()=>ev(()=>{reset();open_(null);time=20;for(const n of nat)if(n&&(hyp(n.x-C,n.z-C)<12||hyp(n.x-C-20,n.z-C)<9))rmNat(n);Object.assign(res,{wood:500,stone:500,ore:0,fuel:0});tech.add('carts');reveal(C+20,C,6)});
// an unfinished building pays back in full, and wild stock is left in a pile
await setup();assert.deepEqual(await ev(()=>{const x=[C+4,C+5,C+6].find(x=>place('shelter',x,C)===1),a=res.wood;place('remove',x,C);return[a,res.wood]}),[482,500]);
assert.deepEqual(await ev(()=>{const d=addB('depot',C+20,C);d.store={wood:20,stone:20,ore:15,fuel:5};place('remove',d.x,d.z);return[res.ore,piles.length,sum(piles[0].s)]}),[0,1,60]);
// changing a carter's job drops the load where they stand
await setup();assert.deepEqual(await ev(()=>{const r=recruit();r.dj='transporter';r.cart={wood:0,stone:0,ore:50,fuel:0};r.x=C+20;r.z=C;r.dj='builder';step(.02);return[res.ore,r.cart,piles.length,piles[0].s.ore,Math.round(piles[0].x-C)]}),[0,null,1,50,20]);
// the fallen stay down, in the same place, after a reload
await setup();const dn=await ev(()=>{const r=recruit();r.x=C+15;r.z=C+3;hurtP(r,9999);r.down=5;save();reset(getSave());const q=ppl[0];const a=[q.down,q.x-C,q.z-C];q.down=.01;step(.05);return[...a,ppl.length]});assert.deepEqual(dn,[5,15,3,0]);
// a blocked save says so once, and the menu says so until saving works again
await setup();assert.deepEqual(await ev(()=>{const o=Storage.prototype.setItem,n=()=>log.filter(l=>l.includes('can\'t save')).length;Storage.prototype.setItem=()=>{throw Error('full')};save();save();const menu=()=>{sheet({k:'menu'});return $('sbody').textContent.includes(NOSAVE)},a=[n(),menu()];Storage.prototype.setItem=o;save();return[...a,menu()]}),[1,true,false]);
// explosions share one shape
await setup();assert.equal(await ev(()=>{const go=()=>{blast(P.x,P.z,1,0,0);draw(.02);for(let j=0;j<20;j++)stepB(.05)};go();const a=R.info.memory.geometries;for(let i=0;i<20;i++)go();return R.info.memory.geometries-a}),0);
assert.deepEqual(errs,[]);console.log('ok')}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
