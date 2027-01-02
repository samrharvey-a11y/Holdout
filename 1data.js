'use strict';
let N=80,C=40,HX=40,HZ=40;/* HX, HZ = the middle of the campfire *//* how many squares across, and the middle. The solo world is bigger: see setWorld */
const $=id=>document.getElementById(id),rnd=(a,b)=>a+rand()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pickR=a=>a[rand()*a.length|0];
/* swapped for a fixed sequence while the daily map is made */
let rand=Math.random;
const hyp=Math.hypot,idx=(x,z)=>z*N+x,inb=(x,z)=>x>=0&&z>=0&&x<N&&z<N,cap1=s=>s[0].toUpperCase()+s.slice(1);

/* ================= TUNING: change numbers here ================= */
/* friend = how much bigger night attacks get for each extra player. .5 is half as big again */
/* frail = how many times more damage an unfinished building takes. repair = share of the original price a full repair costs. glut = how much more the trader wants of something each time you sell it */
const T={friend:.5,frail:3,repair:.33,glut:.3,/* how fast people work after 0, 1, 2 and 3 or more nights in a row of working both shifts, how many of those before they refuse the night, and how many refusals before they leave */tired:[1,.8,.4,.25],strike:3,quit:2,day:130,dusk:12,night:62,seasonDays:5,
  /* fewer than there were, now each one is more dangerous */zCount:n=>3+Math.round(2.2*n),zHp:n=>24+2.5*n,/* zombies smell blood: below this share of health, whatever is chasing you runs this much faster */blood:[.35,1.35],cropWork:27,cropFood:5,downTime:22,raidDown:8,wildRange:7,/* the chance of one extra person turning up at dawn */more:.25,/* seconds after getting back up when nothing can hurt you, and you can't hurt anything */grace:.3,/* how much health one food heals, and how fast people heal with none left */heal:15,slow:.4,/* a still: food for each fuel, and the seconds of work */still:[6,6],/* shots from a guard-less stand for each fuel */auto:25};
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
 hut:{n:'Research hut',tab:'Camp',c:{wood:20,stone:12},hp:140,t:7,room:1,d:'Tech is researched here. Each hut works on its own tech, with room for 3 crafters. Every extra hut, up to three, also makes all of them 25% faster.'},
 grave:{n:'Graveyard',tab:'Camp',c:{wood:8,stone:15},hp:120,t:4,room:1,d:'Somewhere to say goodbye. A death hurts everyone\'s mood half as much, and nobody you bury can come back. One is enough.'},
 clinic:{n:'Infirmary',tab:'Camp',c:{wood:35,stone:25},hp:150,t:8,room:2,need:'clinic',d:'The hurt recover here three times faster than by the fire. A medic speeds it up more. Beds go in the space around it.'},
 mast:{n:'Radio mast',tab:'Camp',c:{wood:80,stone:40,scrap:60,iron:20},hp:220,t:14,room:1,need:'radio',d:'Call for rescue, then hold out through one enormous attack the following night. It hums, which zombies can hear.'},
 trader:{n:'Trading post',tab:'Camp',c:{wood:30,stone:15},hp:140,t:6,room:1,need:'trade',d:'Swap what you have too much of. Each trade gets dearer the more you use it, and eases a little every morning.'},
 depot:{n:'Drop-off',tab:'Work',c:{wood:15,stone:5},hp:130,t:3,room:1,wild:2,d:'Build it anywhere you have explored. Out in the wild it keeps its own stock until a transporter brings it home. You can build defences around it.'},
 shed:{n:'Cart shed',tab:'Work',c:{wood:30,stone:15},hp:150,t:7,room:2,need:'carts',d:'Lets transporters bring stock home from wild drop-offs by day. Upgrade it for bigger, faster carts: horses eat food, engines burn fuel.'},
 smelter:{n:'Smelter',tab:'Work',c:{wood:20,stone:40},hp:170,t:8,room:2,need:'smelt',d:'Crafters turn 2 ore and 1 wood into 1 iron. Room for 3. Running it at night is noisy.'},
 mine:{n:'Shaft mine',tab:'Work',c:{wood:60,stone:50,scrap:30},hp:200,t:10,room:1,wild:1,need:'shaft',d:'Iron ore that never runs out. Build it on a quarry, near a drop-off. Room for 3 gatherers.'},
 pit:{n:'Stone pit',tab:'Work',c:{wood:70,stone:20,scrap:30},hp:200,t:10,room:1,wild:1,need:'pit',d:'Stone that never runs out. Build it on a quarry, near a drop-off. Room for 3 gatherers.'},
 still:{n:'Still',tab:'Work',c:{wood:40,stone:35,scrap:15},hp:140,t:8,room:2,need:'still',d:'Crafters turn 6 spare food into 1 fuel. It never touches the next breakfast. Room for 3.'},
 lodge:{n:'Forester\'s lodge',tab:'Work',c:{wood:70,stone:30,scrap:25},hp:200,t:10,room:1,wild:1,need:'forest',d:'Wood that never runs out. Build it in an old grove, near a drop-off. Room for 3 gatherers.'}};
