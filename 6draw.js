/* ================= map ================= */
const css=c=>'#'+c.toString(16).padStart(6,'0');
const mb=document.createElement('canvas');mb.width=mb.height=N;
/* the map only shows as much as you've explored, so there's no empty black edge. MV = its corner and width */
let MV=[0,0,N];
function drawMap(c,s,big){if(!miniBase){miniBase=1;let a=N,b=0;for(let i=0;i<N*N;i++)if(seen[i]){const x=i%N,z=i/N|0;a=Math.min(a,x,z);b=Math.max(b,x,z)}a=Math.max(0,a-3);b=Math.min(N,b+4);MV=b>a?[a,a,b-a]:[0,0,N];const x=mb.getContext('2d'),im=x.createImageData(N,N),d=im.data;for(let i=0;i<N*N;i++){let v=0x1c2418;if(seen[i]){v=wat[i]==1?gs.w?hillA[i]==5?0x3f7c96:0x44706e:0x4a86a3:wat[i]?0x8a6239:solo()&&hillA[i]?hillA[i]==3?isRoad(i%N,i/N|0)?0x55585a:0x7a7d7e:hillA[i]==5?0xd8c48a:hillA[i]==4?0xdde5ea:hillA[i]==2?0x4e5440:0x94835f:winter()?0xa9b2ab:0x75884b;const n=nat[i],b=G[i];if(n)v=n.rich?{wood:0x2f7a3a,stone:0xd8d8d0,ore:0xdd7d41,fuel:0xd8412f,oil:0xb48ae0,sample:0x3f9fd0}[n.k]:n.k=='wood'?hillA.length&&hillA[i]==2?0x6b6a50:0x4c6b38:n.k=='ruin'?0x5c5148:0x8d8e88;if(b)v=b.hq?0xf08a3c:b.t=='wall'?0x3e2e20:b.t=='gate'?0xb58b4a:b.t=='depot'||b.t=='store'?0xe9d27a:b.t=='belt'?0xc9b27a:MACH[b.t]?0xf0c24b:0x6d4a30}d[i*4]=v>>16;d[i*4+1]=v>>8&255;d[i*4+2]=v&255;d[i*4+3]=255}x.putImageData(im,0,0)}
 const k=s/MV[2],X=x=>(x-MV[0])*k,Z=z=>(z-MV[1])*k,dot=(x,z,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(X(x),Z(z),r,0,7);c.fill()},u=big?2.2:1;c.imageSmoothingEnabled=false;c.drawImage(mb,...MV,MV[2],0,0,s,s);
 for(const q of zones)if(q.seen){dot(q.x,q.z,3*u,q.dead?'#555':q.k=='nest'?'#c97fd0':q.k=='den'?'#3a3a3a':'#0000');if(big){c.fillStyle='#fff';c.font='600 20px Trebuchet MS,sans-serif';c.textAlign='center';c.strokeStyle='#1c2418';c.lineWidth=4;const t=ZONE[q.k][0]+(q.dead?' (cleared)':''),lw=c.measureText(t).width/2+6;c.strokeText(t,clamp(X(q.x),lw,s-lw),Z(q.z)-14);c.fillText(t,clamp(X(q.x),lw,s-lw),Z(q.z)-14)}}
 for(const z of zs)if(seen[idx(clamp(z.x|0,0,N-1),clamp(z.z|0,0,N-1))])dot(z.x,z.z,1.3*u,'#e2604a');for(const p of ppl)dot(p.x,p.z,1.4*u,'#c6ea82');if(dog)dot(dog.x,dog.z,1.2*u,'#c98a4b');for(const p of pings)dot(p.x,p.z,3*u,PING[p.k][2]);if(event&&!event.hid&&event.sc)dot(event.x,event.z,2.2*u,'#ffd9ae');for(const p of bodies())dot(p.x,p.z,2.2*u,p===P?'#fff':css(p.c))}

