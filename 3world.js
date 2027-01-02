/* ================= state ================= */
let G,nat,seen,flow,flowF,flowW,flowU,blds,zs,ppl,shots,ruins,zones,piles,res,tech,rs,P,HQ,camp,day,time,night,toSpawn,spawnT,sides,over,endless,won,kills,dirtyT=0,flowDirty,gridV=0,seenDirty,wx,mode=null,panel='pStart',event,boom=[],parts=[],gear,hungry,tt=0,saveT=0,enc=0,log=[];
/* pls = everyone playing, P = the player this screen (or the current step) belongs to. mates = what each friend had, kept for when they come back */
let pls=[],mates={},nids=1;
/* squads: o = patrol, guard, follow or attack. bell: 1 = ringing, 2 = ringing and raiders have come. rung = work is slow tomorrow, weary = it's slow today. glut = how worn each trade is */
/* lev = difficulty, land = which map, wat = its water. nwx = tomorrow's weather, chill = too little wood in a cold snap. quest = the job a survivor has asked for */
let lev=1,land='forest',wat=new Uint8Array(N*N),nwx='clear',chill=0,quest=null,questT=0,boltT=0;
/* choices kept on this device: difficulty and map for the next camp, and how far through the tutorial you are */
/* gs = the kind of game being played, see 4story.js */
let gs=null,/* see feats() */zkWas=null;
const KEY0={wall:'1',gate:'2',turret:'3',trap:'4',farm:'5',shelter:'6',depot:'7',hut:'8'};
const opts={diff:1,size:80,land:'forest',tips:true,tutS:0,seenS:0,fs:0,die:'bed',sbest:0,hc:false,sfx:.7,bg:.4,gm:'camp',len:2,pop:true,/* the jobs panel on a big screen */jobs:true,/* which key starts placing each building, on a computer */keys:{...KEY0},/* gained and used a minute, under each resource */rate:false,best:null,/* the best score in each way to play */hi:{},/* how many of each enemy you've killed, and your achievements: see 5zoo.js */zoo:{},feat:[],/* phones start without it, to save their battery, and so do computers with no graphics card */px:false,hq:matchMedia('(pointer:fine)').matches&&realGPU()};try{const o=JSON.parse(localStorage.getItem('holdout-opts'));if(o){if(DIFF[o.diff])opts.diff=o.diff;if(Object.hasOwn(LAND,o.land))opts.land=o.land;if(SIZE[o.size])opts.size=+o.size;opts.tips=o.tips!==false;opts.tutS=o.tutS|0;opts.seenS=o.seenS|0;opts.fs=o.fs|0;opts.sbest=o.sbest|0;if(Object.hasOwn(DIE,o.die))opts.die=o.die;opts.hc=!!o.hc;opts.pop=o.pop!==false;if(typeof o.hq=='boolean')opts.hq=o.hq;opts.px=o.px===true;if(['camp','solo','story','trek','rival','horde','daily'].includes(o.gm))opts.gm=o.gm;if([0,1,2].includes(o.len))opts.len=o.len;opts.best=o.best||null;if(o.hi&&typeof o.hi=='object')opts.hi=Object.fromEntries(Object.entries(o.hi).filter(([g,n])=>Object.hasOwn(MODE,g)&&n>0).map(([g,n])=>[g,n|0]));if(o.zoo&&typeof o.zoo=='object')opts.zoo=Object.fromEntries(Object.entries(o.zoo).filter(([k,n])=>Object.hasOwn(ZK,k)&&n>0).map(([k,n])=>[k,n|0]));if(Array.isArray(o.feat))opts.feat=o.feat.filter(k=>typeof k=='string');if(o.keys&&typeof o.keys=='object')opts.keys=Object.fromEntries(Object.entries(o.keys).filter(([t,k])=>/^[a-z:]+$/.test(t)&&/^[a-z0-9]$/.test(k)));for(const k of['sfx','bg'])if(o[k]>=0&&o[k]<=1)opts[k]=o[k]}}catch(e){}
const keep=()=>{try{localStorage.setItem('holdout-opts',JSON.stringify(opts))}catch(e){}};
/* hc = hardcore. use = what came in and went out, [today, yesterday], each {wood:[in,out]}. had = the stock last time we looked */
let hc=false,use=[{},{}],had=null;/* the last minute's ins and outs, for the top of the screen */let flo=null;
let squads,bell,rung,weary,glut,raiders=false,softT=0;
/* anyone from last night who hasn't reached the camp yet still counts */const raid=()=>!night&&toSpawn.length>0||zs.some(z=>!z.dead&&(z.goal=='fire'||z.goal=='farm'));
/* links = the host's friends, one each */
const net={role:null,on:false,links:[],msg:'',code:''},relay=(...a)=>{for(const l of net.links)if(l.ev.length<200)l.ev.push(a)};
/* run something as another player, then switch back */
function asPl(q,f){const o=[P,gear,inp];P=q;gear=q.gear;inp=q.inp;try{return f()}finally{[P,gear,inp]=o}}
const newPl=(c,x)=>{const p=Object.assign(person(c,x,HZ+2),{c,x,z:HZ+2,hp:100,cd:0,out:0,tp:0,pl:1,bag:emptyBag(),gear:{weapon:0,armour:0,bow:0,bag:0,boots:0},inp:{x:0,z:0}});setTool(p,'club');return p};
const has=k=>!!tech&&tech.has(k),season=()=>gs&&gs.rule=='winter'?3:((day-1)/T.seasonDays|0)%4,winter=()=>season()==3;
const isWild=b=>!solo()&&(b.t=='span'||hyp(b.x+.5-C,b.z+.5-C)>CAMP[camp].r);
const blk=(x,z)=>{const b=G[idx(x,z)];return b&&(b.hq||solidT(b.t))?b:null};
/* nothing walks through water or old walls */
const hard=i=>wat[i]==1||wat[i]==3||!!nat[i]&&(nat[i].k=='ruin'||nat[i].k=='tower'),yld=n=>n.k=='ruin'||n.k=='tower'?'stone':n.k=='fuel'&&solo()?'scrap':n.k;
/* the nearest square to x,z that you can stand on */
/* dry ground near here for something to turn up on, and never in among buildings */
function dry(x,z){for(const gap of[4,0])for(let r=0;r<16;r+=.7)for(let a=0;a<6.28;a+=r?.5:7){const X=clamp(x+Math.cos(a)*r,1,N-2),Z=clamp(z+Math.sin(a)*r,1,N-2),i=idx(X|0,Z|0);if(!hard(i)&&(flow[i]<1e8||N>80)&&!(gap&&blds.some(b=>Math.abs(b.x+.5-X)<gap&&Math.abs(b.z+.5-Z)<gap)))return[X,Z]}return[x,z]}
/* where zombies set out from: r squares from x,z at angle a, or further, until it's well clear of everything built and everyone alive */
function farOff(x,z,a,r){let X,Z;do{X=clamp(x+Math.cos(a)*r,2,N-3);Z=clamp(z+Math.sin(a)*r,2,N-3);r+=3}while(r<120&&[...blds,...bodies()].some(o=>hyp(o.x-X,o.z-Z)<14));return dry(X,Z)}
const cen=o=>o.hq?{x:HX,z:HZ}:{x:o.x+.5,z:o.z+.5};
const dist=(a,b)=>hyp(a.x-b.x,a.z-b.z);
function maxHp(b){return b.hq?b.max:B[b.t].hp*(WALLS[b.t]?[1,2.2,4.4][wallL(b.mt)]:b.t=='cure'&&has('casing')?2:1)*(1+.4*((b.tr&&b.tr.hp)||0))*(gs.rule=='glass'?.5:1)}
function addNat(x,z,k,n,rich){const i=idx(x,z),s=rnd(.88,1.2),r=rnd(0,6);for(const l of net.links)l.nat.push([x,z,k,n,rich]);nat[i]={x,z,k,n:n||(rich?90:k=='wood'?12:14),rich,s,r,g:null};/* on the big map, only what's near you is drawn: see natNear */if(N==80||nearCam(x,z))natG(nat[i]);flowDirty=true}
function natG(n){const k=n.k+(n.rich?'R':solo()&&n.k=='wood'&&hillAt(n.x,n.z,2)?'M':solo()&&n.k=='wood'&&hillAt(n.x,n.z,4)?'S':solo()&&n.k=='wood'&&hillAt(n.x,n.z,5)?'P':''),g=n.g=group(n.x+.5,n.z+.5);mk(g,'N'+k,NATP[k]);g.scale.setScalar(n.s);g.rotation.y=n.r;g.visible=!!seen[idx(n.x,n.z)];if(N>80)shown.add(n)}
function rmNat(n){for(const l of net.links)l.nat.push([idx(n.x,n.z)]);S.remove(n.g);nat[idx(n.x,n.z)]=null;flowDirty=true;gridV++}
/* a gate lines up with what's beside it, whichever was built first */
const faceG=b=>{const v=!!(blk(b.x,b.z-1)||blk(b.x,b.z+1)),h=!!(blk(b.x-1,b.z)||blk(b.x+1,b.z)),was=!!b.vert;b.vert=v!=h?v:was;return b.vert!=was};
function addB(t,x,z,o){const b=Object.assign({t,x,z,lv:1,st:0,cd:0,deals:4,con:0,tr:{}},o);if(t=='turret'&&!b.w)b.w='bow';if(t=='depot'&&!b.store)b.store={wood:0,stone:0,ore:0,fuel:0};if(t=='pen'&&b.n==null){b.n=1;b.care=0}if(MACH[t]){b.inq=b.inq||{};b.out=b.out||{}}if(t=='belt'&&b.dir==null)b.dir=0;if(b.hp==null)b.hp=maxHp(b);G[idx(x,z)]=b;if(t=='gate')faceG(b);bmesh(b);for(const[i,j]of[[0,1],[1,0],[0,-1],[-1,0]]){const g=inb(x+i,z+j)&&G[idx(x+i,z+j)];if(g&&g.t=='gate'&&faceG(g))bmesh(g)}blds.push(b);flowDirty=true;gridV++;return b}
function rmB(b){S.remove(b.g);if(b.t=='belt')beltV++;G[idx(b.x,b.z)]=null;b.gone=1;blds.splice(blds.indexOf(b),1);flowDirty=true;gridV++}
const ready=b=>!b.con&&!b.gone;
function reveal(x,z,r){x|=0;z|=0;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(a*a+c*c>r*r+1)continue;const X=x+a,Z=z+c;if(!inb(X,Z))continue;const i=idx(X,Z);if(!seen[i]){seen[i]=1;seenDirty=1;for(const l of net.links)l.seen.push(i);if(nat[i]&&nat[i].g)nat[i].g.visible=true}}
 for(const q of zones)if(!q.seen&&hyp(q.x-x,q.z-z)<r+1){q.seen=1;q.g.visible=true;say('Found: '+ZONE[q.k][0]+'. '+zoneD(q)+'.',6);snd('up')}}
