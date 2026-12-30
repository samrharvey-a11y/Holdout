/* ================= Solo diary =================
   One line a day about how a solo world is going, kept in the save and so in a backup file. The game never shows it. It's for finding out why a real camp fell, as soloplayer.js plays worse than a person and always alone.
   diary = the finished days, dyNow = today, fell = what's been destroyed and not put back yet */
let diary=[],dyNow=null,fell={};
/* in = zombies sent by each kind of attack. lost = buildings destroyed, by the kind of attack that came last. short = seconds with next to none of something. out = times a player went down. low = the least health the fire had */
const dy=()=>dyNow||(dyNow={day,in:{},lost:{},back:0,short:{},out:0,fires:0,low:1,learnt:[]}),plus1=(o,k,n=1)=>{o[k]=(o[k]||0)+n};
function dyWave(why,n){const d=dy();d.why=why;plus1(d.in,why,n)}
function dyFell(b){const d=dy(),w=d.why||'other';plus1(d.lost[w]=d.lost[w]||{},b.t);fell[idx(b.x,b.z)]=b.t}
/* twice a second */
function dyTick(){const d=dy();for(const k of['wood','stone','food','iron'])if(res[k]<5&&(k!='iron'||has('kiln')))plus1(d.short,k,.5);d.low=Math.min(d.low,+(HQ.hp/HQ.max).toFixed(2))}
function dyDawn(){const d=dy();for(const i in fell)if(G[i]){if(!G[i].con)d.back++,delete fell[i]}
 /* down = still not put back this morning */diary.push(Object.assign(d,{age:age(),players:pls.length,lev,down:Object.keys(fell).length,blds:blds.length,guns:blds.filter(b=>MACH[b.t]&&MACH[b.t].range).length,kit:pls.map(p=>['bow','bag','armour','boots'].map(k=>p.gear[k]|0).join('')),hordes:gs.w.hz,kills,hungry,res:Object.fromEntries(rks().filter(k=>res[k]>0).map(k=>[k,res[k]]))}));diary=diary.slice(-150);dyNow=null}
function dyLoad(o){diary=o&&Array.isArray(o.l)?o.l:[];dyNow=o&&o.d&&o.d.day==day?o.d:null;fell=o&&o.f||{}}
