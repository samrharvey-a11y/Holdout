'use strict';
const $=id=>document.getElementById(id),N=80,C=40,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pickR=a=>a[Math.random()*a.length|0];
const hyp=Math.hypot,idx=(x,z)=>z*N+x,inb=(x,z)=>x>=0&&z>=0&&x<N&&z<N,cap1=s=>s[0].toUpperCase()+s.slice(1);

/* ================= TUNING: change numbers here ================= */
/* friend = how much bigger night attacks get for each extra player. .5 is half as big again */
/* frail = how many times more damage an unfinished building takes. repair = share of the original price a full repair costs. glut = how much dearer a trade gets each time you use it */
const T={friend:.5,frail:3,repair:.4,glut:.3,day:100,dusk:12,night:62,seasonDays:5,
  zCount:n=>3+Math.round(1.9*n),zHp:n=>24+2.9*n,cropWork:20,cropFood:5,downTime:22,wildRange:7};
const RK=['wood','stone','food','scrap','ore','iron','fuel'];
/* room = clear squares needed around it. wr = clear squares needed from walls */
const B={
 wall:{n:'Wall',tab:'Defence',c:{wood:3},hp:90,t:1.2,room:0,wild:1,d:'Solid for everyone, including you. Drag to place a line, and leave a gate.'},
 gate:{n:'Gate',tab:'Defence',c:{wood:8},hp:65,t:2,room:0,wild:1,d:'Your people can walk through. Weaker than a wall, so zombies head for it.'},
 turret:{n:'Bow stand',tab:'Defence',c:{wood:12,stone:6},hp:120,t:4,room:1,wr:0,wild:1,d:'One person stands on it and shoots. Tap it later to upgrade the weapon.'},
 trap:{n:'Spike trap',tab:'Defence',c:{wood:8,stone:4},hp:60,t:2,room:0,wild:1,need:'spikes',d:'Hurts every zombie that crosses it, and wears out unless someone repairs it.'},
 mortar:{n:'Mortar',tab:'Defence',c:{wood:25,stone:35,iron:8},hp:160,t:8,room:1,wr:0,wild:1,need:'mortar',d:'Hits groups a long way off, but nothing close. Needs one person.'},
 bell:{n:'Town bell',tab:'Defence',c:{wood:20,stone:10,scrap:5},hp:120,t:5,room:1,d:'Ring it and everyone drops their work to defend the camp. They work at half speed the next day.'},
 cook:{n:'Cookhouse',tab:'Food',c:{wood:30,stone:20,food:5},hp:140,t:6,room:1,d:'Hot meals lift everyone\'s mood each morning, as long as there\'s enough food. One is enough.'},
 farm:{n:'Farm plot',tab:'Food',c:{wood:6},hp:35,t:2,room:0,d:'Only grows while someone is working it. One farmer to a plot.'},
 pen:{n:'Animal pen',tab:'Food',c:{wood:25,stone:5,food:10},hp:90,t:6,room:1,need:'pens',d:'Animals eat a little food and give back more, if a farmer looks after them each day. Wolves love them.'},
 shelter:{n:'Shelter',tab:'Camp',c:{wood:18,stone:6},hp:140,t:6,room:1,d:'Beds for 2 survivors.'},
 hut:{n:'Research hut',tab:'Camp',c:{wood:20,stone:12},hp:140,t:7,room:1,d:'Tech is researched here. A researcher makes it three times faster.'},
 grave:{n:'Graveyard',tab:'Camp',c:{wood:8,stone:15},hp:120,t:4,room:1,d:'Somewhere to say goodbye. A death hurts everyone\'s mood half as much. One is enough.'},
 clinic:{n:'Infirmary',tab:'Camp',c:{wood:35,stone:25},hp:150,t:8,room:2,need:'clinic',d:'The hurt come here to recover, slowly. A medic speeds it up. Beds go in the space around it.'},
 trader:{n:'Trading post',tab:'Camp',c:{wood:30,stone:15},hp:140,t:6,room:1,need:'trade',d:'Swap what you have too much of. Each trade gets dearer the more you use it, and eases a little every morning.'},
 depot:{n:'Drop-off',tab:'Work',c:{wood:15,stone:5},hp:130,t:3,room:1,wild:2,d:'Build it anywhere you have explored. Out in the wild it keeps its own stock until a transporter brings it home. You can build defences around it.'},
 shed:{n:'Cart shed',tab:'Work',c:{wood:30,stone:15},hp:150,t:7,room:2,need:'carts',d:'Lets transporters bring stock home from wild drop-offs by day. Upgrade it for bigger, faster carts.'},
 smelter:{n:'Smelter',tab:'Work',c:{wood:20,stone:40},hp:170,t:8,room:2,need:'smelt',d:'A smith turns 2 ore and 1 wood into 1 iron.'}};
