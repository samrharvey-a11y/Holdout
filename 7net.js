/* ================= playing with friends =================
   The host runs the whole game. A guest sends where they walk and what they tap, and draws what the host sends back.
   PeerJS introduces the devices, then they talk directly. */
const BUILD='@BUILD@';
/* everything a player can change. A guest's go to the host, which checks them */
/* only one at a time */
function newMayor(p){gs.mh=0;for(const q of ppl)if(q!==p&&q.dj=='mayor'){q.dj='rest';look(q)}}
const CMD={
 build(t,x,z,mt){if(!Number.isInteger(x)||!Number.isInteger(z)||t!='remove'&&(!Object.hasOwn(B,t)||!fitsMode(t)||B[t].need&&!has(B[t].need)))return'';return place(t,x,z,WALLS[t]&&[0,1,2].includes(mt)?{mt}:undefined)},
 plan(k,x,z){return Number.isInteger(x)&&Number.isInteger(z)&&Object.hasOwn(PLAN,k)&&has('blueprint')?placePlan(k,x,z):''},
 /* tip one thing out of your bag */tip(k){const n=Object.hasOwn(P.bag,k)&&P.bag[k];if(!n||P.out>0)return;P.bag[k]=0;Object.assign(addPile(P.x,P.z,{[k]:n}),{bg:1,by:P});snd('tend')},
 job(p,s,v){if(ppl.includes(p)&&(s=='d'||s=='n')&&Object.hasOwn(JOBS,v)&&JOBS[v].s.includes(s)&&(!JOBS[v].need||has(JOBS[v].need))){if(v=='mayor')newMayor(p);else gs.mh=day;p[s+'j']=v;if(s=='n')p.one=null;look(p);twoJobs()}},
 cover,maybuild(on){gs.nb=on?0:1},/* a night off for anyone who's worn out and still down for both shifts */ease(){for(const p of ppl)if(both(p)&&tired(p)){p.nj='rest';p.one=null;look(p)}},
 /* how many gatherers stick to one resource. The rest stay balanced, and k = 'auto' puts everyone back to that */
 gather(k,n){const g=ppl.filter(p=>p.dj=='gatherer'),set=(l,v)=>{for(const p of l){p.focus=v;p.job2=null}};if(!FOCUS.gatherer.includes(k)||!Number.isInteger(n))return;if(k=='auto')return set(g,k);const of=v=>g.filter(p=>foc(p,'gatherer')==v),on=of(k);if(n>on.length)set(of('auto').slice(0,n-on.length),k);else set(on.slice(Math.max(0,n)),'auto')},
 focus(p,v){if(ppl.includes(p)&&[p.dj,p.nj].some(j=>(FOCUS[j]||[]).includes(v))){p.focus=v;p.job2=null}},
 deal(b,g,t){if(!Object.hasOwn(LOT,g)||!Object.hasOwn(LOT,t)||g==t)return;const f=price(g);if(blds.includes(b)&&b.t=='trader'&&ready(b)&&b.deals>0&&can(f)){pay(f);pay(swap(g,t),-1);b.deals--;glut[g]=(glut[g]||0)+1;snd('build')}},
 /* how many people do a job. Extra hands come from those resting, best suited first */
 /* whoever is free on the other shift goes first, then night owls, and only then does skill count */
 staff(s,j,n){if(s!='d'&&s!='n'||!Number.isInteger(n)||j=='rest'||!Object.hasOwn(JOBS,j)||!JOBS[j].s.includes(s)||JOBS[j].need&&!has(JOBS[j].need))return;const f=s+'j',o=s=='d'?'nj':'dj',fit=p=>(p.sk[j]||0)+(FIT[j]==p.trait?30:0)-(p[o]=='rest'?0:p.trait=='owl'?1e5:2e5),on=ppl.filter(p=>p[f]==j).sort((a,b)=>fit(a)-fit(b)),off=ppl.filter(p=>p[f]=='rest').sort((a,b)=>fit(b)-fit(a)),less=n<on.length;if(j=='mayor'){n=Math.min(n,1);gs.mh=0}else gs.mh=day;
  for(const p of less?on.slice(0,on.length-Math.max(0,n)):off.slice(0,n-on.length)){p[f]=less?'rest':j;if(s=='n')p.one=null;look(p)}twoJobs()},
 squad(i,o,a,b){if(!Number.isInteger(i)||!squads[i])return;const s={o,x:0,z:0,q:null,pl:null,t:null};if(o=='follow')s.pl=P;else if(o=='guard'){if(!Number.isFinite(a)||!Number.isFinite(b))return;s.x=clamp(a,1,N-1);s.z=clamp(b,1,N-1)}else if(o=='attack'){if(!zones.includes(a)||!(a.hp>0)||a.dead)return;s.q=a}else if(o!='patrol')return;squads[i]=s;snd('tend')},
 insquad(p,i){if(ppl.includes(p)&&Number.isInteger(i)&&squads[i])p.sq=i},
 bell(){if(bell){bell=0;say('Everyone can stand down.',4)}else if(cnt('bell')){bell=1;rung=1;snd('bell');say('The bell is ringing! Everyone to the defences.',6)}},
 dusk(){if(!night&&time<T.day-T.dusk)time=T.day-T.dusk-.01},
 role:setRole,noquest(){if(quest){questFail()}},
 choose,preset,pet:petDog,trek,redo,answer,rival:rivalDo,horde:hordeDo,side,exile(p){if(ppl.includes(p)&&bitten(p))exile(p)},
 ping(k,x,z){if(!Object.hasOwn(PING,k)||!Number.isFinite(x)||!Number.isFinite(z))return;relay('ping',k,x,z,P.name);addPing(k,x,z,P.name)},
 savepre:savePre,usepre:usePre,
 /* fill or empty a place where people work, from the Economy page */post(b,n){if(blds.includes(b)&&JOBAT[b.t]&&Number.isInteger(n)&&n>=0&&n<=fitsIn(b))sendTo(b,n)},
 belt:layBelt,turn:turnBelt,learn:learnS,hush,craft,suggest,research,gear:gearUp,ring:ringDo,dodge:dodgeDo,swing:swingDo,dig:digDo};
