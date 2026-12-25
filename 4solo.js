/* ================= Solo world: an open world, machines and belts =================
   gs.w holds this world's own facts: die = how you can lose, lives, a and b = where the hills run, rt = when the next random attack comes,
   hn = the night of the next big horde, q = zombies still to arrive, h = noise so far out of 100 */
const solo=()=>!!gs&&gs.gm=='solo',age=()=>has('cure')?5:has('lab')?4:has('electric')?3:has('steam')?2:has('wind')?1:0,now=()=>(day-1)*(T.day+T.night)+(night?T.day:0)+time;
const rks=()=>solo()?[...RK,...RKS]:RK;
const newW=()=>({die:opts.die,lives:3,a:(rnd(0,628)|0)/100,b:(rnd(0,628)|0)/100,rt:T.day+T.night+rnd(20,45),hn:SW.horde[0],hz:0,q:[],h:0,fl:{}});
/* attacks grow with the days, and jump with each age */
const hardS=()=>1+(day-1)*.45+age()*2|0;

/* ---- the land. 1 = hills, 2 = marsh, 3 = dead city, 4 = snow, up past the hills. Worked out from gs.w, so friends get the same map without sending it ---- */
let hillA=new Uint8Array(0),landG=null;
const hillAt=(x,z,k=1)=>hillA[idx(x,z)]==k;
function landMap(){const w=gs.w,c=Math.cos(w.a),s=Math.sin(w.a);hillA=new Uint8Array(N*N);for(let i=0;i<N*N;i++){const X=i%N-C,Z=(i/N|0)-C,l=Z*c-X*s,e=X*c+Z*s;if(e>27+Math.sin(l*.09+w.b)*5+Math.sin(l*.031+w.b*3)*9)hillA[i]=w.s&&e>72+Math.sin(l*.07+w.b*2)*5+Math.sin(l*.027+w.b)*6?4:1;
 else if(w.m!=null){const p=X*Math.cos(w.m)+Z*Math.sin(w.m),q=Z*Math.cos(w.m)-X*Math.sin(w.m);if(p>42+Math.sin(q*.08+w.b)*4+Math.sin(q*.037+w.b*2)*6)hillA[i]=2}
 if(!hillA[i]&&w.c!=null&&X*Math.cos(w.c)+Z*Math.sin(w.c)>46+Math.sin((Z*Math.cos(w.c)-X*Math.sin(w.c))*.05+w.b)*5)hillA[i]=3}}
const isRoad=(x,z)=>x%11<3||z%11<3;
/* landmarks of one kind for a land added later: n of them, the first the nearest, straight out from the fire. Never on what's been seen or built */
function putZones(ang,land,k,want,far){const cm=Math.cos(ang),sm=Math.sin(ang);let n=0;for(let i=0;i<9000&&n<want;i++){const x=rnd(8,N-9)|0,z=rnd(8,N-9)|0,p=(x-C)*cm+(z-C)*sm,q=(z-C)*cm-(x-C)*sm,easy=i>6000;
  if(hillA[idx(x,z)]!=land||!n&&!easy&&(p>far||Math.abs(q)>16)||(!easy||n)&&seenBy(x,z,7)||!free1(x,z,5)||zones.some(o=>hyp(o.x-x,o.z-z)<(easy?10:15)))continue;disc(x,z,5,(X,Z)=>{const j=idx(X,Z);if(seen[j])return;wat[j]=0;if(nat[j])rmNat(nat[j])});const o={k,x,z,r:4.6,hp:0};addZone(o);seams(o);guards(o);n++}}
const seenBy=(x,z,r)=>{let s=false;disc(x,z,r,(X,Z)=>{s=s||!!seen[idx(X,Z)]});return s},free1=(x,z,r)=>!blds.some(b=>hyp(b.x-x,b.z-z)<r+5),disc=(x,z,r,f)=>{for(let X=Math.ceil(x-r);X<=x+r;X++)for(let Z=Math.ceil(z-r);Z<=z+r;Z++)if(inb(X,Z)&&hyp(X-x,Z-z)<=r)f(X,Z)};
/* the dead city: blocks of ruins between roads you can always walk down */
function makeCity(){const w=gs.w;if(w.c!=null)return;w.c=Math.round((w.a-2.1)*100)/100;landMap();putZones(w.c,3,'city',7,66);
 for(let i=0;i<N*N;i++){const x=i%N,z=i/N|0;if(hillA[i]!=3||seen[i]||G[i]||wat[i]||x<2||z<2||x>N-3||z>N-3||nat[i]&&nat[i].rich||zones.some(q=>hyp(q.x-x,q.z-z)<q.r+2))continue;if(nat[i])rmNat(nat[i]);
  if(isRoad(x,z))continue;const lot=hash1(x/11|0,z/11|0,5),r=rand();if(lot<.25)r<.05&&addNat(x,z,'wood');else if(r<(lot<.6?.16:.34))addNat(x,z,rand()<(lot<.6?.25:.7)?'tower':'ruin')}}
/* the marsh: tar pits, pools and dead trees. Worlds begun before there was one get it too, in the parts nobody has seen, and never on top of anything built */
function makeMarsh(){const w=gs.w;if(w.m!=null)return;w.m=Math.round((w.a+2.5)*100)/100;landMap();const spot=()=>[rnd(8,N-9)|0,rnd(8,N-9)|0];putZones(w.m,2,'tar',7,62);
 const pools=[];for(let i=0;i<5000&&pools.length<150;i++){const[x,z]=spot(),r=rnd(1.1,2.7);if(hillA[idx(x,z)]!=2||seen[idx(x,z)]||!free1(x,z,r)||zones.some(o=>hyp(o.x-x,o.z-z)<o.r+r+2)||pools.some(o=>hyp(o[0]-x,o[1]-z)<7.5))continue;pools.push([x,z]);disc(x,z,r,(X,Z)=>{const j=idx(X,Z);if(seen[j]||G[j]||hillA[j]!=2)return;if(nat[j])rmNat(nat[j]);wat[j]=1})}
 for(const o of nat)if(o&&!o.rich&&o.k=='wood'&&hillAt(o.x,o.z,2)&&!seen[idx(o.x,o.z)]&&rand()<.4)rmNat(o)}
/* the snow: frozen ground and labs shut in the ice, at the top of the hills */
function makeSnow(){const w=gs.w;if(w.s)return;w.s=1;landMap();putZones(w.a,4,'icelab',6,100)}
const snowy=()=>solo()&&hillAt(clamp(P.x|0,0,N-1),clamp(P.z|0,0,N-1),4),WARM=['furnace','boiler','dynamo'];
/* every half second. The cold wears you down out there, unless you've a heated coat or something hot running beside you */
function coldS(){for(const p of bodies()){const c=hillAt(p.x|0,p.z|0,4)&&!has('coat')&&!(p.out>0)&&!blds.some(b=>b.on&&WARM.includes(b.t)&&dist(p,cen(b))<5);if(c&&!p.cold)tell(p,'It\'s freezing up here, and it\'s wearing you down. Don\'t stay long. A running furnace or a heated coat keeps you warm.',8);p.cold=c?1:0;if(c&&!god){if(p.hp>.5)p.hp-=.4;else hurtP(p,1)}}
 /* notes, the first time you reach a lab and nothing's left guarding it */for(const q of zones)if(q.k=='icelab'){const l=gs.w.nt=gs.w.nt||[],k=q.x+','+q.z;if(!l.includes(k)&&bodies().some(p=>dist(p,q)<4.5)&&!foes(q.x,q.z,8)){l.push(k);snd('up');say(`You found research notes in the frozen lab. Laboratories now work ${l.length*20}% faster.`,8)}}}
/* a marker towards the nearest tar, once you need it */
const toZone=(k,l)=>{const q=nearest(zones,HQ,1e3,q=>q.k==k&&!q.seen);if(q&&!zones.some(q=>q.k==k&&q.seen))gs.at={l,x:q.x,z:q.z}},toMarsh=()=>toZone('tar','Marsh '),toCity=()=>toZone('city','Dead city '),toSnow=()=>toZone('icelab','Frozen lab ');
/* after loading: whatever this world is too old to have */
function newer(){for(const k of RKS)res[k]=res[k]||0;if(gs.w.m==null){makeMarsh();if(has('wind'))toMarsh()}if(gs.w.c==null){makeCity();if(has('steam'))toCity()}if(!gs.w.s){makeSnow();if(has('electric'))toSnow()}}
/* bare, stony ground over the grass */
function paintLand(){waterM[0].color.copy(lin(gs.w?0x3b5550:0x4a86a3));if(landG){if(landG.lines){S.remove(landG.lines);landG.lines.geometry.dispose();landG.lines.material.dispose()}S.remove(landG);landG.material.map.dispose();landG.material.dispose();landG.geometry.dispose();landG=null}if(!gs.w)return;landMap();const d=new Uint8Array(N*N*4);
 for(let i=0;i<N*N;i++)if(hillA[i]){const x=i%N,z=i/N|0,j=((N-1-z)*N+x)*4,v=hash1(x,z,9)*26-13;const rd=hillA[i]==3&&isRoad(x,z),c=hillA[i]==1?[150,132,100]:hillA[i]==2?[74,78,58]:hillA[i]==4?Math.sin(x*.23+gs.w.b)*Math.sin(z*.19)>.6?[150,192,214]:[206,217,226]:rd?[64,67,71]:[124,121,112];d[j]=c[0]+v;d[j+1]=c[1]+v;d[j+2]=c[2]+v;d[j+3]=hillA[i]==1?190:hillA[i]>2?240:215}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;landG=new THREE.Mesh(new THREE.PlaneGeometry(N,N),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}));landG.rotation.x=-Math.PI/2;landG.position.set(C,.02,C);landG.receiveShadow=true;S.add(landG);
 /* the dashes down the middle of the roads */const v=[];for(let i=0;i<N*N;i++){if(hillA[i]!=3)continue;const x=i%N,z=i/N|0,up=x%11==1&&z%11>2&&z%2,side=z%11==1&&x%11>2&&x%2;if(!up&&!side||wat[i]||zones.some(q=>hyp(q.x-x,q.z-z)<q.r+.5))continue;const a=up?.06:.42,c=up?.42:.06,X=x+.5,Z=z+.5;v.push(X-a,0,Z-c,X-a,0,Z+c,X+a,0,Z+c,X-a,0,Z-c,X+a,0,Z+c,X+a,0,Z-c)}
 if(!v.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x8d8a72}));m.position.y=.035;landG.lines=m;S.add(m)}
