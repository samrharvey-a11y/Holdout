/* ================= Solo world: the cure machine, and how it ends =================
   It only works at night, and every night it works a horde comes from every side. Keep it powered and fed until it's had five nights' worth.
   gs.w.cp = nights done so far, out of 5. cn = the last night it called a horde, ct = where that night's work ends. done = the day it finished. wt = seconds until the end screen */
const CURE={nights:5,/* seconds it has to run for each night. A whole night is 62, so there's room for a short stop */run:46,/* seconds for each serum */sip:2,/* how big each night's horde is, next to an ordinary one */size:[1.25,1.35,1.45,1.55,1.7],/* and the most that can come */most:180,/* seconds for all of them to arrive */rush:36,battery:30,near:9};
const DONE1='Done for tonight',cureB=()=>blds.find(b=>b.t=='cure'&&!b.con),cureN=()=>Math.min(CURE.nights,Math.floor((gs.w.cp||0)+1e-6)+1);
function brew(b,dt){const w=gs.w,was=Math.floor(w.cp||0);if(!b.pw)b.bat-=dt;
 /* whoever is already here tonight counts towards it, and more come to make it up */if(w.cn!=day){w.cn=day;/* one night's work a night, and no more */w.ct=Math.min(CURE.nights,(w.cp||0)+1);const n=hordeB()*CURE.size[cureN()-1],l=w.q.length+zs.filter(z=>!z.dead&&z.goal=='fire').length;wave(n*Math.max(0,1-l/sizeS(n,CURE.most)),'cure');if(VOLN())say(`${folkN(VOLN())} came to help you hold the fire tonight.`,7)}
 if((b.m2=(b.m2||0)+dt/CURE.sip)>=1){b.m2=0;b.inq.serum--}
 w.cp=Math.min(w.ct,(w.cp||0)+dt/CURE.run);const n=Math.floor(w.cp+1e-6);if(n<=was)return;if(n>=CURE.nights)return cureDone(b);
 snd('up');say(`That's ${n} of ${CURE.nights} nights' work done on the cure. ${n==CURE.nights-1?'One more, and it will be the worst.':'The dead can smell it, so more will come each time.'}`,9)}
/* twice a second: top up the battery, and speak up if it stops in the middle of the night */
function cureTick(){const w=gs.w,b=cureB();if(!b||w.done)return;if(b.pw)b.bat=CURE.battery;const stop=night&&w.cn==day&&b.idle&&b.idle!=DONE1;if(stop&&!b.stop){snd('bad');say('The cure machine has stopped! '+(b.off?'It\'s turned off.':b.idle+'.'),7)}b.stop=stop?1:0}
function cureDone(b){const w=gs.w;w.cp=CURE.nights;w.done=day;w.wt=5;w.q=[];w.fight=0;w.h=0;won=true;mist(b.x+.5,b.z+.5);snd('up');say('It worked! The cure is in the air.',8);for(const z of[...zs])if(curable(z))cured(z);else if(!z.dead){z.dead=2;puff(z.x,z.z,ZK[z.k].s*.6)}}
function cureEnd(){const w=gs.w,c=w.cured||0;end(true,'The cure',`On day ${w.done} the mist rolled out over the fields, and people woke up in them. You brought ${folkN(c)} back.${kills?` The ${kills} you killed along the way were people too, once.`:' You never killed a single one.'} It will take a while to reach everybody, so there are still some out there, but far fewer. This is your world now.`);save()}
/* losing it costs you the night you were part way through */
function cureLost(){const w=gs.w;if(w.done)return;w.cp=Math.floor(w.cp||0);snd('bad');say(`The cure machine was destroyed. ${w.cp?`You kept the notes from ${plural(w.cp,'night')}, so`:'But'} you can build another.`,9)}
/* the mist spreading out. Everyone sees it */
let mistO=null;function mist(x,z){relay('mist',x,z);if(mistO)S.remove(mistO.o);const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,12),bm(0x7ff0c4,.4));o.position.set(x,.3,z);S.add(o);mistO={o,l:0}}
/* ---- the people you cured, back to help. They stand in a ring round the fire and shoot whatever comes near ---- */
const VOLN=()=>solo()&&has('volun')&&night&&gs.w.cn==day&&!gs.w.done?Math.min(10,2+Math.ceil((gs.w.cured||0)/3)):0,volAt=(i,n)=>{const a=i*6.283/n+.3;return{x:HX+Math.cos(a)*3.4,z:HZ+Math.sin(a)*3.4,a}},VOLS=[];let volT=0;
function volShoot(dt){const n=VOLN();if(!n||(volT-=dt)>0)return;volT=1.5/n;volShoot.i=((volShoot.i|0)+1)%n;const v=volAt(volShoot.i,n),z=nearest(zs,v,9,q=>!q.dead);if(!z)return;snd('arrow');fire(v.x,.9,v.z,()=>[z.x,z.z],Math.max(.06,dist(z,v)*.022),mA,0,()=>hurtZ(z,30))}
function drawCure(dt){if(mistO){const m=mistO;m.l+=dt;m.o.scale.set(m.l*7+1,Math.min(3,m.l*2+.5),m.l*7+1);m.o.material.opacity=Math.max(0,.4*(1-m.l/4.5));if(m.l>4.5){S.remove(m.o);m.o.material.dispose();m.o.geometry.dispose();mistO=null}}
 const n=VOLN();while(VOLS.length>n)S.remove(VOLS.pop().g);while(VOLS.length<n){const o=person([0x5f7fa0,0xa0645a,0x6f8a55,0xb08a4a][VOLS.length%4],HX,HZ);setTool(o,'bow');VOLS.push(o)}
 VOLS.forEach((o,i)=>{const v=volAt(i,n),z=nearest(zs,v,9,q=>!q.dead);o.g.position.set(v.x,0,v.z);o.g.rotation.y=z?Math.atan2(z.x-v.x,z.z-v.z):Math.PI/2-v.a;o.A.rotation.x=z?-1.4:-.2})}