/* the horde player can't touch the camp */
const may=n=>!P.horde||['horde','side','ping'].includes(n);
function cmd(n,...a){if(!may(n))return'';if(net.role!='guest')return CMD[n](...a);send({c:n,a:a.map(o=>o&&o.nid?{r:o.nid}:o)});net.fresh=performance.now()+800;return 1}
const send=m=>{if(net.conn&&net.conn.open)net.conn.send(JSON.stringify(m))};
/* text from the other device ends up in the page, so take out anything that could be HTML */
const parse=s=>JSON.parse(s,(k,v)=>typeof v=='string'?v.replace(/[<>"`&]/g,''):v);

/* ---- host: send only what changed since last time ---- */
const KEYS={b:['t','x','z','hp','hurt','lv','gr','w','tr','store','n','care','deals','con','vert','post','fm','nw','dry','aim','kick','m2','hot','shake','give','dir','inq','out','pick','kp','fed','on','idle','use','fire','off','grid','held','hl','mt'],
 /* there can be hundreds of belts, so they send only this */belt:['t','x','z','hp','con','dir','two','it','from','cn'],
 p:['name','trait','dj','nj','sk','hp','focus','patient','down','x','z','ry','mv','act','want','up','bx','bz','sw','bag','clv','sq','mo','nick','pal','foe','bit','eyes','vip','fol','save','tir','no','mu','one','ld'],
 z:['k','x','z','ry','hp','max','goal','mv','sw','hit','nm','col','tell','kb','burn'],q:['c','name','x','z','ry','mv','hp','act','sw','out','bag','gear','tp','role','roleDay','horde','save'],
 a:['k','x','z','r','hp','seen','dead','hit'],l:['x','z','s']},REFS=['op','by','bed','mount'];
const str=v=>JSON.stringify(v===undefined?null:v,(k,x)=>typeof x=='number'?Math.round(x*100)/100:x);
/* the world as text, worked out once a tick and shared by every friend's message */
function pack(){const id=o=>o.nid=o.nid||++nids,row=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,str(v)]));
 const F={g:row({day,time,night,camp,over,won,kills,hungry,wx,sides,rs,res,hc,use,tech:[...tech],hp:HQ.hp,ev:event&&{k:event.k,x:event.x,z:event.z,hid:event.hid,sc:event.sc},et:event?event.t:0,bell,weary,glut,lev,land,nwx,chill,quest,gs,dg:dog?[dog.name,dog.x,dog.z,dog.ry||0,dog.mv,dog.zz]:null,squads:squads.map(s=>[s.o,s.x,s.z,s.q?id(s.q):0,s.pl?id(s.pl):0]),end:over?[$('eh').textContent,$('et').textContent]:null})};
 const L={b:blds,p:ppl,z:zs.filter(z=>!z.dead&&seen[idx(clamp(z.x|0,0,N-1),clamp(z.z|0,0,N-1))]),q:pls,a:zones,l:piles};
 for(const k in L)F[k]=new Map(L[k].map(o=>{const cur={};for(const f of KEYS[o.t=='belt'?'belt':k])cur[f]=o[f];for(const f of REFS)cur[f]=o[f]?id(o[f]):null;return[id(o),row(cur)]}));return F}
