/* ================= Solo world: its numbers =================
   A big open world where machines do the work. The rules are in 4solo.js and the screens in 5world.js */
/* size = squares across. grid = how far a windmill reaches. heat = how fast noise builds up. horde = first big one, then the fewest and most nights between them */
const SW={size:240,grid:8,heat:.02,horde:[5,4,7],most:130,
 /* lead = seconds of warning before zombies set off. gap = seconds between daytime attacks, fewest and most. hp and dmg = how much tougher they are than in a camp */
 lead:12,/* and with a lookout */look:30,gap:[80,160],hp:1.2,dmg:1.2,
 /* once danger passes late, every zombie gets this much tougher for each step, and hordes grow by an extra swell */
 late:7,tough:.04,swell:2,
 /* age = how much danger each new age adds. again = the first night with a second attack before morning. friend = how much bigger attacks get for each extra player. */
 age:1,again:8,friend:.3,
 /* apart = the fewest seconds between one attack setting out and the next. Twice that if the last one is still being fought. nest = what each nest you clear leaves of every attack */
 /* ramp = the size of small attacks just after a horde, and just before the next */ramp:[.4,1.7],apart:45,nest:.88,
 /* food = what each player eats a morning, larder = what you start with, heal = health from 1 food by the fire, reap = how fast a harvester works a plot next to you doing it */
 food:6,larder:12,heal:12,reap:.08};