const armed=b=>b.t=='turret'||b.t=='mortar',solidT=t=>t!='farm'&&t!='trap';
const CAMP=[0,{r:10,cap:5,hp:900},{r:13,cap:8,hp:1400,c:{wood:50,stone:40,scrap:10}},{r:16,cap:13,hp:2000,c:{wood:130,stone:110,scrap:35,iron:10}},{r:19,cap:20,hp:3000,c:{wood:260,stone:220,scrap:80,iron:40}}];
const DEP=[0,{cap:60},{cap:140,c:{wood:40,stone:25,scrap:8}},{cap:300,c:{wood:80,stone:60,iron:12}}];
const SHED=[0,{n:'Handcarts',cap:20,sp:2.5,crew:2},{n:'Wagons',cap:50,sp:3.1,crew:3,c:{wood:60,stone:30,scrap:15}},{n:'Motor trucks',cap:110,sp:4.8,crew:4,need:'motor',c:{iron:30,scrap:30,fuel:10}}];
/* what a stand can become */
const W={bow:{n:'Bow stand',dmg:11,rate:1,range:8,next:['xbow']},
 xbow:{n:'Crossbow',dmg:20,rate:1.1,range:9,next:['ballista','repeater'],c:{wood:25,stone:15,scrap:8}},
 ballista:{n:'Ballista',dmg:46,rate:1.7,range:11,pierce:2,next:['cannon'],c:{wood:45,stone:30,iron:8},d:'Slow, long range, goes through a group'},
 repeater:{n:'Repeater',dmg:11,rate:.4,range:8.5,next:['gatling'],c:{wood:45,stone:20,iron:8},d:'Fast, best against runners'},
 cannon:{n:'Cannon',dmg:72,rate:1.9,range:11.5,splash:1.7,need:'heavy',next:[],c:{stone:60,iron:30,fuel:10},d:'Every shot explodes'},
 gatling:{n:'Gatling gun',dmg:14,rate:.17,range:9.5,need:'heavy',next:[],c:{scrap:40,iron:30,fuel:10},d:'Shreds anything close'}};
const TRK={dmg:['Damage','+20% damage'],rate:['Speed','+15% fire rate'],range:['Range','+8% range'],hp:['Strength','+40% health']};
const trkCost=l=>{const k=l+1,c={wood:12*k,stone:9*k,scrap:3*k};if(k>2)c.iron=5*(k-2);return c};
const GEAR={weapon:{n:'Weapon',l:['Club','Hatchet','Spear','Sword','Forged blade'],d:'Damage',v:[15,22,32,46,65]},
 armour:{n:'Armour',l:['Work clothes','Padded coat','Leather','Scrap plate','Iron plate'],d:'Health',v:[100,130,165,210,270]},
 bow:{n:'Ranged',l:['None','Short bow','Hunting bow','Crossbow','Repeating crossbow'],d:'Shot damage',v:[0,11,17,26,40]},
 bag:{n:'Bag',l:['Satchel','Backpack','Big backpack','Frame pack','Pack and sled'],d:'Carries',v:[30,45,65,90,130]},
 boots:{n:'Boots',l:['Old trainers','Walking boots','Light boots','Runner boots','Swift boots'],d:'Speed',v:[4.2,4.55,4.9,5.25,5.7]}};
const gearCost=l=>[{wood:20,scrap:6},{wood:30,stone:20,scrap:14},{scrap:20,iron:10},{scrap:30,iron:25}][l];
const DEALS=[[{food:20},{scrap:6}],[{wood:25},{scrap:5}],[{stone:25},{scrap:6}],[{scrap:8},{wood:25}],[{scrap:8},{stone:20}],[{scrap:10},{food:15}],[{scrap:14},{fuel:4}]];