function changes(old,cur){const d={};let any=false;for(const k in cur)if((old[k]||'null')!==cur[k]){old[k]=cur[k];d[k]=JSON.parse(cur[k]);any=true}return any&&d}
function snap(l,F){const m={};if(l.full){l.full=false;l.sent={g:{}};for(const k in F)if(k!='g')l.sent[k]=new Map();m.full=1;m.me=l.q.nid;m.wat=wat.some(Boolean)?wat.join(''):'';l.seen=[];for(let i=0;i<N*N;i++)if(seen[i])l.seen.push(i);l.nat=nat.filter(Boolean).map(n=>[n.x,n.z,n.k,n.n,n.rich])}
 m.g=changes(l.sent.g,F.g);
 for(const k in F){if(k=='g')continue;const old=l.sent[k],ch=[];for(const[id,cur]of F[k]){if(!old.has(id))old.set(id,{});const d=changes(old.get(id),cur);if(d)ch.push([id,d])}
  const gone=[...old.keys()].filter(id=>!F[k].has(id));for(const id of gone)old.delete(id);if(ch.length)m[k]=ch;if(gone.length)m[k+'x']=gone}
 for(const k of['nat','seen','ev'])if(l[k].length){m[k]=l[k];l[k]=[]}l.conn.send(JSON.stringify(m))}
const friends=()=>pls.filter(p=>p.link).map(p=>p.name).join(', ');
/* give a friend a character: the first free colour, and whatever they had last time */
function seat(l){const i=PCOL.findIndex(c=>!pls.some(p=>p.c==c)),q=newPl(PCOL[i],HX+[0,1,-1,2][i%4]),had=mates[l.key]||mates.old;if(had){q.gear=Object.assign({bow:0},had.gear);q.role=had.role;q.roleDay=had.roleDay;q.bag=had.bag;q.hp=had.hp||40;if(had===mates.old)delete mates.old}
 q.name=l.name||'Player '+(i+1);q.remote=1;q.rmv=0;q.link=l;pls.push(q);Object.assign(l,{q,full:true,ev:[],nat:[],seen:[]})}
function drop(l){if(!net.links.includes(l))return;const q=l.q;mates[l.key]=ofPl(q);net.links=net.links.filter(x=>x!==l);net.on=net.links.length>0;pls=pls.filter(p=>p!==q);for(const s of squads)if(s.pl===q){s.o='patrol';s.pl=null}if(!bodies().length)P.horde=0;S.remove(q.g);l.conn.close()}
function fromGuest(l,s){if(s.length>2000||!net.links.includes(l))return;let m;try{m=parse(s)}catch(e){return}if(!m)return;const q=l.q;
 if(Array.isArray(m.m)&&m.m.every(Number.isFinite)){const[x,z,ry,mv,tp]=m.m;l.last=performance.now();if(tp==q.tp&&!(q.out>0)){q.x=clamp(x,.4,N-.4);q.z=clamp(z,.4,N-.4);q.rmv=mv;if(mv)q.ry=ry}}
 if(!over&&Array.isArray(m.a)&&Object.hasOwn(CMD,m.c)){const all=[HQ,...blds,...ppl,...zones];try{asPl(q,()=>may(m.c)&&CMD[m.c](...m.a.map(v=>v&&v.r?all.find(o=>o.nid==v.r):v)))}catch(e){console.warn('Ignored a bad message',e)}}}