/* what only this world has, on top of the usual resources */
const RKS=['plank','gear','oil','steel','copper','circuit','sample','serum'];
Object.assign(B,{
 bench:{n:'Workbench',tab:'Basics',c:{wood:20,stone:8},hp:140,t:5,room:0,d:'Learn new machines here, and build weapons from parts.'},
 lookout:{n:'Lookout',tab:'Basics',c:{wood:15},hp:80,t:3,room:0,d:'Spots attacks half a minute before they set off. Orange arrows on the ground then show which way they\'re coming from. One is enough.'},
 fire:{n:'Move the campfire',tab:'Basics',hp:1,t:0,room:1,d:'Moves your campfire here. The zombies lose your trail, so the next horde comes a day later and is a day weaker. The first move is half price, and each one after costs more.'},
 store:{n:'Store',tab:'Basics',c:{wood:20,stone:5},hp:140,t:3,room:0,d:'Takes whatever the machines touching it make, and anything a belt brings. You can unload here too. Tap it to send something back out on a belt.'},
 belt:{n:'Belt',tab:'Basics',c:{wood:1},hp:30,t:.2,room:0,need:'belts',d:'Drag from one machine to the next. It carries things the way you drag. Tap one to turn or split it.'},
 furnace:{n:'Furnace',tab:'Make',c:{stone:40,wood:10},hp:170,t:6,room:0,need:'kiln',d:'Turns 1 ore and 1 wood into 1 iron. Load it by hand or by belt. It needs no power.'},
 windmill:{n:'Windmill',tab:'Power',c:{wood:50,stone:20,iron:4},hp:150,t:7,room:0,need:'wind',d:'Powers 3 machines within 8 squares, for free. Where windmills overlap, they share the work. The lamp on a machine is green when it has power.'},
 feller:{n:'Tree feller',tab:'Gather',c:{wood:40,iron:6},hp:130,t:6,room:0,need:'wind',d:'Cuts wood from trees within 4 squares and replants as it goes, so they never run out. Faster with 4 trees or more.'},
 breaker:{n:'Rock breaker',tab:'Gather',c:{wood:30,stone:20,iron:8},hp:150,t:6,room:0,need:'breaker',d:'Chips stone and ore from rocks within 4 squares, and never runs out. Faster with 4 rocks or more.'},
 sawmill:{n:'Sawmill',tab:'Make',c:{wood:50,iron:6},hp:140,t:6,room:0,need:'sawmill',d:'Cuts 2 wood into 1 plank.'},
 toolmaker:{n:'Toolmaker',tab:'Make',c:{plank:20,stone:20,iron:8},hp:140,t:7,room:0,need:'toolmaker',d:'Turns 1 plank and 1 iron into 1 gear. Later machines need a lot of these, so build two.'},
 reaper:{n:'Harvester',tab:'Food',c:{wood:20,plank:15,iron:4},hp:120,t:6,room:0,need:'reaper',d:'Works up to 6 farm plots within 2 squares, day and night.'},
 cross:{n:'Belt crossing',tab:'Basics',c:{plank:4,gear:1},hp:60,t:1,room:0,need:'cross',d:'Belts carry straight on through it, both ways at once. Build it where two belts meet, or tap a belt to turn it into one.'},
 boiler:{n:'Boiler',tab:'Power',c:{stone:60,iron:25,gear:8},hp:220,t:8,room:0,need:'steam',d:'Burns wood or oil to power 9 machines within 12 squares. Oil lasts five times longer. It only burns while something is using it, and it is very loud.'},
 pump:{n:'Oil pump',tab:'Gather',c:{plank:20,iron:15,gear:6},hp:150,t:7,room:0,need:'steam',d:'Draws oil from tar pits within 4 squares, and never runs out. Faster with 4 pits or more.'},
 bore:{n:'Steam drill',tab:'Gather',c:{steel:12,gear:8,stone:30},hp:200,t:8,room:0,need:'bore',d:'Digs iron ore out of the ground, twice as fast as a rock breaker. It works anywhere in the hills or the snow, with no rocks needed.'},
 steelworks:{n:'Steelworks',tab:'Make',c:{stone:60,iron:20,gear:8},hp:200,t:8,room:0,need:'steelworks',d:'Turns 2 iron and 1 oil into 1 steel. Keep an oil pump and two furnaces feeding it.'},
 steamgun:{n:'Steam cannon',tab:'Defence',c:{steel:15,gear:10,stone:20},hp:260,t:8,room:0,need:'steamgun',d:'Fires iron at groups within 11 squares, and hits everything near where it lands. Feed it iron by belt or by hand.'},
 dynamo:{n:'Generator',tab:'Power',c:{steel:20,gear:15,copper:10},hp:240,t:8,room:0,need:'electric',d:'Burns oil to power 18 machines. It feeds anything within 8 squares, and any pylon within 12. Loud.'},
 pylon:{n:'Pylon',tab:'Power',c:{steel:2,copper:2},hp:90,t:2,room:0,need:'electric',d:'Carries power up to 12 squares to the next pylon, and gives it to machines within 8.'},
 solar:{n:'Solar panel',tab:'Power',c:{steel:6,copper:6,circuit:4},hp:90,t:5,room:0,need:'solar',d:'Powers 4 machines by day. It makes no noise and needs no fuel, but does nothing at night.'},
 salvager:{n:'Salvager',tab:'Gather',c:{steel:10,gear:10},hp:170,t:7,room:0,need:'electric',d:'Strips copper from the wrecks in the dead city within 4 squares, and never runs out. Faster with 4 wrecks or more.'},
 assembler:{n:'Assembler',tab:'Make',c:{steel:20,gear:15,copper:10},hp:180,t:8,room:0,need:'assembler',d:'Turns 2 copper and 1 gear into 1 circuit.'},
 tesla:{n:'Shock tower',tab:'Defence',c:{steel:15,copper:10,circuit:10},hp:240,t:8,room:0,need:'tesla',d:'Lightning that jumps between 4 zombies and goes straight through armour. Needs no ammo, but uses as much power as 3 machines.'},
 drone:{n:'Drone pad',tab:'Defence',c:{steel:12,circuit:14},hp:150,t:8,room:0,need:'drone',d:'Mends buildings and reloads guns within 14 squares, from your stores. Uses as much power as 2 machines.'},
 lab:{n:'Laboratory',tab:'Make',c:{steel:25,circuit:15,copper:15},hp:200,t:9,room:0,need:'lab',d:'Turns 1 sample and 2 food into 1 serum. Uses as much power as 2 machines. It eats the same food you do, so grow plenty. Samples come from the frozen labs in the snow, and from cages.'},
 fisher:{n:'Fishing hut',tab:'Food',c:{plank:30,steel:12,gear:10},hp:150,t:8,room:0,need:'fishing',d:'Hauls in fish day and night, in any weather, with no farm. Build it on the coast, right by the sea. Best with open water all along one side.'},
 cure:{n:'Cure machine',tab:'Make',c:{steel:100,circuit:80,gear:50,copper:60,plank:40,serum:20},hp:900,t:20,room:0,need:'cure',d:'Turns serum into a cure for everyone. It only works in the dark, and it has to work for five nights. Every one of those nights a horde comes for it from all sides. It needs as much power as 6 machines and about 23 serum a night, so fill it before dusk.'},
 cage:{n:'Cage',tab:'Defence',c:{steel:12,gear:8,circuit:2},hp:300,t:7,room:0,need:'cage',d:'Grabs ordinary zombies that pass within 4 squares, one at a time, for 6 samples each. Guards only count once you\'ve lured them 12 squares from their post. Put it outside your walls on the way they come, with a belt to a store or a laboratory. They can\'t break it, and it needs no power.'},
 darter:{n:'Dart tower',tab:'Defence',c:{steel:18,circuit:12,serum:6},hp:240,t:8,room:0,need:'darter',d:'One dart turns any ordinary zombie back into a person, however tough it is. It only hurts big ones. Uses 1 serum a shot.'},
 thrower:{n:'Stone thrower',tab:'Defence',c:{plank:25,iron:8,gear:4},hp:160,t:7,room:0,need:'thrower',d:'Throws stones at anything within 8 squares, all by itself. Feed it stone by belt or by hand.'}});
