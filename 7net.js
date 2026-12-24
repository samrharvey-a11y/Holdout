/* ================= playing with a friend =================
   The host runs the whole game. The guest sends where they walk and what they tap, and draws what the host sends back.
   PeerJS introduces the two devices, then they talk directly. */
const BUILD='@BUILD@';
/* everything a player can change. The guest's go to the host, which checks them */
const CMD={
 build(t,x,z){if(!Number.isInteger(x)||!Number.isInteger(z)||t!='remove'&&(!Object.hasOwn(B,t)||B[t].need&&!has(B[t].need)))return'';return place(t,x,z)},
 job(p,s,v){if(ppl.includes(p)&&(s=='d'||s=='n')&&Object.hasOwn(JOBS,v)&&JOBS[v].s.includes(s)&&(!JOBS[v].need||has(JOBS[v].need))){p[s+'j']=v;look(p)}},
 focus(p,v){if(ppl.includes(p)&&['auto','wood','stone','ore','fuel'].includes(v)){p.focus=v;p.job2=null}},
 deal(b,i){const[f,t]=DEALS[i];if(blds.includes(b)&&b.t=='trader'&&ready(b)&&b.deals>0&&can(f)){pay(f);pay(t,-1);b.deals--;snd('build')}},
 order(q){if(zones.includes(q)&&q.hp>0&&!q.dead)order=order===q?null:q},
 dusk(){if(!night&&time<T.day-T.dusk)time=T.day-T.dusk-.01},
 suggest,research,gear:gearUp,ring:ringDo};