function genSolo(){const w=gs.w;landMap();const zone=(k,x,z)=>addZone({k,x:clamp(x|0,8,N-9),z:clamp(z|0,8,N-9),r:k=='den'?2.6:k=='nest'?3.6:4.6,hp:k=='nest'?700:k=='den'?160:0}),at=(k,a,d)=>zone(k,C+Math.cos(a)*d,C+Math.sin(a)*d);
 /* one of each good thing within a short walk, then the rest scattered further and further out */
 at('quarry',w.a,43);at('wreck',w.a+2.6,28);at('grove',w.a-2.2,25);makeMarsh();makeCity();makeSnow();
 for(let i=0;i<4000&&zones.length<40;i++){const x=rnd(8,N-9)|0,z=rnd(8,N-9)|0,d=hyp(x-C,z-C),h=hillAt(x,z);if(d<36||wat[idx(x,z)]||hillA[idx(x,z)]>1&&rand()<.6||zones.some(q=>hyp(q.x-x,q.z-z)<19))continue;const k=/* always a few nests to clear */d>=55&&nests()<3?'nest':pickR(h?['quarry','quarry','quarry','den','nest']:hillAt(x,z,3)?['wreck','nest','wreck']:['wreck','wreck','grove','den','nest']);if(k=='nest'&&d<55)continue;for(let X=x-5;X<x+6;X++)for(let Z=z-5;Z<z+6;Z++){const j=idx(X,Z);wat[j]=0;if(nat[j])rmNat(nat[j])}zone(k,x,z)}
 for(const q of zones)seams(q);
 for(let i=0;i<N*N;i++)grow(i%N,i/N|0,1);
 reveal(C,C,13);for(const q of zones)guards(q);gs.at={l:'Hills ',x:C+Math.cos(w.a)*36,z:C+Math.sin(w.a)*36};getDog(pickR(DOGS),C+1.7,C+2.4)}
/* f = how likely something is to stand here. 1 fills an empty map */
function grow(x,z,f){const i=idx(x,z);if(x<1||z<1||x>N-2||z>N-2||hyp(x+.5-C,z+.5-C)<6||nat[i]||wat[i]||G[i]||zones.some(q=>hyp(q.x-x,q.z-z)<q.r+1.2))return;const r=rand()/f;
 if(hillA[i]==2){if(r<.03)addNat(x,z,'wood');else if(r<.036)addNat(x,z,'stone')}else if(hillA[i]==3){if(!isRoad(x,z)&&r<.008)addNat(x,z,'wood')}else if(hillA[i]==4){if(r<.03)addNat(x,z,'wood');else if(r<.042)addNat(x,z,'stone');else if(r<.046)addNat(x,z,'ore',45,1)}else if(hillA[i]){if(r<.012)addNat(x,z,'wood');else if(r<.05)addNat(x,z,'stone');else if(r<.0545)addNat(x,z,'ore',45,1)}else if(r<.055)addNat(x,z,'wood');else if(r<.069)addNat(x,z,'stone')}
/* thousands of trees and rocks, so only the ones around you are in the scene */
const shown=new Set();let natKey='';const VIEW1=()=>Math.ceil(30*Math.max(1,zoom)+6),nearCam=(x,z)=>Math.abs(x-cx.x)<=VIEW1()&&Math.abs(z-cx.z)<=VIEW1();
/* shown = everything in the scene now */
function natNear(){if(N==80)return;const X=cx.x|0,Z=cx.z|0,r=VIEW1(),k=(X>>2)+','+(Z>>2)+','+r;if(k==natKey)return;natKey=k;for(const n of shown)if(!nearCam(n.x,n.z)||nat[idx(n.x,n.z)]!==n){if(n.g)S.remove(n.g);n.g=null;shown.delete(n)}
 for(let z=Math.max(0,Z-r);z<=Math.min(N-1,Z+r);z++)for(let x=Math.max(0,X-r);x<=Math.min(N-1,X+r);x++){const n=nat[idx(x,z)];if(!n)continue;if(!n.g)natG(n)}}
const zoneD=q=>solo()&&q.k=='nest'?'Clear it for scrap and iron, and attacks get smaller':ZONE[q.k][1];

/* ---- belts. dir = which way it carries, it = what's on it, from = the way that came in, p = how far along ---- */
const D4=[[1,0],[0,1],[-1,0],[0,-1]],/* a finished crossing is stepped over, so a belt carries straight on to whatever is past it */ahead=b=>{let x=b.x,z=b.z,o;do{x+=D4[b.dir][0];z+=D4[b.dir][1];o=inb(x,z)?G[idx(x,z)]:null}while(o&&o.t=='cross'&&!o.con);return o},faces=(b,o)=>!!b&&b.t=='belt'&&ahead(b)===o;
const beltSp=()=>has('quickb')?3.5:2.2;let beltV=0;
/* one step of a drag, from px,pz to x,z. k = which drag, so a line can turn as you draw it without spoiling others it touches */
function layBelt(x,z,px,pz,k){if(![x,z,px,pz,k].every(Number.isInteger)||!inb(x,z)||!solo()||!has('belts'))return'';const d=D4.findIndex(d=>d[0]==x-px&&d[1]==z-pz),p=d>=0&&inb(px,pz)?G[idx(px,pz)]:null;let r='';
 if(!G[idx(x,z)]){r=place('belt',x,z);if(r===1){const b=G[idx(x,z)];b.dk=k;if(d>=0)b.dir=d}}
 const c=G[idx(x,z)];if(p&&p.t=='belt'&&c&&!c.hq&&!faces(c,p)&&p.dir!=d&&(p.dk===k||!ahead(p)||faces(ahead(p),p))){p.dir=d;beltV++}
 return r}
/* turn off everything that makes a noise, or turn it all back on */
function hush(off){if(!solo())return;for(const b of blds)if(MACH[b.t]&&MACH[b.t].z&&!SRC(b.t))b.off=off?1:0}
/* swap a belt for a crossing */
function makeCross(b){if(b.t!='belt'||!has('cross')||!can(B.cross.c))return;const{x,z}=b;if(b.it)res[b.it]=(res[b.it]||0)+1;place('remove',x,z);place('cross',x,z);beltV++}
/* does this machine want one of these? */
function accept(b,k){if(b.con)return false;if(b.t=='store'){res[k]=(res[k]||0)+1;return true}const m=MACH[b.t],e=m&&(m.i||m.burn);if(!e||!e[k]||(b.inq[k]||0)>=holds(m))return false;b.inq[k]=(b.inq[k]||0)+1;return true}
/* put one on a belt that leads away from b */
function outTo(b,k){for(let i=0;i<4;i++){const j=(i+(b.oi||0))%4,x=b.x+D4[j][0],z=b.z+D4[j][1],c=inb(x,z)&&G[idx(x,z)];if(c&&c.t=='belt'&&!c.con&&!c.it&&!faces(c,b)){c.it=k;c.p=0;c.from=j;c.cn=(c.cn|0)+1&63;b.oi=j+1;return true}}return false}
function moveBelts(dt,guest){const sp=beltSp()*dt;for(const b of blds){if(b.t!='belt'||!b.it)continue;b.p=(b.p||0)+sp;if(b.p<1)continue;if(guest){b.p=1;continue}const n=ahead(b);
 if(!n||n.con||n.t=='belt'&&(n.it||faces(n,b))||n.t!='belt'&&!accept(n,b.it)){b.p=1;continue}if(n.t=='belt'){n.it=b.it;n.p=0;n.from=b.dir;n.cn=(n.cn|0)+1&63}b.it=null}}

/* ---- machines ---- */
const holds=m=>m.cap||(m.range?20:10);/* of each thing, waiting to be used */
/* what gives power: how many machines, and how far */
const POW={windmill:()=>[milP(),SW.grid],boiler:()=>[has('pressure')?14:9,12]};
 /* electricity: generators, panels and pylons within 12 squares of each other share one grid. [how many machines, how far] */