/* p = needs power. burn = what it burns, and for how many seconds each. range = it shoots, and splash = how wide the hit is. i = what one go uses, o = what it makes, s = seconds a go. near = what has to be around it. z = noise */
const MACH={bench:{},lookout:{},store:{},furnace:{i:{ore:1,wood:1},o:['iron',1],s:3.5,z:1},windmill:{z:1},feller:{p:1,near:['wood'],o:['wood',1],s:1.1,z:2},breaker:{p:1,near:['stone','ore','ruin'],o:['stone',1],s:.8,z:3},
 sawmill:{p:1,i:{wood:2},o:['plank',1],s:1.4,z:3},toolmaker:{p:1,i:{plank:1,iron:1},o:['gear',1],s:4,z:2},reaper:{p:1,z:1,o:['food',1]},/* hold = samples from one zombie, grab = how close it has to be, far = how far a guard has to be from its post */lab:{p:1,load:2,i:{sample:1,food:2},o:['serum',1],s:5,z:1},cage:{o:['sample',1],s:4,hold:6,grab:1.9,far:12,/* how many squares' walk away it can draw a zombie off its path */pull:4,z:2},fisher:{p:1,o:['food',1],s:5,z:1},/* cap = how much it can be loaded with. The rest is in 4solocure.js */cure:{p:1,load:6,i:{serum:1},cap:40},darter:{p:1,i:{serum:1},range:10,dmg:150,cure:1,rate:2.2},thrower:{p:1,i:{stone:1},range:8,dmg:17,rate:1.1},
 boiler:{burn:{wood:5,oil:25},z:5},pump:{p:1,near:['oil'],o:['oil',1],s:2.5,z:2},bore:{p:1,o:['ore',1],s:.8,z:5},steelworks:{p:1,i:{iron:2,oil:1},o:['steel',1],s:3,z:4},steamgun:{p:1,i:{iron:1},range:11,dmg:42,splash:1.8,rate:1.7,z:0},
 dynamo:{burn:{oil:18},z:4},pylon:{},solar:{},salvager:{p:1,near:['copper'],o:['copper',1],s:1.6,z:3},assembler:{p:1,i:{copper:2,gear:1},o:['circuit',1],s:4,z:2},/* load = how many machines' worth of power it takes */tesla:{p:1,load:3,range:9,dmg:32,chain:4,rate:1.2},drone:{p:1,load:2,z:1,mend:14}};