/* ---- guest: copy the host's world ---- */
let ids=new Map();
const FX={ping:(...a)=>addPing(...a),say:note,snd,pop,puff,bolt1,jag,yell,sweep1,freed,mist,shot:(x,y,z,a,b,l,m,arc,len)=>fire(x,y,z,()=>[a,b],l,MATS[m]||mA,arc,()=>{},len)};
const MAKE={b:d=>addB(d.t,d.x,d.z,d),p:d=>recruit(d.name,d.trait),z:d=>{const z=Object.assign(zombieMesh(d.k,d.x,d.z,d.col),{ph:rnd(0,6)});zs.push(z);return z},q:d=>{const q=newPl(d.c,d.x);q.name=d.name;pls.push(q);return q},a:d=>{addZone(d);return d},l:d=>{addPile(d.x,d.z,d.s);return piles[piles.length-1]}};
const LIST={b:()=>blds,p:()=>ppl,z:()=>zs,q:()=>pls,a:()=>zones,l:()=>piles};
function fromHost(m){net.last=performance.now();
 if(m.full){{const g=m.g&&m.g.gs||{};blank(g.gm,g.size)};if(m.wat)wat=Uint8Array.from(m.wat,Number);waterMesh(wat);setTimeout(richMap);S.remove(P.g);pls=[];ids=new Map([[1,HQ]]);net.role='guest';net.on=true;net.me=m.me;document.body.classList.add('guest');god=false}
 for(const[x,z,k,n,rich]of m.nat||[])if(z===undefined){if(nat[x])rmNat(nat[x])}else if(nat[idx(x,z)]&&nat[idx(x,z)].k==k)nat[idx(x,z)].n=n;else addNat(x,z,k,n,rich);
 for(const i of m.seen||[]){seen[i]=1;seenDirty=1;if(nat[i]&&nat[i].g)nat[i].g.visible=true}
 const g=m.g||{},had=over;if(g.tech){tech=new Set(g.tech);for(const b of blds)if(['wall','gate','shelter','clinic','depot'].includes(b.t))bmesh(b)}
 ({day=day,time=time,night=night,camp=camp,over=over,won=won,kills=kills,hungry=hungry,wx=wx,sides=sides,res=res,bell=bell,weary=weary,glut=glut,lev=lev,land=land,nwx=nwx,chill=chill,rs=rs,hc=hc,use=use,gs=gs}=g);if(gs.w&&gs.w.fx&&(gs.w.fx!=HX||gs.w.fz!=HZ)){fireAt(gs.w.fx,gs.w.fz);richMap()}if(m.full)paintLand();if('tech'in g)beltV++;if('dg'in g){const d=g.dg;if(!d){if(dog)S.remove(dog.g);dog=null}else{if(!dog)getDog(d[0],d[1],d[2]);Object.assign(dog,{nx:d[1],nz:d[2],ry:d[3],mv:d[4],zz:d[5]})}}if('quest'in g)quest=g.quest;if('hp'in g)HQ.hp=g.hp;if(g.camp||m.full){HQ.max=CAMP[camp].hp;campMesh()}
 if('ev'in g)g.ev?newEvent(g.ev):clearEvent();if('et'in g&&event)event.t=g.et;
 for(const k in LIST){for(const id of m[k+'x']||[]){const o=ids.get(id),l=LIST[k]();ids.delete(id);if(!o)continue;if(k=='b')rmB(o);else{S.remove(o.g);l.splice(l.indexOf(o),1)}}
  for(const[id,d]of m[k]||[]){let o=ids.get(id);const isNew=!o;if(isNew){o=MAKE[k]({...d});o.nid=id;ids.set(id,o);if(id==net.me){P=o;inp=o.inp}}
   if(o.t=='belt'&&('cn'in d||d.it))o.p=0;if('dir'in d||'two'in d)beltV++;const was=[o.w,o.lv,o.vert]+'',jump=isNew||o!==P||'tp'in d;for(const f in d){if(REFS.includes(f))continue;if((f=='x'||f=='z')&&k!='b'&&k!='a'&&k!='l'){if(o===P?jump:isNew)o[f]=d[f];o['n'+f]=d[f]}else if(!(o===P&&(f=='mv'||f=='ry'&&P.mv)))o[f]=d[f]}
   if(o===P&&'tp'in d){P.x=P.nx;P.z=P.nz}
   if(k=='b'&&(isNew||was!=[o.w,o.lv,o.vert]+''))bmesh(o);
   if(k=='p'&&'clv'in d){if(o.cm)o.g.remove(o.cm);o.cm=d.clv?cartMesh(o.g,d.clv):null}
   if(k=='a'){o.g.visible=!!o.seen;if(o.m)o.m.visible=!o.dead}}}
 for(const k of['b','p','q'])for(const[id,d]of m[k]||[])for(const f of REFS)if(f in d)ids.get(id)[f]=ids.get(d[f])||null;
 if(g.squads)squads=g.squads.map(([o,x,z,q,pl])=>({o,x,z,q:ids.get(q)||null,pl:ids.get(pl)||null}));gear=P.gear;for(const p of ppl)look(p);
 for(const[f,...a]of m.ev||[])if(Object.hasOwn(FX,f))FX[f](...a);
 if(over&&g.end){$('eh').textContent=g.end[0];$('et').textContent=g.end[1];$('escore').innerHTML=scoreBox(won);open_('pEnd')}else if(m.full||had&&!over)open_(null);
 if(panel=='sheet'&&performance.now()<net.fresh)render()}