const GRID={dynamo:()=>[has('hvolt')?30:18,8],solar:()=>[night?0:4,8],pylon:()=>[0,8]},SRC=t=>POW[t]||GRID[t],LINK=12;
/* the shortest set of wires that joins them, and what each separate grid can give */
function grids(){const left=blds.filter(b=>GRID[b.t]&&!b.con),out=[];while(left.length){const g={n:[left.pop()],w:[],use:0,cap:0};for(;;){let q=null,d=LINK+.01;for(const a of g.n)for(const b of left){const e=hyp(a.x-b.x,a.z-b.z);if(e<d){d=e;q=[a,b]}}if(!q)break;g.w.push(q);g.n.push(q[1]);left.splice(left.indexOf(q[1]),1)}
 for(const b of g.n)if(b.t=='solar'||b.t=='dynamo'&&!b.off&&(b.fire>0||total(b.inq)))g.cap+=GRID[b.t]()[0];out.push(g)}return out}
let gridL=[],gridAt='';/* only worked out again when something is built or lost */const gridNow=()=>{const k=gridV+','+blds.reduce((n,b)=>n+(GRID[b.t]&&!b.con?1:0),0);if(k!=gridAt||gridL.some(g=>g.n.some(b=>b.gone))){gridAt=k;gridL=grids();wireV++}else for(const g of gridL){g.use=0;g.cap=g.n.reduce((s,b)=>s+(b.t=='solar'||b.t=='dynamo'&&!b.off&&(b.fire>0||total(b.inq))?GRID[b.t]()[0]:0),0)}return gridL};let wireV=0;
const total=o=>Object.values(o||{}).reduce((s,n)=>s+n,0),milP=()=>has('sails')?5:3,NOUN={wood:'trees',stone:'rocks',oil:'tar',copper:'wrecks'};
/* what a machine is waiting for, or '' */
function idle1(b){const m=MACH[b.t];if(!m||b.con)return'';if(b.off)return'Off';if(b.t=='cure'&&gs.w.done)return'Finished';if(m.p&&!b.pw&&!(b.t=='cure'&&has('battery')&&b.bat>0))return'No power';if(m.hold&&!b.held)return'Empty. Waiting for a zombie';if(m.burn)return b.fire>0||total(b.inq)?'':'Needs '+Object.keys(m.burn).join(' or ');if(m.near&&!b.nn)return'No '+NOUN[m.near[0]]+' near';if(b.t=='reaper'&&!b.nn)return'No farm plots near';if(m.i)for(const k in m.i)if((b.inq[k]||0)<m.i[k])return'Needs '+k;if(b.t=='cure'){if(!night)return'Ready. It starts when it gets dark';if(gs.w.cn==day&&gs.w.cp>=gs.w.ct-1e-6)return DONE1}if(total(b.out)>=20)return'Full';return''}
/* loose ends, twice a second: wind, what's in reach, and putting things on belts */
function tickMach(){/* wind is free, so it's used up first */const mills=blds.filter(b=>POW[b.t]&&!b.con&&!b.off&&(b.t=='windmill'||b.fire>0||total(b.inq))).sort((a,b)=>(a.t=='boiler')-(b.t=='boiler'));for(const b of blds)if(SRC(b.t))b.use=0;const gr=gridNow();let z=0;const sec={},cu=cureB();/* the cure machine gets its power before anything else */for(const b of cu?[cu,...blds.filter(b=>b!==cu)]:blds)if(MACH[b.t]&&MACH[b.t].p&&!b.con){const q=MACH[b.t].load||1,from=t=>mills.find(w=>w.t==t&&w.use+q<=POW[t]()[0]&&hyp(w.x-b.x,w.z-b.z)<=POW[t]()[1]),w=!b.off&&(from('windmill')||gr.find(g=>g.use+q<=g.cap&&g.n.some(n=>hyp(n.x-b.x,n.z-b.z)<=8))||from('boiler'));b.pw=w?1:0;if(w)w.use+=q}
 /* sunlight first, then oil */for(const g of gr){let u=g.use;for(const t of['solar','dynamo'])for(const b of g.n)if(b.t==t&&!b.off&&(t=='solar'||b.fire>0||total(b.inq))){b.use=Math.min(u,GRID[t]()[0]);u-=b.use}for(const b of g.n)b.grid=g.use+'/'+g.cap}
 for(const b of blds){const m=MACH[b.t];if(!m||b.con)continue;
  if(m.near){b.nl=[];for(let x=b.x-4;x<=b.x+4;x++)for(let y=b.z-4;y<=b.z+4;y++){const n=inb(x,y)&&nat[idx(x,y)];if(n&&m.near.includes(n.k)&&hyp(x-b.x,y-b.z)<=4.3)b.nl.push(n)}b.nn=b.nl.length}
  if(b.t=='reaper'){b.nl=blds.filter(f=>f.t=='farm'&&!f.con&&Math.abs(f.x-b.x)<3&&Math.abs(f.z-b.z)<3).slice(0,6);b.nn=b.nl.length}
  const k=Object.keys(b.out).find(k=>b.out[k]>0);if(k&&outTo(b,k))b.out[k]--;
  if(b.t=='store'&&b.pick&&res[b.pick]>0&&outTo(b,b.pick))res[b.pick]--;
  b.idle=idle1(b);b.on=SRC(b.t)?b.use>0?1:0:m.s||m.mend||b.t=='reaper'||b.t=='cure'?b.idle?0:1:0;if(b.on){z+=m.z||0;const r=m.burn?0:rateOf(b),add=(k,n,i)=>{(sec[k]=sec[k]||[0,0])[i]+=n};if(r&&m.near)for(const n of b.nl)add(yld(n),r/b.nl.length,0);else if(r)add(m.o[0],r*m.o[1],0);for(const k in m.i||{})add(k,(b.t=='cure'?1/CURE.sip:r)*m.i[k],1);if(m.burn&&b.fk)add(b.fk,1/m.burn[b.fk],1)}}
 /* smoothed over a few seconds, as machines stop and start between loads */
 for(const k of rks()){const s=sec[k]||[0,0],f=flow1[k]=flow1[k]||[0,0];for(const i of[0,1])f[i]+=(s[i]-f[i])*.08}if((flowN=(flowN+1)%4)==0){const o={};for(const k in flow1){const v=flow1[k].map(n=>Math.round(n*100)/100);if(v[0]||v[1])o[k]=v}gs.w.fl=o}
 return has('quiet')?z*.6:z}
/* goes a second, at the speed it's running now */
let flow1={},flowN=0;const rateOf=b=>{const m=MACH[b.t];return b.t=='reaper'?(b.nn||0)*SW.reap/T.cropWork*T.cropFood*crop():m.s?(m.near?Math.min(4,b.nn)/4:1)*(m.p&&has('oiled')?1.4:1)*(m.p&&has('motors')?1.4:1)*(b.t=='lab'?1+.2*(gs.w.nt||[]).length:1)/m.s:0},crop=()=>(has('lamps')?1.6:winter()?.5:1)*(wx=='rain'?1.35:wx=='dry'?.5:1);
function runMach(dt){for(const b of blds){const m=MACH[b.t];if(!m||b.con)continue;
 if(m.hold&&!b.held&&!b.off&&total(b.out)<20){const c=cen(b),z=nearest(zs,c,m.grab,q=>curable(q)&&q.goal!='guard');if(z){z.dead=2;b.held=m.hold;b.m2=0;snd('cage');puff(z.x,z.z,.5);pop('Caught!',c.x,c.z)}}
 if(m.range){const k=Object.keys(m.i||{})[0];b.cd-=dt;if(b.pw&&!b.off&&(!k||b.inq[k]>0)&&b.cd<=0){const c=cen(b),z=nearest(zs,c,m.range,q=>!q.dead);if(z){b.aim=Math.atan2(z.x-c.x,z.z-c.z);b.cd=m.rate;b.kick=.12;if(m.chain){zap(b,z,m);continue}b.inq[k]--;snd(m.splash?'boom':'arrow');fire(c.x,1.2,c.z,()=>[z.x,z.z],Math.max(.12,dist(z,c)*(m.splash?.03:.05)),m.cure?serumM:shellM,m.splash?.2:.5,()=>{if(m.cure&&curable(z))return cured(z);if(!m.splash)return hurtZ(z,m.dmg);puff(z.x,z.z,m.splash);for(const q of[...zs])if(!q.dead&&dist(q,z)<m.splash)hurtZ(q,m.dmg)})}}continue}
 if(!b.on)continue;
 if(m.burn){if((b.fire=(b.fire||0)-dt)<=0){const k=Object.keys(m.burn).find(k=>b.inq[k]>0);if(k){b.inq[k]--;b.fk=k;b.fire=m.burn[k];if(Math.random()<.6&&nearMe(b))snd('steam')}else b.fire=0}continue}
 if(m.mend){mendM(b,m,dt);continue}
 if(b.t=='cure'){brew(b,dt);continue}
 if(b.t=='reaper'){for(const f of b.nl||[])if(!f.gone&&!f.by&&(f.gr=(f.gr||0)+dt*SW.reap/T.cropWork*crop())>=1){f.gr=0;b.out.food=(b.out.food||0)+T.cropFood}continue}
 if(!m.s)continue;b.m2=(b.m2||0)+dt*rateOf(b);if(b.m2<1)continue;b.m2=0;if(idle1(b)){b.on=0;continue}for(const k in m.i||{})b.inq[k]-=m.i[k];
 if(m.hold)b.held--;let[k,n]=m.o;if(m.near){const t=pickR(b.nl);t.sh=.15;k=yld(t)}b.out[k]=(b.out[k]||0)+n;/* only now and then, or a big factory would never shut up */if(Math.random()<.3&&nearMe(b))snd({feller:'saw',sawmill:'saw',furnace:'forge',toolmaker:'forge',steelworks:'forge',bore:'drill',pump:'steam'}[b.t]||'mine')}}
