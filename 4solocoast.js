/* ================= Solo world: the coast =================
   gs.w.o = which way the sea is. log = you've been to the hospital ship. hl = the day each shipwreck was last searched, by where it is */
const COAST={at:50,/* squares of sand before the water */sand:10,/* nights before a wreck has something new */again:3,/* most of the drowned after you at once */most:6,
 /* what a wreck holds, by age */haul:[{wood:30,scrap:15,food:10},{plank:15,gear:5,food:10},{gear:8,steel:5,oil:10,food:12},{steel:8,copper:12,circuit:4,food:12},{steel:10,circuit:8,serum:3,food:15},{circuit:10,serum:6,food:20}]};
/* how far past the start of the sand this is. The sea starts at COAST.sand */
const shoreD=(X,Z,w)=>{const c=Math.cos(w.o),s=Math.sin(w.o),q=Z*c-X*s;return X*c+Z*s-COAST.at-Math.sin(q*.06+w.b)*4-Math.sin(q*.19+w.b*2)*1.2};
const seaAt=(x,z)=>inb(x,z)&&wat[idx(x,z)]==1&&hillAt(x,z,5),seaNear=(x,z)=>{let n=0;disc(x,z,4.3,(X,Z)=>{if(seaAt(X,Z))n++});return n};
/* like the other lands, a world from before there was one gets it where nobody has looked. Landmarks nobody has found make way */
function makeCoast(){const w=gs.w;if(w.o!=null)return;w.o=Math.round((w.a+1.25)*100)/100;landMap();
 for(const q of[...zones])if(!q.seen&&shoreD(q.x-C,q.z-C,w)>-6){for(const z of zs)if(z.hz1===q)z.dead=2;S.remove(q.g);zones.splice(zones.indexOf(q),1);for(let x=q.x-5;x<q.x+6;x++)for(let z=q.z-5;z<q.z+6;z++){const n=inb(x,z)&&nat[idx(x,z)];if(n&&n.rich&&!seen[idx(x,z)])rmNat(n)}}sweep();
 putZones(w.o,5,'hosp',1,70);putZones(w.o,5,'ship',4,70);
 for(let i=0;i<N*N;i++){const x=i%N,z=i/N|0;if(hillA[i]!=5||seen[i]||G[i]||blds.some(b=>hyp(b.x-x,b.z-z)<3)||zones.some(q=>hyp(q.x-x,q.z-z)<5.5))continue;if(nat[i]&&(!nat[i].rich||shoreD(x-C,z-C,w)>COAST.sand))rmNat(nat[i]);wat[i]=shoreD(x-C,z-C,w)>COAST.sand?1:0}
 /* the ships are solid */for(const q of zones)if(q.k=='hosp'||q.k=='ship')for(let x=q.x-3;x<q.x+3;x++)for(let z=q.z-1;z<q.z+1;z++){const i=idx(x,z);if(!seen[i]){if(nat[i])rmNat(nat[i]);wat[i]=3}}
 for(const z of zs)if(z.hz1&&hard(idx(z.x|0,z.z|0)))[z.x,z.z]=dry(z.x,z.z);
 /* a marker that pointed at something now gone */if(gs.at&&!zones.some(q=>q.x==gs.at.x&&q.z==gs.at.z)){const l=gs.at.l,k={'Marsh ':'tar','Dead city ':'city','Frozen lab ':'icelab'}[l];if(k){gs.at=null;toZone(k,l)}}}
const toShip=()=>{if(!gs.w.log&&!has('cure'))toZone('hosp','Hospital ship ')},shipKey=q=>q.x+','+q.z,shipReady=q=>q.k=='ship'?day>=((gs.w.hl||{})[shipKey(q)]??-9)+COAST.again:q.k=='hosp'&&!gs.w.log;
/* every half second: searching ships, and what comes out of the sea after dark */
function coastS(){for(const q of zones)if((q.k=='ship'||q.k=='hosp')&&shipReady(q)&&bodies().some(p=>dist(p,q)<4.7)&&!foes(q.x,q.z,8)){snd('up');
  if(q.k=='hosp'){gs.w.log=1;res.serum+=10;say('The hospital ship. They were so close. Its log has the plans for a cure machine, and there are 10 serum left in the fridge.',10);continue}
  const h=COAST.haul[age()];for(const k in h)res[k]+=h[k];(gs.w.hl=gs.w.hl||{})[shipKey(q)]=day;say(`You searched the wreck and found ${cost(h)}. The tide will bring more in ${COAST.again} days.`,8)}
 if(!night)return;for(const p of bodies()){if(!hillAt(p.x|0,p.z|0,5)||p.out>0)continue;if(!p.wet){p.wet=1;tell(p,'Something is moving in the water. The drowned come ashore at night, so don\'t stay on the beach.',7)}
  if(rand()>.12||zs.filter(z=>z.sea&&dist(z,p)<20).length>=COAST.most)continue;for(let i=0;i<12;i++){const a=rnd(0,6.28),d=rnd(6,11),x=p.x+Math.cos(a)*d|0,z=p.z+Math.sin(a)*d|0;if(!seaAt(x,z))continue;const[X,Z]=dry(x,z);if(hard(idx(X|0,Z|0)))continue;addZ('drown',X,Z,{goal:'guard',hx:p.x,hz:p.z,sea:1,mad:9});puff(X,Z,.4);snd('groan');break}}}
/* by morning they've gone back under */
const tideOut=()=>{for(const z of zs)if(z.sea&&bodies().every(p=>dist(p,z)>7))z.dead=2;for(const p of bodies())p.wet=0};
