/* ================= fighting by hand =================
   You hit whatever is close by yourself. On top of that you can hold to charge a swing, and dodge.
   Zombies rear back before they hit, so there's something to react to. Big ones slam the ground around them. */
const FT={roll:.28,rollV:10,safe:.4,rollCD:.9,chg:.7,swingCD:1,/* a full swing: damage over an ordinary hit, how many take all of it (the rest take half), and the stun */swing:1.8,most:3,stun:.4,open:2.2,hurt:1.8,/* just being touched: the share of a zombie's hit it does, and how often */touch:.25,every:.8,wind:{wolf:.35,run:.5},big:.95};
const bigZ=z=>z.k=='brute'||!!ZK[z.k].b,slamR=z=>1.5+ZK[z.k].s*.35,windOf=z=>bigZ(z)?FT.big:FT.wind[z.k]||.6;
/* ---- zombies: tell = 1 rearing back, 2 about to slam, 3 stunned. The time spent rearing back comes off the wait after, so they hit as often as ever ---- */
/* any zombie that reaches someone hurts them at once, before it has even reared back. Not while it's stunned, or they're dodging. Wolves bite and run instead */
function touch(z,vict,r){if(z.k=='wolf'||z.k=='bloat'||z.st>0||tt<(z.tc||0))return;const p=nearest(vict,z,r);if(!p||tt<(p.safe||0))return;z.tc=tt+FT.every;hurtP(p,z.dmg*FT.touch*(p.pl?FT.hurt:1))}
function rear(z,v){z.tell=bigZ(z)?2:1;z.wu=windOf(z)+Math.max(-.05,z.cd);z.vt=v}
/* true while it's busy, so it does nothing else */
function winding(z,vict,dt){if(z.st>0){z.st-=dt;z.tell=z.st>0?3:0;return true}if(!(z.wu>0))return false;if((z.wu-=dt)>0)return true;
 const big=z.tell==2,R=big?slamR(z):1.6+ZK[z.k].s*.12;const late=z.wu;z.tell=0;z.wu=0;z.sw=.25;z.cd=Math.max(.1,(z.k=='wolf'?.8:1)-windOf(z)+late);if(big){snd('wall');sweep1(z.x,z.z,0,R,2)}
 for(const p of vict)if((p===z.vt||big&&p.pl)&&dist(p,z)<R){if(tt<(p.safe||0)){if(!(tt<(p.open||0)))pop('Dodged! Swing now',p.x,p.z);p.open=tt+FT.open}else{hurtP(p,z.dmg*(p.pl?FT.hurt:1));if(!p.pl&&has('thorns')&&soldier(p))hurtZ(z,18+day)}}/* wolves bite, dash off to one side, then come round again */if(z.k=='wolf'){z.away=tt+rnd(1.3,2.1);z.ra=z.ry+3.14+rnd(-.9,.9)}z.vt=null;return true}
/* ---- you ---- */
/* the arc of a swing, or the ring of a slam (k = 2) */
let jolt=null;const noShake=matchMedia('(prefers-reduced-motion:reduce)').matches;
function sweep1(x,z,ry,R,k){relay('sweep1',x,z,ry,R,k);const full=k==2,o=new THREE.Mesh(new THREE.RingGeometry(R*(full?.2:.45),R,24,1,full?0:-1.92,full?6.283:3.84),bm(full?0xe2604a:k<1?0xf3ead6:0xffc27a,.6));o.material.side=THREE.DoubleSide;o.rotation.set(-Math.PI/2,0,full?0:ry-Math.PI/2);o.position.set(x,full?.1:.7,z);S.add(o);boom.push({o,l:.3,r:1,own:1});if(!noShake&&k>=1)jolt={x,z,r:full?6:1,t:.18}}
function dodgeDo(){if(P.out>0||P.horde||P.mount||tt<(P.dcd||0))return;P.dcd=tt+FT.rollCD;P.safe=tt+FT.safe;P.ch=null;snd('swing');return 1}
/* on = start charging. Letting go swings, and letting go early just stops */
function swingDo(on){if(on){if(P.out>0||P.horde||P.mount||tt<(P.hcd||0))return;P.ch=tt;return 1}if(P.ch==null)return;const k=tt<(P.open||0)?1:Math.min(1,(tt-P.ch)/FT.chg);P.ch=null;if(k<.35)return;P.open=0;P.hcd=tt+FT.swingCD;P.cd=.35;
 const w=solo()?wepStat(wepOf(P)):{far:0,shove:.35,cd:.45},R=2.3+w.far+.3*k,/* worth less than the small hits you give up against one enemy, so it's for groups, armour and breathing space */d=pDmg('weapon')*.45/w.cd*(1+(FT.swing-1)*k),t=nearest(zs,P,R+.4,q=>!q.dead);if(t)P.ry=Math.atan2(t.x-P.x,t.z-P.z);const ry=P.ry||0;P.sw=.25;snd('swing');sweep1(P.x,P.z,ry,R,k);let n=0;
 for(const z of[...zs].sort((a,b)=>dist(a,P)-dist(b,P))){const l=dist(z,P);if(z.dead||l>R+ZK[z.k].s*.2)continue;let a=Math.atan2(z.x-P.x,z.z-P.z)-ry;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>1.95&&l>.6)continue;n++;
  if(!ZK[z.k].b&&(z.k!='brute'||k==1)){z.st=FT.stun*k;z.wu=0;z.tell=3;if(z.k!='brute'){const s=(w.shove+.7)*k/(l||1);shoveZ(z,(z.x-P.x)*s,(z.z-P.z)*s)}}if(w.burn){z.burn=3;z.bd=w.burn}hurtZ(z,n>FT.most?d/2:d,null,1);leech(z,w);if(n==1)sparks(z,w)}
 for(const q of zones)if((q.k=='nest'||q.k=='den')&&!q.dead&&hyp(q.x-P.x,q.z-P.z)<3){n++;hurtSite(q,d)}if(n)snd('hit');if(n>2)pop(n+' hit!',P.x,P.z);return n}