function cmd(n,...a){if(net.role!='guest')return CMD[n](...a);send({c:n,a:a.map(o=>o&&o.nid?{r:o.nid}:o)});net.fresh=performance.now()+800;return 1}
const send=m=>{if(net.conn&&net.conn.open)net.conn.send(JSON.stringify(m))};
/* text from the other device ends up in the page, so take out anything that could be HTML */
const parse=s=>JSON.parse(s,(k,v)=>typeof v=='string'?v.replace(/[<>"`&]/g,''):v);

/* ---- host: send only what changed since last time ---- */
const KEYS={b:['t','x','z','hp','hurt','lv','gr','w','tr','store','n','care','deals','con','vert','post','aim','kick','m2','hot','shake','give'],
 p:['name','trait','dj','nj','sk','hp','focus','patient','down','x','z','ry','mv','act','want','up','bx','bz','sw','bag','clv'],
 z:['k','x','z','ry','hp','max','goal','mv','sw','hit'],q:['c','x','z','ry','mv','hp','act','sw','out','bag','gear','tp'],
 a:['k','x','z','r','hp','seen','dead','hit'],l:['x','z','s']},REFS=['op','by','bed','mount'];
const str=v=>JSON.stringify(v===undefined?null:v,(k,x)=>typeof x=='number'?Math.round(x*100)/100:x);
function changes(old,cur){const d={};let any=false;for(const k in cur){const s=str(cur[k]);if((old[k]||'null')!==s){old[k]=s;d[k]=JSON.parse(s);any=true}}return any&&d}
function snap(){const full=net.full,m={};if(full){net.full=false;net.sent={g:{}};for(const k in KEYS)net.sent[k]=new Map();m.full=1;m.me=net.mate.nid=net.mate.nid||++nids;net.seen=[];for(let i=0;i<N*N;i++)if(seen[i])net.seen.push(i);net.nat=nat.filter(Boolean).map(n=>[n.x,n.z,n.k,n.n,n.rich])}
 m.g=changes(net.sent.g,{day,time,night,camp,over,won,kills,hungry,wx,sides,rs,res,tech:[...tech],hp:HQ.hp,ev:event&&{k:event.k,x:event.x,z:event.z},order:order&&(order.nid=order.nid||++nids),end:over?[$('eh').textContent,$('et').textContent]:null});
 const L={b:blds,p:ppl,z:zs.filter(z=>!z.dead&&seen[idx(clamp(z.x|0,0,N-1),clamp(z.z|0,0,N-1))]),q:pls,a:zones,l:piles};
 for(const k in L){const old=net.sent[k],live=new Set(),ch=[];for(const o of L[k]){const id=o.nid=o.nid||++nids;live.add(id);if(!old.has(id))old.set(id,{});const cur={};for(const f of KEYS[k])cur[f]=o[f];for(const f of REFS)if(o[f])cur[f]=o[f].nid=o[f].nid||++nids;else cur[f]=null;const d=changes(old.get(id),cur);if(d)ch.push([id,d])}
  const gone=[...old.keys()].filter(id=>!live.has(id));for(const id of gone)old.delete(id);if(ch.length)m[k]=ch;if(gone.length)m[k+'x']=gone}
 for(const k of['nat','seen','ev'])if(net[k].length){m[k]=net[k];net[k]=[]}send(m)}
function addMate(){const q=newPl(0x4f8fd9,C+1);if(mate){q.gear=mate.gear;q.bag=mate.bag;q.hp=mate.hp||40}q.remote=1;q.rmv=0;pls.push(q);net.mate=q;net.full=true;net.ev=[]}
function dropMate(){const q=net.mate;net.on=false;net.conn=null;if(!q)return;mate={gear:q.gear,bag:q.bag,hp:q.hp};S.remove(q.g);pls=pls.filter(p=>p!==q);net.mate=null;net.nat=[];net.seen=[];net.ev=[]}
function fromGuest(s){if(s.length>2000||!net.mate)return;let m;try{m=parse(s)}catch(e){return}if(!m)return;const q=net.mate;
 if(Array.isArray(m.m)&&m.m.every(Number.isFinite)){const[x,z,ry,mv,tp]=m.m;net.last=performance.now();if(tp==q.tp&&!(q.out>0)){q.x=clamp(x,.4,N-.4);q.z=clamp(z,.4,N-.4);q.rmv=mv;if(mv)q.ry=ry}}
 if(!over&&Array.isArray(m.a)&&Object.hasOwn(CMD,m.c)){const all=[HQ,...blds,...ppl,...zones];try{asPl(q,()=>CMD[m.c](...m.a.map(v=>v&&v.r?all.find(o=>o.nid==v.r):v)))}catch(e){console.warn('Ignored a bad message',e)}}}

/* ---- guest: copy the host's world ---- */
let ids=new Map();
const FX={say:note,snd,pop,puff,shot:(x,y,z,a,b,l,m,arc,len)=>fire(x,y,z,()=>[a,b],l,MATS[m]||mA,arc,()=>{},len)};
const MAKE={b:d=>addB(d.t,d.x,d.z,d),p:d=>recruit(d.name,d.trait),z:d=>{const z=Object.assign(zombieMesh(d.k,d.x,d.z),{ph:rnd(0,6)});zs.push(z);return z},q:d=>{const q=newPl(d.c,d.x);pls.push(q);return q},a:d=>{addZone(d);return d},l:d=>{addPile(d.x,d.z,d.s);return piles[piles.length-1]}};
const LIST={b:()=>blds,p:()=>ppl,z:()=>zs,q:()=>pls,a:()=>zones,l:()=>piles};
function fromHost(m){net.last=performance.now();
 if(m.full){blank();S.remove(P.g);pls=[];ids=new Map([[1,HQ]]);net.role='guest';net.on=true;net.me=m.me;document.body.classList.add('guest');god=false}
 for(const[x,z,k,n,rich]of m.nat||[])if(z===undefined){if(nat[x])rmNat(nat[x])}else addNat(x,z,k,n,rich);
 for(const i of m.seen||[]){seen[i]=1;seenDirty=1;if(nat[i])nat[i].g.visible=true}
 const g=m.g||{},had=over;if(g.tech){tech=new Set(g.tech);for(const b of blds)if(['wall','gate','shelter','clinic'].includes(b.t))bmesh(b)}
 ({day=day,time=time,night=night,camp=camp,over=over,won=won,kills=kills,hungry=hungry,wx=wx,sides=sides,res=res}=g);if('rs'in g)rs=g.rs;if('hp'in g)HQ.hp=g.hp;if(g.camp||m.full){HQ.max=CAMP[camp].hp;campMesh()}
 if('ev'in g)g.ev?newEvent(g.ev):clearEvent();
 for(const k in LIST){for(const id of m[k+'x']||[]){const o=ids.get(id),l=LIST[k]();ids.delete(id);if(!o)continue;if(k=='b')rmB(o);else{S.remove(o.g);l.splice(l.indexOf(o),1)}}
  for(const[id,d]of m[k]||[]){let o=ids.get(id);const isNew=!o;if(isNew){o=MAKE[k]({...d});o.nid=id;ids.set(id,o);if(id==net.me){P=o;inp=o.inp}}
   const was=[o.w,o.lv,o.vert]+'',jump=isNew||o!==P||'tp'in d;for(const f in d){if(REFS.includes(f))continue;if((f=='x'||f=='z')&&k!='b'&&k!='a'&&k!='l'){if(o===P?jump:isNew)o[f]=d[f];o['n'+f]=d[f]}else if(!(o===P&&(f=='mv'||f=='ry'&&P.mv)))o[f]=d[f]}
   if(o===P&&'tp'in d){P.x=P.nx;P.z=P.nz}
   if(k=='b'&&(isNew||was!=[o.w,o.lv,o.vert]+''))bmesh(o);
   if(k=='p'&&'clv'in d){if(o.cm)o.g.remove(o.cm);o.cm=d.clv?mk(o.g,'cart'+d.clv,CART[d.clv],0,0,1.05):null}
   if(k=='a'){o.g.visible=!!o.seen;if(o.dead&&o.m)o.m.visible=false}if(k=='q')o.g.visible=!(o.out>0)}}
 for(const k of['b','p','q'])for(const[id,d]of m[k]||[])for(const f of REFS)if(f in d)ids.get(id)[f]=ids.get(d[f])||null;
 if('order'in g)order=ids.get(g.order)||null;gear=P.gear;for(const p of ppl)look(p);
 for(const[f,...a]of m.ev||[])if(Object.hasOwn(FX,f))FX[f](...a);
 if(over&&g.end){$('eh').textContent=g.end[0];$('et').textContent=g.end[1];open_('pEnd')}else if(m.full||had&&!over)open_(null);
 if(panel=='sheet'&&performance.now()<net.fresh)render()}
function guestStep(dt){tt+=dt;P.mv=0;if(!over&&!(P.out>0))walk(dt);const k=Math.min(1,dt*12);for(const o of[...zs,...ppl,...pls])if(o!==P&&o.nx!=null){o.x+=(o.nx-o.x)*k;o.z+=(o.nz-o.z)*k}stepShots(dt)}
/* ten times a second. If the line is clogged, wait: the next message carries everything that changed */
function netTick(){const t=performance.now();if(!net.on||t-(net.at||0)<95)return;const c=net.conn&&net.conn.dataChannel;if(!c||c.bufferedAmount>2e5)return;net.at=t;
 if(net.role=='guest')send({m:[P.x,P.z,P.ry||0,P.mv,P.tp]});else{if(t-net.last>1000)net.mate.rmv=0;snap()}}

/* ---- finding each other ---- */
const status=t=>{net.msg=t;$('jmsg').textContent=t;if(panel=='sheet'&&(view.k=='friend'||view.k=='lost'))render()};
const roomCode=()=>[...crypto.getRandomValues(new Uint32Array(6))].map(n=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[n%24]).join('');
/* lets a friend whose connection dropped take their own place back */
const myKey=roomCode()+roomCode();
const WHY={'peer-unavailable':'No camp has that code. Check it, and that your friend\'s game is still open.','browser-incompatible':'This browser can\'t play with friends. Try Chrome, Edge, Firefox or Safari.'};
const why=e=>WHY[e.type]||'Couldn\'t reach the service that connects you. Check your internet and try again.';
function closePeer(){const p=net.peer;net.peer=null;clearTimeout(net.wait);if(p)p.destroy()}
function hostGame(){closePeer();net.role='host';net.code='';status('Getting a code...');const code=roomCode(),pr=net.peer=new Peer('holdout-'+code,window.peerOpts);
 pr.on('open',()=>{if(net.peer!==pr)return;net.code=code;if(!net.on)status('Waiting for your friend to join...')});
 pr.on('error',e=>{if(net.peer!==pr)return;if(e.type=='unavailable-id')return hostGame();if(!net.code){closePeer();net.role=null;status(why(e))}});
 pr.on('disconnected',()=>setTimeout(()=>{if(net.peer===pr&&!pr.destroyed)pr.reconnect()},3000));
 pr.on('connection',c=>c.on('open',()=>{const d=c.metadata||{},no=net.peer!==pr?'closed':d.build!=BUILD?'build':net.on&&d.key!=net.key?'full':'';if(no){c.send(JSON.stringify({no}));setTimeout(()=>c.close(),1000);return}
  if(net.on){const o=net.conn;dropMate();o.close()}
  net.conn=c;net.key=d.key;net.on=true;net.last=performance.now();addMate();c.on('data',s=>{if(net.conn===c&&typeof s=='string')fromGuest(s)});c.on('close',()=>{if(net.conn!==c)return;dropMate();say('Your friend has left.',5);status('Your friend left. They can use the same code to come back.')});say('Your friend has joined.',5);status('Your friend is here.')}))}
function join(code){code=code.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!=6)return status('A room code is 6 letters.');closePeer();net.code=code;status('Joining...');const pr=net.peer=new Peer('holdout-g-'+myKey+roomCode(),window.peerOpts);
 const fail=t=>{if(net.peer!==pr)return;closePeer();net.conn=null;net.on=false;status(t);if(net.role=='guest')sheet({k:'lost'})};
 net.wait=setTimeout(()=>fail('Found no way to connect you. A strict home or mobile network can block it, so try another one.'),25000);
 pr.on('error',e=>{if(!net.on)fail(why(e))});
 pr.on('open',()=>{const c=net.conn=pr.connect('holdout-'+code,{reliable:true,metadata:{build:BUILD,key:myKey}});
  c.on('data',s=>{if(net.peer!==pr||typeof s!='string')return;const m=parse(s);if(m.no)return fail({build:'You have different versions of the game. Use the same file as your friend.',full:'Someone else is already playing in that camp.'}[m.no]||'That camp is closed.');clearTimeout(net.wait);fromHost(m)});
  c.on('close',()=>fail('The connection to your friend\'s game has gone.'))})}
function netDo(a){if(a=='open')return sheet({k:'friend'});if(a=='host')return hostGame();if(a=='again')return join(net.code);if(a=='leave')return location.reload();
 if(a=='stop'){const c=net.conn;dropMate();if(c)c.close();closePeer();net.role=null;net.code='';net.msg='';render()}}
$('bJoin').onclick=()=>join($('jcode').value);$('jcode').onkeydown=e=>{if(e.key=='Enter')$('bJoin').click()};
addEventListener('pagehide',closePeer);
