/* ================= the home screen's pixel art, a choice in Settings: drawn small and scaled up =================
   Each picture is rows of letters, and each letter is a colour in PAL */
const PAL={k:'#1b140f',h:'#5b3f2a',H:'#2b2119',y:'#d1b06a',s:'#e0b48c',S:'#8d5a3b',e:'#1b140f',r:'#d9623b',R:'#a8442a',b:'#4f8fd9',B:'#3667a3',g:'#59b35c',G:'#3d8241',l:'#4a4438',w:'#f3ead6',o:'#c98a4b',O:'#8f5f30',t:'#6f9160',T:'#4f6b45',m:'#57506a',M:'#3c3a48',x:'#c0392b'};
const guy=(h,s,c,d)=>['.hhhhh.','.hsssh.','.seses.','.sssss.','ccccccc','sccdccs','.ccccc.','.ll.ll.'].map(r=>r.replace(/[hscd]/g,q=>({h,s,c,d})[q])),
 PIC={a:guy('h','s','r','R'),b:guy('H','S','b','B'),c:guy('y','s','g','G'),dog:['oo....o.','oeo...o.','wooooo..','.xooooo.','..ooowo.','..o..oo.'],dog2:['oo......','oeo...oo','wooooo..','.xooooo.','..ooowo.','..o..oo.'],
 z:['.HHHH.','.tttt.','.wttw.','.txxt.','mmmttt','mmmm..','mmmm..','M..M..'],z2:['.HHHH.','.tttt.','.wttw.','.txxt.','mmmm..','mmmttt','mmmm..','.MM...'],hand:['t.t.t','t.t.t','ttttt','.ttt.','.ttt.','.TTT.']};
const stamp=(c,p,x,y,tint)=>p.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!='.'){c.fillStyle=tint||PAL[r[i]];c.fillRect(x+i,y+j,1,1)}});
/* the name, in planks. The first O holds a fire, and something is looking out of the second */
const fat=(...r)=>r.flatMap(([s,n])=>Array(n).fill(s)),FONT={H:fat(['###...###',4],['#########',3],['###...###',4]),O:fat(['.#######.',1],['#########',2],['###...###',5],['#########',2],['.#######.',1]),L:fat(['###......',8],['#########',3]),D:fat(['#######..',1],['########.',1],['#########',1],['###...###',5],['#########',1],['########.',1],['#######..',1]),U:fat(['###...###',8],['#########',2],['.#######.',1]),T:fat(['#########',3],['...###...',8])},LW=83,LH=24;
function drawLogo(c,t){c.clearRect(0,0,LW,LH);const on=new Set(),y0=9;[...'HOLDOUT'].forEach((q,n)=>FONT[q].forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]=='#')on.add((4+n*11+i)+','+(y0+j))}));const has1=(x,y)=>on.has(x+','+y);
 const hx=k=>4+k*11+3,flick=n=>(Math.sin(t*9+n*2.1)+Math.sin(t*14+n))*.5;
 c.fillStyle='#120d0a';for(const p of on){const[x,y]=p.split(',').map(Number);c.fillRect(x-1,y-1,3,4)}
 /* the holes in both Os */
 c.fillStyle='#2a1410';c.fillRect(hx(1),y0+3,3,5);c.fillStyle='#ff8a35';for(let i=0;i<3;i++){const h=(i==1?4:2)+(flick(i)>.2?1:0);c.fillRect(hx(1)+i,y0+8-h,1,h)}c.fillStyle='#ffe08a';c.fillRect(hx(1)+1,y0+6,1,2);
 c.fillStyle='#4f6b45';c.fillRect(hx(4),y0+3,3,5);if(t%5>.18){c.fillStyle='#f3f0c8';c.fillRect(hx(4),y0+5,1,1);c.fillRect(hx(4)+2,y0+5,1,1)}c.fillStyle='#2c3d29';c.fillRect(hx(4),y0+7,3,1);
 for(const p of on){const[x,y]=p.split(',').map(Number),j=y-y0,n=(x*7+(j/4|0)*13)%11;c.fillStyle=!has1(x,y-1)?'#ffd59a':!has1(x,y+1)?'#a4511f':j%4==3?'#cf6f2c':n==0?'#dd7c33':j<5?'#f6a04e':'#f08a3c';c.fillRect(x,y,1,1);
  /* moss on top, dripping here and there */
  if(!has1(x,y-1)&&j==0&&(x*5)%7<4){c.fillStyle='#8fbf45';c.fillRect(x,y,1,1);if((x*5)%7==1){c.fillStyle='#6b9a38';c.fillRect(x,y+1,1,(x%3)+1)}}}
 /* nails */
 c.fillStyle='#7a3b17';for(let k=0;k<7;k++)c.fillRect(4+k*11+1,y0+9,1,1);
 stamp(c,PIC.b,30,y0,0);stamp(c,Math.sin(t*6)>0?PIC.dog:PIC.dog2,39,y0-6);const up=Math.round(clamp(Math.sin(t*.7)*3+3,0,5));c.save();c.beginPath();c.rect(0,0,LW,y0);c.clip();stamp(c,PIC.hand,73,y0-up);c.restore()}