const folkN=n=>n==1?'1 person':n+' people';
/* only ordinary zombies can be caught or cured */
const curable=z=>!z.dead&&['walk','run','spit','ice','plate','bloat'].includes(z.k),serumM=new THREE.MeshBasicMaterial({color:0x4fd0a0});MATS.push(serumM);
function cured(z){if(z.dead)return;z.dead=2;gs.w.cured=(gs.w.cured||0)+1;pop('Cured!',z.x,z.z);snd('cure');freed(z.x,z.z)}
/* the person they used to be, running for it. Only for show */
const FREED=[];function freed(x,z){relay('freed',x,z);if(FREED.length>24)return;const o=person([0x5f7fa0,0xa0645a,0x6f8a55,0xb08a4a][Math.random()*4|0],x,z);FREED.push({o,x,z,a:Math.atan2(x-C,z-C)+Math.random()-.5,l:3.5})}
function drawFreed(dt){for(let i=FREED.length;i--;){const f=FREED[i],o=f.o;f.l-=dt;f.x+=Math.sin(f.a)*4.5*dt;f.z+=Math.cos(f.a)*4.5*dt;o.g.position.set(f.x,0,f.z);o.g.rotation.y=f.a;const w=Math.sin(tt*15);o.L.rotation.x=w*.8;o.L2.rotation.x=-w*.8;o.A.rotation.x=o.A2.rotation.x=2.8+w*.3;o.g.scale.setScalar(Math.min(1,f.l*2));if(f.l<=0||!gs.w){S.remove(o.g);FREED.splice(i,1)}}}
/* lightning: from the tower to the nearest, then on to others close by */
function zap(b,z,m){const c=cen(b),hit=[];let a={x:c.x,z:c.z,y:2};snd('zap');for(let i=0;i<m.chain&&z;i++){hit.push(z);const t={x:z.x,z:z.z};fire(a.x,a.y||.8,a.z,()=>[t.x,t.z],.07+i*.05,zapM,0,()=>{},1.1);hurtZ(z,m.dmg,null,1);a=t;z=nearest(zs,t,3.2,q=>!q.dead&&!hit.includes(q))}}
/* a drone: mends the worst damage it can reach, and tops up guns that are running low */
function mendM(b,m,dt){if((b.cd-=dt)>0)return;b.cd=1;const c=cen(b),near1=o=>!o.con&&o!==b&&hyp(o.x-b.x,o.z-b.z)<=m.mend,q=blds.filter(o=>near1(o)&&o.hp<maxHp(o)-1).sort((a,b)=>a.hp/maxHp(a)-b.hp/maxHp(b))[0];
 const g=blds.find(o=>{const e=MACH[o.t]&&MACH[o.t].range&&MACH[o.t].i;return e&&near1(o)&&Object.keys(e).some(k=>(o.inq[k]||0)<10&&res[k]>4)}),fly=o=>{const e=cen(o);b.aim=Math.atan2(e.x-c.x,e.z-c.z);fire(c.x,1.4,c.z,()=>[e.x,e.z],.4,mA,1,()=>{})};
 if(q){q.hp=Math.min(maxHp(q),q.hp+14);fly(q)}if(g){const k=Object.keys(MACH[g.t].i)[0];res[k]-=5;g.inq[k]=(g.inq[k]||0)+5;fly(g)}}
const nearMe=b=>bodies().some(p=>dist(p,b)<9);
/* you beside a machine: load what it needs and take what it's made */
function workMach(dt){const need=b=>{const m=MACH[b.t],e=m.i||m.burn;return e&&!(m.burn&&total(b.inq)>9)&&Object.keys(e).find(k=>res[k]>0&&(b.inq[k]||0)<holds(m))},b=nearest(blds,P,1.6,b=>MACH[b.t]&&!b.con&&(total(b.out)||need(b)));if(!b)return false;
 const c=cen(b);P.ry=Math.atan2(c.x-P.x,c.z-P.z);P.act='heal';if((P.ld=(P.ld||0)+dt)<.12)return true;P.ld=0;const o=Object.keys(b.out).find(k=>b.out[k]>0);if(o){const n=b.out[o];b.out[o]=0;gain(o,n,c.x,c.z);snd('tend')}else{const k=need(b);res[k]--;b.inq[k]=(b.inq[k]||0)+1}return true}

/* ---- danger: noise builds up, some attacks just happen, and now and then there's a horde ---- */
const DIRS=['east','south-east','south','south-west','west','north-west','north','north-east'],dirN=a=>DIRS[(Math.round(a/.7854)%8+8)%8];
const sizeS=(n,most=SW.most)=>Math.min(most,Math.max(2,Math.round(n*(1+T.friend*(bodies().length-1))*DIFF[lev].z*(nests()?1:.7)))),/* after a while they swell faster than you'd think */hordeB=()=>5+hardS()*1.8+gs.w.hz*2+Math.max(0,hardS()-SW.late)*SW.swell,hordeN=()=>sizeS(hordeB());
function wave(n,why){const big=why=='horde'||why=='cure';if(!big&&has('scent'))n*=.65;/* once the cure's out there are fewer left to come */if(gs.w.done)n*=.5;const h=hardS(),loud=blds.filter(b=>b.on),any=blds.filter(b=>MACH[b.t]&&b.t!='bench'),o=why=='noise'&&loud.length?pickR(loud):why=='random'&&any.length&&rand()<.6?pickR(any):HQ,c=cen(o),/* from the far side of what they're after, or they'd meet the fire first */a=(hyp(c.x-C,c.z-C)>4?Math.atan2(c.z-C,c.x-C)+rnd(-1.2,1.2):rnd(0,6.28)),sides=why=='cure'?4:big?1+Math.min(3,gs.w.hz):1;n=sizeS(n,why=='cure'?CURE.most:SW.most);
 for(let i=0;i<n;i++){const b=a+(i%sides)*6.283/sides+rnd(-.3,.3),[x,z]=dry(clamp(c.x+Math.cos(b)*27,2,N-3),clamp(c.z+Math.sin(b)*27,2,N-3));gs.w.q.push([h>9&&i%5==2?'plate':h>7&&i%7==6?'bloat':h>5&&i%8==7?'brute':h>5&&i%6==5?'spit':h>2&&i%4==3?'run':'walk',x,z])}
 if(big)for(let i=0;i<Math.min(4,Math.ceil(gs.w.hz/3));i++)gs.w.q.splice((i+1)*n/5|0,0,[BOSS[(gs.w.hz-1+i)%4],...gs.w.q[i].slice(1)]);if(big){gs.w.fight=n;gs.w.rush=why=='cure'?1:0}flowDirty=true;dirtyT=0;snd(big?'howl':'groan');arrT=big?SW.lead*1.4:SW.lead;/* a marker, so you can see where they'll come from */gs.w.warn={l:big?'Horde ':'Zombies ',x:c.x+Math.cos(a)*20,z:c.z+Math.sin(a)*20,t:arrT+14};
 say(why=='cure'?'They can smell the cure! They\'re coming from every side. Keep the machine running.':big?`The horde is coming, from ${sides>1?'every side':'the '+dirN(a)}! Get back to your defences.`:`You hear groaning. ${n} zombies are coming from the ${dirN(a)}`+(o.hq?'.':`, ${why=='noise'?'drawn by the noise':'heading'}${why=='noise'?' of':' for'} your ${B[o.t].n.toLowerCase()}.`),7)}