for(const t of[...Object.keys(MACH),'belt','cross','fire'])B[t].solo=1;
/* moving the campfire costs more each time */
/* half price, then full price, then 2, 3, 4 times that */Object.defineProperty(B.fire,'c',{get(){const n=gs&&gs.w&&gs.w.mv||.5;return{wood:200*n,stone:200*n,iron:Math.ceil(25*n)}}});
{const d=B.trap.d;Object.defineProperty(B.trap,'d',{get:()=>solo()?'Stops zombies, and hurts them while they break through. The spikes drop to let you walk over.':d})}
const BUILD_S=['wall','gate','trap','farm'];/* the ordinary buildings that fit here */
/* the ages. Each list is [key, name, what it does, cost, picture]. The last thing in an age opens the next. A sixth entry is what you have to do first */
const AGES=[{n:'Hand',i:'tools',l:[
 ['tools','Better tools','You chop and mine 40% faster',{wood:30,stone:20},'tools'],
 ['belts','Rope belts','Unlocks belts, which carry things for you',{wood:40,stone:10},'belt'],
 ['spikes','Spikes','Unlocks spike traps, and walls hurt attackers a little',{wood:40,stone:30},'trap'],
 ['kiln','Furnace','Unlocks the furnace. Bring ore from the hills to make iron',{stone:50,wood:20},'furnace'],
 ['stone','Stone walls','Walls and gates have 2.2x health, and cost stone instead of wood',{stone:80,iron:4},'wall'],
 ['wind','The age of wind','Unlocks windmills and the tree feller, and opens the next age',{wood:80,stone:60,iron:12},'windmill']]},
 {n:'Wind',i:'windmill',key:'wind',l:[
 ['breaker','Rock breaker','Unlocks a machine that breaks rocks for stone and ore',{wood:60,iron:10},'breaker'],
 ['sawmill','Sawmill','Unlocks a machine that saws planks',{wood:60,iron:8},'sawmill'],
 ['reaper','Harvester','Unlocks a machine that farms for you',{plank:20,iron:6},'reaper'],
 ['toolmaker','Toolmaker','Unlocks a machine that makes gears',{plank:22,iron:8},'toolmaker'],
 ['thrower','Stone thrower','Unlocks a machine that guards itself',{plank:30,gear:6},'thrower'],
 ['quickb','Quick belts','Belts run 60% faster',{plank:20,gear:12},'speed'],
 ['cross','Belt crossing','Belts can cross over each other',{plank:20,gear:6},'cross'],
 ['sails','Bigger sails','Every windmill powers 5 machines, up from 3',{plank:50,gear:12},'windmill'],
 ['steam','The age of steam','Unlocks boilers and the oil pump, and opens the next age. The oil is in the marsh',{plank:60,gear:20,iron:40,oil:10},'boiler']]},
 {n:'Steam',i:'boiler',key:'steam',l:[
 ['steelworks','Steelworks','Unlocks a machine that makes steel from iron and oil',{iron:30,gear:10,oil:10},'steelworks'],
 ['bore','Steam drill','Unlocks a drill that digs ore anywhere in the hills',{steel:12,gear:15},'bore'],
 ['steamgun','Steam cannon','Unlocks a cannon that hits whole groups by itself',{steel:20,gear:15},'steamgun'],
 ['steelw','Steel plating','Walls and gates have twice the health again, and need some iron as well as stone',{steel:20,stone:80},'wall'],
 ['oiled','Oiled gears','Machines that use power work 40% faster',{oil:50,gear:25},'oil'],
 ['blast','Hot blast','Furnaces work 40% faster',{steel:15,stone:60,gear:10},'furnace'],
 ['pressure','High pressure','Every boiler powers 14 machines, up from 9',{steel:25,gear:20},'boiler'],
 ['electric','The age of electricity','Unlocks generators, pylons and the salvager, and opens the next age. The copper is in the dead city',{steel:30,gear:25,copper:20},'dynamo']]},
 {n:'Electric',i:'tesla',key:'electric',l:[
 ['assembler','Assembler','Unlocks a machine that makes circuits',{steel:20,copper:25},'assembler'],
 ['solar','Solar panels','Unlocks silent power that needs no fuel',{circuit:10,steel:15},'solar'],
 ['tesla','Shock tower','Unlocks a tower that throws lightning, and needs no ammo',{circuit:20,steel:25},'tesla'],
 ['drone','Drones','Unlocks a pad whose drone mends and reloads for you',{circuit:20,gear:20},'drone'],
 ['quiet','Silencers','Every machine makes 40% less noise',{circuit:12,oil:40},'noise'],
 ['motors','Electric motors','Machines that use power work 40% faster again',{circuit:30,copper:50},'speed'],
 ['blastf','Blast furnace','Furnaces work 40% faster again',{steel:30,circuit:15,copper:25},'furnace'],
 ['hvolt','High voltage','Every generator powers 30 machines, up from 18',{circuit:25,copper:40},'pylon'],
 ['coat','Heated coats','The cold of the snow can\'t hurt you',{circuit:8,copper:15},'coat'],
 ['lab','The age of the lab','Unlocks the laboratory, and opens the next age. The samples are in the snow, high up past the hills',{circuit:60,steel:60,sample:15},'lab']]},
 {n:'Lab',i:'lab',key:'lab',l:[
 ['cage','Cages','Unlocks a cage that catches zombies alive, for samples. The labs in the snow run out, and this doesn\'t',{steel:20,circuit:10,sample:5},'cage'],
 ['lamps','Grow lamps','Crops grow 60% faster, and winter doesn\'t slow them',{circuit:20,copper:30},'lamps'],
 ['fishing','Fishing huts','Unlocks a machine that brings in food from the sea',{gear:20,steel:20,plank:40},'fisher'],
 ['vaccine','Vaccine','You and your friends have 50% more health',{serum:15,food:40},'vaccine'],
 ['darter','Dart tower','Unlocks a tower that turns zombies back into people',{serum:15,steel:25,circuit:15},'darter'],
 ['scent','Scent mask','Every attack but the hordes is a third smaller',{serum:20,oil:40},'scent'],
 ['cure','The cure','Unlocks the cure machine. The plans are on the hospital ship, on the coast',{serum:40,circuit:40,steel:60},'cure','Find the hospital ship']]},
 {n:'The cure',i:'cure',key:'cure',l:[
 ['battery','Backup battery','The cure machine runs for 30 seconds without power',{circuit:30,copper:40},'battery'],
 ['casing','Armoured casing','The cure machine has twice the health',{steel:60},'casing'],
 ['volun','Call for help','Two people come to fight beside you on the nights the machine runs, and one more for every three you\'ve cured, up to ten',{serum:10,food:60},'volun']]}];