/* walls cost whatever they're made of: wood, then stone, then iron on top. b.mt is the one picked for that wall, as a place in these lists. Without one it's the best you know, and gets better when you learn more */
const WALLS={wall:[{wood:3},{stone:3},{stone:3,iron:1}],gate:[{wood:8},{wood:3,stone:6},{wood:3,stone:6,iron:2}]},WALLN=['Wood','Stone','Steel'],wallB=()=>has('steelw')?2:has('stone')?1:0,wallL=m=>Math.min(m??9,wallB()),bCost=(t,m)=>WALLS[t]?WALLS[t][wallL(m)]:B[t].c;
/* what this player is building walls from. null = the best */
let wallM=null;
for(const k in WALLS)Object.defineProperty(B[k],'c',{get:()=>bCost(k)});
/* the job each building gives people. You can post them to it, up to how many fit */
const JOBAT={still:'crafter',pit:'gatherer',turret:'gunner',mortar:'gunner',depot:'builder',hut:'crafter',smelter:'crafter',mine:'gatherer',lodge:'gatherer',clinic:'medic',farm:'farmer',pen:'farmer'},fitsIn=b=>['hut','smelter','still','mine','pit','lodge','clinic'].includes(b.t)?3:1;
/* the buildings that never run dry: where each one goes, what it gives, and the seconds of work for each piece */
const WELL={mine:['quarry','ore',2.4],pit:['quarry','stone',1.4],lodge:['grove','wood',1.3]};
/* only in the campaign, so its tech doesn't exist */
B.span={n:'Bridge tower',tab:'',c:{wood:40,stone:40},hp:900,t:9,room:0,wild:1,need:'none',d:'It keeps the crossing open. If it falls, the bridge is lost.'};
/* ready-made outposts. r = how far out the walls go */
const PLAN={post:{n:'Outpost',i:'depot',r:0,d:'A drop-off and a bow stand.'},fort:{n:'Walled outpost',i:'wall',r:3,d:'A drop-off and a bow stand, with walls round them and a gate.'},ring:{n:'Site fort',i:'gate',r:5,d:'Wide enough to go round a quarry or wreck yard. Trees and rocks in the way are left, so clear them for a full wall.'}};
const armed=b=>b.t=='turret'||b.t=='mortar',/* you can walk over belts. In the solo world spikes stop zombies but not you, and everywhere else zombies walk over them too */solidT=t=>t!='farm'&&t!='belt'&&t!='cross'&&(t!='trap'||solo());
const CAMP=[0,{r:10,cap:5,hp:900},{r:13,cap:8,hp:1400,c:{wood:50,stone:40,scrap:10}},{r:16,cap:13,hp:2000,c:{wood:130,stone:110,scrap:35,iron:10}},{r:19,cap:20,hp:3000,c:{wood:260,stone:220,scrap:80,iron:40}},{r:21,cap:26,hp:4300,c:{wood:420,stone:360,scrap:300,iron:80}}];
const SHED=[0,{n:'Handcarts',cap:20,sp:2.5,crew:2},{n:'Wagons',cap:50,sp:3.1,crew:3,c:{wood:60,stone:30,scrap:15}},{n:'Motor trucks',cap:110,sp:4.8,crew:4,need:'motor',burn:['fuel',2],c:{iron:30,scrap:30,fuel:10}},{n:'Horse carts',cap:90,sp:4.2,crew:4,need:'horses',burn:['food',2],c:{wood:80,food:60,scrap:20}}];
/* what each shed can become. Horses and engines both follow wagons */
const SHEDUP=[[],[2],[3,4],[],[]];
/* what a stand can become. ammo = shots from 1 scrap, burn = shots from 1 fuel */
const W={bow:{n:'Bow stand',dmg:11,rate:1,range:8,next:['xbow']},
 xbow:{n:'Crossbow',dmg:20,rate:1.1,range:9,next:['ballista','repeater'],c:{wood:25,stone:15,scrap:8}},
 ballista:{n:'Ballista',dmg:46,rate:1.7,range:11,pierce:2,ammo:20,next:['cannon'],c:{wood:45,stone:30,iron:8},d:'Slow, long range, goes through a group'},
 repeater:{n:'Repeater',dmg:11,rate:.4,range:8.5,ammo:60,next:['gatling'],c:{wood:45,stone:20,iron:8},d:'Fast, best against runners'},
 cannon:{n:'Cannon',dmg:72,rate:1.9,range:11.5,splash:1.7,ammo:8,burn:10,need:'heavy',next:[],c:{stone:60,iron:30,fuel:10},d:'Every shot explodes'},
 gatling:{n:'Gatling gun',dmg:14,rate:.17,range:9.5,ammo:50,burn:60,need:'heavy',next:[],c:{scrap:40,iron:30,fuel:10},d:'Shreds anything close'}};