function paintFog(){seenDirty=0;seenN++;for(let z=0;z<N;z++)for(let x=0;x<N;x++){const j=((N-1-z)*N+x)*4;fogD[j]=4;fogD[j+1]=6;fogD[j+2]=4;fogD[j+3]=seen[idx(x,z)]?0:222}fogT.needsUpdate=true;miniBase=null}
let miniBase=null;

/* ================= zombie routes: distance fields ================= */
const hq4=[[C-1,C-1],[C,C-1],[C-1,C],[C,C]],heapI=new Int32Array(60000),heapV=new Float32Array(60000);
/* one sorted queue, shared by both route finders */
let hN=0;
function push1(i,v){let k=hN++;while(k){const p=(k-1)>>1;if(heapV[p]<=v)break;heapV[k]=heapV[p];heapI[k]=heapI[p];k=p}heapV[k]=v;heapI[k]=i}
function pop1(){const n=--hN;if(n){const lv=heapV[n],li=heapI[n];let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&heapV[c+1]<heapV[c])c++;if(heapV[c]>=lv)break;heapV[k]=heapV[c];heapI[k]=heapI[c];k=c}heapV[k]=lv;heapI[k]=li}}
/* F.sc keeps the costs a route was made with. Walls change strength later, and mixing old routes with new costs leaves zombies pacing */
/* max = how far out to work, so a big map stays quick */
function field(F,src,max=1e9){F.fill(1e9);F.sc=F.sc||new Float32Array(N*N);hN=0;
 for(const i of src){F[i]=0;push1(i,0)}
 while(hN){const i=heapI[0],v=heapV[0];pop1();
  if(v>max)break;if(v>F[i]+.001)continue;const x=i%N,z=i/N|0,st=v?stepCost(i):0;F.sc[i]=st;
  for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const X=x+a,Z=z+c;if(!inb(X,Z))continue;const j=idx(X,Z);if(hard(j)||a&&c&&(blk(X,z)||blk(x,Z)||hard(idx(X,z))||hard(idx(x,Z))))continue;const w=v+st+(a&&c?1.42:1);if(w<F[j]-.001&&hN<59000){F[j]=w;push1(j,w)}}}}