/* ================= movement for each job ================= */
function pose(p,dt,isP){const m=isP?p.mount:null,ux=m?m.x+.5:p.up&&p.bx?p.bx:p.x,uz=m?m.z+.5:p.up&&p.bz?p.bz:p.z,uy=m?.62:p.up||0;
 p.vx=p.vx==null?ux:p.vx;p.vz=p.vz==null?uz:p.vz;p.vy=p.vy||0;const s=p.up||m||p.vy>.06?Math.min(1,dt*9):1;if(hyp(ux-p.vx,uz-p.vz)>3||s==1&&hyp(ux-p.vx,uz-p.vz)<.12){p.vx=ux;p.vz=uz}else{const f=Math.min(1,dt*(s==1?16:9));p.vx+=(ux-p.vx)*f;p.vz+=(uz-p.vz)*f}p.vy+=(uy-p.vy)*Math.min(1,dt*10);p.g.position.set(p.vx,p.vy,p.vz);
 if(m&&m.aim!=null&&!p.mv)p.ry=m.aim;let d=(p.ry||0)-p.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.g.rotation.y+=d*Math.min(1,dt*12);
 if(p.sw>0)p.sw-=dt;let a=m?m.w=='bow'&&m.t!='mortar'?'bow':'crew':isP&&p.rt>0?'roll':isP&&p.ch!=null?'charge':p.act;const t=tt+(p.ph||0),w=p.mv?Math.sin(t*11):0;let A=w*.6,B2=-w*.6,by=p.mv?Math.abs(Math.cos(t*11))*.05:0,lean=0,L=w*.7,L2=-w*.7,rx=0,Az=0,push=0,tw=0;
 const saw=(q)=>{const f=t*q%1;return f<.6?f/.6:1-(f-.6)/.4};
 switch(a){
 case'chop':{const f=saw(1.5);A=-.5-2.1*f;B2=A+.25;lean=.28-.3*f;break}
 case'mine':{const f=saw(1.5);A=-.4-2.5*f;B2=A;lean=.35-.4*f;by-=.04;break}
 /* kneeling with a can under the tank, working a hand pump */
 case'siphon':by=-.2;L=-1.25;L2=.5;lean=.3;A=-.75;B2=-1.15+Math.sin(t*7)*.5;tw=.18;break;
 case'hammer':{const f=saw(3);A=-.7-1.1*f;B2=-.5;lean=.25;by-=.05;break}
 case'hoe':{const f=saw(.9);A=-.7-.8*f;B2=A-.15;lean=.42-.15*f;break}
 case'water':A=-1.05;B2=-.2;Az=Math.sin(t*2.4)*.3;lean=.18;break;
 case'swing':{const f=p.sw>0?p.sw/.25:0;A=-.35-2.6*f;B2=-.3-.7*f;Az=.7*f-.25;tw=isP?.75*f-.4*(f>0):.3*f;push=isP?.2*Math.sin(f*3.14):0;lean=.34*(1-f)*(f>0)+.08;break}
 case'charge':A=-2.7+Math.sin(t*30)*.04;B2=-2.3;lean=-.12;break;
 case'roll':A=B2=-1.6;L=L2=-1.3;by=-.18;lean=1.1;break;
 case'stab':{const f=p.sw>0?Math.sin(p.sw/.25*3.14):0;A=-.75-.4*f;B2=-1;push=.22*f;lean=.15+.15*f;break}
 case'bow':{const f=p.sw>0?p.sw/.2:0;A=-1.52;B2=-1.35+f*.5;lean=-.04-f*.06;break}
 case'crew':A=-1.25+(p.sw>0?.3:0);B2=-1.25;lean=.12;break;
 case'push':A=B2=-1.15;lean=p.mv?.22:.1;break;
 case'heal':A=-1.1+Math.sin(t*5)*.25;B2=-1+Math.cos(t*5)*.2;by=-.2;L=-1.2;L2=.5;lean=.35;break;
 case'read':A=-1.15;B2=-1.15+Math.max(0,Math.sin(t*1.3))*.25;lean=.12+Math.sin(t*1.3)*.05;break;
 case'sit':case'sleep':by=-.26;L=L2=-1.5;A=B2=-.6;lean=a=='sleep'?.35+Math.sin(t*1.4)*.04:.05;break;
 case'lie':case'down':/* they tip back from the feet, so slide them down to fit the bed */if(a=='lie')push=.62;rx=-1.5;by=.05;A=B2=.1;L=L2=0;break}
 const k=Math.min(1,dt*22),q=(o,v)=>o.rotation.x+=(v-o.rotation.x)*k;q(p.A,A);q(p.A2,B2);q(p.L,L);q(p.L2,L2);p.A.rotation.z=Az;p.b.children[2].rotation.x+=(lean-p.b.children[2].rotation.x)*k;p.b.position.y+=(by-p.b.position.y)*k;p.b.position.z=push;p.b.rotation.y+=(tw-p.b.rotation.y)*k;p.b.rotation.x+=(rx-p.b.rotation.x)*Math.min(1,dt*8);if(rx)p.b.position.y=.16;
 if(isP){armOn(p,p.gear.armour|0);const j=a=='chop'?'axe':a=='mine'?'pick':a=='siphon'?'jerry':a=='hammer'?'hammer':a=='hoe'?'hoe':a=='read'?'book':a=='heal'||a=='down'?'none':a=='bow'?'bow'+(p.gear.bow>1?p.gear.bow:''):a=='crew'?'none':solo()?wepTool(p):PTOOL[p.gear.weapon];setTool(p,j)}else setTool(p,p.want=='spear'?a=='bow'?'bow':has('steel')?'sword':'spear':p.want||(p.mv&&{patrol:'spear',gatherer:'axe',builder:'hammer',farmer:'hoe',medic:'kit',gunner:'bow'}[shift()=='n'?p.nj:p.dj])||'none');
 const l=sum(p.bag);p.pack.visible=l>0;if(isP)slingOn(p,l>0||a=='bow'?0:p.gear.bow|0);p.pack.scale.setScalar(.2+Math.min(1,l/30)*.3);if(p.cm){p.cm.position.y=0;p.cm.rotation.x=p.mv?Math.sin(t*14)*.02:0;p.cm.legs.forEach((l,i)=>l.rotation.x=p.mv?Math.sin(t*11+(i>1?3.14:0))*.6:0)}}