/* jobs: s = day, night or both. e = how hungry it makes you */
const JOBS={
 rest:{n:'Rest',d:'Heals faster and eats less',s:'dn',e:0,c:0xc9b27a},
 farmer:{n:'Farmer',d:'Works plots and looks after animals',s:'dn',e:1,c:0x7fa83f},
 gatherer:{n:'Gatherer',d:'Chops, mines and salvages',s:'d',e:2,c:0xa0703c},
 transporter:{n:'Transporter',d:'Carts wild stock home. Needs a cart shed',s:'d',e:2,c:0xb8562f,need:'carts'},
 /* patrol is the soldier's old name, kept so saved camps still load */
 patrol:{n:'Soldier',d:'Fights in a squad you can give orders to: patrol, guard a spot, follow you or attack a nest',s:'dn',e:2,c:0x8a3f3f},
 scout:{n:'Scout',d:'Uncovers the map',s:'d',e:2,c:0x4f8a83},
 builder:{n:'Builder',d:'Builds, repairs and rebuilds when it\'s quiet',s:'dn',e:1,c:0xe0b83c},
 engineer:{n:'Battle engineer',d:'Repairs under attack',s:'dn',e:2,c:0xd87f2a,need:'engineer'},
 gunner:{n:'Gunner',d:'Mans one stand or mortar',s:'dn',e:2,c:0x4c6f9c},
 medic:{n:'Medic',d:'Picks up the fallen and heals the hurt',s:'dn',e:1,c:0xe4dfd0},
 researcher:{n:'Researcher',d:'Works in the research hut',s:'dn',e:1,c:0x7c62a8},
 smith:{n:'Smith',d:'Smelts ore into iron',s:'dn',e:2,c:0x5b5b60,need:'smelt'}};
/* the trait that suits a job, used when the sliders pick people */
const FIT={gunner:'sharp',farmer:'green',researcher:'book',patrol:'brawl',transporter:'strong',gatherer:'strong'};
const SQUAD=[['Red','#e2604a'],['Blue','#6fb0e8'],['Gold','#f0c24b']];
const TRAIT={sharp:['Sharpshooter','+25% damage on a stand'],green:['Green fingers','Farms 30% faster'],strong:['Strong back','Carries 50% more'],quick:['Quick feet','Moves 20% faster'],tough:['Tough','+40% health'],owl:['Night owl','Never tired from working both shifts'],book:['Bookish','Researches 40% faster'],brawl:['Brawler','+40% damage up close'],eater:['Big eater','Eats 2 extra food'],dark:['Scared of the dark','Works 40% slower at night'],clumsy:['Clumsy','Works 15% slower'],light:['Light eater','Eats 1 less food']};