const stepCost=i=>{const b=G[i];return b&&!b.hq&&solidT(b.t)?b.t=='cage'?500:4+b.hp/16:nat[i]?7:0};
/* the camp is overrun: far more of them inside than there are people standing. They stop picking at things and go for the fire */
let rout=false;
function routF(){const R=CAMP[camp].r,n=zs.filter(z=>!z.dead&&(z.goal=='fire'||z.goal=='farm')&&hyp(z.x-HX,z.z-HZ)<R*.8).length,d=bodies().filter(p=>!(p.out>0)&&hyp(p.x-HX,p.z-HZ)<R+3).length+ppl.filter(p=>!p.down&&!p.patient&&(p.mount||p.want=='spear')).length,was=rout;rout=rout?n>d:n>4&&n>d*2;if(rout&&!was)say('They\'re going for the fire.',4)}
const needF=()=>night||zs.some(z=>z.goal=='farm');
/* raiders look for buildings that nobody is covering */
const guarded=b=>{const c=cen(b);return blds.some(o=>armed(o)&&ready(o)&&(o.op||has('auto')&&res.fuel>0)&&dist(cen(o),c)<gRange(o)*.7)||ppl.some(p=>p.want=='spear'&&!p.down&&dist(p,c)<5)||bodies().some(p=>!(p.out>0)&&dist(p,c)<4)};
const softF=()=>field(flowU,blds.filter(b=>!isWild(b)&&b.t!='wall'&&b.t!='gate'&&b.t!='trap'&&!guarded(b)).map(b=>idx(b.x,b.z)));
/* in solo, an empty cage draws in whatever it can catch. With one waiting (cageN), the rest follow flowW, which leaves cages out */let cageN=0;
function calcFlow(){flowDirty=false;if(solo()){const at=b=>idx(b.x,b.z),l=[...hq4.map(([x,z])=>idx(x,z)),...blds.filter(b=>MACH[b.t]&&b.t!='cage').map(at)],c=blds.filter(b=>b.t=='cage'&&!b.held&&!b.con&&!b.off&&total(b.out)<20).map(at);cageN=c.length;if(cageN)field(flowW,l,75);return field(flow,[...l,...c],75)}zs.some(z=>z.soft)&&softF();field(flow,hq4.map(([x,z])=>idx(x,z)));needF()&&field(flowF,blds.filter(b=>b.t=='farm'||b.t=='pen').map(b=>idx(b.x,b.z)));(night||zs.some(z=>z.goal=='wild'))&&field(flowW,wilds().map(b=>idx(b.x,b.z)))}
const wilds=()=>blds.filter(b=>isWild(b)&&b.t!='wall'&&b.t!='gate'&&b.t!='trap');

