/* ================= the home screen: the game's own models =================
   The name stands on the camp wall, in a small scene of its own, so no real camp is touched. The pixel art in 8home.js is the other choice */
const HM=new THREE.Scene(),hCam=new THREE.PerspectiveCamera(40,1,.5,90),TILT=.5,AWAY=17,NAMEW=8.9;let front=null;
/* each letter is planks: [x, y, width, height, lean], on a grid 1 wide and 1.7 tall */
const PLANK={H:[[.15,.85,.3,1.7],[.85,.85,.3,1.7],[.5,.88,.5,.32,.04]],O:[[.15,.85,.3,1.5],[.85,.85,.3,1.5],[.5,1.54,1,.32,-.02],[.5,.16,1,.32,.02]],L:[[.15,.85,.3,1.7],[.58,.17,.8,.32,-.02]],D:[[.15,.85,.3,1.7],[.86,.85,.28,1.06],[.42,1.54,.72,.32],[.42,.16,.72,.32]],U:[[.15,.92,.3,1.56],[.85,.92,.3,1.56],[.5,.17,.8,.32,.02]],T:[[.5,.75,.32,1.5],[.5,1.53,1.04,.32,.02]]};
function nameParts(){const back=[],p=[];[...'HOLDOUT'].forEach((q,n)=>PLANK[q].forEach(([x,y,w,h,r],i)=>{const X=n*1.2-4.1+x,Y=1.12+y,j=((n*7+i*5)%7-3)*.008,up=h>w;
 back.push(['b',0x2a1c12,X,Y,-.12,w+.14,h+.14,.2,0,0,(r||0)+j]);p.push(['b',[0xe8994c,0xd98a40,0xf0a55c][(n+i)%3],X,Y,.06+i*.012,w,h,.3,0,0,(r||0)+j]);
 for(const s of[-1,1])p.push(['b',0x4a3521,X+(up?0:s*(w/2-.1)),Y+(up?s*(h/2-.14):0),.225+i*.012,.06,.06,.03])}));return back.concat(p)}
function buildFront(){const own=o=>{HM.add(o.g||o);return o},at=(x,z)=>own(group(x,z)),nat2=(k,x,z,s=1)=>{const g=at(x,z);mk(g,'n'+k,NATP[k]);g.scale.setScalar(s);g.rotation.y=x*7+z};
 const put1=(t,x,z,o)=>{const b={t,x:x-.5,z:z-.5,lv:1,n:3,w:'bow',...o};bmesh(b);return own(b)};
 HM.background=lin(0x141b2c);HM.fog=new THREE.Fog(HM.background,AWAY+3,AWAY+19);const sky=new THREE.HemisphereLight(0x8f9fd6,0x39404a,.2),moon=new THREE.DirectionalLight(0x9fb0ea,.2),glow=new THREE.PointLight(0xff9040,2,13,1.1);
 moon.position.set(-9,16,11);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:50});glow.position.set(0,2,4.6);HM.add(sky,moon,glow);
 const flat=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;HM.add(o)};flat(new THREE.PlaneGeometry(120,90),gMat,0,0,0);for(let i=0;i<60;i++)flat(new THREE.CircleGeometry(.5+i*.37%1.7,7),pMat[i%3?0:1],(i*7.7%44)-22,.004+i*.0002,(i*5.3%34)-18);
 for(let x=-16;x<=16;x++)if(x!=-8&&x!=8)put1('wall',x,0);
 put1('gate',-8,0);put1('gate',8,0);const towers=[-6,6,-12,12].map(x=>put1('turret',x,1.1,{w:Math.abs(x)>6?'ballista':'xbow'}));
 put1('shelter',-3.1,2);put1('cook',3.1,2);put1('shelter',-6.4,4);put1('hut',6.3,4);put1('clinic',9.5,3.5);put1('shelter',-9.5,3);for(const x of[-9.5,-8.5,9,10])put1('farm',x,6).crop.visible=true;put1('pen',-6.6,7);
 for(let i=0;i<46;i++){const x=(i*6.7%46)-23,z=-3.6-(i*3.1%13);if(Math.abs(x)>2.2||z<-6)nat2(i%6?'wood':'stone',x,z,.9+i%4*.15)}for(const[x,z]of[[-13,5],[13.5,6],[-12,9],[12,10]])nat2('wood',x,z,1.1);
 mk(at(0,0),'name',nameParts());
 const fire1=at(0,4),st=[];for(let i=0;i<8;i++)st.push(['d',0x85857d,Math.cos(i*.785)*.62,.1,Math.sin(i*.785)*.62,.17]);st.push(['b',0x5a3a22,0,.16,0,.9,.18,.18,0,.6],['b',0x5a3a22,0,.2,0,.9,.18,.18,0,-.7]);mk(fire1,'homefire',st);const fl=new THREE.Mesh(new THREE.ConeGeometry(1,1,6),bm(0xff9a3c,1)),fl2=new THREE.Mesh(new THREE.ConeGeometry(1,1,6),bm(0xffd873,1));fire1.add(fl,fl2);
 const who=(j,c,x,z,ry,v,y=0,tool)=>{const o=own(person(c,x,z));recol(o,c,j,v);o.g.position.y=y;o.g.rotation.y=ry;if(tool)setTool(o,tool);return o};
 const ppl1=[who('farmer',JOBS.farmer.c,-1.35,3.7,.9,0),who('medic',JOBS.medic.c,1.35,3.7,-.9,2),who('builder',JOBS.builder.c,-2.2,4.9,1.2,1),who('gunner',JOBS.gunner.c,-1.1,.02,.12,4,1.44,'bow')];
 const pup=dogMesh(1.75,4.95);own(pup);pup.g.rotation.y=-.7;
 const zs1=[['walk',.7,-.62,0],['walk',-3.4,-2.3,1],['brute',3.6,-3,1],['walk',5.4,-2.2,1],['run',-5.4,-3.2,1],['walk',-9,-2.4,1],['walk',10,-2.6,1],['walk',1.6,-4,1]].map(([k,x,z,w],i)=>{const o=own(zombieMesh(k,x,z));if(!w)o.g.position.y=.78;return Object.assign(o,{w,x,z,ph:i*1.9})});
 front={fl,fl2,glow,ppl1,pup,zs1,towers}}