/* tech you can also research from a building's ring */
const BT={hq:['tools','kitchen','train','meals','radio'],wall:['stone','spikes'],gate:['stone'],turret:['barb','quick','heavy','auto','flood'],mortar:['barb','quick','flood'],farm:['compost','irrigate','green'],pen:['breed'],shelter:['bunks','coats'],clinic:['surgery','first'],bell:['edge','shield'],depot:['crates','drill'],shed:['motor']};
/* [key, name, what it does, cost, seconds, picture] */
const TREE={Defence:[
 ['stone','Stone walls','Walls and gates have 2.2x health',{stone:25,scrap:4},18,'wall'],
 ['barb','Barbed arrows','Stands do 25% more damage',{wood:25,scrap:10},22,'barbed'],
 ['spikes','Spikes','Unlocks spike traps, and walls hurt attackers',{wood:30,scrap:10},22,'trap'],
 ['engineer','Battle engineers','Unlocks a job that repairs under attack',{wood:40,stone:40,scrap:25},32,'engineer'],
 ['quick','Drill practice','Stands fire 25% faster',{food:30,scrap:30,iron:5},36,'rate'],
 ['mortar','Mortar','Unlocks the mortar',{stone:50,scrap:25,iron:10},36,'mortar'],
 ['heavy','Heavy weapons','Unlocks the cannon and gatling gun',{iron:35,scrap:50,fuel:12},55,'cannon']],
Food:[
 ['compost','Compost','Crops need 25% less work',{wood:20,food:5},18,'compost'],
 ['pens','Animal pens','Unlocks the animal pen',{wood:30,food:15},22,'pen'],
 ['irrigate','Irrigation','+2 food from every harvest',{stone:30,scrap:8},22,'water'],
 ['kitchen','Camp kitchen','Everyone eats 1 less food',{wood:40,stone:30,scrap:20},32,'kitchen'],
 ['green','Greenhouse frames','Winter no longer slows your crops',{wood:50,scrap:25,iron:6},36,'greenhouse'],
 ['breed','Better feed','Animals give 50% more food',{food:50,scrap:20},36,'feed'],
 ['meals','Hearty meals','Everyone works 20% faster',{food:90,scrap:40,fuel:6},50,'meals']],
Community:[
 ['tools','Better tools','Everyone gathers 40% faster',{wood:20,stone:15},18,'tools'],
 ['clinic','Medicine','Unlocks the infirmary',{food:15,stone:20,scrap:6},22,'clinic'],
 ['bunks','Bunk beds','+1 bed in every shelter',{wood:35,scrap:8},22,'rest'],
 ['trade','Trading','Unlocks the trading post',{wood:35,food:20,scrap:10},28,'trade'],
 ['train','Training','Survivors have 50% more health and hit 30% harder',{food:45,scrap:30},36,'train'],
 ['surgery','Surgery','Infirmaries heal twice as fast, with 2 more beds',{food:40,scrap:30,iron:6},36,'hp'],
 ['radio','Radio mast','Up to 2 survivors join each morning',{iron:20,scrap:45,fuel:8},50,'radio']],
Industry:[
 ['carts','Carts','Unlocks the cart shed and transporters',{wood:30,stone:15},18,'transporter'],
 ['smelt','Smelting','Unlocks the smelter and smith',{wood:25,stone:40,scrap:8},24,'smelter'],
 ['crates','Bigger stores','Drop-offs hold 60% more',{wood:45,scrap:10},22,'depot'],
 ['drill','Quarry tools','Rich seams give 50% more',{wood:40,stone:40,scrap:25},32,'drill'],
 ['motor','Engines','Unlocks motor trucks',{iron:20,scrap:30,fuel:8},40,'gear'],
 ['auto','Clockwork loaders','Empty stands fire at 40% speed, using fuel',{iron:25,scrap:35,fuel:8},40,'clockwork'],
 ['flood','Floodlights','+20% range at night, and bad weather stops mattering',{iron:30,scrap:40,fuel:15},50,'floodlight']],
Survivors:[
 ['coats','Padded coats','Survivors have 25% more health',{wood:25,food:15},20,'armour'],
 ['edge','Sharp spears','Survivors hit 30% harder up close',{stone:25,scrap:10},22,'weapon'],
 ['first','First aid','The fallen last twice as long, and the hurt recover 50% faster',{food:25,scrap:12},24,'medic'],
 ['shield','Shields','Soldiers take 30% less damage',{wood:40,iron:6},34,'guard'],
 ['sbow','Soldier crossbows','Soldiers shoot from 6 squares away, then fight up close',{wood:50,scrap:35,iron:8},40,'xbow'],
 ['plate','Iron plate','Survivors have 40% more health',{iron:25,scrap:30},44,'smith'],
 ['steel','Steel swords','Soldiers hit 60% harder up close',{iron:35,scrap:30,fuel:8},55,'dmg']]};
