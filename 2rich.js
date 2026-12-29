/* ================= High quality: textures, glow, grass, moving water, smoke and footprints =================
   Only looks change, never rules, so friends can each pick their own. Everything is made here in code, with no image files */
let hq=false;const uni={uT:{value:null},uTime:{value:0},uDark:{value:0},uSnow:{value:0}};
/* one small texture that repeats without a seam. Red = wood grain, green = stone, blue = grass, alpha = cloth */
function makeTex(){const n=128,d=new Uint8Array(n*n*4),g=[];for(let i=0;i<4096;i++){const s=Math.sin(i*127.1+7)*43758.5453;g.push(s-Math.floor(s))}
 const no=(x,y,fx,fy,o)=>{x=x/n*fx;y=y/n*fy;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),h=(i,j)=>g[((i%fx+fx)%fx*61+(j%fy+fy)%fy*17+o*331)&4095];return(h(a,b)*(1-s)+h(a+1,b)*s)*(1-t)+(h(a,b+1)*(1-s)+h(a+1,b+1)*s)*t};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,c=v=>clamp(v,0,1)*255,pl=y%32;
  const wood=.3+.5*no(x,y,3,40,1)+.2*no(x,y,8,64,2)-(pl<2?.42:0),st=.2+.35*no(x,y,8,8,3)+.3*no(x,y,24,24,4)+.2*no(x,y,64,64,5)-(Math.abs(no(x,y,6,6,6)-.5)<.025?.3:0),gr=.15+.4*no(x,y,10,10,7)+.5*no(x,y,48,48,8),cl=.42+.13*((x>>1)+(y>>1)&1)+.25*no(x,y,10,10,9);
  d[i]=c(wood);d[i+1]=c(st);d[i+2]=c(gr);d[i+3]=c(cl)}
 const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
/* kind: 1 = things, 2 = ground, 3 = water, 4 = grass and flowers, 5 = planks. With hq off, none of this is compiled in */
const rich=new Map();
function richMat(m,kind){rich.set(m,kind);m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
#ifdef HQ
attribute vec2 tuv;attribute float tk;varying vec2 vT;varying vec4 vM;varying float vL;uniform float uTime;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef HQ
vL=0.;vM=vec4(0.);vT=vec2(0.);
#if HQ==1
vT=tuv;vM=vec4(abs(tk-1.)<.1?1.:0.,abs(tk-2.)<.1?1.:0.,abs(tk-3.)<.1?1.:0.,abs(tk-4.)<.1?1.:0.);vL=tk>4.5?1.:0.;
#elif HQ==4
transformed.x+=sin(uTime*1.7+instanceMatrix[3][0]*1.3+instanceMatrix[3][2])*.12*position.y;
#else
vT=(modelMatrix*vec4(position,1.)).xz;
#endif
#endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#ifdef HQ
varying vec2 vT;varying vec4 vM;varying float vL;uniform sampler2D uT;uniform float uTime,uDark,uSnow;
#endif`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifdef HQ
#if HQ==1
float hd=dot(texture2D(uT,vT),vM)+(1.-dot(vM,vec4(1.)))*.5;diffuseColor.rgb*=.56+.88*hd;totalEmissiveRadiance+=vL*diffuseColor.rgb*(.15+1.5*uDark);
#elif HQ==2
float hg=.5*texture2D(uT,vT*.31).b+.3*texture2D(uT,vT*.043+.37).g+.2*texture2D(uT,vT*1.1).b;diffuseColor.rgb*=mix(.55,.8,uSnow)+mix(.95,.42,uSnow)*hg;
#elif HQ==3
float wa=texture2D(uT,vT*.11+vec2(uTime*.018,uTime*.011)).b,wb=texture2D(uT,vT*.17-vec2(uTime*.013,uTime*.021)).b;float wv=abs(wa-wb);diffuseColor.rgb*=.74+.6*wa;diffuseColor.rgb+=smoothstep(.028,0.,wv)*vec3(.1,.13,.13)*(1.-.75*uDark);
#elif HQ==5
diffuseColor.rgb*=.5+.95*texture2D(uT,vT.yx*vec2(.5,1.)).r;
#endif
#endif`)}}
richMat(VM,1);for(const m of[gMat,...pMat])richMat(m,2);richMat(waterM[0],3);richMat(waterM[1],5);for(const k in floorM)richMat(floorM[k],2);
/* grass, flowers and pebbles near the camera. Placed by square, so they're always in the same spot */
const hash1=(x,z,k)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.7)*43758.5453;return s-Math.floor(s)};
const DECO=[[1500,[['c',0xffffff,-.09,.1,0,.045,.24,.045,0,0,.25],['c',0xffffff,.02,.13,.04,.05,.3,.05],['c',0xffffff,.11,.09,-.03,.045,.2,.045,0,0,-.3]]],[260,[['b',0x5f8a3c,0,.1,0,.03,.2,.03],['b',0xfffffe,0,.22,0,.13,.05,.13],['b',0xffd84a,0,.25,0,.05,.03,.05]]],[320,[['d',0xb5b2a8,0,.03,0,.1,.06,.09],['d',0x9a978e,.14,.02,.06,.06,.04,.06]]]];
let deco=null,decoKey='';const M4=new THREE.Object3D(),TINT=new THREE.Color(),GRASS=[0x86a452,0x92a24a,0xb08d46,0xdfe6e0].map(lin),BLOOM=[0xf6f1e4,0xf2c3cf,0xe9cf57,0xb9a6e6].map(lin);
function decorate(){const X=cx.x|0,Z=cx.z|0,se=season(),R1=Math.min(27,Math.ceil(20*Math.max(1,zoom))),k=[X>>2,Z>>2,se,gridV,R1,seenN].join();if(k==decoKey)return;decoKey=k;const n=[0,0,0];
 const put=(t,x,z,s,c)=>{if(n[t]>=DECO[t][0])return;M4.position.set(x,0,z);M4.rotation.set(0,x*9+z*5,0);M4.scale.setScalar(s);M4.updateMatrix();deco[t].setMatrixAt(n[t],M4.matrix);deco[t].setColorAt(n[t]++,c)};
 for(let z=(Z&~3)-R1;z<=Z+R1;z++)for(let x=(X&~3)-R1;x<=X+R1;x++){if(!inb(x,z))continue;const i=idx(x,z);if(!seen[i]||G[i]||wat[i]||nat[i]&&nat[i].k=='ruin')continue;const d=hyp(x+.5-HX,z+.5-HZ);if(d<3.2||bald.some(q=>hyp(x+.5-q[0],z+.5-q[1])<q[2]))continue;
  const h=hash1(x,z,1),thin=(d<CAMP[camp].r?.34:.5)*(solo()&&hillA[idx(x,z)]?.3:1),px=x+.15+.7*hash1(x,z,2),pz=z+.15+.7*hash1(x,z,3);if(h<thin){TINT.copy(GRASS[se]).multiplyScalar(.8+.4*hash1(x,z,4));put(0,px,pz,(se==3?.6:.85)+.5*hash1(x,z,5),TINT);if(h<thin*.5)put(0,x+hash1(x,z,6),z+hash1(x,z,7),.8,TINT)}else if(h>.955&&se<2)put(1,px,pz,1,BLOOM[(hash1(x,z,8)*4)|0]);else if(h>.91&&h<.945)put(2,px,pz,.8+hash1(x,z,5),TINT.setRGB(1,1,1))}
 deco.forEach((m,t)=>{m.count=n[t];m.instanceMatrix.needsUpdate=true;m.instanceColor&&(m.instanceColor.needsUpdate=true)})}