/* fit the name to the screen, wherever the buttons are, then say how far down the picture goes */
function frontSize(w,h,side,open){const e=$('pStart'),room=side?w*.54:w,tw=Math.min(room*.95,h*(side?1:w>h?.62:.95)),u=tw/NAMEW,sa=parseFloat(getComputedStyle(e).paddingTop)||0,ty=sa+Math.max(14,h*(side?.1:.05))+u*1.05;
 hCam.fov=2*Math.atan(h/2/(u*AWAY))*57.29578;hCam.aspect=w/h;hCam.position.set(0,1.97+Math.sin(TILT)*AWAY,Math.cos(TILT)*AWAY);hCam.lookAt(0,1.97,0);hCam.setViewOffset(w,h,w/2-(side?room/2:w/2),h/2-ty,w,h);hCam.updateMatrixWorld();
 const down=z=>(1-new THREE.Vector3(0,0,z).project(hCam).y)/2*h-sa;e.style.setProperty('--g',(side?8:down(open?.55:5.5)+6)+'px')}
function drawFront(t){const f=front,k=1+Math.sin(t*9)*.08+Math.sin(t*13.7)*.05;uni.uDark.value=.7;f.fl.scale.set(.34,1.05*k,.34);f.fl.position.y=.2+.52*k;f.fl2.scale.set(.18,.6*k,.18);f.fl2.position.set(0,.2+.3*k,.2);f.glow.intensity=2.1*(1+Math.sin(t*13)*.05);
 f.ppl1.forEach((p,i)=>{p.b.scale.y=1+Math.sin(t*2+i)*.012;p.A.rotation.x=i<3?-.55+Math.sin(t*1.7+i)*.12:-1.25;p.A2.rotation.x=i<3?-.5+Math.sin(t*1.5+i)*.12:-1.1});f.ppl1[2].A.rotation.x=-1.9+Math.sin(t*3)*.25;
 f.pup.tail.rotation.z=Math.sin(t*11)*.5;for(const z of f.zs1){const s=Math.sin((t+z.ph)*(z.w?4:2));if(z.w){z.L.rotation.x=s*.45;z.L2.rotation.x=-s*.45;z.g.position.set(z.x+Math.sin(t*.25+z.ph)*.9,0,z.z);z.g.rotation.y=Math.cos(t*.25+z.ph)*.7}else z.g.rotation.y=Math.sin(t*.6)*.18;z.b.rotation.x=.06+s*.03;if(z.A)z.A.rotation.x=Math.sin((t+z.ph)*2)*.15}
 for(const b of f.towers)if(b.head)b.head.rotation.y=Math.PI+Math.sin(t*.4+b.x)*.5;
 R.render(HM,hCam)}