let camAt=null;
/* on your own in the solo world you can stop the clock, look around and lay things out. Never with friends */
let planned=false;const halted=()=>planned&&solo()&&!net.on&&!over;
function halt(){if(!solo()||net.on||over)return;planned=!planned;camAt=null;P.ch=null;if(!planned)return;note(finger?'Everything has stopped. Drag to look around, and tap to build. Press the button again to carry on.':'Everything has stopped. Walk keys look around, and you can build. Press X to carry on.',7)}
function poseDog(dt){const d=dog;d.g.position.set(d.x,0,d.z);let r=(d.ry||0)-d.g.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));d.g.rotation.y+=r*Math.min(1,dt*9);const w=d.mv?Math.sin(tt*15):0;d.L.rotation.x=w*.7;d.L2.rotation.x=-w*.7;d.tail.rotation.z=d.zz?0:Math.sin(tt*11)*.5;d.b.position.y=d.zz?-.1:Math.abs(w)*.05;d.L.scale.y=d.L2.scale.y=d.zz?.5:1}
const whiteM=new THREE.MeshBasicMaterial({color:0xffffff});
/* a Bloater about to go off swells, and flashes white faster and faster */
function swell(z,dt){if(z.tell!=4&&!z.fl)return;z.fl=z.tell==4?(z.fl||0)+dt:0;const k=Math.min(1,z.fl/BURST.fuse),w=!noShake&&z.fl>0&&Math.sin(z.fl*z.fl*10)>0;z.b.scale.setScalar(ZK[z.k].s*(1+.35*k*k));z.b.traverse(o=>{if(o.isMesh){o.m0=o.m0||o.material;o.material=w?whiteM:o.m0}})}
function poseZ(z,dt){z.g.visible=!!seen[idx(clamp(z.x|0,0,N-1),clamp(z.z|0,0,N-1))];if(!z.g.visible)return;/* knocked back: it slides there, tipped over backwards with its arms up */const kb=z.kb>0?Math.min(1,z.kb/.2):0,e=kb?Math.min(1,dt*14):1;if(kb)z.kb-=dt;z.vx=z.vx==null?z.x:z.vx+(z.x-z.vx)*e;z.vz=z.vz==null?z.z:z.vz+(z.z-z.vz)*e;z.g.position.set(z.vx,kb*.16,z.vz);flames(z);if(z.k=='bloat')swell(z,dt);let d=(z.ry||0)-z.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));z.g.rotation.y+=d*Math.min(1,dt*9);const f=z.k=='wolf'?15:z.k=='run'?14:7,w=z.mv?Math.sin((tt+z.ph)*f):0;z.L.rotation.x=w*.7;z.L2.rotation.x=-w*.7;if(z.sw>0)z.sw-=dt;const s=z.sw>0?Math.sin(z.sw/.25*3.14):0;const up=z.tell==1||z.tell==2||z.tell==5?1:0;z.up=(z.up||0)+(up-(z.up||0))*Math.min(1,dt*14);z.b.rotation.x=(z.k=='run'&&z.mv?.3:.06)+s*.3-z.up*.38-kb*.75;z.b.rotation.z=z.tell==3?Math.sin(tt*14+z.ph)*.22:z.tell==5?Math.sin(tt*40)*.08:0;z.b.position.z=s*.18;z.b.position.x=z.hit>0?rnd(-.06,.06):0;z.b.position.y=Math.abs(w)*(z.k=='wolf'?.08:.04);if(z.A)z.A.rotation.x=Math.sin((tt+z.ph)*2)*.15-s*.6-z.up*1.5-kb*1.3;if(kb){z.L.rotation.x=-.8*kb;z.L2.rotation.x=-.5*kb}}
/* on fire */
const flameG=new THREE.ConeGeometry(.5,1,5).translate(0,.5,0),flameM=[bm(0xff5a25,.85),bm(0xffc24a,.95)];
function flames(z){const on=z.burn>0;if(!on&&!z.fm)return;if(!z.fm){z.fm=[0,1,2,3].map(i=>{const m=new THREE.Mesh(flameG,flameM[i%2]);m.position.set([-.12,.14,-.24,.24][i],[.95,.55,.25,.4][i],[0,.16,.16,.05][i]);z.b.add(m);return m})}z.fm.forEach((m,i)=>{m.visible=on;if(on){const s=[.5,.3,.36,.28][i];m.scale.set(s,s*(1.5+Math.sin(tt*17+i*2+z.ph)*.35),s);m.rotation.y=tt*3+i}})}