/* weapon parts. d = damage, r = time between hits, far = extra reach, all = hits a whole group, chop and mine = how much faster it gathers, burn = damage a second, shove = how far it knocks them, pierce = goes through armour, leech = health back from each kill, and it cures what it kills. zap = the share of a hit that jumps on to two more.
   s draws the part, for a picture 100 wide and 40 high with the handle running left to right */
const PART={h:{
 rock:{n:'Rock',d:17,c:{stone:6},s:'<path fill="#8d8e88" d="M72 8l14 2 8 9-5 12-15 2-8-10z"/><path fill="#a9aaa3" d="M72 8l14 2-6 8-12 2z"/>'},
 axe:{n:'Axe',d:25,chop:1.7,c:{stone:14,wood:6},s:'<path fill="#b7bcc0" d="M74 16c-1-8 2-13 6-15 9 3 14 11 13 20-6 1-13 0-19-1z"/><path fill="#dfe3e6" d="M80 1c9 3 14 11 13 20l-4 0c1-8-3-14-9-20z"/>'},
 pick:{n:'Pick',d:21,mine:1.7,c:{stone:18},s:'<path fill="#8f979c" d="M78 16L80 1c8 9 11 21 4 38l-6-15z"/>'},
 spike:{n:'Spike',d:29,far:.5,c:{scrap:8,stone:6},s:'<path fill="#c9ced2" d="M70 13l28 7-28 7z"/>'},
 saw:{n:'Saw',d:30,all:1,chop:1.3,c:{iron:10},s:'<circle fill="#b7bcc0" cx="82" cy="20" r="13"/><path fill="#8f979c" d="M82 3l4 6h-8zM82 37l4-6h-8zM65 20l6-4v8zM99 20l-6-4v8zM70 8l7 2-5 5zM94 8l-7 2 5 5zM70 32l7-2-5-5zM94 32l-7-2 5-5z"/><circle fill="#5b5b60" cx="82" cy="20" r="3"/>'},
 maul:{n:'Maul',d:62,r:1.7,shove:1.2,mine:1.3,c:{iron:16},s:'<rect fill="#5b5b60" x="72" y="3" width="20" height="34" rx="3"/><path fill="#7d7e86" d="M72 6h20v5H72z"/>'},
 blade:{n:'Steel blade',d:52,far:.3,c:{steel:8},s:'<path fill="#8fa3b0" d="M64 14h24l12 6-12 6H64z"/><path fill="#dfe8ee" d="M64 14h24l12 6H64z"/><rect fill="#59636b" x="61" y="9" width="4" height="22" rx="1"/>'},
 volt:{n:'Shock blade',d:50,r:.85,all:1,c:{steel:8,circuit:5},s:'<path fill="#40484e" d="M62 14h30l8 6-8 6H62z"/><path fill="none" stroke="#7fe0ff" stroke-width="2.500" d="M64 20l7-4 5 8 6-8 5 8 7-4"/><rect fill="#d08a4a" x="58" y="9" width="5" height="22" rx="1"/>'},
 needle:{n:'Serum needle',d:42,far:.6,pierce:1,c:{steel:10,serum:6},s:'<rect fill="#c9ced2" x="60" y="12" width="4" height="16"/><rect fill="#e4eef0" x="64" y="13" width="18" height="14" rx="2"/><rect fill="#4fd0a0" x="66" y="15" width="12" height="10"/><path fill="#c9ced2" d="M82 17l18 3-18 3z"/>'},
 chain:{n:'Chainsaw',d:26,r:.6,all:1,chop:2.2,c:{steel:12,gear:8},s:'<rect fill="#d9623b" x="60" y="9" width="16" height="22" rx="3"/><path fill="#8fa3b0" d="M76 14h20a5 6 0 0 1 0 12H76z"/><path fill="none" stroke="#30363a" stroke-width="2.500" stroke-dasharray="3 2" d="M76 13h20a6 7 0 0 1 0 14H76"/>'}},
l:{
 stick:{n:'Stick',c:{wood:4},s:'<rect fill="#6b4a2f" x="14" y="17" width="64" height="6" rx="2"/>'},
 pole:{n:'Long pole',a:'long',far:.7,r:1.12,c:{wood:16},s:'<rect fill="#8a6239" x="0" y="17.500" width="78" height="5" rx="2"/>'},
 grip:{n:'Bound grip',a:'balanced',r:.8,c:{plank:8},s:'<rect fill="#a0754a" x="14" y="16" width="64" height="8" rx="2"/><path fill="#e9e2cf" d="M18 15h4v10h-4zM25 15h4v10h-4zM32 15h4v10h-4z"/>'},
 spring:{n:'Sprung',a:'sprung',r:.62,c:{plank:6,gear:4},s:'<rect fill="#a0754a" x="14" y="17" width="64" height="6" rx="2"/><path fill="none" stroke="#c9ced2" stroke-width="3" d="M42 13l5 14 5-14 5 14 5-14 5 14"/>'},
 piston:{n:'Steam piston',a:'steam',d:1.35,shove:.8,c:{steel:8,gear:6},s:'<rect fill="#8fa3b0" x="14" y="18" width="64" height="4"/><rect fill="#59636b" x="24" y="13" width="30" height="14" rx="3"/><path fill="#e0a63c" d="M28 13h4v14h-4zM46 13h4v14h-4z"/>'}},
x:{
 '':{n:'Nothing',c:{},s:''},
 nails:{n:'Nails',a:'spiked',d:1.25,c:{scrap:12},s:'<path stroke="#dfe3e6" stroke-width="2.500" d="M68 12l-4-9M62 13l-6-8M68 28l-4 9M62 27l-6 8"/>'},
 rag:{n:'Burning rag',a:'burning',burn:9,c:{wood:10,scrap:6},s:'<path fill="#f08a3c" d="M60 24c-4-9 4-12 4-21 9 7 10 14 4 21z"/><path fill="#ffe08a" d="M63 24c-2-5 2-6 2-10 4 4 4 7 1 10z"/>'},
 tar:{n:'Flaming tar',a:'flaming',burn:24,c:{oil:12},s:'<path fill="#d9482b" d="M56 26c-6-12 5-15 4-25 12 8 14 18 6 25z"/><path fill="#ffb347" d="M60 26c-4-7 3-9 2-15 7 6 7 11 2 15z"/><ellipse fill="#1d1a22" cx="62" cy="26" rx="7" ry="3"/>'},
 cell:{n:'Power cell',a:'charged',d:1.2,zap:.5,c:{circuit:6,copper:8},s:'<rect fill="#d08a4a" x="54" y="11" width="12" height="18" rx="2"/><path fill="#7fe0ff" d="M61 13l-4 8h3l-1 6 5-8h-3z"/>'},
 vial:{n:'Healing vial',a:'healing',leech:6,c:{serum:8},s:'<rect fill="#e4eef0" x="54" y="11" width="12" height="18" rx="3"/><rect fill="#4fd0a0" x="56" y="17" width="8" height="10" rx="2"/><path fill="#fff" d="M59 18h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>'},
 weight:{n:'Lead weight',a:'heavy',d:1.12,shove:.9,c:{iron:6},s:'<rect fill="#40484e" x="58" y="12" width="9" height="16" rx="2"/>'}}};
/* ways to lose */
const DIE={bed:['Wake by the fire','You drop what you carried and wake up. The world never ends','rest'],few:['Three lives','You wake weaker each time, and the third is the last','hp'],one:['One life','See how many days you can last','grave']};