/* what each player can choose to be good at */
const ROLE={builder:['Builder','You build and repair twice as fast','builder'],fighter:['Fighter','You do 25% more damage by hand, with a bow and on a stand','patrol'],medic:['Medic','You revive people twice as fast, and heal anyone near you','medic'],gatherer:['Gatherer','You gather 40% faster and carry 25% more','gatherer']};
/* z = size of attacks, hp = enemy health, d = enemy damage, b = extra boss health on top */
const DIFF=[{n:'Easy',z:.7,hp:.8,d:.75,b:.7,t:'Smaller attacks, and weaker enemies and bosses'},{n:'Normal',z:1,hp:1,d:1,b:1,t:'How the game is meant to be'},{n:'Hard',z:1.35,hp:1.15,d:1.2,b:1.15,t:'Bigger attacks, and tougher enemies'}];
const LAND={forest:['Forest','Open ground on every side'],river:['River','A river runs past the camp, with three crossings to hold'],town:['Ruined town','Old walls to hide behind or mine for stone and scrap, but little wood'],island:['Island','Water all round, and three bridges in']};
const ZK={walk:{n:'Walker',c:0x6f9160,s:1,h:1,sp:1.45,d:8,g:1},run:{n:'Sprinter',c:0xb6c15a,s:.85,h:.55,sp:3.3,d:7,g:1},brute:{n:'Brute',c:0x59704f,s:1.55,h:4.5,sp:1,d:22,g:4},spit:{n:'Spitter',c:0xa35fa8,s:1,h:1,sp:1.3,d:10,g:2},bloat:{n:'Bloater',c:0xc79a3f,s:1.35,h:1.8,sp:1.05,d:10,g:2},grub:{n:'Crop eater',c:0xd07f7a,s:.8,h:.9,sp:2.1,d:9,g:2},boss:{n:'Giant',c:0x8c3b34,s:2.7,h:11,sp:.85,d:42,g:25,b:'It hits very hard'},
 /* bosses take turns, one every five days */
 ram:{n:'Wallbreaker',c:0x7a6a58,s:2.3,h:9,sp:1,d:20,g:25,b:'It smashes walls and gates four times faster'},caller:{n:'Howler',c:0x8f5f9c,s:2.1,h:7,sp:.9,d:16,g:25,b:'It keeps calling more zombies until it falls'},douse:{n:'Drencher',c:0x4f86a0,s:2.2,h:7.5,sp:1.15,d:34,g:25,b:'It heads for your campfire and drenches it from a distance'},wolf:{n:'Wolf',c:0x6d7076,s:1,h:.9,sp:3.2,d:8,g:0}};
const ZONE={quarry:['Quarry','Rich stone and iron ore'],wreck:['Wreck yard','Fuel and scrap'],grove:['Old grove','Huge trees'],den:['Wolf den','Wolves come from here'],nest:['Zombie nest','Destroy all three to win']};
const SEASON=['Spring','Summer','Autumn','Winter'],WX={clear:'Clear',rain:'Rain',fog:'Fog',storm:'Storm',cold:'Cold snap',dry:'Drought'},BOSS=['boss','ram','caller','douse'];
/* one colour for each player, host first. Add more to let more people join */
const PCOL=[0xd9623b,0x4f8fd9,0xe0b83c,0x59b39a];
const NAMES='Ash,Bea,Cal,Dot,Eli,Fern,Gus,Hal,Ivy,Jude,Kit,Lou,Mae,Ned,Opal,Pip,Quin,Rue,Sol,Tess,Una,Vic,Wren,Zed'.split(',');

/* ================= sound, made on the fly ================= */
let AC=null,mute=false;const sT={};
const SND={chop:[180,90,.07,'square',.05],mine:[520,300,.06,'triangle',.09],tend:[420,700,.12,'sine',.07],arrow:[900,300,.07,'triangle',.06],shot:[300,80,.09,'sawtooth',.045],hit:[140,60,.09,'square',.06],wall:[95,50,.12,'square',.06],build:[240,360,.1,'triangle',.1],up:[400,900,.28,'triangle',.1],boom:[110,28,.45,'sawtooth',.12],dusk:[196,98,1.3,'sawtooth',.06],bell:[880,820,1.4,'triangle',.16],dawn:[330,660,.8,'triangle',.09],bad:[220,70,.5,'sawtooth',.08],spit:[600,200,.14,'sine',.06],howl:[330,520,.9,'sine',.07],forge:[1100,700,.09,'triangle',.05]};
function snd(k){relay('snd',k);if(!AC||mute)return;const t=AC.currentTime;if(t-(sT[k]||-1)<.08)return;sT[k]=t;const[a,b,d,w,v]=SND[k],o=AC.createOscillator(),g=AC.createGain();o.type=w;o.frequency.setValueAtTime(a*rnd(.94,1.06),t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
addEventListener('pointerup',()=>{try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume()}catch(e){}});
