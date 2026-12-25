/* ================= 3D setup ================= */
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});let PR=Math.min(devicePixelRatio,2);R.setPixelRatio(PR);
R.shadowMap.enabled=true;R.outputEncoding=THREE.sRGBEncoding;
const realGPU=()=>{try{const g=R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return!/swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch(e){return false}};
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,200);let zoom=1;
const hemi=new THREE.HemisphereLight(0xfff3d8,0x59663f,.7),sun=new THREE.DirectionalLight(0xfff0d0,.8);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60});S.add(hemi,sun,sun.target);
const fireL=new THREE.PointLight(0xff8a35,0,19,1.4);fireL.position.set(C,2.4,C);S.add(fireL);
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const PRIM={b:new THREE.BoxGeometry(1,1,1).toNonIndexed(),c:new THREE.ConeGeometry(1,1,6).toNonIndexed(),d:new THREE.DodecahedronGeometry(1,0)};
const VM=new THREE.MeshLambertMaterial({vertexColors:true}),cache={};
/* what a part is made of, from its colour: 0 plain, 1 wood, 2 stone or metal, 3 leaves, 4 cloth, 5 gives out light. The grain runs along the longest side */
const LIT=[0xffc65c,0xff8a35,0xff9a3c],SKINS=new Set([0xe0b48c,0xc68e63,0x8d5a3b,0xf0cba8,0x6b4430]),hsl={h:0,s:0,l:0};
function stuff(c){if(LIT.includes(c))return 5;if(SKINS.has(c))return 0;new THREE.Color(c).getHSL(hsl);return hsl.s<.16?2:hsl.h>.04&&hsl.h<.13&&hsl.l<.62?1:hsl.h>.2&&hsl.h<.45?3:4}
let partN=0;function surf(g,k,c,x,y,z,uv,tk){const p=g.attributes.position.array,n=g.attributes.normal.array,m=stuff(c),off=partN++*.37%1,s=[x,y,z];for(let i=0;i<p.length;i+=3){const q=[p[i]*x,p[i+1]*y,p[i+2]*z];let u,v;if(k=='b'){const a=Math.abs(n[i])>.5?0:Math.abs(n[i+1])>.5?1:2,[e,f]=[0,1,2].filter(d=>d!=a).sort((d,g)=>s[g]-s[d]);u=q[e];v=q[f]}else{u=q[0]+q[2];v=q[1]+q[0]*.3}uv.push(u*.9+off,v*.9+off);tk.push(m)}}
/* bake simple shapes into one mesh, so each thing costs one draw call */
function bake(key,parts){if(cache[key])return cache[key];const pos=[],col=[],tuv=[],tk=[],mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
 for(const[g,c,x,y,z,sx,sy,sz,rx,ry,rz]of parts){const k=PRIM[g].clone();surf(k,g,c,sx,sy===undefined?sx:sy,sz===undefined?sx:sz,tuv,tk);e.set(rx||0,ry||0,rz||0);q.setFromEuler(e);mt.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx,sy===undefined?sx:sy,sz===undefined?sx:sz));k.applyMatrix4(mt);const a=k.attributes.position.array,cc=lin(c);for(let i=0;i<a.length;i++)pos.push(a[i]);for(let i=0;i<a.length/3;i++)col.push(cc.r,cc.g,cc.b)}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('color',new THREE.Float32BufferAttribute(col,3));o.setAttribute('tuv',new THREE.Float32BufferAttribute(tuv,2));o.setAttribute('tk',new THREE.Float32BufferAttribute(tk,1));o.computeVertexNormals();return cache[key]=o}
function mk(p,key,parts,x=0,y=0,z=0){const o=new THREE.Mesh(bake(key,parts),VM);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function group(x,z){const g=new THREE.Group();g.position.set(x,0,z);S.add(g);return g}
/* ground, fog of war */
const gMat=new THREE.MeshLambertMaterial({color:lin(0x758a4b)}),pMat=[new THREE.MeshLambertMaterial({color:lin(0x6b8044)}),new THREE.MeshLambertMaterial({color:lin(0x839752)})];
const wide=[],spots=[];/* what has to grow with the map */
{const g=new THREE.Mesh(new THREE.PlaneGeometry(N+60,N+60),gMat);wide.push(g);g.rotation.x=-Math.PI/2;g.position.set(C,0,C);g.receiveShadow=true;S.add(g);
 for(let i=0;i<110;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(rnd(.5,2.2),7),pMat[i%3?0:1]);p.rotation.x=-Math.PI/2;p.position.set(rnd(-2,N+2),.004+i*.0001,rnd(-2,N+2));p.receiveShadow=true;S.add(p);spots.push(p)}}
