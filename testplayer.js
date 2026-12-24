// Plays whole games by itself to check balance: node testplayer.js [games] [last day]
const {chromium}=require('playwright');const GAMES=+process.argv[2]||2,LAST=+process.argv[3]||14;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
await Promise.all([...Array(GAMES)].map(async(_,g)=>{const p=await(await b.newContext({viewport:{width:390,height:780}})).newPage();let n=0;p.on('pageerror',e=>{process.exitCode=1;n++<3&&console.log('ERR',e.stack.slice(0,400))});
await p.goto('file://'+__dirname+'/Holdout rough draft.html');await p.waitForTimeout(500);await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await p.waitForTimeout(100);
const out=await p.evaluate(LAST=>{reset();open_(null);R.render=()=>0;const L=[],DT=1/20;let n=0,wall=0,deaths=0,lost={},tl=performance.now(),mx=0;const D={};
 const oB=rmB;const B0=t=>blds.filter(b=>b.t==t).length;
 const spot=(t,r0,r1,f)=>{for(let i=0;i<50;i++){const r=rnd(r0,r1),a=rnd(0,6.28),x=C+Math.cos(a)*r|0,z=C+Math.sin(a)*r|0;if(f&&!f(x,z))continue;if(!whyNot(t,x,z))return place(t,x,z)}return 0};
 const near4=(x,z)=>blds.some(b=>b.t=='farm'&&Math.abs(b.x-x)+Math.abs(b.z-z)==1);
 const mv=(x,z,s)=>goTo(P,x,z,s,DT,GEAR.boots.v[gear.boots]);
 const think=()=>{const day1=!night&&time<T.day-15;
  const st=blds.filter(armed).length,TW=Math.min(2+Math.floor(day*.8),12);
  if(ppl.length>=CAMP[camp].cap&&camp<4&&B0('turret')>1){if(can(CAMP[camp+1].c))campUp();else if(['wood','stone','scrap'].some(k=>res[k]<(CAMP[camp+1].c[k]||0))&&day<12&&!(has('carts')&&(!B0('shed')||!wildDepots().length)))return}
  if(!B0('turret'))spot('turret',4,6);else if(B0('farm')<Math.min(1+ppl.length*.8,9))spot('farm',4,6,B0('farm')%4?near4:null);else if(st<TW&&st<ppl.length+2)spot('turret',5,Math.min(7,CAMP[camp].r-1));
  else if(beds()<=ppl.length+1&&beds()<CAMP[camp].cap&&B0('shelter')<7)spot('shelter',4,CAMP[camp].r-1);else if(!B0('hut')&&day>1)spot('hut',4,8);
  else if(has('clinic')&&!B0('clinic'))spot('clinic',5,9);else if(has('carts')&&!B0('shed'))spot('shed',5,9);else if(has('smelt')&&!B0('smelter')&&res.ore>3)spot('smelter',5,10);else if(has('trade')&&!B0('trader'))spot('trader',4,9);else if(has('pens')&&B0('pen')<1)spot('pen',5,9);
  else if(day>3&&camp<4&&can(CAMP[camp+1].c))campUp();
  if(has('carts')&&B0('shed')&&day1){for(const q of zones)if(q.seen&&['quarry','wreck'].includes(q.k)&&!blds.some(b=>b.t=='depot'&&hyp(b.x-q.x,b.z-q.z)<8)&&wildDepots().length<2){for(let x=-6;x<7;x++)for(let z=-6;z<7;z++)if(hyp(x,z)>4.4&&hyp(x,z)<6.5&&!whyNot('depot',q.x+x,q.z+z)&&!foes(q.x+x,q.z+z,3)){place('depot',q.x+x,q.z+z);x=z=9}}}
  if(day>2&&res.wood>50&&wall<2){const r=9;let k=0;for(let i=-r;i<=r;i++)for(const[x,z]of[[i,-r],[i,r],[-r,i],[r,i]]){if(G[idx(C+x,C+z)])continue;const nn=nat[idx(C+x,C+z)];if(nn&&res.wood>50)rmNat(nn);const t=i==0?'gate':'wall';if(res.wood>30&&place(t,C+x,C+z)===1)k++}}
  for(const[b2,i]of[['Community',0],['Community',1],['Food',0],['Defence',0],['Defence',1],['Industry',0],['Community',2],['Industry',1],['Defence',2],['Food',2],['Food',1],['Community',3],['Defence',3],['Food',3],['Community',4],['Defence',4],['Industry',2],['Industry',3],['Defence',5],['Food',6],['Community',5],['Food',4],['Food',5],['Community',6],['Industry',4],['Industry',5],['Defence',6],['Industry',6],['Frontier',0],['Frontier',2],['Frontier',1],['Frontier',3],['Frontier',4],['Frontier',5],['Frontier',6]])if(research(b2,i))break;
  for(const x of blds)if(x.t=='turret'&&ready(x)){if(x.w=='bow'&&day>2)setW(x,'xbow');else if(x.w=='xbow')setW(x,Math.random()<.5?'ballista':'repeater');else for(const w of W[x.w].next)setW(x,w);if(day>3&&res.wood>60)track(x,pickR(['dmg','rate']))}
  for(const x of blds)if(x.t=='shed'&&res.wood>80)for(const i of SHEDUP[x.lv])lvUp(x,i);if(has('shaft')&&!B0('mine'))for(const q of zones)if(q.k=='quarry'&&!whyNot('mine',q.x,q.z))place('mine',q.x,q.z);if(day>3)for(const k in GEAR)if(res.wood>50)gearUp(k);const tr=blds.find(b=>b.t=='trader');if(tr&&res.food>eat()+60)CMD.deal(tr,'food','scrap');
  if(n%200==0){for(const q of ppl)q.dj='rest';suggest();if(wildDepots().length&&nests()&&day>11&&squads[0].o=='patrol')CMD.squad(0,'attack',zones.filter(q=>q.k=='nest'&&!q.dead).sort((a,b)=>hyp(a.x-C,a.z-C)-hyp(b.x-C,b.z-C))[0])}};
 while(!over&&day<LAST+1&&n<1e6){n++;const d0=day,pn=ppl.length;if(n%20==0)think();inp.x=inp.z=0;
  if(!(P.out>0)){const e=nearest(zs,P,5,z=>!z.dead);if(night){const fr=b=>armed(b)&&ready(b)&&!isWild(b)&&!ppl.some(q=>q.job2===b),hz=nearest(zs,{x:C,z:C},30,z=>!z.dead&&z.goal!='guard'&&z.goal!='wild');const t=hz&&nearest(blds,hz,99,b=>fr(b)&&dist(cen(b),hz)<gRange(b)-.5)||(!hz||hyp(hz.x-C,hz.z-C)>6)&&nearest(blds,hz||P,99,fr);if(hz&&!t)mv(hz.x,hz.z,1.3);else if(t)mv(t.x+.5,t.z+.5,1.1);else mv(C,C,3)}
   else if(ppl.some(p=>p.down)){const d=ppl.find(p=>p.down);mv(d.x,d.z,1)}
   else if(time>T.day-14)mv(C,C,3);else if(sum(P.bag)>=bagCap()){const d=nearest(drops(),P,99,o=>o.hq||!isWild(o)),c=cen(d);mv(c.x,c.z,1.9)}
   else{const c=nearest(blds,P,99,b=>b.con>0&&!isWild(b)),f=(res.food<eat()+4&&!ppl.some(p=>p.dj=='farmer'))&&nearest(blds,P,99,b=>b.t=='farm'&&ready(b)&&!b.by);if(c)mv(c.x+.5,c.z+.5,1.4);else if(f)mv(f.x+.5,f.z+.5,1);else if(event&&day<30&&!foes(event.x,event.z,day<4?4:0)&&time<50)mv(event.x+.5,event.z+.5,1.3);
    else if(day>=3&&zones.filter(q=>q.seen&&q.k!='nest').length<3&&time<55&&!e){const q=zones.filter(q=>!q.seen&&(q.k=='quarry'||q.k=='wreck')).sort((a,b)=>hyp(a.x-C,a.z-C)-hyp(b.x-C,b.z-C))[0];if(q)mv(q.x,q.z,7)}
    else{const k=res.stone<res.wood*.6?'stone':'wood';if(!D.n||nat[idx(D.n.x,D.n.z)]!==D.n||D.k!=k){D.k=k;D.n=null;let bd=1e9;for(const o of nat)if(o&&!o.rich&&o.k==k&&seen[idx(o.x,o.z)]){const d=hyp(o.x-P.x,o.z-P.z)+hyp(o.x-C,o.z-C)*.6;if(d<bd){bd=d;D.n=o}}}if(D.n)mv(D.n.x+.5,D.n.z+.5,1.2)}}}
  const s0=performance.now();step(DT);const s1=performance.now()-s0;if(s1>mx)mx=s1;for(const z of zs)z.g.visible=true;if(ppl.length<pn&&day==d0)deaths+=pn-ppl.length;
  if(day!=d0)L.push(`d${day} fire${HQ.hp|0} ppl${ppl.length}/${room()} w${res.wood} s${res.stone} f${res.food}${hungry?'HUNGRY':''} sc${res.scrap} o${res.ore} i${res.iron} fu${res.fuel} | st${blds.filter(armed).length} dep${wildDepots().length} tech${tech.size} camp${camp} nests${nests()} dead${deaths} z${zs.length} | ${['farmer','gatherer','transporter','patrol','crafter','foreman'].map(j=>j.slice(0,2)+ppl.filter(p=>p.dj==j).length).join(' ')} hurt${ppl.filter(p=>p.patient).length} maxms${mx|0}`)}
 return L.join('\n')+(over?`\nOVER day${day} ${won?'WON':'LOST'}`:'')+` ${(performance.now()-tl|0)}ms for ${n} steps`},LAST);
if(!/^d2 /.test(out))process.exitCode=1;console.log('--- game '+(g+1)+'\n'+out)}));await b.close()})()