const TRK={dmg:['Damage','+20% damage'],rate:['Speed','+15% fire rate'],range:['Range','+8% range'],hp:['Strength','+40% health']};
const TRKMAX=6,trkCost=l=>{const k=l+1,c={wood:12*k,stone:9*k,scrap:k>4?35*(k-3):3*k};if(k>2)c.iron=5*(k-2);return c};
const GEAR={weapon:{n:'Weapon',l:['Club','Hatchet','Spear','Sword','Forged blade','Steel blade','Master blade'],d:'Damage',v:[15,22,32,46,65,85,110]},
 armour:{n:'Armour',l:['Work clothes','Padded coat','Leather','Scrap plate','Iron plate','Steel plate','Master plate'],d:'Health',v:[100,130,165,210,270,340,420]},
 bow:{n:'Ranged',l:['None','Short bow','Hunting bow','Crossbow','Repeating crossbow','Steel crossbow','Master crossbow'],d:'Shot damage',v:[0,11,17,26,40,54,70]},
 bag:{n:'Bag',l:['Satchel','Backpack','Big backpack','Frame pack','Pack and sled','Big sled','Master pack'],d:'Carries',v:[30,45,65,90,130,170,220]},
 boots:{n:'Boots',l:['Old trainers','Walking boots','Light boots','Runner boots','Swift boots','Sprung boots','Master boots'],d:'Speed',v:[4.2,4.55,4.9,5.25,5.7,6,6.3]}};
const gearCost=l=>[{wood:20,scrap:6},{wood:30,stone:20,scrap:14},{scrap:20,iron:10},{scrap:30,iron:25},{scrap:110,iron:35},{scrap:220,iron:50,[solo()?'oil':'fuel']:8}][l];
/* the trader: what one of each is worth, and how much you hand over at a time. They keep a fifth */
const VAL={wood:.75,stone:.8,food:1,scrap:2.6,ore:2.5,iron:8,fuel:7},LOT={wood:25,stone:25,food:20,scrap:14,ore:10,iron:5,fuel:5};

/* jobs: s = day, night or both. e = how hungry it makes you. m = what more of them does */
const JOBS={
 rest:{n:'Rest',d:'Heals faster and eats less',s:'dn',e:0,c:0xc9b27a},
 farmer:{n:'Farmer',d:'Works plots and looks after animals',m:'Each extra farmer works another plot, or feeds the animals, so you need a plot for each.',s:'dn',e:1,c:0x7fa83f},
 gatherer:{n:'Gatherer',d:'Chops, mines and salvages',m:'Each extra gatherer brings in more of whatever you\'re short of. Past what\'s close to a drop-off, they have nothing to do, so add drop-offs or a foreman.',s:'d',e:2,c:0xa0703c},
 transporter:{n:'Transporter',d:'Carts wild stock home. Needs a cart shed',m:'Each one drives another cart, up to the crew your sheds hold. More bring wild stock home sooner.',s:'d',e:2,c:0xb8562f,need:'carts'},
 foreman:{n:'Foreman',d:'Finds rich spots far out, builds drop-offs there, and moves on when they run dry. Needs a cart shed and a transporter',m:'Each one runs one far drop-off for up to 5 gatherers, who work 20% faster near them. Aim for 1 foreman to every 5 gatherers.',s:'d',e:1,c:0xd9b04a,need:'foreman'},
 /* patrol is the soldier's old name, kept so saved camps still load */
 patrol:{n:'Soldier',d:'Fights in a squad you can give orders to: patrol, guard a spot, follow you or attack a nest',m:'More soldiers kill faster and lose fewer fights. By day on patrol they stay close to people working outside, and by drop-offs.',s:'dn',e:2,c:0x8a3f3f},
 scout:{n:'Scout',d:'The only one who can tell you where tonight\'s raid is coming from. Also finds supply crates, lost people, seams and new ground, and does triple damage to wolves',m:'Each one searches separately, so more find crates, seams and survivors faster. One is enough to warn you about tonight\'s raid.',s:'d',e:2,c:0x4f8a83},
 builder:{n:'Builder',d:'Builds by day and repairs by night',m:'Each one works on a different building. With Battle engineers in Tech, they also repair under attack and rebuild fallen walls.',s:'dn',e:1,c:0xe0b83c},
 gunner:{n:'Gunner',d:'Mans one stand or mortar',m:'Each one mans another stand, so you need a stand for each.',s:'dn',e:2,c:0x4c6f9c},
 medic:{n:'Medic',d:'Picks up the fallen and heals the hurt',m:'Each one can pick up another fallen person, and up to 3 can work in an infirmary.',s:'dn',e:1,c:0xe4dfd0},
 crafter:{n:'Crafter',d:'Runs research huts and smelters, wherever there\'s work',m:'Up to 3 fit in each building, and each one speeds it up. They spread out by themselves. Tap one to keep them on research or on iron.',s:'dn',e:1,c:0x7c62a8},
 mayor:{n:'Mayor',d:'Gives out jobs and puts up buildings for you, though slower and at a higher price than you would',m:'You only need one. If you change jobs yourself, they leave jobs alone until tomorrow. They never pick research or upgrade stands.',s:'d',e:2,c:0x3f5f8a,need:'mayor'}};