/* ================= overlay: bars, labels, rain ================= */
const oc=$('o'),ox=oc.getContext('2d');let OP=1;
function bar(x,y,z,f,col,w=30){const[a,b,c]=scr(x,y,z);if(c>1||a<-40||b<0||a>innerWidth+40||b>innerHeight)return;w/=Math.max(.8,Math.min(1.5,zoom));ox.fillStyle='#14180fcc';ox.fillRect(a-w/2-1,b-3.5,w+2,6);ox.fillStyle=col;ox.fillRect(a-w/2,b-2.5,w*clamp(f,.03,1),4)}
function tag(t,x,y,col='#f3ead6',bg='#26180ccc',bd){ox.font='600 12px "Trebuchet MS",sans-serif';const w=ox.measureText(t).width+14;ox.fillStyle=bg;ox.beginPath();ox.roundRect?ox.roundRect(x-w/2,y-10,w,20,10):ox.rect(x-w/2,y-10,w,20);ox.fill();if(bd){ox.strokeStyle=bd;ox.lineWidth=1;ox.stroke()}ox.fillStyle=col;ox.textAlign='center';ox.textBaseline='middle';ox.fillText(t,x,y+.5)}
/* beside your bag: how full it is, green to red */
function bagBar(c){const f=sum(P.bag)/bagCap();if(!f||panel)return;const[a,b,d]=scr(c.x,c.y+.75,c.z);if(d>1)return;const k=1/Math.max(.8,Math.min(1.5,zoom)),x=a+24*k,h=34*k,y=b+h/2;ox.fillStyle='#14180fcc';ox.fillRect(x-1.5,y-h-1.5,8,h+3);const g=ox.createLinearGradient(0,y,0,y-h);g.addColorStop(0,'#a5c667');g.addColorStop(.55,'#f0b43c');g.addColorStop(1,'#e2604a');ox.fillStyle=g;ox.fillRect(x,y-h*Math.min(1,f),5,h*Math.min(1,f));if(f>=1)tag('Full',x+3,y-h-13,'#ffb08a')}
/* how close someone is to being back on their feet */
function saveBar(p,c){if(!(p.save>.02))return;const[a,b,d]=scr(c.x,1.1,c.z);if(d>1)return;work(a,b+19,p.save/2)}
/* how far through a job is, the same everywhere */
function work(a,b,f,col='#a5c667'){const w=58;ox.fillStyle='#14180f';ox.fillRect(a-w/2-2,b-5,w+4,10);ox.fillStyle=col;ox.fillRect(a-w/2,b-3,w*clamp(f,0,1),6)}
const workAt=(x,y,z,f,col)=>{const[a,b,d]=scr(x,y,z);if(d<1&&a>-40&&b>0&&a<innerWidth+40&&b<innerHeight)work(a,b,f,col)};
const hpCol=f=>f>.5?'#a5c667':f>.25?'#f0b43c':'#e2604a';
/* an icon as a picture that can be drawn on the overlay */
const IMGS={},icImg=k=>{if(!IMGS[k]){const e=document.createElement('i');e.className='ic ic-'+k;document.body.append(e);IMGS[k]=new Image();IMGS[k].src=getComputedStyle(e).backgroundImage.slice(5,-2);e.remove()}return IMGS[k]};
function overlay(dt){ox.setTransform(OP,0,0,OP,0,0);ox.clearRect(0,0,innerWidth,innerHeight);const W_=innerWidth,H=innerHeight;
 if(wx=='cold'||winter()||snowy()){ox.fillStyle='#fffc';for(let i=0;i<(wx=='cold'||snowy()?90:24);i++){const x=(i*137.5+Math.sin(tt+i)*20)%W_,y=(i*71.3+tt*(45+i%5*14))%H;ox.fillRect(x,y,2+i%2,2+i%2)}}
 if(wx=='rain'||wx=='storm'){ox.strokeStyle='#cfe0ea55';ox.lineWidth=1;ox.beginPath();for(let i=0;i<(wx=='storm'?170:70);i++){const x=(i*137.5+tt*60)%W_,y=(i*71.3+tt*(620+i%5*40))%H;ox.moveTo(x,y);ox.lineTo(x-3,y+15)}ox.stroke()}
 for(const b of blds){if(!seen[idx(b.x,b.z)])continue;const x=b.x+.5,z=b.z+.5;if(b.con>0){bar(x,1.7,z,1-b.con/B[b.t].t,'#f08a3c');continue}const f=b.hp/maxHp(b);if(f<.985)bar(x,1.6,z,f,hpCol(f),b.t=='wall'||b.t=='trap'?22:30);if(b.t=='farm'&&b.gr>0&&b.by)bar(x,.8,z+.4,b.gr,'#f2c545',24);if((b.t=='smelter'||b.t=='still')&&b.m2>0&&b.hot>0)bar(x,1.9,z,b.m2,'#ff8a35',24);
  if(b.t=='depot'&&isWild(b)&&!panel){const[a,c,d]=scr(x,1.95,z);if(d<1&&c>40)tag((b.fm?'Foreman ':'')+sum(b.store)+'/'+depCap(b),a,c,sum(b.store)>=depCap(b)?'#ffb08a':'#f3ead6')}
  if(armed(b)&&(night||raid())&&!b.op&&!(has('auto')&&res.fuel>0)){const[a,c,d]=scr(x,1.5,z);if(d<1)tag('Empty',a,c,'#ffb08a')}if(b.dry&&(night||raid())){const[a,c,d]=scr(x,1.5,z);if(d<1)tag(b.dry>1?'No fuel':'No scrap',a,c,'#ffb08a')}}
 if(solo())for(const b of blds)if(MACH[b.t])b.wt=b.idle&&!b.con?(b.wt||0)+dt:0;
 /* what each store is sending out, faded when there's none to spare */if(solo()&&!panel)for(const b of blds)if(b.t=='store'&&b.pick&&!b.con&&!(ringOn&&ringOn.b==b)){const[a,c,d]=scr(b.x+.5,1.6,b.z+.5);if(d<1&&a>-20&&c>-20&&a<W_+20&&c<H+20){ox.globalAlpha=res[b.pick]>KEEPS[b.kp|0]?1:.45;ox.fillStyle='#26180cdd';ox.beginPath();ox.arc(a,c,15,0,7);ox.fill();ox.strokeStyle='#f0c06a';ox.lineWidth=1.5;ox.stroke();const m=icImg(b.pick);if(m.complete&&m.width)ox.drawImage(m,a-10,c-10,20,20);ox.globalAlpha=1}}
 /* how far through its work each machine near you is. A boiler shows how full it is */if(solo()&&!panel&&!ringOn)for(const b of blds){const m=MACH[b.t];if(!m||b.con||b.off||hyp(b.x-P.x,b.z-P.z)>13)continue;const y=b.t=='boiler'?2.2:b.t=='bore'?2:b.t=='furnace'?1.9:1.45;if(b.t=='cure'){if(!gs.w.done){bar(b.x+.5,3.6,b.z+.5,(gs.w.cp||0)/CURE.nights,'#4fd0a0',56);const[a,y2,d]=scr(b.x+.5,3.6,b.z+.5);if(d<1)tag(b.idle&&night?b.idle:'Night '+cureN()+' of '+CURE.nights,a,y2-16,b.idle&&night&&b.idle!=DONE1?'#ffb08a':'#c9f5e4')}continue}if(m.s&&(b.on||b.m2>0))bar(b.x+.5,y,b.z+.5,b.m2||0,'#f2c545',26);else if(m.burn&&total(b.inq))bar(b.x+.5,y,b.z+.5,total(b.inq)/10,'#ff8a35',26)}
 if(solo()&&!panel&&!ringOn)for(const b of blds)if(b.t=='farm'&&!b.con&&b.gr>0&&!b.by&&hyp(b.x-P.x,b.z-P.z)<13)bar(b.x+.5,.8,b.z+.9,b.gr,'#f2c545',24);
 if(solo()&&!panel&&!ringOn)for(const b of blds)if(b.wt>4&&!MACH[b.t].range&&hyp(b.x-P.x,b.z-P.z)<14){const[a,c,d]=scr(b.x+.5,b.t=='windmill'?2.9:1.6,b.z+.5);if(d<1)tag(b.idle,a,c,'#ffb08a')}else if(MACH[b.t]&&MACH[b.t].range&&!b.con&&b.idle&&(night||raid())){const[a,c,d]=scr(b.x+.5,1.6,b.z+.5);if(d<1)tag(b.idle,a,c,'#ffb08a')}
 if(!panel&&!ringOn){if(event&&!event.hid&&event.t>0)workAt(event.x+.5,1.5,event.z+.5,event.t/1.2);const hs=blds.filter(b=>b.t=='hut'&&ready(b));rs.forEach((r,i)=>hs[i]&&workAt(hs[i].x+.5,2.2,hs[i].z+.5,r.t/r.T,'#b79ae0'));for(const b of blds)if(WELL[b.t]&&b.nw>0)workAt(b.x+.5,2.1,b.z+.5,b.m2||0,'#f2c545');for(const p of ppl)if(p.ld>0&&p.clv)workAt(p.x,1.9,p.z,p.ld/1.2,'#f2c545')}
 if(HQ.hp<HQ.max*.99)bar(HX,2.1,HZ,HQ.hp/HQ.max,hpCol(HQ.hp/HQ.max),60);
 for(const z of zs)if(z.hp<z.max*.99&&z.g.visible)bar(z.x,ZK[z.k].s*1.35+.15,z.z,z.hp/z.max,'#e2604a',ZK[z.k].b?70:z.k=='brute'?36:22);
 for(const z of zs)if(z.nm&&z.g.visible&&!panel){const[a,b,d]=scr(z.x,1.75,z.z);if(d<1)tag(z.nm,a,b-6,'#e8f0dc','#3d4f33dd')}
 if(solo()&&!panel)for(const q of zones)if((q.k=='ship'||q.k=='hosp')&&q.seen&&shipReady(q)&&hyp(q.x-P.x,q.z-P.z)<16){const[a,b,d]=scr(q.x,q.k=='hosp'?3.9:3.2,q.z);if(d<1)tag('Search',a,b,'#26180c','#f0c06a')}
 if(solo()&&!panel&&!ringOn){const n=nearest(nat,P,2.6,n=>dugOut(n)&&!minded(n));if(n){const[a,b,d]=scr(n.x+.5,1.1,n.z+.5);if(d<1)tag('Back at dawn',a,b)}}
 for(const q of zones)if(q.seen&&!q.dead&&(q.k=='nest'&&q.hp<nestHp()||q.k=='den'&&q.hp<160))bar(q.x,3,q.z,q.hp/(q.k=='nest'?nestHp():160),'#c97fd0',60);
 for(const p of ppl){const c=p.g.position,f=p.hp/pMax(p);if(p.down>0){const[a,b,d]=scr(c.x,1.2,c.z);if(d<1)tag('Help! '+Math.ceil(p.down),a,b,'#fff','#b3392acc');saveBar(p,c);continue}if(f<.985)bar(c.x,c.y+1.5,c.z,f,hpCol(f),24);if(soldier(p)&&!panel){const[a,b,d]=scr(c.x,c.y+1.72,c.z);if(d<1){ox.fillStyle=SQUAD[p.sq||0][1];ox.strokeStyle='#14180f';ox.lineWidth=1.5;ox.beginPath();ox.arc(a,b,4.5,0,7);ox.fill();ox.stroke()}}
  if(p.dj=='rest'&&p.nj=='rest'&&!panel){const[a,b,d]=scr(c.x,c.y+1.75,c.z);if(d<1)tag('Tap me',a,b-6,'#26180c','#f08a3c')}else if(p.act=='sleep'){const[a,b]=scr(c.x+.3,1.1,c.z),k=(tt*.7+p.ph)%1;ox.globalAlpha=1-k;ox.fillStyle='#e8eef8';ox.font='700 12px sans-serif';ox.fillText('z',a+k*7,b-k*16);ox.globalAlpha=1}}
 for(const p of bodies()){if(p.out>0){const c=p.g.position,[a,b,d]=scr(c.x,1.1,c.z);if(d<1)tag((p===P?'Down ':p.name+' is down! ')+Math.ceil(p.out),a,b,'#fff','#b3392acc');saveBar(p,c);continue}const c=p.g.position,f=p.hp/pmax(p);if(f<.99)bar(c.x,c.y+1.55,c.z,f,hpCol(f),30);if(gassed(p)){const[a,b,d]=scr(c.x,c.y+2.1,c.z);if(d<1)tag('Choking',a,b,'#26301f','#b9d650e6')}if(p===P)bagBar(c);if(p!==P&&!panel){const[a,b,d]=scr(c.x,c.y+1.8,c.z);if(d<1)tag(p.name,a,b-6,'#14180f',css(p.c))}}
 if(halted()&&!panel&&!ringOn)tag('Paused',W_/2,innerWidth<700?150:92,'#26180c','#f0c06a');
 if(!panel)fightDraw(dt);
 if(!panel)for(const[i,s]of squads.entries())if(s.o=='guard'){const[a,b,d]=scr(s.x,.5,s.z);if(d<1)tag(SQUAD[i][0]+' squad',a,b,'#14180f',SQUAD[i][1])}
 if(net.role=='guest'&&performance.now()-net.last>2500)tag('Waiting for the host\'s game...',W_/2,H/2,'#fff','#b3392acc');
 for(let i=pops.length;i--;){const p=pops[i];p.l-=dt;if(p.l<=0){pops.splice(i,1);continue}const[a,b,d]=scr(p.x,1.4+(.9-p.l)*1.1,p.z);if(d>1||b<30)continue;ox.globalAlpha=Math.min(1,p.l*2.4);ox.font=(p.s?'600 12px':'700 14px')+' "Trebuchet MS",sans-serif';ox.textAlign='center';ox.strokeStyle='#14180f';ox.lineWidth=3;ox.strokeText(p.t,a,b);ox.fillStyle=p.s?'#e3dcc6':'#fff4d8';ox.fillText(p.t,a,b);ox.globalAlpha=1}
 const mark=(t,e)=>{let[x,y,d]=scr(e.x+.5,1.7,e.z+.5);const m=Math.round(hyp(e.x-P.x,e.z-P.z));if(d>1||x<60||x>W_-60||y<190||y>H-100){const dx=e.x-P.x,dz=e.z-P.z,k=Math.min((W_/2-65)/Math.abs(dx||.01),(H-300)/2/Math.abs(dz||.01));x=W_/2+dx*k;y=(190+H-100)/2+dz*k}tag(t+m+'m',x,y,'#ffd9ae','#26180cdd','#f08a3c')};
 /* no labels in the solo world: finding things is the game */if(!panel&&!mode&&!solo()){if(event&&!event.hid&&event.sc&&!(event.t>0))mark(({crate:'Supplies ',dog:'A stray dog '})[event.k]||'Survivor ',event);if(quest&&quest.k=='clear')mark('Clear ',quest)}if(gs.at&&!panel&&!solo())mark(gs.at.l,gs.at);if(tutMark&&!panel&&!mode)mark(tutMark.l,tutMark);if(!panel)for(const p of pings)mark(p.n+': '+PING[p.k][0].toLowerCase()+' ',p);
 for(let i=pings.length;i--;)if((pings[i].t-=dt)<=0)pings.splice(i,1)}