/* ================= routes for your people (A*) ================= */
let aG=new Float32Array(N*N),aP=new Int32Array(N*N),aS=new Int32Array(N*N),aN=0;
const shut=i=>{const b=G[i];return !!(nat[i]||wat[i]==1||b&&(b.hq||solidT(b.t)&&b.t!='gate'&&b.t!='trap'))};
function route(sx,sz,tx,tz){const s=idx(sx,sz),t=idx(tx,tz);if(s==t)return[];aN++;hN=0;
 const H=i=>{const a=Math.abs(i%N-tx),b=Math.abs((i/N|0)-tz);return Math.max(a,b)+.42*Math.min(a,b)};aG[s]=0;aS[s]=aN;aP[s]=-1;push1(s,H(s));const thq=blk(tx,tz)&&blk(tx,tz).hq;
 while(hN){const i=heapI[0],v=heapV[0];pop1();
  if(i==t||thq&&G[i]===HQ){const p=[];let j=i;while(j!=s&&j>=0){p.push(j);j=aP[j]}return p.reverse()}
  if(v>aG[i]+H(i)+.01)continue;const x=i%N,z=i/N|0;
  for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const X=x+a,Z=z+c;if(!inb(X,Z))continue;const j=idx(X,Z);if(j!=t&&shut(j)&&!(thq&&G[j]===HQ))continue;if(a&&c&&(shut(idx(X,z))||shut(idx(x,Z))))continue;const w=aG[i]+(a&&c?1.42:1);if(aS[j]!=aN||w<aG[j]-.001){aS[j]=aN;aG[j]=w;aP[j]=i;if(hN<59000)push1(j,w+H(j))}}}
 return null}
function clearLine(a,x,z){const d=hyp(x-a.x,z-a.z),n=Math.ceil(d/.3);for(let i=1;i<n;i++){const X=a.x+(x-a.x)*i/n,Z=a.z+(z-a.z)*i/n;for(const[o,q]of[[-.22,-.22],[.22,.22],[-.22,.22],[.22,-.22]])if(inb(X+o|0,Z+q|0)&&shut(idx(X+o|0,Z+q|0)))return false}return true}
let budget=0;
/* walk p to within stop of x,z. True once there. p.noway counts up when there is no route */
function goTo(p,x,z,stop,dt,sp){if(wat[idx(clamp(x|0,0,N-1),clamp(z|0,0,N-1))]==1)return true;const d=hyp(x-p.x,z-p.z);if(d<=stop){p.path=null;p.noway=0;return true}
 if(p.wait>0){p.wait-=dt;return false}
 const cx=p.x|0,cz=p.z|0;
 if(d<5&&clearLine(p,x,z)){p.path=null;p.noway=0;p.ry=Math.atan2(x-p.x,z-p.z);const s=Math.min(sp*dt,d);p.x+=(x-p.x)/d*s;p.z+=(z-p.z)/d*s;p.mv=1;return false}
 if(!p.path||p.gv!=gridV&&p.pt<=0||hyp(p.px-x,p.pz-z)>1.3&&p.pt<=0){if(budget<=0)return false;budget--;p.path=route(cx,cz,clamp(x|0,0,N-1),clamp(z|0,0,N-1));p.gv=gridV;p.px=x;p.pz=z;p.pt=.7;if(!p.path){p.noway=(p.noway||0)+1;p.wait=1.5+rand();return false}p.noway=0}
 p.pt-=dt;let s=sp*dt;while(s>0&&p.path.length){const i=p.path[0],tx=i%N+.5,tz=(i/N|0)+.5,e=hyp(tx-p.x,tz-p.z);if(e<.05){p.path.shift();continue}p.ry=Math.atan2(tx-p.x,tz-p.z);const k=Math.min(s,e);p.x+=(tx-p.x)/e*k;p.z+=(tz-p.z)/e*k;s-=k;p.mv=1;if(k==e)p.path.shift()}
 if(!p.path.length)p.path=null;return false}
/* circles pushing out of solid things, for you, wolves and guards */
function solid(p,r,gateOK){const cx=p.x|0,cz=p.z|0;for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++){if(!inb(x,z))continue;const b=blk(x,z),n=nat[idx(x,z)],h=hard(idx(x,z));if(!n&&!b&&!h||b&&(b.t=='gate'||b.t=='trap')&&gateOK)continue;let dx=p.x-x-.5,dz=p.z-z-.5,d=hyp(dx,dz)||.01,q=r+(n&&!h?n.rich?.42:.25:.47);if(d<q){const k=(q-d)/d;p.x+=dx*k-(n&&!h?dz*k*.6:0);p.z+=dz*k+(n&&!h?dx*k*.6:0)}}
 /* two buildings that only touch at a corner leave no way between them */
 for(let x=cx;x<=cx+1;x++)for(let z=cz;z<=cz+1;z++){if(!inb(x-1,z-1)||!inb(x,z))continue;const a=blk(x-1,z-1),b=blk(x,z),c=blk(x,z-1),d=blk(x-1,z);if(!(a&&b&&!c&&!d||c&&d&&!a&&!b))continue;const dx=p.x-x,dz=p.z-z,e=hyp(dx,dz)||.01,q=r+.2;if(e<q){p.x+=dx/e*(q-e);p.z+=dz/e*(q-e)}}
 p.x=clamp(p.x,.4,N-.4);p.z=clamp(p.z,.4,N-.4)}