/* one decision every so many seconds, and what their buildings cost next to yours */
const MAYOR={every:12,cost:1.25};
/* jobs that were merged, so old camps still load */
const OLDJOB={engineer:'builder',researcher:'crafter',smith:'crafter'};
/* what people can be kept on. The first means whatever\'s needed */
const FOCUS={gatherer:['auto','wood','stone','ore','fuel'],crafter:['auto','hut','smelter','still']};
/* the trait that suits a job, used when the sliders pick people */
const FIT={gunner:'sharp',farmer:'green',crafter:'book',patrol:'brawl',transporter:'strong',gatherer:'strong'};
const SQUAD=[['Red','#e2604a'],['Blue','#6fb0e8'],['Gold','#f0c24b']];
const TRAIT={sharp:['Sharpshooter','+25% damage on a stand'],green:['Green fingers','Farms 30% faster'],strong:['Strong back','Carries 50% more'],quick:['Quick feet','Moves 20% faster'],tough:['Tough','+40% health'],owl:['Night owl','Never tired from working both shifts'],book:['Bookish','Researches 40% faster'],brawl:['Brawler','+40% damage up close'],eater:['Big eater','Eats 2 extra food'],dark:['Scared of the dark','Works 40% slower at night'],clumsy:['Clumsy','Works 15% slower'],light:['Light eater','Eats 1 less food']};

/* tech you can also research from a building's ring */
const BT={hq:['tools','kitchen','train','meals','radio'],wall:['stone','spikes'],gate:['stone'],turret:['barb','quick','heavy','auto','flood'],mortar:['barb','quick','flood'],farm:['compost','irrigate','green'],pen:['breed'],shelter:['bunks','coats'],clinic:['surgery','first'],bell:['edge','shield'],depot:['crates','stores','blueprint'],shed:['horses','motor'],mine:['deep','drill'],pit:['drill'],smelter:['forgers'],still:['forgers'],hut:['lookout']};
/* [key, name, what it does, cost, seconds, picture, 1 if it's half of a pair: after the first three techs in a branch you pick one, and lose the other for good. 2 for what each half leads to].
   The first seven of a branch come first, then an eighth beside the fourth if there is one, then the pair, then what each leads to, in the same order */