let tickT=0,arrT=0;
function stepSolo(dt){const w=gs.w,was=time-dt;moveBelts(dt);runMach(dt);
 if((tickT-=dt)<=0){tickT=.5;coldS();cureTick();const z=tickMach();w.h=clamp(w.h+(z?z*.5*SW.heat*(night?1.3:1):-.1),0,100);
  if(gs.at&&seen[idx(gs.at.x|0,gs.at.z|0)])gs.at=null;for(const q of zs)if(q.burn>0&&!q.dead){q.burn-=.5;hurtZ(q,q.bd*.5);if(rand()<.7)puff(q.x,q.z,.35)}
  if(gs.ease&&day>1){if(w.h>=100){w.h=0;w.nw=0;wave(2+hardS()*.9,'noise')}else if(now()>w.rt&&!raiders&&!(day==w.hn&&!night)){w.rt=now()+rnd(...SW.gap);wave(1+hardS()*.6,'random')}}
  const nw=w.h>=85?2:w.h>=55?1:0;if(nw>(w.nw||0)){w.nw=nw;say(nw>1?'Your machines are very loud now. An attack is close.':'The noise of your machines is carrying. Zombies will come for it before long.',7)}else if(w.h<40)w.nw=0;if(w.warn&&(w.warn.t-=.5)<=0)w.warn=null;
  /* beating a horde pays, in whatever this age runs on */if(w.fight&&!w.q.length&&!zs.some(z=>!z.dead&&z.goal=='fire')){const k=['iron','gear','steel','circuit','sample','serum'][age()],n=6+w.hz*3;res[k]+=n;res.scrap+=w.fight;pop('+'+n+' '+k,C,C);snd('up');say(`You beat the horde! All ${w.fight} of them. You found ${n} ${k} and ${w.fight} scrap on them.`,9);w.fight=0}}
 volShoot(dt);if(w.wt>0&&(w.wt-=dt)<=0){w.wt=0;return cureEnd()}
 if(w.q.length&&(arrT-=dt)<=0){/* the ones after the cure all come within one night */arrT=w.rush&&w.fight?Math.min(.45,CURE.rush/w.fight):.45;const[k,x,z]=w.q.shift();addZ(k,x,z,{goal:'fire'})}
 /* a few come every night, and again before morning once you've had time to settle in */if(night&&day!=w.hn&&(was<8&&time>=8||day>3&&was<32&&time>=32))wave(was<8?1.5+hardS()*.5:1+hardS()*.35,'night');
 if(!night&&was<T.day-T.dusk&&time>=T.day-T.dusk)say(day==w.hn?'The horde comes tonight. Get ready!':'It\'s getting dark. Zombies come at night, so get back to the fire.',6);
 if(!night&&time>=T.day){night=true;time=0;snd('dusk');say('Night '+day+'.',4);if(day==w.hn){wave(hordeB(),'horde');w.hz++;w.hn=day+rnd(SW.horde[1],SW.horde[2]+1)|0}}
 else if(night&&time>=T.night)dawnS()}
function dawnS(){tally();night=false;time=0;day++;const w=gs.w,sWas=season(),need=eat();let t='Day '+day+'. ';if(res.food>=need){res.food-=need;hungry=0;t+=`You ate ${need} food. `}else{res.food=0;hungry++;t+=`There wasn't enough to eat. You're slower and weaker${hungry>1?', and it\'s getting worse':''}. `}
 for(const b of blds)b.deals=4;for(const p of pls)if(!hungry)p.hp=Math.min(pmax(p),p.hp+30);HQ.hp=Math.min(HQ.max,HQ.hp+HQ.max*.15);wx=nwx;nwx=pickWx(day+1);chill=0;if(wx=='storm')t+='A storm has rolled in. ';if(season()!=sWas)t+=SEASON[season()]+' has come. ';
 for(let i=0;i<500;i++)grow(rnd(1,N-1)|0,rnd(1,N-1)|0,.35);for(const n of nat)if(n&&n.rich)n.n=Math.max(n.n,Math.min(90,n.n+15));
 for(const q of zones)if(bodies().every(p=>dist(p,q)>30))guards(q);newEvent();if(day==w.hn)t+='A horde is coming tonight. ';else if(day==w.hn-1)t+='A horde is coming tomorrow night. Build walls and traps, and stock up on food. ';gs.ease=1;
 snd('dawn');say(t,9);tally();use=[{},use[0]];save()}

/* ---- losing. Going down with a friend still up just means waiting for them, as in every other mode ---- */
function lostLife(why){const w=gs.w;if(w.die=='bed')return false;if(w.die=='few'&&--w.lives>0){for(const p of pls)p.hp=Math.min(p.hp,pmax(p));say(why+` You have ${w.lives==1?'one life':w.lives+' lives'} left, and you're weaker now.`,8);return false}
 const b=day>opts.sbest;if(b){opts.sbest=day;keep()}if(!god)forget('solo');end(false,'You held out until day '+day,`${why} ${kills} zombies went before you${gs.w.cured?`, ${folkN(gs.w.cured)} got their life back`:''}, and you reached the ${AGES[age()].n.toLowerCase()} age.${b?' That\'s your best yet.':' Your best is day '+opts.sbest+'.'}`);return true}
const downS=v=>pls.every(p=>p===v||p.out>0)&&lostLife('You fell.');
/* the fire going out costs a life too. The dead scatter, and it can be lit again */
function fireOut(){if(lostLife('The fire went out.'))return;gs.w.fight=0;HQ.hp=HQ.max*.6;gs.w.q=[];/* a breather, or one bad night leads straight to the next */gs.w.rt=Math.max(gs.w.rt,(day-1)*(T.day+T.night)+(night?T.day+time:time)+SW.gap[1]*1.5);if(night)time=Math.max(time,33);for(const z of zs)if(z.goal=='fire')z.dead=2;let n=0;for(const k in res){const u=res[k]*.25|0;res[k]-=u;n+=u}snd('bad');say(`The fire went out. You got it lit again, but lost ${n} of what was stored.`,8)}

/* ---- learning, and weapons made from parts ---- */
const ageOpen=i=>!AGES[i].key||has(AGES[i].key),lessons=()=>AGES.flatMap((a,i)=>ageOpen(i)?a.l:[]);
function learnS(k){const t=lessons().find(t=>t[0]==k);if(!t||!solo()||has(k)||!cnt('bench')||!can(t[3]))return false;pay(t[3]);learn(k);beltV++;if(k=='wind')toMarsh();if(k=='wind')say('The age of wind! Put a windmill near some trees, with a tree feller beside it.',8);if(k=='steam')toCity();if(k=='electric')toSnow();if(k=='lab')say('The age of the lab! Build a laboratory and give it samples and food. Every bit of serum counts.',8);if(k=='electric')say('The age of electricity! Build a generator, then a line of pylons to wherever you need power.',8);if(k=='cure')say('This is it. Build the cure machine by the fire, fill it with serum and give it power. Then survive five nights.',10);if(k=='steam')snd('whistle'),say('The age of steam! A boiler burns wood or oil, and powers machines all around it.',8);return true}
const PW=()=>({h:'rock',l:'stick',x:'',own:['h.rock','l.stick']}),wepOf=q=>q.gear.w||(q.gear.w=PW());
/* what a set of parts does */
function wepStat(w){const h=PART.h[w.h],l=PART.l[w.l],x=PART.x[w.x];return{d:Math.round(h.d*(l.d||1)*(x.d||1)),cd:.45*(h.r||1)*(l.r||1),far:(h.far||0)+(l.far||0),all:h.all,burn:x.burn||0,pierce:h.pierce||0,leech:x.leech||0,shove:.35+(h.shove||0)+(l.shove||0)+(x.shove||0),chop:h.chop||1,mine:h.mine||1}}
const wepName=w=>cap1([PART.x[w.x].a,PART.l[w.l].a,PART.h[w.h].n.toLowerCase()].filter(Boolean).join(' '));
/* you only pay for parts you haven't made before */
function partCost(w,own){const c={};for(const s of['h','l','x'])if(w[s]&&!own.includes(s+'.'+w[s]))for(const k in PART[s][w[s]].c)c[k]=(c[k]||0)+PART[s][w[s]].c[k];return c}
const atBench=()=>blds.some(b=>b.t=='bench'&&!b.con&&dist(cen(b),P)<4);
function craft(h,l,x){if(!solo()||!Object.hasOwn(PART.h,h)||!Object.hasOwn(PART.l,l)||!Object.hasOwn(PART.x,x)||!atBench())return false;const w=wepOf(P),n={h,l,x},c=partCost(n,w.own);if(!can(c))return false;pay(c);P.gear.w={...n,own:[...new Set([...w.own,...['h','l','x'].filter(s=>n[s]).map(s=>s+'.'+n[s])])]};snd('forge');tell(P,'You made a '+wepName(n).toLowerCase()+'.',4);return true}
/* a healing vial gives you something back for each kill */
const leech=(z,w)=>{if(z.dead==1&&w.leech&&!(P.out>0))P.hp=Math.min(pmax(),P.hp+w.leech)};
/* the hit itself */
function hitS(z){const w=wepStat(wepOf(P)),hit=(q,k)=>{const d=dist(q,P)||1;if(q.k!='brute'&&!ZK[q.k].b){q.x+=(q.x-P.x)/d*w.shove;q.z+=(q.z-P.z)/d*w.shove}if(w.burn){q.burn=3;q.bd=w.burn}hurtZ(q,w.d*(P.role=='fighter'?1.25:1)*k,null,w.pierce);leech(q,w)};P.cd=w.cd;if(w.all)for(const q of zs)if(q!==z&&!q.dead&&dist(q,z)<1.5)hit(q,.6);hit(z,1)}
/* the 3D weapon, the same shape as its picture */
const HEAD3={rock:[['d',0x8d8e88,0,0,.62,.17,.16,.18]],axe:[['b',0xb7bcc0,0,-.13,.6,.05,.3,.22],['b',0xdfe3e6,0,-.28,.6,.03,.05,.27]],pick:[['b',0x8f979c,0,0,.64,.07,.7,.09]],spike:[['c',0xc9ced2,0,0,.82,.08,.4,.08,1.57]],saw:[['b',0xb7bcc0,0,0,.72,.04,.42,.42],['b',0x8f979c,0,0,.72,.035,.42,.42,.785],['b',0x5b5b60,0,0,.72,.1,.1,.1]],maul:[['b',0x5b5b60,0,0,.66,.24,.44,.26],['b',0x7d7e86,0,.2,.66,.26,.06,.28]],blade:[['b',0x8fa3b0,0,0,.86,.05,.2,.6],['b',0xdfe8ee,0,-.09,.86,.03,.06,.6],['b',0x59636b,0,0,.55,.1,.34,.06]],volt:[['b',0x40484e,0,0,.86,.06,.22,.6],['b',0x7fe0ff,0,-.02,.86,.065,.04,.56],['b',0xd08a4a,0,0,.55,.12,.34,.08]],needle:[['b',0xe4eef0,0,0,.68,.18,.18,.3],['b',0x4fd0a0,0,0,.7,.19,.19,.18],['b',0xc9ced2,0,0,.52,.26,.26,.05],['b',0xc9ced2,0,0,1.02,.04,.04,.44]],chain:[['b',0xd9623b,0,0,.52,.2,.28,.26],['b',0x8fa3b0,0,0,.9,.06,.18,.56],['b',0x30363a,0,0,.9,.04,.24,.6]]},
 HAND3={stick:[['b',0x6b4a2f,0,0,.25,.06,.06,.7]],pole:[['b',0x8a6239,0,0,.2,.05,.05,1.5]],grip:[['b',0xa0754a,0,0,.25,.07,.07,.7],['b',0xe9e2cf,0,0,.05,.09,.09,.08],['b',0xe9e2cf,0,0,.2,.09,.09,.08]],spring:[['b',0xa0754a,0,0,.25,.05,.05,.7],['b',0xc9ced2,0,0,.2,.1,.1,.05],['b',0xc9ced2,0,0,.3,.1,.1,.05],['b',0xc9ced2,0,0,.4,.1,.1,.05]],piston:[['b',0x8fa3b0,0,0,.25,.05,.05,.7],['b',0x59636b,0,0,.18,.14,.14,.3],['b',0xe0a63c,0,0,.08,.16,.16,.05],['b',0xe0a63c,0,0,.28,.16,.16,.05]]},
 EXT3={'':[],nails:[['b',0xdfe3e6,0,0,.48,.2,.03,.03],['b',0xdfe3e6,0,0,.42,.03,.2,.03]],rag:[['c',0xff8a35,0,.12,.48,.11,.24,.11],['b',0xe9e2cf,0,0,.48,.1,.1,.12]],tar:[['c',0xff5a25,0,.18,.48,.17,.36,.17],['c',0xffb347,0,.12,.48,.1,.24,.1],['b',0x1d1a22,0,0,.48,.12,.1,.14]],cell:[['b',0xd08a4a,0,0,.46,.13,.13,.2],['b',0x7fe0ff,0,.07,.46,.05,.03,.12]],vial:[['b',0xe4eef0,0,0,.46,.13,.13,.22],['b',0x4fd0a0,0,0,.44,.14,.14,.12]],weight:[['b',0x40484e,0,0,.46,.14,.14,.14]]};