/* ================= new game ================= */
function campMesh(){if(HQ.g)S.remove(HQ.g);const g=HQ.g=group(HX,HZ),p=[];for(let i=0;i<8;i++)p.push(['d',0x85857d,Math.cos(i*.785)*.8,.13,Math.sin(i*.785)*.8,.22]);p.push(['b',0x5a3a22,0,.18,0,1.1,.2,.2,0,.6],['b',0x5a3a22,0,.22,0,1.1,.2,.2,0,-.7]);for(let i=0;i<camp*3-3;i++){const a=i*6.283/(camp*3-3)+.3;p.push(['b',0x7a5431,Math.cos(a)*1.4,.15,Math.sin(a)*1.4,.65,.24,.24,0,-a+1.57])}if(camp>2)p.push(['b',0x6b4a2f,1.25,1.3,-1.25,.1,2.6,.1],['b',0xd9623b,1.6,2.3,-1.25,.65,.45,.05]);mk(g,'camp'+camp,p);HQ.f=new THREE.Mesh(new THREE.ConeGeometry(1,1,6),bm(0xff9a3c,1));HQ.f.position.y=.75;g.add(HQ.f)}
const emptyBag=()=>({wood:0,stone:0,ore:0,fuel:0});
/* everything that depends on how big the map is */
function setWorld(n){if(N==n)return;const k=n/N;camAt=null;N=n;C=n/2;aG=new Float32Array(N*N);aP=new Int32Array(N*N);aS=new Int32Array(N*N);aN=0;
 fogD=new Uint8Array(N*N*4);fogT.image={data:fogD,width:N,height:N};fogT.repeat.set((N+60)/N,(N+60)/N);fogT.offset.set(-30/N,-30/N);lensD=new Uint8Array(N*N*4);lensT.image={data:lensD,width:N,height:N};lensT.needsUpdate=true;mb.width=mb.height=N;
 for(const m of[...wide,lensM]){const w=m===lensM?N:N+60;m.geometry.dispose();m.geometry=new THREE.PlaneGeometry(w,w);m.position.x=m.position.z=C}for(const p of spots){p.position.x*=k;p.position.z*=k}
 cx.x=C;cx.z=C+2}
/* where the campfire is. Always the middle, until someone in the solo world moves it */
function fireAt(x,z){for(const[a,c]of hq4)if(inb(a,c)&&G[idx(a,c)]===HQ)G[idx(a,c)]=null;HX=x;HZ=z;hq4.splice(0,4,[x-1,z-1],[x,z-1],[x-1,z],[x,z]);for(const[a,c]of hq4)G[idx(a,c)]=HQ;HQ.x=x-1;HQ.z=z-1;if(HQ.g)HQ.g.position.set(x,0,z);fireL.position.set(x,2.4,z);ring.position.set(x,.07,z);flowDirty=true;gridV++}
function blank(gm=opts.gm,size=80){natKey='';zkWas=null;while(scars.length)scarOff(0);rout=false;
 if(blds){for(const l of[blds,zs,ppl,nat,zones,piles])for(const o of l)if(o&&o.g)S.remove(o.g);for(const s of shots)S.remove(s.o);for(const q of pls)S.remove(q.g);S.remove(HQ.g);if(dog)S.remove(dog.g);clearEvent()}setWorld(gm=='solo'?SW.size:SIZE[size]?+size:80);
 G=Array(N*N).fill(null);nat=Array(N*N).fill(null);seen=new Uint8Array(N*N);flow=new Float32Array(N*N);flowF=new Float32Array(N*N);flowW=new Float32Array(N*N);flowU=new Float32Array(N*N).fill(1e9);blds=[];zs=[];ppl=[];shots=[];ruins=[];zones=[];piles=[];tech=new Set();rs=[];wallM=null;hc=opts.hc;use=[{},{}];had=flo=null;log=[];dyLoad();
 res={wood:18,stone:10,food:22,scrap:0,ore:0,iron:0,fuel:0};day=1;time=0;night=false;camp=1;toSpawn=[];over=endless=won=false;kills=0;event=null;squads=SQUAD.map(()=>({o:'patrol',x:0,z:0,q:null,pl:null}));bell=rung=weary=0;raiders=false;glut={};dog=null;rage=0;pings.length=0;lev=opts.diff;land=opts.land;wat=new Uint8Array(N*N);nwx='clear';chill=0;quest=null;hungry=0;wx='clear';mates={};setGame();pickSides();
 HQ={hq:1,nid:1,x:C-1,z:C-1,hp:CAMP[1].hp,max:CAMP[1].hp};fireAt(C,C);
 P=newPl(PCOL[0],C);P.name=net.name||'Player 1';pls=[P];gear=P.gear;inp=P.inp}
function reset(sv){planned=false;sv?blank((sv.gs||{}).gm||'camp',(sv.gs||{}).size):blank(opts.gm,SIZED.includes(opts.gm)?opts.size:80);
 if(sv){load(sv);if(solo())newer()}else fixed('map',solo()?genSolo:genWorld);paintLand();waterMesh(wat);campMesh();calcFlow();seenDirty=1;richMap();say('');if(!sv){headStart();fixed('event',()=>newEvent())}for(const l of net.links)seat(l)}