const TREE={Defence:[
 ['stone','Stone walls','Walls and gates have 2.2x health, and cost stone instead of wood',{stone:25,scrap:4},18,'wall'],
 ['barb','Barbed arrows','Stands do 25% more damage',{wood:25,scrap:10},22,'barbed'],
 ['spikes','Spikes','Unlocks spike traps, and walls hurt attackers',{wood:30,scrap:10},22,'trap'],
 ['engineer','Battle engineers','Builders repair under attack, and rebuild walls where they fell',{wood:40,stone:40,scrap:25},32,'engineer'],
 ['quick','Drill practice','Stands fire 25% faster',{food:30,scrap:30,iron:5},36,'rate'],
 ['mortar','Mortar','Unlocks the mortar. Loud, so attacks grow',{stone:50,scrap:25,iron:10},36,'mortar'],
 ['heavy','Heavy weapons','Unlocks the cannon and gatling gun. Loud, so attacks grow',{iron:35,scrap:50,fuel:12},55,'cannon'],
 ['traps','Trap masters','Spike traps hurt twice as much and last twice as long. Silent',{wood:70,scrap:40},40,'trap',1],
 ['guns','Gun crews','Stands do 35% more damage. Loud, so attacks grow',{stone:60,scrap:40},40,'turret',1],
 ['blasts','Blast traps','A spike trap blows up when it breaks, hurting everything near it',{scrap:70,iron:10,fuel:6},55,'fuel',2],
 ['barrels','Long barrels','Stands reach 20% further and do 20% more damage. Loud, so attacks grow',{stone:80,scrap:60,iron:15},55,'range',2]],
Food:[
 ['compost','Compost','Crops need 15% less work',{wood:20,food:5},18,'compost'],
 ['pens','Animal pens','Unlocks the animal pen',{wood:30,food:15},22,'pen'],
 ['irrigate','Irrigation','+2 food from every harvest, and drought does no harm',{stone:30,scrap:8},22,'water'],
 ['kitchen','Camp kitchen','Everyone eats 1 less food, and it keeps for longer',{wood:40,stone:30,scrap:20},32,'kitchen'],
 ['green','Greenhouse frames','Winter and cold snaps no longer slow your crops. With Hardy crops as well, no weather does, and they grow 25% faster',{wood:50,scrap:25,iron:6},36,'greenhouse'],
 ['breed','Better feed','Animals give 50% more food',{food:50,scrap:20},36,'feed'],
 ['meals','Hearty meals','Everyone works 20% faster',{food:90,scrap:40,fuel:6},50,'meals'],
 ['still','Fuel still','Unlocks the still, which turns spare food into fuel',{wood:50,stone:40,scrap:30},34,'still'],
 ['herds','Herders','Animal pens give 75% more food',{wood:60,food:60},38,'pen',1],
 ['hardy','Hardy crops','Bad weather and winter do half the harm to crops. With Greenhouse frames as well, they do none, and crops grow 25% faster',{wood:50,food:40,scrap:15},38,'farm',1],
 ['stock','Big herds','Animal pens hold 7 animals, up from 4',{wood:90,food:90},55,'food',2],
 ['bumper','Bumper crops','+3 food from every harvest',{wood:60,food:70,scrap:30},55,'reaper',2]],
Community:[
 ['tools','Better tools','Everyone gathers 40% faster',{wood:20,stone:15},18,'tools'],
 ['clinic','Medicine','Unlocks the infirmary',{food:15,stone:20,scrap:6},22,'clinic'],
 ['bunks','Bunk beds','+1 bed in every shelter',{wood:35,scrap:8},22,'rest'],
 ['trade','Trading','Unlocks the trading post',{wood:35,food:20,scrap:10},28,'trade'],
 ['train','Training','Survivors have 50% more health and hit 30% harder',{food:45,scrap:30},36,'train'],
 ['surgery','Surgery','Infirmaries heal twice as fast, with 2 more beds',{food:40,scrap:30,iron:6},36,'hp'],
 ['radio','Radio mast','Up to 2 survivors join each morning, and unlocks the mast that calls for rescue',{iron:20,scrap:45,fuel:8},50,'radio'],
 ['open','Open doors','Room for 3 more people, and 1 more bed in every shelter',{wood:90,food:60},42,'people',1],
 ['hands','Old hands','Everyone works 25% faster',{food:60,scrap:45},42,'mood',1],
 ['family','Extended family','Room for 3 more people again, and another bed in every shelter',{wood:130,stone:50,food:90},60,'shelter',2],
 ['masters','Masters','People learn jobs twice as fast, and can work both shifts for one more night before it costs you',{food:100,scrap:70},60,'builder',2]],
Industry:[
 ['carts','Carts','Unlocks the cart shed and transporters',{wood:30,stone:15},18,'transporter'],
 ['smelt','Smelting','Unlocks the smelter, where crafters make iron',{wood:25,stone:40,scrap:8},24,'smelter'],
 ['crates','Bigger stores','Every drop-off holds 140, up from 60',{wood:70,stone:30,scrap:20},24,'depot'],
 ['drill','Quarry tools','Rich seams give 50% more',{wood:40,stone:40,scrap:25},32,'drill'],
 ['motor','Engines','Unlocks motor trucks: the fastest carts, but each trip burns fuel',{iron:20,scrap:30,fuel:8},40,'gear'],
 ['auto','Clockwork loaders','Empty stands fire at 40% speed, using fuel',{iron:25,scrap:35,fuel:8},40,'clockwork'],
 ['flood','Floodlights','+20% range at night, and bad weather stops mattering',{iron:30,scrap:40,fuel:15},50,'floodlight'],
 ['pit','Stone pits','Unlocks the stone pit, for stone that never runs out',{wood:80,stone:40,scrap:35},38,'pit'],
 ['haulage','Haulage','Carts carry 50% more and move 20% faster',{wood:80,scrap:35},38,'transporter',1],
 ['forgers','Hot furnaces','Smelters and stills work twice as fast',{stone:80,scrap:35},38,'smelter',1],
 ['convoy','Convoys','Every cart shed has room for 2 more transporters',{wood:120,scrap:60},55,'shed',2],
 ['alloy','Fine alloys','Smelters and stills use half as much',{stone:110,scrap:60},55,'iron',2]],
Survivors:[
 ['coats','Padded coats','Survivors have 25% more health',{wood:25,food:15},20,'armour'],
 ['edge','Sharp spears','Survivors hit 30% harder up close',{stone:25,scrap:10},22,'weapon'],
 ['first','First aid','The fallen last twice as long, and the hurt recover 50% faster',{food:25,scrap:12},24,'medic'],
 ['shield','Shields','Soldiers take 30% less damage',{wood:40,iron:6},34,'guard'],
 ['sbow','Soldier crossbows','Soldiers shoot from 6 squares away, then fight up close',{wood:50,scrap:35,iron:8},40,'xbow'],
 ['plate','Iron plate','Survivors have 40% more health',{iron:25,scrap:30},44,'smith'],
 ['steel','Steel swords','Soldiers hit 60% harder up close',{iron:35,scrap:30,fuel:8},55,'dmg'],
 ['mayor','Town mayor','Unlocks a mayor, who gives out jobs and puts up buildings for you',{wood:50,food:50,scrap:30},34,'mayor'],
 ['phalanx','Shield wall','Soldiers take 40% less damage',{wood:60,iron:8},40,'guard',1],
 ['raid','Raiders','Soldiers hit 50% harder',{scrap:45,iron:8},40,'patrol',1],
 ['thorns','Spiked shields','Anything that hits a soldier gets hurt back',{wood:80,iron:18},55,'barbed',2],
 ['fury','Blood rush','Soldiers strike 40% faster',{scrap:70,iron:18},55,'weapon',2]],
Frontier:[
 ['foreman','Foremen','Unlocks a job that builds and runs far drop-offs for you',{wood:50,stone:30,scrap:15},24,'foreman'],
 ['blueprint','Outpost plans','Unlocks ready-made outposts, under Work in Build',{wood:50,stone:30,scrap:20},26,'blueprint'],
 ['lookout','Field glasses','Scouts find things 50% faster and see further',{wood:30,scrap:25},26,'scout'],
 ['shaft','Shaft mining','Unlocks the shaft mine, for iron ore that never runs out',{wood:60,stone:60,scrap:35},38,'mine'],
 ['horses','Horses','Unlocks horse carts: faster than wagons, and they eat food instead of fuel',{wood:40,food:60,scrap:25},36,'horse'],
 ['stores','Warehouses','Every drop-off holds 300',{wood:110,stone:80,scrap:45},42,'depot'],
 ['deep','Deep shafts','Shaft mines give twice as much ore',{wood:80,iron:25,scrap:70},55,'drill'],
 ['forest','Forestry','Unlocks the forester\'s lodge, for wood that never runs out',{wood:80,stone:40,scrap:35},38,'lodge'],
 ['strong','Strongholds','Everything outside the camp takes half the damage',{wood:70,stone:70},40,'wall',1],
 ['paths','Pathfinders','Everyone walks 25% faster',{wood:50,food:50,scrap:20},40,'boots',1],
 ['mending','Self-reliance','Everything outside the camp slowly repairs itself when left alone',{wood:100,stone:100},55,'engineer',2],
 ['trails','Trail packs','You, your gatherers and your carts carry 50% more',{wood:80,food:70,scrap:35},55,'bag',2]]};