function wepTool(q){const w=wepOf(q),k='w'+w.h+w.l+w.x,up=w.l=='pole'?.3:0;if(!TOOL[k])TOOL[k]=[...HAND3[w.l],...[...HEAD3[w.h],...EXT3[w.x]].map(p=>{const a=[...p];a[4]+=up;return a})];return k}

/* ---- what the machines look like ---- */
const MPART={
 bench(a){a('b',0x8a6239,0,.55,0,1,.12,.7);for(const x of[-.4,.4])for(const z of[-.25,.25])a('b',0x6b4a2f,x,.26,z,.1,.52,.1);a('b',0x59636b,-.25,.7,0,.3,.18,.16);a('b',0xb7bcc0,.2,.64,.05,.4,.04,.08,0,.5);a('b',0xd9623b,.32,.68,-.2,.14,.14,.14)},
 store(a){a('b',0x8a6239,0,.35,0,.92,.7,.92);a('b',0x5a3a22,0,.35,.47,.96,.1,.03);a('b',0x5a3a22,0,.35,-.47,.96,.1,.03);a('b',0xb5793a,0,.75,0,1,.12,1);a('b',0x59636b,0,.76,0,.16,.13,1.02);a('b',0x59636b,0,.62,.48,.18,.2,.04)},
 furnace(a){a('b',0x7a6a5e,0,.4,0,.92,.8,.92);a('b',0x5f5249,0,.95,0,.66,.4,.66);a('b',0x4a4038,0,1.4,0,.36,.6,.36);a('b',0xff8a35,0,.3,.465,.42,.32,.02);a('b',0x30363a,0,.5,.47,.5,.06,.04)},
 windmill(a){a('b',0x8d8e88,0,.2,0,.8,.4,.8);a('b',0xa0754a,0,.95,0,.6,1.2,.6);a('b',0x8a6239,0,1.8,0,.48,.6,.48);a('c',0xa8503a,0,2.35,0,.5,.6,.5);a('b',0x59636b,0,1.85,.32,.12,.12,.2)},
 feller(a){a('b',0x5a3a22,0,.12,0,.92,.24,.92);a('b',0x8a6239,0,.5,0,.5,.6,.5);a('b',0xa8503a,0,.84,0,.6,.1,.6);a('b',0xa0754a,-.3,.32,.3,.16,.16,.3)},
 breaker(a){a('b',0x59636b,0,.14,0,.94,.28,.94);for(const x of[-.32,.32])a('b',0x6b4a2f,x,.85,0,.12,1.2,.14);a('b',0x6b4a2f,0,1.45,0,.8,.12,.18);a('d',0x8d8e88,0,.32,0,.2)},
 sawmill(a){a('b',0x6b4a2f,0,.2,0,.94,.4,.8);a('b',0xa0754a,0,.44,0,1,.08,.86);a('b',0x7a5431,-.05,.54,-.24,.8,.14,.16);a('b',0xc9995a,.05,.52,.28,.8,.06,.18)},
 toolmaker(a){a('b',0x59636b,0,.3,0,.9,.6,.9);a('b',0x7d8a94,0,.62,0,.96,.08,.96);a('b',0x30363a,-.28,.95,-.2,.2,.6,.2);a('b',0xff8a35,.25,.35,.46,.24,.2,.02)},
 reaper(a){a('b',0x5f7a42,0,.3,0,.8,.4,.8);a('b',0xa8503a,0,.55,0,.6,.12,.6);for(const x of[-.42,.42])a('b',0x3a2c1e,x,.2,0,.12,.4,.4)},
 cross(a){a('b',0x4a4038,0,.05,0,1,.08,.72);a('b',0x4a4038,0,.05,0,.72,.08,1);for(const x of[-.42,.42])for(const z of[-.42,.42])a('b',0x6b4a2f,x,.2,z,.14,.4,.14);a('b',0x8a6239,0,.44,0,1,.1,1);a('b',0xf0c24b,0,.5,0,.6,.02,.12);a('b',0xf0c24b,0,.5,0,.12,.02,.6)},
 boiler(a){a('b',0x59636b,0,.12,0,.94,.24,.94);a('b',0xa8503a,-.08,.6,0,.7,.75,.76);a('b',0x30363a,-.08,.42,0,.74,.07,.8);a('b',0x30363a,-.08,.82,0,.74,.07,.8);a('b',0x40484e,-.2,1.35,-.15,.24,.9,.24);a('b',0x30363a,-.2,1.8,-.15,.32,.1,.32);a('b',0xff8a35,-.08,.32,.39,.34,.2,.02);a('b',0xe0a63c,.05,1.02,.15,.14,.14,.14)},
 pump(a){a('b',0x59636b,0,.08,0,.94,.16,.94);a('b',0x6b4a2f,-.14,.55,0,.12,.95,.12,0,0,-.18);a('b',0x6b4a2f,.14,.55,0,.12,.95,.12,0,0,.18);a('b',0x30363a,.42,.3,0,.14,.5,.14);a('b',0xa8503a,-.36,.28,0,.24,.3,.4)},
 bore(a){a('b',0x59636b,0,.12,0,.96,.24,.96);for(const x of[-.36,.36])for(const z of[-.36,.36])a('b',0x40484e,x,.85,z,.1,1.4,.1);a('b',0xa8503a,0,1.55,0,.9,.16,.9);a('b',0xe0a63c,0,1.7,0,.36,.2,.36)},
 steelworks(a){a('b',0x59636b,0,.35,0,.96,.7,.96);a('b',0x40484e,0,.74,0,1,.1,1);a('b',0x8d5a45,-.22,1.05,-.2,.4,.6,.4);a('b',0x30363a,-.22,1.4,-.2,.46,.1,.46);a('b',0xff8a35,.2,.82,.2,.42,.08,.36);a('b',0xff8a35,0,.3,.485,.5,.24,.02);a('b',0x8fa3b0,.32,.86,-.3,.2,.14,.24)},
 steamgun(a){a('b',0x59636b,0,.2,0,.96,.4,.96);a('b',0x40484e,0,.48,0,.74,.18,.74);a('b',0xa8503a,-.36,.55,-.36,.2,.5,.2)},
 dynamo(a){a('b',0x40484e,0,.1,0,.96,.2,.96);a('b',0x3f6f8a,0,.5,0,.86,.6,.7);a('b',0x30363a,0,.5,.36,.5,.4,.03);a('b',0xe0a63c,-.3,.84,0,.16,.1,.5);a('b',0x59636b,.3,1.1,-.2,.14,.6,.14);a('b',0x7fe0ff,.12,.62,.38,.12,.12,.02)},
 pylon(a){a('b',0x59636b,0,.08,0,.5,.16,.5);for(const x of[-.14,.14])for(const z of[-.14,.14])a('b',0x7d8a94,x,1,z,.05,1.9,.05,z<0?.05:-.05,0,x<0?-.05:.05);a('b',0x59636b,0,2,0,.9,.08,.12);a('b',0x59636b,0,1.55,0,.6,.06,.1);for(const x of[-.4,.4])a('b',0xd08a4a,x,1.88,0,.08,.18,.08)},
 solar(a){a('b',0x59636b,0,.25,0,.14,.5,.14);a('b',0x8f9aa0,0,.62,0,.98,.06,.86,.45);a('b',0x27466e,0,.66,.01,.9,.05,.78,.45);for(const x of[-.2,.2])a('b',0x8fb0c4,x,.68,.01,.03,.05,.78,.45)},
 salvager(a){a('b',0x40484e,0,.16,0,.96,.32,.96);a('b',0xe0a63c,-.2,.55,-.15,.5,.5,.55);a('b',0x8fc4d8,-.2,.62,.14,.4,.24,.03);for(const x of[-.44,.44])a('b',0x26282b,x,.14,0,.12,.28,1)},
 assembler(a){a('b',0x59636b,0,.28,0,.96,.56,.96);a('b',0x3f6f8a,0,.6,0,1,.08,1);a('b',0x40484e,-.3,.95,-.3,.24,.7,.24);a('b',0x5fae7a,.18,.67,.2,.4,.05,.34);a('b',0xd08a4a,.18,.7,.2,.12,.04,.12)},
 tesla(a){a('b',0x40484e,0,.14,0,.86,.28,.86);a('b',0x59636b,0,.8,0,.24,1.1,.24);for(const y of[.55,.8,1.05,1.3])a('b',0xd08a4a,0,y,0,.42,.09,.42)},
 drone(a){a('b',0x40484e,0,.1,0,.98,.2,.98);a('b',0xe0a63c,0,.21,0,.7,.02,.7);a('b',0x40484e,0,.225,0,.54,.02,.54);a('b',0x3f6f8a,-.38,.35,-.38,.18,.4,.18)},
 lab(a){a('b',0xd8dcd8,0,.4,0,.96,.8,.96);a('b',0x3f8f78,0,.82,0,1,.08,1);a('b',0x7fc4dd,0,.5,.485,.6,.3,.02);a('b',0x59636b,-.3,1.05,-.25,.22,.4,.22);a('b',0xc0392b,.28,.88,.28,.24,.05,.08);a('b',0xc0392b,.28,.885,.28,.08,.05,.24)},
 cure(a){a('b',0x59636b,0,.15,0,1.5,.3,1.5);a('b',0xd8dcd8,0,.42,0,1.2,.26,1.2);a('b',0x4fd0a0,0,1.35,0,.62,1.6,.62);for(const x of[-.42,.42])for(const z of[-.42,.42])a('b',0x8f9aa0,x,1.35,z,.12,1.7,.12);a('b',0xd8dcd8,0,2.25,0,1.15,.22,1.15);a('b',0x3f8f78,0,2.42,0,.8,.14,.8);a('b',0x59636b,.2,2.85,-.2,.1,.8,.1);a('b',0xc0392b,.2,3.28,-.2,.16,.12,.16);a('b',0x30363a,0,.42,.61,.5,.16,.02);a('b',0xc0392b,-.4,.42,.61,.06,.18,.03);a('b',0xc0392b,-.4,.42,.61,.18,.06,.03);a('b',0xd08a4a,.66,.8,0,.12,1,.12);a('b',0xd08a4a,-.66,.8,0,.12,1,.12)},
 cage(a){a('b',0x40484e,0,.08,0,.98,.16,.98);for(const i of[-.44,.44]){a('b',0x59636b,i,1.5,0,.1,.1,.98);a('b',0x59636b,0,1.5,i,.98,.1,.1)}a('b',0x8f9aa0,0,1.5,0,.06,.06,.9);for(const i of[-.44,-.16,.16,.44])for(const j of[-.44,.44]){a('b',0x8f9aa0,i,.8,j,.05,1.4,.05);if(Math.abs(i)<.4)a('b',0x8f9aa0,j,.8,i,.05,1.4,.05)}a('b',0xe0a63c,.34,.6,.48,.16,.16,.06)},
 darter(a){a('b',0x59636b,0,.14,0,.9,.28,.9);a('b',0xd8dcd8,0,.6,0,.44,.7,.44);a('b',0x3f8f78,0,.96,0,.54,.08,.54);a('b',0x4fd0a0,.32,.5,-.2,.2,.5,.2)},
 thrower(a){a('b',0x6d5236,0,.2,0,.94,.4,.94);a('b',0x59636b,0,.42,0,.8,.06,.8);for(const x of[-.2,.2])a('b',0x8a6239,x,.65,0,.1,.5,.3)}};