/* the riches in a quarry, wreck yard or grove */
function seams(q){const kinds={quarry:['ore','stone','ore','stone','ore','stone','ore'],wreck:['fuel','fuel','fuel','fuel','fuel'],grove:['wood','wood','wood','wood','wood','wood'],tar:['oil','oil','oil','oil','oil'],city:['copper','copper','copper','copper','copper'],icelab:['sample','sample','sample','sample']}[q.k]||[];kinds.forEach((k,i)=>{const a=i*6.283/kinds.length+.3,x=Math.floor(q.x+Math.cos(a)*3.2),z=Math.floor(q.z+Math.sin(a)*3.2);if(!nat[idx(x,z)]&&!G[idx(x,z)])addNat(x,z,k,k=='sample'?8:/* on the bigger maps, the further out the richer */!solo()&&hyp(q.x-C,q.z-C)>38?hyp(q.x-C,q.z-C)>50?240:150:0,1)})}
function genWorld(){const a0=rnd(0,6.28),L=[['quarry',25],['den',25],['nest',35],['wreck',27],['grove',25],['nest',35],['quarry',33],['den',28],['wreck',33],['nest',35]];
 if(land=='town')L[4][0]=L[9][0]='wreck',L.push(['nest',36]);
 if(gs.gm=='rival')L[4]=['rival',29];const O=[[42,'quarry'],[42,'grove'],[42,'wreck'],[44,'den'],[47,'quarry'],[53,'quarry'],[54,'wreck'],[53,'grove'],[54,'den'],[57,'quarry'],[57,'wreck']].filter(o=>o[0]<N/2-4),put1=([k,d],i,l)=>{if(land=='island')d=Math.max(d,30);const a=a0+i*6.283/l.length+rnd(-.12,.12);const x=clamp(Math.round(C+Math.cos(a)*d),6,N-7),z=clamp(Math.round(C+Math.sin(a)*d),6,N-7);addZone({k,x,z,r:k=='den'?2.6:k=='nest'?3.6:k=='rival'?5:4.6,hp:k=='nest'?nestHp():k=='den'?160:0})};L.forEach(put1);O.map(o=>[o[1],o[0]]).forEach(put1);
 for(const q of zones)seams(q);
 digWater();if(land=='town')buildTown();const mw=(land=='town'?210:370)*(N/80)**2,ms=125*(N/80)**2;
 let w=0,s=0,g=0;while((w<mw||s<ms)&&g++<5e4){const x=rnd(0,N)|0,z=rnd(0,N)|0,d=hyp(x-C,z-C);if(d<6||nat[idx(x,z)]||wat[idx(x,z)]||zones.some(q=>hyp(q.x-x,q.z-z)<q.r+1.2))continue;if(w<mw&&rand()<.75){addNat(x,z,'wood');w++}else if(s<ms){addNat(x,z,'stone');s++}}
 reveal(C,C,CAMP[1].r+3);for(const q of zones){guards(q);if(q.k=='rival'){q.seen=1;reveal(q.x,q.z,7);q.g.visible=true}}}
const zoneAt=(x,z,m)=>zones.some(q=>hyp(q.x-x-.5,q.z-z-.5)<q.r+m);
/* water never covers a place worth visiting, and always leaves three ways across */
function digWater(){if(land!='river'&&land!='island')return;const a=rnd(0,6.28);
 for(let i=0;i<N*N;i++){const x=i%N,z=i/N|0,X=x+.5-C,Z=z+.5-C;if(zoneAt(x,z,1.2))continue;
  if(land=='island'){const d=hyp(X,Z),t=Math.atan2(Z,X),w=Math.sin(t*5+a)*.6;if(d>20.6+w&&d<24+w)wat[i]=[0,1,2].some(k=>Math.abs(Math.sin(t-a-k*2.094))*d<1.6&&Math.cos(t-a-k*2.094)>0)?2:1}
  else{const l=-X*Math.sin(a)+Z*Math.cos(a),s=X*Math.cos(a)+Z*Math.sin(a)-14-Math.sin(l*.2+a)*1.8;if(Math.abs(s)<1.8)wat[i]=[-20,0,20].some(k=>Math.abs(l-k)<1.5)?2:1}}}
/* old houses: four walls with gaps, so there is always a way in */
function buildTown(){for(let g=0,n=0;g<900&&n<34;g++){const w=4+(rand()*4|0),h=4+(rand()*3|0),x=rnd(3,N-w-3)|0,z=rnd(3,N-h-3)|0,mx=x+w/2,mz=z+h/2;let ok=hyp(mx-C,mz-C)>11;for(let a=-2;a<w+2&&ok;a++)for(let c=-2;c<h+2;c++)if(nat[idx(x+a,z+c)]||zoneAt(x+a,z+c,1)){ok=false;break}if(!ok)continue;n++;
  const dx=1+(rand()*(w-2)|0),dz=1+(rand()*(h-2)|0);for(let a=0;a<w;a++)for(let c=0;c<h;c++){const edge=!a||!c||a==w-1||c==h-1;if(edge&&!(a==dx||c==dz)&&rand()<.85)addNat(x+a,z+c,'ruin',10)}}}
function addZone(q){zones.push(q);zoneMesh(q);q.g.visible=!!q.seen}
function guards(q){const have=zs.filter(z=>z.hz1===q).length,add=(k,n)=>{if(q.k=='nest')n*=nestK()<1?.6:1;for(let i=have;i<n;i++){const a=rnd(0,6.28),r=rnd(1.8,q.r+1),[x,z]=dry(q.x+Math.cos(a)*r,q.z+Math.sin(a)*r);addZ(k,x,z,{goal:k=='wolf'?'roam':'guard',hz1:q,hx:x,hz:z})}};
 if(q.dead||q.k=='rival'||solo()&&q.k!='nest'&&q.k!='den'&&blds.some(b=>MACH[b.t]&&!b.con&&hyp(b.x-q.x,b.z-q.z)<q.r+5))return;if(q.k=='den')add('wolf',(winter()?4:3)+(day>8?1:0));else if(q.k=='nest'){add('brute',3);add('run',5);add('walk',10)}else if(q.k=='tar'){add('spit',2);add('walk',5)}else if(q.k=='hosp'){add('drown',7);add('brute',2);add('walk',4)}else if(q.k=='ship'){add('drown',4);add('walk',2)}else if(q.k=='icelab'){add('ice',5);add('brute',1);add('walk',6)}else if(q.k=='city'){add('plate',2);add('run',5);add('walk',8)}else if(!blds.some(b=>b.t=='depot'&&hyp(b.x-q.x,b.z-q.z)<8))add('walk',hyp(q.x-C,q.z-C)>25?6:3)}