let fogD=new Uint8Array(N*N*4);const fogT=new THREE.DataTexture(fogD,N,N,THREE.RGBAFormat);fogT.magFilter=fogT.minFilter=THREE.LinearFilter;fogT.repeat.set((N+60)/N,(N+60)/N);fogT.offset.set(-30/N,-30/N);
{const f=new THREE.Mesh(new THREE.PlaneGeometry(N+60,N+60),new THREE.MeshBasicMaterial({map:fogT,transparent:true,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.set(C,.05,C);f.renderOrder=1;S.add(f);wide.push(f)}
const uBox=new THREE.BoxGeometry(1,1,1),bm=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o});
const ghost=new THREE.Mesh(uBox,bm(0xffffff,.45)),ghostR=new THREE.Mesh(uBox,bm(0xffffff,.16));S.add(ghost,ghostR);
const ring=new THREE.Mesh(new THREE.RingGeometry(.985,1,80),bm(0xf08a3c,.75));ring.rotation.x=-Math.PI/2;ring.position.set(C,.07,C);S.add(ring);
const wRings=[];for(let i=0;i<8;i++){const r=ring.clone();r.scale.setScalar(T.wildRange);r.visible=false;S.add(r);wRings.push(r)}
const rRing=new THREE.Mesh(new THREE.RingGeometry(.985,1,64),bm(0xffffff,.5));rRing.rotation.x=-Math.PI/2;rRing.visible=false;S.add(rRing);
ghost.visible=ghostR.visible=ring.visible=false;

/* people: pivoted arms and legs so each job can have its own movement */
const TOOL={axe:[['b',0x6b4a2f,0,0,.3,.06,.06,.7],['b',0xb7bcc0,0,-.1,.58,.05,.26,.16]],pick:[['b',0x6b4a2f,0,0,.3,.06,.06,.7],['b',0x8f979c,0,0,.62,.06,.62,.08]],
 hoe:[['b',0x8a6239,0,0,.4,.05,.05,1],['b',0x8f979c,0,-.12,.88,.2,.2,.04]],can:[['b',0x5f8f9a,0,-.1,.14,.2,.22,.26],['b',0x5f8f9a,0,-.05,.36,.05,.05,.26]],hammer:[['b',0x6b4a2f,0,0,.2,.05,.05,.45],['b',0x5b5b60,0,0,.42,.12,.26,.12]],
 spear:[['b',0x8a6239,0,0,.35,.05,.05,1.6],['c',0xc9ced2,0,0,1.25,.07,.24,.07,1.57]],bow:[['b',0x7a4a26,0,-.02,0,.05,.05,.5],['b',0x7a4a26,0,.1,.38,.05,.05,.35,.6],['b',0x7a4a26,0,.1,-.38,.05,.05,.35,-.6],['b',0xe9e2cf,0,.2,0,.015,.015,.95]],
 kit:[['b',0xe4dfd0,0,-.12,.05,.14,.24,.32],['b',0xc0392b,.08,-.12,.05,.02,.06,.18],['b',0xc0392b,.08,-.12,.05,.02,.18,.06]],book:[['b',0x7c62a8,0,-.02,.12,.3,.05,.24],['b',0xf3ead6,0,.02,.12,.26,.04,.2]],club:[['b',0x6b4a2f,0,0,.3,.11,.11,.75]],sword:[['b',0x6b4a2f,0,0,.05,.07,.07,.25],['b',0xd5dade,0,0,.55,.05,.12,.85]],scope:[['b',0xb58b3a,0,0,.2,.1,.1,.45]],none:[]};
function person(c,x,z){const g=group(x,z),b=new THREE.Group();g.add(b);const leg=[['b',0x4a4438,0,-.2,0,.17,.4,.2]];
 const L=mk(b,'leg',leg,-.12,.4),L2=mk(b,'leg',leg,.12,.4),up=new THREE.Group();b.add(up);up.position.y=.4;
 const o={g,b,L,L2};o.body=new THREE.Mesh(uBox,VM);o.body.castShadow=o.body.receiveShadow=true;up.add(o.body);o.A=new THREE.Mesh(uBox,VM);o.A.position.set(.32,.42,0);o.A2=new THREE.Mesh(uBox,VM);o.A2.position.set(-.32,.42,0);o.A.castShadow=o.A2.castShadow=true;up.add(o.A,o.A2);
 o.tool=new THREE.Mesh(uBox,VM);o.tool.visible=false;o.tool.position.set(0,-.38,.02);o.A.add(o.tool);o.pack=mk(up,'pack',[['b',0xa0754a,0,0,0,1,1,.75]],0,.3,-.3);o.pack.visible=false;recol(o,c);return o}
/* one hat for each job, so you can tell people apart from above. j = the job, v = whose skin and hair */
const HAT={farmer:[['b',0xe0c06a,0,.82,0,.62,.05,.62],['b',0xd1ae55,0,.9,0,.34,.14,.34],['b',0xa8503a,0,.86,0,.36,.04,.36]],builder:[['b',0xf0b43c,0,.85,0,.38,.16,.38],['b',0xf0b43c,0,.79,.2,.34,.04,.12],['b',0xffd873,0,.94,0,.1,.05,.36]],foreman:[['b',0xf3ead6,0,.85,0,.38,.16,.38],['b',0xf3ead6,0,.79,.2,.34,.04,.12],['b',0xd9623b,0,.94,0,.1,.05,.36]],
 medic:[['b',0xf3ead6,0,.86,-.02,.36,.14,.32],['b',0xc0392b,0,.88,.145,.05,.1,.02],['b',0xc0392b,0,.88,.146,.12,.04,.02]],patrol:[['b',0x7d868c,0,.83,-.01,.38,.18,.38],['b',0x59636b,0,.95,-.01,.08,.1,.4],['b',0x59636b,0,.7,.17,.05,.14,.04]],gunner:[['b',0x3f5a34,0,.8,-.05,.38,.2,.34],['b',0x3f5a34,0,.6,-.17,.38,.34,.08],['b',0x6b4a2f,.12,.34,-.2,.14,.42,.1,0,0,.3],['b',0xe9e2cf,.2,.6,-.2,.1,.08,.06,0,0,.3]],
 gatherer:[['b',0xb23a2e,0,.8,0,.35,.09,.35],['b',0xb23a2e,.12,.74,-.2,.12,.12,.05]],scout:[['b',0x2f6b66,0,.83,-.01,.4,.12,.4],['b',0x2f6b66,0,.79,.18,.3,.04,.14],['b',0xf3ead6,-.19,.98,-.05,.03,.28,.08,-.3]],transporter:[['b',0x59636b,0,.83,-.02,.4,.1,.4],['b',0x40484e,0,.79,.18,.3,.04,.16]],cook:[['b',0xf3ead6,0,.84,0,.34,.12,.34],['b',0xffffff,0,.97,0,.42,.18,.42]],
 crafter:[['b',0x5b3f2a,0,.8,-.02,.34,.08,.36],['b',0x30363a,0,.74,.14,.34,.09,.08],['b',0x7fc4dd,-.08,.74,.19,.1,.07,.02],['b',0x7fc4dd,.08,.74,.19,.1,.07,.02]]};
const SKIN=[0xe0b48c,0xc68e63,0x8d5a3b,0xf0cba8,0x6b4430],HAIR=[0x5b3f2a,0x2b2119,0xa8662f,0xd1b06a,0x8d8e88];
function recol(o,c,j='',v=0){const k=SKIN[v%5],h=HAIR[(v*3+(v/5|0))%5],l=v%3==1;o.body.geometry=bake('bd'+c+j+v%45,[['b',c,0,.22,0,.5,.5,.3],['b',0x4a3521,0,.02,0,.52,.07,.32],['b',k,0,.62,0,.32],['b',0x26211c,-.075,.64,.162,.045,.07,.01],['b',0x26211c,.075,.64,.162,.045,.07,.01],['b',h,0,l?.62:.7,-.15,.34,l?.36:.2,.08],...HAT[j]||[['b',h,0,.8,-.02,.34,.08,.36]]]);
 o.A.geometry=o.A2.geometry=bake('arm'+c+v%5,[['b',c,0,-.13,0,.14,.3,.16],['b',k,0,-.34,0,.13,.14,.14]])}
function setTool(o,t){if(o.tl==t)return;o.tl=t;if(!t||t=='none'){o.tool.visible=false;return}o.tool.geometry=bake('tl'+t,TOOL[t]);o.tool.visible=true}
/* the camp dog: floppy ears, a patch over one eye and a wagging tail */
function dogMesh(x,z,g=group(x,z)){const b=new THREE.Group(),c=0xc98a4b,w=0xf3ead6;g.add(b);mk(b,'dog',[['b',c,0,.36,0,.26,.26,.6],['b',w,0,.27,.02,.2,.1,.5],['b',c,0,.62,.36,.3,.28,.28],['b',w,0,.56,.54,.15,.13,.14],['b',0x2b2b2b,0,.61,.62,.07,.06,.04],['b',0x6b4426,-.18,.6,.34,.07,.24,.16],['b',0x6b4426,.18,.6,.34,.07,.24,.16],['b',0xc0392b,0,.47,.27,.24,.06,.2]]);
 const leg=[['b',c,-.09,-.11,.2,.08,.24,.09],['b',c,.09,-.11,-.2,.08,.24,.09]],L=mk(b,'dl',leg,0,.24),L2=mk(b,'dl2',leg.map(l=>[l[0],l[1],-l[2],...l.slice(3)]),0,.24),tail=mk(b,'dt',[['b',c,0,.1,-.06,.08,.26,.08,-.5]],0,.44,-.28);return{g,b,L,L2,tail}}
function zombieMesh(k,x,z,col){const g=group(x,z),b=new THREE.Group();g.add(b);const c=ZK[k].c,o={g,b};
 if(k=='wolf'){mk(b,'wolf',[['b',c,0,.5,0,.32,.34,.85],['b',c,0,.68,.52,.28,.28,.32],['b',0x4a4c51,0,.62,.74,.14,.13,.2],['c',c,-.09,.88,.48,.06,.16,.06],['c',c,.09,.88,.48,.06,.16,.06],['b',0x4a4c51,0,.6,-.55,.1,.1,.4,-.5]]);o.L=mk(b,'wl',[['b',0x55575c,-.11,-.18,.28,.09,.36,.1],['b',0x55575c,.11,-.18,-.28,.09,.36,.1]],0,.36);o.L2=mk(b,'wl2',[['b',0x55575c,.11,-.18,.28,.09,.36,.1],['b',0x55575c,-.11,-.18,-.28,.09,.36,.1]],0,.36);return o}
 const v=Math.random()*20|0,plain=!col&&['walk','run','spit'].includes(k),leg=[['b',0x3c3a48,0,-.2,0,.17,.4,.2]],f=k=='bloat'?1.5:1;o.L=mk(b,'zleg',leg,-.12,.4);o.L2=mk(b,'zleg',leg,.12,.4);
 const p=[['b',col||(k=='bloat'||k=='grub'?c:plain?[0x57506a,0x6a5148,0x4d5f66,0x6d6a4a,0x70454a][v%5]:0x57506a),0,.62,0,.5*f,.5,.3*f*f],['b',c,0,1.02,0,.34],['b',0xe8e4c0,-.08,1.05,.172,.07,.06,.01],['b',0xe8e4c0,.08,1.05,.172,.07,.06,.01],['b',0x2b1a1a,.02,.93,.172,.16,.05,.01]];if(plain)p.push(['b',c,v%2?.12:-.1,.66,.13,.16,.2,.06],...[[['b',0x3a2f28,0,1.2,-.03,.35,.07,.32]],[['b',0x3a2f28,.08,1.2,-.05,.2,.08,.26],['b',0x8c3b34,-.1,1.19,.02,.1,.03,.14]],[['b',0x4a5a78,0,1.21,0,.37,.1,.37],['b',0x4a5a78,.1,1.17,.2,.2,.03,.14]],[]][v%4]);if(k=='rogue')p.push(['b',0x3a2f28,0,1.2,-.02,.36,.1,.36],['b',0x8c3b34,0,.95,.03,.36,.13,.33],['b',0x6b4a2f,0,.62,-.17,.12,.5,.06,0,0,.6]);if(k=='boss')p.push(['c',0xd8d2bf,-.14,1.28,0,.07,.3,.07],['c',0xd8d2bf,.14,1.28,0,.07,.3,.07]);if(k=='ram')p.push(['b',0x59636b,0,1.1,.16,.42,.3,.16],['b',0x30363a,0,1.02,.34,.2,.2,.3],['b',0x59636b,0,.68,0,.62,.2,.42]);if(k=='caller')p.push(['b',0x2b1a2e,0,.95,.17,.2,.2,.04],['c',c,-.24,1.1,0,.09,.3,.09,0,0,.9],['c',c,.24,1.1,0,.09,.3,.09,0,0,-.9]);if(k=='douse')p.push(['b',0x6b4a2f,0,.72,-.3,.4,.5,.3],['b',0x59636b,0,.8,-.3,.42,.05,.32],['b',0x7fc4dd,0,.98,-.3,.34,.04,.24]);if(k=='grub')p.push(['b',0xf3ead6,-.1,.86,.2,.08,.12,.06],['b',0xf3ead6,.1,.86,.2,.08,.12,.06]);if(k=='run')p.push(['b',0xc0392b,0,1.14,.01,.36,.07,.36]);mk(b,'z'+k+(col||'')+(plain?'v'+v:''),p);const one=plain&&v>16,arm=[['b',c,-.2*f,0,.22,.13,.13,.5],['b',c,.2*f,0,one?.05:.22,.13,.13,one?.16:.5]];if(k=='rogue')arm.push(['b',0x6b4a2f,.2,.12,.46,.08,.5,.08],['b',0x8f979c,.2,.34,.46,.12,.14,.12]);
 o.A=mk(b,'za'+k+one,arm,0,.78,.05);b.scale.setScalar(ZK[k].s);return o}
const CART=[0,[['b',0x8a6239,0,.42,0,.7,.28,.9],['b',0x4a3521,-.4,.25,0,.08,.5,.5],['b',0x4a3521,.4,.25,0,.08,.5,.5]],[['b',0x7a5431,0,.5,0,.85,.35,1.3],['b',0x4a3521,-.48,.28,.4,.08,.55,.55],['b',0x4a3521,.48,.28,.4,.08,.55,.55],['b',0x4a3521,-.48,.28,-.4,.08,.55,.55],['b',0x4a3521,.48,.28,-.4,.08,.55,.55]],[['b',0xb8562f,0,.62,.55,.9,.7,.6],['b',0x9fc4cf,0,.78,.86,.7,.26,.04],['b',0x59636b,0,.45,-.35,.95,.3,1.3],['b',0x26282b,-.48,.25,.5,.14,.45,.45],['b',0x26282b,.48,.25,.5,.14,.45,.45],['b',0x26282b,-.48,.25,-.6,.14,.45,.45],['b',0x26282b,.48,.25,-.6,.14,.45,.45]]];
/* a wagon with a horse in front */
CART.push([...CART[2].map(p=>['b',p[1]==0x7a5431?0x5f7a42:p[1],...p.slice(2)]),['b',0x8a5a34,0,.62,1.35,.34,.38,.85],['b',0x8a5a34,0,.98,1.78,.2,.5,.24],['b',0x8a5a34,0,1.16,1.95,.18,.2,.36],['b',0x3a2417,0,1.05,1.64,.08,.46,.1],['b',0x3a2417,0,.6,.9,.1,.36,.08],...[[-.12,1.05],[.12,1.05],[-.12,1.65],[.12,1.65]].map(([x,z])=>['b',0x6b4426,x,.22,z,.1,.44,.1])]);

/* natural things */
const NATP={ruin:[['b',0x8d8275,0,.35,0,1,.7,1],['b',0x7b7166,.18,.85,.1,.6,.4,.7],['b',0x9a8f80,-.3,.75,-.28,.3,.2,.3]],wood:[['b',0x6b4a2f,0,.4,0,.24,.8,.24],['c',0x3f6b3a,0,1.35,0,.8,1.4,.8],['c',0x4c7b42,0,2,0,.58,1.1,.58]],stone:[['d',0x8d8e88,0,.28,0,.48,.42,.45],['d',0xa3a49d,.28,.15,.22,.25]],
 woodR:[['b',0x5a3a22,0,.8,0,.5,1.6,.5],['c',0x2f5a35,0,2.2,0,1.05,1.9,1.05],['c',0x3b6b3f,0,3.2,0,.78,1.6,.78]],stoneR:[['d',0x7d7e7a,0,.45,0,.62,.7,.6],['d',0x9a9b95,.1,.95,.05,.36,.3,.34],['d',0x8d8e88,-.35,.25,.3,.3]],
 oreR:[['d',0x5f5a5c,0,.42,0,.6,.62,.58],['d',0xc96f3a,.25,.6,.25,.2],['d',0xc96f3a,-.28,.45,.28,.17],['d',0xc96f3a,.02,.92,-.1,.18]],fuelR:[['b',0x7b4b3a,0,.4,0,.75,.4,1.15],['b',0x5f6a70,0,.72,-.1,.62,.3,.6],['b',0x26282b,-.4,.2,.35,.1,.36,.36],['b',0x26282b,.4,.2,-.35,.1,.36,.36],['b',0xc0392b,.1,.72,.42,.2,.3,.2]]};
const zoneFloor={quarry:0x9b9384,wreck:0x6d6250,grove:0x4f6b35,den:0x6f6650,nest:0x4a3f4a,rival:0x8a7a55,cabin:0x7d8a55};
const floorM={};for(const k in zoneFloor)floorM[k]=new THREE.MeshLambertMaterial({color:lin(zoneFloor[k])});
function zoneMesh(z){const g=group(z.x,z.z);const f=new THREE.Mesh(new THREE.CircleGeometry(z.r,14),floorM[z.k]);f.rotation.x=-Math.PI/2;f.position.y=.03;f.receiveShadow=true;g.add(f);
 if(z.k=='den')z.m=mk(g,'den',[['d',0x6d675a,0,.4,-.3,1.3,1,1.1],['d',0x7f7869,-1,.25,.2,.6],['d',0x7f7869,1,.25,.3,.65],['b',0x1d1b18,0,.35,.72,.8,.7,.3]]);
 if(z.k=='nest')z.m=mk(g,'nest',[['d',0x6b3f55,0,.6,0,1.4,1.3,1.4],['d',0x8a4f63,.7,.4,.7,.7],['d',0x8a4f63,-.8,.35,.5,.6],['d',0xa35fa8,0,1.6,.2,.45],['c',0xd8d2bf,-.9,1.1,-.4,.13,1,.13,0,0,.5],['c',0xd8d2bf,.9,1.1,-.3,.13,1,.13,0,0,-.5],['c',0xd8d2bf,0,1.4,-.9,.13,1.1,.13,-.4]]);
 if(z.k=='cabin')z.m=mk(g,'cabin',[['b',0x8a6239,0,.6,0,1.9,1.2,1.5],['b',0x6b4a2f,0,1.35,0,2.2,.35,1.8],['b',0x5a3a22,0,1.65,0,1.5,.3,1.2],['b',0xffc65c,.5,.7,.76,.35,.35,.04],['b',0x3a2a1c,-.4,.45,.76,.45,.85,.04]]);
 if(z.k=='rival'){const p=[];for(let i=0;i<22;i++){const a=i*.2856;if(i%7!=3)p.push(['b',i%2?0x7a5431:0x8a6239,Math.cos(a)*4,.55,Math.sin(a)*4,.5,1.1,.5,0,-a])}for(const[x,h,c]of[[-1.8,-1.4,0x4f6f9a],[1.9,-1.2,0x9a5a4f],[.2,2.1,0x6f8a4f]])p.push(['b',0xa0754a,x,.5,h,1.4,1,1.3],['b',c,x,1.15,h,1.6,.4,1.5],['b',c,x,1.45,h,1,.3,1]);p.push(['c',0xff9a3c,0,.5,0,.4,.8,.4],['b',0x5a3a22,0,.12,0,.9,.18,.18]);for(const[x,h,c]of[[-.9,.7,0x4f8fd9],[1,.5,0xc7a14a],[.1,-1.1,0x9a5a9f]])p.push(['b',0x4a4438,x,.2,h,.26,.4,.2],['b',c,x,.6,h,.4,.45,.26],['b',0xe0b48c,x,.98,h,.3]);p.push(['b',0x6b4a2f,3.1,1.5,1.4,.1,3,.1],['b',0x4f8fd9,3.5,2.6,1.4,.75,.5,.05]);z.m=mk(g,'rival',p)}
 z.g=g}

/* water and the planks across it. w: 1 = water, 2 = planks */
let waterG=null;const waterM=[new THREE.MeshLambertMaterial({color:lin(0x4a86a3)}),new THREE.MeshLambertMaterial({color:lin(0x8a6239)})];
function waterMesh(w){if(waterG){S.remove(waterG);for(const m of waterG.children)m.geometry.dispose()}waterG=new THREE.Group();S.add(waterG);
 for(const k of[1,2]){const pos=[];for(let i=0;i<N*N;i++)if(w[i]==k){const x=i%N,z=i/N|0,g=k==2?.04:0;pos.push(x+g,0,z+g,x+g,0,z+1-g,x+1-g,0,z+1-g,x+g,0,z+g,x+1-g,0,z+1-g,x+1-g,0,z+g)}if(!pos.length)continue;const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.computeVertexNormals();const m=new THREE.Mesh(o,waterM[k-1]);m.position.y=.02+k*.005;m.receiveShadow=true;waterG.add(m)}}

/* buildings */
function bparts(b){const s=has('stone'),w1=s?0x9a9a92:0x8a6239,w2=s?0xb0b0a8:0xa0754a,p=[],a=(...x)=>p.push(x),c4=(f)=>{for(const x of[-.28,0,.28])for(const z of[-.28,0,.28])f(x,z)};let k=b.t;
 switch(b.t){
 case'wall':k+=s+'|'+has('spikes');a('b',w1,0,.5,0,1,1,1);a('b',w2,0,1.05,0,.8,.14,.8);if(has('spikes'))for(const x of[-.3,.3])for(const z of[-.3,.3])a('c',0xd8d2bf,x,1.3,z,.1,.4,.1);break;
 case'gate':{const v=b.vert;k+=s+'|'+v;for(const q of[-.42,.42])a('b',w1,v?0:q,.65,v?q:0,.2,1.3,.2);a('b',w2,0,1.25,0,v?.18:1,.16,v?1:.18);break}
 case'turret':k+=b.w;a('b',0x6d5236,0,.28,0,.92,.56,.92);a('b',0x8a6a47,0,.58,0,1,.08,1);a('b',0x6d5236,0,.12,.6,.5,.24,.3);if(b.w!='bow'){a('b',0x59636b,0,.3,0,1,.12,1)}if(b.w=='cannon'||b.w=='gatling')a('b',0x7a7a72,0,.2,0,1.04,.4,1.04);break;
 case'trap':a('b',0x4d4536,0,.03,0,.92,.06,.92);c4((x,z)=>a('c',0xd8d2bf,x,.2,z,.07,.34,.07));break;
 case'mortar':a('b',0x7a7a72,0,.3,0,.94,.6,.94);break;
 case'farm':a('b',0x5d4028,0,.05,0,.96,.1,.96);for(const x of[-.28,0,.28])a('b',0x6e4d31,x,.11,0,.14,.05,.9);break;
 case'pen':a('b',0x9b8a55,0,.03,0,1,.06,1);for(const q of[-.46,.46]){a('b',0x8a6239,q,.3,0,.07,.08,1);a('b',0x8a6239,0,.3,q,1,.08,.07);a('b',0x8a6239,q,.5,0,.07,.07,1);a('b',0x8a6239,0,.5,q,1,.07,.07);for(const r of[-.46,.46])a('b',0x6b4a2f,q,.32,r,.1,.64,.1)}break;
 case'shelter':a('b',0xb08c5b,0,.4,0,.9,.8,.9);a('b',0x3a2c1e,0,.3,.45,.26,.55,.04);for(const x of[-.3,.3])a('b',0xffc65c,x,.45,.455,.16,.18,.02);a('b',0xffc65c,.455,.45,0,.02,.18,.24);a('c',0x9c4a34,0,1.1,0,.85,.7,.85,0,Math.PI/6);if(has('bunks')){k+='b';a('b',0xb08c5b,.3,1.1,.2,.2,.5,.2)}break;
 case'bell':for(const x of[-.38,.38])a('b',0x6b4a2f,x,.75,0,.12,1.5,.12);a('b',0x6b4a2f,0,1.45,0,1,.12,.16);a('b',0x7d7e7a,0,.08,0,1,.16,.6);a('b',0xd9a441,0,1.22,0,.26,.2,.26);a('b',0xd9a441,0,1.02,0,.42,.24,.42);a('b',0x5a3a22,0,.86,0,.1,.12,.1);break;
 case'cook':a('b',0x9a6b43,0,.35,0,.94,.7,.94);a('b',0xc9b27a,0,.95,0,1.1,.12,1.1);for(const x of[-.44,.44])a('b',0x6b4a2f,x,.75,.44,.08,.4,.08);a('b',0x59636b,.28,1.25,-.25,.2,.6,.2);a('b',0x30363a,-.05,.76,.25,.45,.16,.3);a('b',0xff8a35,-.05,.58,.475,.4,.12,.02);break;
 case'grave':a('b',0x5f7a42,0,.05,0,.98,.1,.98);for(const[x,z]of[[-.28,-.22],[.28,-.22],[0,.24]]){a('b',0x9a9a92,x,.3,z,.24,.42,.09);a('b',0x5d4028,x,.12,z+.18,.24,.06,.26)}a('b',0xe0b83c,.12,.17,.4,.07,.1,.07);break;
 case'hut':a('b',0x8b7bb0,0,.45,0,.94,.9,.94);a('b',0x3a2c1e,0,.32,.48,.26,.6,.03);for(const x of[-.3,.3])a('b',0xffc65c,x,.55,.475,.16,.2,.02);a('b',0x5d4d85,0,.95,0,1.04,.12,1.04);a('b',0xb58b3a,.1,1.3,-.05,.13,.13,.75,-.6);a('b',0x59636b,.1,1.08,0,.1,.3,.1);break;
 case'clinic':a('b',0xe4dfd0,0,.45,0,.94,.9,.94);a('b',0x3f8f78,0,.94,0,1,.1,1);a('b',0xc0392b,0,.55,.48,.4,.12,.04);a('b',0xc0392b,0,.55,.48,.12,.4,.04);for(const[x,z]of[[-1.3,1],[0,1.4],[1.3,1],[-1.4,-.2],[1.4,-.2]].slice(0,has('surgery')?5:3)){a('b',0x8a6239,x,.1,z,.5,.14,.95);a('b',0xf3ead6,x,.2,z,.46,.08,.9);a('b',0x7fb0bd,x,.25,z+.15,.47,.05,.55)}k+=has('surgery');break;
 case'span':for(const x of[-.34,.34])for(const z of[-.34,.34])a('b',0x7a5431,x,.8,z,.14,1.6,.14);a('b',0x8d8e88,0,.2,0,.95,.4,.95);a('b',0xa0754a,0,1.6,0,1,.14,1);a('b',0x8a6239,0,2.05,0,.7,.7,.7);a('b',0xffc65c,0,2.05,.36,.3,.3,.04);a('b',0xd9623b,0,2.5,0,.95,.2,.95);break;
 case'mast':for(const x of[-.3,.3])for(const z of[-.3,.3])a('b',0x59636b,x*.75,.9,z*.75,.08,1.8,.08,z*.25,0,-x*.25);for(const y of[.5,1.1,1.7])a('b',0x7d7e7a,0,y,0,.6-y*.18,.06,.6-y*.18);a('b',0x59636b,0,2.4,0,.07,1.6,.07);a('b',0xc0392b,0,3.2,0,.14,.14,.14);a('b',0x7a5431,.55,.2,.1,.35,.4,.4);break;
 case'trader':a('b',0x8a6239,0,.3,0,.94,.6,.7);a('b',0xd9a441,0,1.15,0,1,.1,.95);for(const x of[-.42,.42])a('b',0x6b4a2f,x,.85,.38,.08,.6,.08);break;
 case'depot':{const v=has('stores')?3:has('crates')?2:1;k+=v;a('b',0x7a5431,0,.08,0,1,.16,1);for(const x of[-.44,.44])for(const z of[-.44,.44])a('b',0x5a3a22,x,.55,z,.1,1.1,.1);a('b',v>2?0xd9623b:v>1?0xd9a441:0x9a8f6a,0,1.14,0,1.08,.1,1.08);break}
 case'shed':k+=b.lv;a('b',0x9c7b4d,0,.45,-.1,1,.9,.8);a('b',0x3a2c1e,0,.4,.31,.7,.7,.04);a('b',0xb8562f,0,1,0,1.12,.12,1.2,.12);if(b.lv>1)a('b',0xd9a441,.35,1.15,0,.16,.2,.16);if(b.lv==3)a('b',0x59636b,-.35,1.25,0,.14,.5,.14);if(b.lv==4)a('b',0xd9b04a,-.25,.2,.45,.4,.3,.25);break;
 case'mine':a('b',0x6e6a66,0,.35,-.15,1,.7,.7);a('b',0x54504d,.1,.85,-.25,.6,.35,.45);a('b',0x14110e,0,.3,.21,.5,.6,.04);for(const x of[-.3,.3])a('b',0x6b4a2f,x,.36,.26,.1,.72,.1);a('b',0x6b4a2f,0,.74,.26,.78,.1,.12);a('b',0xdd7d41,.38,.12,.42,.2,.18,.18);a('b',0xdd7d41,-.4,.09,.4,.15,.14,.15);break;
 case'smelter':a('b',0x6e6a66,0,.45,0,.94,.9,.94);a('b',0x54504d,-.15,1.25,-.15,.4,.9,.4);a('b',0xff8a35,.1,.32,.48,.4,.34,.04);a('b',0x5b5b60,.75,.25,.4,.3,.24,.2);break;
 default:MPART[b.t](a,b)}
 return[k,p]}
const HEAD={xbow:[['b',0x7a5431,0,0,.05,.12,.12,.8],['b',0x59636b,0,.02,.35,.85,.07,.1],['b',0x59636b,0,-.2,0,.1,.35,.1]],ballista:[['b',0x7a5431,0,0,.1,.2,.18,1.15],['b',0x8a6239,-.35,.04,.45,.6,.1,.12,0,.35],['b',0x8a6239,.35,.04,.45,.6,.1,.12,0,-.35],['b',0xc9ced2,0,.1,.55,.06,.06,.7],['b',0x59636b,0,-.2,0,.14,.35,.14]],
 repeater:[['b',0x7a5431,0,0,.05,.22,.2,.7],['b',0x59636b,0,.18,-.05,.2,.24,.26],['b',0x59636b,0,.02,.35,.65,.07,.1],['b',0x59636b,0,-.2,0,.12,.35,.12]],cannon:[['b',0x30363a,0,.05,.25,.32,.32,1.1],['b',0x59636b,0,.05,.78,.38,.38,.12],['b',0x7a5431,0,-.18,0,.45,.2,.5]],gatling:[['b',0x59636b,0,0,0,.3,.3,.4],['b',0x30363a,-.07,.06,.5,.08,.08,.75],['b',0x30363a,.07,.06,.5,.08,.08,.75],['b',0x30363a,0,-.07,.5,.08,.08,.75],['b',0xf08a3c,.24,-.05,0,.16,.2,.22]],
 mortar:[['b',0x30363a,0,.15,.12,.34,.34,.8,-.8]]};
function bmesh(b){if(b.g)S.remove(b.g);if(b.t=='belt'){/* drawn all together, in 4solo.js */b.g=b.m=new THREE.Object3D();b.wd=0;beltV++;return}const g=group(b.x+.5,b.z+.5),[k,p]=bparts(b);b.g=g;b.m=mk(g,'B'+k,p);b.head=b.crop=null;b.look=-1;b.wd=0;b.top=MTOP[b.t]?mk(g,'T'+b.t,...MTOP[b.t]):null;
 if(b.t=='gate')b.door=mk(g,'door'+b.vert,[['b',0x6b4a2f,0,0,0,b.vert?.1:.66,1,b.vert?.66:.1],['b',0x59636b,0,.2,0,b.vert?.12:.68,.08,b.vert?.68:.12]],0,.55);
 if(armed(b)&&(b.w!='bow'||b.t=='mortar')){b.head=new THREE.Group();b.head.position.set(0,b.t=='mortar'?.75:.98,0);g.add(b.head);const h=b.t=='mortar'?'mortar':b.w;mk(b.head,'H'+h,HEAD[h],0,0,b.t=='mortar'?0:.3)}
 if(b.t=='farm'){b.crop=mk(g,'crop0',cropP(0x8fbf45));b.crop.visible=false}
 if(b.t=='pen'){b.an=[];for(let i=0;i<4;i++){const pig=i%2,q=mk(g,'an'+pig,pig?[['b',0xe0a09a,0,.18,0,.2,.2,.32],['b',0xe0a09a,0,.24,.2,.15,.15,.12]]:[['b',0xf3ead6,0,.15,0,.14,.16,.2],['b',0xf3ead6,0,.27,.09,.09,.12,.09],['b',0xd9623b,0,.35,.09,.04,.06,.08]],rnd(-.25,.25),.05,rnd(-.25,.25));q.rotation.y=rnd(0,6);b.an.push(q)}}
 if(b.t=='depot'){b.crates=[];for(let i=0;i<4;i++)b.crates.push(mk(g,'cr'+i%2,[['b',i%2?0x8d8e88:0xa0754a,0,0,0,.36,.3,.34]],-.22+(i%2)*.44,.3,-.2+(i>>1)*.42))}}
/* battered buildings: parts sag, darken and fall off. d = 1 below two thirds, 2 below a third */
function batter(p,d){const o=[];p.forEach((q,i)=>{const r=(i*7919+13)%97/97,c=new THREE.Color(q[1]).lerp(new THREE.Color(0x2a2420),(r*.35+.12)*d),big=q[5]>.6&&(q[6]===undefined?q[5]:q[6])>.3;if(d>1&&!big&&r<.3)return;const n=[...q];n[1]=c.getHex();if(!big){n[8]=(q[8]||0)+(r-.5)*.3*d;n[10]=(q[10]||0)+(.5-r)*.4*d}else if(d>1)n[10]=(q[10]||0)+.05;o.push(n)});
 for(let i=0;i<d*3;i++){const a=i*2.4+1;o.push(['b',i%2?0x3a2c20:0x5a5048,Math.cos(a)*.55,.06,Math.sin(a)*.55,.24,.1,.13,0,a])}return o}
function wear(b,d){b.wd=d;const[k,p]=bparts(b);b.m.geometry=d?bake('B'+k+'~'+d,batter(p,d)):bake('B'+k,p)}
const cropP=c=>{const p=[];for(const x of[-.28,0,.28])for(const z of[-.28,0,.28])p.push(['c',c,x,.35,z,.1,.6,.1]);return p};