/* how quick and cheap research is, all at once. The rows above are the full price */
const STUDY={time:.75,cost:.8,/* each hut after the first speeds up all of them by this much, up to three */more:.25};
for(const b in TREE)for(const t of TREE[b]){t[4]=Math.round(t[4]*STUDY.time);for(const k in t[3])t[3][k]=Math.ceil(t[3][k]*STUDY.cost)}
/* what each player can choose to be good at */
const ROLE={builder:['Builder','You build and repair twice as fast','builder'],fighter:['Fighter','You do 25% more damage by hand, with a bow and on a stand','patrol'],medic:['Medic','You revive people twice as fast, and heal anyone near you','medic'],gatherer:['Gatherer','You gather 40% faster and carry 25% more','gatherer']};
/* z = size of attacks, hp = enemy health, d = enemy damage, b = extra boss health on top */
/* squares across, for the ways to play that start from nothing */
const SIZE={80:['Standard','Everything is close by'],104:['Medium','More to find, further out'],128:['Large','A lot more to find, a long way from home. Carts and drop-offs matter']},SIZED=['camp','rival','horde'];
const DIFF=[{n:'Easy',z:.7,hp:.8,d:.75,b:.7,t:'Smaller attacks, and weaker enemies and bosses'},{n:'Normal',z:1,hp:1,d:1,b:1,t:'How the game is meant to be'},{n:'Hard',z:1.35,hp:1.15,d:1.2,b:1.15,t:'Bigger attacks, and tougher enemies'},{n:'Extra hard',z:1.75,hp:1.3,d:1.4,b:1.35,t:'Huge attacks that hit much harder. For when Hard feels safe'}];
const LAND={forest:['Forest','Open ground on every side'],river:['River','A river runs past the camp, with three crossings to hold'],town:['Ruined town','Old walls to hide behind or mine for stone and scrap, but little wood'],island:['Island','Water all round, and three bridges in']};
/* a nest: its health, how strong its guards are however early you go (as if it were this day), how much harder they hit, how long before it heals once left alone and how fast,
   seconds between calls for help, and what climbs out at each quarter of its health. Most of this stays the same all game, so your gear is what makes it easier */