function pickSides(){fixed('sides'+day,()=>{const a=SIDES.map(s=>[rand(),s]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),d=hard1();sides=a.slice(0,lastNight()||late()?4:d<4?1:d<8?2:d<13?3:4)})}
/* things to find each day */
function clearEvent(){if(event)S.remove(event.g);event=null}
function newEvent(at,kind){clearEvent();let x,z,i=0,k,hid;if(at)({x,z,k,hid}=at);else{k=kind||(!solo()&&day>2&&day%3==0?'person':day>1&&!dog&&rand()<.35?'dog':'crate');do{const a=rnd(0,6.28),d=rnd(day<2?10:14,day<2?12:25);x=HX+Math.cos(a)*d|0;z=HZ+Math.sin(a)*d|0}while(++i<300&&(!inb(x,z)||nat[idx(x,z)]||wat[idx(x,z)]||flow[idx(x,z)]>1e8||G[idx(x,z)]||zones.some(q=>hyp(q.x-x,q.z-z)<7)))}
 const g=group(x+.5,z+.5);if(k=='crate')mk(g,'crate',[['b',0xb5793a,0,.35,0,.8,.7,.8],['b',0xf08a3c,0,.72,0,.84,.08,.3]]);else if(k=='dog')dogMesh(0,0,g);else mk(g,'strand',[['b',0x4a4438,0,.12,0,.6,.24,.4],['b',0xc9b27a,0,.45,-.05,.5,.45,.3],['b',0xe0b48c,0,.83,-.05,.32]]);/* after the first day a crate has to be found, by a scout or by walking near it. There are no scouts in solo */if(!at)hid=(k=='crate'||k=='person'&&!kind)&&day>1&&!solo();if(hid)g.visible=false;event={k,x,z,g,hid,t:0,/* only a scout, or whoever asked you to look, can say where it is */sc:at?at.sc:kind=='person'||k=='dog'||solo()?1:0};
 if(day>1&&!at)for(let j=0,n=Math.min(4,1+(day>>2));j<n;j++){const[a,c]=dry(x+rnd(-2,2),z+rnd(-2,2));addZ(j==3?'brute':'walk',a,c,{goal:'guard',hx:a,hz:c,ev:1})}}
const found=()=>{event.hid=0;event.g.visible=true;snd('up')};
function loot(){const e=event;clearEvent();snd('up');if(e.k=='dog'){getDog(pickR(DOGS),e.x+.5,e.z+.5);return say(dog.name+' the dog has decided to come home with you.',7)}if(e.k=='person'){if(quest&&quest.k=='rescue')questDone();if(ppl.length<room()){const p=recruit();p.x=e.x+.5;p.z=e.z+.5;say(p.name+' is safe and has joined you. '+TRAIT[p.trait][0]+'.',6)}else{gain('scrap',12,e.x,e.z);say('No spare bed, so they gave you scrap and moved on.',6)}}else{/* one that had to be hunted down holds twice as much, so a scout earns their keep */const m=e.hid===0?2:1,q=m*(7+2*day),w=m*(16+4*day);gain('scrap',q,e.x,e.z);res.wood+=w;res.stone+=w;const f=day>2?m*(3+(day/5|0)):0;if(!solo())res.fuel+=f;res.iron+=f;say(`Supplies: ${q} scrap, ${w} wood, ${w} stone${f?`${solo()?'':`, ${f} fuel`}, ${f} iron`:''}.`,6)}}
function addPile(x,z,s){const g=group(x,z);mk(g,'pile',[['b',0xa0754a,0,.14,0,.5,.28,.4,0,.4],['b',0x8d8e88,.3,.1,.25,.3,.2,.3],['b',0xa0754a,-.3,.1,.2,.3,.2,.4,0,1]]);const p={x,z,s,g};piles.push(p);return p}

