/* ================= Solo world: its numbers =================
   A big open world where machines do the work. The rules are in 4solo.js and the screens in 5world.js */
/* size = squares across. grid = how far a windmill reaches. heat = how fast noise builds up. horde = first big one, then the fewest and most nights between them */
const SW={size:240,grid:8,heat:.02,horde:[6,5,8],most:80};
/* what only this world has, on top of the usual resources */
const RKS=['plank','gear'];
Object.assign(B,{
 bench:{n:'Workbench',tab:'Machines',c:{wood:20,stone:8},hp:140,t:5,room:0,d:'Learn new machines here, and build weapons from parts.'},
 store:{n:'Store',tab:'Machines',c:{wood:20,stone:5},hp:140,t:3,room:0,d:'Belts that run into it fill your stores, and you can unload here too. Tap it to send something back out on a belt.'},
 belt:{n:'Belt',tab:'Machines',c:{wood:1},hp:30,t:.2,room:0,need:'belts',d:'Drag from one machine to the next. It carries things the way you drag.'},
 furnace:{n:'Furnace',tab:'Machines',c:{stone:40,wood:10},hp:170,t:6,room:0,need:'kiln',d:'Turns 1 ore and 1 wood into 1 iron. Needs no wind.'},
 windmill:{n:'Windmill',tab:'Machines',c:{wood:50,stone:20,iron:4},hp:150,t:7,room:0,need:'wind',d:'Powers 3 machines within 8 squares.'},
 feller:{n:'Tree feller',tab:'Machines',c:{wood:40,iron:6},hp:130,t:6,room:0,need:'wind',d:'Cuts wood from trees within 4 squares and replants as it goes, so they never run out. Faster with 4 trees or more.'},
 breaker:{n:'Rock breaker',tab:'Machines',c:{wood:30,stone:20,iron:8},hp:150,t:6,room:0,need:'breaker',d:'Chips stone and ore from rocks within 4 squares, and never runs out. Faster with 4 rocks or more.'},
 sawmill:{n:'Sawmill',tab:'Machines',c:{wood:50,iron:6},hp:140,t:6,room:0,need:'sawmill',d:'Cuts 2 wood into 1 plank.'},
 toolmaker:{n:'Toolmaker',tab:'Machines',c:{plank:30,stone:20,iron:10},hp:140,t:7,room:0,need:'toolmaker',d:'Turns 1 plank and 1 iron into 1 gear.'},
 reaper:{n:'Harvester',tab:'Machines',c:{wood:20,plank:15,iron:4},hp:120,t:6,room:0,need:'reaper',d:'Works up to 6 farm plots within 2 squares, day and night.'},
 thrower:{n:'Stone thrower',tab:'Defence',c:{plank:25,iron:8,gear:4},hp:160,t:7,room:0,need:'thrower',d:'Throws stones at anything within 8 squares, all by itself. Feed it stone by belt or by hand.'}});
/* p = needs a windmill. i = what one go uses, o = what it makes, s = seconds a go. near = what has to be around it. z = noise */
const MACH={bench:{},store:{},furnace:{i:{ore:1,wood:1},o:['iron',1],s:3.5,z:1},windmill:{z:1},feller:{p:1,near:['wood'],o:['wood',1],s:1.1,z:2},breaker:{p:1,near:['stone','ore','ruin'],o:['stone',1],s:1.3,z:3},
 sawmill:{p:1,i:{wood:2},o:['plank',1],s:1.4,z:3},toolmaker:{p:1,i:{plank:1,iron:1},o:['gear',1],s:4,z:2},reaper:{p:1,z:1},thrower:{p:1,i:{stone:1},range:8,dmg:17,rate:1.1}};
for(const t of[...Object.keys(MACH),'belt'])B[t].solo=1;
const BUILD_S=['wall','gate','trap','farm'];/* the ordinary buildings that fit here */
/* the ages. Each list is [key, name, what it does, cost, picture]. The last thing in an age opens the next */
const AGES=[{n:'Hand',i:'tools',l:[
 ['tools','Better tools','You chop and mine 40% faster',{wood:30,stone:20},'tools'],
 ['belts','Rope belts','Unlocks belts, which carry things for you',{wood:40,stone:10},'belt'],
 ['spikes','Spikes','Unlocks spike traps, and walls hurt attackers',{wood:40,stone:30},'trap'],
 ['kiln','Furnace','Unlocks the furnace. Bring ore from the hills to make iron',{stone:50,wood:20},'furnace'],
 ['stone','Stone walls','Walls and gates have 2.2x health',{stone:80,iron:4},'wall'],
 ['wind','The age of wind','Unlocks windmills and the tree feller, and opens the next age',{wood:80,stone:60,iron:12},'windmill']]},
 {n:'Wind',i:'windmill',key:'wind',l:[
 ['breaker','Rock breaker','Unlocks a machine that breaks rocks for stone and ore',{wood:60,iron:10},'breaker'],
 ['sawmill','Sawmill','Unlocks a machine that saws planks',{wood:60,iron:8},'sawmill'],
 ['reaper','Harvester','Unlocks a machine that farms for you',{plank:20,iron:6},'reaper'],
 ['toolmaker','Toolmaker','Unlocks a machine that makes gears',{plank:40,iron:15},'toolmaker'],
 ['thrower','Stone thrower','Unlocks a machine that guards itself',{plank:30,gear:6},'thrower'],
 ['quickb','Quick belts','Belts run 60% faster',{plank:20,gear:12},'speed'],
 ['sails','Bigger sails','Every windmill powers 5 machines, up from 3',{plank:50,gear:12},'windmill']]},
 {n:'Steam',i:'smelter',soon:1},{n:'Electric',i:'floodlight',soon:1},{n:'Lab',i:'clinic',soon:1},{n:'The cure',i:'hp',soon:1}];