/* crowd = how much more of its health each extra player nearby has to get through */const NEST={crowd:1.1,/* the share of its damage a gun does to one */gun:.35,/* from this day its guards hit this much harder than usual, instead of `d` */late:[20,1.05],hp:3000,lv:18,d:1.35,rest:6,heal:.04,call:3.2,most:14,wave:[['run',5],['boss',1],['brute',3]]};
/* a Bloater's blast: r = how far walls are destroyed, far = how far they crack, near = how far other buildings are hit, crack and hit = the share of full health lost */
/* fuse = seconds it hisses before going off. hunt = how far off it goes for people, light = how close it gets before it stops, calm = how far they have to get for it to give up */
const BURST={fuse:1.5,hunt:7,light:1.9,/* and to a building: right up against it, or the blast takes fewer walls */wall:1.3,calm:3.6,/* what it does to people beside it */you:34,r:1.9,near:3.4,far:4,crack:.5,hit:.7,fire:100};
/* an empty den fills again: days = the soonest, p = the chance each morning after that */
const DEN={days:5,p:.25};
/* where the infirmary's beds stand round it */
const BEDS=[[-1.3,1.15],[0,1.45],[1.3,1.15],[-1.3,-.35],[1.3,-.35]];
/* a campaign chapter that asks for nests has smaller ones */
const nestK=()=>gs.gm=='story'&&chap().nest||1,nestHp=()=>NEST.hp*nestK();
const ZK={walk:{n:'Walker',c:0x6f9160,s:1,h:1,sp:1.65,d:10,g:1},run:{n:'Sprinter',c:0xb6c15a,s:.85,h:.55,sp:3.6,d:9,g:1},brute:{n:'Brute',c:0x59704f,s:1.55,h:4.5,sp:1.15,d:26,g:4},plate:{n:'Armoured',c:0x7f8a86,s:1.1,h:1.7,sp:1.25,d:13,g:4},drown:{n:'Drowned',c:0x5b9488,s:1.05,h:1.5,sp:1.2,d:12,g:3},ice:{n:'Frozen',c:0x9cc4d6,s:1.05,h:2.2,sp:1.05,d:14,g:3},spit:{n:'Spitter',c:0xa35fa8,s:1,h:1,sp:1.3,d:10,g:2},bloat:{n:'Bloater',c:0xc79a3f,s:1.35,h:1.8,sp:1.05,d:10,g:2},choke:{n:'Choker',c:0x7d9440,s:1.15,h:2.4,sp:1.2,d:9,g:3},scream:{n:'Screamer',c:0xd9cfc4,s:1.05,h:1.3,sp:2,d:8,g:3},grub:{n:'Crop eater',c:0xd07f7a,s:.8,h:.9,sp:2.1,d:9,g:2},boss:{n:'Giant',c:0x8c3b34,s:2.7,h:11,sp:.85,d:42,g:25,b:'It hits very hard'},
 /* bosses take turns, one every five days */
 ram:{n:'Wallbreaker',c:0x7a6a58,s:2.3,h:9,sp:1,d:20,g:25,b:'It smashes walls and gates four times faster'},caller:{n:'Howler',c:0x8f5f9c,s:2.1,h:7,sp:.9,d:16,g:25,b:'It keeps calling more zombies until it falls'},douse:{n:'Drencher',c:0x4f86a0,s:2.2,h:7.5,sp:1.15,d:34,g:25,b:'It heads for your campfire and drenches it from a distance'},
 /* someone you lost, back in their own clothes */
 back:{n:'Fallen friend',c:0x7f9a72,s:1,h:2,sp:1.7,d:12,g:0},rogue:{n:'Rival fighter',c:0xe0b48c,s:1,h:1.5,sp:2.2,d:11,g:4},wolf:{n:'Wolf',c:0x6d7076,s:1,h:1.5,sp:5.2,d:12,g:0}};