/* the part of each that moves: its shape, then where it sits */
const MTOP={windmill:[[...[0,1,2,3].flatMap(i=>{const a=i*1.5708,c=Math.cos(a),s=Math.sin(a);return[['b',0x6b4a2f,c*.55,s*.55,0,1.1,.07,.05,0,0,a],['b',0xf3ead6,c*.65-s*.13,s*.65+c*.13,.02,.8,.26,.03,0,0,a]]}),['b',0x59636b,0,0,.03,.18,.18,.1]],0,1.85,.45],
 feller:[[['b',0x59636b,0,0,.28,.1,.08,.6],['b',0xb7bcc0,0,0,.62,.4,.04,.4],['b',0xb7bcc0,0,0,.62,.4,.035,.4,0,.785]],0,.95,0],breaker:[[['b',0x59636b,0,0,0,.34,.34,.34],['b',0x8a6239,0,.32,0,.1,.4,.1]],0,.75,0],
 sawmill:[[['b',0xb7bcc0,0,0,0,.56,.56,.04],['b',0x8f979c,0,0,0,.56,.56,.035,0,0,.785]],0,.5,.05],toolmaker:[[['b',0xc9ced2,0,0,0,.34,.1,.34],['b',0xc9ced2,0,0,0,.34,.1,.34,0,.785],['b',0x30363a,0,.02,0,.12,.12,.12]],.18,.74,.05],
 reaper:[[0,1,2,3,4].map(i=>['b',0xc9ced2,0,Math.sin(i*1.257)*.24,Math.cos(i*1.257)*.24,.8,.05,.05]),0,.45,.5],boiler:[[['b',0xc9ced2,0,0,0,.05,.56,.1],['b',0xc9ced2,0,0,0,.05,.1,.56],['b',0x30363a,0,.27,0,.07,.08,.4],['b',0x30363a,0,-.27,0,.07,.08,.4],['b',0x30363a,0,0,.27,.07,.4,.08],['b',0x30363a,0,0,-.27,.07,.4,.08]],.36,.6,0],pump:[[['b',0x7a5431,0,0,0,1.1,.14,.14],['b',0x40484e,.52,-.06,0,.16,.34,.2],['b',0x59636b,-.48,-.04,0,.22,.26,.26]],0,1.06,0],bore:[[['b',0x8fa3b0,0,0,0,.18,1.1,.18],['b',0xc9ced2,0,-.2,0,.4,.07,.12],['b',0xc9ced2,0,-.38,0,.12,.07,.34],['b',0xc9ced2,0,0,0,.12,.07,.4]],0,.85,0],steamgun:[[['b',0x40484e,0,0,.25,.3,.3,.9],['b',0x8fa3b0,0,0,.68,.36,.36,.12],['b',0xe0a63c,0,0,-.05,.34,.34,.08],['b',0x30363a,0,0,.75,.2,.2,.02]],0,.78,0],dynamo:[[['b',0xc9ced2,0,0,0,.06,.44,.1],['b',0xc9ced2,0,0,0,.06,.1,.44],['b',0xd08a4a,0,0,0,.08,.16,.16]],-.46,.5,0],salvager:[[['b',0x59636b,0,.18,.3,.1,.1,.7,-.5],['b',0x59636b,0,.2,.72,.08,.4,.08],['b',0xc9ced2,0,.02,.72,.3,.08,.3]],.18,.7,0],assembler:[[['b',0xc9ced2,0,0,.25,.08,.08,.55],['b',0xe0a63c,0,-.1,.5,.12,.2,.12]],-.3,1.2,-.3],tesla:[[['d',0x8fe8ff,0,0,0,.24],['b',0xc9ced2,0,-.16,0,.36,.05,.36]],0,1.62,0],lab:[[['b',0xe4eef0,0,0,0,.24,.36,.24],['b',0x4fd0a0,0,-.05,0,.26,.2,.26],['b',0x59636b,0,.2,0,.14,.08,.14]],.12,1.05,-.2],cure:[[['b',0xc9f5e4,0,0,0,.84,.09,.84],['b',0xc9f5e4,0,.45,0,.84,.09,.84],['b',0xc9f5e4,0,-.45,0,.84,.09,.84]],0,1.35,0],cage:[[['b',0x57506a,0,.62,0,.5,.5,.3],['b',0x6f9160,0,1.02,0,.34],['b',0xe8e4c0,-.08,1.05,.172,.07,.06,.01],['b',0xe8e4c0,.08,1.05,.172,.07,.06,.01],['b',0x2b1a1a,.02,.93,.172,.16,.05,.01],['b',0x6f9160,-.2,.72,.26,.13,.13,.4],['b',0x6f9160,.2,.72,.26,.13,.13,.4],['b',0x4a4438,-.12,.26,0,.17,.3,.2],['b',0x4a4438,.12,.26,0,.17,.3,.2]],0,.12,0],darter:[[['b',0xd8dcd8,0,0,.1,.24,.24,.6],['b',0x4fd0a0,0,.14,0,.14,.1,.4],['b',0xc9ced2,0,0,.62,.06,.06,.5]],0,1.14,0],drone:[[['b',0x59636b,0,0,0,.26,.12,.34],['b',0x7fe0ff,0,0,.18,.1,.06,.02],...[[-.26,-.26],[.26,-.26],[-.26,.26],[.26,.26]].map(([x,z])=>['b',0x26282b,x,.08,z,.26,.02,.26]),['b',0x40484e,0,.03,0,.5,.04,.08,0,.785],['b',0x40484e,0,.03,0,.5,.04,.08,0,-.785]],0,.9,0],thrower:[[['b',0x7a5431,0,0,.15,.12,.12,.9],['b',0x59636b,0,.06,-.24,.3,.14,.24],['d',0x8d8e88,0,.12,-.24,.13]],0,.85,0]};