let bald=[],seenN=0;
/* smoke, sparks and dust: small blocks that shrink away. shortcut: 220 at most, and the oldest are reused */
const PMAX=220,bits=[];let bitN=0,bitM=null,footM=null,footN=0,glows=null,puffT=0;const FEET=260;
function fume(x,y,z,vx,vy,vz,s,l,c,grow){bits[bitN++%PMAX]={x,y,z,vx,vy,vz,s,l,L:l,c,grow}}
const SMOKE=lin(0x8f8d88),SPARK=lin(0xffb04a),DUST=lin(0xb39f72),SNOWP=lin(0xeef3f0);
function steps(o,dt,z){const x=z?o.x:o.vx,y=z?o.z:o.vz;if(x==null||!o.g.visible||o.up||o.mount||!o.mv)return;o.fs=(o.fs||0)+dt;if(o.fs<.26)return;o.fs=0;o.fl=!o.fl;const r=o.g.rotation.y,s=o.fl?.12:-.12,fx=x+Math.cos(r)*s,fz=y-Math.sin(r)*s,i=idx(clamp(fx|0,0,N-1),clamp(fz|0,0,N-1));if(wat[i])return;
 if(season()==3){M4.position.set(fx,.034,fz);M4.rotation.set(0,r,0);M4.scale.set(.12,.01,.2);M4.updateMatrix();footM.setMatrixAt(footN++%FEET,M4.matrix);footM.instanceMatrix.needsUpdate=true;footM.count=Math.min(FEET,footN)}if(wx!='rain'&&wx!='storm')fume(fx,.06,fz,rnd1(.25),.25,rnd1(.25),.09,.5,season()==3?SNOWP:DUST,1)}
const rnd1=a=>(Math.random()*2-1)*a,near1=(x,z,r=20)=>Math.abs(x-cx.x)<r&&Math.abs(z-cx.z)<r;
function richInit(){uni.uT.value=makeTex();
 deco=DECO.map(([n,p])=>{const m=new THREE.InstancedMesh(bake('hq'+n,p),new THREE.MeshLambertMaterial({vertexColors:true}),n);richMat(m.material,4);m.receiveShadow=true;m.frustumCulled=false;S.add(m);return m});
 const im=(mat,n)=>{const m=new THREE.InstancedMesh(uBox,mat,n);m.setColorAt(0,TINT.setRGB(1,1,1));for(let i=0;i<n;i++)m.setColorAt(i,TINT);m.count=0;m.frustumCulled=false;S.add(m);return m};bitM=im(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}),PMAX);footM=im(new THREE.MeshBasicMaterial({color:lin(0x8fa0a3),transparent:true,opacity:.6}),FEET);
 /* soft pools of light on the ground */
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'#888');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c),pg=new THREE.PlaneGeometry(1,1);
 glows=Array.from({length:28},()=>{const m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:t,color:0xff8a35,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.06;m.renderOrder=2;m.visible=false;S.add(m);return m})}