/* a Choker's cloud: how far it reaches, and how much is left of the speed and strength of whoever is in it */
const CLOUD={r:3.4,k:.55};
const ZONE={quarry:['Quarry','Rich stone and iron ore'],wreck:['Wreck yard','Fuel and scrap'],grove:['Old grove','Huge trees'],tar:['Tar pits','Oil, bubbling up from below'],ship:['Shipwreck','Search it, and again every few days when the tide has been in'],hosp:['Hospital ship','They were looking for a cure too. Find out how far they got'],icelab:['Frozen lab','They were working on a cure. Search it for samples and notes'],city:['Substation','Copper, if you can strip it out'],den:['Wolf den','Wolves come from here'],nest:['Zombie nest','Destroy all three to win. It heals if you leave, and calls for help if you stay'],rival:['Neighbours','Another camp, trying to survive like you'],cabin:['Cabin','Somebody is still in there']};
const SIDES=['north','east','south','west'],SEASON=['Spring','Summer','Autumn','Winter'],WX={clear:'Clear',rain:'Rain',fog:'Fog',storm:'Storm',cold:'Cold snap',dry:'Drought'},BOSS=['boss','ram','caller','douse'];
/* one colour for each player, host first. Add more to let more people join */
const PCOL=[0xd9623b,0x4f8fd9,0xe0b83c,0x59b39a];
const NAMES='Ash,Bea,Cal,Dot,Eli,Fern,Gus,Hal,Ivy,Jude,Kit,Lou,Mae,Ned,Opal,Pip,Quin,Rue,Sol,Tess,Una,Vic,Wren,Zed,Abe,Bo,Cleo,Dex'.split(',');

/* ================= sound =================
   chop1.mp3 and chop2.mp3 in the sounds folder take turns as snd('chop'). Ones that start with bg- loop in the background */
let AC=null;const BUF={},LOOP={},sT={},VOL={chop:.2,mine:.15,tend:.2,arrow:.2,shot:.14,hit:.28,wall:.2,build:.28,up:.35,boom:.5,dusk:.7,bell:.6,dawn:.3,bad:.4,down:.6,rise:.5,spit:.25,howl:.5,scream:.45,forge:.18,groan:.18,thunder:.6,click:.25,saw:.13,steam:.16,hiss:.5,drill:.13,whistle:.3,zap:.12,cage:.3,cure:.25,swing:.22};
/* here = only on this screen */
function snd(k,here){if(!here)relay('snd',k);if(!AC||!opts.sfx||!Object.hasOwn(BUF,k))return;const t=AC.currentTime;if(t-(sT[k]||-1)<.08)return;sT[k]=t;const o=AC.createBufferSource(),g=AC.createGain();o.buffer=pickR(BUF[k]);o.playbackRate.value=rnd(.93,1.07);g.gain.value=(VOL[k]||.3)*opts.sfx;o.connect(g).connect(AC.destination);o.start()}
function loadSounds(){for(const f in SFX){const k=f.replace(/\d+$/,''),d=AC.decodeAudioData(Uint8Array.from(atob(SFX[f]),c=>c.charCodeAt(0)).buffer,b=>{if(!f.startsWith('bg-'))return void(BUF[k]=BUF[k]||[]).push(b);const o=AC.createBufferSource(),g=LOOP[k.slice(3)]=AC.createGain();g.gain.value=0;o.buffer=b;o.loop=true;o.connect(g).connect(AC.destination);o.start()},()=>{});if(d)d.catch(()=>{})}}
/* birds by day, crickets by night, weather, the fire when you're close, and drums while there are raiders */
function ambience(){if(!AC)return;const on=panel!='pStart'&&!over,r=on&&raid(),wet=wx=='rain'||wx=='storm',v={day:!night&&!wet&&!winter()?.3:0,night:night&&!wet&&!r?.25:0,rain:wet?.4:0,wind:wx=='storm'||wx=='cold'?.35:0,fire:clamp(1-hyp(P.x-C,P.z-C)/9,0,1)*.4,raid:r?.4:0,/* machines running near you */works:on&&solo()?Math.min(.32,blds.filter(b=>b.on&&hyp(b.x-P.x,b.z-P.z)<11).length*.07):0};
 for(const k in LOOP)LOOP[k].gain.setTargetAtTime(on?v[k]*opts.bg:0,AC.currentTime,.8);if(r&&Math.random()<.035)snd('groan',1)}
addEventListener('pointerup',()=>{try{if(!AC){AC=new(window.AudioContext||webkitAudioContext)();loadSounds()}if(!document.hidden)AC.resume()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))snd('click',1)});