function guestStep(dt){tt+=dt;P.mv=0;if(!over&&!(P.out>0))walk(dt);const k=Math.min(1,dt*12);for(const o of[...zs,...ppl,...pls,...dog?[dog]:[]])if(o!==P&&o.nx!=null){o.x+=(o.nx-o.x)*k;o.z+=(o.nz-o.z)*k}moveBelts(dt,1);stepShots(dt)}
/* ten times a second. If the line is clogged, wait: the next message carries everything that changed */
function netTick(){const t=performance.now();if(!net.on||t-(net.at||0)<95)return;net.at=t;const free=c=>c.dataChannel&&c.dataChannel.readyState=='open'&&c.dataChannel.bufferedAmount<2e5;
 if(net.role=='guest'){if(free(net.conn))send({m:[P.x,P.z,P.ry||0,P.mv,P.tp]});return}
 const F=pack();for(const l of net.links){if(t-l.last>1000)l.q.rmv=0;if(free(l.conn))snap(l,F)}}

/* ---- finding each other ---- */
const status=t=>{net.msg=t;$('jmsg').textContent=t;if(panel=='sheet'&&(view.k=='friend'||view.k=='lost'||view.k=='rival'||view.k=='site'))render()};
const roomCode=()=>[...crypto.getRandomValues(new Uint32Array(6))].map(n=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[n%24]).join('');
const recall=(k,v)=>{try{if(v!=null)localStorage.setItem(k,v);return localStorage.getItem(k)||''}catch(e){return''}};
/* who you are, so a host can give you your own things back */
const myKey=/^[A-Z]{12}$/.test(recall('holdout-me'))?recall('holdout-me'):recall('holdout-me',roomCode()+roomCode())||roomCode()+roomCode();
const clean=n=>String(n||'').replace(/[<>"`&]/g,'').trim().slice(0,12),setName=n=>{net.name=clean(n);recall('holdout-name',net.name)};
net.name=clean(recall('holdout-name'));$('jname').value=net.name;
const WHY={'peer-unavailable':'No camp has that code. Check it, and that your friend\'s game is still open.','browser-incompatible':'This browser can\'t play with friends. Try Chrome, Edge, Firefox or Safari.'};
const why=e=>WHY[e.type]||'Couldn\'t reach the service that connects you. Check your internet and try again.';
function closePeer(){const p=net.peer;net.peer=null;clearTimeout(net.wait);if(p)p.destroy()}
function hostGame(){P.name=net.name||'Player 1';closePeer();net.role='host';net.code='';status('Getting a code...');const code=roomCode(),pr=net.peer=new Peer('holdout-'+code,window.peerOpts);
 pr.on('open',()=>{if(net.peer!==pr)return;net.code=code;status(net.on?'Here now: '+friends():'Waiting for friends to join...')});
 pr.on('error',e=>{if(net.peer!==pr)return;if(e.type=='unavailable-id')return hostGame();if(!net.code){closePeer();net.role=null;status(why(e))}});
 pr.on('disconnected',()=>setTimeout(()=>{if(net.peer===pr&&!pr.destroyed)pr.reconnect()},3000));
 pr.on('connection',c=>c.on('open',()=>{const d=c.metadata||{};if(d.far)return net.peer===pr?farCall(c,d):c.close();const refuse=no=>{c.send(JSON.stringify({no}));setTimeout(()=>c.close(),1000)};if(d.build!=BUILD)return refuse('build');
  /* who they are comes over the private link, so the connection server never sees a name or a player's key */
  c.once('data',s=>{let d={};try{d=parse(s).hi||{}}catch(e){}const mine=net.links.find(l=>l.key==d.key),no=net.peer!==pr?'closed':!/^[A-Z]{12}$/.test(d.key)?'build':!mine&&pls.length>=PCOL.length?'full':'';if(no)return refuse(no);
  if(mine)drop(mine);
  const l={conn:c,key:d.key,name:clean(d.name),last:performance.now()};seat(l);net.links.push(l);net.on=true;c.on('data',s=>{if(typeof s=='string')fromGuest(l,s)});
  c.on('close',()=>{if(!net.links.includes(l))return;drop(l);say(l.q.name+' has left.',5);status((net.on?'Here now: '+friends()+'. ':'')+l.q.name+' left. They can use the same code to come back.')});say(l.q.name+' has joined.',5);status('Here now: '+friends())})}))}
function join(code){setName($('jname').value);code=code.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!=6)return status('A room code is 6 letters.');closePeer();net.code=code;status('Joining...');const pr=net.peer=new Peer('holdout-g-'+roomCode()+roomCode(),window.peerOpts);
 const fail=t=>{if(net.peer!==pr)return;closePeer();net.conn=null;net.on=false;status(t);if(net.role=='guest')sheet({k:'lost'})};
 net.wait=setTimeout(()=>fail('Found no way to connect you. A strict home or mobile network can block it, so try another one.'),25000);
 pr.on('error',e=>{if(!net.on)fail(why(e))});
 pr.on('open',()=>{const c=net.conn=pr.connect('holdout-'+code,{reliable:true,metadata:{build:BUILD}});c.on('open',()=>c.send(JSON.stringify({hi:{key:myKey,name:net.name}})));
  c.on('data',s=>{if(net.peer!==pr||typeof s!='string')return;const m=parse(s);if(m.no)return fail({build:'You have different versions of the game. '+NEWER(),full:'That camp is full.'}[m.no]||'That camp is closed.');clearTimeout(net.wait);fromHost(m)});
  c.on('close',()=>fail('The connection to the host\'s game has gone.'))})}
const NEWER=()=>native?'Update the app on both devices.':'Both refresh the page.';
function netDo(a){if(a=='open')return sheet({k:'friend'});if(a=='host'){setName($('hname').value);return hostGame()}if(a=='again')return join(net.code);if(a=='leave')return location.reload();
 if(a=='stop'){for(const l of[...net.links])drop(l);closePeer();net.role=null;net.code='';net.msg='';render()}}
$('bJoin').onclick=()=>join($('jcode').value);$('jcode').onkeydown=e=>{if(e.key=='Enter')$('bJoin').click()};
addEventListener('pagehide',closePeer);