/* ================= saving ================= */
/* god mode never saves, so your real camp is safe */
let god=false,gspeed=1;
/* one save for each way to play, so a quick game never wipes a long one */
let memSave=null,saveBad=false;const mem={},KEY='holdout3',slot=g=>g=='camp'?KEY:KEY+'-'+g,NOSAVE='This browser can\'t save your game. Closing it will lose this camp.';
function save(){if(!solo()&&night&&time>.5||over||god||gs.gm=='learn'||net.role=='guest')return;const f=(o,...k)=>{const r={};for(const q of k)r[q]=o[q];return r};
 /* people reload at the fire, so what they carry goes in the pool */
 const pool={...res};for(const p of ppl)for(const b of[p.bag,p.cart])for(const k in b)pool[k]+=b[k];
 memSave=mem[gs.gm]=JSON.stringify({v:3,at:Date.now(),gs,dog:dog&&f(dog,'name','x','z'),day,night:solo()&&night,time:!solo()&&night?T.day-.5:time,res:pool,tech:[...tech],rs,camp,kills,endless,won,hq:HQ.hp,sides,wx,rung,weary,glut,lev,land,wat:wat.some(Boolean)?wat.join(''):'',nwx,chill,quest,hc,use,role:P.role,roleDay:P.roleDay,squads:squads.map(s=>({o:s.o=='follow'?'patrol':s.o,x:s.x,z:s.z,q:zones.indexOf(s.q)})),gear,hungry,P:[P.x,P.z,P.hp],dy:solo()?{l:diary,d:dyNow,f:fell}:undefined,bag:P.bag,mates:Object.assign(mates,Object.fromEntries(net.links.map(l=>[l.key,ofPl(l.q)]))),ruins,seen:Array.from(seen).join(''),ev:event&&f(event,'k','x','z','hid','sc'),piles:piles.map(p=>f(p,'x','z','s','bg')),
  zones:zones.map(q=>f(q,'k','x','z','r','hp','seen','dead','back')),ts:night?[]:toSpawn,z:zs.filter(z=>!z.dead).map(z=>Object.assign(f(z,'k','x','z','hp','goal','hx','hz','sq','soft','who','nm','col'),{q:zones.indexOf(z.hz1)})),
  b:blds.map(b=>f(b,'t','x','z','hp','hurt','lv','gr','w','tr','store','n','care','deals','con','vert','post','fm','dir','two','from','it','p','inq','out','pick','kp','m2','off','held','hl','mt')),p:ppl.map(ofP),n:nat.filter(Boolean).map(n=>[n.x,n.z,n.k,n.n,n.rich?1:0])});mirror(gs.gm,memSave);try{localStorage.setItem(slot(gs.gm),memSave);saveBad=false}catch(e){if(!saveBad)note(NOSAVE,8);saveBad=true}}
/* what goes with a person or a player when they're saved, or move to a new camp */
const some=(o,k)=>Object.fromEntries(k.split(' ').map(k=>[k,o[k]])),ofP=p=>some(p,'name trait dj nj sk hp focus patient down x z sq mo nick pal foe bit vip fol tir wd no mu one'),ofPl=q=>some(q,'gear bag hp role roleDay');
function backP(p){const q=recruit(p.name,p.trait),job=j=>OLDJOB[j]||j;for(const k of['focus','sq','patient','hp','nick','pal','foe','bit','vip','fol','tir','wd','no','mu','one'])q[k]=p[k];q.dj=job(p.dj);q.nj=job(p.nj);for(const j in p.sk||{})q.sk[job(j)]=Math.max(q.sk[job(j)]||0,p.sk[j]);if(p.mo!=null)q.mo=p.mo;if(p.down){q.down=p.down;q.x=p.x;q.z=p.z}look(q);return q}
const forget=g=>{delete mem[g];memSave=null;mirror(g,'');try{localStorage.removeItem(slot(g))}catch(e){}};
function getSave(g=gs.gm){let t=mem[g];try{t=localStorage.getItem(slot(g))||t}catch(e){}try{const d=t&&JSON.parse(t);return d&&d.v==3?d:null}catch(e){return null}}
function load(d){({day,time,camp,kills,endless,won,sides,wx,gear,hungry,ruins,res}=d);gs={...newGs(),...d.gs};if(solo()){res.scrap+=res.fuel||0;res.fuel=0}dyLoad(d.dy);rs=[].concat(d.rs||[]);hc=!!d.hc;use=d.use||use;if(solo())night=!!d.night;else time=Math.min(time,T.day-10);P.gear=gear=Object.assign({bow:0},gear);P.role=d.role;P.roleDay=d.roleDay;lev=DIFF[d.lev]?d.lev:1;land=d.land||'forest';if(d.wat)wat=Uint8Array.from(d.wat,Number);nwx=d.nwx||'clear';chill=d.chill||0;quest=d.quest||null;rung=d.rung||0;weary=d.weary||0;glut=d.glut&&!Array.isArray(d.glut)?d.glut:{};if(gs.w){landMap();if(gs.w.fx)fireAt(gs.w.fx,gs.w.fz)}if(d.dog)getDog(d.dog.name,d.dog.x,d.dog.z);mates=d.mates||(d.mate?{old:d.mate}:{});
 toSpawn=Array.isArray(d.ts)?d.ts:[];tech=new Set(d.tech);/* drop-offs used to be upgraded one at a time */for(const b of d.b)if(b.t=='depot'){if(b.lv>1)tech.add('crates');if(b.lv>2)tech.add('stores');b.lv=1}seen=Uint8Array.from(d.seen,Number);HQ.max=CAMP[camp].hp;HQ.hp=d.hq;[P.x,P.z,P.hp]=d.P;P.bag=d.bag;setTool(P,PTOOL[gear.weapon]);for(const n of d.n)addNat(...n);for(const q of d.zones){addZone(q);if(q.dead)q.m.visible=false}for(const b of d.b)addB(b.t,b.x,b.z,b);for(const p of d.p)backP(p);for(const z of d.z)addZ(z.k,z.x,z.z,{hp:z.hp,goal:z.goal,hx:z.hx,hz:z.hz,sq:z.sq,soft:z.soft,who:z.who,nm:z.nm,col:z.col,hz1:zones[z.q]});for(const p of d.piles)addPile(p.x,p.z,p.s).bg=p.bg;if(d.ev)newEvent(d.ev);if(d.squads)squads=d.squads.map(s=>({...s,q:zones[s.q]||null,pl:null}))}
const PTOOL=['club','axe','spear','sword','sword','sword','sword'];
