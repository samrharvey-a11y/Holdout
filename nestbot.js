// How hard is a nest? A skilled player, who charges, dodges and backs off when hurt, tries one: node nestbot.js [camp|solo] [tries] [file] [players]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{const p=await b.newPage({viewport:{width:390,height:800}});p.on('pageerror',e=>{process.exitCode=1;console.log('ERR',e.message)});await p.goto('file://'+__dirname+'/'+(process.argv[4]||'Holdout rough draft.html'));await p.waitForTimeout(400);
// day, weapon, armour, boots, soldiers, what the soldiers have learnt
for(const[d,w,a,bo,n,tech]of[[4,1,1,0,0,[]],[4,2,2,1,0,[]],[10,3,2,1,0,[]],[10,3,3,2,6,['train']],[16,4,4,3,6,['train','edge']],[16,4,4,3,0,['train','edge']],[24,5,5,4,8,['train','edge','shield']],[32,6,6,5,8,['train','edge','shield','steel']]])console.log(await p.evaluate(([gm,N1,d,w,a,bo,n,tk,np])=>{window.requestAnimationFrame=()=>0;Object.assign(opts,{gm,tips:false,pop:false});let won1=0,died=0,T1=0,hurt=0,lost=0;const act=(P,o,q,ux,uz)=>{const near=zs.filter(z=>!z.dead&&dist(z,P)<3),hit=near.find(z=>z.tell>0&&z.tell<3&&z.wu<.3&&dist(z,P)<(z.tell==2?slamR(z):1.8)+.2);
   if(P.hp<pmax()*.35)o.back=1;if(P.hp>pmax()*.85)o.back=0;let tx=q.x+ux*1.7,tz=q.z+uz*1.7;if(o.back){tx=o.home[0]+ux*8;tz=o.home[1]+uz*8}
   const e=hyp(tx-P.x,tz-P.z);inp.x=e>.3?(tx-P.x)/e:0;inp.z=e>.3?(tz-P.z)/e:0;
   if(hit&&tt>=(P.dcd||0)){const s=hyp(P.x-hit.x,P.z-hit.z)||1;if(dodgeDo()){P.rt=FT.roll;P.rx=o.back?inp.x:(P.x-hit.x)/s;P.rz=o.back?inp.z:(P.z-hit.z)/s}}
   else if(!o.back&&P.ch==null&&(near.length||dist(P,q)<2.6))swingDo(1);else if(P.ch!=null&&(tt-P.ch>FT.chg||tt<(P.open||0)))swingDo(0);
 };
 for(let g=0;g<N1;g++){reset();open_(null);day=d;for(const z of zs)z.dead=2;sweep();const q=zones.filter(q=>q.k=='nest').sort((a,b)=>hyp(a.x-C,a.z-C)-hyp(b.x-C,b.z-C))[0];for(const k of tk)tech.add(k);for(let i=1;i<np;i++){const p=newPl(PCOL[i],C+i);p.name='P'+i;pls.push(p)}for(const p of pls)Object.assign(p.gear,{weapon:w,armour:a,boots:bo});if(gs.w)Object.assign(gs.w,{rt:1e9,hn:99,q:[]});/* in solo, a weapon someone would have made by then */if(solo())P.gear.w={...PW(),h:['rock','axe','spike','saw','maul','blade','volt'][w],l:w>2?'grip':'pole',x:w>2?'nails':''};guards(q);reveal(q.x,q.z,14);while(ppl.length)S.remove(ppl.pop().g);
  // come from the side the camp is on
  const l=hyp(C-q.x,C-q.z),ux=(C-q.x)/l,uz=(C-q.z)/l,home=[q.x+ux*17,q.z+uz*17];pls.forEach((p,i)=>asPl(p,()=>{p.x=home[0]+i*1.5;p.z=home[1];p.hp=pmax();p.out=0}));for(let i=0;i<n;i++){const r=recruit();r.dj=r.nj='patrol';r.x=P.x+i%3;r.z=P.z+(i/3|0);r.sq=0}if(n)CMD.squad(0,'attack',q);
  const os=pls.map(()=>({home,back:0}));let t=0,h=P.hp;event=null;for(;t<100&&!q.dead&&!pls.every(p=>p.out>0)&&!over;t+=.05){time=5;night=false;res.food=99;pls.forEach((p,i)=>{if(!(p.out>0))asPl(p,()=>act(p,os[i],q,ux,uz))});
   step(.05);if(P.hp<h)hurt+=h-P.hp;h=P.hp}
  inp.x=inp.z=0;lost+=n-ppl.filter(p=>!p.down).length;if(q.dead){won1++;T1+=t}else if(P.out>0)died++}
 return`day ${d} gear ${w}${a}${bo} soldiers ${n}: nest gone ${won1}/${N1}${won1?' in '+(T1/won1|0)+' s':''}, killed ${died}, health lost ${(hurt/N1/pmax()).toFixed(1)} bars${n?', soldiers down '+(lost/N1).toFixed(1):''}`},[process.argv[2]||'camp',+process.argv[3]||6,d,w,a,bo,n,tech,+process.argv[5]||1]))}finally{await b.close()}})()