/* ================= frame ================= */
/* the edges of the screen go red when you're hit, more for a bigger hit */
let hpWas=0,hpWho=null,hitA=0;function hitFlash(dt){const l=hpWho===P?hpWas-P.hp:0;hpWho=P;hpWas=P.hp;if(l>1&&!panel)hitA=Math.max(hitA,Math.min(1,.5+l/pmax()*2));else if(!hitA)return;hitA=Math.max(0,hitA-dt*2.4);$('hurt').style.opacity=hitA}
let dark=0,snow=0;const dayC=lin(0x9fb583),nightC=lin(0x10182a),fogC=lin(0xaab3ab),snowC=lin(0xc9d2cc),dryC=lin(0xa39355),gS=[lin(0x758a4b),lin(0x7f8f45),lin(0x978247),lin(0xb9c2ba)],pS=[[lin(0x6b8044),lin(0x839752)],[lin(0x74843d),lin(0x92984e)],[lin(0x8a733d),lin(0xa68d4f)],[lin(0xaab5ae),lin(0xd3dad4)]],cx={x:C,z:C+2};S.background=new THREE.Color();S.fog=new THREE.Fog(0,32,66);
function draw(dt){const hl=halted(),p2=panel&&!net.on||hl?0:dt;dark+=((night?1:clamp((time-(T.day-T.dusk))/T.dusk,0,1)*.55)-dark)*Math.min(1,dt*1.5);const se=season();
 gMat.color.lerp(wx=='dry'?dryC:gS[se],Math.min(1,dt));pMat[0].color.lerp(pS[se][0],Math.min(1,dt));pMat[1].color.lerp(pS[se][1],Math.min(1,dt));
 S.background.copy(dayC);if(se==3)S.background.lerp(snowC,.6);if(wx=='fog')S.background.lerp(fogC,.7);if(wx=='cold')S.background.lerp(snowC,.5);S.background.lerp(nightC,dark);S.fog.color.copy(S.background);const fg=wx=='fog'?.62:1;S.fog.near=32*fg*Math.max(1,zoom);S.fog.far=(66*fg)*Math.max(1,zoom);const gl=wx=='rain'?.82:wx=='storm'?.68:1;
 hemi.intensity=(.7-.38*dark)*gl;sun.intensity=(.8-.55*dark)*gl;sun.color.setRGB(1-.45*dark,.94-.3*dark,.82+.1*dark);fireL.intensity=(.3+1.9*dark)*(1+Math.sin(tt*13)*.06);fireL.distance=CAMP[camp].r*1.6+6;
 HQ.f.scale.set(.42,(.6+.6*HQ.hp/HQ.max)*(1+Math.sin(tt*9)*.08),.42);
 for(let i=scars.length;i--;){const s=scars[i];s.l-=p2;s.o.material.opacity=Math.min(.6,s.l/40);if(s.l<=0)scarOff(i)}hitFlash(dt);
 for(const p of pls){pose(p,p2,1);p.g.visible=!p.horde}if(dog)poseDog(p2);for(const p of ppl)pose(p,p2);for(const z of zs)poseZ(z,p2);
 natNear();/* a dug out seam is only a stump until dawn */for(const n of nat)if(n&&n.g&&n.rich){const s=n.s*(dugOut(n)?.45:1);if(n.g.scale.x!=s)n.g.scale.setScalar(s)}for(const n of nat)if(n&&n.sh>0){n.sh-=dt;if(n.g)n.g.rotation.z=n.sh>0?rnd(-.06,.06):0}
 for(const q of zones)if(q.hit>0){q.hit-=dt;q.m.position.x=q.hit>0?rnd(-.06,.06):0}else if(q.k=='nest'&&!q.dead)q.m.scale.setScalar(1+Math.sin(tt*2)*.025);
 for(const b of blds){if(b.con>0){const k=1-b.con/B[b.t].t;b.m.scale.y=.25+.75*k;if(b.head)b.head.visible=k>.8}else if(b.m.scale.y!=1){b.m.scale.y=1;if(b.head)b.head.visible=true}
  const wd=b.con>0||b.t=='farm'||b.t=='trap'||b.t=='belt'?0:b.hp<maxHp(b)*.33?2:b.hp<maxHp(b)*.66?1:0;if(b.wd!=wd)wear(b,wd);
  if(b.top){b.top.visible=!b.con;turnTop(b,p2)}
  if(b.shake>0){b.shake-=dt;b.m.rotation.z=b.shake>0?rnd(-.05,.05):0}if(b.head){if(b.aim!=null)b.head.rotation.y=b.aim;if(b.kick>0)b.kick-=dt;b.head.position.z=b.kick>0?-.06*Math.cos(b.aim||0):0;b.head.position.x=b.kick>0?-.06*Math.sin(b.aim||0):0}
  if(b.door){let o=0;for(const p of ppl)if(hyp(p.x-b.x-.5,p.z-b.z-.5)<1.2)o=1;for(const p of pls)if(hyp(p.x-b.x-.5,p.z-b.z-.5)<1.2)o=1;b.door.position.y+=((o?-.42:.55)-b.door.position.y)*Math.min(1,dt*10)}
  /* spikes drop out of the way of anyone on your side */if(b.sp){let o=b.con>0;if(!o)for(const p of dog?[...pls,...ppl,dog]:[...pls,...ppl])if(hyp(p.x-b.x-.5,p.z-b.z-.5)<.85){o=1;break}b.sp.position.y+=((o?-.38:0)-b.sp.position.y)*Math.min(1,dt*12)}
  if(b.crop){const g=b.gr||0;b.crop.visible=g>.03;b.crop.scale.set(1,.12+g,1);const r=g>.75?1:0;if(b.look!=r){b.look=r;b.crop.geometry=bake('crop'+r,cropP(r?0xf2c545:0x8fbf45))}}
  if(b.an)for(let i=0;i<4;i++){const a=b.an[i];a.visible=i<b.n&&!b.con;a.rotation.y+=Math.sin(tt*.7+i*2)*dt*.6;a.position.y=.05+Math.max(0,Math.sin(tt*3+i*2))*.03}
  if(b.crates){const f=isWild(b)?sum(b.store)/depCap(b):.6;for(let i=0;i<4;i++)b.crates[i].visible=f>i*.25+.02}}
 if(jolt&&(jolt.t-=dt)<=0)jolt=null;
 /* camAt = somewhere you asked to be shown. Walking brings you back */
 if(camAt&&(camAt.t<performance.now()||inp.x||inp.z))camAt=null;const to=camAt||(hl?cx:{x:P.vx,z:P.vz});if(hl&&(inp.x||inp.z)){cx.x=clamp(cx.x+inp.x*dt*16*zoom,2,N-2);cx.z=clamp(cx.z+inp.z*dt*16*zoom,2,N-2)}cx.x+=(to.x-cx.x)*Math.min(1,dt*6);cx.z+=(to.z-cx.z)*Math.min(1,dt*6);const q=zoom*(cam.aspect<1?1.2:1);cam.position.set(cx.x,15*q,cx.z+11*q);cam.lookAt(cx.x,0,cx.z);if(jolt&&hyp(jolt.x-P.x,jolt.z-P.z)<jolt.r){cam.position.x+=rnd(-1,1)*jolt.t*.7;cam.position.z+=rnd(-1,1)*jolt.t*.7}cam.updateMatrixWorld();
 const sh=17*Math.max(1,Math.min(1.6,q));if(sun.shadow.camera.right!=sh){Object.assign(sun.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh});sun.shadow.camera.updateProjectionMatrix()}
 sun.position.set(cx.x-9,20,cx.z+7);sun.target.position.set(cx.x,0,cx.z);if(seenDirty)paintFog();if(!ghost.visible)lightUp([]);showFed();drawBelts();drawFreed(p2);drawCure(p2);drawLook();richDraw(p2);R.render(S,cam);overlay(dt);ringAt()}