/* ---- taps and keys on this screen. A friend's screen moves them at once, and the host decides what it hits ---- */
let fightOn=false;
/* at = where a mouse was double-clicked. Otherwise you roll the way you're walking, or away from the nearest one */
function dodge(at){if(!fightOn||P.mount||P.out>0||tt<(P.dcd||0))return;let x=inp.x,z=inp.z,l=hyp(x,z);if(l<.15&&at){x=at[0]-P.x;z=at[1]-P.z;l=hyp(x,z)}if(l<.15){const q=nearest(zs,P,6,q=>!q.dead),a=q?Math.atan2(P.x-q.x,P.z-q.z):(P.ry||0);x=Math.sin(a);z=Math.cos(a);l=1}P.ch=null;cmd('dodge');P.dcd=tt+FT.rollCD;P.rt=FT.roll;P.rx=x/l;P.rz=z/l}
function charge(on){if(on&&(!fightOn||P.mount||P.out>0||tt<(P.hcd||0))||!on&&P.ch==null)return;cmd('swing',on?1:0);if(net.role=='guest'){P.ch=on?tt:null;if(!on)P.hcd=tt+FT.swingCD}}
/* fingers on the screen, and which one is charging. With enemies near: hold still to charge, let go to swing, tap twice to dodge.
   One thumb can do it all, or walk with one and fight with the other */
/* which tree or rock is under a finger, if it's close enough to walk to */
function natAt(e){for(const h of[1.4,.9,.5,0]){const[x,z]=hitAt(e,h),n=inb(x,z)&&nat[idx(x,z)];if(n&&n.n>seamMin(n)&&hyp(x+.5-P.vx,z+.5-P.vz)<7)return idx(x,z)}return-1}
function digDo(i){P.dg=Number.isInteger(i)&&nat[i]?i:null;return 1}
let holdDig=null;/* [finger, square] */
function digEnd(){if(!holdDig)return;holdDig=null;cmd('dig',-1);kin()}
/* walk up to it, and stay there */
function digWalk(){if(!holdDig)return;const n=nat[holdDig[1]],d=downs.get(holdDig[0]);if(!n||!d||d.go||!fightOn)return digEnd();const x=n.x+.5-P.vx,z=n.z+.5-P.vz,l=hyp(x,z),k=l>1.3?1/l:0;inp.x=x*k;inp.z=z*k}
const downs=new Map();let holdId=null,tapT=0,tapAt=null,tapW=0;
function fDown(e){const t=performance.now(),d={x:e.clientX,y:e.clientY,t,go:0,mouse:e.pointerType=='mouse',n:natAt(e)};downs.set(e.pointerId,d);if(fightOn&&tapAt&&t-tapT<320&&hyp(e.clientX-tapAt[0],e.clientY-tapAt[1])<90){clearTimeout(tapW);tapAt=null;d.used=1;dodge(e.pointerType=='mouse'?hitAt(e).slice(2):null)}}
function fMove(e){const d=downs.get(e.pointerId);if(d&&holdId!=e.pointerId&&hyp(e.clientX-d.x,e.clientY-d.y)>12){d.go=1;if(holdDig&&holdDig[0]==e.pointerId)digEnd()}}
/* true if the fight has used this press, so it isn't a tap on the camp */
function fUp(e){const d=downs.get(e.pointerId),t=performance.now();downs.delete(e.pointerId);if(holdDig&&holdDig[0]==e.pointerId){digEnd();return true}if(holdId==e.pointerId){holdId=null;charge(0);return true}if(!d||d.used)return true;if(!fightOn||e.type!='pointerup'||d.go||t-d.t>250)return false;
 /* wait to see if it's a double tap. A single one still opens a building or person, but never the build ring */
 tapT=t;tapAt=[e.clientX,e.clientY];clearTimeout(tapW);tapW=setTimeout(()=>{tapAt=null;if(!panel&&!mode)pick(e,1)},320);return true}