/* weapon parts. d = damage, r = time between hits, far = extra reach, all = hits a whole group, chop and mine = how much faster it gathers, burn = damage a second, shove = how far it knocks them.
   s draws the part, for a picture 100 wide and 40 high with the handle running left to right */
const PART={h:{
 rock:{n:'Rock',d:17,c:{stone:6},s:'<path fill="#8d8e88" d="M72 8l14 2 8 9-5 12-15 2-8-10z"/><path fill="#a9aaa3" d="M72 8l14 2-6 8-12 2z"/>'},
 axe:{n:'Axe',d:25,chop:1.7,c:{stone:14,wood:6},s:'<path fill="#b7bcc0" d="M74 16c-1-8 2-13 6-15 9 3 14 11 13 20-6 1-13 0-19-1z"/><path fill="#dfe3e6" d="M80 1c9 3 14 11 13 20l-4 0c1-8-3-14-9-20z"/>'},
 pick:{n:'Pick',d:21,mine:1.7,c:{stone:18},s:'<path fill="#8f979c" d="M78 16L80 1c8 9 11 21 4 38l-6-15z"/>'},
 spike:{n:'Spike',d:29,far:.5,c:{scrap:8,stone:6},s:'<path fill="#c9ced2" d="M70 13l28 7-28 7z"/>'},
 saw:{n:'Saw',d:30,all:1,chop:1.3,c:{iron:10},s:'<circle fill="#b7bcc0" cx="82" cy="20" r="13"/><path fill="#8f979c" d="M82 3l4 6h-8zM82 37l4-6h-8zM65 20l6-4v8zM99 20l-6-4v8zM70 8l7 2-5 5zM94 8l-7 2 5 5zM70 32l7-2-5-5zM94 32l-7-2 5-5z"/><circle fill="#5b5b60" cx="82" cy="20" r="3"/>'},
 maul:{n:'Maul',d:62,r:1.7,shove:1.2,mine:1.3,c:{iron:16},s:'<rect fill="#5b5b60" x="72" y="3" width="20" height="34" rx="3"/><path fill="#7d7e86" d="M72 6h20v5H72z"/>'}},
l:{
 stick:{n:'Stick',c:{wood:4},s:'<rect fill="#6b4a2f" x="14" y="17" width="64" height="6" rx="2"/>'},
 pole:{n:'Long pole',a:'long',far:.7,r:1.12,c:{wood:16},s:'<rect fill="#8a6239" x="0" y="17.500" width="78" height="5" rx="2"/>'},
 grip:{n:'Bound grip',a:'balanced',r:.8,c:{plank:8},s:'<rect fill="#a0754a" x="14" y="16" width="64" height="8" rx="2"/><path fill="#e9e2cf" d="M18 15h4v10h-4zM25 15h4v10h-4zM32 15h4v10h-4z"/>'},
 spring:{n:'Sprung',a:'sprung',r:.62,c:{plank:6,gear:4},s:'<rect fill="#a0754a" x="14" y="17" width="64" height="6" rx="2"/><path fill="none" stroke="#c9ced2" stroke-width="3" d="M42 13l5 14 5-14 5 14 5-14 5 14"/>'}},
x:{
 '':{n:'Nothing',c:{},s:''},
 nails:{n:'Nails',a:'spiked',d:1.25,c:{scrap:12},s:'<path stroke="#dfe3e6" stroke-width="2.500" d="M68 12l-4-9M62 13l-6-8M68 28l-4 9M62 27l-6 8"/>'},
 rag:{n:'Burning rag',a:'burning',burn:9,c:{fuel:6},s:'<path fill="#f08a3c" d="M60 24c-4-9 4-12 4-21 9 7 10 14 4 21z"/><path fill="#ffe08a" d="M63 24c-2-5 2-6 2-10 4 4 4 7 1 10z"/>'},
 weight:{n:'Lead weight',a:'heavy',d:1.12,shove:.9,c:{iron:6},s:'<rect fill="#40484e" x="58" y="12" width="9" height="16" rx="2"/>'}}};
/* ways to lose */
const DIE={bed:['Wake by the fire','You drop what you carried and wake up. The world never ends','rest'],few:['Three lives','You wake weaker each time, and the third is the last','hp'],one:['One life','See how many days you can last','grave']};