function size(){R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight,false);OP=Math.min(devicePixelRatio,2);oc.width=innerWidth*OP;oc.height=innerHeight*OP;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);
const mctx=$('mini').getContext('2d');let lt=0,ut=0,mt=0,slow=0,fr=0,mg=-1,hqSlow=0;
function loop(t){const raw=(t-lt)/1000||0,dt=Math.min(.05,raw);lt=t;if(panel=='pStart'){home(dt);netTick();return requestAnimationFrame(loop)}/* menus pause the game, unless a friend is playing too */
 chase();fightUI();const go=(!panel||net.on)&&!halted();/* what you lay out while it's stopped is saved too */if(halted()&&(saveT+=raw)>15){saveT=0;save()}if(net.role=='guest')guestStep(dt);else for(let i=0;i<gspeed&&go;i++)step(dt*(mode&&!net.on?.3:1));netTick();if(sayT>0&&go){sayT-=dt;if(sayT<=0)$('msg').classList.remove('new')}draw(dt);
 /* if a phone struggles, drop sharpness first, then shadows */
 if(!panel&&raw<.3){slow+=raw;if(++fr==120){const a=slow/fr;if(a>.03){if(hq&&!hqSlow++);else if(hq){setHQ(opts.hq=false);keep();hqSlow=0;note('High quality was slowing the game down, so it\'s off. You can turn it back on in the menu.',7)}else if(PR>1.2){PR=Math.max(1,PR*.72);size()}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;sun.castShadow=false;VM.needsUpdate=gMat.needsUpdate=true}}else hqSlow=0;fr=slow=0}}
 ut+=dt;if(ut>.2){ut=0;hud();ambience();feats();popUps()}mt+=dt;if(mt>.35){mt=0;if(mg!=gridV){mg=gridV;miniBase=null}if(mapOn)drawMap(mctx,640,1);paintLens()}requestAnimationFrame(loop)}
reset();size();showSaves();showPicks();setHQ(opts.hq);
requestAnimationFrame(loop);