function rolling(dt){if(!(P.rt>0))return false;P.rt-=dt;const x=clamp(P.x+P.rx*FT.rollV*dt,.4,N-.4),z=clamp(P.z+P.rz*FT.rollV*dt,.4,N-.4),b=blk(x|0,z|0);/* a roll is fast enough to jump into a wall, so stop short */if(hard(idx(x|0,z|0))||b&&b.t!='gate'&&b.t!='trap'||(x|0)!=(P.x|0)&&(z|0)!=(P.z|0)&&blk(x|0,P.z|0)&&blk(P.x|0,z|0)){P.rt=0;return false}P.x=x;P.z=z;P.ry=Math.atan2(P.rx,P.rz);P.mv=1;solid(P,.3,1);return true}
/* taps only mean fighting while there's something to fight */
function fightUI(){digWalk();const on=!panel&&!mode&&!ringOn&&!over&&!halted()&&!P.horde&&!(P.out>0)&&!P.mount&&(foes(P.x,P.z,9)||zones.some(q=>(q.k=='nest'||q.k=='den')&&q.seen&&!q.dead&&hyp(q.x-P.x,q.z-P.z)<4));if(fightOn&&!on){charge(0);holdId=null}fightOn=on;if(!on)return;
 if(!holdDig&&P.ch==null)for(const[id,d]of downs)if(!d.go&&!d.used&&performance.now()-d.t>200){if(d.n>=0&&nat[d.n]){d.used=1;holdDig=[id,d.n];cmd('dig',d.n);break}if(d.mouse)continue;charge(1);if(P.ch!=null)holdId=id;break}
 if(opts.tips&&opts.fs<2){opts.fs=2;keep();note(FIGHT(),10)}}
const FIGHT=()=>finger?'Hold still to charge a swing, then let go to hit everything in front of you. Hold a tree or rock to gather it instead. When one rears back, double tap to dodge.':'Hold the right mouse button or E to charge a swing, then let go. When one rears back, double-click or press Space to dodge.';
/* a mouse walks with the left button, so it swings with the right */
let swungT=0;$('c').addEventListener('mousedown',e=>{if(e.button==2&&fightOn){swungT=performance.now();charge(1)}});addEventListener('mouseup',e=>{if(e.button==2&&P.ch!=null){swungT=performance.now();charge(0)}});
addEventListener('keydown',e=>{if(!fightOn||/SELECT|INPUT/.test(e.target.tagName))return;if(e.key==' '){e.preventDefault();if(!e.repeat)dodge()}else if(e.key.toLowerCase()=='e'&&!e.repeat)charge(1)});
addEventListener('keyup',e=>{if(e.key.toLowerCase()=='e')charge(0);if(e.key==' '&&fightOn)e.preventDefault()});addEventListener('blur',()=>{charge(0);holdId=null;digEnd();downs.clear()});
/* what's drawn over the top: where a slam will land, who is about to hit, and how charged you are */
function fightDraw(dt){const ringP=(x,z,r,f,c,w)=>{ox.beginPath();for(let i=0;i<=28;i++){const a=i/28*6.283*f-1.57,[X,Y]=scr(x+Math.cos(a)*r,.08,z+Math.sin(a)*r);i?ox.lineTo(X,Y):ox.moveTo(X,Y)}if(w){ox.strokeStyle=c;ox.lineWidth=w;ox.stroke()}else{ox.fillStyle=c;ox.fill()}};
 for(const z of zs){z.tl=z.tell==2?(z.tl||0)+dt:0;if(z.tell==2&&z.g.visible){const R=slamR(z);ringP(z.x,z.z,R*Math.min(1,z.tl/FT.big),1,'#e2604a66');ringP(z.x,z.z,R,1,'#ff8a70',2.5)}}
 if(P.ch!=null){const k=Math.min(1,(tt-P.ch)/FT.chg);ringP(P.vx,P.vz,.75,k,k==1?'#ffc27a':'#f3ead6',k==1?6:4)}}