/* what lights up at night: type, how wide, how bright */
const GLOW={shelter:[3.2,.3],cook:[3.6,.34],hut:[3,.28],smelter:[4.2,.45],still:[3,.3],furnace:[4,.4],boiler:[4.5,.42],steelworks:[4.5,.45],span:[4,.38]};
function richDraw(dt){if(!hq)return;uni.uTime.value+=dt;uni.uDark.value=dark;uni.uSnow.value+=((season()==3?1:0)-uni.uSnow.value)*Math.min(1,dt);decorate();
 let g=0;const lamp=(x,z,r,a,c=0xff7a2a)=>{if(g>27||!near1(x,z,24))return;const m=glows[g++];m.visible=true;m.position.x=x;m.position.z=z;m.scale.setScalar(r);m.material.color.setHex(c).convertSRGBToLinear().multiplyScalar(a*a)};
 const k=.06+dark;lamp(HX,HZ,(9+camp*2)*(1+Math.sin(tt*11)*.02),.42*k*(1+Math.sin(tt*13)*.06));if(dark>.15){for(const b of blds)if(GLOW[b.t]&&!b.con&&(b.t!='smelter'&&b.t!='still'||b.hot>0)&&(!MACH[b.t]||b.on))lamp(b.x+.5,b.z+.5,GLOW[b.t][0],GLOW[b.t][1]*dark);for(const q of zones)if(q.seen&&!q.dead&&(q.k=='rival'||q.k=='cabin'||q.k=='nest'))lamp(q.x,q.z,q.k=='rival'?11:6,.45*dark,q.k=='nest'?0xb04ad0:0xff7a2a)}for(;g<28;g++)glows[g].visible=false;
 if(dt>0){for(const p of ppl)steps(p,dt);for(const p of pls)if(!p.horde)steps(p,dt);for(const z of zs)if(near1(z.x,z.z,14))steps(z,dt,1);
  if((puffT+=dt)>.16){puffT=0;fume(HX+rnd1(.3),.9,HZ+rnd1(.3),rnd1(.35),1.5+Math.random(),rnd1(.35),.07,1.1,SPARK);if(Math.random()<.4)fume(HX,1.5,HZ,.25,.75,rnd1(.1),.2,2.6,SMOKE,1);
   for(const b of blds)if(!b.con&&near1(b.x,b.z)&&Math.random()<.5&&((b.t=='smelter'||b.t=='still')&&b.hot>0||'furnace boiler steelworks'.includes(b.t)&&b.on||b.t=='cook'&&!night))fume(b.x+.5+(b.t=='cook'?.28:0),1.7,b.z+.5-.2,.25,.7,rnd1(.12),.18,2.4,SMOKE,1);/* a thin wisp now and then from a wrecked building. Never walls: a row of them looked like it was blowing up */for(const b of blds)if(b.wd==2&&b.t!='wall'&&b.t!='gate'&&Math.random()<.1&&near1(b.x,b.z))fume(b.x+.5,1,b.z+.5,.15,.6,rnd1(.08),.09,2,SMOKE,1);for(const q of zones)if((q.k=='rival'||q.k=='cabin')&&q.seen&&!q.dead&&near1(q.x,q.z))fume(q.x+(q.k=='cabin'?.5:0),q.k=='cabin'?1.8:1,q.z,.25,.7,rnd1(.1),.18,2.4,SMOKE,1)}}
 let n=0;for(const b of bits){if(!b||b.l<=0)continue;b.l-=dt;if(b.l<=0)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const f=b.l/b.L,s=b.s*(b.grow?Math.sin(f*3.14)*(1.9-f):f);M4.position.set(b.x,b.y,b.z);M4.rotation.set(b.l,b.l*2,0);M4.scale.setScalar(Math.max(.001,s));M4.updateMatrix();bitM.setMatrixAt(n,M4.matrix);bitM.setColorAt(n++,b.c)}bitM.count=n;bitM.instanceMatrix.needsUpdate=true;bitM.instanceColor.needsUpdate=true}
/* a new map: old footprints go, and nothing grows on bare ground */
function richMap(){footN=0;if(footM)footM.count=0;bits.length=0;bitN=0;decoKey='';bald=zones.map(q=>[q.x,q.z,q.r])}
function setHQ(on){hq=!!on;if(hq&&!deco)richInit();for(const[m,k]of rich){if(hq)m.defines={HQ:k};else delete m.defines;m.needsUpdate=true}
 R.shadowMap.type=hq?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;const s=hq?2048:1024;if(sun.shadow.mapSize.x!=s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 if(deco){for(const m of[...deco,bitM,footM])m.visible=hq;if(!hq)for(const m of glows)m.visible=false}}