/* the hillside behind it */
const SKY=['#12162c','#1a2040','#272a52','#40335f','#663f62','#98505a','#c9694c','#ef9a55'];
function drawScene(c,W,H,gy,fx,t){const rnd2=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
 for(let y=0;y<gy;y++){const f=y/gy*(SKY.length-1),i=Math.floor(f),d=f-i;c.fillStyle=SKY[i];c.fillRect(0,y,W,1);if(d>.6){c.fillStyle=SKY[i+1];for(let x=(y&1);x<W;x+=d>.8?2:4)c.fillRect(x,y,1,1)}}
 for(let i=0;i<W*.35;i++){const x=rnd2(i)*W|0,y=rnd2(i+500)*gy*.62|0;if(Math.sin(t*1.3+i*1.7)>-.55){c.fillStyle=i%5?'#aab0d8':'#fff4d8';c.fillRect(x,y,1,1)}}
 const mx=W*.84|0,my=gy*.2|0;c.fillStyle='#f3ead6';c.fillRect(mx-4,my-3,9,7);c.fillRect(mx-3,my-4,7,9);c.fillStyle='#d6ccb2';c.fillRect(mx-1,my-2,2,2);c.fillRect(mx+2,my+1,1,1);
 const h1=x=>gy-13-Math.round(6*Math.sin(x*.035+1)+4*Math.sin(x*.09)),h2=x=>gy-3-Math.round(4*Math.sin(x*.05+3)+2*Math.sin(x*.13));
 c.fillStyle='#54395a';for(let x=0;x<W;x++)c.fillRect(x,h1(x),1,gy-h1(x));
 /* they come over the hill, one behind another */
 for(let i=0;i<4;i++){const x=((t*(1.6+i*.13)+i*W*.29)%(W+16)-8)|0;stamp(c,(t*2+i)%2<1?PIC.z:PIC.z2,x,h1(clamp(x+3,0,W))-7,'#241a30');if(Math.sin(t*2+i*3)>-.8){c.fillStyle='#d8e27a';const y=h1(clamp(x+3,0,W))-5;c.fillRect(x+1,y,1,1);c.fillRect(x+4,y,1,1)}}
 c.fillStyle='#29283a';for(let x=0;x<W;x++)c.fillRect(x,h2(x),1,gy-h2(x)+1);
 for(let i=0;i<W/9;i++){const x=(i*9+rnd2(i+9)*7)|0,b=h2(x)+2,s=6+rnd2(i+30)*7|0;if(Math.abs(x-fx)<20)continue;c.fillStyle='#1d2430';for(let j=0;j<s;j++){const w=((j%4)+j/2.4)|0;c.fillRect(x-w,b-s+j,w*2+1,1)}}
 c.fillStyle='#3b4a2c';c.fillRect(0,gy,W,H-gy);for(let i=0;i<W*(H-gy)/60;i++){const x=rnd2(i+70)*W|0,y=gy+rnd2(i+900)*(H-gy)|0;c.fillStyle=i%3?'#334226':'#4a5c35';c.fillRect(x,y,i%3?3:1,1)}
 const fy=gy+9,glow=1+Math.sin(t*8)*.04+Math.sin(t*13)*.03;for(const[r,a]of[[34,.1],[25,.13],[16,.18]]){c.fillStyle=`rgba(255,150,60,${a})`;for(let y=-r/2.6|0;y<r/2.6;y++){const w=Math.sqrt(Math.max(0,1-(y*2.6/r)**2))*r*glow|0;if(fy+y>=gy)c.fillRect(fx-w,fy+y,w*2,1)}}
 /* two tents, the fire, and everyone who's left */
 for(const[x,a,b]of[[fx-31,'#a8503a','#7a3627'],[fx+30,'#5f7a94','#435a70']])for(let j=0;j<12;j++){c.fillStyle=a;c.fillRect(x-j*.8|0,fy-11+j,(j*1.6|0)+1,1);c.fillStyle=b;c.fillRect(x,fy-11+j,(j*.8|0)+1,1);if(j>4){c.fillStyle=(t%7<6.7)?'#ffc65c':'#e0a040';c.fillRect(x-(j-4)*.3|0,fy-11+j,((j-4)*.6|0)+1,1)}}
 stamp(c,PIC.b,fx-3,fy-15);stamp(c,PIC.a,fx-15,fy-6);stamp(c,PIC.c,fx+9,fy-6);
 c.fillStyle='#4a2f1b';c.fillRect(fx-5,fy+2,11,2);c.fillStyle='#6b4a2f';c.fillRect(fx-4,fy+1,9,1);for(let i=-3;i<4;i++){const h=Math.max(1,(7-Math.abs(i)*1.7)*(1+.25*Math.sin(t*11+i*2.3)+.2*Math.sin(t*17+i))|0);c.fillStyle='#f0702c';c.fillRect(fx+i,fy+2-h,1,h);if(Math.abs(i)<2){c.fillStyle='#ffd05a';c.fillRect(fx+i,fy+2-(h*.55|0),1,h*.55|0)}}
 for(let i=0;i<7;i++){const k=(t*.45+i/7)%1;c.fillStyle=k<.5?'#ffd05a':'#e2703a';c.fillRect(fx+Math.sin(i*2.4+k*5)*(3+k*7)|0,fy-5-k*24|0,1,1)}
 stamp(c,Math.sin(t*6)>0?PIC.dog:PIC.dog2,fx+13,fy+5)}
