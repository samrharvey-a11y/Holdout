/* ================= keeping saves safe =================
   The browser's storage can be cleared, by a phone short of space for one. So the app also writes each camp to a real file,
   and anyone can make a backup. native = running as an app */
const native=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()),nat1=(p,m,o)=>Capacitor.nativePromise(p,m,o),SLOTS=()=>Object.keys(MODE);
const fileOf=g=>({path:'camp-'+g+'.json',directory:'DATA',encoding:'utf8'});
/* writes wait their turn, so an old one never lands on top of a new one. Empty means that camp was wiped */
let queue=Promise.resolve();const mirror=(g,t)=>{if(native)queue=queue.then(()=>nat1('Filesystem','writeFile',{...fileOf(g),data:t})).catch(()=>{})};
/* the app starts: anything the browser part has lost comes back from its file */
async function recover(){for(const g of SLOTS())try{const t=(await nat1('Filesystem','readFile',fileOf(g))).data,d=t&&JSON.parse(t),s=getSave(g);if(d&&d.v==3&&(!s||(d.at||0)>(s.at||0))){mem[g]=t;localStorage.setItem(slot(g),t)}}catch(e){}showSaves()}
/* names and speech keep their quotes, but nothing in a file can turn into page code */
const tidy=(k,v)=>typeof v=='string'?v.replace(/"([^"]*)"/g,'\u201c$1\u201d').replace(/[<>"`&]/g,''):v;
function readBackup(t){const o=JSON.parse(t,tidy);if(!o||o.holdout!=1||!o.camps)throw 0;const l=SLOTS().filter(g=>Object.hasOwn(o.camps,g)&&o.camps[g]);if(!l.length)throw 0;
 /* try each one for real first. Only the home screen can do this, where no camp is being played */
 try{for(const g of l){const d=o.camps[g];if(d.v!=3||!d.gs||d.gs.gm!=g&&!(g=='camp'&&!d.gs.gm))throw 0;reset(JSON.parse(JSON.stringify(d)))}}finally{reset()}
 return{l,camps:o.camps,t:l.map(g=>MODE[g].n+' day '+(o.camps[g].day|0)).join(', ')}}
const backupText=()=>JSON.stringify({holdout:1,at:Date.now(),camps:Object.fromEntries(SLOTS().map(g=>[g,getSave(g)]).filter(x=>x[1]))});
async function backup(){const n=SLOTS().filter(g=>getSave(g)).length,say1=t=>{setMsg=t;drawSet();if(panel=='sheet'){view.bk=t;render()}};if(!n)return say1('There are no saved camps yet.');const t=backupText(),name='holdout-backup-'+new Date().toISOString().slice(0,10)+'.json';
 try{if(native){const f=await nat1('Filesystem','writeFile',{path:name,directory:'CACHE',encoding:'utf8',data:t});await nat1('Share','share',{title:'Holdout backup',files:[f.uri]})}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}say1(`Backed up ${plural(n,'camp')}. Keep the file somewhere safe.`)}catch(e){if(!/cancel/i.test(e&&e.message))say1('That didn\'t work, so there\'s no backup file. Your camps are fine.')}}
async function putBack(){const r=restoring;if(!r)return;try{for(const g of r.l){const t=JSON.stringify({...r.camps[g],at:Date.now()});localStorage.setItem(slot(g),t);mirror(g,t)}}catch(e){restoring=null;setMsg='There isn\'t enough space to bring that back.';return drawSet()}await queue;location.reload()}
/* leaving the game for a moment: save if it's a safe time to */
const saveNow=()=>{if(panel!='pStart'&&!raiders&&!over)save()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
function goHome(){saveNow();queue.then(()=>location.reload())}
if(native){recover();
 /* Android's back button closes what's open, then opens the menu */
 Capacitor.addListener('App','backButton',()=>{const s=$('pStart');if(panel=='pStart'){if(s.dataset.s){s.dataset.s='';homeKey='';return}return nat1('App','exitApp',{})}if(panel=='sheet')return open_(null);if(mode)return setMode(null);if(ringOn)return closeRing();if(mapOn)return showMap(0);if(!panel)sheet({k:'menu'})})}
else if(navigator.storage&&navigator.storage.persist)$('fresh').addEventListener('click',()=>navigator.storage.persist().catch(()=>{}));