function turnTop(b,dt){const t=b.top;if(b.t=='tesla'){const k=b.kick>0?1.5:1;if(b.kick>0)b.kick-=dt;t.scale.setScalar(k);return}if(b.t=='drone'){const u=b.on?1:0;t.position.y+=((u?1.1+Math.sin(tt*2+b.x)*.12:.3)-t.position.y)*Math.min(1,dt*3);if(b.aim!=null)t.rotation.y=b.aim;return}if(b.t=='cage'){t.visible=b.held>0&&!b.con;t.rotation.y=Math.sin(tt*1.7+b.x)*.6;t.rotation.z=Math.sin(tt*9+b.x)*.05;return}if(b.t=='darter'){if(b.aim!=null)t.rotation.y=b.aim;if(b.kick>0)b.kick-=dt;return}if(b.t=='steamgun'){if(b.aim!=null)t.rotation.y=b.aim;t.position.y=b.kick>0?.86:.78;if(b.kick>0)b.kick-=dt;return}if(b.t=='thrower'){if(b.aim!=null)t.rotation.y=b.aim;t.rotation.x=b.kick>0?.9:-.25;if(b.kick>0)b.kick-=dt;return}if(!b.on)return;b.tw=(b.tw||0)+dt;const w=b.tw;if(b.t=='windmill')t.rotation.z=w*1.6;else if(b.t=='feller')t.rotation.y=Math.sin(w*.9)*2.5;else if(b.t=='boiler')t.rotation.x=w*7;else if(b.t=='pump')t.rotation.z=Math.sin(w*2.4)*.28;else if(b.t=='bore'){t.rotation.y=w*8;t.position.y=.8+Math.sin(w*1.3)*.14}else if(b.t=='breaker')t.position.y=.62+Math.abs(Math.sin(w*2.6))*.42;else if(b.t=='sawmill')t.rotation.z=w*9;else if(b.t=='toolmaker')t.rotation.y=w*2;else if(b.t=='reaper')t.rotation.x=w*4;else if(b.t=='dynamo')t.rotation.x=w*14;else if(b.t=='cure'){t.rotation.y=w*2.5;t.position.y=1.35+Math.sin(w*4)*.14}else if(b.t=='lab'){t.rotation.y=w*2;t.position.y=1.05+Math.sin(w*3)*.05}else if(b.t=='salvager')t.rotation.y=Math.sin(w)*1.6;else if(b.t=='assembler')t.rotation.y=.8+Math.sin(w*2.2)*.7}
/* every belt is one draw call, and everything riding on them another. shortcut: up to 4000 of each on screen, plenty until someone builds more than that in one view */
const ITEM={wood:[0x7a5431,.2,.18,.42],stone:[0x9a9b95,.26,.22,.26],ore:[0xc96f3a,.24,.22,.24],iron:[0xc9ced2,.18,.14,.36],food:[0xe9b53c,.24,.2,.24],plank:[0xd9a86a,.22,.07,.46],gear:[0xe0b83c,.3,.1,.3],scrap:[0x7d8a94,.24,.16,.28],fuel:[0xc0392b,.2,.3,.2],oil:[0x2b2436,.24,.28,.24],steel:[0x8fb0c4,.2,.12,.42],copper:[0xd08a4a,.26,.18,.26],circuit:[0x5fae7a,.32,.07,.28],sample:[0xb0475a,.14,.3,.14],serum:[0x4fd0a0,.16,.34,.16]};for(const k in ITEM)ITEM[k][0]=lin(ITEM[k][0]);
let beltM=null,itemM=null,beltAt='',wireM=null,wireAt='';
/* the wires of the grid, hanging a little */
function drawWires(){const l=solo()?gridNow().flatMap(g=>g.w):[],k=wireV+','+l.length;if(k==wireAt)return;wireAt=k;if(wireM){S.remove(wireM);wireM.geometry.dispose()}wireM=null;if(!l.length)return;const v=[],top={pylon:1.95,solar:.7,dynamo:1.4};for(const[a,b]of l){let q=null;for(let i=0;i<=8;i++){const f=i/8,p=[a.x+.5+(b.x-a.x)*f,top[a.t]+(top[b.t]-top[a.t])*f-Math.sin(f*Math.PI)*.45,a.z+.5+(b.z-a.z)*f];if(q)v.push(...q,...p);q=p}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));wireM=new THREE.LineSegments(g,drawWires.m=drawWires.m||new THREE.LineBasicMaterial({color:0x1d2124}));wireM.frustumCulled=false;S.add(wireM)}
function drawBelts(){drawWires();if(!solo()){if(beltM)beltM.count=itemM.count=0;beltAt='';return}
 if(!beltM){const im=(g,m)=>{const q=new THREE.InstancedMesh(g,m,4000);q.frustumCulled=false;q.receiveShadow=true;/* before count goes to 0, as that's how three.js sizes the list */if(m.vertexColors!==true)q.setColorAt(0,TINT);q.count=0;S.add(q);return q};beltM=im(bake('beltG',[['b',0x4a4038,0,.05,0,.72,.08,1],['b',0x8a6239,-.4,.08,0,.1,.16,1],['b',0x8a6239,.4,.08,0,.1,.16,1],['b',0xc9b27a,-.12,.095,.02,.34,.02,.09,0,-.7],['b',0xc9b27a,.12,.095,.02,.34,.02,.09,0,.7]]),new THREE.MeshLambertMaterial({vertexColors:true}));itemM=im(uBox,new THREE.MeshLambertMaterial())}
 const r=VIEW1(),k=[beltV,cx.x>>2,cx.z>>2,r].join(),l=blds.filter(b=>b.t=='belt'&&Math.abs(b.x-cx.x)<r+4&&Math.abs(b.z-cx.z)<r+4);M4.scale.set(1,1,1);
 if(k!=beltAt){beltAt=k;let n=0;for(const b of l){if(n>3999)break;M4.position.set(b.x+.5,0,b.z+.5);M4.rotation.set(0,Math.atan2(...D4[b.dir]),0);M4.updateMatrix();beltM.setMatrixAt(n++,M4.matrix)}beltM.count=n;beltM.instanceMatrix.needsUpdate=true}
 let n=0;for(const b of l){const t=b.it&&ITEM[b.it];if(!t||n>3999)continue;const p=(b.p||0)-.5,f=D4[p<0&&b.from!=null?b.from:b.dir];M4.position.set(b.x+.5+f[0]*p,.1+t[2]/2,b.z+.5+f[1]*p);M4.rotation.set(0,Math.atan2(f[0],f[1]),0);M4.scale.set(t[1],t[2],t[3]);M4.updateMatrix();itemM.setMatrixAt(n,M4.matrix);itemM.setColorAt(n++,t[0])}
 itemM.count=n;itemM.instanceMatrix.needsUpdate=true;if(itemM.instanceColor)itemM.instanceColor.needsUpdate=true;M4.scale.set(1,1,1)}