let homeT=0,homeAt=-1,homeKey='',HS=null;const calm1=matchMedia('(prefers-reduced-motion: reduce)');
/* lay it out, then draw: the pixel art ten times a second, the models thirty. The real camp isn't drawn while this is up, which saves battery */
function homeSize(){const w=innerWidth,h=innerHeight,dp=devicePixelRatio||1,side=w>h&&h<560,e=$('pStart'),room=side?w*.52:w;let s=Math.max(2,Math.round(Math.min(room/125,h/(side?95:190))));const k=[w,h,dp].join();if(k==homeKey)return;homeKey=k;if(e.dataset.s=='help')helpPages();homeAt=-1;e.classList.toggle('side',side);e.classList.toggle('px',opts.px);HS={};if(!opts.px){if(!front)buildFront();return frontSize(w,h,side)}
 const W=Math.ceil(w/s),H=Math.ceil(h/s),gy=Math.round(H*(side?.68:.45)),sc=$('scene'),lo=$('logo'),ls=Math.max(1,Math.floor(Math.min(room*.94/LW,h*(side?.36:.2)/LH,8)*dp)/dp),lt1=Math.round(h*(side?.08:.045));
 sc.width=W;sc.height=H;sc.style.width=W*s+'px';sc.style.height=H*s+'px';lo.style.width=LW*ls+'px';lo.style.height=LH*ls+'px';lo.style.left=(side?room/2:w/2)-LW*ls/2+'px';lo.style.top=`calc(${lt1}px + env(safe-area-inset-top))`;
 e.style.setProperty('--g',(side?8:(gy+21)*s)+'px');HS={W,H,gy,fx:Math.round((side?room/2:w/2)/s)}}
function home(dt){homeSize();homeT+=dt;const n=calm1.matches?0:Math.floor(homeT*(opts.px?10:30));if(n==homeAt)return;homeAt=n;if(!opts.px)return drawFront(n/30+20);drawScene($('scene').getContext('2d'),HS.W,HS.H,HS.gy,HS.fx,n/10+20);drawLogo($('logo').getContext('2d'),n/10+20)}
/* ---- settings on the home screen ---- */
let setMsg='',restoring=null;
function drawSet(){$('setbox').innerHTML='<div class="st">'+vols()+hqBtn()+btn('x:art',ic('shelter')+' Home screen: '+(opts.px?'pixel art':'camp'),'Tap to swap the picture')+btn('x:keep',ic('bag')+' Saves and privacy','Back up your camps, or bring them back')+'</div><div class="kp">'+btn('x:backup',ic('bag')+' Back up my camps',setMsg||'Makes a file you can keep, or move to another device')+(restoring?btn('x:putback',`Bring back ${restoring.t}?`,'This replaces those camps on this device','1','main'):`<label class="opt file"><span>${ic('follow')} Bring back a backup</span><small>Choose a file you made earlier</small><input type="file" id="bfile" accept=".json,application/json,text/plain"></label>`)+'<p class="note"><a href="https://samrharvey-a11y.github.io/Holdout/privacy.html" target="_blank" rel="noopener">Privacy policy</a></p></div>'}
$('setbox').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a.slice(2);if(a=='keep')return homePage('keep');if(a=='hq'){opts.hq=!opts.hq;keep();setHQ(opts.hq);homeAt=-1}else if(a=='art'){opts.px=!opts.px;keep();homeKey=''}else if(a=='backup')backup();else if(a=='putback')return putBack();drawSet()};
$('setbox').onchange=async e=>{if(e.target.id!='bfile'||!e.target.files[0])return;const f=e.target.files[0];try{if(f.size>2e7)throw 0;restoring=readBackup(await f.text());setMsg=''}catch(x){restoring=null;setMsg='That file isn\'t a Holdout backup, or it\'s damaged. Nothing was changed.'}drawSet()};
drawSet();
