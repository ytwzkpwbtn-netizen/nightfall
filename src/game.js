const VERSION='0.78';
(()=>{
'use strict';
const SPR=window.SPRITES;
const cv=document.getElementById('c');let ctx=cv.getContext('2d',{alpha:false});const MCTX=ctx;
/* performance: frame cap, capped pixel ratio, auto-degrade when the phone struggles */
let perfLvl=0,fpsEma=12,slowT=0;const LOWFX=()=>save.lowfx||perfLvl>0;
const OVC=document.createElement('canvas'),OVX=OVC.getContext('2d');
function beginOv(){const s=0.25,w=Math.max(8,Math.ceil(W*s)),h=Math.max(8,Math.ceil(H*s));if(OVC.width!==w||OVC.height!==h){OVC.width=w;OVC.height=h;}OVX.setTransform(1,0,0,1,0,0);OVX.clearRect(0,0,w,h);OVX.setTransform(w/W,0,0,h/H,0,0);ctx=OVX;}
function endOv(){ctx=MCTX;ctx.imageSmoothingEnabled=true;ctx.drawImage(OVC,0,0,W,H);}
let W=0,H=0,DPR=1,SAT=10,SAB=6,Z=1,VW=0,VH=0,U=1;
const probe=document.createElement('div');
probe.style.cssText='position:fixed;left:0;top:0;width:1px;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
document.body.appendChild(probe);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;
const WIN_TIME=900;
const FU='"UIFont","Trebuchet MS",sans-serif',FT='"TitleFont",serif';
const fpx=s=>Math.max(12,Math.round(s*1.6));

/* ================= SAVE ================= */
const SAVE_KEY='nightfall_survivors_v2';
const defSave=()=>({v:2,gold:0,best:0,bestEndless:0,lv2:{best:0,wins:0,bestEndless:0},runs:0,wins:0,mute:false,nomus:false,vmus:1,vsfx:1,noshake:false,nonums:false,lowfx:false,fps30:false,startW:'bow',wused:{},
  stats:{kills:0,beasts:0,hunters:0,spirits:0,heal:0,elites:0,frenzies:0},
  ach:{},claimed:{},unl:{},seen:{w:{},p:{},k:{},r:{}},bes:{},elites:{},mods:{},shop:{hp:[0,0],dmg:[0,0],spd:[0,0],mag:[0,0],xp:[0,0],gold:[0,0],haste:[0,0],regen:[0,0],armor:[0,0],area:[0,0],crit:[0,0],fate:[0,0],loot:[0,0]}});
let save=defSave();
function loadSave(){
  try{
    const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
    if(s&&s.v===2){
      const d=defSave();
      save=Object.assign(d,s);
      save.stats=Object.assign(d.stats,s.stats||{});
      save.shop=Object.assign(d.shop,s.shop||{});
      if(save.shop.head){const[hm,hr]=save.shop.head;for(let q=0;q<hm*5+hr;q++)save.gold+=Math.round(160*(1+0.28*q));delete save.shop.head;}   // Head Start removed: refund
      {const[fm,fr]=save.shop.fate;if(fm>0||fr>3){for(let q=0;q<fm*5+fr;q++)save.gold+=Math.round(140*(1+0.28*q));save.shop.fate=[0,0];}}   // Fate is now ranks 0-3 only: refund
      if(save.shop.loot&&save.shop.loot[0]>0){save.shop.loot=[0,save.shop.loot[1]];}
      save.ach=s.ach||{};save.unl=s.unl||{};save.mods=s.mods||{};save.wused=s.wused||{};
      if(typeof save.startW!=='string'||!WDEF[save.startW])save.startW='bow';
      save.claimed=s.claimed||Object.assign({},save.ach);
      for(const[a,u]of[['veteran','weapon:flask'],['frenzied','passive:ring'],['apex','passive:twin'],['untouchable','passive:hourglass'],['elite_hunter','passive:ember'],['druid_bane','passive:frost'],['boar_slayer','passive:wrath'],['queen_slayer','passive:eye'],['hound_slayer','passive:spikes'],['trap_master','passive:vial'],['captains_end','passive:feather']])if(save.claimed[a])save.unl[u]=1;   // old saves: everything earned was already applied
      save.seen=Object.assign({w:{},p:{},k:{},r:{}},s.seen||{});save.bes=s.bes||{};save.elites=s.elites||{};
      for(const k of ['gold','best','bestEndless','runs','wins']){if(!(save[k]>=0)||!isFinite(save[k]))save[k]=0;}
      save.lv2=Object.assign({best:0,wins:0,bestEndless:0},s.lv2||{});for(const k of ['best','wins','bestEndless']){if(!(save.lv2[k]>=0)||!isFinite(save.lv2[k]))save.lv2[k]=0;}
      for(const k in d.shop){const v=save.shop[k];if(!Array.isArray(v)||v.length!==2||!(v[0]>=0)||!(v[1]>=0))save.shop[k]=[0,0];}
    }
  }catch(e){
    try{const raw=localStorage.getItem(SAVE_KEY);if(raw)localStorage.setItem(SAVE_KEY+'_corrupt',raw);}catch(e2){}
    save=defSave();
  }
}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
loadSave();

/* ================= SHOP (stat boosts + mastery) ================= */
const SHOP=[
  {id:'hp',name:'Vitality',icon:'heart',inc:3,txt:'max HP',base:50},
  {id:'regen',name:'Recovery',icon:'regen',inc:0.1,unit:' HP/s',txt:'regeneration',base:60,lk:1},
  {id:'armor',name:'Armour',icon:'shield',inc:1.2,txt:'damage resisted',base:80,lk:1},
  {id:'dmg',name:'Might',icon:'might',inc:3,txt:'damage',base:70},
  {id:'haste',name:'Haste',icon:'haste',inc:2,txt:'fire rate',base:90,lk:1},
  {id:'area',name:'Reach',icon:'ring',inc:2.5,txt:'weapon area',base:70,lk:1},
  {id:'crit',name:'Keen Eye',icon:'eye',inc:1.2,txt:'critical chance',base:80,lk:1},
  {id:'spd',name:'Swiftness',icon:'boots',inc:1.5,txt:'move speed',base:50},
  {id:'mag',name:'Magnetism',icon:'magnet',inc:3,txt:'pickup range',base:40},
  {id:'xp',name:'Wisdom',icon:'star',inc:2.5,txt:'XP gained',base:60},
  {id:'gold',name:'Greed',icon:'coin',inc:4,txt:'gold earned',base:60},
  {id:'loot',name:'Luck',icon:'clover',inc:5,txt:'luck',base:90,lk:1,nm:1},
  {id:'fate',name:'Fate',icon:'twin',inc:1,unit:'',txt:'extra rerolls',base:200,lk:1,nm:1,mr:3}
];
const shopMR=d=>d.mr||5,shopLocked=d=>!!d.lk&&!hasU('trait:'+d.id)&&save.shop[d.id][0]===0&&save.shop[d.id][1]===0;
const MAXR=5,MAXM=3,MG=1.7;
const sval=id=>{const d=SHOP.find(x=>x.id===id),[m,r]=save.shop[id]||[0,0];return d.inc*r*Math.pow(MG,m);};
const shopTxt=(d,v)=>'+'+fmtV(v)+(d.unit===undefined?'%':d.unit)+' '+d.txt;
const scost=(d,m,r)=>Math.round(d.base*(1+(d.nm?0.45:0.28)*(m*MAXR+r)));
const fmtV=v=>(Math.round(v*10)/10).toString();

/* ================= CONTENT ================= */
const WDEF={
  bow:{name:'Hunting Bow',tn:['Short Bow','Longbow','War Bow'],icon:'bow',max:7,evos:['stormbow','skyfall'],unl:null,
    lv:['Fires at the nearest foe','More damage','More damage, fires slightly faster','+1 arrow','More damage','More damage, fires slightly faster','Arrows pierce 1 foe']},
  axe:{name:'Throwing Axes',tn:["Woodsman's Axe",'Throwing Axes','Battle Axes'],icon:'axe',max:7,evos:['hatchets'],unl:'weapon:axe',
    lv:['Hurls an axe at a random foe','More damage','Throws slightly faster','+1 axe','Throws slightly faster','More damage','Axes set foes ablaze']},
  thorn:{name:'Thornfield',tn:['Thorn Seeds','Thornfield','Bramble Thicket'],icon:'thorn',max:7,evos:['briar'],unl:'weapon:thorn',
    lv:['Thorns slow and hurt foes','Bigger patch','More damage','+1 patch','Lasts longer','Bigger and meaner','Patches burst into thorns when they fade']},
  wisp:{name:'Wisp Guard',tn:['Lone Wisps','Wisp Guard','Wisp Host'],icon:'wisp',max:7,evos:['choir'],unl:'weapon:wisp',
    lv:['Wisps orbit around you','Burn harder','Wider orbit','+1 wisp','Burn harder','Faster orbit','Wisps shoot down enemy projectiles']},
  lantern:{name:'Ember Lantern',tn:['Tin Lantern','Ember Lantern','Blaze Lantern'],icon:'lantern',max:7,evos:['sunbeacon'],unl:'weapon:lantern',
    lv:['Pulses of fire burst around you','Pulses slightly faster','Wider pulse','Pulses ignite foes','More damage','Wider and hotter','A second, echoing pulse']},
  crescent:{name:'Crescent Blades',tn:['Sickle Blade','Crescent Blades','Lunar Blades'],icon:'moon',max:7,evos:['moonstorm'],unl:'weapon:crescent',
    lv:['A moon blade seeks foes and bounces','Bounces more','More damage','+1 blade','Bounces more','More damage','Blades return to you after bouncing']},
  firefly:{name:'Firefly Swarm',tn:['Glow Jar','Firefly Swarm','Ember Swarm'],icon:'firefly',max:7,evos:['lightswarm'],unl:'weapon:firefly',
    lv:['Fireflies seek out foes and burn them','More damage','Releases slightly faster','+2 fireflies','More damage','Releases slightly faster','Fireflies burst on impact']},
  spore:{name:'Spore Cloud',tn:['Puffball','Spore Cloud','Toxic Cloud'],icon:'spore',max:7,evos:['plaguebloom'],unl:'weapon:spore',
    lv:['A toxic cloud surrounds you','Bigger cloud','More damage','Foes stay poisoned after leaving','Bigger cloud','More damage','Dying foes spread poison to their neighbours']},
  flask:{name:'Bog Flask',tn:['Clay Flask','Bog Flask','Brimstone Flask'],icon:'flask',max:7,evos:['tarpit'],unl:'weapon:flask',
    lv:['Lobs a flask that splashes foes and slows them','More damage','Lobs slightly faster','+1 flask','Bigger splash','More damage','Puddles slow foes to a crawl']},
  storm:{name:'Storm Charm',tn:['Static Charm','Storm Charm','Thunder Charm'],icon:'storm',max:7,evos:['tempest'],unl:'weapon:storm',
    lv:['Lightning strikes a random foe','Strikes slightly faster','More damage','+1 strike','Wider blasts','More damage','Lightning chains to a nearby foe']},
  snare:{name:"Hunter's Snare",tn:['Rope Snare',"Hunter's Snare",'Bear Trap'],icon:'snare',max:7,evos:['ironmaw'],unl:'weapon:snare',
    lv:['Lays steel traps that bite and hold foes fast','More damage','Lays traps slightly faster','+1 trap','Bigger jaws','More damage','Traps snap again after a short while']},
  // simple starter weapons: weak on their own, there to be paired up
  spear:{name:'Spear',tn:['Wooden Spear','Iron Spear','Steel Spear'],icon:'spear',max:7,evos:['impaler'],unl:null,
    lv:['Throws a spear in a straight line that pierces 2 foes','More damage','Throws slightly faster','+1 spear','Pierces 3 foes','More damage','Spears pierce 5 foes']},
  knife:{name:'Knives',tn:['Rusty Knife','Throwing Knives',"Assassin's Knives"],icon:'knife',max:7,evos:['bladestorm'],unl:null,
    lv:['Quickly throws a knife the way you are facing','More damage','Throws slightly faster','+1 knife','Throws slightly faster','More damage','+1 knife, knives pierce a foe']},
  sling:{name:'Sling',tn:['Leather Sling',"Shepherd's Sling",'War Sling'],icon:'sling',max:7,evos:['meteor'],unl:null,
    lv:['Slings a stone that knocks foes back hard','More damage','Slings slightly faster','+1 stone','More damage','Heavier knockback','Stones ricochet to a second foe']}
};
const EVO={
  impaler:{base:'spear',icon:'impaler',name:'Impaler',max:4,desc:'Volleys of huge lances that skewer everything in their path'},
  bladestorm:{base:'knife',icon:'bladestorm',name:'Bladestorm',max:4,desc:'Streams of knives, with a full ring every few throws'},
  meteor:{base:'sling',icon:'meteor',name:'Meteor Sling',max:4,desc:'Blazing stones that explode on impact'},
  stormbow:{base:'bow',icon:'stormbow',name:'Stormbow',max:4,desc:'A fan of fast piercing arrows'},
  skyfall:{base:'bow',icon:'skyfall',name:'Skyfall',max:4,desc:'Arrow storms and rings of arrows'},
  hatchets:{base:'axe',icon:'hatchets',name:'Whirling Hatchets',max:4,desc:'Huge flaming axes that return to you'},
  briar:{base:'thorn',icon:'briar',name:'Briar Garden',max:4,desc:'Giant lasting thorn fields'},
  choir:{base:'wisp',icon:'choir',name:'Spirit Choir',max:4,desc:'A ring of blazing spirits'},
  sunbeacon:{base:'lantern',icon:'sunbeacon',name:'Sun Beacon',max:4,desc:'Three blazing pulses that scorch everything'},
  moonstorm:{base:'crescent',icon:'moonstorm',name:'Moonstorm',max:4,desc:'A swarm of blades that bounce for ages'},
  lightswarm:{base:'firefly',icon:'lightswarm',name:'Aurora Swarm',max:4,desc:'A blazing swarm of seeking lights'},
  plaguebloom:{base:'spore',icon:'plaguebloom',name:'Plague Bloom',max:4,desc:'A vast toxic bloom that never stops spreading'},
  tarpit:{base:'flask',icon:'tarpit',name:'Tar Cauldron',max:4,desc:'Huge splashes that leave burning, sticky pools'},
  ironmaw:{base:'snare',icon:'ironmaw',name:'Iron Maw',max:4,desc:'Heavy traps that rearm and hold foes in place'},
  tempest:{base:'storm',icon:'tempest',name:'Tempest',max:4,desc:'Chain lightning that rips through crowds'}
};
const evoLv=(e,i)=>i===0?EVO[e].desc:['','More damage','Faster and stronger','Peak power'][i];
const ST={
  spear:{n:[1,1,1,2,2,2,2],cd:[1.5,1.45,1.35,1.3,1.25,1.15,1.1],dmg:[8,10,11,12,13,15,17],pierce:[2,2,2,2,3,3,5],spd:330},
  impaler:{n:[3,3,4,4],cd:[1.05,1.0,.95,.9],dmg:[30,34,40,46],pierce:[99,99,99,99],spd:380},
  knife:{n:[1,1,1,2,2,2,3],cd:[.8,.76,.7,.68,.62,.6,.56],dmg:[5,6,6,7,7,8,9],pierce:[0,0,0,0,0,0,1],spd:470},
  bladestorm:{n:[4,4,5,6],cd:[.5,.46,.42,.38],dmg:[16,18,21,24],pierce:[1,1,2,2],spd:500,ring:[8,10,12,14]},
  sling:{n:[1,1,1,2,2,2,2],cd:[1.7,1.65,1.55,1.5,1.45,1.4,1.35],dmg:[11,13,14,15,17,18,20],kb:[220,220,220,220,220,300,300],rico:[0,0,0,0,0,0,1],spd:360},
  meteor:{n:[2,2,3,3],cd:[1.15,1.05,1.0,.9],dmg:[34,40,46,54],kb:[260,260,280,300],rico:[1,1,1,2],spd:380,blast:[52,56,60,66]},
  bow:{n:[1,1,1,2,2,2,2],cd:[1.0,.9,.82,.8,.72,.65,.6],dmg:[10,13,16,17,20,23,26],pierce:[0,0,0,0,0,0,1],spd:420,spread:.2},
  stormbow:{n:[4,5,6,7],cd:[.6,.55,.5,.45],dmg:[26,30,34,40],pierce:[3,3,4,4],spd:480,spread:.16},
  skyfall:{n:[5,6,7,8],cd:[.55,.5,.45,.4],dmg:[36,42,48,56],pierce:[4,4,5,5],spd:480,spread:.22,ring:[8,10,12,14],ringcd:[2.2,2,1.8,1.6]},
  axe:{n:[1,1,1,2,2,2,2],cd:[1.7,1.6,1.5,1.45,1.35,1.25,1.2],dmg:[16,19,22,24,28,32,35],burn:[0,0,0,0,0,0,1]},
  hatchets:{n:[3,4,5,6],cd:[1.3,1.2,1.1,1.0],dmg:[44,50,58,66],boom:1,burn:1},
  thorn:{n:[1,1,1,2,2,2,2],cd:[3,2.8,2.6,2.6,2.4,2.2,2.0],dmg:[6,7,8,9,10,12,14],r:[34,38,40,40,44,48,52],dur:[3,3,3.2,3.4,3.6,3.8,4.2],bloom:[0,0,0,0,0,0,1]},
  briar:{n:[4,5,6,7],cd:[2,1.9,1.8,1.6],dmg:[18,21,25,30],r:[58,62,66,72],dur:[5,5,5.5,6],bloom:1},
  wisp:{n:[2,2,2,3,3,3,3],dmg:[7,8,9,10,11,12,13],rad:[56,58,60,64,66,68,70],spd:[2.4,2.6,2.7,2.8,3,3.1,3.2],reflect:[0,0,0,0,0,0,1]},
  choir:{n:[6,7,8,9],dmg:[24,28,32,37],rad:[80,84,88,92],spd:[3,3.2,3.4,3.6],reflect:1},
  lantern:{cd:[3.6,3.3,3.1,2.9,2.6,2.4,2.2],dmg:[20,24,28,32,38,44,50],r:[72,78,84,90,98,106,116],burn:[0,0,0,1,1,1,1],echo:[0,0,0,0,0,0,1]},
  sunbeacon:{cd:[2.4,2.2,2.0,1.8],dmg:[56,66,78,92],r:[125,135,145,160],burn:1,echo:2},
  crescent:{n:[1,1,1,2,2,2,2],cd:[2.0,1.9,1.8,1.7,1.6,1.5,1.4],dmg:[18,21,24,27,31,35,40],bounce:[2,3,3,3,4,5,5],spd:340,ret:[0,0,0,0,0,0,1]},
  moonstorm:{n:[3,4,5,6],cd:[1.7,1.5,1.4,1.2],dmg:[40,46,54,62],bounce:[6,7,8,9],spd:400,ret:1},
  firefly:{n:[2,2,2,4,4,4,4],cd:[2.2,2.2,2.0,1.9,1.9,1.7,1.6],dmg:[16,19,19,21,26,26,29],burst:[0,0,0,0,0,0,1],br:30},
  lightswarm:{n:[6,7,8,9],cd:[1.7,1.6,1.5,1.4],dmg:[30,35,40,46],burst:1,br:44},
  spore:{r:[54,54,54,58,66,66,72],dmg:[4,5,7,8,9,12,13],poison:[0,0,0,1,1,1,1],chain:[0,0,0,0,0,0,1]},
  plaguebloom:{r:[86,92,98,106],dmg:[17,20,23,27],poison:1,chain:1},
  flask:{n:[1,1,1,2,2,2,2],cd:[2.5,2.3,2.1,2.1,2.0,1.9,1.8],dmg:[20,24,28,31,36,42,48],r:[42,42,42,44,54,58,62],pd:[2.2,2.4,2.6,2.8,3,3.4,4],heavy:[0,0,0,0,0,0,1]},
  tarpit:{n:[3,3,4,4],cd:[1.8,1.7,1.5,1.4],dmg:[56,66,78,92],r:[72,76,80,88],pd:[4.5,5,5.5,6],heavy:1,burn:1},
  storm:{n:[1,1,1,2,2,2,2],cd:[2.4,2.3,2.1,2.0,1.9,1.7,1.6],dmg:[26,30,34,38,44,50,56],r:[28,30,32,34,36,38,40],chain:[0,0,0,0,0,0,1]},
  tempest:{n:[4,5,6,7],cd:[1.4,1.3,1.2,1.1],dmg:[56,64,74,86],r:[42,44,46,50],chain:[3,3,4,4]},
  snare:{n:[1,1,1,2,2,2,2],cd:[3.2,3,2.8,2.8,2.6,2.4,2.2],dmg:[34,42,50,56,66,76,88],r:[40,40,44,44,48,52,56],dur:[10,10,11,11,12,12,14],hold:[1,1.2,1.2,1.4,1.4,1.6,1.8],again:[0,0,0,0,0,0,1]},
  ironmaw:{n:[3,3,4,4],cd:[2.2,2,1.8,1.6],dmg:[110,130,150,180],r:[64,68,72,78],dur:[16,16,18,18],hold:[2.2,2.4,2.6,2.8],again:1}
};
/* Fire-rate rebalance: slower base cooldowns, and weapon levels only shave a small part of the old cooldown gains.
   The lost growth is paid back as damage per hit, so a single weapon is weaker and builds need to combine several.
   The Quickening passive is the main way to fire faster. */
(function(){
  for(const k in ST){
    const s=ST[k];if(!s.cd)continue;
    const old=s.cd.slice(),c0=old[0],base=c0*(EVO[k]?1.15:1.2);
    s.cd=old.map(c=>+(base*(1-0.4*(1-c/c0))).toFixed(2));
    if(s.dmg)s.dmg=s.dmg.map((d,i)=>Math.round(d*(base/c0)*Math.pow((s.cd[i]/s.cd[0])/(old[i]/c0),0.4)));
  }
  // solo-weapon sim pass: crescent, firefly and snare carried runs alone; storm was too weak alone
  const adj={crescent:0.8,firefly:0.95,snare:0.9,storm:1.1,knife:1.15,sling:1.12};
  for(const k in adj)for(const j in ST)if(j===k||(EVO[j]&&EVO[j].base===k))ST[j].dmg=ST[j].dmg.map(d=>Math.max(1,Math.round(d*adj[k])));
})();
/* Relics: rare treasure-chest finds. Odd, run-long effects that passives don't cover. w = draw weight */
const RELICS={
  moonstone:{name:'Moonstone Shard',icon:'moon',desc:'Every 30th foe you defeat releases a shockwave',apply:p=>{p.moon=1;}},
  stormglass:{name:'Stormglass',icon:'storm',desc:'Lightning strikes 3 nearby foes every 9 seconds',apply:p=>{p.storm=1;}},
  chalice:{name:'Blood Chalice',icon:'vial',desc:'Defeating a champion, Elite or boss restores 15% HP',apply:p=>{p.chalice=1;}},
  die:{name:"Gambler's Die",icon:'coin',desc:'Coins are worth 60% more. +10% luck',apply:p=>{p.coinMul=1.6;p.luck+=0.1;}},
  idol:{name:'Cursed Idol',icon:'skull',desc:'+35% damage, but you take 25% more damage',apply:p=>{p.dmgMul+=0.35;p.armor=(p.armor||0)-0.25;}},
  aegis:{name:'Aegis Charm',icon:'shield',desc:'A 2.5 second shield protects you every 25 seconds',apply:p=>{p.aegisC=1;}},
  lantern:{name:'Lantern of the Lost',icon:'lantern',desc:'Every 14 seconds all gems fly to you. +15% pickup range',apply:p=>{p.lanternR=1;p.magnet*=1.15;}},
  axe:{name:"Executioner's Axe",icon:'axe',desc:'Foes below 12% health are slain outright',apply:p=>{p.exec=1;}},
  candle:{name:"Scholar's Candle",icon:'book',desc:'+35% XP gained and +1 reroll',apply:(p,g)=>{p.xpMul+=0.35;g.rerolls++;}},
  egg:{name:'Ashen Egg',icon:'feather',desc:'Rise once more from defeat',w:0.5,apply:p=>{p.revive=(p.revive||0)+1;}},
  heartstone:{name:'Heartstone',icon:'heart',desc:'Standing still restores 2% HP every second',apply:p=>{p.stillHeal=1;}},
  trophy:{name:"Hunter's Trophy",icon:'paw',desc:'+2% damage per 100 foes defeated, up to +30%',apply:p=>{p.trophy=1;}}
};
const PASS={
  might:{name:'Power Tonic',icon:'might',desc:'+15% damage',apply:p=>{p.dmgMul+=0.15;}},
  boots:{name:'Swift Boots',icon:'boots',desc:'+10% move speed',apply:p=>{p.speed*=1.1;}},
  heart:{name:'Iron Heart',icon:'heart',desc:'+20 max HP, heal 20',apply:p=>{p.maxHp+=20;p.hp+=20;}},
  magnet:{name:'Magnetite',icon:'magnet',desc:'+12% pickup range',apply:p=>{p.magnet*=1.12;}},
  haste:{name:'Quickening',icon:'haste',desc:'Weapons fire 12% faster',apply:p=>{p.cdMul*=0.88;}},
  regen:{name:'Troll Blood',icon:'regen',desc:'+0.6 HP regen per second',unl:'passive:regen',apply:p=>{p.regen+=0.6;}},
  hide:{name:'Thick Hide',icon:'hide',desc:'Take 8% less damage',unl:'passive:hide',apply:p=>{p.armor=Math.min(0.6,(p.armor||0)+0.08);}},
  tome:{name:'Old Tome',icon:'tome',desc:'+12% XP gained',unl:'passive:tome',apply:p=>{p.xpMul+=0.12;}},
  clover:{name:'Lucky Clover',icon:'clover',desc:'+15% gold from runs',unl:'passive:clover',apply:p=>{p.goldMul=(p.goldMul||1)+0.15;}},
  eye:{name:'Sharp Eye',icon:'eye',desc:'+6% critical hit chance',unl:'passive:eye',apply:p=>{p.crit=(p.crit||0)+0.06;}},
  spikes:{name:'Thorn Mail',icon:'spikes',desc:'Foes that hit you get spiked',unl:'passive:spikes',apply:p=>{p.spike=(p.spike||0)+1;}},
  vial:{name:'Blood Vial',icon:'vial',desc:'Heal a little as you defeat foes',unl:'passive:vial',apply:p=>{p.leech=(p.leech||0)+1;}},
  ring:{name:"Giant's Ring",icon:'ring',desc:'+10% area on all weapons',unl:'passive:ring',apply:p=>{p.area=(p.area||1)+0.1;}},
  twin:{name:'Twin Charm',icon:'twin',desc:'+1 projectile or strike for every weapon',max:2,unl:'passive:twin',apply:p=>{p.amount=(p.amount||0)+1;}},
  hourglass:{name:'Hourglass',icon:'hourglass',desc:'+20% effect duration',unl:'passive:hourglass',apply:p=>{p.durMul=(p.durMul||1)+0.2;}},
  ember:{name:'Ember Charm',icon:'ember',desc:'Hits may set foes ablaze',unl:'passive:ember',apply:p=>{p.ember=(p.ember||0)+1;}},
  frost:{name:'Frost Charm',icon:'frost',desc:'Hits may slow foes',unl:'passive:frost',apply:p=>{p.frost=(p.frost||0)+1;}},
  wrath:{name:'Wrath Mask',icon:'wrath',desc:'Deal more damage the lower your health',unl:'passive:wrath',apply:p=>{p.wrath=(p.wrath||0)+1;}},
  fang:{name:'Wolf Fang',icon:'fang',desc:'Defeating a foe briefly makes you faster',unl:'passive:fang',apply:p=>{p.fang=(p.fang||0)+1;}},
  mark:{name:"Hunter's Mark",icon:'mark',desc:'+12% damage to champions, Elites and bosses',unl:'passive:mark',apply:p=>{p.slayer=(p.slayer||0)+1;}},
  feather:{name:'Phoenix Feather',icon:'feather',desc:'Rise once from defeat with half your health',max:2,unl:'passive:feather',apply:p=>{p.revive=(p.revive||0)+1;}}
};
const softCap=(m,c)=>m<=c?m:c+(m-c)*0.5;   // beyond the cap each extra point counts half
const pmax=k=>PASS[k].max||5;
const xpNeed=L=>Math.floor(2+3*L+0.4*Math.pow(L,1.75)+0.012*L*L*L);
const ETYPES={
  bat:{spr:'bat',mv:'dart',S:38,kind:'beast',hp:6,sp:105,dmg:5,r:9,xp:1,from:0,w:10,col:'#7b57b8'},
  wolf:{spr:'wolf',mv:'pack',S:50,kind:'beast',hp:20,sp:100,dmg:7,r:11,xp:2,from:45,w:7,col:'#9aa0aa'},
  boar:{spr:'boar',mv:'charge',S:46,kind:'beast',hp:48,sp:62,dmg:10,r:13,xp:3,from:110,w:5,col:'#a86c3e'},
  archer:{spr:'archer',S:30,kind:'hunter',hp:26,sp:70,dmg:8,r:11,xp:3,from:240,w:6,ai:'ranged',col:'#6e9a50'},
  poacher:{spr:'poacher',S:27,kind:'hunter',hp:75,sp:68,dmg:12,r:13,xp:4,from:260,w:5,col:'#b03a3a'},
  wisp:{spr:'wisp',mv:'orbit',S:21,kind:'spirit',hp:24,sp:92,dmg:9,r:9,xp:3,from:480,w:7,col:'#7fe0ff'},
  spider:{spr:'spider',mv:'skitter',S:38,kind:'beast',hp:24,sp:104,dmg:7,r:10,xp:3,from:220,w:4,ai:'spider',col:'#8a4aa8'},
  trapper:{spr:'trapper',S:34,kind:'hunter',hp:62,sp:60,dmg:10,r:12,xp:4,from:330,w:4,ai:'trapper',col:'#8a6a46'},
  druid:{spr:'druid',mv:'hang',S:42,kind:'spirit',hp:95,sp:52,dmg:8,r:12,xp:6,from:560,w:2,ai:'druid',col:'#6bbf4a'},
  goblin:{spr:'goblin',S:36,kind:'beast',hp:140,sp:96,dmg:0,r:10,xp:12,from:9999,w:0,ai:'goblin',col:'#f0c040',name:'Treasure Goblin'},
  treant:{spr:'treant',S:52,kind:'spirit',hp:260,sp:42,dmg:16,r:18,xp:10,from:520,w:2,col:'#6bbf4a'},
  boar_king:{spr:'boar_king',S:72,kind:'boss',boss:'boar',hp:1300,sp:56,dmg:16,r:30,xp:60,ai:'boarking',col:'#8c2a2a',name:'THE BOAR KING'},
  captain:{spr:'captain',S:52,kind:'boss',boss:'captain',hp:2000,sp:62,dmg:12,r:24,xp:80,ai:'captain',col:'#b02a2a',name:'HUNTER CAPTAIN'},
  spider_queen:{spr:'spider_queen',S:66,kind:'boss',boss:'queen',hp:560,sp:62,dmg:11,r:24,xp:40,ai:'queen',col:'#a04ac0',name:'SPIDER QUEEN'},
  hound_master:{spr:'hound_master',S:52,kind:'boss',boss:'hound',hp:1250,sp:56,dmg:13,r:20,xp:60,ai:'hound',col:'#8a5a30',name:'HOUND MASTER'},
  stag:{spr:'stag',S:88,kind:'boss',boss:'stag',hp:6000,sp:46,dmg:24,r:36,xp:120,ai:'stag',col:'#cfe9ff',name:'THE ELDER STAG'},
  // ---- Level 2: the Haunted Graveyard
  skeleton:{lv:2,spr:'skeleton',S:34,kind:'undead',hp:9,sp:72,dmg:5,r:10,xp:1,from:0,w:10,col:'#e4dcc0',name:'Skeleton'},
  zombie:{lv:2,mv:'lurch',spr:'zombie',S:36,kind:'undead',hp:32,sp:36,dmg:7,r:12,xp:2,from:60,w:4,mass:1,col:'#7f9a6e',name:'Zombie'},
  ghost:{lv:2,mv:'weave',spr:'ghost',S:34,kind:'spirit',hp:13,sp:92,dmg:6,r:10,xp:2,from:160,w:4,col:'#cfe6ff',name:'Restless Ghost'},
  skeleton_archer:{lv:2,spr:'skeleton_archer',S:34,kind:'undead',hp:18,sp:60,dmg:7,r:10,xp:3,from:240,w:4,ai:'ranged',col:'#7dff9a',name:'Skeleton Archer'},
  gravedigger:{lv:2,mv:'hang',spr:'gravedigger',S:38,kind:'undead',hp:70,sp:48,dmg:7,r:12,xp:5,from:300,w:3,ai:'digger',col:'#b8b4a0',name:'Gravedigger'},
  skeleton_knight:{lv:2,spr:'skeleton_knight',S:38,kind:'undead',hp:85,sp:48,dmg:10,r:13,xp:5,from:360,w:3,armor:0.3,col:'#8a94a6',name:'Skeleton Knight'},
  grave_knight:{lv:2,spr:'grave_knight',S:76,kind:'boss',boss:'gknight',hp:1000,sp:54,dmg:12,r:26,xp:70,ai:'gknight',col:'#4a4e66',name:'THE GRAVE KNIGHT'},
  necromancer:{lv:2,spr:'necromancer',S:74,kind:'boss',boss:'necro',hp:1700,sp:44,dmg:10,r:20,xp:90,ai:'necro',col:'#6a3aa8',name:'THE NECROMANCER'},
  nightstalker:{spr:'nightstalker',S:58,kind:'elite',hp:1500,sp:118,dmg:20,r:13,xp:40,from:9999,w:0,col:'#ff2a4a',name:'Nightstalker',any:1},
  blood_witch:{spr:'blood_witch',S:52,kind:'elite',hp:1500,sp:92,dmg:16,r:12,xp:40,from:9999,w:0,col:'#ff3a5a',name:'Blood Witch',any:1},
  iron_revenant:{spr:'iron_revenant',S:68,kind:'elite',hp:2500,sp:68,dmg:26,r:19,xp:50,from:9999,w:0,armor:0.3,col:'#c46aff',name:'Iron Revenant',any:1},
  plague_doctor:{spr:'plague_doctor',S:40,kind:'elite',hp:1300,sp:82,dmg:15,r:12,xp:45,from:9999,w:0,col:'#9aff3a',name:'Plague Doctor',any:1},
  shade:{spr:'shade',S:56,kind:'elite',hp:1200,sp:105,dmg:18,r:12,xp:45,from:9999,w:0,col:'#a07aff',name:'Shade',any:1},
  hex_hound:{spr:'hex_hound',S:62,kind:'elite',hp:1100,sp:140,dmg:17,r:13,xp:45,from:9999,w:0,col:'#c46aff',name:'Hex Hound',any:1},
  lich:{lv:2,spr:'lich',S:112,kind:'boss',boss:'lich',hp:6000,sp:42,dmg:18,r:30,xp:150,ai:'lich',col:'#6ae0ff',name:'THE LICH'}
};
const MODS={
  nightmare:{name:'Nightmare',icon:'skull',desc:'Enemies have +50% HP and +30% damage. +50% gold.',gold:1.5},
  glass:{name:'Glass Cannon',icon:'bolt',desc:'Deal double damage, but start with half HP. +25% gold.',gold:1.25},
  swarm:{name:'Swarm',icon:'moon',desc:'60% more enemies and 50% more XP. +20% gold.',gold:1.2}
};
const modOn=k=>!!(G?G.mods&&G.mods[k]:(hasU('mod:'+k)&&save.mods[k]));
const BOSS_SCHED=[{t:180,k:'spider_queen'},{t:300,k:'boar_king'},{t:480,k:'hound_master'},{t:600,k:'captain'},{t:760,k:'boar_king',m:2.2},{t:WIN_TIME,k:'stag'}];
const BOSS_CYCLE=['boar_king','captain','stag'];
const LEVELS={
  1:{name:'THE WHISPERING FOREST',sched:BOSS_SCHED,cycle:BOSS_CYCLE,win:'stag',swarm:'bat',clear:'THE FOREST IS CLEAR'},
  2:{name:'THE HAUNTED GRAVEYARD',sched:[{t:180,k:'grave_knight'},{t:360,k:'necromancer'},{t:540,k:'grave_knight',m:1.9},{t:720,k:'necromancer',m:2.1},{t:810,k:'grave_knight',m:2.8},{t:WIN_TIME,k:'lich'}],
     cycle:['necromancer','grave_knight','lich'],win:'lich',swarm:'ghost',clear:'THE GRAVEYARD IS AT REST'}
};
const LVL=()=>LEVELS[(G&&G.lv)||1];
/* ================= ELITES: magically enhanced hunters, any level, from 5 minutes ================= */
const HUNT_KEYS=['nightstalker','blood_witch','iron_revenant','plague_doctor','shade','hex_hound'],HUNTC={nightstalker:'#ff2a4a',blood_witch:'#ff3a5a',iron_revenant:'#c46aff',plague_doctor:'#9aff3a',shade:'#a07aff',hex_hound:'#c46aff'},HUNTRGB={nightstalker:'255,42,74',blood_witch:'255,58,90',iron_revenant:'196,106,255',plague_doctor:'154,255,58',shade:'160,122,255',hex_hound:'196,106,255'};
const hc=e=>e.spec?'#7fe0ff':HUNTC[e.k],hrgb=e=>e.spec?'127,224,255':HUNTRGB[e.k];
function spawnHunter(k){
  const g=G,p=g.p;
  if(!k){const pool=HUNT_KEYS.filter(x=>x!==g.lastHunt);k=pool[Math.floor(Math.random()*pool.length)];}
  g.lastHunt=k;
  const e=spawnEnemy(k,Math.random()*TAU,Math.max(VW,VH)*0.62,1+g.t/240+Math.max(0,g.t-600)/160);
  e.hunt=1;e.st='stalk';e.stT=rnd(1.4,2.2);e.age=0;e.trail=[];e.cd2=rnd(2,3.5);e.cloak=0;e.exposed=0;
  g.huntPulse=1.6;sfx('hunt');
  return e;
}
function huntSpawnLogic(dt){
  const g=G,t=g.t;if(g.huntPulse>0)g.huntPulse-=dt;
  if(t<300)return;
  if(g.huntT===undefined)g.huntT=rnd(5,50);
  g.huntT-=dt;if(g.huntT>0)return;
  g.huntT=rnd(75,115);
  let n=0;for(const e of g.enemies)if(e.hunt&&!e.dead)n++;
  if(n>=(t>=720?2:1)||(g.boss&&!g.boss.dead)){g.huntT=rnd(15,30);return;}
  if(Math.random()<Math.min(0.8,0.42+(t-300)/1500))spawnHunter();
}
function huntAI(e,dt){
  const g=G,p=g.p;
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  if(!e.rage&&e.hp<e.maxHp*0.5){e.rage=1;g.fx.push({k:'ring',x:e.x,y:e.y,r0:10,r1:90,t:0.5,max:0.5,c:hc(e),w:4});sfx('pwr',160,0.3,'sine',0.05,200);}
  const rg=e.rage?1:0,sp=e.sp*(e.slow>0?(e.k==='iron_revenant'?0.8:0.65):1)*(d>420?1.8:1)*(rg?1.15:1);
  e.stT-=dt;e.cd2-=dt;if(e.exposed>0)e.exposed-=dt;
  for(const q of e.trail)q.t-=dt;compact(e.trail,q=>q.t>0);
  let vx=0,vy=0,fa=null;
  if(e.k==='nightstalker'){
    if(e.st==='stalk'){
      e.cloak=Math.min(1,e.cloak+dt*1.4);
      const app=clamp((d-150)/60,-1,1);
      vx=(ux*app-uy*e.sd*0.9)*sp;vy=(uy*app+ux*e.sd*0.9)*sp;
      if(Math.random()<dt*0.35)e.sd*=-1;
      if(e.stT<=0&&d<300){e.st='aim';e.stT=rg?0.5:0.62;e.cloak=0;e.ang=Math.atan2(dy,dx);e.len=Math.min(380,d+120);sfx('stalk');
        if(g.parts.length<PC())for(let i=0;i<10;i++){const a=Math.random()*TAU;g.parts.push({x:e.x,y:e.y-6,vx:Math.cos(a)*70,vy:Math.sin(a)*70,t:0.35,max:0.35,c:i%2?'#2c1a3e':'#ff2a4a',r:2});}}
    }else if(e.st==='aim'){
      if(e.stT>0.3){e.ang=Math.atan2(dy,dx);e.len=Math.min(380,d+120);}
      fa=e.ang;
      if(e.stT<=0){e.st='dash';e.stT=e.len/660;e.hitP=0;sfx('lunge');}
    }else if(e.st==='dash'){
      vx=Math.cos(e.ang)*660;vy=Math.sin(e.ang)*660;fa=e.ang;
      e.trail.push({x:e.x,y:e.y,t:0.28,f:Math.cos(e.ang)>0?1:-1});
      if(!e.hitP&&d<e.r+p.r+6&&p.inv<=0){e.hitP=1;hurtPlayer(e.dmg*1.5,e.k);}
      if(e.stT<=0){if(rg&&!e.dbl){e.dbl=1;e.st='aim';e.stT=0.36;e.ang=Math.atan2(dy,dx);e.len=Math.min(380,d+120);sfx('stalk');}else{e.dbl=0;e.st='rec';e.stT=0.8;e.exposed=0.8;}}
    }else{
      if(e.stT<=0){e.st='stalk';e.stT=rnd(1.6,2.6);}
    }
  }else if(e.k==='blood_witch'){
    e.bk=(e.bk||0)-dt;
    if(e.st==='stalk'){
      const app=clamp((d-230)/70,-1,1);
      vx=(ux*app-uy*e.sd*0.7)*sp;vy=(uy*app+ux*e.sd*0.7)*sp;
      if(Math.random()<dt*0.3)e.sd*=-1;
      if(d<115&&e.bk<=0){
        e.bk=rg?3.2:4.5;addSummon(e.x,e.y,{slam:1,q:1,r:58,t:0.55,col:'#ff2a4a',dmg:e.dmg*1.1,who:e.k});
        g.fx.push({k:'ring',x:e.x,y:e.y,r0:30,r1:4,t:0.3,max:0.3,c:'#ff3a5a',w:3});
        const a=Math.atan2(-dy,-dx)+rnd(-0.9,0.9);e.x=p.x+Math.cos(a)*250;e.y=p.y+Math.sin(a)*250;e.kx=e.ky=0;e.flash=0.15;
        g.fx.push({k:'ring',x:e.x,y:e.y,r0:4,r1:40,t:0.35,max:0.35,c:'#ff3a5a',w:3});sfx('blink');
      }else if(e.stT<=0&&d<400){e.st='cast';e.cast=e.cast==='bolts'?'hexes':'bolts';e.stT=e.cast==='bolts'?0.6:0.5;sfx('hex');}
    }else if(e.st==='cast'){
      if(e.stT<=0){
        if(e.cast==='bolts'){const n=rg?7:5,b=Math.atan2(dy,dx);for(let i=0;i<n;i++){const q=eShot(e.x,e.y-14,b+(i-(n-1)/2)*0.34,150,e.dmg*0.7,'#ff2a3a',6);q.home=1.5;q.life=3.2;q.src='blood_witch';}sfx('shoot',260);}
        else{const n=rg?5:3,lx=p.moving?(p.ldx||0):0,ly=p.moving?(p.ldy||0):0;
          for(let i=0;i<n;i++){const o=i===0?[0,0]:i===1?[lx*80,ly*80]:i===2?[lx*160,ly*160]:[rnd(-90,90),rnd(-90,90)];
            addSummon(p.x+o[0],p.y+o[1],{slam:1,q:1,r:44,t:1.0+i*0.12,col:'#ff2a4a',dmg:e.dmg*1.2,who:e.k});}}
        e.st='stalk';e.stT=rg?1.7:2.4;
      }
    }
  }else if(e.k==='iron_revenant'){
    e.cv=(e.cv===undefined?1.5:e.cv)-dt;
    if(e.st==='stalk'){
      vx=ux*sp;vy=uy*sp;
      if(d<105&&e.cv<=0){e.st='cleave';e.stT=rg?0.52:0.68;e.ang=Math.atan2(dy,dx);}
      else if(d>150&&d<460&&e.cd2<=0){e.st='brace';e.stT=rg?0.72:0.92;e.ang=Math.atan2(dy,dx);sfx('brace');}
    }else if(e.st==='cleave'){
      if(e.stT>0.22)e.ang=Math.atan2(dy,dx);fa=e.ang;
      if(e.stT<=0){
        let df=Math.atan2(dy,dx)-e.ang;while(df>Math.PI)df-=TAU;while(df<-Math.PI)df+=TAU;
        if(d<128+p.r&&Math.abs(df)<1.15&&p.inv<=0)hurtPlayer(e.dmg*1.6,e.k);
        g.fx.push({k:'cleave',x:e.x,y:e.y,a:e.ang,r:128,t:0.28,max:0.28});g.shake=Math.max(g.shake,7);sfx('cleave');
        e.st='rec';e.stT=0.55;e.exposed=0.55;e.cv=rg?2.1:3;
      }
    }else if(e.st==='brace'){
      if(e.stT>0.36)e.ang=Math.atan2(dy,dx);fa=e.ang;
      if(e.stT<=0){e.st='charge';e.stT=440/540;e.hitP=0;sfx('lunge');}
    }else if(e.st==='charge'){
      vx=Math.cos(e.ang)*540;vy=Math.sin(e.ang)*540;fa=e.ang;
      e.trail.push({x:e.x,y:e.y,t:0.22,f:Math.cos(e.ang)>0?1:-1});
      if(!e.hitP&&d<e.r+p.r+6&&p.inv<=0){e.hitP=1;hurtPlayer(e.dmg*1.4,e.k);}
      for(const o of g.enemies){if(o===e||o.dead||o.boss||o.hunt)continue;const ox=o.x-e.x,oy=o.y-e.y;if(ox*ox+oy*oy<(e.r+o.r+6)**2){const od=Math.hypot(ox,oy)||1;o.kx+=ox/od*260;o.ky+=oy/od*260;}}
      if(e.stT<=0){
        g.fx.push({k:'ring',x:e.x,y:e.y+6,r0:10,r1:82,t:0.4,max:0.4,c:'#c46aff',w:5});g.shake=Math.max(g.shake,8);sfx('cleave');
        if(Math.hypot(p.x-e.x,p.y-e.y)<82&&p.inv<=0)hurtPlayer(e.dmg*0.9,e.k);
        e.st='rec';e.stT=0.85;e.exposed=0.85;e.cd2=rg?4.6:6.2;
      }
    }else{
      if(e.stT<=0)e.st='stalk';
    }
  }else if(e.k==='plague_doctor'){
    if(e.st==='stalk'){
      const app=clamp((d-215)/60,-1,1);
      vx=(ux*app-uy*e.sd*0.8)*sp;vy=(uy*app+ux*e.sd*0.8)*sp;
      if(Math.random()<dt*0.3)e.sd*=-1;
      if(e.cd2<=0&&d<420){e.st='throw';e.stT=rg?0.5:0.65;sfx('hex');}
    }else if(e.st==='throw'){
      if(e.stT<=0){
        const n=rg?3:2,lx=p.moving?(p.ldx||0):0,ly=p.moving?(p.ldy||0):0;
        for(let i=0;i<n;i++){const o=i===0?[0,0]:i===1?[lx*95,ly*95]:[rnd(-110,110),rnd(-110,110)];
          addSummon(p.x+o[0],p.y+o[1],{cloud:1,q:1,r:64,t:0.95+i*0.15,col:'#9aff3a',dmg:e.dmg,who:e.k,life:rg?6.5:5});}
        g.fx.push({k:'ring',x:e.x,y:e.y-10,r0:6,r1:44,t:0.4,max:0.4,c:'#9aff3a',w:3});sfx('splash',140,0.2,'triangle',0.05,-60);
        e.st='rec';e.stT=0.8;e.exposed=0.8;e.cd2=rg?2.6:3.8;
      }
    }else{if(e.stT<=0)e.st='stalk';}
  }else if(e.k==='shade'){
    if(e.st==='stalk'){
      vx=(ux*0.9-uy*e.sd*0.5)*sp;vy=(uy*0.9+ux*e.sd*0.5)*sp;
      if(Math.random()<dt*0.3)e.sd*=-1;
      if(e.cd2<=0&&d<380){
        e.st='split';e.stT=0.85;e.cloak=0.6;sfx('stalk');
        const ba=Math.random()*TAU,real=Math.floor(Math.random()*3);
        for(let i=0;i<3;i++){const a=ba+i/3*TAU+rnd(-0.3,0.3),sx=p.x+Math.cos(a)*190,sy=p.y+Math.sin(a)*190;
          if(i===real)addSummon(sx,sy,{tele:1,src:e,r:26,t:0.85,q:1,col:'#a07aff'});
          else addSummon(sx,sy,{decoy:1,q:1,r:26,t:0.85,col:'#a07aff',dmg:e.dmg,hm:1+g.t/240});}
      }
    }else if(e.st==='split'){
      if(e.stT<=0){e.st='rush';e.stT=rg?1.7:1.4;e.cloak=0;e.hitP=0;}
    }else if(e.st==='rush'){
      vx=ux*(rg?300:260);vy=uy*(rg?300:260);fa=Math.atan2(dy,dx);
      e.trail.push({x:e.x,y:e.y,t:0.22,f:ux>0?1:-1});
      if(!e.hitP&&d<e.r+p.r+6&&p.inv<=0){e.hitP=1;hurtPlayer(e.dmg*1.4,e.k);}
      if(e.stT<=0){e.st='rec';e.stT=0.9;e.exposed=0.9;e.cd2=rg?3:4.4;}
    }else{if(e.stT<=0)e.st='stalk';}
  }else{ // hex hound
    if(e.down>0){
      e.down-=dt;
      if(g.parts.length<PC()&&Math.random()<dt*14)g.parts.push({x:e.x+rnd(-12,12),y:e.y+rnd(-2,8),vx:rnd(-8,8),vy:rnd(-40,-14),t:0.8,max:0.8,c:Math.random()<0.5?'#7fe0ff':'#6a44a8',r:2});
      if(e.down<=0){
        e.down=0;e.spec=1;e.rage=1;e.hp=e.maxHp*0.45;e.sp*=1.3;e.st='stalk';e.stT=1;e.cd2=1.2;e.exposed=0;
        for(let i=0;i<2;i++)g.fx.push({k:'ring',x:e.x,y:e.y,r0:8,r1:70+i*40,t:0.5+i*0.1,max:0.5+i*0.1,c:'#7fe0ff',w:4-i});
        g.shake=Math.max(g.shake,7);sfx('boss',130,0.5,'sawtooth',0.08,200);
      }
      e.x+=e.kx*dt*0;return;
    }
    if(e.st==='stalk'){
      const rad=170,rr=clamp((d-rad)/50,-1,1),tg=e.sd;
      vx=(ux*rr*0.9-uy*tg*1.1)*sp;vy=(uy*rr*0.9+ux*tg*1.1)*sp;
      if(Math.random()<dt*0.25)e.sd*=-1;
      if(e.cd2<=0&&d<340){
        e.st='crouch';e.stT=0.42;e.tx=p.x+(p.moving?(p.ldx||0)*40:0);e.ty=p.y+(p.moving?(p.ldy||0)*40:0);
        addSummon(e.tx,e.ty,{slam:1,q:1,r:56,t:0.77,col:'#c46aff',dmg:e.dmg*1.3,who:e.k});sfx('stalk');
      }
    }else if(e.st==='crouch'){
      e.flash=Math.max(e.flash,0.02);fa=Math.atan2(e.ty-e.y,e.tx-e.x);
      if(e.stT<=0){e.st='leap';e.stT=0.35;const dd=Math.hypot(e.tx-e.x,e.ty-e.y)||1;e.lx=(e.tx-e.x)/0.35;e.ly=(e.ty-e.y)/0.35;sfx('lunge');}
    }else if(e.st==='leap'){
      vx=e.lx;vy=e.ly;fa=Math.atan2(e.ly,e.lx);e.trail.push({x:e.x,y:e.y,t:0.2,f:e.lx>0?1:-1});
      if(e.stT<=0){e.st='rec';e.stT=0.95;e.exposed=0.95;e.cd2=rg?2.5:3.6;g.fx.push({k:'ring',x:e.x,y:e.y+4,r0:6,r1:48,t:0.3,max:0.3,c:'#c46aff',w:3});}
    }else{if(e.stT<=0)e.st='stalk';}
  }
  e.x+=(vx+e.kx)*dt;e.y+=(vy+e.ky)*dt;
  const kk=Math.exp(-10*dt);e.kx*=kk;e.ky*=kk;
  if(fa!==null)e.face=Math.cos(fa)>0?1:-1;else if(Math.abs(vx)>4)e.face=vx>0?1:-1;else if(Math.abs(dx)>2)e.face=dx>0?1:-1;
  if(e.st!=='dash'&&e.st!=='charge'&&e.st!=='split'&&e.st!=='rush'&&e.st!=='leap'&&!(e.cloak>0.5)&&d<e.r+p.r&&p.inv<=0)hurtPlayer(e.dmg*0.7,e.k);
  if(Math.random()<dt*9&&g.parts.length<PC()&&Math.abs(e.x-p.x)<VW&&Math.abs(e.y-p.y)<VH)
    g.parts.push({x:e.x+rnd(-e.r,e.r),y:e.y+rnd(-4,8),vx:rnd(-6,6),vy:rnd(-40,-18),t:0.7,max:0.7,c:Math.random()<0.5?hc(e):'#2a0a18',r:rnd(1.4,2.4)});
}

/* ================= CODEX DATA ================= */
const BEST=[
  {k:'bat',name:'Night Bat',cat:'BEAST',lore:'Swarms out of the dark in great flocks. Bites, flutters away, then dives back in.'},
  {k:'wolf',name:'Greywolf',cat:'BEAST',lore:'A pack hunter. Circles at a distance, then the whole pack rushes in at once.'},
  {k:'boar',name:'Tusker Boar',cat:'BEAST',lore:'Slow, stubborn and thick skinned. Hits like a runaway cart, then stands dazed for a moment afterwards.'},
  {k:'goblin',name:'Treasure Goblin',cat:'BEAST',lore:'A sneaky thief with a sack of gold. Catch it before it vanishes and claim a chest.'},
  {k:'spider',name:'Dire Spider',cat:'BEAST',lore:'Fast and venomous. Spits sticky webs that slow anyone caught in them.'},
  {k:'archer',name:'Hunter Archer',cat:'HUNTER',lore:'Stops, lines up a shot and fires along the marked line. Step out of the line before the arrow flies.'},
  {k:'poacher',name:'Poacher',cat:'HUNTER',lore:'Carries a hatchet and a grudge. Winds up and marks a circle on the ground, then throws a net over it; get out of the circle before it lands.'},
  {k:'trapper',name:'Hunter Trapper',cat:'HUNTER',lore:'Leaves iron bear traps behind. Watch your step, or lose a second to the jaws.'},
  {k:'wisp',name:'Wisp',cat:'SPIRIT',lore:'A restless spirit of the old woods. It drifts toward the living.'},
  {k:'treant',name:'Treant',cat:'SPIRIT',lore:'An ancient guardian woken from sleep. Slow, very hard to stop, and it reaches roots up beneath your feet.'},
  {k:'druid',name:'Forest Druid',cat:'SPIRIT',lore:'A hooded caretaker of the woods. Mends nearby creatures with green light.'},
  {k:'spider_queen',name:'Spider Queen',cat:'BOSS',lore:'Mother of the webs. Calls her brood and spits sticky silk in fans.'},
  {k:'hound_master',name:'Hound Master',cat:'BOSS',lore:'A grizzled huntsman who rushes in with his pack close behind.'},
  {k:'boar_king',name:'The Boar King',cat:'BOSS',lore:'Lord of the beasts. Charges in a straight line when angered.'},
  {k:'captain',name:'Hunter Captain',cat:'BOSS',lore:'Commands the hunters. Strikes hard and hates to be flanked.'},
  {k:'nightstalker',name:'Nightstalker',cat:'ELITE',lore:'A hunter wrapped in living shadow. It circles unseen, then marks a line and lunges along it. Step aside, then punish it while it recovers.'},
  {k:'blood_witch',name:'Blood Witch',cat:'ELITE',lore:'Keeps her distance and drinks the blood she spills. Throws seeking bolts and sets hexes under your feet; she blinks away if you get close.'},
  {k:'iron_revenant',name:'Iron Revenant',cat:'ELITE',lore:'A knight bound to its armour by old magic. It never stops coming: it braces and charges along a lane, and cleaves anything that gets too near.'},
  {k:'plague_doctor',name:'Plague Doctor',cat:'ELITE',lore:'Keeps well back and hurls vials that burst into lingering poison clouds. Hurried and brittle after each throw, so strike then.'},
  {k:'shade',name:'Shade',cat:'ELITE',lore:'Splits into shadows and the real one hides among them. Only the true Shade has a health bar. Every copy rushes you at once.'},
  {k:'hex_hound',name:'Hex Hound',cat:'ELITE',lore:'A cursed hound that circles, then leaps onto where you stood. Put it down once and it rises again, faster and spectral.'},
  {k:'stag',name:'The Elder Stag',cat:'BOSS',lore:'The forest itself given form. Its antlers glow with old magic.'},
  {lv:2,k:'skeleton',name:'Skeleton',cat:'UNDEAD',lore:'Rattling bones that remember only how to hunt the living. One in five reassembles a moment after it falls.'},
  {lv:2,k:'zombie',name:'Zombie',cat:'UNDEAD',lore:'Slow, stubborn and always arriving in crowds. The ones glowing green burst when they fall; do not be close.'},
  {lv:2,k:'skeleton_archer',name:'Skeleton Archer',cat:'UNDEAD',lore:'A hooded skeleton with a bone-dry bow. Looses arrows in a fan of three.'},
  {lv:2,k:'gravedigger',name:'Gravedigger',cat:'UNDEAD',lore:'Keeps the cemetery tidy by digging new graves. Every few seconds he digs one beside you, and something climbs out.'},
  {lv:2,k:'skeleton_knight',name:'Skeleton Knight',cat:'UNDEAD',lore:'Armoured in rusted plate. Raises its shield now and then, and nothing gets through while it does.'},
  {lv:2,k:'ghost',name:'Restless Ghost',cat:'SPIRIT',lore:'A pale shape that drifts through the headstones. Fades from sight now and then, and blows pass through it.'},
  {lv:2,k:'grave_knight',name:'The Grave Knight',cat:'BOSS',lore:'A horned champion bound to the cemetery gates. Charges, then sends bone shards flying.'},
  {lv:2,k:'necromancer',name:'The Necromancer',cat:'BOSS',lore:'Raises the dead in rings and vanishes in a puff of green smoke.'},
  {lv:2,k:'lich',name:'The Lich',cat:'BOSS',lore:'A crowned corpse of frost and ruin. Its hordes grow as its bones crack.'}
];
const GLOSS_TOTAL=Object.keys(WDEF).length+Object.keys(EVO).length+Object.keys(PASS).length+7;

/* ================= ACHIEVEMENTS ================= */
const ACH=[
  {id:'first_steps',vis:1,name:'Into the Woods',desc:'Survive for 2 minutes',rw:'shop',rwt:'Unlocks the Shop',c:c=>c.t>=120},
  {id:'maxed',vis:1,name:'Fully Strung',desc:'Max out a weapon in one run',rw:'evo',rwt:'Unlocks weapon evolutions',c:c=>c.run.maxed},
  {id:'forest_clear',vis:1,name:'Out of the Woods',desc:'Defeat the Elder Stag',rw:'level2',rwt:'Unlocks Level 2',c:c=>c.run.boss.stag>0},
  {id:'beast_hunter',vis:1,name:'Beast Hunter',desc:'Defeat 150 beasts',rw:'weapon:axe',rwt:'Unlocks Throwing Axes',c:c=>c.life.beasts>=150},
  {id:'veteran',vis:1,name:'Veteran',desc:'Complete 10 runs',rw:'weapon:flask',rwt:'Unlocks Bog Flask',c:c=>save.runs>=10},
  {id:'brambles',name:'Thorn in the Side',desc:'Survive for 5 minutes',rw:'weapon:thorn',rwt:'Unlocks Thornfield',c:c=>c.t>=300},
  {id:'spirit_guide',name:'Spirit Guide',desc:'Reach level 12 in one run',rw:'weapon:wisp',rwt:'Unlocks Wisp Guard',c:c=>c.p.level>=12},
  {id:'second_wind',name:'Second Wind',desc:'Heal 250 HP in total',rw:'passive:regen',rwt:'Unlocks Troll Blood',c:c=>c.life.heal>=250},
  {id:'trigger_happy',name:'Trigger Happy',desc:'Defeat 1000 enemies in total',rw:'gold:150',rwt:'+150 gold',c:c=>c.life.kills>=1000},
  {id:'boar_slayer',name:'Boar Slayer',desc:'Defeat the Boar King',rw:'passive:wrath',rwt:'Unlocks Wrath Mask',c:c=>c.run.boss.boar>0},
  {id:'captains_end',name:"Captain's End",desc:'Defeat the Hunter Captain',rw:'passive:feather',rwt:'Unlocks Phoenix Feather',c:c=>c.run.boss.captain>0},
  {id:'untouchable',name:'Untouchable',desc:'Survive 3 minutes without taking damage',rw:'passive:hourglass',rwt:'Unlocks Hourglass',c:c=>c.t>=180&&c.run.hits===0},
  {id:'piggy',name:'Piggy Bank',desc:'Collect 60 coins in one run',rw:'gold:150',rwt:'+150 gold',c:c=>c.run.coins>=60},
  {id:'still_waters',name:'Still Waters',desc:'Stand perfectly still for 30 seconds',rw:'gold:100',rwt:'+100 gold',c:c=>c.run.maxStill>=30},
  {id:'evolved',name:'Ascension',desc:'Evolve a weapon',rw:'gold:250',rwt:'+250 gold',c:c=>c.run.evolved>0},
  {id:'apex',name:'Apex Huntress',desc:'Evolve the bow twice',rw:'passive:twin',rwt:'Unlocks Twin Charm',c:c=>c.run.stage2},
  {id:'eternal',name:'Eternal Night',desc:'Survive 20 minutes in endless',rw:'gold:500',rwt:'+500 gold',c:c=>c.endless&&c.t>=1200},
  {id:'naturalist',vis:1,name:'Naturalist',desc:'Discover 4 unique enemies',rw:'gold:100',rwt:'+100 gold',c:c=>nBes()>=4},
  {id:'field_guide',name:'Field Guide',desc:'Discover 7 unique enemies',rw:'gold:250',rwt:'+250 gold',c:c=>nBes()>=7},
  {id:'bestiary_full',name:'Complete Bestiary',desc:'Discover every enemy',rw:'gold:500',rwt:'+500 gold',c:c=>nBes()>=BEST.length},
  {id:'collector',vis:1,name:'Collector',desc:'Find 6 glossary entries',rw:'gold:100',rwt:'+100 gold',c:c=>nSeen()>=6},
  {id:'curator',name:'Curator',desc:'Fill the entire glossary',rw:'gold:500',rwt:'+500 gold',c:c=>nSeen()>=GLOSS_TOTAL}
];
ACH.push(
  {id:'light_way',vis:1,name:'Light the Way',desc:'Survive for 8 minutes',rw:'weapon:lantern',rwt:'Unlocks Ember Lantern',c:c=>c.t>=480},
  {id:'moonlit',name:'Moonlit Hunter',desc:'Defeat 300 hunters in total',rw:'weapon:crescent',rwt:'Unlocks Crescent Blades',c:c=>c.life.hunters>=300},
  {id:'spirit_breaker',vis:1,name:'Spirit Breaker',desc:'Defeat 250 spirits in total',rw:'weapon:storm',rwt:'Unlocks Storm Charm',c:c=>c.life.spirits>=250},
  {id:'elite_hunter',vis:1,name:'Champion Hunter',desc:'Defeat 10 champion enemies',rw:'passive:ember',rwt:'Unlocks Ember Charm',c:c=>c.life.elites>=10},
  {id:'prismatic',name:'Prismatic',desc:'Defeat every kind of champion',rw:'gold:300',rwt:'+300 gold',c:c=>Object.keys(save.elites).length>=7},
  {id:'seasoned',vis:1,name:'Seasoned',desc:'Reach level 15 in one run',rw:'passive:hide',rwt:'Unlocks Thick Hide',c:c=>c.p.level>=15},
  {id:'scholar',vis:1,name:'Scholar',desc:'Survive for 8 minutes',rw:'passive:tome',rwt:'Unlocks Old Tome',c:c=>c.t>=480},
  {id:'fortunate',vis:1,name:'Fortunate',desc:'Complete 5 runs',rw:'passive:clover',rwt:'Unlocks Lucky Clover',c:c=>save.runs>=5},
  {id:'mod_nightmare',vis:1,name:'Forest Conqueror',desc:'Defeat the Elder Stag',rw:'mod:nightmare',rwt:'Unlocks Nightmare modifier',c:c=>c.run.boss.stag>0},
  {id:'mod_glass',vis:1,name:'Daredevil',desc:'Survive 6 minutes while taking 3 hits or fewer',rw:'mod:glass',rwt:'Unlocks Glass Cannon modifier',c:c=>c.t>=360&&c.run.hits<=3},
  {id:'mod_swarm',vis:1,name:'Crowd Control',desc:'Defeat 400 enemies in a single run',rw:'mod:swarm',rwt:'Unlocks Swarm modifier',c:c=>c.kills>=400},
  {id:'goblin_hunter',vis:1,name:'Chasing Lights',desc:'Catch a Treasure Goblin',rw:'weapon:firefly',rwt:'Unlocks Firefly Swarm',c:c=>(save.bes.goblin||0)>=1},
  {id:'web_walker',vis:1,name:'Marsh Walker',desc:'Defeat 25 Dire Spiders',rw:'weapon:spore',rwt:'Unlocks Spore Cloud',c:c=>(save.bes.spider||0)>=25},
  {id:'queen_slayer',vis:1,name:'Queen Slayer',desc:'Defeat the Spider Queen',rw:'passive:eye',rwt:'Unlocks Sharp Eye',c:c=>c.run.boss.queen>0},
  {id:'hound_slayer',vis:1,name:'Hound Breaker',desc:'Defeat the Hound Master',rw:'passive:spikes',rwt:'Unlocks Thorn Mail',c:c=>c.run.boss.hound>0},
  {id:'trap_master',name:'Trap Springer',desc:'Defeat 20 Hunter Trappers',rw:'passive:vial',rwt:'Unlocks Blood Vial',c:c=>(save.bes.trapper||0)>=20},
  {id:'druid_bane',name:'Druid Bane',desc:'Defeat 15 Forest Druids',rw:'passive:frost',rwt:'Unlocks Frost Charm',c:c=>(save.bes.druid||0)>=15},
  {id:'frenzied',name:'Into the Fray',desc:'Survive 6 ambushes',rw:'passive:ring',rwt:"Unlocks Giant's Ring",c:c=>c.life.frenzies>=6});
ACH.push(
  {id:'gknight_slayer',vis:1,name:'Fallen Champion',desc:'Defeat the Grave Knight',rw:'gold:200',rwt:'+200 gold',c:c=>c.run.boss.gknight>0},
  {id:'necro_slayer',vis:1,name:'Dead and Buried',desc:'Defeat the Necromancer',rw:'gold:300',rwt:'+300 gold',c:c=>c.run.boss.necro>0},
  {id:'graveyard_clear',vis:1,name:'Rest in Peace',desc:'Defeat the Lich',rw:'gold:600',rwt:'+600 gold',c:c=>c.run.boss.lich>0},
  {id:'night_watch',name:'Night Watch',desc:'Survive 10 minutes in the Graveyard',rw:'gold:150',rwt:'+150 gold',c:c=>c.lv===2&&c.t>=600},
  {id:'bone_collector',name:'Bone Collector',desc:'Defeat 500 undead',rw:'gold:200',rwt:'+200 gold',c:c=>(c.life.undead||0)>=500},
  {id:'zombie_apoc',name:'Zombie Apocalypse',desc:'Defeat 300 zombies',rw:'gold:200',rwt:'+200 gold',c:c=>(save.bes.zombie||0)>=300},
  {id:'ghost_story',name:'Ghost Story',desc:'Defeat 100 ghosts',rw:'gold:150',rwt:'+150 gold',c:c=>(save.bes.ghost||0)>=100},
  {id:'eternal_rest',name:'Eternal Rest',desc:'Survive 20 minutes in Graveyard endless',rw:'gold:500',rwt:'+500 gold',c:c=>c.lv===2&&c.endless&&c.t>=1200}
);
ACH.push(
  {id:'snare_poacher',vis:1,name:"Poacher's Bane",desc:'Defeat 40 Poachers',rw:'weapon:snare',rwt:"Unlocks Hunter's Snare",c:c=>(save.bes.poacher||0)>=40},
  {id:'pack_hunter',name:'Pack Hunter',desc:'Defeat 120 wolves',rw:'passive:fang',rwt:'Unlocks Wolf Fang',c:c=>(save.bes.wolf||0)>=120},
  {id:'blood_for_blood',vis:1,name:'Blood for Blood',desc:'Defeat an Elite',rw:'gold:150',rwt:'+150 gold',c:c=>(save.stats.hunted||0)>=1},
  {id:'apex_predator',vis:1,name:'Apex Predator',desc:'Defeat all six Elites',rw:'gold:400',rwt:'+400 gold',c:c=>HUNT_KEYS.every(k=>(save.bes[k]||0)>0)},
  {id:'giant_killer',name:'Giant Killer',desc:'Defeat 25 champion enemies',rw:'passive:mark',rwt:"Unlocks Hunter's Mark",c:c=>c.life.elites>=25}
);
ACH.push(
  {id:'tr_armor',vis:1,name:'Thick Skin',desc:'Survive 4 minutes after taking 25 hits',rw:'trait:armor',rwt:'Unlocks Armour in the Shop',c:c=>c.run.hits>=25&&c.t>=240},
  {id:'tr_regen',vis:1,name:'Mending',desc:'Heal 500 HP in total',rw:'trait:regen',rwt:'Unlocks Recovery in the Shop',c:c=>c.life.heal>=500},
  {id:'tr_haste',vis:1,name:'Quick Draw',desc:'Defeat 3000 enemies in total',rw:'trait:haste',rwt:'Unlocks Haste in the Shop',c:c=>c.life.kills>=3000},
  {id:'tr_area',vis:1,name:'Broad Strokes',desc:'Reach level 15 in one run',rw:'trait:area',rwt:'Unlocks Reach in the Shop',c:c=>c.p.level>=15},
  {id:'tr_crit',vis:1,name:'Eagle Eye',desc:'Defeat 100 hunters in total',rw:'trait:crit',rwt:'Unlocks Keen Eye in the Shop',c:c=>c.life.hunters>=100},
  {id:'tr_loot',vis:1,name:'Pocket Full',desc:'Collect 100 coins in one run',rw:'trait:loot',rwt:'Unlocks Luck in the Shop',c:c=>c.run.coins>=100},
  {id:'tr_fate',vis:1,name:'Tempting Fate',desc:'Defeat 3 bosses in one run',rw:'trait:fate',rwt:'Unlocks Fate in the Shop',c:c=>Object.values(c.run.boss).reduce((a,b)=>a+b,0)>=3}
);
const BEST_ACH=['naturalist','field_guide','bestiary_full'];
const ACH_ICON={tr_armor:'ic_shield',tr_regen:'ic_regen',tr_haste:'ic_haste',tr_area:'ic_ring',tr_crit:'ic_eye',tr_loot:'ic_clover',tr_fate:'ic_twin',first_steps:'tree',maxed:'ic_bow',forest_clear:'stag',beast_hunter:'boar',veteran:'ic_boots',brambles:'ic_thorn',spirit_guide:'ic_wisp',
  second_wind:'ic_heart',trigger_happy:'ic_skull',boar_slayer:'boar_king',captains_end:'captain',untouchable:'ic_regen',piggy:'ic_coin',still_waters:'shroom',
  evolved:'ic_star',gknight_slayer:'grave_knight',necro_slayer:'necromancer',graveyard_clear:'lich',night_watch:'skeleton',bone_collector:'skeleton_knight',zombie_apoc:'zombie',ghost_story:'ghost',eternal_rest:'crypt',elite_hunter:'ic_bolt',light_way:'ic_lantern',moonlit:'ic_moon',spirit_breaker:'ic_storm',prismatic:'ic_shield',frenzied:'ic_tonic',snare_poacher:'ic_snare',pack_hunter:'ic_fang',giant_killer:'ic_mark',goblin_hunter:'goblin',web_walker:'spider',queen_slayer:'spider_queen',hound_slayer:'hound_master',trap_master:'trapper',druid_bane:'druid',mod_nightmare:'ic_skull',mod_glass:'ic_bolt',mod_swarm:'ic_moon',seasoned:'ic_hide',scholar:'ic_tome',fortunate:'ic_clover',apex:'huntress',eternal:'bat',naturalist:'bat',field_guide:'archer',bestiary_full:'treant',collector:'ic_magnet',curator:'chest'};
const hasU=k=>!!save.unl[k];
let toasts=[];
function unlockAch(a){   // earned: reward is only applied once claimed from the Achievements screen
  save.ach[a.id]=1;
  toasts.push({title:a.name,sub:'Earned! Claim it in Achievements',t:4});
  if(G)G.newAch.push(a);
  sfx('ach',660,0.4,'triangle',0.08,600);
  persist();
}
function claimAch(a){
  if(!save.ach[a.id]||save.claimed[a.id])return;
  save.claimed[a.id]=1;
  if(a.rw.indexOf('gold:')===0)save.gold+=parseInt(a.rw.slice(5),10);
  else save.unl[a.rw]=1;
  toasts.push({title:a.name,sub:a.rwt,t:3});
  sfx('ach',760,0.35,'triangle',0.08,500);
  persist();
}
const nUnclaimed=()=>ACH.filter(a=>save.ach[a.id]&&!save.claimed[a.id]).length;
const nBes=()=>Object.keys(save.bes).length;
const nSeen=()=>Object.keys(save.seen.w).length+Object.keys(save.seen.p).length+Object.keys(save.seen.k).length;
function markSeen(kind,key){
  if(!save.seen[kind][key]){save.seen[kind][key]=1;persist();}
}
function checkAch(){
  if(!G)return;
  const c={t:G.t,p:G.p,run:G.run,life:save.stats,endless:G.endless,kills:G.kills,lv:G.lv};
  for(const a of ACH){if(!save.ach[a.id]&&a.c(c))unlockAch(a);}
}

/* ================= AUDIO ================= */
let AC=null,master=null,sfxBus=null,musBus=null,noiseBuf=null;const lastSfx={};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function initAudio(ctxA){
  AC=ctxA;
  master=AC.createGain();master.gain.value=0.9;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=0.004;comp.release.value=0.2;
  master.connect(comp);comp.connect(AC.destination);
  sfxBus=AC.createGain();sfxBus.gain.value=2.4*(save.vsfx??1);sfxBus.connect(master);
  musBus=AC.createGain();musBus.gain.value=0.5*(save.vmus??1);musBus.connect(master);
  const len=AC.sampleRate;noiseBuf=AC.createBuffer(1,len,AC.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  musInit();
}
function applyVol(){if(sfxBus)sfxBus.gain.value=2.4*(save.vsfx??1);if(musBus)musBus.gain.value=0.5*(save.vmus??1);}
function audio(){
  if(!AC){try{initAudio(new(window.AudioContext||window.webkitAudioContext)());}catch(e){AC=null;}}
  if(AC&&AC.state==='suspended'&&AC.resume&&!(save.mute&&save.nomus)){try{AC.resume();}catch(e){}}
  if(AC)musStart();
}
// building blocks (t = start time)
function tone(f,d,type,v,slide,t0,bus,att){
  const t=(t0||AC.currentTime),o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  const a=att||0.004;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v||0.05,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(bus||sfxBus);o.start(t);o.stop(t+d+0.02);
}
function noise(d,v,f0,f1,type,t0,bus,q){
  const t=(t0||AC.currentTime),s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;s.loop=true;fl.type=type||'bandpass';fl.Q.value=q||0.9;
  fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  s.connect(fl);fl.connect(g);g.connect(bus||sfxBus);s.start(t,Math.random()*0.5);s.stop(t+d+0.02);
}
const arp=(notes,gap,type,v,d)=>{const t=AC.currentTime;notes.forEach((m,i)=>tone(mtof(m),d||0.18,type||'triangle',v||0.06,0,t+i*gap,sfxBus,0.006));};
const jit=()=>0.92+Math.random()*0.16;
// named recipes: [min gap ms, fn(f param from caller)]
const SFXR={
  bolt:[45,()=>{const j=jit();noise(0.06,0.06,2600*j,5200,'bandpass',0,0,1.2);tone(230*j,0.09,'triangle',0.05,-100);}],
  axe:[80,()=>{const j=jit();noise(0.2,0.08,500*j,1500*j,'bandpass',0,0,1.4);tone(150*j,0.1,'triangle',0.035,-50);}],
  lob:[120,()=>{tone(280,0.2,'sine',0.05,420);noise(0.12,0.04,2000,4000,'highpass');}],
  splash:[90,()=>{noise(0.28,0.09,2600,300,'bandpass');tone(110,0.2,'triangle',0.08,-60);}],
  thorn:[120,()=>{noise(0.18,0.07,1200,300,'bandpass');tone(150,0.16,'triangle',0.05,60);}],
  shoot:[70,(f)=>{noise(0.08,0.06,2200,700,'bandpass');tone((f||300)*0.6,0.1,'triangle',0.03,-90);}],
  hit:[40,(v)=>{const j=jit();if(v===1){noise(0.07,0.08,900*j,260,'lowpass');tone(92*j,0.07,'sine',0.06,-30);}else if(v===2){tone(1150*j,0.06,'sine',0.016,380);noise(0.05,0.025,6500,9000,'highpass');}else{noise(0.045,0.055,2400*j,1100,'bandpass',0,0,1.4);tone(150*j,0.045,'triangle',0.032,-60);}}],
  kill:[50,()=>{const j=jit();tone(330*j,0.12,'triangle',0.06,-230);noise(0.07,0.05,1800,500,'bandpass');}],
  beat:[700,()=>{tone(62,0.12,'sine',0.16,-20);setTimeout(()=>tone(56,0.14,'sine',0.12,-20),170);}],
  hurt:[150,()=>{tone(210,0.28,'sawtooth',0.07,-140);noise(0.2,0.08,900,200,'lowpass');}],
  gem:[40,(f)=>{const fr=f||880;tone(fr,0.09,'sine',0.05);tone(fr*2,0.06,'triangle',0.02,0,AC.currentTime+0.012);}],
  plank:[60,()=>{const j=jit();tone(150*j,0.09,'triangle',0.07,-70);noise(0.05,0.07,1400,500,'bandpass');tone(300*j,0.05,'square',0.015,-120);}],
  deal:[45,()=>{const j=jit();noise(0.14,0.05,5200*j,1500,'highpass');tone(240*j,0.08,'triangle',0.02,80);}],
  tomb:[400,()=>{tone(64,0.5,'sine',0.14,-24);noise(0.35,0.08,420,90,'lowpass');arp([57,60,64],0.12,'triangle',0.03,0.5);}],
  coin:[40,()=>{const t=AC.currentTime;tone(1319,0.07,'square',0.03,0,t);tone(1760,0.16,'square',0.03,0,t+0.06);}],
  heal:[120,()=>arp([67,71,74,79],0.07,'triangle',0.05,0.22)],
  chest:[200,()=>arp([60,64,67,72,76],0.08,'triangle',0.07,0.3)],
  lvl:[300,()=>{arp([69,73,76,81],0.075,'triangle',0.07,0.3);noise(0.35,0.03,4000,9000,'highpass');}],
  evo:[300,()=>{tone(220,0.9,'sawtooth',0.06,880);tone(330,0.9,'triangle',0.05,990);noise(0.8,0.05,500,6000,'bandpass',0,0,2);arp([72,76,79,84],0.1,'triangle',0.06,0.5);}],
  ach:[200,()=>arp([76,79,84],0.09,'sine',0.07,0.4)],
  buy:[120,()=>{const t=AC.currentTime;tone(988,0.06,'square',0.03,0,t);tone(1319,0.14,'square',0.03,0,t+0.05);}],
  ui:[30,()=>{tone(520,0.05,'square',0.02,60);}],
  boss:[500,()=>{tone(82,1.1,'sawtooth',0.1,-24);tone(87,1.1,'sawtooth',0.07,-24);noise(1,0.06,200,80,'lowpass');}],
  swish:[40,()=>{const j=jit();noise(0.09,0.07,2400*j,6500*j,'bandpass',0,0,0.7);noise(0.07,0.03,6000,9000,'highpass');}],
  thrust:[70,()=>{const j=jit();noise(0.16,0.08,700*j,2600*j,'bandpass',0,0,0.8);tone(130*j,0.07,'triangle',0.025,-40);}],
  sling:[90,()=>{const j=jit();noise(0.1,0.05,1200,3200*j,'bandpass',0,0,1.1);tone(240*j,0.05,'triangle',0.04,-100,AC.currentTime+0.06);}],
  wisp:[60,()=>{const j=jit();tone(1320*j,0.08,'sine',0.016,200);tone(1980*j,0.06,'sine',0.009,0,AC.currentTime+0.03);}],
  clank:[120,()=>{const j=jit();tone(700*j,0.05,'triangle',0.03,-300);noise(0.05,0.06,4500,2500,'bandpass',0,0,2);}],
  hunt:[2500,()=>{const t=AC.currentTime;tone(55,1.7,'sawtooth',0.06,-10,t,0,0.5);tone(58,1.7,'triangle',0.08,-8,t,0,0.5);noise(1.5,0.05,300,1800,'bandpass',t,0,3);tone(220,1.3,'sine',0.045,-110,t+0.5);tone(330,1.0,'sine',0.02,-160,t+0.7);}],
  stalk:[300,()=>{noise(0.45,0.06,700,5200,'bandpass',0,0,4);tone(260,0.4,'sine',0.025,520);}],
  lunge:[200,()=>{noise(0.24,0.12,1600,380,'bandpass',0,0,1.2);tone(95,0.22,'triangle',0.06,-40);}],
  cleave:[300,()=>{noise(0.32,0.14,700,140,'lowpass');tone(68,0.38,'triangle',0.1,-26);noise(0.12,0.06,3200,800,'bandpass');}],
  brace:[400,()=>{tone(60,0.8,'sawtooth',0.05,30);noise(0.7,0.05,200,900,'bandpass',0,0,2);}],
  hex:[250,()=>{tone(180,0.5,'triangle',0.05,-60);noise(0.4,0.05,1200,300,'bandpass',0,0,2);tone(540,0.3,'sine',0.02,-200,AC.currentTime+0.1);}],
  blink:[250,()=>{tone(900,0.25,'sine',0.035,-700);noise(0.2,0.05,4000,1200,'highpass');}],
  edie:[1000,()=>{tone(110,1.0,'sawtooth',0.07,-70);noise(0.9,0.1,1400,90,'lowpass');arp([69,65,62,57],0.12,'triangle',0.05,0.5);}],
  dash:[300,()=>{noise(0.4,0.1,300,1400,'bandpass',0,0,1.6);tone(100,0.35,'sawtooth',0.07,60);}],
  pulse:[200,()=>{tone(90,0.35,'sine',0.14,-50);noise(0.3,0.08,1500,300,'bandpass');}],
  moon:[80,()=>{const j=jit();noise(0.16,0.05,1800*j,4200*j,'bandpass',0,0,1.6);tone(660*j,0.16,'sine',0.016,120);}],
  zap:[90,()=>{noise(0.1,0.09,7000,2500,'highpass');noise(0.18,0.07,1800,400,'bandpass',0,0,1.5);tone(70,0.18,'sine',0.07,-20);}],
  pwr:[100,(f)=>{tone(f||600,0.25,'triangle',0.045,300);tone((f||600)*1.5,0.3,'sine',0.035,200,AC.currentTime+0.08);}],
  thunder:[300,()=>{noise(0.7,0.18,2500,120,'lowpass');tone(70,0.5,'sawtooth',0.12,-30);noise(0.15,0.15,6000,2000,'highpass');}],
  win:[500,()=>arp([60,64,67,72,76,79,84],0.11,'triangle',0.07,0.45)],
  die:[500,()=>{tone(300,0.9,'sawtooth',0.07,-220);tone(150,1.0,'triangle',0.08,-90);noise(0.6,0.05,900,120,'lowpass');}]
};
function sfx(name,f,d,type,v,slide){
  if(save.mute||!AC)return;
  const now=performance.now(),R=SFXR[name];
  if(lastSfx[name]&&now-lastSfx[name]<(R?R[0]:70))return;
  lastSfx[name]=now;
  try{
    if(R)R[1](f);
    else tone(f,d,type,v,slide);
  }catch(e){}
}

/* ---- music: procedural, layered, tempo-locked ---- */
const MUS={bpm:92,step:0,next:0,timer:null,on:false,int:0,duck:1,layers:{}};
const CHORDS=[ // [pad chord, bass root] two bars each: Am F C G Am F Dm E
  [[57,60,64],45],[[53,57,60],53],[[52,55,60],48],[[50,55,59],55],
  [[57,60,64],45],[[53,57,60],53],[[53,57,62],50],[[52,56,59],52]];
const CHORDS2=[ // graveyard theme: Dm Bb Gm A | Dm Bb Fmaj7 A
  [[57,62,65],50],[[58,62,65],46],[[55,58,62],43],[[57,61,64],45],
  [[57,62,65],50],[[58,62,65],46],[[57,60,65],53],[[57,61,64],45]];
const ARPP=[0,1,2,1,0,2,3,2, 0,1,2,3,2,1,2,1];
const ARPP2=[0,2,1,2,0,2,3,2, 1,2,3,2,0,1,2,1];
function musInit(){
  MUS.layers={};
  for(const k of ['pad','arp','bass','drum']){const g=AC.createGain();g.gain.value=0;g.connect(musBus);MUS.layers[k]=g;}
  musApply(true);
}
function musStart(){
  if(MUS.on||!AC)return;
  MUS.on=true;MUS.next=AC.currentTime+0.12;MUS.step=0;
  MUS.timer=setInterval(musPump,60);
}
function musPump(){
  if(!AC||AC.state!=='running')return;
  const sd=60/MUS.bpm/4;
  while(MUS.next<AC.currentTime+0.25){musStep(MUS.step,MUS.next);MUS.next+=sd;MUS.step++;}
}
function musStep(s,t){
  const L=MUS.layers,bar=Math.floor(s/16)%16,t2=MUS.theme===2,ch=(t2?CHORDS2:CHORDS)[Math.floor(bar/2)],i16=s%16,int=MUS.int;
  if(s%32===0){ // pad swell for the 2-bar chord
    const dur=2*16*60/MUS.bpm/4+0.6;
    for(const m of ch[0]){
      const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
      o.type='triangle';o.frequency.value=mtof(m);o.detune.value=(Math.random()-0.5)*14;
      fl.type='lowpass';fl.frequency.value=1100;
      g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.16,t+1.2);g.gain.linearRampToValueAtTime(0.12,t+dur-1);g.gain.linearRampToValueAtTime(0.0001,t+dur);
      o.connect(fl);fl.connect(g);g.connect(L.pad);o.start(t);o.stop(t+dur+0.05);
    }
    const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=mtof(ch[1]-12);
    g2.gain.setValueAtTime(0.0001,t);g2.gain.linearRampToValueAtTime(0.2,t+1);g2.gain.linearRampToValueAtTime(0.0001,t+dur);
    o2.connect(g2);g2.connect(L.pad);o2.start(t);o2.stop(t+dur+0.05);
  }
  // arpeggio plucks (eighths; sixteenths when intense)
  if(int>=2||i16%2===0){
    const idx=(t2?ARPP2:ARPP)[i16]%4,m=ch[0][idx%3]+12+(idx===3?12:0);
    tone(mtof(m),t2?0.4:0.28,t2?'sine':'triangle',int>=2?0.11:0.14,0,t,L.arp,0.004);
    if(int===0&&i16%8===0)tone(mtof(m+12),0.5,'sine',0.05,0,t+0.02,L.arp,0.01);
  }
  if(int>=1&&i16%2===0){ // bass pulses
    const m=ch[1],acc=i16%8===0;
    tone(mtof(m),0.22,'triangle',acc?0.26:0.17,0,t,L.bass,0.005);
  }
  if(int>=1&&i16%4===0){ // kick
    const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);
    g.gain.setValueAtTime(0.5,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.16);o.connect(g);g.connect(L.drum);o.start(t);o.stop(t+0.18);
  }
  if(int>=2&&i16%2===0)noise(0.04,i16%4===2?0.1:0.05,6500,0,'highpass',t,L.drum);                 // hats
  if(int>=3&&(i16===4||i16===12))noise(0.14,0.12,1800,900,'bandpass',t,L.drum,0.8);              // snare-ish
}
function musApply(instant){
  if(!AC)return;
  const i=MUS.int,du=save.nomus?0:MUS.duck,t=AC.currentTime,L=MUS.layers;
  const tgt={pad:i===0?0.55:0.4,arp:i===0?0.3:0.4,bass:i>=1?0.55:0,drum:i===0?0:i===1?0.4:i===2?0.5:0.6};
  for(const k in tgt){L[k].gain.cancelScheduledValues(t);if(instant)L[k].gain.setValueAtTime(tgt[k],t);else L[k].gain.setTargetAtTime(tgt[k],t,0.6);}
  musBus.gain.cancelScheduledValues(t);musBus.gain.setTargetAtTime(0.8*du,t,instant?0.01:0.25);
}
let musKey='';
function musTick(){
  if(!AC)return;
  if(save.mute&&save.nomus){if(AC.state==='running'&&AC.suspend){try{AC.suspend();}catch(e){}}return;}
  let i=0,du=1;
  if(state==='play'||state==='levelup'||state==='pause'){
    const g=G;i=1;if(g&&g.t>300)i=2;if(g&&(g.t>720||(g.boss&&!g.boss.dead)||g.frenzy>0||g.moon>0||(g.shrine&&g.shrine.st===1)||g.huntN>0))i=3;
    if(state!=='play')du=0.4;
  }else if(state==='over'||state==='victory')du=0.5;
  const th=(G&&G.lv===2&&(state==='play'||state==='levelup'||state==='pause'||state==='over'||state==='victory'))?2:1;
  const k=i+'|'+du+'|'+save.nomus+'|'+th;
  if(k!==musKey){musKey=k;MUS.int=i;MUS.duck=du;if(MUS.theme!==th){MUS.theme=th;MUS.bpm=th===2?(MUS.bpm1||(MUS.bpm1=MUS.bpm))*0.82:(MUS.bpm1||MUS.bpm);}musApply(false);}
}
function sfxTest(names,gapSec){
  const secs=names.length*gapSec+1,oc=new OfflineAudioContext(2,44100*secs,44100),prev=[AC,master,sfxBus,musBus,MUS.layers,save.mute];
  initAudio(oc);save.mute=false;
  names.forEach((n,i)=>{const R=SFXR[n];const t0=i*gapSec;
    // recipes use AC.currentTime; shift by wrapping currentTime
    Object.defineProperty(oc,'currentTime',{get:()=>t0,configurable:true});try{R[1]();}catch(e){}});
  return oc.startRendering().then(buf=>{[AC,master,sfxBus,musBus,MUS.layers,save.mute]=prev;return buf;});
}
// offline render of the music for tests/previews
function audioTest(seconds,intensity){
  const oc=new OfflineAudioContext(2,44100*seconds,44100),prev=[AC,master,sfxBus,musBus,MUS.int,MUS.duck,MUS.layers];
  initAudio(oc);MUS.int=intensity;MUS.duck=1;musApply(true);
  const sd=60/MUS.bpm/4;let t=0,s=0;while(t<seconds){musStep(s,t);t+=sd;s++;}
  return oc.startRendering().then(buf=>{[AC,master,sfxBus,musBus]=prev;MUS.int=prev[4];MUS.duck=prev[5];MUS.layers=prev[6];return buf;});
}

/* ================= SIZING & PIXEL SPRITES ================= */
const pixCache=new Map();
let groundTile=null;
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,perfLvl>0?1:1.5);
  W=window.innerWidth||360;H=window.innerHeight||640;
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  const cs=getComputedStyle(probe);
  SAT=Math.max(10,parseFloat(cs.paddingTop)||0);SAB=Math.max(6,parseFloat(cs.paddingBottom)||0);
  if(/[?&]safe/.test(location.search||'')){SAT=47;SAB=34;}
  Z=clamp(Math.min(W,H)/360,0.9,1.8);
  VW=W/Z;VH=H/Z;
  U=clamp(Math.min(W/390,H/760),0.8,1.3);
  pixCache.clear();
}
function pixCanvas(name,frame,k,white){
  const sil=white===2,tint=typeof white==='string'?white:null;
  const key=name+'|'+frame+'|'+k+(white?'w'+white:'');
  let c=pixCache.get(key);if(c)return c;
  const s=SPR[name],fr=s.frames[frame%s.frames.length];
  const ow=s.w+2,oh=s.h+2;
  const base=document.createElement('canvas');base.width=ow;base.height=oh;
  const g=base.getContext('2d');
  const id=g.createImageData(ow,oh),d=id.data;
  const put=(x,y,r,gg,b)=>{const i=(y*ow+x)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;};
  const op=(x,y)=>x>=0&&y>=0&&x<s.w&&y<s.h&&fr[y][x]!=='.';
  if(s.ol!==0&&!tint)for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    if(fr[y][x]==='.')continue;
    const nb=[[1,0],[-1,0],[0,1],[0,-1]];
    for(const[dx,dy]of nb){if(!op(x+dx,y+dy)){if(sil)put(x+dx+1,y+dy+1,52,70,60);else put(x+dx+1,y+dy+1,26,18,32);}}
  }
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    const ch=fr[y][x];if(ch==='.')continue;
    if(tint)put(x+1,y+1,parseInt(tint.substr(1,2),16),parseInt(tint.substr(3,2),16),parseInt(tint.substr(5,2),16));
    else if(sil)put(x+1,y+1,8,12,10);
    else if(white)put(x+1,y+1,255,255,255);
    else{const h=s.pal[ch];put(x+1,y+1,parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16));}
  }
  g.putImageData(id,0,0);
  if(k<=1)c=base;
  else{c=document.createElement('canvas');c.width=ow*k;c.height=oh*k;const g2=c.getContext('2d');g2.imageSmoothingEnabled=false;g2.drawImage(base,0,0,ow*k,oh*k);}
  pixCache.set(key,c);return c;
}
// S = world width of the sprite's own pixels; zz = zoom used for cache resolution
function drawPix(name,frame,x,y,S,flip,white,zz){
  const s=SPR[name],pu=S/s.w,dw=(s.w+2)*pu,dh=(s.h+2)*pu;
  const k=Math.max(1,Math.ceil(pu*(zz||Z)*DPR));
  const c=pixCanvas(name,frame,k,white);
  if(flip){
    const fk=name+'|'+frame+'|'+k+(white?'w'+white:'')+'F';let fc=pixCache.get(fk);
    if(!fc){fc=document.createElement('canvas');fc.width=c.width;fc.height=c.height;const fg=fc.getContext('2d');fg.imageSmoothingEnabled=false;fg.translate(c.width,0);fg.scale(-1,1);fg.drawImage(c,0,0);pixCache.set(fk,fc);}
    ctx.drawImage(fc,x-dw/2,y-dh/2,dw,dh);
  }else ctx.drawImage(c,x-dw/2,y-dh/2,dw,dh);
}
const icon=(name,x,y,size)=>drawPix('ic_'+name,0,x,y,size,false,false,1);
function hash(a,b){
  let h=(Math.imul(a,374761393)+Math.imul(b,668265263))|0;
  h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;
  return(h>>>0)/4294967296;
}
function makeGround(){
  const n=128,c=document.createElement('canvas');c.width=c.height=n;
  const g=c.getContext('2d');
  g.fillStyle='#2e5a33';g.fillRect(0,0,n,n);
  let sd=12345;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  const cols=['#2a5230','#336238','#3a6e3d','#264a2c'];
  for(let i=0;i<900;i++){g.fillStyle=cols[Math.floor(R()*4)];g.fillRect(Math.floor(R()*n),Math.floor(R()*n),1+Math.floor(R()*2),1);}
  for(let i=0;i<60;i++){
    const x=Math.floor(R()*(n-3)),y=Math.floor(R()*(n-3));
    g.fillStyle='#4f8f4a';g.fillRect(x,y,1,2);g.fillRect(x+2,y+1,1,2);g.fillStyle='#3a6e3d';g.fillRect(x+1,y+1,1,1);
  }
  const fc=['#f4eed6','#ffd34d','#e0455a','#a98be0'];
  for(let i=0;i<5;i++){g.fillStyle=fc[Math.floor(R()*4)];g.fillRect(Math.floor(R()*n),Math.floor(R()*n),1,1);}
  for(let i=0;i<5;i++){
    const x=Math.floor(R()*(n-8)),y=Math.floor(R()*(n-6));g.fillStyle='#4a4a30';
    g.fillRect(x+1,y,5,1);g.fillRect(x,y+1,7,2);g.fillRect(x+1,y+3,5,1);
  }
  return c;
}
const TILE=256;

/* ================= INPUT ================= */
const keys={};let joy=null,drag=null;const buttons=[];
let state='menu',G=null,menuT=0,scrollY=0,scrollMax=0,scrollV=0,scrollShow=0,armed=null;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
let botMove=null;
function moveVec(){
  if(botMove)return botMove;
  let x=0,y=0;
  if(joy){
    const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy),R=50;
    if(d>5){const m=Math.min(1,d/R);x=dx/d*m;y=dy/d*m;}
  }
  if(keys.arrowleft||keys.a)x-=1;
  if(keys.arrowright||keys.d)x+=1;
  if(keys.arrowup||keys.w)y-=1;
  if(keys.arrowdown||keys.s)y+=1;
  const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
  return{x,y};
}
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();audio();scrollV=0;
  const x=e.clientX,y=e.clientY;
  for(let i=buttons.length-1;i>=0;i--){
    const b=buttons[i];
    if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){press={b,id:e.pointerId,x0:x,y0:y,on:true};sfx(b.snd||'ui',420,0.04,'square',0.025,40);if(state==='ach'||state==='shop'||state==='codex'||state==='stats')drag={id:e.pointerId,y0:y,s0:scrollY,lt:performance.now(),ly:scrollY,v:0};return;}
  }
  if(state==='play'&&!joy){
    joy={id:e.pointerId,ox:x,oy:y,x,y};
    try{cv.setPointerCapture(e.pointerId);}catch(_){}
  }else if(state==='ach'||state==='shop'||state==='codex'||state==='stats'){drag={id:e.pointerId,y0:y,s0:scrollY,lt:performance.now(),ly:scrollY,v:0};}
});
cv.addEventListener('pointermove',e=>{
  if(joy&&e.pointerId===joy.id){
    joy.x=e.clientX;joy.y=e.clientY;
    const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy),L=75;
    if(d>L){joy.ox+=dx/d*(d-L);joy.oy+=dy/d*(d-L);}
  }
  if(drag&&e.pointerId===drag.id){
    let raw=drag.s0-(e.clientY-drag.y0);
    if(raw<0)raw*=0.4;else if(raw>scrollMax)raw=scrollMax+(raw-scrollMax)*0.4;
    const now=performance.now(),dtm=Math.max(1,now-drag.lt);
    drag.v=drag.v*0.55+((raw-drag.ly)/dtm*1000)*0.45;drag.lt=now;drag.ly=raw;scrollY=raw;scrollShow=1;
  }
  if(press&&e.pointerId===press.id){
    const b=press.b,x=e.clientX,y=e.clientY;
    press.on=x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h&&Math.hypot(x-press.x0,y-press.y0)<14;
  }
});
const endPtr=e=>{
  if(joy&&e.pointerId===joy.id)joy=null;
  if(drag&&e.pointerId===drag.id){scrollV=(performance.now()-drag.lt<90)?clamp(drag.v,-3200,3200):0;drag=null;}
  if(press&&e.pointerId===press.id){const pr=press;press=null;if(pr.on&&e.type==='pointerup'){pr.b.fn();if(pr.b.w>60&&!pr.b.quiet)uiBurst(pr.b.x+pr.b.w/2,pr.b.y+pr.b.h/2,'#ffe9a8',7,95);}}
};
cv.addEventListener('pointerup',endPtr);
cv.addEventListener('pointercancel',endPtr);
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
cv.addEventListener('wheel',e=>{if(state==='ach'||state==='shop'||state==='codex'||state==='stats'){e.preventDefault();scrollV+=e.deltaY*5;scrollShow=1;}},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='play'){state='pause';joy=null;}persist();if(AC&&AC.suspend){try{AC.suspend();}catch(e){}}}else if(AC&&AC.resume){try{AC.resume();}catch(e){}}});

/* ================= GAME SETUP ================= */
/* each character has one starting weapon; every other free weapon is found by levelling up */
const CHARS={huntress:{name:'The Huntress',start:'bow'}};
function newGame(endlessMode,lv){
  lastHitBy='';
  const sw0=CHARS.huntress.start;
  const act={};for(const k in MODS)if(hasU('mod:'+k)&&save.mods[k])act[k]=1;
  const maxHp=100*(1+sval('hp')/100)*(act.glass?0.5:1);
  const p={x:0,y:0,r:11,hp:maxHp,maxHp,speed:112*(1+sval('spd')/100),face:1,inv:0,moving:0,
    magnet:60*(1+sval('mag')/100),dmgMul:(1+sval('dmg')/100)*(act.glass?2:1),xpMul:(1+sval('xp')/100)*(act.swarm?1.5:1),
    cdMul:1-sval('haste')/100,regen:sval('regen'),armor:sval('armor')/100,area:1+sval('area')/100,crit:sval('crit')/100,luck:sval('loot')/100,level:1,xp:0,xpNext:5};
  G={lv:lv===2?2:1,summons:[],mods:act,p,t:0,enemies:[],proj:[],eproj:[],gems:[],floats:[],parts:[],fx:[],patches:[],lobs:[],
    weapons:{[sw0]:{id:sw0,stage:0,lvl:1,t:0.3,a:0}},passives:{},
    kills:0,coins:0,spawnAcc:0,shake:0,flash:0,cam:{x:-VW/2,y:-VH/2},
    bossIdx:0,rerolls:sval('fate'),nextSwarm:38,amb:[],nextCycle:WIN_TIME+180,cycleI:0,pending:0,chests:0,relics:[],chest:false,opts:[],lvlDelay:0,
    banner:null,boss:null,frenzy:0,nextEvent:100+Math.random()*30,achT:0.5,saveT:10,won:false,endless:!!endlessMode,newAch:[],
    still:0,hint:save.runs===0?5:0,
    run:{dmgW:{},hits:0,maxStill:0,maxed:false,evolved:0,stage2:false,coins:0,boss:{boar:0,captain:0,stag:0,queen:0,hound:0,gknight:0,necro:0,lich:0}}};
  joy=null;scrollY=0;state='play';
  markSeen('w',sw0);
}
function gain(v){
  const g=G,p=g.p;
  p.xp+=v*softCap(p.xpMul,2)*(G.zXp||1);
  while(p.xp>=p.xpNext){p.xp-=p.xpNext;p.level++;p.lvT=0.45;g.fx.push({k:'ring',x:p.x,y:p.y,r0:6,r1:90,t:0.5,max:0.5,c:'#ffe58a',w:3});g.fx.push({k:'ring',x:p.x,y:p.y,r0:2,r1:56,t:0.4,max:0.4,c:'#ffffff',w:2});p.xpNext=xpNeed(p.level);g.pending++;}
}
/* ---- weapon helpers ---- */
const wkey=w=>w.stage===0?w.id:WDEF[w.id].evos[w.stage-1];
const wmax=w=>w.stage===0?WDEF[w.id].max:EVO[wkey(w)].max;
function wst(w){
  const t=ST[wkey(w)],i=w.lvl-1,o={},p=G&&G.p;
  for(const k in t)o[k]=Array.isArray(t[k])?t[k][i]:t[k];
  if(p){
    if(p.area){if(o.r)o.r*=p.area;if(o.rad)o.rad*=p.area;if(o.br)o.br*=p.area;}
    if(p.amount&&o.n)o.n+=p.amount;
    if(p.durMul){if(o.dur)o.dur*=p.durMul;if(o.pd)o.pd*=p.durMul;}
  }
  return o;
}
const wTier=lvl=>lvl>=7?2:lvl>=4?1:0;
const tIcon=(id,lvl)=>{const b=WDEF[id].icon,t=wTier(lvl);return t?b+(t+1):b;};
const tName=(id,lvl)=>{const d=WDEF[id];return d.tn?d.tn[wTier(lvl)]:d.name;};
const wName=w=>w.stage===0?tName(w.id,w.lvl):EVO[wkey(w)].name;
const wIcon=w=>w.stage===0?tIcon(w.id,w.lvl):EVO[wkey(w)].icon;
function openLevelUp(){
  const g=G;g.pending--;g.pickI=undefined;
  const pool=[],wc=Object.keys(g.weapons).length,pc=Object.keys(g.passives).length;
  for(const k in g.weapons){const w=g.weapons[k];if(w.lvl<wmax(w))pool.push({kind:'w',key:k,lvl:w.lvl+1});}
  if(wc<4)for(const k in WDEF){if(!g.weapons[k]&&(!WDEF[k].unl||hasU(WDEF[k].unl)))pool.push({kind:'w',key:k,lvl:1});}
  for(const k in g.passives){if(g.passives[k]<pmax(k))pool.push({kind:'p',key:k,lvl:g.passives[k]+1});}
  if(pc<4)for(const k in PASS){if(!g.passives[k]&&(!PASS[k].unl||hasU(PASS[k].unl)))pool.push({kind:'p',key:k,lvl:1});}
  // weighted draw: things you already own come up far more often, so builds can grow
  const wt=o=>o.kind==='w'?(o.lvl>1?3.2:(wc<2?1.6:1.0)):(o.lvl>1?2.2:0.7);
  let opts=[];const bag=pool.slice();
  while(opts.length<3&&bag.length){let tot=0;for(const o of bag)tot+=wt(o);let r=Math.random()*tot,i=0;for(;i<bag.length-1;i++){r-=wt(bag[i]);if(r<=0)break;}opts.push(bag.splice(i,1)[0]);}
  if(hasU('evo')){
    for(const k in g.weapons){
      const w=g.weapons[k];
      if(w.stage<WDEF[k].evos.length&&w.lvl>=wmax(w)&&Math.random()<0.4+g.p.luck*0.6){
        const ev={kind:'evo',key:k};
        if(opts.length>=3)opts[Math.floor(Math.random()*3)]=ev;else opts.push(ev);
        break;
      }
    }
  }
  if(opts.length<3)opts.push({kind:'heal'});
  if(opts.length<3)opts.push({kind:'gold'});
  g.opts=opts;g.lvlDelay=0.45;joy=null;state='levelup';
  sfx('lvl',520,0.35,'triangle',0.09,520);
}
const chestGold=()=>30;
function openChest(){
  const g=G;g.chests--;g.chest=true;
  const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  // the chest decides for you: coins first, then an upgrade to something you own, then an evolution when one is ready
  let evo=null;
  if(hasU('evo'))for(const k of sh(Object.keys(g.weapons))){const w=g.weapons[k];if(w.stage<WDEF[k].evos.length&&w.lvl>=wmax(w)){evo={kind:'evo',key:k};break;}}
  const ups=[];
  for(const k of Object.keys(g.weapons)){const w=g.weapons[k];if(w.lvl<wmax(w))ups.push({kind:'w',key:k,lvl:w.lvl+1});}
  for(const k of Object.keys(g.passives)){if(g.passives[k]<pmax(k))ups.push({kind:'p',key:k,lvl:g.passives[k]+1});}
  const r=Math.max(0,Math.random()-G.p.luck),n=evo?(r<0.3?1:r<0.65?2:3):(r<0.6?1:2);
  const opts=[{kind:'cgold'}];
  {  // a rare relic can replace the coins
    const pool=Object.keys(RELICS).filter(k=>!g.relics.includes(k));
    g.relicMiss=(g.relicMiss||0)+1;
    if(pool.length&&Math.random()<0.07+g.p.luck*0.4+0.035*(g.relicMiss-1)){
      let tot=0;for(const k of pool)tot+=RELICS[k].w||1;let rr=Math.random()*tot,pick=pool[0];
      for(const k of pool){rr-=RELICS[k].w||1;if(rr<=0){pick=k;break;}}
      opts[0]={kind:'relic',id:pick};g.relicMiss=0;
    }
  }
  if(n>=2&&ups.length)opts.push(sh(ups)[0]);
  else if(n>=2)opts.push({kind:'cgold',more:1});
  if(n>=3&&evo)opts.push(evo);
  g.opts=opts;g.lvlDelay=99;g.chestT=0.95+0.1*opts.length+0.5+1.1;joy=null;state='levelup';stateT=0;g.chestBurst=0;dealN=0;
  sfx('tomb');
}
function finishChest(){
  const g=G,opts=g.opts.slice();g.chest=false;
  for(const o of opts){applyReward(o);}
  const p=g.p;
  g.fx.push({k:'ring',x:p.x,y:p.y,r0:8,r1:64,t:0.45,max:0.45,c:'#ffd86b',w:3});
  if(g.pending>0)openLevelUp();else if(g.chests>0)openChest();else state='play';
}
function finishPick(){const g=G;if(g&&g.pickI!==undefined&&state==='levelup'&&stateT-g.pickT>=0.3){const o=g.opts[g.pickI];g.pickI=undefined;if(o)choose(o);}}
function choose(o){
  const g=G,p=g.p;g.chest=false;
  applyReward(o);
  if(g.pending>0)openLevelUp();else if(g.chests>0)openChest();else state='play';
}
function applyReward(o){
  const g=G,p=g.p;
  if(o.kind==='w'){
    const w=g.weapons[o.key];
    if(w)w.lvl++;else{g.weapons[o.key]={id:o.key,stage:0,lvl:1,t:0.3,a:0};markSeen('w',o.key);}
    {const w3=g.weapons[o.key];if(w3.stage===0&&(w3.lvl===4||w3.lvl===7)){for(let i=0;i<3;i++)g.fx.push({k:'ring',x:p.x,y:p.y,r0:6,r1:60+i*40,t:0.4+i*0.12,max:0.4+i*0.12,c:i%2?'#ffd34d':'#ffffff',w:3-i*0.6});for(let i=0;i<16;i++){const a=Math.random()*TAU,sp=rnd(50,150);g.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,gy:120,t:0.7,max:0.7,c:i%2?'#ffd34d':'#fff6c8',r:rnd(1.5,2.8)});}sfx('evo2',523,0.25,'triangle',0.07,260);setTimeout(()=>sfx('evo2',784,0.3,'triangle',0.07,200),120);}}
    const w2=g.weapons[o.key];if(w2.stage===0&&w2.lvl>=WDEF[o.key].max)g.run.maxed=true;
  }else if(o.kind==='p'){g.passives[o.key]=o.lvl;PASS[o.key].apply(p);markSeen('p',o.key);}
  else if(o.kind==='evo'){
    const w=g.weapons[o.key];markSeen('w',WDEF[o.key].evos[w.stage]);w.stage++;w.lvl=1;w.t=0.2;
    g.run.evolved++;if(w.stage>=2)g.run.stage2=true;
    const en2=EVO[WDEF[o.key].evos[w.stage-1]];
    g.flash=0.6;g.shake=10;g.hitstop=0.1;g.slowT=0.7;g.banner={text:'EVOLVED: '+(en2?en2.name:''),t:2.6,col:'#ffd34d'};
    sfx('evo',300,0.8,'sawtooth',0.1,900);
    [[0.12,523],[0.24,659],[0.36,784],[0.5,1047]].forEach(([dl,f])=>setTimeout(()=>sfx('evo2',f,0.28,'triangle',0.07,40),dl*1000));
    for(let i=0;i<4;i++)g.fx.push({k:'ring',x:p.x,y:p.y,r0:6,r1:90+i*55,t:0.5+i*0.14,max:0.5+i*0.14,c:i%2?'#ffd34d':'#ffffff',w:4-i*0.6});
    for(let i=0;i<34;i++){const a=Math.random()*TAU,s=rnd(60,200);g.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,gy:140,t:0.9,max:0.9,c:i%3?'#ffd34d':'#fff6c8',r:rnd(1.8,3.4)});}
  }else if(o.kind==='relic'){g.relics.push(o.id);RELICS[o.id].apply(p,g);markSeen('r',o.id);g.fx.push({k:'ring',x:p.x,y:p.y,r0:8,r1:80,t:0.5,max:0.5,c:'#ff9ae0',w:3});sfx('evo2',700,0.3,'triangle',0.07,200);}
  else if(o.kind==='heal'){healP(p.maxHp*0.3);}
  else if(o.kind==='cfull'){healP(p.maxHp);}
  else if(o.kind==='cgold'){const gv=chestGold();g.coins+=gv;g.run.coins+=gv;addFloat(p.x,p.y-24,'+'+gv,'#ffd34d');}
  else if(o.kind==='clvl'){g.pending++;}
  else if(o.kind==='cfury'){p.fury=25;addFloat(p.x,p.y-24,'FURY!','#ff9a5a');}
  else{g.coins+=25;g.run.coins+=25;}
  g.fx.push({k:'ring',x:p.x,y:p.y,r0:8,r1:64,t:0.45,max:0.45,c:'#ffd86b',w:3});
  g.fx.push({k:'ring',x:p.x,y:p.y,r0:4,r1:38,t:0.35,max:0.35,c:'#ffffff',w:2});
  for(let i=0;i<10;i++){const a=Math.random()*TAU,s=rnd(50,120);g.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,t:0.5,max:0.5,c:i%2?'#ffd86b':'#fff6c8',r:2});}
}
function healP(v){
  const p=G.p,before=p.hp;p.hp=Math.min(p.maxHp,p.hp+v);
  const h=p.hp-before;if(h>0){save.stats.heal+=h;addFloat(p.x,p.y-18,'+'+Math.round(h),'#7dff7d');}
}

/* ================= ENEMIES ================= */
function pickType(t){
  let tot=0;const c=[];
  for(const k in ETYPES){
    const d=ETYPES[k];if((d.lv||1)!==(G.lv||1)||d.from>t||!d.w||d.kind==='boss')continue;
    let w=d.w;if(k==='bat')w=Math.max(2,10-t/60);else if(k==='skeleton')w=Math.max(3,10-t/70);
    c.push([k,w]);tot+=w;
  }
  let r=Math.random()*tot;
  for(const[k,w]of c){r-=w;if(r<=0)return k;}
  return G.lv===2?'skeleton':'bat';
}
function spawnEnemy(key,ang,dist,hpMul){
  const d=ETYPES[key],g=G,p=g.p;
  if(d.kind!=='boss'&&g.enemies.length>=400){
    // hard ceiling for phones: quietly retire the farthest ordinary enemy
    let fi=-1,fd=0;for(let i=0;i<g.enemies.length;i++){const o=g.enemies[i];if(o.boss||o.el||o.hunt||o.dead)continue;const dd=(o.x-p.x)**2+(o.y-p.y)**2;if(dd>fd){fd=dd;fi=i;}}
    if(fi>=0)g.enemies[fi].dead=true;
  }
  if(ang===undefined){
    // pick the candidate angle furthest from recent spawns so enemies arrive from all around
    const la=g.lastAng||(g.lastAng=[]);let best=0,bd=-1;
    for(let i=0;i<6;i++){
      const c=Math.random()*TAU;let md=9;
      for(const o of la){let df=Math.abs(c-o)%TAU;if(df>Math.PI)df=TAU-df;if(df<md)md=df;}
      if(md>bd){bd=md;best=c;}
    }
    ang=best;la.push(ang);if(la.length>6)la.shift();
  }
  if(dist===undefined)dist=Math.max(VW,VH)*0.58+Math.random()*150;
  let hm=hpMul||(1+g.t/220+Math.max(0,g.t-480)/140);if(g.mods.nightmare&&!hpMul)hm*=1.5;
  const e={k:key,x:p.x+Math.cos(ang)*dist,y:p.y+Math.sin(ang)*dist,hp:d.hp*hm,maxHp:d.hp*hm,
    r:d.r,sp:d.sp*(0.8+Math.random()*0.4),dmg:d.dmg*(1+g.t/900)*(g.mods.nightmare?1.3:1),xp:d.xp,S:d.S,spr:d.spr,
    kx:0,ky:0,bt:0,flash:0,slow:0,age:0,dead:false,boss:d.kind==='boss',face:1,ph:Math.random()*8,
    sh:1+Math.random()*2,t2:5,pt:2,pst:0,dx:0,dy:0,kind:d.kind,armor:d.armor||0,sd:Math.random()<0.5?1:-1,mt:0};
  if(d.kind!=='boss'&&key!=='goblin'){
    const rr=Math.random();
    const sz=Math.min(rr<0.12?0.7+Math.random()*0.12:rr<0.86?0.92+Math.random()*0.2:rr<0.96?1.2+Math.random()*0.15:1.5+Math.random()*0.2,Math.max(1,68/d.S));
    e.sz=sz;e.S*=sz;e.r*=sz;e.hp*=sz*sz;e.maxHp*=sz*sz;e.dmg*=Math.pow(sz,0.4);e.sp*=Math.pow(sz,-0.35);e.xp=Math.max(1,Math.round(e.xp*sz*sz));
  }
  g.enemies.push(e);return e;
}
const PICKS={4:{ic:'ic_magnet',col:'#7a9aff'},5:{ic:'ic_bolt',col:'#b58aff'},6:{ic:'ic_shield',col:'#7fb4ff'},7:{ic:'ic_tonic',col:'#5ee89a'}};
const ELITE={
  swift:{name:'Swift',col:'#5ee0ff',lore:'A cyan glow marks it. Moves far faster than others of its kind.'},
  brute:{name:'Brute',col:'#ff9a3a',lore:'An orange glow marks it. Huge and very hard to put down.'},
  savage:{name:'Savage',col:'#ff4fd0',lore:'A magenta glow marks it. Hits several times harder than normal.'},
  gilded:{name:'Gilded',col:'#ffd34d',lore:'A golden glow marks it. Carries a fortune and pays out richly.'},
  packleader:{name:'Packleader',col:'#9fe05a',lore:'A green glow marks it. Calls its pack to its side every few seconds.'},
  juggernaut:{name:'Juggernaut',col:'#ff7a3a',lore:'A burning glow marks it. Slow and armoured, it stops to slam the ground around it.'},
  hexer:{name:'Hexer',col:'#c06aff',lore:'A violet glow marks it. Keeps its distance and wards nearby enemies against harm.'}};
const ELITE_BASIC=['swift','brute','savage','gilded'],ELITE_ALL=['swift','brute','savage','gilded','packleader','juggernaut','hexer'];
const pickElite=t=>{const a=t>=330?ELITE_ALL:ELITE_BASIC;return a[Math.floor(Math.random()*a.length)];};
function makeElite(e,kind){
  const el=ELITE[kind];e.el=kind;e.elc=el.col;
  if(kind==='swift'){e.sp*=1.75;e.hp=e.maxHp=e.maxHp*1.2;e.xp*=3;}
  else if(kind==='brute'){e.hp=e.maxHp=e.maxHp*4;e.S*=1.3;e.r*=1.3;e.sp*=0.85;e.xp*=3;}
  else if(kind==='savage'){e.dmg*=2.6;e.hp=e.maxHp=e.maxHp*1.3;e.xp*=3;}
  else if(kind==='packleader'){e.hp=e.maxHp=e.maxHp*2.4;e.xp*=4;e.S*=1.1;e.r*=1.1;e.et=rnd(1.5,3);}
  else if(kind==='juggernaut'){e.hp=e.maxHp=e.maxHp*5;e.S*=1.45;e.r*=1.45;e.sp*=0.8;e.xp*=5;e.armor=Math.max(e.armor||0,0.25);e.dmg*=1.15;e.et=rnd(3,5);}
  else if(kind==='hexer'){e.hp=e.maxHp=e.maxHp*2;e.xp*=4;e.et=rnd(2,4);}
  else{e.hp=e.maxHp=e.maxHp*2;e.xp*=6;e.sp*=1.1;}
  return e;
}
function spawnNormal(t){
  const k0=pickType(t);
  if(ETYPES[k0].mass){
    const n=2+Math.floor(Math.random()*3)+Math.floor(t/360),a0=Math.random()*TAU,d0=Math.max(VW,VH)*0.58+Math.random()*100;let f=null;
    for(let i=0;i<n;i++){const e=spawnEnemy(k0,a0+rnd(-0.16,0.16),d0+rnd(0,80));f=f||e;}
    G.spawnAcc-=(n-1)*0.7;return f;
  }
  const e=spawnEnemy(k0);
  const ch=t<60?0:Math.min(0.025,0.004+t/60000)*(G.frenzy>0?1.5:1);
  if(!e.boss&&Math.random()<ch)makeElite(e,pickElite(t));
  return e;
}
function pickEvent(t){
  const pool=[];
  if(G.lv===2){if(t>=150)pool.push(['graverise',3.5]);}
  if(t>=240)pool.push(['moon',2]);
  if(t>=200)pool.push(['fog',1.5]);
  if(t>=120)pool.push(['goblin',1.5]);
  if(t>=150&&!G.shrine)pool.push(['shrine',2]);
  let tot=0;for(const q of pool)tot+=q[1];if(!pool.length)return null;
  let r=Math.random()*tot;for(const q of pool){r-=q[1];if(r<=0)return q[0];}
  return pool[0][0];
}
function startEvent(kind){
  const g=G,p=g.p;
  if(kind==='moon'){
    g.moon=35;g.banner={text:'BLOOD MOON',t:2.6,col:'#ff4a4a'};g.shake=Math.max(g.shake,6);sfx('boss',90,0.8,'sawtooth',0.1,-30);
  }else if(kind==='fog'){
    g.fog=30;g.banner={text:'A THICK FOG ROLLS IN',t:2.6,col:'#cfd8e8'};sfx('pwr',200,0.5,'sine',0.06,-100);
  }else if(kind==='graverise'){
    addSummon(p.x,p.y,{n:10+Math.floor(g.t/90),keys:['zombie','zombie','skeleton','skeleton','ghost'],r:150,t:1.8,col:'#9a7acb',ev:1});
    g.banner={text:'THE GRAVES RISE!',t:2.6,col:'#c9a0ff'};g.shake=Math.max(g.shake,6);sfx('boss',80,0.9,'sawtooth',0.1,-20);
  }else if(kind==='shrine'){
    if(g.shrine)return;
    const a=Math.random()*TAU,d=Math.min(VW,VH)*0.36;
    g.shrine={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,st:0,idle:75,left:22,max:22};
    g.banner={text:'A CURSED SHRINE APPEARS',t:2.8,col:'#d28aff'};sfx('pwr',160,0.6,'sine',0.07,300);
    if(!save.seenShrine){save.seenShrine=1;toasts.push({title:'Cursed Shrine',sub:'Touch it and survive its curse for a reward',t:4});}
  }else if(kind==='goblin'){
    const gb=spawnEnemy('goblin',Math.random()*TAU,Math.max(VW,VH)*0.45,1);gb.e=1;
    g.banner={text:'A TREASURE GOBLIN!',t:2.6,col:'#ffd34d'};sfx('chest',900,0.3,'triangle',0.06,300);
  }
}
function spawnBoss(key,hpMul){
  const e=spawnEnemy(key,undefined,Math.max(VW,VH)*0.55,hpMul||1);
  const d=ETYPES[key];
  e.bossKey=d.boss;e.name=d.name;e.hp=e.maxHp=d.hp*(hpMul||1);e.sh=2;e.t2=6;e.pt=2.5;
  G.boss=e;G.cine=2.8;
  G.banner={text:d.name,t:3,col:'#ff6a6a'};G.shake=Math.max(G.shake,8);
  sfx('boss',110,0.7,'sawtooth',0.1,-40);
}
function eShot(x,y,ang,spd,dmg,col,r,web){
  const q={x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,dmg,life:3.5,r:r||5,col:col||'#e0c070',ang,web:!!web,src:curSrc};G.eproj.push(q);return q;
}
function teleShot(e,ang,offs,o){e.aim=o.t;addSummon(e.x,e.y-4,{line:1,arrow:1,q:1,src:e,ang,offs,t:o.t,len:o.len||420,spd:o.spd||300,dmg:o.dmg,col:o.col||'#e0c070',sr:o.sr||5,web:!!o.web,r:0});}
function addSummon(x,y,o){o.x=x;o.y=y;o.max=o.t;G.summons.push(o);if(!o.q)sfx('pwr',120,0.5,'sine',0.06,200);}
function updWeb(dt){
  const w=G.web;if(!w)return;
  w.r=Math.min(w.r+dt*900,4000);
  if(w.boss.dead||!G.enemies.includes(w.boss)){w.a-=dt;if(w.a<=0)G.web=null;}
}
function drawWeb(cam){
  const w=G.web;if(!w)return;
  const cx=w.x,cy=w.y,vx0=cam.x,vy0=cam.y,vx1=cam.x+VW,vy1=cam.y+VH;
  const far=Math.max(Math.hypot(vx0-cx,vy0-cy),Math.hypot(vx1-cx,vy0-cy),Math.hypot(vx0-cx,vy1-cy),Math.hypot(vx1-cx,vy1-cy));
  const near=(cx>vx0&&cx<vx1&&cy>vy0&&cy<vy1)?0:Math.max(0,Math.min(Math.abs(cx-(vx0+vx1)/2)-VW/2,9999)*0.0)+0;
  const R=Math.min(far,w.r),step=70,low=LOWFX();
  ctx.save();ctx.lineCap='round';
  // sticky sheet tint
  ctx.globalAlpha=0.07*w.a;ctx.fillStyle='#e8e8f0';
  ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.fill();
  ctx.strokeStyle='#e8ecf4';
  // rings (sagging between spokes look comes from the spoke density)
  ctx.lineWidth=1;ctx.globalAlpha=0.46*w.a;ctx.beginPath();
  const r0=Math.max(step,Math.floor(Math.max(0,Math.min(Math.abs(cx-(vx0+vx1)/2),9999)-VW)/step)*step);
  for(let r=step;r<=R;r+=step*(r>900?2:1)){
    // skip rings entirely outside the view
    const dmin=Math.max(0,Math.hypot(Math.max(vx0-cx,0,cx-vx1),Math.max(vy0-cy,0,cy-vy1)));
    if(r<dmin-2||r>far+2)continue;
    ctx.moveTo(cx+r,cy);ctx.arc(cx,cy,r,0,TAU);
  }
  ctx.stroke();
  // spokes
  const n=low?28:44;ctx.lineWidth=1.6;ctx.globalAlpha=0.55*w.a;ctx.beginPath();
  for(let i=0;i<n;i++){const a=i/n*TAU+w.seed;ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);}
  ctx.stroke();
  // dewy highlights
  if(!low){ctx.globalAlpha=0.7*w.a;ctx.fillStyle='#ffffff';for(let r=step*2;r<=Math.min(R,far);r+=step*2){const dmin=Math.hypot(Math.max(vx0-cx,0,cx-vx1),Math.max(vy0-cy,0,cy-vy1));if(r<dmin-2)continue;for(let i=0;i<n;i+=3){const a=i/n*TAU+w.seed,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(x>vx0&&x<vx1&&y>vy0&&y<vy1)ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);}}}
  ctx.restore();
}
function updHazards(dt){
  const g=G,p=g.p,hz=g.hazards;if(!hz||!hz.length)return;
  for(const h of hz){
    h.life-=dt;h.tk-=dt;
    const dx=p.x-h.x,dy=p.y-h.y;
    if(h.life>0&&dx*dx+dy*dy<h.r*h.r){p.slowT=Math.max(p.slowT||0,0.35);if(h.tk<=0){h.tk=0.55;if(p.inv<=0)hurtPlayer(h.dmg*0.4,h.who);}}
  }
  compact(hz,h=>h.life>0);
}
function updSummons(dt){
  const g=G,p=g.p;
  for(const s of g.summons){
    s.t-=dt;
    if(s.arrow&&s.src&&!s.src.dead){s.x=s.src.x;s.y=s.src.y-4;}
    if(s.t>0)continue;
    if(s.tele){
      const e=s.src;if(e&&!e.dead){
        G.fx.push({k:'ring',x:e.x,y:e.y,r0:8,r1:60,t:0.45,max:0.45,c:'#9affc4',w:3});
        e.x=s.x;e.y=s.y;e.kx=e.ky=0;e.flash=0.15;
        G.fx.push({k:'ring',x:e.x,y:e.y,r0:60,r1:8,t:0.4,max:0.4,c:'#9affc4',w:3});
        sfx('dash',420,0.3,'sine',0.06,-250);
      }
    }else if(s.arrow){if(!(s.src&&s.src.dead)){const o=s.src||s;for(const of of(s.offs||[0]))eShot(o.x,o.y-4,s.ang+of,s.spd||300,s.dmg,s.col||'#e0c070',s.sr||5,s.web);sfx('shoot',s.offs&&s.offs.length>3?500:420,0.08,'square',0.04,-80);}}
    else if(s.net){
      const dx=p.x-s.x,dy=p.y-s.y;
      g.fx.push({k:'ring',x:s.x,y:s.y,r0:s.r*0.5,r1:s.r*1.05,t:0.35,max:0.35,c:'#d8d0b0',w:3});
      if(g.parts.length<PC())for(let i=0;i<10;i++){const a=Math.random()*TAU,sp2=rnd(40,110);g.parts.push({x:s.x,y:s.y,vx:Math.cos(a)*sp2,vy:Math.sin(a)*sp2*0.7,t:0.35,max:0.35,c:'#e8e4d0',r:1.5});}
      sfx('dash',300,0.14,'square',0.04,-120);
      if(dx*dx+dy*dy<s.r*s.r&&p.shield<=0){p.slowT=2.4;addFloat(p.x,p.y-24,'NETTED!','#e8e8f0');if(p.inv<=0)hurtPlayer(s.dmg,'poacher');}
    }
    else if(s.cloud){
      (g.hazards||(g.hazards=[])).push({x:s.x,y:s.y,r:s.r,life:s.life||5,max:s.life||5,dmg:s.dmg,who:s.who,tk:0.2});
      g.fx.push({k:'ring',x:s.x,y:s.y,r0:s.r*0.3,r1:s.r*1.05,t:0.4,max:0.4,c:'#9aff3a',w:3});
      if(g.parts.length<PC())for(let i=0;i<10;i++){const a=Math.random()*TAU,sp2=rnd(30,90);g.parts.push({x:s.x,y:s.y,vx:Math.cos(a)*sp2,vy:Math.sin(a)*sp2*0.6-20,t:0.5,max:0.5,c:i%2?'#9aff3a':'#4a8a1a',r:2.2});}
      sfx('splash',120,0.2,'triangle',0.05,-50);
    }else if(s.decoy){
      const d2=spawnEnemy('shade',0,1,1);d2.x=s.x;d2.y=s.y;d2.decoy=1;d2.hp=d2.maxHp=1;d2.xp=0;d2.sp=250;d2.dmg=s.dmg*0.6;d2.life=3.2;d2.age=0.2;d2.r=11;
      g.fx.push({k:'ring',x:s.x,y:s.y,r0:6,r1:40,t:0.35,max:0.35,c:'#a07aff',w:3});
    }
    else if(s.slam){
      const dx=p.x-s.x,dy=p.y-s.y;
      g.fx.push({k:'ring',x:s.x,y:s.y,r0:s.r*0.3,r1:s.r*1.15,t:0.4,max:0.4,c:s.who?s.col:'#ff9a5a',w:5});
      if(dx*dx+dy*dy<s.r*s.r&&p.inv<=0)hurtPlayer(s.dmg,s.who||'juggernaut');
      if(s.q){g.shake=Math.max(g.shake,2);sfx('dash',140,0.15,'sawtooth',0.05,-60);}else{g.shake=Math.max(g.shake,6);sfx('boss',90,0.35,'sawtooth',0.08,-60);}
    }else if(s.drain){
      const dx=p.x-s.x,dy=p.y-s.y;
      g.fx.push({k:'ring',x:s.x,y:s.y,r0:s.r*0.4,r1:s.r*1.1,t:0.5,max:0.5,c:'#8ee8ff',w:4});
      if(dx*dx+dy*dy<s.r*s.r&&p.inv<=0){hurtPlayer(s.dmg,'lich');if(s.src&&!s.src.dead)s.src.hp=Math.min(s.src.maxHp,s.src.hp+s.src.maxHp*0.03);}
      g.shake=Math.max(g.shake,5);sfx('boss',160,0.3,'sawtooth',0.08,-80);
    }else{
      for(let i=0;i<s.n;i++){
        const a=i/s.n*TAU+rnd(-0.2,0.2),d=s.r*(0.45+0.55*Math.random()),k=s.keys[Math.floor(Math.random()*s.keys.length)];
        const e=spawnEnemy(k,0,1,s.hm);e.x=s.x+Math.cos(a)*d;e.y=s.y+Math.sin(a)*d;e.age=0;
        if(g.parts.length<PC())for(let j=0;j<3;j++)g.parts.push({x:e.x,y:e.y+4,vx:rnd(-30,30),vy:rnd(-70,-20),t:0.45,max:0.45,c:'#4a3a30',r:2});
      }
      g.fx.push({k:'ring',x:s.x,y:s.y,r0:s.r*0.3,r1:s.r*1.15,t:0.55,max:0.55,c:s.col||'#9a7acb',w:s.q?2:4});
      if(!s.q){g.shake=Math.max(g.shake,4);sfx('boss',100,0.4,'sawtooth',0.08,-40);}
    }
  }
  compact(g.summons,s=>s.t>0);
}
function bossTeleport(e,dist){
  const p=G.p,a=Math.random()*TAU;
  addSummon(p.x+Math.cos(a)*dist,p.y+Math.sin(a)*dist,{tele:1,src:e,r:34,t:0.8,q:1,col:'#9affc4'});
}
/* silent spawn formations: part of normal spawning, no banner, no sound */
function spawnFormation(t,force){
  const g=G,p=g.p,D=Math.max(VW,VH),l2=g.lv===2;
  // each level has its own flavour of background events; nothing is announced
  const pool=[['ring',3],['pack',2.2]];
  if(t>=60)pool.push(['charge',l2?1.8:2.2]);
  if(t>=90)pool.push(['pincer',1.5]);
  if(t>=400)pool.push(['elites',1.5]);
  if(!l2){
    if(t>=40)pool.push(['migration',2]);
    if(t>=220)pool.push(['nest',1.4]);
    if(t>=270)pool.push(['ambush',1.3]);
    if(t>=520)pool.push(['grove',1.0]);
  }else{
    if(t>=30)pool.push(['rising',2.4]);
    if(t>=90)pool.push(['procession',1.8]);
    if(t>=160)pool.push(['haunting',1.6]);
    if(t>=200)pool.push(['phalanx',1.5]);
    if(t>=260)pool.push(['volley',1.3]);
  }
  const avail=pool.filter(q=>q[0]!==g.lastForm);
  let tot=0;for(const q of avail)tot+=q[1];let r=Math.random()*tot,kind='ring';
  for(const q of avail){r-=q[1];if(r<=0){kind=q[0];break;}}
  if(force)kind=force;
  g.lastForm=kind;g.formLog=g.formLog||[];g.formLog.push(kind);
  const hm=1+t/220+Math.max(0,t-480)/140;
  // marching band helper: enemies walk straight across the screen and leave
  const march=(k,n,sp,spread,len,dmgM)=>{
    const a=Math.random()*TAU,dx=Math.cos(a),dy=Math.sin(a),off=rnd(-0.35,0.35)*D*0.5,dist=D*0.62;
    for(let i=0;i<n;i++){
      const lat=off+rnd(-spread,spread),back=Math.random()*len,e=spawnEnemy(k,0,1);
      e.x=p.x-dx*(dist+back)-dy*lat;e.y=p.y-dy*(dist+back)+dx*lat;
      e.stamp=true;e.sdx=dx;e.sdy=dy;e.sp=sp*rnd(0.9,1.1);e.life=(dist*2.1+back)/e.sp;e.dmg*=dmgM;
    }
  };
  if(kind==='ring'){
    const n=Math.min(40,12+Math.floor(t/30)),base=Math.random()*TAU;
    for(let i=0;i<n;i++)spawnEnemy(LVL().swarm,base+i/n*TAU,D*0.56);
  }else if(kind==='pack'||kind==='pincer'){
    let k=pickType(t),tries=0;while((ETYPES[k].mass&&kind==='pincer'||ETYPES[k].kind==='boss')&&tries++<6)k=pickType(t);
    if(ETYPES[k].mass&&kind==='pack'){spawnFormation(t);return;}
    const sides=kind==='pincer'?2:1,n=Math.min(kind==='pincer'?14:22,(kind==='pincer'?4:6)+Math.floor(t/(kind==='pincer'?60:45))),a0=Math.random()*TAU;
    for(let s2=0;s2<sides;s2++){const d0=D*0.58+Math.random()*60,aa=a0+s2*Math.PI;
      for(let i=0;i<n;i++){const e=spawnEnemy(k,aa+rnd(-0.14,0.14),d0+rnd(0,70));e.sp*=1.15;}}
  }else if(kind==='charge'){
    const a=Math.floor(Math.random()*4)*Math.PI/2+rnd(-0.3,0.3),dx=Math.cos(a),dy=Math.sin(a),n=Math.min(26,7+Math.floor(t/80));
    const dist=D*0.62,ck=l2?'ghost':'boar';
    for(let i=0;i<n;i++){
      const off=(i-(n-1)/2)*26,e=spawnEnemy(ck,0,1,0.35+t/700);
      e.x=p.x+dx*dist-dy*off+rnd(-8,8);e.y=p.y+dy*dist+dx*off+rnd(-8,8);
      e.stamp=true;e.sdx=-dx;e.sdy=-dy;e.life=(dist*2.2)/230;e.sp=230;e.dmg*=0.8;e.xp=2;
    }
  }else if(kind==='migration'){
    // a river of bats streaming across the clearing, not hunting you, just passing through
    march('bat',Math.min(70,26+Math.floor(t/10)),150,55,420,0.7);
  }else if(kind==='nest'){
    // a spider nest bursts open somewhere near you
    const a=Math.random()*TAU,d=rnd(170,230),n=Math.min(12,5+Math.floor(t/120));
    addSummon(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,{n,keys:['spider'],r:60,t:1.3,col:'#a070c8',hm,q:1});
  }else if(kind==='ambush'){
    // hunters step out of the trees all around, closer than usual
    const n=Math.min(9,4+Math.floor((t-270)/120)),base=Math.random()*TAU,ks=t>=330?['archer','archer','trapper']:['archer'];
    for(let i=0;i<n;i++)spawnEnemy(ks[i%ks.length],base+i/n*TAU,D*0.46);
  }else if(kind==='grove'){
    // the forest closes in: a slow ring of treants with wisps drifting between them
    const n=5,base=Math.random()*TAU;
    for(let i=0;i<n;i++){spawnEnemy('treant',base+i/n*TAU,D*0.55);spawnEnemy('wisp',base+(i+0.5)/n*TAU,D*0.6);spawnEnemy('wisp',base+(i+0.5)/n*TAU,D*0.66);}
  }else if(kind==='rising'){
    // the ground splits in a loose ring and the dead climb out
    const n=Math.min(7,4+Math.floor(t/150)),base=Math.random()*TAU,per=2+Math.floor(t/240);
    for(let i=0;i<n;i++){const a=base+i/n*TAU+rnd(-0.2,0.2),d=rnd(160,210);
      addSummon(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,{n:per,keys:t>=360?['skeleton','skeleton','skeleton_knight']:['skeleton'],r:26,t:1.1+i*0.08,col:'#d8d0b0',hm,q:1});}
  }else if(kind==='procession'){
    // a slow horde of zombies shambling across the yard
    march('zombie',Math.min(40,14+Math.floor(t/25)),48,90,260,1);
  }else if(kind==='haunting'){
    // ghosts flicker into being close by
    const n=Math.min(14,6+Math.floor(t/90)),base=Math.random()*TAU;
    for(let i=0;i<n;i++){const a=base+i/n*TAU,d=rnd(200,250);addSummon(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,{n:1,keys:['ghost'],r:14,t:0.9+Math.random()*0.5,col:'#cfe6ff',hm,q:1});}
  }else if(kind==='phalanx'){
    // a shield wall of skeletons marching in step
    const a=Math.random()*TAU,dx=Math.cos(a),dy=Math.sin(a),n=Math.min(30,14+Math.floor(t/40)),dist=D*0.55;
    for(let i=0;i<n;i++){
      const off=(i-(n-1)/2)*24,k=(i%4===0&&t>=360)?'skeleton_knight':'skeleton',e=spawnEnemy(k,0,1);
      e.x=p.x-dx*dist-dy*off;e.y=p.y-dy*dist+dx*off;
      e.stamp=true;e.sdx=dx;e.sdy=dy;e.sp=74;e.life=(dist*2.2)/74;
    }
  }else if(kind==='volley'){
    // a row of skeleton archers rises along one side
    const a=Math.random()*TAU,dx=Math.cos(a),dy=Math.sin(a),n=Math.min(9,5+Math.floor((t-260)/150)),dist=D*0.45;
    for(let i=0;i<n;i++){const off=(i-(n-1)/2)*46;
      addSummon(p.x+dx*dist-dy*off,p.y+dy*dist+dx*off,{n:1,keys:['skeleton_archer'],r:12,t:1.0+i*0.06,col:'#7dff9a',hm,q:1});}
  }else{
    const n=Math.min(9,3+Math.floor((t-400)/110)),base=Math.random()*TAU;
    for(let i=0;i<n;i++){const e=spawnNormal(t);const a=base+i/n*TAU;e.x=p.x+Math.cos(a)*D*0.5;e.y=p.y+Math.sin(a)*D*0.5;if(!e.el&&!e.boss)makeElite(e,ELITE_ALL[i%7]);}
  }
  if(!force)g.amb.push(t+14);
}
const P2={
  boarking:{t:'THE BOAR KING IS ENRAGED',f(e){e.sp*=1.08;addSummon(e.x,e.y,{n:3,keys:['boar'],r:80,t:1.2,col:'#c9a070',hm:1+G.t/260});}},
  captain:{t:'THE CAPTAIN CALLS HIS ARCHERS',f(e){addSummon(e.x,e.y,{n:4,keys:['archer'],r:90,t:1.0,col:'#ff9a5a',hm:1+G.t/260});}},
  queen:{t:'THE SPIDER QUEEN SWARMS',f(e){addSummon(e.x,e.y,{n:6,keys:['spider'],r:80,t:1.0,col:'#c27aff',hm:1+G.t/260});G.web={x:e.x,y:e.y,r:0,a:1,boss:e,seed:Math.random()*6};G.banner={text:'THE WEB SPREADS',t:2.4,col:'#e8e8f0'};}},
  hound:{t:'THE HOUNDS ARE LOOSED',f(e){addSummon(e.x,e.y,{n:5,keys:['wolf'],r:90,t:1.0,col:'#c9a070',hm:1+G.t/260});}},
  stag:{t:'THE ELDER STAG AWAKENS',f(e){e.sp*=1.25;addSummon(e.x,e.y,{n:8,keys:['wisp'],r:110,t:1.2,col:'#8ee8ff',hm:1+G.t/220});}},
  gknight:{t:'THE GRAVE KNIGHT RISES',f(e){e.sp*=1.15;addSummon(e.x,e.y,{n:6,keys:['skeleton','skeleton_knight'],r:90,t:1.0,col:'#d8d0b0',hm:1+G.t/260});}}
};
function bossPhase2(e,def){
  const g=G;e.p2=1;g.shake=Math.max(g.shake,10);g.flash=Math.max(g.flash||0,0.2);
  sfx('boss',70,0.9,'sawtooth',0.1,-20);
  for(let i=0;i<3;i++)g.fx.push({k:'ring',x:e.x,y:e.y,r0:10,r1:90+i*50,t:0.5+i*0.12,max:0.5+i*0.12,c:'#ff5a3a',w:4-i});
  def.f(e);
}
function traitAI(e,dt,d,dx,dy){
  const g=G,k=e.k;
  if(e.snr>0){e.snr-=dt;return[0,0];}
  if(e.dz>0){e.dz-=dt;return[0,0];}
  if(k==='bat'){
    if(e.rt>0){e.rt-=dt;const w=Math.sin(g.t*14+e.ph)*0.6;return[-dx/d*e.sp*1.4+(-dy/d)*e.sp*w,-dy/d*e.sp*1.4+(dx/d)*e.sp*w];}
    if(d<e.r+15)e.rt=0.9;
  }else if(k==='poacher'){
    e.tt=(e.tt===undefined?rnd(2,5):e.tt)-dt;
    if(e.wind>0){e.wind-=dt;return[0,0];}
    if(e.tt<=0&&d>90&&d<300){e.tt=rnd(5,7);e.wind=1.0;const ps=G.p;addSummon(ps.x,ps.y,{net:1,r:50,t:1.0,q:1,col:'#d8d0b0',dmg:e.dmg*0.9});}
  }else if(k==='treant'){
    e.tt=(e.tt===undefined?rnd(3,6):e.tt)-dt;
    if(e.tt<=0&&d<280){e.tt=6.5;addSummon(g.p.x,g.p.y,{slam:1,q:1,r:58,t:1.3,col:'#6bbf4a',dmg:e.dmg*0.9});}
  }else if(k==='zombie'){
    if(e.bl===undefined)e.bl=Math.random()<0.28;
  }else if(k==='ghost'){
    e.tt=(e.tt===undefined?rnd(2,5):e.tt)-dt;
    if(e.tt<=0&&d<350){e.tt=rnd(4,6);e.phz=1.3;}
  }else if(k==='skeleton_knight'){
    e.tt=(e.tt===undefined?rnd(2,5):e.tt)-dt;
    if(e.tt<=0&&d<230){e.tt=5.5;e.gd=1.4;}
  }
}
function eliteAI(e,dt,dx,dy,d,vx,vy,sp){
  const g=G;e.et-=dt;
  if(e.el==='packleader'){
    if(e.et<=0&&d<520&&g.enemies.length<360){
      e.et=9;const n=3+Math.floor(g.t/200),k=g.lv===2?'skeleton':'wolf';
      for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-0.3,0.3),w=spawnEnemy(k,0,1);w.x=e.x+Math.cos(a)*34;w.y=e.y+Math.sin(a)*34;w.age=0;}
      g.fx.push({k:'ring',x:e.x,y:e.y,r0:8,r1:70,t:0.5,max:0.5,c:'#9fe05a',w:3});sfx('pwr',300,0.25,'sine',0.04,200);
    }
  }else if(e.el==='juggernaut'){
    if(e.hold>0){e.hold-=dt;e.flash=Math.max(e.flash,0.03);return[0,0];}
    if(e.et<=0&&d<260){e.et=5.5;e.hold=0.9;addSummon(e.x,e.y,{slam:1,r:100,t:0.9,col:'#ff7a3a',dmg:e.dmg*1.1});}
  }else if(e.el==='hexer'){
    if(e.et<=0){
      e.et=6;
      for(const o of g.enemies){if(o.dead||o.boss)continue;const ox=o.x-e.x,oy=o.y-e.y;if(ox*ox+oy*oy<150*150)o.ward=3.2;}
      g.fx.push({k:'ring',x:e.x,y:e.y,r0:8,r1:150,t:0.6,max:0.6,c:'#c06aff',w:3});sfx('pwr',220,0.2,'sine',0.04,-80);
    }
    if(d<190)return[-dx/d*sp*0.9-dy/d*sp*0.3*e.sd,-dy/d*sp*0.9+dx/d*sp*0.3*e.sd];
    if(d<250)return[-dy/d*sp*0.5*e.sd,dx/d*sp*0.5*e.sd];
  }
}
function spawnLogic(dt){
  const g=G,t=g.t;
  g.pkT=(g.pkT===undefined?rnd(4,6):g.pkT)-dt;if(g.pkGo>0)g.pkGo-=dt;if(g.pkT<=0){g.pkT=rnd(6,8.5);g.pkGo=0.2;}
  if(g.revs&&g.revs.length){for(const r of g.revs){r.t-=dt;if(r.t<=0){const n=spawnEnemy('skeleton',0,1,r.hm);n.x=r.x;n.y=r.y;n.age=0;n.rev=1;n.hp*=0.6;for(let i=0;i<4;i++)g.parts.push({x:r.x,y:r.y,vx:rnd(-40,40),vy:rnd(-80,-20),gy:200,t:0.4,max:0.4,c:'#e4dcc0',r:2});}}g.revs=g.revs.filter(r=>r.t>0);}
  g.spawnAcc+=dt*(0.4+t/120+0.6*Math.max(0,1-t/100)+Math.max(0,t-420)/90)*(g.shrine&&g.shrine.st===1?2:1)*(g.moon>0?1.3:1)*(g.fog>0?1.2:1)*(g.mods.swarm?1.6:1);
  const cap=Math.min(300,20+t*0.4)*(g.mods.swarm?1.5:1);
  while(g.spawnAcc>=1){g.spawnAcc-=1;if(g.enemies.length<cap)spawnNormal(t);}
  if(t>=g.nextEvent&&!(g.boss&&!g.boss.dead)){g.nextEvent=t+110+Math.random()*50;const ek=pickEvent(t);if(ek)startEvent(ek);}
  huntSpawnLogic(dt);
  if(t>=g.nextSwarm){g.nextSwarm=t+(t<480?30+Math.random()*16:18+Math.random()*12);spawnFormation(t);}
  while(g.amb.length&&t>=g.amb[0]){g.amb.shift();save.stats.frenzies++;}
  const sched=LVL().sched;
  if(g.bossIdx<sched.length){
    const b=sched[g.bossIdx];
    if(t>=b.t){g.bossIdx++;spawnBoss(b.k,b.m);}
  }else if(t>=g.nextCycle){
    g.nextCycle+=180;
    const k=LVL().cycle[g.cycleI++%3];
    spawnBoss(k,1+(t-WIN_TIME)/300+g.cycleI*0.3);
  }
}
function addFloat(x,y,s,c,big){if(save.nonums&&typeof s==='number')return;if(!big&&G.floats.length>22)return;if(G.floats.length>44)return;G.floats.push({x,y,s,c,t:big?0.8:0.6,big:!!big});}
let noCrit=false,dotQuiet=false;
function hurt(e,dmg,kx,ky,kb){
  if(e.dead||e.down>0)return;
  let crit=false;
  if(e.armor)dmg*=1-e.armor;
  if(e.ward>0)dmg*=0.4;
  if(e.phz>0)dmg*=0.3;
  if((e.el||e.boss||e.hunt)&&G.p.slayer)dmg*=1+0.12*G.p.slayer;
  if(e.gd>0)dmg*=0.45;
  if(e.hunt){if(e.cloak>0.5)dmg*=0.5;if(e.exposed>0)dmg*=1.35;}
  if(G.p.wrath&&!dotQuiet)dmg*=1+G.p.wrath*0.22*(1-clamp(G.p.hp/G.p.maxHp,0,1));
  const cb=(G&&G.p&&G.p.crit)||0;
  if(!noCrit&&!e.boss&&Math.random()<0.08+cb){crit=true;dmg*=1.8;}
  else if(!noCrit&&e.boss&&Math.random()<0.05+cb*0.6){crit=true;dmg*=1.8;}
  if(curW){const dw=G.run.dmgW;dw[curW]=(dw[curW]||0)+Math.min(dmg,Math.max(0,e.hp));}
  if(!dotQuiet&&!e.dead){const pp=G.p;if(pp.ember&&Math.random()<0.12*pp.ember)ignite(e,Math.max(2,dmg*0.3));if(pp.frost&&Math.random()<0.15*pp.frost){e.slow=Math.max(e.slow,1.2);}}
  e.hp-=dmg;if(G.p.exec&&!e.boss&&e.hp>0&&e.hp<e.maxHp*(e.hunt?0.03:e.el?0.06:0.12))e.hp=0;e.flash=Math.max(e.flash,dotQuiet?0.04:0.08);if(crit){e.flash=0.14;G.hitstop=Math.max(G.hitstop||0,0.035);}
  if(kb){const m=e.boss?0.1:e.hunt?(e.k==='iron_revenant'?0:0.15):1;e.kx+=kx*kb*m;e.ky+=ky*kb*m;}
  if(!dotQuiet){
    // rapid hits on one foe add up into one number instead of a pile
    const f=e.fl;
    if(f&&f.t>f.max-0.22&&!save.nonums&&f.big===crit){f.n+=dmg;f.s=Math.round(f.n);f.t=f.max;f.pop=0.12;}
    else{const n0=G.floats.length;const big=dmg>=30+G.t/20,fc=crit?'#ffd34d':big?'#ff9a3c':dmg<8?'#bdb6a8':'#ffffff';addFloat(e.x+rnd(-6,6),e.y-e.r,Math.round(dmg),fc,crit);if(G.floats.length>n0){e.fl=G.floats[G.floats.length-1];e.fl.n=dmg;}}
  }
  if(!dotQuiet&&G.parts.length<PC())for(let i=0;i<(crit?6:3);i++){const a=Math.atan2(ky||0,kx||0)+(kx||ky?0:Math.random()*TAU)+rnd(-0.9,0.9),s=rnd(60,140);
    G.parts.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0.2,max:0.2,c:i?'#fff1b0':'#ffffff',r:1.8});}
  if(!dotQuiet){
    sfx('hit',hitV>=0?hitV:(HITB[curW]||0));
    const hv=hitV>=0?hitV:(HITB[curW]||0);
    if(hv===1){G.fx.push({k:'ring',x:e.x,y:e.y+e.r*0.4,r0:3,r1:16+Math.min(10,e.r),t:0.22,max:0.22,c:'#c8b090',w:2});if(!e.boss&&G.hitstop<0.02)G.hitstop=0.02;if(e.hp>0&&G.shake<2.5)G.shake=2.5;}
    else if(hv===2&&G.fx.length<60)G.fx.push({k:'ring',x:e.x,y:e.y,r0:2,r1:20,t:0.24,max:0.24,c:G.lv===2?'#9ad8ff':'#c9a0ff',w:2});
    else if(hv===0&&G.parts.length<PC())for(let i=0;i<3;i++){const a=Math.atan2(ky||0,kx||0)+Math.PI+rnd(-0.7,0.7),s=rnd(50,110);G.parts.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0.16,max:0.16,c:'#ffe9a8',r:1.5});}
  }
  if(e.hp<=0){
    if(e.k==='hex_hound'&&!e.rez){e.rez=1;e.hp=1;e.down=1.7;e.st='down';e.exposed=0;sfx('boss',90,0.5,'sawtooth',0.08,-30);G.fx.push({k:'ring',x:e.x,y:e.y,r0:30,r1:6,t:0.6,max:0.6,c:'#7fe0ff',w:3});G.shake=Math.max(G.shake,5);return;}
    e.dead=true;onKill(e);
  }
}
function deathFx(e,d){
  const g=G;if(g.parts.length>=PC()+10)return;
  const b=BEST.find(x=>x.k===e.k),cat=b?b.cat:'BEAST',n=e.boss?22:e.el?9:5,P=(o)=>g.parts.push(o);
  if(cat==='ELITE'){
    for(let i=0;i<26;i++){const a=Math.random()*TAU,s=rnd(60,200);P({x:e.x,y:e.y-8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,gy:120,t:0.8,max:0.8,c:i%3===0?'#ffffff':i%3===1?d.col:'#1a0612',r:rnd(1.8,3.4)});}
    for(let i=0;i<8;i++)P({x:e.x+rnd(-10,10),y:e.y,vx:rnd(-10,10),vy:rnd(-90,-40),t:1.1,max:1.1,c:d.col,r:2.2});
    return;
  }
  if(cat==='SPIRIT'){
    for(let i=0;i<n+2;i++)P({x:e.x+rnd(-8,8),y:e.y+rnd(-6,6),vx:rnd(-14,14),vy:rnd(-70,-28),t:0.75,max:0.75,c:i%3?'#cdeeff':d.col,r:rnd(1.4,2.6)});
    g.fx.push({k:'ring',x:e.x,y:e.y,r0:4,r1:26,t:0.3,max:0.3,c:'#bfeaff',w:2});
  }else if(cat==='UNDEAD'){
    for(let i=0;i<n+3;i++){const a=rnd(-Math.PI*0.95,-Math.PI*0.05),s=rnd(60,150);P({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,gy:420,t:0.6,max:0.6,c:i%2?'#e8e0c8':'#b5ac90',r:rnd(1.6,2.8)});}
  }else if(cat==='HUNTER'){
    for(let i=0;i<n+1;i++){const a=Math.random()*TAU,s=rnd(30,90);P({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-25,gy:150,t:0.55,max:0.55,c:i%3===0?d.col:i%3===1?'#5f9a52':'#8a6a3e',r:rnd(1.6,2.8)});}
  }else{
    for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rnd(40,130);P({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0.45,max:0.45,c:d.col,r:rnd(1.5,3)});}
    for(let i=0;i<3;i++)P({x:e.x+rnd(-8,8),y:e.y+6,vx:rnd(-24,24),vy:rnd(-28,-8),t:0.5,max:0.5,c:'#b8a47c',r:rnd(2.4,3.6)});
  }
}
function relicStorm(){
  const g=G,p=g.p,c=[];
  for(const o of g.enemies){if(o.dead||o.boss)continue;if(Math.abs(o.x-p.x)<VW/2+20&&Math.abs(o.y-p.y)<VH/2+20)c.push(o);}
  for(let i=0;i<3&&c.length;i++){const o=c.splice(Math.floor(Math.random()*c.length),1)[0];g.fx.push({k:'strike',x:o.x,y:o.y,t:0.25,max:0.25});hurt(o,40+g.t/6,0,0,0);}
  sfx('thunder',140,0.25,'sawtooth',0.06,-60);
}
function relicMoon(){
  const g=G,p=g.p;g.moonBusy=true;
  g.fx.push({k:'ring',x:p.x,y:p.y,r0:10,r1:150,t:0.5,max:0.5,c:'#d8e6ff',w:4});
  for(const o of g.enemies){if(o.dead)continue;const dx=o.x-p.x,dy=o.y-p.y,dd=Math.hypot(dx,dy)||1;if(dd<150)hurt(o,(o.boss?0.5:1)*(28+g.t/9),dx/dd,dy/dd,160);}
  sfx('pwr',260,0.3,'sine',0.06,200);g.moonBusy=false;
}
function onKill(e){
  const g=G;if(e.decoy){e.dead=true;return;}g.kills++;
  {const pl=g.p;
   if(pl.moon&&!g.moonBusy){g.moonK=(g.moonK||0)+1;if(g.moonK>=30){g.moonK=0;relicMoon();}}
   if(pl.trophy&&g.kills%100===0&&(g.trophyN||0)<15){g.trophyN=(g.trophyN||0)+1;pl.dmgMul+=0.02;}
   if(pl.chalice&&(e.el||e.boss||e.hunt)&&pl.hp>0)healP(pl.maxHp*0.15);}
  if(g.p.fang)g.p.rush=2.2;
  if(e.bl)addSummon(e.x,e.y,{slam:1,q:1,r:46,t:0.7,col:'#9aff6a',dmg:e.dmg});
  if(e.k==='skeleton'&&!e.rev&&Math.random()<0.2)(g.revs||(g.revs=[])).push({x:e.x,y:e.y,t:2.2,hm:1+g.t/260});
  if(g.p.leech&&g.p.hp<g.p.maxHp){g.leechAcc=(g.leechAcc||0)+0.12*g.p.leech;if(g.leechAcc>=1){g.leechAcc-=1;g.p.hp=Math.min(g.p.maxHp,g.p.hp+1);save.stats.heal+=1;addFloat(g.p.x+rnd(-8,8),g.p.y-20,'+1','#ff7a8a',false);}}
  if(e.psn>0&&g.sporeChain){
    for(const o of g.enemies){if(o.dead||o===e)continue;const dx=o.x-e.x,dy=o.y-e.y;if(dx*dx+dy*dy<72*72){o.psn=3;o.pdps=Math.max(o.pdps||0,e.pdps||5);}}
    g.fx.push({k:'ring',x:e.x,y:e.y,r0:6,r1:72,t:0.45,max:0.45,c:'#8fe06a',w:3});
  }
  save.stats.kills++;
  if(e.kind==='beast')save.stats.beasts++;else if(e.kind==='hunter')save.stats.hunters++;else if(e.kind==='spirit')save.stats.spirits++;else if(e.kind==='undead')save.stats.undead=(save.stats.undead||0)+1;
  const d=ETYPES[e.k];
  if(e.el){
    const first=!save.elites[e.el];save.elites[e.el]=(save.elites[e.el]||0)+1;save.stats.elites++;
    if(first)toasts.push({title:'New champion found',sub:ELITE[e.el].name+' (see Bestiary)',t:3});
    for(let i=0;i<(e.el==='gilded'?7:3);i++)g.gems.push({x:e.x+rnd(-14,14),y:e.y+rnd(-14,14),v:1,t:1,mag:false});
    g.gems.push({x:e.x+8,y:e.y-6,v:0,t:4+Math.floor(Math.random()*4),mag:false});
    if(Math.random()<(e.el==='gilded'?0.5:0.15))g.gems.push({x:e.x-10,y:e.y+4,v:0,t:3,mag:false});
    g.fx.push({k:'ring',x:e.x,y:e.y,r0:8,r1:70,t:0.5,max:0.5,c:e.elc,w:3});
    persist();
  }
  if(e.el)g.run.champs=(g.run.champs||0)+1;
  if(e.hunt){
    g.run.hunted=(g.run.hunted||0)+1;
    save.stats.hunted=(save.stats.hunted||0)+1;
    for(let i=0;i<9;i++)g.gems.push({x:e.x+rnd(-22,22),y:e.y+rnd(-22,22),v:1,t:1,mag:false});
    g.gems.push({x:e.x+10,y:e.y-8,v:e.xp,t:0,mag:false});
    if(Math.random()<0.4)g.gems.push({x:e.x-12,y:e.y+4,v:0,t:3,mag:false});
    for(let i=0;i<3;i++)g.fx.push({k:'ring',x:e.x,y:e.y,r0:10,r1:80+i*40,t:0.55+i*0.12,max:0.55+i*0.12,c:i?hc(e):'#ffffff',w:4-i});
    g.shake=Math.max(g.shake,10);g.hitstop=0.1;g.slowT=0.5;sfx('edie');persist();
  }
  if(e.k==='goblin'){
    g.gems.push({x:e.x,y:e.y,v:0,t:3,mag:false});
    for(let i=0;i<10;i++)g.gems.push({x:e.x+rnd(-24,24),y:e.y+rnd(-24,24),v:3,t:1,mag:false});
    g.banner={text:'TREASURE GOBLIN DOWN!',t:2,col:'#ffd34d'};
  }
  if(save.bes[e.k]===undefined){save.bes[e.k]=0;toasts.push({title:'New bestiary entry',sub:(d.name||BEST.find(b=>b.k===e.k).name),t:3});persist();}
  save.bes[e.k]++;
  if(g.gems.length>300){
    const old=g.gems.find(m=>m.t===0);
    if(old){old.v+=e.xp;if(!old.mag){old.mag=true;old.mt=0;}}
  }else g.gems.push({x:e.x,y:e.y,v:e.xp*(g.moon>0?2:1)*(g.shrine&&g.shrine.st===1?1.5:1),t:0,mag:false});
  if(g.fx.length<36){const bc=(BEST.find(x=>x.k===e.k)||{}).cat||'BEAST',kl=Math.hypot(e.kx,e.ky)||1;g.fx.push({k:'ghost',spr:e.spr,S:e.S,x:e.x,y:e.y,face:e.face,t:0.3,max:0.3,cat:bc,dx:e.kx/kl,dy:e.ky/kl,boss:!!e.boss});}
  if(e.boss){
    for(let i=0;i<3;i++)g.fx.push({k:'ring',x:e.x,y:e.y,r0:12,r1:130+i*45,t:0.7+i*0.15,max:0.7+i*0.15,c:i?'#ffd34d':'#ffffff',w:4-i});
    g.run.boss[e.bossKey]++;
    g.gems.push({x:e.x+16,y:e.y,v:e.xp,t:0,mag:false});
    g.gems.push({x:e.x-16,y:e.y+6,v:0,t:2,mag:false});
    g.gems.push({x:e.x,y:e.y-14,v:0,t:3,mag:false});
    for(let i=0;i<6;i++)g.gems.push({x:e.x+rnd(-30,30),y:e.y+rnd(-30,30),v:1,t:1,mag:false});
    g.shake=14;g.flash=0.3;g.hitstop=0.12;g.slowT=0.9;if(g.boss===e)g.boss=null;
    if(e.k===LVL().win&&!g.endless&&!g.won){g.won=true;g.winPending=1.2;g.banner={text:LVL().clear,t:3,col:'#ffd34d'};}
  }else{
    const r=Math.random();
    if(r<0.05)g.gems.push({x:e.x+6,y:e.y,v:1,t:1,mag:false});
    else if(r<0.062)g.gems.push({x:e.x+6,y:e.y,v:0,t:2,mag:false});
    else if(g.t>45&&r<0.0715)g.gems.push({x:e.x+6,y:e.y,v:0,t:4+Math.floor(Math.random()*4),mag:false});
  }
  deathFx(e,d);
  sfx('kill',300,0.08,'triangle',0.04,-150);
}
function nearest(x,y,maxD){
  let best=null,bd=maxD*maxD;
  for(const e of G.enemies){if(e.dead)continue;const dx=e.x-x,dy=e.y-y,d=dx*dx+dy*dy;if(Math.abs(dx)>VW*0.5+14||Math.abs(dy)>VH*0.5+14)continue;if(d<bd){bd=d;best=e;}}
  return best;
}
var __pf=0;let lastHitBy='',curSrc='',curW='',hitV=-1;
const HITB={axe:1,sling:1,flask:1,snare:1,thorn:1,storm:2,lantern:2,wisp:2,crescent:2,firefly:2,spore:2};
const ename=k=>{const d=ETYPES[k];if(!d)return k;if(d.name)return d.name;const b=BEST.find(x=>x.k===k);return b?b.name:d.spr;};
function hurtPlayer(dmg,who){
  const g=G,p=g.p;
  if(who)lastHitBy=who;
  if(p.shield>0)return;
  dmg*=1-(p.armor||0);p.hp-=dmg;g.run.taken=(g.run.taken||0)+dmg;
  if(who==='blood_witch')for(const o of g.enemies)if(o.k==='blood_witch'&&!o.dead){o.hp=Math.min(o.maxHp,o.hp+o.maxHp*0.05);g.fx.push({k:'ring',x:o.x,y:o.y,r0:26,r1:6,t:0.35,max:0.35,c:'#ff3a5a',w:2});}p.inv=0.75;g.run.hits++;g.shake=Math.max(g.shake,4.5);g.hurtT=0.4;
  if(g.parts.length<PC())for(let i=0;i<8;i++){const a=Math.random()*TAU,s=rnd(50,130);g.parts.push({x:p.x,y:p.y-4,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,t:0.4,max:0.4,c:i%2?'#e2403a':'#ffb0a0',r:2});}
  addFloat(p.x,p.y-18,Math.round(dmg),'#ff5555');
  sfx('hurt',140,0.2,'sawtooth',0.07,-80);
  if(p.spike){
    const R=54+10*p.spike;g.fx.push({k:'ring',x:p.x,y:p.y,r0:8,r1:R,t:0.3,max:0.3,c:'#cfe0ff',w:3});
    const sd=(12+10*p.spike)*p.dmgMul;
    for(const o of g.enemies){if(o.dead)continue;const dx=o.x-p.x,dy=o.y-p.y;if(dx*dx+dy*dy<(R+o.r)*(R+o.r)){const d=Math.hypot(dx,dy)||1;hurt(o,sd,dx/d,dy/d,120);}}
  }
}

/* ================= WEAPONS ================= */
function updBow(w,dt){
  const g=G,p=g.p,s=wst(w);
  w.t-=dt;if(w.t>0&&w.t<Math.min(0.32,0.55*s.cd*p.cdMul)&&nearest(p.x,p.y,440))p.drawT=g.t;
  if(w.t<=0){
    const t=nearest(p.x,p.y,440);
    if(!t){w.t=0.1;p.drawT=-9;}
    else{
      const base=Math.atan2(t.y-p.y,t.x-p.x);
      for(let i=0;i<s.n;i++){
        const a=base+(i-(s.n-1)/2)*s.spread;
        g.proj.push({k:'arrow',tr:w.stage>0?0:wTier(w.lvl),ev:w.stage>0?wkey(w):null,x:p.x,y:p.y,vx:Math.cos(a)*s.spd,vy:Math.sin(a)*s.spd,dmg:s.dmg*p.dmgMul,pierce:s.pierce,life:1.2,hit:[],r:6,ang:a});
      }
      w.t=s.cd*p.cdMul;p.bowCd=w.t;p.shAt=g.t;sfx('bolt',620,0.08,'sine',0.04,-300);
    }
  }
  if(s.ring){
    w.rt=(w.rt===undefined?1:w.rt)-dt;
    if(w.rt<=0){
      const off=Math.random()*TAU;
      for(let i=0;i<s.ring;i++){
        const a=off+i/s.ring*TAU;
        g.proj.push({k:'arrow',ev:'skyfall',x:p.x,y:p.y,vx:Math.cos(a)*s.spd*0.8,vy:Math.sin(a)*s.spd*0.8,dmg:s.dmg*0.8*p.dmgMul,pierce:2,life:1.1,hit:[],r:6,ang:a});
      }
      w.rt=s.ringcd*p.cdMul;
    }
  }
}
function updSpear(w,dt){
  const g=G,p=g.p,s=wst(w);
  w.t-=dt;if(w.t>0)return;
  const t=nearest(p.x,p.y,420);if(!t){w.t=0.15;return;}
  const a=Math.atan2(t.y-p.y,t.x-p.x),nx=-Math.sin(a),ny=Math.cos(a),ev=w.stage>0;
  for(let i=0;i<s.n;i++){const off=(i-(s.n-1)/2)*(ev?22:16);
    g.proj.push({k:'arrow',sk:'spear',tr:ev?3:wTier(w.lvl),x:p.x+nx*off,y:p.y+ny*off,vx:Math.cos(a)*s.spd,vy:Math.sin(a)*s.spd,dmg:s.dmg*p.dmgMul,pierce:s.pierce,life:ev?1.6:1.35,hit:[],r:ev?11:7,ang:a,kb:ev?140:100});}
  w.t=s.cd*p.cdMul;sfx('thrust');
}
function updKnife(w,dt){
  const g=G,p=g.p,s=wst(w),ev=w.stage>0;
  w.t-=dt;if(w.t>0)return;
  const dx=p.ldx!==undefined?p.ldx:p.face,dy=p.ldy||0,a=Math.atan2(dy,dx);
  for(let i=0;i<s.n;i++){const aa=a+(i-(s.n-1)/2)*0.13+rnd(-0.04,0.04);
    g.proj.push({k:'arrow',sk:'knife',tr:ev?3:wTier(w.lvl),x:p.x,y:p.y-2,vx:Math.cos(aa)*s.spd,vy:Math.sin(aa)*s.spd,dmg:s.dmg*p.dmgMul,pierce:s.pierce,life:0.75,hit:[],r:5,ang:aa,kb:40});}
  if(s.ring){w.rc=(w.rc||0)+1;if(w.rc>=4){w.rc=0;const o=Math.random()*TAU;for(let i=0;i<s.ring;i++){const aa=o+i/s.ring*TAU;g.proj.push({k:'arrow',sk:'knife',tr:3,x:p.x,y:p.y-2,vx:Math.cos(aa)*s.spd*0.85,vy:Math.sin(aa)*s.spd*0.85,dmg:s.dmg*p.dmgMul,pierce:s.pierce,life:0.7,hit:[],r:5,ang:aa,kb:40});}}}
  w.t=s.cd*p.cdMul;sfx('swish');
}
function updSling(w,dt){
  const g=G,p=g.p,s=wst(w),ev=w.stage>0;
  w.t-=dt;if(w.t>0)return;
  const t=nearest(p.x,p.y,400);if(!t){w.t=0.15;return;}
  const base=Math.atan2(t.y-p.y,t.x-p.x);
  for(let i=0;i<s.n;i++){const a=base+(i-(s.n-1)/2)*0.22;
    g.proj.push({k:'arrow',sk:'stone',tr:ev?3:wTier(w.lvl),x:p.x,y:p.y,vx:Math.cos(a)*s.spd,vy:Math.sin(a)*s.spd,dmg:s.dmg*p.dmgMul,pierce:0,rico:s.rico||0,blast:s.blast||0,life:1.1,hit:[],r:ev?8:6,ang:a,kb:s.kb,spin:0});}
  w.t=s.cd*p.cdMul;sfx('sling');
}
function updAxe(w,dt){
  const g=G,p=g.p;
  w.t-=dt;if(w.t>0)return;
  const s=wst(w),near=g.enemies.filter(e=>!e.dead&&Math.abs(e.x-p.x)<VW/2&&Math.abs(e.y-p.y)<VH/2);
  if(!near.length){w.t=0.2;return;}
  for(let i=0;i<s.n;i++){
    const t=near[Math.floor(Math.random()*near.length)];
    const a=Math.atan2(t.y-p.y,t.x-p.x)+rnd(-0.12,0.12),sp=s.boom?320:280;
    g.proj.push({k:s.boom?'hatchet':'axe',tr:w.stage>0?0:wTier(w.lvl),x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:s.dmg*p.dmgMul,
      life:s.boom?2.2:1.0,age:0,r:s.boom?16:11,hitMap:new Map(),boom:!!s.boom,burn:!!s.burn,out:0.55,spin:Math.random()*TAU});
  }
  w.t=s.cd*p.cdMul;sfx('axe',260,0.12,'square',0.04,-120);
}
function updFlask(w,dt){
  const g=G,p=g.p;
  w.t-=dt;if(w.t>0)return;
  const s=wst(w),near=g.enemies.filter(e=>!e.dead&&Math.abs(e.x-p.x)<VW*0.5&&Math.abs(e.y-p.y)<VH*0.5);
  if(!near.length){w.t=0.25;return;}
  const used=[];
  for(let i=0;i<s.n;i++){
    // aim for the thickest crowd among a few random candidates
    let best=null,bs=-1;
    for(let c=0;c<6;c++){
      const e=near[Math.floor(Math.random()*near.length)];if(used.includes(e)&&near.length>2)continue;
      let sc=0;for(const o of near){const dx=o.x-e.x,dy=o.y-e.y;if(dx*dx+dy*dy<s.r*s.r*1.6)sc++;}
      if(sc>bs){bs=sc;best=e;}
    }
    if(!best)best=near[0];used.push(best);
    const dur=0.7,dxp=p.x-best.x,dyp=p.y-best.y,dp=Math.hypot(dxp,dyp)||1,lead=best.sp*0.55*dur*(best.slow>0?0.6:1);
    const tx=best.x+dxp/dp*lead+rnd(-8,8),ty=best.y+dyp/dp*lead+rnd(-8,8);
    g.lobs.push({sx:p.x,sy:p.y-6,tx,ty,age:-i*0.12,dur,h:70+Math.hypot(tx-p.x,ty-p.y)*0.25,s,dmg:s.dmg*p.dmgMul,spin:Math.random()*TAU,wk:curW});
  }
  w.t=s.cd*p.cdMul;sfx('lob',280,0.2,'sine',0.05,420);
}
function landFlask(l){
  const g=G,s=l.s,x=l.tx,y=l.ty;curW=l.wk||'flask';
  for(const e of g.enemies){
    if(e.dead)continue;
    const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;
    if(d<s.r+e.r){hurt(e,l.dmg,dx/d,dy/d,130);e.slow=Math.max(e.slow,1.8);if(s.heavy){e.slowH=Math.max(e.slowH||0,1.8);}if(s.burn)ignite(e,l.dmg*0.18);}
  }
  g.patches.push({x,y,r:s.r*0.9,life:s.pd,max:s.pd,tick:0.3,wk:curW,dmg:l.dmg*0.14,brew:1,heavy:!!s.heavy,burn:!!s.burn,seed:Math.random()*100,ev:0});
  const c=s.burn?'#ff8a2a':'#7bd04a';
  g.fx.push({k:'disc',x,y,r:s.r,t:0.35,max:0.35,c});g.fx.push({k:'ring',x,y,r0:s.r*0.3,r1:s.r,t:0.35,max:0.35,c,w:4});
  if(g.parts.length<150)for(let i=0;i<14;i++){const a=Math.random()*TAU,sp=rnd(50,150);g.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,gy:380,t:0.55,max:0.55,c:i%3?(s.burn?'#ffb04a':'#a8e860'):'#e8f8d0',r:2});}
  g.shake=Math.max(g.shake,s.burn?3.5:2);sfx('splash',120,0.2,'triangle',0.09,-60);curW='';
}
function updThorn(w,dt){
  const g=G,p=g.p;
  w.t-=dt;if(w.t>0)return;
  const s=wst(w);
  for(let i=0;i<s.n;i++){
    const a=Math.random()*TAU,d=rnd(20,150);
    g.patches.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,r:s.r,life:s.dur,max:s.dur,tick:0.1,wk:curW,dmg:s.dmg*p.dmgMul,bloom:!!s.bloom,ev:w.stage>0,seed:Math.random()*100});
  }
  w.t=s.cd*p.cdMul;sfx('thorn',200,0.15,'triangle',0.04,100);
}
function ignite(e,dps){if(e.dead)return;e.burn=3;e.bdps=Math.max(e.bdps||0,dps);}
function pulseAt(x,y,r,dmg,col,burn,pc){
  const g=G;
  for(const e of g.enemies){
    if(e.dead)continue;
    const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)||1;
    if(d<r+e.r){hurt(e,dmg,dx/d,dy/d,170);if(burn)ignite(e,burn);}
  }
  g.fx.push({k:'disc',x,y,r,t:0.4,max:0.4,c:col});
  g.fx.push({k:'ring',x,y,r0:r*0.35,r1:r,t:0.4,max:0.4,c:col,w:4});
  if(g.parts.length<140)for(let i=0;i<14;i++){const a=Math.random()*TAU,s=rnd(60,160);g.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,t:0.5,max:0.5,c:i%2?(pc?pc[0]:'#ffb04a'):(pc?pc[1]:'#fff1a8'),r:2});}
}
function updLantern(w,dt){
  const g=G,p=g.p,s=wst(w);
  w.t-=dt;
  const lcol=w.stage>0?'#ffd34d':'#ff9a3a';
  if(w.q&&w.q.length){for(const q of w.q)q.t-=dt;while(w.q.length&&w.q[0].t<=0){const q=w.q.shift();pulseAt(p.x,p.y,s.r*q.m,s.dmg*0.7*p.dmgMul,lcol,s.burn?s.dmg*0.2*p.dmgMul:0);}}
  if(w.t>0)return;
  let any=false;for(const e of g.enemies){if(!e.dead&&Math.abs(e.x-p.x)<s.r*1.7&&Math.abs(e.y-p.y)<s.r*1.7){any=true;break;}}
  if(!any){w.t=0.15;return;}
  pulseAt(p.x,p.y,s.r,s.dmg*p.dmgMul,lcol,s.burn?s.dmg*0.2*p.dmgMul:0);
  if(s.echo){w.q=[];for(let i=1;i<=s.echo;i++)w.q.push({t:0.25*i,m:1+0.25*i});}
  w.t=s.cd*p.cdMul;sfx('pulse',90,0.4,'sine',0.1,-40);
}
function moonTarget(pr){
  let best=null,bd=320*320;
  for(const e of G.enemies){if(e.dead||pr.hitList.indexOf(e)>=0)continue;const dx=e.x-pr.x,dy=e.y-pr.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e;}}
  return best;
}
function updCrescent(w,dt){
  const g=G,p=g.p,s=wst(w);
  w.t-=dt;if(w.t>0)return;
  const t=nearest(p.x,p.y,420);
  if(!t){w.t=0.15;return;}
  const base=Math.atan2(t.y-p.y,t.x-p.x);
  for(let i=0;i<s.n;i++){
    const a=base+(i-(s.n-1)/2)*0.7;
    g.proj.push({k:'moon',x:p.x,y:p.y,vx:Math.cos(a)*s.spd,vy:Math.sin(a)*s.spd,dmg:s.dmg*p.dmgMul,spd:s.spd,bounce:s.bounce,life:3.2,age:0,r:w.stage>0?12:9,big:w.stage>0,ret:!!s.ret,back:false,spin:Math.random()*TAU,hitList:[],tgt:null});
  }
  w.t=s.cd*p.cdMul;sfx('moon',700,0.2,'sine',0.05,500);
}
function strikeAt(e,s,dmg,x,y,ev){
  const g=G,p=g.p;
  g.fx.push({k:'strike',x,y,t:0.25,max:0.25,c:ev?'#d0a8ff':'#e8d8ff',big:ev});
  g.fx.push({k:'ring',x,y,r0:4,r1:s.r,t:0.25,max:0.25,c:ev?'#c090ff':'#e8d8ff',w:ev?5:3});
  for(const o of g.enemies){if(o.dead)continue;const dx=o.x-x,dy=o.y-y;if(dx*dx+dy*dy<(s.r+o.r)*(s.r+o.r))hurt(o,dmg,dx/(Math.hypot(dx,dy)||1),dy/(Math.hypot(dx,dy)||1),60);}
}
function updSnare(w,dt){
  const g=G,p=g.p,s=wst(w),sn=g.snares||(g.snares=[]);
  w.t-=dt;
  if(w.t<=0){
    if(nearestE(p.x,p.y,420)){
      for(let i=0;i<s.n;i++){const a=Math.random()*TAU,rr=i?rnd(30,70):rnd(10,30);sn.push({x:p.x+Math.cos(a)*rr,y:p.y+Math.sin(a)*rr,r:s.r,dmg:s.dmg*p.dmgMul,life:s.dur,arm:0.45,cool:0,hold:s.hold,again:s.again,evo:w.stage>0});}
      while(sn.length>(w.stage>0?16:12))sn.shift();
      w.t=s.cd*p.cdMul;sfx('clank');
    }else w.t=0.3;
  }
  for(const t of sn){
    t.life-=dt;t.arm-=dt;t.cool-=dt;
    if(t.arm>0||t.cool>0)continue;
    let trig=false;
    for(const e of g.enemies){if(e.dead)continue;const dx=e.x-t.x,dy=e.y-t.y,rr=t.r*0.55+e.r;if(dx*dx+dy*dy<rr*rr){trig=true;break;}}
    if(!trig)continue;
    for(const e of g.enemies){
      if(e.dead)continue;const dx=e.x-t.x,dy=e.y-t.y,rr=t.r+e.r;
      if(dx*dx+dy*dy<rr*rr){hurt(e,t.dmg,0,0,0);if(!e.dead){if(e.boss){e.slow=Math.max(e.slow,t.hold*0.5);e.slowH=Math.max(e.slowH,t.hold*0.5);}else e.snr=t.hold;}}
    }
    g.fx.push({k:'ring',x:t.x,y:t.y,r0:6,r1:t.r*1.2,t:0.3,max:0.3,c:t.evo?'#ffd34d':'#d4dcf0',w:4});
    if(g.parts.length<PC())for(let i=0;i<8;i++){const a=Math.random()*TAU;g.parts.push({x:t.x,y:t.y,vx:Math.cos(a)*90,vy:Math.sin(a)*90-20,t:0.3,max:0.3,c:'#d4dcf0',r:2});}
    sfx('hit',1);g.shake=Math.max(g.shake,2);
    if(t.again)t.cool=2.6;else t.life=0;
  }
  compact(sn,t=>t.life>0);
}
function updStorm(w,dt){
  const g=G,p=g.p;
  w.t-=dt;if(w.t>0)return;
  const s=wst(w),near=g.enemies.filter(e=>!e.dead&&Math.abs(e.x-p.x)<VW/2&&Math.abs(e.y-p.y)<VH/2);
  if(!near.length){w.t=0.2;return;}
  for(let i=0;i<s.n;i++){
    const e=near[Math.floor(Math.random()*near.length)],ex=e.x,ey=e.y;
    strikeAt(e,s,s.dmg*p.dmgMul,ex,ey,w.stage>0);
    if(s.chain){
      let px=ex,py=ey;const used=[e];
      for(let c=0;c<s.chain;c++){
        let best=null,bd=150*150;
        for(const o of near){if(o.dead||used.indexOf(o)>=0)continue;const dx=o.x-px,dy=o.y-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=o;}}
        if(!best)break;used.push(best);
        g.fx.push({k:'arc',x:px,y:py,x2:best.x,y2:best.y,t:0.22,max:0.22});
        hurt(best,s.dmg*0.6*p.dmgMul,0,0,0);px=best.x;py=best.y;
      }
    }
  }
  g.flash=Math.max(g.flash,0.06);
  w.t=s.cd*p.cdMul;sfx('zap',900,0.2,'sawtooth',0.05,-600);
}
function nearestE(x,y,maxD,skip){
  let best=null,bd=maxD*maxD;
  for(const e of G.enemies){if(e.dead||(skip&&skip.indexOf(e)>=0))continue;const dx=e.x-x,dy=e.y-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e;}}
  return best;
}
function updFirefly(w,dt){
  const g=G,p=g.p,s=wst(w);
  w.t-=dt;if(w.t>0)return;
  if(!nearestE(p.x,p.y,360)){w.t=0.25;return;}
  for(let i=0;i<s.n;i++){
    const a=Math.random()*TAU;
    g.proj.push({k:'fly',x:p.x+rnd(-6,6),y:p.y-6,vx:Math.cos(a)*150,vy:Math.sin(a)*150,dmg:s.dmg*p.dmgMul,spd:210,life:3.2,age:0,r:6,burst:!!s.burst,br:s.br,evo:w.stage>0,tgt:null,ph:Math.random()*6});
  }
  w.t=s.cd*p.cdMul;sfx('wisp',900,0.18,'sine',0.04,300);
}
function updSpore(w,dt){
  const g=G,p=g.p,s=wst(w);
  w.r=s.r;g.sporeChain=!!s.chain;w.tk=(w.tk||0)-dt;
  if(w.tk>0)return;
  w.tk=0.5;
  for(const e of g.enemies){
    if(e.dead)continue;
    const dx=e.x-p.x,dy=e.y-p.y,rr=s.r+e.r;
    if(dx*dx+dy*dy<rr*rr){
      dotQuiet=true;noCrit=true;hurt(e,s.dmg*p.dmgMul,0,0,0);noCrit=false;dotQuiet=false;
      e.slow=Math.max(e.slow,0.6);
      if(s.poison&&!e.dead){e.psn=3;e.pdps=s.dmg*p.dmgMul*1.0;}
    }
  }
}
function updWisp(w,dt){
  const g=G,s=wst(w);
  w.a+=s.spd*dt;w.n=s.n;w.rad=s.rad;
  const dmg=s.dmg*g.p.dmgMul;
  for(let i=0;i<s.n;i++){
    const b=wispPos(w,i);
    for(const e of g.enemies){
      if(e.dead||e.bt>0)continue;
      const dx=e.x-b.x,dy=e.y-b.y,rr=e.r+8;
      if(dx*dx+dy*dy<rr*rr){const d=Math.hypot(dx,dy)||1;hurt(e,dmg,dx/d,dy/d,60);e.bt=0.35;}
    }
    if(s.reflect)for(const q of g.eproj){const dx=q.x-b.x,dy=q.y-b.y,rr=q.r+11;if(q.life>0&&dx*dx+dy*dy<rr*rr){q.life=0;if(g.parts.length<PC())for(let k=0;k<4;k++)g.parts.push({x:q.x,y:q.y,vx:rnd(-60,60),vy:rnd(-60,60),t:0.25,max:0.25,c:'#7fe0ff',r:2});}}
  }
}
function wispPos(w,i){
  const p=G.p,a=w.a+i*TAU/w.n;
  return{x:p.x+Math.cos(a)*w.rad,y:p.y+Math.sin(a)*w.rad};
}
function updWeapons(dt){
  for(const k in G.weapons){
    const w=G.weapons[k];curW=k;
    if(k==='bow')updBow(w,dt);else if(k==='spear')updSpear(w,dt);else if(k==='knife')updKnife(w,dt);else if(k==='sling')updSling(w,dt);else if(k==='axe')updAxe(w,dt);else if(k==='thorn')updThorn(w,dt);else if(k==='flask')updFlask(w,dt);else if(k==='wisp')updWisp(w,dt);else if(k==='lantern')updLantern(w,dt);else if(k==='crescent')updCrescent(w,dt);else if(k==='storm')updStorm(w,dt);else if(k==='snare')updSnare(w,dt);else if(k==='firefly')updFirefly(w,dt);else if(k==='spore')updSpore(w,dt);
  }
  curW='';
}

/* ================= UPDATE ================= */
function compact(arr,keep){
  let j=0;
  for(let i=0;i<arr.length;i++){const a=arr[i];if(keep(a))arr[j++]=a;}
  arr.length=j;
}
function update(dt){
  const g=G,p=g.p;
  if(g.dying){
    g.dying+=dt;g.hurtT=Math.max(0,(g.hurtT||0)-dt);g.shake=Math.max(0,g.shake-dt*20);
    for(const f of g.fx)f.t-=dt;compact(g.fx,f=>f.t>0);
    for(const f of g.floats){f.t-=dt;f.y-=28*dt;}compact(g.floats,f=>f.t>0);
    for(const q of g.parts){q.t-=dt;if(q.gy)q.vy+=q.gy*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}compact(g.parts,q=>q.t>0);
    if(g.dying>0.9&&g.dying-dt<=0.9&&g.parts.length<PC()+20)for(let i=0;i<12;i++)g.parts.push({x:p.x+rnd(-12,12),y:p.y+8,vx:rnd(-8,8),vy:rnd(-60,-25),t:1.1,max:1.1,c:i%2?'#cfe9ff':'#fff6c8',r:1.8});
    if(g.dying>=1.8){g.dying=0;g.fallen=1;endRun(false);}
    return;
  }
  g.t+=dt;
  const mv=moveVec();
  const wb=g.web,onWeb=wb&&wb.a>0.3&&Math.hypot(p.x-wb.x,p.y-wb.y)<wb.r;p.onWeb=!!onWeb;const msp=(g.zSlow||1)*(onWeb?0.68:1)*(p.rootT>0?0:(p.slowT>0?0.5:1))*(p.rush>0?1+0.1*(p.fang||0):1);if(p.rush>0)p.rush-=dt;if(p.slowT>0)p.slowT-=dt;if(p.rootT>0)p.rootT-=dt;
  p.x+=mv.x*p.speed*msp*dt;p.y+=mv.y*p.speed*msp*dt;
  {const ml=Math.hypot(mv.x,mv.y);if(ml>0.2){p.ldx=mv.x/ml;p.ldy=mv.y/ml;}}
  p.moving=(Math.abs(mv.x)+Math.abs(mv.y)>0.05)?1:0;
  if(mv.x>0.1)p.face=1;else if(mv.x<-0.1)p.face=-1;
  if(p.moving||g.t<60)g.still=0;else g.still+=dt;
  if(g.still>g.run.maxStill)g.run.maxStill=g.still;
  p.inv-=dt;
  p.healT=Math.max(0,(p.healT||0)-dt);g.hurtT=Math.max(0,(g.hurtT||0)-dt);g.cb=Math.max(0,(g.cb||0)-dt);p.xf=Math.max(0,(p.xf||0)-dt);p.lvT=Math.max(0,(p.lvT||0)-dt);
  g.dustT=(g.dustT||0)-dt;
  if(p.moving&&g.dustT<=0){g.dustT=0.12;g.parts.push({x:p.x-p.face*3+rnd(-3,3),y:p.y+14,vx:-mv.x*14+rnd(-6,6),vy:rnd(-16,-5),t:0.38,max:0.38,c:'#b8a47c',r:2.2});}
  if(p.hp>0&&p.regen>0&&p.hp<p.maxHp)healP(p.regen*dt);
  updFeats(dt);
  if(p.hp>0){
    if(p.stillHeal&&!p.moving&&p.hp<p.maxHp)healP(p.maxHp*0.02*dt);
    if(p.storm){g.stT=(g.stT===undefined?9:g.stT)-dt;if(g.stT<=0){g.stT=9;relicStorm();}}
    if(p.aegisC){g.agT=(g.agT===undefined?25:g.agT)-dt;if(g.agT<=0){g.agT=25;p.shield=Math.max(p.shield||0,2.5);}}
    if(p.lanternR){g.lnT=(g.lnT===undefined?14:g.lnT)-dt;if(g.lnT<=0){g.lnT=14;for(const o of g.gems){if(!o.mag){o.mag=true;o.mt=0;}}g.fx.push({k:'ring',x:p.x,y:p.y,r0:8,r1:170,t:0.6,max:0.6,c:'#ffd88a',w:3});}}
  }
  g.cam.x=p.x-VW/2;g.cam.y=p.y-VH/2;
  g.shake=Math.max(0,g.shake-dt*22);g.flash=Math.max(0,g.flash-dt);
  if(g.cine>0)g.cine-=dt;
  if(g.banner){g.banner.t-=dt;g.banner.a=(g.banner.a||0)+dt;if(g.banner.t<=0)g.banner=null;}
  if(g.hint>0)g.hint-=dt;
  if(g.moon>0)g.moon-=dt;if(g.fog>0)g.fog-=dt;
  if(g.shrine){
    const sh=g.shrine;
    if(sh.st===0){
      sh.idle-=dt;
      if(sh.idle<=0)g.shrine=null;
      else if(Math.hypot(p.x-sh.x,p.y-sh.y)<30){sh.st=1;g.banner={text:'THE SHRINE AWAKENS',t:2.4,col:'#ff5a7a'};g.shake=Math.max(g.shake,9);g.flash=0.3;sfx('boss',90,0.8,'sawtooth',0.1,-30);
        g.fx.push({k:'ring',x:sh.x,y:sh.y,r0:6,r1:150,t:0.6,max:0.6,c:'#ff5a7a',w:4});}
    }else if(sh.st===1){
      sh.left-=dt;
      if(sh.left<=0){
        g.banner={text:'THE CURSE LIFTS',t:2.6,col:'#ffd34d'};g.flash=0.35;sfx('chest',700,0.4,'triangle',0.08,500);
        g.fx.push({k:'ring',x:sh.x,y:sh.y,r0:6,r1:140,t:0.6,max:0.6,c:'#ffd34d',w:4});
        g.gems.push({x:sh.x-14,y:sh.y+4,v:0,t:3,mag:false});g.gems.push({x:sh.x+14,y:sh.y+4,v:0,t:3,mag:false});
        for(let i=0;i<10;i++){const a=i/10*TAU;g.gems.push({x:sh.x+Math.cos(a)*22,y:sh.y+Math.sin(a)*22,v:0,t:1,mag:false});}
        g.run.shrines=(g.run.shrines||0)+1;g.shrine=null;
      }
    }
  }
  if(p.shield>0)p.shield-=dt;
  if(p.fury>0){if(!p.furyOn){p.furyOn=1;p.dmgMul*=1.5;}p.fury-=dt;if(p.fury<=0){p.fury=0;p.furyOn=0;p.dmgMul/=1.5;}}
  if(p.haste>0){if(!p.hasteOn){p.hasteOn=1;p.cdMul*=0.65;}p.haste-=dt;if(p.haste<=0){p.haste=0;p.hasteOn=0;p.cdMul/=0.65;}}

  spawnLogic(dt);
  updWeapons(dt);

  const en=g.enemies,far=Math.max(VW,VH)*0.85;
  const sm=(0.5+0.55*Math.min(1,g.t/840)+Math.max(0,Math.min(0.25,(g.t-900)/2400)))*(g.moon>0?1.22:1)*(g.shrine&&g.shrine.st===1?1.12:1);
  g.huntN=0;
  for(const e of en){
    if(e.dead)continue;
    curSrc=e.k;
    e.bt-=dt;e.flash-=dt;e.slow-=dt;e.slowH-=dt;e.age+=dt;
    if(e.burn>0){e.burn-=dt;e.btk=(e.btk||0)-dt;if(e.btk<=0){e.btk=0.5;noCrit=true;hurt(e,e.bdps*0.5,0,0,0);noCrit=false;if(e.dead)continue;}if(Math.random()<0.2&&g.parts.length<PC())g.parts.push({x:e.x+rnd(-6,6),y:e.y-4,vx:rnd(-8,8),vy:-30,t:0.3,max:0.3,c:Math.random()<0.5?'#ff8a3a':'#ffd34d',r:2});}
    if(e.psn>0){e.psn-=dt;e.ptk=(e.ptk||0)-dt;if(e.ptk<=0){e.ptk=0.5;dotQuiet=true;noCrit=true;hurt(e,e.pdps*0.5,0,0,0);noCrit=false;dotQuiet=false;if(e.dead)continue;}if(Math.random()<0.15&&g.parts.length<PC())g.parts.push({x:e.x+rnd(-6,6),y:e.y-4,vx:rnd(-8,8),vy:-24,t:0.35,max:0.35,c:'#8fe06a',r:2});}
    if(e.stamp){
      e.life-=dt;e.x+=(e.sdx*e.sp+e.kx)*dt;e.y+=(e.sdy*e.sp+e.ky)*dt;const kk=Math.exp(-8*dt);e.kx*=kk;e.ky*=kk;e.face=e.sdx>0?1:-1;
      if(e.life<=0){e.dead=true;continue;}
      if(Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r&&p.inv<=0)hurtPlayer(e.dmg,e.k);
      continue;
    }
    if(e.decoy){
      e.life-=dt;const dxx=p.x-e.x,dyy=p.y-e.y,dd=Math.hypot(dxx,dyy)||1;e.x+=(dxx/dd*e.sp+e.kx)*dt;e.y+=(dyy/dd*e.sp+e.ky)*dt;const kk0=Math.exp(-10*dt);e.kx*=kk0;e.ky*=kk0;e.face=dxx>0?1:-1;
      if(dd<e.r+p.r+4&&p.inv<=0){hurtPlayer(e.dmg,'shade');e.life=0;}
      if(e.life<=0){e.dead=true;g.fx.push({k:'ring',x:e.x,y:e.y,r0:4,r1:36,t:0.3,max:0.3,c:'#a07aff',w:3});if(g.parts.length<PC())for(let i=0;i<8;i++){const a=Math.random()*TAU;g.parts.push({x:e.x,y:e.y-6,vx:Math.cos(a)*70,vy:Math.sin(a)*70,t:0.4,max:0.4,c:i%2?'#a07aff':'#1c1230',r:2});}}
      continue;
    }
    if(e.hunt){g.huntN++;huntAI(e,dt);continue;}
    if(e.k==='goblin'){
      e.gt=(e.gt===undefined?26:e.gt)-dt;
      const gx=e.x-p.x,gy2=e.y-p.y,gd=Math.hypot(gx,gy2)||1,gs=e.sp*(e.slow>0?(e.slowH>0?0.4:0.6):1);
      e.x+=(gx/gd*gs+Math.sin(g.t*3+e.ph)*30*(-gy2/gd)+e.kx)*dt;e.y+=(gy2/gd*gs+Math.sin(g.t*3+e.ph)*30*(gx/gd)+e.ky)*dt;
      const kk=Math.exp(-8*dt);e.kx*=kk;e.ky*=kk;e.face=gx>0?1:-1;
      if(e.gt<=0){e.dead=true;g.fx.push({k:'ring',x:e.x,y:e.y,r0:6,r1:40,t:0.4,max:0.4,c:'#f0c040',w:2});g.banner={text:'THE GOBLIN ESCAPED',t:1.6,col:'#cfe9ff'};}
      continue;
    }
    let dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
    if(d>far&&!e.boss){
      const a=Math.random()*TAU,dist=Math.max(VW,VH)*0.58;
      e.x=p.x+Math.cos(a)*dist;e.y=p.y+Math.sin(a)*dist;dx=p.x-e.x;dy=p.y-e.y;d=Math.hypot(dx,dy)||1;
    }
    const smE=e.boss?Math.max(sm,0.8):sm;
    const sp=e.sp*smE*(e.slow>0?(e.slowH>0?0.4:0.6):1);
    let vx=dx/d*sp,vy=dy/d*sp;
    if(!e.boss&&d>70){const wv=Math.sin(g.t*1.3+e.ph)*0.4;vx+=-dy/d*sp*wv;vy+=dx/d*sp*wv;}
    const ai=ETYPES[e.k].ai,mvp=!e.boss&&ETYPES[e.k].mv;
    e.mt+=dt;
    if(e.boss&&!e.p2&&P2[ai]&&e.hp<e.maxHp*0.5)bossPhase2(e,P2[ai]);
    if(mvp){
      const ux=dx/d,uy=dy/d,px=-uy,py=ux;
      if(mvp==='dart'){
        e.m1=(e.m1||0)-dt;if(e.m1<=0){e.m1=rnd(0.3,0.75);e.m2=rnd(-1,1)*1.7;}
        const a=e.m2*(d>60?1:0.3);vx+=px*sp*a;vy+=py*sp*a;
      }else if(mvp==='flank'){
        if(d>150&&!(e.pz>0)){vx=ux*sp*0.7+px*sp*0.8*e.sd;vy=uy*sp*0.7+py*sp*0.8*e.sd;}
        else{
          e.m1=(e.m1===undefined?rnd(0,0.8):e.m1)-dt;
          if(e.m1<=0&&!(e.pz>0)){e.pz=0.38;e.m1=rnd(3.2,4.8);e.flash=0.06;}
          if(e.pz>0){e.pz-=dt;vx=ux*sp*2.6;vy=uy*sp*2.6;}
        }
      }else if(mvp==='pack'){
        // circle at range, then the whole pack rushes in together when the pack signal fires
        if(e.pw>0){e.pw-=dt;vx=0;vy=0;e.flash=Math.max(e.flash,0.05);if(e.pw<=0){e.pz=0.75;}}
        else if(e.pz>0){e.pz-=dt;vx=e.cx*sp*3.0;vy=e.cy*sp*3.0;}
        else{
          const R=170+(e.ph%1)*50;
          if(d>R+30){vx=ux*sp+px*sp*0.5*e.sd;vy=uy*sp+py*sp*0.5*e.sd;}
          else if(d>R-30){vx=px*sp*1.05*e.sd+ux*(d-R)*0.8;vy=py*sp*1.05*e.sd+uy*(d-R)*0.8;}
          else{vx=px*sp*0.9*e.sd-ux*sp*0.5;vy=py*sp*0.9*e.sd-uy*sp*0.5;}
          if(g.pkGo>0&&d<430&&d>60){e.pw=0.4;e.cx=ux;e.cy=uy;}
        }
      }else if(mvp==='charge'){
        e.m1=(e.m1===undefined?rnd(1.2,3.2):e.m1)-dt;
        if(!e.cs){if(e.m1<=0&&d<280&&d>70){e.cs=1;e.m1=0.5;e.cx=ux;e.cy=uy;}}
        else if(e.cs===1){vx=0;vy=0;e.flash=0.05;if(e.m1<=0){e.cs=2;e.m1=0.7;}}
        else{vx=e.cx*sp*3.0;vy=e.cy*sp*3.0;if(e.m1<=0){e.cs=0;e.m1=rnd(4,6.5);e.dz=0.9;}}
      }else if(mvp==='skitter'){
        const ph=(e.mt+e.ph)%0.95;if(ph>0.6){vx*=0.05;vy*=0.05;}else{vx*=1.55;vy*=1.55;}
      }else if(mvp==='orbit'){
        const R=Math.max(14,175-e.mt*16);
        if(d>R+25){vx=ux*sp+px*sp*0.85*e.sd;vy=uy*sp+py*sp*0.85*e.sd;}
        else{const rad=(d-R)*1.2;vx=px*sp*1.1*e.sd+ux*rad;vy=py*sp*1.1*e.sd+uy*rad;}
      }else if(mvp==='weave'){
        const wv=Math.sin(e.mt*1.9+e.ph)*1.35;vx+=px*sp*wv;vy+=py*sp*wv;
      }else if(mvp==='lurch'){
        const m=0.3+1.7*Math.max(0,Math.sin(e.mt*1.7+e.ph));vx*=m;vy*=m;
      }else if(mvp==='hang'){
        if(d<170){vx=-ux*sp*0.8+px*sp*0.5*e.sd;vy=-uy*sp*0.8+py*sp*0.5*e.sd;}else if(d<230){vx=px*sp*0.5*e.sd;vy=py*sp*0.5*e.sd;}
      }
    }
    if(ai==='ranged'||ai==='captain'){
      const keep=ai==='captain'?200:150;
      e.sdt=(e.sdt||0)-dt;if(e.sdt<=0){e.sdt=rnd(2,4);e.sd=-e.sd;}
      if(d<keep*0.7){vx=-vx*0.6;vy=-vy*0.6;}else if(d<keep){if(ai==='ranged'){vx=-dy/d*sp*0.85*e.sd;vy=dx/d*sp*0.85*e.sd;}else{vx=0;vy=0;}}
      e.sh-=dt;
      if(ai==='ranged'&&e.k==='archer'&&e.sh<=0&&d<330&&!(e.aim>0)){e.sh=3.4+Math.random();e.aim=0.85;vx=vy=0;teleShot(e,Math.atan2(dy,dx),[0],{t:0.85,dmg:e.dmg});}
      else if(ai==='ranged'&&e.k!=='archer'&&e.sh<=0&&d<330){e.sh=(e.k==='skeleton_archer'?4.2:2.4)+Math.random();if(e.k==='skeleton_archer'){const b0=Math.atan2(dy,dx);for(let i=-1;i<=1;i++)eShot(e.x,e.y,b0+i*0.24,135,e.dmg*0.6,'#7dff9a');}else eShot(e.x,e.y,Math.atan2(dy,dx),150,e.dmg,'#e0c070');}
      if(ai==='captain'){
        if(e.sh<=0&&!(e.aim>0)){e.sh=e.p2?2.3:3;const b=Math.atan2(dy,dx),fn2=e.p2?3:2,of=[];for(let i=-fn2;i<=fn2;i++)of.push(i*0.24);teleShot(e,b,of,{t:0.7,spd:170,dmg:e.dmg*0.65,col:'#ff9f5a',sr:6});}
        e.t2-=dt;
        if(e.t2<=0&&!(e.aim>0)){e.t2=e.p2?5.5:7.5;const o=Math.random()*TAU,of=[];for(let i=0;i<14;i++)of.push(i/14*TAU);teleShot(e,o,of,{t:0.8,len:150,spd:130,dmg:e.dmg*0.55,col:'#ff6a6a',sr:6});}
      }
    }else if(ai==='spider'||ai==='queen'){
      e.sh-=dt;
      if(ai==='spider'){
        if(e.sh<=0&&d<280&&d>80&&!(e.aim>0)){e.sh=4.8+Math.random()*2;teleShot(e,Math.atan2(dy,dx),[0],{t:0.6,spd:150,dmg:e.dmg*0.4,col:'#ffffff',sr:6,web:true});}
      }else{
        if(e.sh<=0&&!(e.aim>0)){e.sh=e.p2?3.1:4.1;const b=Math.atan2(dy,dx),qn=e.p2?2:1,of=[];for(let i=-qn;i<=qn;i++)of.push(i*0.3);teleShot(e,b,of,{t:0.7,spd:140,dmg:e.dmg*0.35,col:'#ffffff',sr:7,web:true});}
        e.t2-=dt;
        if(e.t2<=0){e.t2=e.p2?6:9;for(let i=0;i<(e.p2?5:3);i++){const w=spawnEnemy('spider',0,1,1+g.t/260);w.x=e.x+rnd(-40,40);w.y=e.y+rnd(-40,40);}g.fx.push({k:'ring',x:e.x,y:e.y,r0:10,r1:80,t:0.5,max:0.5,c:'#c27aff',w:3});}
      }
    }else if(ai==='trapper'){
      e.t2-=dt;
      if(e.t2<=0&&d<420){e.t2=5.5;(g.traps||(g.traps=[])).push({x:e.x,y:e.y+6,t:16,arm:0.8,dmg:e.dmg});}
    }else if(ai==='digger'){
      e.t2-=dt;
      if(e.t2<=0&&d<430){const a=Math.random()*TAU,rr=rnd(40,150);e.t2=7;addSummon(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr,{n:2+Math.floor(g.t/400),keys:['skeleton','skeleton','skeleton_archer'],r:46,t:1.2,col:'#a07a4a',hm:1+g.t/260});}
    }else if(ai==='druid'){
      e.t2-=dt;
      if(e.t2<=0){
        e.t2=4;let n=0;
        for(const o of en){if(o.dead||o===e||o.boss)continue;const ox=o.x-e.x,oy=o.y-e.y;if(ox*ox+oy*oy<120*120&&o.hp<o.maxHp){o.hp=Math.min(o.maxHp,o.hp+o.maxHp*0.12);n++;}}
        g.fx.push({k:'ring',x:e.x,y:e.y,r0:8,r1:120,t:0.6,max:0.6,c:n?'#7dffa8':'#3a7a4a',w:3});
      }
    }else if(ai==='necro'){
      const hf=e.hp/e.maxHp,rage=hf<0.5;
      if(d<170){vx=-vx*0.7;vy=-vy*0.7;}else if(d<230){vx=0;vy=0;}
      e.sh-=dt;
      if(e.sh<=0&&!(e.aim>0)){e.sh=rage?3.1:3.9;teleShot(e,Math.atan2(dy,dx),[-0.28,0,0.28],{t:0.7,spd:125,dmg:e.dmg*0.5,col:'#5aff9a',sr:7});}
      e.t2-=dt;
      if(e.t2<=0){
        e.t2=rage?7:10;e.cn=(e.cn||0)+1;const hm=1+g.t/260;
        if(e.cn%2)addSummon(p.x+rnd(-30,30),p.y+rnd(-30,30),{n:5+Math.floor(g.t/300)+(rage?2:0),keys:['skeleton','skeleton','zombie'],r:100,t:1.3,col:'#8a4aff',hm});
        else addSummon(e.x,e.y,{n:5,keys:['skeleton','skeleton_archer'],r:70,t:0.9,col:'#8a4aff',hm});
        
      }
      e.tp=(e.tp===undefined?6:e.tp)-dt;
      if(e.tp<=0){e.tp=rage?7:9.5;bossTeleport(e,230);}
    }else if(ai==='lich'){
      const hf=e.hp/e.maxHp,ph=hf>0.66?1:hf>0.33?2:3,hm=1+g.t/260;
      if(e.phase!==ph){if(e.phase!==undefined){g.shake=Math.max(g.shake,10);g.flash=0.25;sfx('boss',70,0.9,'sawtooth',0.1,-20);
        addSummon(p.x,p.y,{n:ph===2?8:11,keys:['skeleton','zombie','skeleton_knight'],r:130,t:1.4,col:'#6ae0ff',hm});}e.phase=ph;}
      if(d<190){vx=-vx*0.6;vy=-vy*0.6;}else if(d<260){vx=0;vy=0;}
      e.sh-=dt;
      if(e.sh<=0&&!(e.aim>0)){e.sh=ph===1?4.2:ph===2?3.8:3.3;const n=ph===1?10:ph===2?12:14,o=Math.random()*TAU,of=[];for(let i=0;i<n;i++)of.push(i/n*TAU);teleShot(e,o,of,{t:0.8,len:170,spd:110,dmg:e.dmg*0.4,col:'#8ee8ff',sr:6});}
      e.t2-=dt;
      if(e.t2<=0){e.t2=ph===1?11:ph===2?9:7.5;addSummon(p.x+rnd(-40,40),p.y+rnd(-40,40),{n:ph===1?7:ph===2?10:13,keys:ph===1?['skeleton','zombie','skeleton_archer']:['skeleton','zombie','skeleton_knight','skeleton_archer'],r:120,t:1.5,col:'#6ae0ff',hm});}
      e.dr=(e.dr===undefined?7:e.dr)-dt;
      if(e.dr<=0){e.dr=ph===1?13:ph===2?10.5:8.5;addSummon(p.x,p.y,{drain:1,r:78,t:1.3,col:'#8ee8ff',dmg:e.dmg*1.1,src:e});}
      e.tp=(e.tp===undefined?10:e.tp)-dt;
      if(e.tp<=0){e.tp=11;bossTeleport(e,240);}
    }else if(ai==='boarking'||ai==='hound'||ai==='gknight'){
      if(ai==='gknight'){e.t2-=dt;if(e.t2<=0){e.t2=e.p2?7:11;addSummon(e.x,e.y,{n:e.p2?6:4,keys:['skeleton'],r:60,t:0.9,col:'#d8d0b0',hm:1+g.t/260});}}
      if(ai==='hound'){e.t2-=dt;if(e.t2<=0){e.t2=e.p2?6:10;for(let i=0;i<(e.p2?3:2);i++){const w=spawnEnemy('wolf',0,1,1+g.t/260);w.x=e.x+rnd(-40,40);w.y=e.y+rnd(-40,40);}g.fx.push({k:'ring',x:e.x,y:e.y,r0:10,r1:80,t:0.5,max:0.5,c:'#c9a070',w:3});sfx('boss',200,0.3,'sawtooth',0.07,-60);}}
      e.pt-=dt;
      if(e.pst===0){if(e.pt<=0){e.pst=1;e.pt=e.p2?0.5:0.7;e.pt0=e.pt;e.dx=dx/d;e.dy=dy/d;e.dlen=e.sp*smE*4.4*0.8+e.r;sfx('brace');}}
      else if(e.pst===1){vx=0;vy=0;e.flash=0.05;if(e.pt<=0){e.pst=2;e.pt=0.8;sfx('dash',180,0.3,'sawtooth',0.07,-100);}}
      else{vx=e.dx*e.sp*smE*4.4;vy=e.dy*e.sp*smE*4.4;if(e.pt<=0){e.pst=0;e.pt=e.p2?2.7:3.2;g.shake=Math.max(g.shake,5);if(ai==='gknight'){const o=Math.random()*TAU,gn=e.p2?12:8;for(let i=0;i<gn;i++)eShot(e.x,e.y,o+i/gn*TAU,140,e.dmg*0.45,'#e4dcc0',6);}else if(ai==='boarking'&&e.p2){const o=Math.random()*TAU;for(let i=0;i<7;i++)eShot(e.x,e.y,o+i/7*TAU,125,e.dmg*0.32,'#c9a070',6);}}}
    }else if(ai==='stag'){
      e.sh-=dt;
      if(e.sh<=0&&!(e.aim>0)){e.sh=e.p2?3.0:3.8;const o=Math.random()*TAU,sn=e.p2?14:10,of=[];for(let i=0;i<sn;i++)of.push(i/sn*TAU);teleShot(e,o,of,{t:0.8,len:170,spd:120,dmg:e.dmg*0.5,col:'#8ee8ff',sr:6});}
      e.t2-=dt;
      if(e.t2<=0){e.t2=e.p2?6:9;for(let i=0;i<(e.p2?7:5);i++){const w=spawnEnemy('wisp',0,1,1+g.t/220);w.x=e.x+rnd(-50,50);w.y=e.y+rnd(-50,50);}}
    }
    if(e.ward>0)e.ward-=dt;
    if(e.phz>0)e.phz-=dt;
    if(e.gd>0)e.gd-=dt;
    if(!e.boss){const tr=traitAI(e,dt,d,dx,dy);if(tr){vx=tr[0];vy=tr[1];}}
    if(e.el&&e.et!==undefined){const r=eliteAI(e,dt,dx,dy,d,vx,vy,sp);if(r){vx=r[0];vy=r[1];}}
    if(e.aim>0){e.aim-=dt;vx=vy=0;}
    e.x+=(vx+e.kx)*dt;e.y+=(vy+e.ky)*dt;
    const k=Math.exp(-8*dt);e.kx*=k;e.ky*=k;
    if(Math.abs(dx)>2)e.face=dx>0?1:-1;
    if(d<e.r+p.r&&p.inv<=0)hurtPlayer(e.dmg,e.k);
  }
  // soft separation
  if(en.length<=420){
    for(let i=0;i<en.length;i++){
      const a=en[i];if(a.dead)continue;
      for(let j=i+1;j<en.length;j++){
        const b=en[j];if(b.dead)continue;
        const dx=b.x-a.x;if(dx>40||dx<-40)continue;
        const dy=b.y-a.y;if(dy>40||dy<-40)continue;
        const rr=(a.r+b.r)*0.85,d2=dx*dx+dy*dy;
        if(d2<rr*rr&&d2>0.01){
          const d=Math.sqrt(d2),ov=(rr-d)*0.45,nx=dx/d,ny=dy/d;
          const wa=(a.boss||a.hunt)?0:1,wb=(b.boss||b.hunt)?0:1;
          a.x-=nx*ov*wa;a.y-=ny*ov*wa;b.x+=nx*ov*wb;b.y+=ny*ov*wb;
        }
      }
    }
  }
  // projectiles
  for(const pr of g.proj){
    pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
    if(pr.k==='axe'||pr.k==='hatchet'){
      pr.age+=dt;pr.spin+=dt*14;
      if(pr.boom&&pr.age>pr.out){
        const dx=p.x-pr.x,dy=p.y-pr.y,d=Math.hypot(dx,dy)||1;
        pr.vx=dx/d*380;pr.vy=dy/d*380;if(d<20)pr.life=0;
      }else if(!pr.boom){pr.vy+=240*dt;}
    }
    if(pr.k==='moon'){
      pr.age+=dt;pr.spin+=dt*12;
      if(pr.back){const dx=p.x-pr.x,dy=p.y-pr.y,d=Math.hypot(dx,dy)||1,k2=Math.min(1,dt*7);pr.vx+=(dx/d*pr.spd*1.1-pr.vx)*k2;pr.vy+=(dy/d*pr.spd*1.1-pr.vy)*k2;if(d<18)pr.life=0;pr.life=Math.max(pr.life,0.2);}
      else{if(!pr.tgt||pr.tgt.dead)pr.tgt=moonTarget(pr);}
      if(!pr.back&&pr.tgt){const dx=pr.tgt.x-pr.x,dy=pr.tgt.y-pr.y,d=Math.hypot(dx,dy)||1,k2=Math.min(1,dt*9);pr.vx+=(dx/d*pr.spd-pr.vx)*k2;pr.vy+=(dy/d*pr.spd-pr.vy)*k2;}
      else if(pr.age>0.6)pr.life=Math.min(pr.life,0.5);
    }
    if(pr.k==='fly'){
      pr.age+=dt;
      if(!pr.tgt||pr.tgt.dead)pr.tgt=nearestE(pr.x,pr.y,380);
      if(pr.tgt){const dx=pr.tgt.x-pr.x,dy=pr.tgt.y-pr.y,d=Math.hypot(dx,dy)||1,k2=Math.min(1,dt*(3+pr.age*3));pr.vx+=(dx/d*pr.spd-pr.vx)*k2;pr.vy+=(dy/d*pr.spd-pr.vy)*k2;}
      else if(pr.age>0.8)pr.life=Math.min(pr.life,0.4);
    }
    if(pr.life<=0)continue;
    hitV=pr.k==='arrow'?(pr.sk==='stone'?1:0):(pr.k==='axe'||pr.k==='hatchet')?1:(pr.k==='moon'||pr.k==='fly')?2:0;
    for(const e of en){
      if(e.dead||pr.life<=0)continue;
      const dx=e.x-pr.x,dy=e.y-pr.y,rr=e.r+pr.r;
      if(dx*dx+dy*dy>=rr*rr)continue;
      if(pr.k==='arrow'){
        if(pr.hit.indexOf(e)>=0)continue;
        const sp0=Math.hypot(pr.vx,pr.vy)||1;hurt(e,pr.dmg,pr.vx/sp0,pr.vy/sp0,pr.kb||90);pr.hit.push(e);
        if(pr.blast){const bx=pr.x,by=pr.y;for(const o of en){if(o.dead||o===e)continue;const ox=o.x-bx,oy=o.y-by,od=Math.hypot(ox,oy)||1;if(od<pr.blast+o.r)hurt(o,pr.dmg*0.6,ox/od,oy/od,140);}
          g.fx.push({k:'disc',x:bx,y:by,r:pr.blast,t:0.3,max:0.3,c:'#ff8a3a'});g.fx.push({k:'ring',x:bx,y:by,r0:pr.blast*0.3,r1:pr.blast,t:0.3,max:0.3,c:'#ffd34d',w:3});}
        if(pr.rico>0){pr.rico--;const nx=nearestE(pr.x,pr.y,220,pr.hit);if(nx){const a=Math.atan2(nx.y-pr.y,nx.x-pr.x);pr.vx=Math.cos(a)*sp0;pr.vy=Math.sin(a)*sp0;pr.ang=a;pr.life=Math.max(pr.life,0.6);continue;}}
        if(pr.pierce<=0)pr.life=0;else pr.pierce--;
      }else if(pr.k==='fly'){
        hurt(e,pr.dmg,pr.vx/260,pr.vy/260,60);pr.life=0;
        if(pr.burst){const bx=pr.x,by=pr.y;for(const o of en){if(o.dead||o===e)continue;const ox=o.x-bx,oy=o.y-by,rr2=pr.br+o.r;if(ox*ox+oy*oy<rr2*rr2)hurt(o,pr.dmg*0.6,ox/(Math.hypot(ox,oy)||1),oy/(Math.hypot(ox,oy)||1),90);}
          g.fx.push({k:'disc',x:bx,y:by,r:pr.br,t:0.3,max:0.3,c:pr.evo?'#7fe0ff':'#ffe066'});g.fx.push({k:'ring',x:bx,y:by,r0:pr.br*0.3,r1:pr.br,t:0.3,max:0.3,c:pr.evo?'#ffffff':'#fff6b0',w:2});}
      }else if(pr.k==='moon'){
        if(pr.hitList.indexOf(e)>=0)continue;
        hurt(e,pr.dmg,pr.vx/340,pr.vy/340,70);pr.hitList.push(e);
        if(!pr.back){pr.tgt=null;pr.bounce--;if(pr.bounce<0){if(pr.ret){pr.back=true;pr.hitList=[];pr.life=Math.max(pr.life,3);}else pr.life=0;}}
      }else{
        const last=pr.hitMap.get(e);
        if(last===undefined||last<g.t-0.4){hurt(e,pr.dmg,dx/(Math.hypot(dx,dy)||1),dy/(Math.hypot(dx,dy)||1),70);pr.hitMap.set(e,g.t);if(pr.burn)ignite(e,pr.dmg*0.3);}
      }
    }
  }
  // thorn patches
  for(const l of g.lobs){l.age+=dt;if(l.age>=l.dur&&!l.done){l.done=1;landFlask(l);}}
  compact(g.lobs,l=>!l.done);
  for(const pa of g.patches){
    pa.life-=dt;pa.tick-=dt;
    if(pa.life<=0&&pa.bloom&&!pa.bd){pa.bd=1;pulseAt(pa.x,pa.y,pa.r*1.35,pa.dmg*6,'#6bbf4a',0,['#4f9f3a','#c8ff9a']);}
    const tick=pa.tick<=0;if(tick)pa.tick=0.4;
    for(const e of en){
      if(e.dead)continue;
      const dx=e.x-pa.x,dy=e.y-pa.y,rr=pa.r+e.r;
      if(dx*dx+dy*dy<rr*rr){e.slow=Math.max(e.slow,0.25);if(pa.heavy)e.slowH=0.25;if(tick){dotQuiet=true;curW=pa.wk||'';hurt(e,pa.dmg,0,0,0);curW='';dotQuiet=false;if(pa.burn)ignite(e,pa.dmg*1.2);}}
    }
  }
  // enemy projectiles
  if(g.traps){for(const tr of g.traps){tr.t-=dt;tr.arm-=dt;if(tr.arm<=0&&tr.t>0&&p.inv<=0){const tx=p.x-tr.x,ty=p.y-tr.y;if(tx*tx+ty*ty<14*14){hurtPlayer(tr.dmg*0.8,'trapper');p.rootT=1.1;tr.t=0;g.shake=Math.max(g.shake,5);addFloat(p.x,p.y-24,'TRAPPED!','#c8ccd4');sfx('hit',140,0.15,'square',0.06,-80);}}}compact(g.traps,tr=>tr.t>0);}
  hitV=-1;
  for(const q of g.eproj){
    if(q.home&&q.life>0){const a=Math.atan2(p.y-q.y,p.x-q.x),cu=Math.atan2(q.vy,q.vx);let df=a-cu;while(df>Math.PI)df-=TAU;while(df<-Math.PI)df+=TAU;const nc=cu+clamp(df,-q.home*dt,q.home*dt),s0=Math.hypot(q.vx,q.vy);q.vx=Math.cos(nc)*s0;q.vy=Math.sin(nc)*s0;q.ang=nc;}
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
    const dx=p.x-q.x,dy=p.y-q.y,rr=q.r+p.r;
    if(dx*dx+dy*dy<rr*rr&&(p.inv<=0||q.web)){if(q.web){p.slowT=2.4;addFloat(p.x,p.y-24,q.nt||'WEBBED!','#e8e8f0');q.life=0;if(p.inv<=0)hurtPlayer(q.dmg,q.src);}else{hurtPlayer(q.dmg,q.src);q.life=0;}}
  }
  updSummons(dt);updHazards(dt);updWeb(dt);
  compact(g.enemies,e=>!e.dead);
  compact(g.proj,pr=>pr.life>0);
  compact(g.eproj,q=>q.life>0);
  compact(g.patches,pa=>pa.life>0);
  if(g.boss&&g.boss.dead)g.boss=null;
  // gems: pop into the air, then fly down into the character
  for(let i=g.gems.length-1;i>=0;i--){
    const m=g.gems[i];
    if(m.mt===undefined){m.mt=0;m.z=0;}
    const dx=p.x-m.x,dy=(p.y-2)-m.y,d=Math.hypot(dx,dy)||1;
    if(!m.mag&&d<Math.min(p.magnet,170)){m.mag=true;m.mt=0;}
    const POP=(m.t<3||m.t>=4)?0.2:0;
    if(m.mag){
      m.mt+=dt;
      if(m.mt<POP){
        m.z=Math.sin(m.mt/POP*Math.PI/2)*16;
        m.x-=dx/d*26*dt;m.y-=dy/d*26*dt;
      }else{
        const t2=m.mt-POP,st=Math.min(d,(160+t2*1500)*dt);
        m.x+=dx/d*st;m.y+=dy/d*st;
        m.z=Math.min(m.z,d*0.45);
      }
    }
    if(m.mag&&m.mt>=POP&&d<9){
      if(m.t===0){gain(m.v);p.xf=0.16;sfx('gem',880+Math.min(400,p.xp*20),0.06,'sine',0.04);}
      else if(m.t===1){const cvv=Math.round((Math.random()<g.p.luck*0.5?m.v*2:m.v)*(g.p.coinMul||1));g.coins+=cvv;g.run.coins+=cvv;g.cb=0.25;sfx('coin',1200,0.08,'square',0.03);}
      else if(m.t===2){healP(p.maxHp*0.25);sfx('heal',500,0.2,'triangle',0.06,300);}
      else if(m.t===4){for(const o of g.gems){if(!o.mag){o.mag=true;o.mt=0;}}g.fx.push({k:'ring',x:p.x,y:p.y,r0:8,r1:180,t:0.6,max:0.6,c:'#7a9aff',w:4});addFloat(p.x,p.y-24,'MAGNET!','#9ab4ff');sfx('pwr',700,0.3,'square',0.05,300);}
      else if(m.t===5){
        let n=0;
        for(const e of g.enemies){
          if(e.dead||Math.abs(e.x-p.x)>VW*0.55||Math.abs(e.y-p.y)>VH*0.55)continue;
          if(n++<40)g.fx.push({k:'strike',x:e.x,y:e.y,t:0.25,max:0.25});
          hurt(e,e.boss?e.maxHp*0.04:70+g.t/5,0,0,0);
        }
        g.flash=0.4;g.shake=12;addFloat(p.x,p.y-24,'THUNDER!','#cfa8ff');sfx('thunder',100,0.5,'sawtooth',0.1,-40);
      }
      else if(m.t===6){p.shield=7;addFloat(p.x,p.y-24,'AEGIS!','#9fd0ff');sfx('pwr',500,0.3,'sine',0.06,500);}
      else if(m.t===7){p.haste=12;addFloat(p.x,p.y-24,'HASTE!','#7dffa8');sfx('pwr',600,0.3,'triangle',0.06,400);}
      else{g.chests=(g.chests||0)+1;g.coins+=25;g.run.coins+=25;addFloat(p.x,p.y-24,'TREASURE!','#ffd34d');sfx('chest',700,0.4,'triangle',0.08,500);}
      if(m.t>0)markSeen('k',({1:'coin',2:'meat',3:'chest',4:'magnet',5:'thunder',6:'aegis',7:'tonic'})[m.t]);
      if(m.t!==3&&g.parts.length<PC()+10){
        const c=m.t===0?(m.v>=30?'#ffd34d':m.v>=3?'#e07aff':'#5ee0ff'):m.t===1?'#ffd34d':m.t===2?'#ff8a8a':PICKS[m.t].col;
        for(let k=0;k<3;k++){const a=Math.random()*TAU;g.parts.push({x:p.x,y:p.y-2,vx:Math.cos(a)*50,vy:Math.sin(a)*50-20,t:0.25,max:0.25,c,r:1.6});}
      }
      g.gems.splice(i,1);
    }
  }
  for(const f of g.fx)f.t-=dt;compact(g.fx,f=>f.t>0);
  for(const f of g.floats){f.t-=dt;f.y-=28*dt;}compact(g.floats,f=>f.t>0);
  for(const q of g.parts){q.t-=dt;if(q.gy)q.vy+=q.gy*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}compact(g.parts,q=>q.t>0);

  if(toasts.length&&!(g.cine>0)){toasts[0].t-=dt;if(toasts[0].t<=0)toasts.shift();}
  g.achT-=dt;if(g.achT<=0){g.achT=0.5;checkAch();}
  g.saveT-=dt;if(g.saveT<=0){g.saveT=10;persist();}

  if(p.hp<=0){
    if(p.revive>0){
      p.revive--;p.hp=p.maxHp*(p.revive>0?0.6:0.5);p.inv=2.5;g.flash=0.7;g.shake=10;g.hitstop=0.12;
      g.banner={text:'RISE AGAIN',t:2.2,col:'#ffb347'};sfx('boss',300,0.6,'triangle',0.1,600);
      g.fx.push({k:'ring',x:p.x,y:p.y,r0:10,r1:220,t:0.7,max:0.7,c:'#ffb347',w:5});g.fx.push({k:'ring',x:p.x,y:p.y,r0:4,r1:140,t:0.5,max:0.5,c:'#ffffff',w:3});
      for(const o of g.enemies){if(o.dead||o.boss)continue;const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;if(d<220){o.kx+=dx/d*420;o.ky+=dy/d*420;}}
    }else{g.dying=0.0001;p.inv=99;joy=null;g.flash=0.35;g.shake=9;g.hitstop=0.14;g.hurtT=0.4;sfx('die');
      if(g.parts.length<PC()+20)for(let i=0;i<18;i++){const a=Math.random()*TAU,s=rnd(40,150);g.parts.push({x:p.x,y:p.y-6,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,gy:160,t:0.7,max:0.7,c:i%3?'#e2403a':'#fff0c8',r:2});}
      return;}
  }
  if(g.winPending){g.winPending-=dt;if(g.winPending<=0){g.winPending=0;checkAch();state='victory';joy=null;return;}}
  if(g.pending>0&&state==='play')openLevelUp();
  else if(g.chests>0&&state==='play')openChest();
}
function runGold(win){
  const g=G;
  let gold=(g.coins+Math.floor(g.kills/10)+Math.floor(g.t/6))*softCap((1+sval('gold')/100)*(g.p.goldMul||1),2.5);for(const k in g.mods)gold*=MODS[k].gold;
  if(win)gold=gold*2+100;
  return Math.round(gold);
}
function endRun(win){
  const g=G;
  checkAch();
  const gold=runGold(win);
  save.gold+=gold;save.runs++;if(win){save.wins++;if(g.lv===2)save.lv2.wins++;}
  for(const k in g.weapons)save.wused[k]=(save.wused[k]||0)+1;
  const bs=g.lv===2?save.lv2:save;
  const newBest=g.t>bs.best;
  if(newBest)bs.best=g.t;
  if(g.endless&&g.t>bs.bestEndless)bs.bestEndless=g.t;
  checkAch();
  persist();
  g.result={win,gold,newBest,killer:win?'':lastHitBy};
  joy=null;state='over';
  if(win)sfx('win',600,0.8,'triangle',0.1,600);
}

/* ================= DRAW HELPERS ================= */
function txt(s,x,y,size,color,align){
  ctx.font=fpx(size)+'px '+FU;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  ctx.fillStyle=color||'#fff';ctx.fillText(s,x,y);
}
function stxt(s,x,y,size,color,align){
  ctx.font=fpx(size)+'px '+FU;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  ctx.fillStyle='rgba(0,0,0,0.85)';ctx.fillText(s,x+Math.max(1,fpx(size)/10),y+Math.max(1,fpx(size)/10));
  ctx.fillStyle=color||'#fff';ctx.fillText(s,x,y);
}
function ttl(s,x,y,px,color,align,maxW){
  let f=px;ctx.font=f+'px '+FT;
  if(maxW){const w=ctx.measureText(s).width;if(w>maxW)f=Math.floor(f*maxW/w);}
  ctx.font=f+'px '+FT;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  const o=Math.max(2,Math.round(f/14));
  ctx.lineJoin='round';ctx.lineWidth=o*2.4;ctx.strokeStyle='#120a06';ctx.strokeText(s,x,y+o);
  ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillText(s,x+o,y+o*1.6);
  ctx.fillStyle=(color==='#ffd86b')?gradV(y-f*0.42,y+f*0.42,[[0,'#fff6c4'],[0.42,'#ffd24c'],[1,'#e2812c']]):(color||'#fff');
  ctx.fillText(s,x,y);
}
const tc=s=>s.toLowerCase().replace(/(^|\s)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
function wrap(s,maxW,size){
  ctx.font=fpx(size)+'px '+FU;
  const words=s.split(' '),lines=[];let cur='';
  for(const w of words){
    const t=cur?cur+' '+w:w;
    if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;
  }
  if(cur)lines.push(cur);return lines;
}
const TH={
  panel:{f:'#1d1a30',h:'#2c2748',l:'#110e1f',e:'#b8794a'},
  card:{f:'#221e38',h:'#332d54',l:'#141024',e:'#8d6a52'},
  done:{f:'#1d3a3a',h:'#2c5652',l:'#102524',e:'#7fd6b0'},
  primary:{f:'#c4682a',h:'#f0974a',l:'#86401a',e:'#ffdca6'},
  danger:{f:'#8c2d40',h:'#bb4d5c',l:'#581a2a',e:'#e0a98a'},
  wood:{f:'#4a3340',h:'#6c4c5c',l:'#2a1b26',e:'#c98c5c'},
  gold:{f:'#b9832a',h:'#f0be50',l:'#774c15',e:'#fff1b8'},
  stone:{f:'#34384e',h:'#515a78',l:'#1d2032',e:'#a9b4d0'},
  ember:{f:'#6a3aa0',h:'#9265d0',l:'#40206a',e:'#d8c0ff'},
  teal:{f:'#2a6a78',h:'#4ca0ae',l:'#17404c',e:'#aee4ea'},
  evo:{f:'#47320f',h:'#6c4a1a',l:'#281b07',e:'#ffd34d'},
  newc:{f:'#221e38',h:'#332d54',l:'#141024',e:'#e6a85a'},
  gloss:{f:'#143a48',h:'#1f5568',l:'#0b2430',e:'#6fc0d0'},
  glossev:{f:'#1c4a52',h:'#2c6e78',l:'#0e2a30',e:'#ffd34d'},
  best:{f:'#3a1a2a',h:'#55263c',l:'#240e1a',e:'#c46a7e'},
  bestboss:{f:'#4a1626',h:'#6e2438',l:'#2a0a14',e:'#ffb06a'},
  off:{f:'#2a2a36',h:'#3a3a4a',l:'#1b1b24',e:'#55556a'}
};
let panelPat=null;
function getPanelPat(){
  if(!panelPat){const c=document.createElement('canvas');c.width=c.height=8;const q=c.getContext('2d');
    q.fillStyle='rgba(255,255,255,0.045)';for(const[x,y]of[[0,0],[4,2],[2,4],[6,6],[1,7],[5,5]])q.fillRect(x,y,1,1);
    q.fillStyle='rgba(0,0,0,0.07)';for(const[x,y]of[[2,0],[6,1],[0,4],[4,6],[7,3]])q.fillRect(x,y,1,1);
    panelPat=ctx.createPattern(c,'repeat');}
  return panelPat;
}
const PU=()=>Math.max(2,Math.round(2*U));
function uiFrame(x,y,w,h,th,pressed,studs){
  const t=TH[th]||TH.panel,p=PU();
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  if(pressed)y+=p;else{ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(x+p,y+p*1.5,w,h);}
  ctx.fillStyle='#0a0812';ctx.fillRect(x+p,y,w-2*p,h);ctx.fillRect(x,y+p,w,h-2*p);
  ctx.fillStyle=t.e;ctx.fillRect(x+2*p,y+p,w-4*p,h-2*p);ctx.fillRect(x+p,y+2*p,w-2*p,h-4*p);
  ctx.fillStyle=t.f;ctx.fillRect(x+2*p,y+2*p,w-4*p,h-4*p);
  if(w>30&&h>20){ctx.fillStyle=getPanelPat();ctx.fillRect(x+2*p,y+2*p,w-4*p,h-4*p);}
  ctx.fillStyle=t.h;ctx.fillRect(x+2*p,y+2*p,w-4*p,p);ctx.fillRect(x+2*p,y+2*p,p,h-4*p);
  ctx.fillStyle=t.l;ctx.fillRect(x+2*p,y+h-3*p,w-4*p,p);ctx.fillRect(x+w-3*p,y+2*p,p,h-4*p);
  if(studs&&w>14*p&&h>10*p){
    ctx.fillStyle=t.e;
    for(const[sx,sy]of[[x+3*p,y+3*p],[x+w-4*p,y+3*p],[x+3*p,y+h-4*p],[x+w-4*p,y+h-4*p]])ctx.fillRect(sx,sy,p,p);
  }
  return y;
}
function pbox(x,y,w,h,th){uiFrame(x,y,w,h,TH[th]?th:'panel',false,true);}
let press=null;
function btn(x,y,w,h,label,fn,o){
  o=o||{};
  const b={x,y,w,h,fn};buttons.push(b);
  const th=o.th||'primary',p=PU();
  const pr=!!(press&&press.b&&press.b.x===x&&press.b.y===y&&press.b.w===w&&press.on);
  uiFrame(x,y,w,h,th,pr,w>40*U&&h>30*U);
  if(o.shine){
    const ph=(menuT%3.4)/0.9;
    if(ph<1){ctx.save();ctx.beginPath();ctx.rect(x+3*p,y+3*p,w-6*p,h-6*p);ctx.clip();
      const sx=x-40*U+ph*(w+80*U);ctx.fillStyle='rgba(255,255,255,0.22)';
      ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(sx+22*U,y);ctx.lineTo(sx-8*U,y+h);ctx.lineTo(sx-30*U,y+h);ctx.closePath();ctx.fill();ctx.restore();}
  }
  const dy=pr?p:0,col=th==='off'?'#808a86':(o.color||'#f8efd2');
  if(o.ico)icon(o.ico,x+24*U,y+h/2+dy,22*U);
  if(label)stxt(label,x+w/2+(o.ico?10*U:0),y+h/2+1+dy,o.size||13*U,col);
}
function gradV(y0,y1,stops){const gr=ctx.createLinearGradient(0,y0,0,y1);for(const[o,c]of stops)gr.addColorStop(o,c);return gr;}
function bar(x,y,w,h,frac,c1,c2,seg){
  const p=Math.max(2,Math.round(1.5*U));x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  ctx.fillStyle='#090e0b';ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#b8924c';ctx.fillRect(x+p/2,y+p/2,w-p,h-p);
  ctx.fillStyle='#0d1511';ctx.fillRect(x+p,y+p,w-2*p,h-2*p);
  const iw=w-2*p-2,ih=h-2*p-2,fw=Math.round(iw*clamp(frac,0,1));
  if(fw>0){
    ctx.fillStyle=gradV(y+p+1,y+p+1+ih,[[0,c1],[1,c2]]);ctx.fillRect(x+p+1,y+p+1,fw,ih);
    ctx.fillStyle='rgba(255,255,255,0.28)';ctx.fillRect(x+p+1,y+p+1,fw,Math.max(1,Math.round(ih*0.28)));
    if(seg){ctx.fillStyle='rgba(0,0,0,0.28)';for(let i=1;i<seg;i++){const sx=x+p+1+Math.round(iw*i/seg);if(sx<x+p+1+fw)ctx.fillRect(sx,y+p+1,1,ih);}}
  }
}
function slot(x,y,s,lit){
  const p=PU();
  ctx.fillStyle='#090e0b';ctx.fillRect(x,y,s,s);
  ctx.fillStyle=lit?'#e6c35a':'#6b5a36';ctx.fillRect(x+p/2,y+p/2,s-p,s-p);
  ctx.fillStyle=lit?'#3a2c10':'#121a15';ctx.fillRect(x+p,y+p,s-2*p,s-2*p);
  ctx.fillStyle='rgba(255,255,255,0.06)';ctx.fillRect(x+p,y+p,s-2*p,(s-2*p)/2);
}
/* ================= SURFACES: each screen gets its own material ================= */
const WOODS={
  a:{b:'#8f6a4c',h:'#a98560',l:'#634430',t:'#2b1a10'},
  b:{b:'#7a5a47',h:'#94705a',l:'#53392c',t:'#26160e'},
  play:{b:'#c4682a',h:'#ea9444',l:'#86441b',t:'#fff0cf',paint:1},
  gold:{b:'#b8892f',h:'#dfb455',l:'#7b5719',t:'#2a1a05'},
  dead:{b:'#5d5a63',h:'#74717c',l:'#3e3b44',t:'#c8c4cc',paint:1}
};
function pPlank(x,y,w,h,dir,tip,col,g){
  const p=PU(),rows=Math.round(h/p);ctx.fillStyle=col;
  for(let i=g;i<rows-g;i++){
    const t=Math.abs((i+0.5)/rows*2-1),ins=Math.round(tip*t/p)*p;
    const x0=dir>0?x+g*p:x+ins+g*p,x1=dir>0?x+w-ins-g*p:x+w-g*p;
    if(x1>x0)ctx.fillRect(x0,y+i*p,x1-x0,p);
  }
}
function nail(nx,ny){const p=PU();ctx.fillStyle='#1b120d';ctx.fillRect(nx-p*1.5,ny-p*1.5,p*3,p*3);ctx.fillStyle='#cdbda4';ctx.fillRect(nx-p/2,ny-p/2,p,p);}
// a wooden signpost plank that points left or right; the whole screen's navigation hangs on these
function plankBtn(x,y,w,h,dir,label,fn,o){
  o=o||{};const wd=WOODS[o.wood||'a'],p=PU();
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  buttons.push({x,y,w,h,fn,quiet:o.noburst?1:0,snd:'plank'});
  const pr=!!(press&&press.b&&press.b.x===x&&press.b.y===y&&press.on),tip=Math.round(h*0.4/p)*p;
  ctx.save();
  const pvx=o.px===undefined?W/2:o.px,pvy=y+h/2;ctx.translate(pvx,pvy+(pr?p:0));ctx.rotate(o.rot||0);ctx.translate(-pvx,-pvy);
  if(!pr)pPlank(x+p,y+p*2,w,h,dir,tip,'rgba(0,0,0,0.36)',0);
  pPlank(x,y,w,h,dir,tip,'#1b120d',0);
  pPlank(x,y,w,h,dir,tip,wd.b,1);
  const bx0=dir>0?x+p*2:x+tip+p,bx1=dir>0?x+w-tip-p:x+w-p*2;
  ctx.fillStyle=wd.h;ctx.fillRect(bx0,y+p,bx1-bx0,p);
  ctx.fillStyle=wd.l;ctx.fillRect(bx0,y+h-2*p,bx1-bx0,p);
  ctx.fillStyle='rgba(30,16,8,0.2)';
  const seed=label.length*7+Math.round(w);
  for(let i=0;i<5;i++){const gy=y+Math.round((0.22+hash(seed,i)*0.56)*h/p)*p,gx=bx0+Math.round(hash(seed,i+9)*(bx1-bx0)*0.55/p)*p,L=Math.round((0.15+hash(seed,i+17)*0.3)*(bx1-bx0)/p)*p;ctx.fillRect(gx,gy,L,Math.max(1,p/2));}
  if(o.glow){ctx.globalAlpha=0.1+0.08*Math.sin(menuT*2.4);pPlank(x,y,w,h,dir,tip,'#fff0c8',1);ctx.globalAlpha=1;}
  const cy=y+h/2;
  nail(dir>0?x+7*U:x+w-7*U,cy);
  const bodyL=dir>0?x:x+tip,bodyW=w-tip;
  let tx=bodyL+bodyW/2;
  if(o.ico){icon(o.ico,bodyL+24*U,cy,Math.min(22*U,h*0.5));tx+=10*U;}
  ctx.font=fpx(o.size||13*U)+'px '+FU;const tw0=ctx.measureText(label).width;
  if(W/2>bx0&&W/2<bx1+tip&&Math.abs(W/2-tx)>tw0/2+8*U)nail(W/2,cy);
  if(wd.paint)stxt(label,tx,cy+1,o.size||13*U,wd.t);
  else{txt(label,tx,cy+2*U,o.size||13*U,'rgba(255,226,180,0.32)');txt(label,tx,cy+1,o.size||13*U,wd.t);}
  if(o.badge){
    const bx=dir>0?x+w-tip-14*U:x+tip+14*U,by=y+2*U,r=10*U*(1+0.1*Math.sin(menuT*6));
    ctx.fillStyle='#1b0a0c';ctx.beginPath();ctx.arc(bx,by,r+2,0,TAU);ctx.fill();ctx.fillStyle='#c93a3a';ctx.beginPath();ctx.arc(bx,by,r,0,TAU);ctx.fill();
    stxt(String(o.badge),bx,by+1,8*U,'#fff');
  }
  ctx.restore();
}
function backBtn(label){
  const h=40*U,w=132*U,x=12*U,y=H-SAB-h-10*U;
  plankBtn(x,y,w,h,-1,label||'BACK',()=>{state='menu';armed=null;dexSel=null;},{px:x+w,wood:'b',size:11*U,rot:-0.012+Math.sin(menuT*0.9)*0.004,noburst:1});
}
function hitRow(x,y,w,h,fn){buttons.push({x,y,w,h,fn,quiet:1});return !!(press&&press.on&&press.b.x===x&&press.b.y===y&&press.b.w===w);}
function dotted(x0,x1,y,col){ctx.fillStyle=col;const st=Math.max(5,Math.round(6*U));for(let xx=x0;xx<x1;xx+=st)ctx.fillRect(Math.round(xx),Math.round(y),2,2);}
function pdisc(cx,cy,r,col){const p=Math.max(1,PU()/2);ctx.fillStyle=col;for(let dy=-r;dy<=r;dy+=p){const hw=Math.sqrt(Math.max(0,r*r-dy*dy));ctx.fillRect(Math.round(cx-hw),Math.round(cy+dy),Math.round(hw*2),Math.ceil(p));}}
function chalk(s,x,y,size,col,align){
  ctx.font=fpx(size)+'px '+FU;ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.fillStyle=col;
  ctx.globalAlpha=0.3;ctx.fillText(s,x+1,y+1);ctx.globalAlpha=0.93;ctx.fillText(s,x,y);ctx.globalAlpha=1;
}
function ink(s,x,y,px,col,align,maxW){
  let f=px;ctx.font=f+'px '+FT;if(maxW){const w=ctx.measureText(s).width;if(w>maxW)f=Math.floor(f*maxW/w);}
  ctx.font=f+'px '+FT;ctx.textAlign=align||'left';ctx.textBaseline='middle';
  ctx.fillStyle='rgba(255,244,214,0.55)';ctx.fillText(s,x,y+Math.max(1,f/22));ctx.fillStyle=col||'#3a2614';ctx.fillText(s,x,y);
}
let slatePat=null;
function getSlatePat(){
  if(!slatePat){const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');
    let sd=91;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
    for(let i=0;i<9;i++){const x=R()*128,y=R()*128,r=18+R()*30,gr=q.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,0.05)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(x-r,y-r,r*2,r*2);}
    for(let i=0;i<120;i++){q.fillStyle=R()>0.5?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.12)';q.fillRect(Math.floor(R()*128),Math.floor(R()*128),1,1);}
    slatePat=ctx.createPattern(c,'repeat');}
  return slatePat;
}
function slateBoard(x,y,w,h){
  const p=PU(),f=9*U;x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillRect(x+p*2,y+p*3,w,h);
  ctx.fillStyle='#1b120d';ctx.fillRect(x-p,y-p,w+2*p,h+2*p);
  ctx.fillStyle='#7a5a47';ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#94705a';ctx.fillRect(x,y,w,p*2);ctx.fillRect(x,y,p*2,h);
  ctx.fillStyle='#53392c';ctx.fillRect(x,y+h-p*2,w,p*2);ctx.fillRect(x+w-p*2,y,p*2,h);
  ctx.fillStyle='rgba(30,16,8,0.2)';for(let i=0;i<14;i++){ctx.fillRect(x+Math.round(hash(i,3)*w*0.9),y+Math.round(hash(i,4)*f*0.7),Math.round(w*0.08),1);ctx.fillRect(x+Math.round(hash(i,5)*f*0.7),y+Math.round(hash(i,6)*h*0.9),1,Math.round(h*0.05));}
  const ix=x+f,iy=y+f,iw=w-2*f,ih=h-2*f;
  ctx.fillStyle='#0f1418';ctx.fillRect(ix-p,iy-p,iw+2*p,ih+2*p);
  ctx.fillStyle='#27323a';ctx.fillRect(ix,iy,iw,ih);
  ctx.fillStyle=getSlatePat();ctx.fillRect(ix,iy,iw,ih);
  ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(ix,iy,iw,p);ctx.fillRect(ix,iy,p,ih);
  return{x:ix,y:iy,w:iw,h:ih};
}
function nailsAt(x,y,w,h){for(const[a,b]of[[x+5*U,y+5*U],[x+w-5*U,y+5*U],[x+5*U,y+h-5*U],[x+w-5*U,y+h-5*U]])nail(a,b);}
// parchment sheet with a deckled edge and fold creases
function parchment(x,y,w,h,seed){
  const p=PU();x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
  ctx.fillStyle='rgba(0,0,0,0.42)';ctx.fillRect(x+p*2,y+p*3,w,h);
  const edge=(ox,oy,len,horiz,s2)=>{for(let i=0;i<len;i+=p){const d=Math.round(hash(seed+s2,i/p)*3)*p;
    ctx.fillStyle='#b99d6a';if(horiz)ctx.fillRect(ox+i,oy-d,p,d+p);else ctx.fillRect(ox-d,oy+i,d+p,p);}};
  ctx.fillStyle='#b99d6a';
  edge(x,y,w,true,1);edge(x,y+h-p,w,true,2);
  ctx.save();
  ctx.fillStyle='#b99d6a';ctx.fillRect(x-p*2,y,w+p*4,h);
  edge(x-p,y,h,false,3);edge(x+w,y,h,false,4);
  ctx.restore();
  ctx.fillStyle='#d8c496';ctx.fillRect(x+p,y+p,w-2*p,h-2*p);
  const gr=ctx.createRadialGradient(x+w/2,y+h*0.45,Math.min(w,h)*0.2,x+w/2,y+h*0.5,Math.max(w,h)*0.75);
  gr.addColorStop(0,'rgba(255,240,200,0.18)');gr.addColorStop(1,'rgba(110,70,30,0.42)');
  ctx.fillStyle=gr;ctx.fillRect(x+p,y+p,w-2*p,h-2*p);
  ctx.fillStyle='rgba(90,60,30,0.10)';ctx.fillRect(x+Math.round(w/2),y+p,2,h-2*p);ctx.fillRect(x+p,y+Math.round(h*0.5),w-2*p,2);
  ctx.fillStyle='rgba(255,246,220,0.20)';ctx.fillRect(x+Math.round(w/2)+2,y+p,1,h-2*p);ctx.fillRect(x+p,y+Math.round(h*0.5)+2,w-2*p,1);
  ctx.fillStyle='rgba(110,78,40,0.16)';for(let i=0;i<70;i++)ctx.fillRect(x+Math.round(hash(seed,i)*w),y+Math.round(hash(seed+5,i)*h),p,p);
}
function signLantern(x,y,fl){
  const p=PU();
  ctx.save();ctx.globalCompositeOperation='lighter';
  const gl=ctx.createRadialGradient(x,y,0,x,y,86*U);gl.addColorStop(0,'rgba(255,170,70,'+(0.42*fl)+')');gl.addColorStop(1,'rgba(255,140,40,0)');ctx.fillStyle=gl;ctx.fillRect(x-90*U,y-90*U,180*U,180*U);ctx.restore();
  ctx.fillStyle='#1b120d';ctx.fillRect(x-1,y-14*U,2,6*U);
  ctx.fillStyle='#0a0812';ctx.fillRect(x-8*U,y-9*U,16*U,3*U);ctx.fillRect(x-7*U,y+10*U,14*U,3*U);ctx.fillRect(x-8*U,y-6*U,3*U,17*U);ctx.fillRect(x+5*U,y-6*U,3*U,17*U);
  ctx.fillStyle='#ffcf6a';ctx.fillRect(x-5*U,y-6*U,10*U,16*U);ctx.fillStyle='rgba(255,250,210,'+(0.55+0.3*fl)+')';ctx.fillRect(x-2*U,y-3*U,4*U,9*U);
  ctx.fillStyle='#4a3a2a';ctx.fillRect(x-8*U,y-10*U,16*U,2*U);
}
function signpostBase(y0,yb,fl){
  const cx=W/2,p=PU(),pw=16*U;
  ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.ellipse(cx,yb,58*U,10*U,0,0,TAU);ctx.fill();
  ctx.fillStyle='#1b120d';ctx.fillRect(cx-pw/2-p,y0,pw+2*p,yb-y0);
  ctx.fillStyle='#54402f';ctx.fillRect(cx-pw/2,y0,pw,yb-y0);ctx.fillStyle='#6d5340';ctx.fillRect(cx-pw/2,y0,p*2,yb-y0);ctx.fillStyle='#3a2a20';ctx.fillRect(cx+pw/2-p*2,y0,p*2,yb-y0);
  ctx.fillStyle='rgba(20,10,5,0.25)';for(let i=0;i<10;i++)ctx.fillRect(cx-pw/2+p*2+Math.round(hash(i,1)*pw*0.4),y0+Math.round(hash(i,2)*(yb-y0)),1,Math.round(14*U));
  // pointed top and a lantern on an arm
  for(let i=0;i<4;i++){ctx.fillStyle='#1b120d';ctx.fillRect(cx-pw/2-p+i*p*1.5,y0-(i+1)*p*1.5,pw+2*p-i*p*3,p*1.5);ctx.fillStyle=i?'#54402f':'#6d5340';ctx.fillRect(cx-pw/2+i*p*1.5,y0-(i+1)*p*1.5+p/2,pw-i*p*3,p);}
  const ay=y0+6*U;ctx.fillStyle='#1b120d';ctx.fillRect(cx,ay-p,40*U,5*U);ctx.fillStyle='#54402f';ctx.fillRect(cx,ay,40*U,3*U);
  signLantern(cx+38*U,ay+16*U+Math.sin(menuT*1.3)*1.2*U,fl);
  // grass and stones at the foot
  for(let i=0;i<14;i++){const gx=cx+(hash(i,7)-0.5)*100*U,gh=(3+hash(i,8)*6)*U;ctx.fillStyle=i%3?'#1f3d2a':'#2b5636';ctx.fillRect(Math.round(gx),Math.round(yb-gh+2*U),p,Math.round(gh));}
  ctx.fillStyle='#4a4756';ctx.fillRect(cx+24*U,yb-2*U,12*U,6*U);ctx.fillStyle='#625e72';ctx.fillRect(cx+24*U,yb-2*U,12*U,2*U);ctx.fillRect(cx-40*U,yb,8*U,4*U);
}
const fmtTime=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};

/* ================= WORLD RENDER ================= */
let dapple=null,motes=null;
const PC=()=>LOWFX()?50:150;
let groundTile2=null;
function getGround2(){
  if(!groundTile2){if(window.GROUND2){const im=new Image();im.src=window.GROUND2;groundTile2=im;}else groundTile2=makeGround();}
  return groundTile2;
}
function getGround(){
  if(!groundTile){
    if(window.GROUND){const im=new Image();im.src=window.GROUND;groundTile=im;}
    else groundTile=makeGround();
  }
  return groundTile;
}
function makeDapple(){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d');
  let sd=777;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  for(let i=0;i<14;i++){
    const x=R()*n,y=R()*n,r=26+R()*34;
    for(const ox of[-n,0,n])for(const oy of[-n,0,n]){
      const gr=q.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);
      gr.addColorStop(0,'rgba(4,14,10,0.22)');gr.addColorStop(0.6,'rgba(4,14,10,0.10)');gr.addColorStop(1,'rgba(4,14,10,0)');
      q.fillStyle=gr;q.beginPath();q.ellipse(x+ox,y+oy,r*1.3,r*0.9,0.5,0,TAU);q.fill();
    }
  }
  return c;
}

/* ---- Map features: deterministic landmarks scattered over each level ---- */
const FEAT_CELL=640;
const FEATS={
  1:[['bog',3],['thicket',2],['campfire',2],['stones',2],['fairy',2]],
  2:[['cursed',3],['grave',3],['brazier',2],['circle',2]]
};
const FEAT_R={bog:96,thicket:72,campfire:84,stones:80,fairy:80,cursed:100,grave:44,brazier:84,circle:78};
function featAt(cx,cy){
  const g=G,cache=g.feats||(g.feats={}),key=cx+','+cy;
  if(key in cache)return cache[key];
  let f=null;
  if(hash(cx+31,cy+17)<0.6){
    const list=FEATS[g.lv===2?2:1];let tot=0;for(const q of list)tot+=q[1];
    let r=hash(cx+2,cy+23)*tot,t=list[0][0];for(const q of list){r-=q[1];if(r<=0){t=q[0];break;}}
    const x=cx*FEAT_CELL+(0.18+0.64*hash(cx+5,cy+9))*FEAT_CELL,y=cy*FEAT_CELL+(0.18+0.64*hash(cx+11,cy+4))*FEAT_CELL;
    if(Math.hypot(x,y)>280)f={t,x,y,r:FEAT_R[t],seed:hash(cx+7,cy+13)*100,done:0};
  }
  cache[key]=f;return f;
}
function updFeats(dt){
  const g=G,p=g.p,C=FEAT_CELL,pcx=Math.floor(p.x/C),pcy=Math.floor(p.y/C);
  let slow=1,haste=false,xpz=false;g.zones=[];
  for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    const f=featAt(pcx+ox,pcy+oy);if(!f)continue;
    const dx=p.x-f.x,dy=p.y-f.y,inn=dx*dx+dy*dy<f.r*f.r;f.on=inn;
    if(f.t==='bog'){g.zones.push(f);if(inn)slow=Math.min(slow,0.62);}
    else if(f.t==='cursed'){if(inn)slow=Math.min(slow,0.72);}
    else if(f.t==='thicket'){if(inn){g.thT=(g.thT||0)-dt;if(g.thT<=0){g.thT=0.7;if(p.inv<=0&&!(p.shield>0)){hurtPlayer(4+g.t/80,'thorns');}}}}
    else if(f.t==='campfire'||f.t==='brazier'){if(inn&&p.hp<p.maxHp&&p.hp>0){healP(p.maxHp*0.025*dt);p.healT=0.3;if(Math.random()<dt*9&&g.parts.length<PC())g.parts.push({x:p.x+rnd(-11,11),y:p.y+rnd(0,12),vx:rnd(-4,4),vy:rnd(-42,-24),t:0.8,max:0.8,c:Math.random()<0.5?'#8dffb0':'#d8ffe4',r:1.8});}}
    else if(f.t==='stones'||f.t==='circle'){if(inn)haste=true;}
    else if(f.t==='fairy'){if(inn)xpz=true;}
    else if(f.t==='grave'&&!f.done&&dx*dx+dy*dy<(f.r+12)*(f.r+12)){
      f.done=1;f.open=g.t;
      const n=3+Math.floor(g.t/140);
      addSummon(f.x,f.y,{n,keys:['skeleton','skeleton','zombie'],r:40,t:0.8,col:'#a08060',hm:1+g.t/260});
      for(let i=0;i<5;i++)g.gems.push({x:f.x+rnd(-26,26),y:f.y+rnd(-20,20),v:1,t:1,mag:false});
      for(let i=0;i<6;i++)g.gems.push({x:f.x+rnd(-30,30),y:f.y+rnd(-24,24),v:2,t:0,mag:false});
      if(Math.random()<0.25)g.gems.push({x:f.x,y:f.y+10,v:0,t:3,mag:false});
      g.fx.push({k:'ring',x:f.x,y:f.y,r0:8,r1:70,t:0.5,max:0.5,c:'#c8a878',w:3});
    }
  }
  g.zSlow=slow;g.zXp=xpz?1.4:1;
  if(haste&&!p.zhOn){p.zhOn=1;p.cdMul*=0.8;}else if(!haste&&p.zhOn){p.zhOn=0;p.cdMul/=0.8;}
  if(g.zones.length)for(const e of g.enemies){if(e.dead||e.boss)continue;for(const z of g.zones){const dx=e.x-z.x,dy=e.y-z.y;if(dx*dx+dy*dy<z.r*z.r){e.slow=Math.max(e.slow,0.12);break;}}}
}
function drawFeats(cam){
  const g=G,C=FEAT_CELL,t=menuT;
  const x0=Math.floor((cam.x-120)/C),y0=Math.floor((cam.y-120)/C),x1=Math.floor((cam.x+VW+120)/C),y1=Math.floor((cam.y+VH+120)/C);
  const glow=(x,y,r,col,a)=>{const m=/rgba?\(([^,]+,[^,]+,[^,]+)/.exec(col);if(!m)return;const o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';glowAt(x,y,r,m[1].replace(/\s/g,''),a);ctx.globalCompositeOperation=o;};
  const zone=(f,col,a)=>{ctx.save();ctx.globalAlpha=a*(f.on?1.8:1);ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.lineDashOffset=-t*8;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r,f.r*0.78,0,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.restore();};
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
    const f=featAt(cx,cy);if(!f)continue;const x=f.x,y=f.y,r=f.r,sd=f.seed;
    ctx.save();
    if(f.t==='bog'){
      ctx.fillStyle='rgba(70,52,30,0.55)';ctx.beginPath();ctx.ellipse(x,y,r*1.05,r*0.84,0,0,TAU);ctx.fill();
      ctx.fillStyle='rgba(22,44,40,0.92)';ctx.beginPath();ctx.ellipse(x,y,r*0.92,r*0.72,0,0,TAU);ctx.fill();
      ctx.fillStyle='rgba(70,110,96,0.38)';ctx.beginPath();ctx.ellipse(x-r*0.12,y-r*0.1,r*0.6,r*0.4,0,0,TAU);ctx.fill();
      for(let i=0;i<3;i++){const ph=(t*0.5+i/3+sd)%1;ctx.globalAlpha=0.5*(1-ph);ctx.strokeStyle='#9ad0c0';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x+Math.cos(sd+i*2)*r*0.3,y+Math.sin(sd+i*3)*r*0.2,6+ph*r*0.35,(6+ph*r*0.35)*0.7,0,0,TAU);ctx.stroke();}
      ctx.globalAlpha=1;ctx.fillStyle='#7ab88a';
      for(let i=0;i<4;i++){const ph=(t*0.7+i*0.31+sd)%1,bx=x+Math.cos(sd*3+i*1.7)*r*0.55,by=y+Math.sin(sd*5+i*2.3)*r*0.38-ph*7;ctx.globalAlpha=0.8*Math.sin(ph*3.14);ctx.fillRect(Math.round(bx),Math.round(by),2,2);}
      ctx.globalAlpha=1;ctx.strokeStyle='#3d6a34';ctx.lineWidth=2;
      for(let i=0;i<9;i++){const a=sd+i*0.7,rx=x+Math.cos(a)*r*0.98,ry=y+Math.sin(a)*r*0.78,sw=Math.sin(t*1.4+i)*1.5;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx+sw,ry-12-(i%3)*3);ctx.stroke();ctx.fillStyle='#6a4a2a';ctx.fillRect(Math.round(rx+sw-1),Math.round(ry-15-(i%3)*3),3,5);}
    }else if(f.t==='thicket'){
      ctx.fillStyle='rgba(30,20,14,0.4)';ctx.beginPath();ctx.ellipse(x,y,r,r*0.78,0,0,TAU);ctx.fill();
      for(let i=0;i<16;i++){const a=sd+i*2.399,d=Math.sqrt((i+0.5)/16)*r*0.88,bx=x+Math.cos(a)*d,by=y+Math.sin(a)*d*0.76,sw=Math.sin(t*1.8+i*1.3)*1.2;
        ctx.strokeStyle='#2c4326';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(bx,by+3);ctx.lineTo(bx+sw+3,by-8);ctx.lineTo(bx+sw-2,by-17-(i%3)*3);ctx.stroke();
        ctx.fillStyle='#d04030';ctx.fillRect(Math.round(bx+sw-3),Math.round(by-19-(i%3)*3),3,3);ctx.fillRect(Math.round(bx+sw+4),Math.round(by-8),2,2);}
      zone(f,'#d06050',0.35);
    }else if(f.t==='campfire'){
      zone(f,'#ffb060',0.22);
      ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(x,y+6,20,8,0,0,TAU);ctx.fill();
      ctx.fillStyle='#6a6a74';for(let i=0;i<8;i++){const a=i/8*TAU;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*15,y+4+Math.sin(a)*7,4.5,3.2,0,0,TAU);ctx.fill();}
      ctx.fillStyle='#5a3a1e';ctx.save();ctx.translate(x,y+3);ctx.rotate(0.5);ctx.fillRect(-13,-2.5,26,5);ctx.rotate(-1);ctx.fillRect(-13,-2.5,26,5);ctx.restore();
      const fl=Math.sin(t*14+sd)*1.5,fl2=Math.sin(t*19+sd*2)*1.2;
      ctx.fillStyle='#d8481c';ctx.beginPath();ctx.moveTo(x-9,y+2);ctx.quadraticCurveTo(x-6,y-14+fl,x,y-22+fl2);ctx.quadraticCurveTo(x+7,y-12-fl,x+9,y+2);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ff9a2a';ctx.beginPath();ctx.moveTo(x-6,y+2);ctx.quadraticCurveTo(x-3,y-9+fl2,x,y-15+fl);ctx.quadraticCurveTo(x+5,y-8,x+6,y+2);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.moveTo(x-3,y+2);ctx.quadraticCurveTo(x,y-8+fl,x+3,y+2);ctx.closePath();ctx.fill();
      glow(x,y-6,r*1.1,'rgba(255,150,60,A)',0.22+0.06*Math.sin(t*11));
      if(Math.random()<0.25&&g.parts.length<PC())g.parts.push({x:x+rnd(-6,6),y:y-10,vx:rnd(-10,10),vy:rnd(-40,-22),t:0.7,max:0.7,c:'#ffb040',r:1.6});
    }else if(f.t==='brazier'){
      zone(f,'#7ae8d0',0.24);
      ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(x,y+10,14,5,0,0,TAU);ctx.fill();
      ctx.fillStyle='#2e2e3a';ctx.fillRect(x-9,y-4,18,8);ctx.fillRect(x-12,y-7,24,4);ctx.fillRect(x-8,y+4,3,8);ctx.fillRect(x+5,y+4,3,8);
      ctx.fillStyle='#5a5a70';ctx.fillRect(x-12,y-7,24,1.5);
      const fl=Math.sin(t*13+sd)*1.5;
      ctx.fillStyle='#2a9a8a';ctx.beginPath();ctx.moveTo(x-8,y-6);ctx.quadraticCurveTo(x-5,y-20+fl,x,y-28);ctx.quadraticCurveTo(x+6,y-18-fl,x+8,y-6);ctx.closePath();ctx.fill();
      ctx.fillStyle='#7ae8d0';ctx.beginPath();ctx.moveTo(x-5,y-6);ctx.quadraticCurveTo(x-2,y-15+fl,x,y-20);ctx.quadraticCurveTo(x+4,y-14,x+5,y-6);ctx.closePath();ctx.fill();
      ctx.fillStyle='#e0fff6';ctx.beginPath();ctx.moveTo(x-2,y-6);ctx.quadraticCurveTo(x,y-12+fl,x+2,y-6);ctx.closePath();ctx.fill();
      glow(x,y-12,r*1.1,'rgba(90,230,200,A)',0.2+0.05*Math.sin(t*10));
    }else if(f.t==='stones'||f.t==='circle'){
      const rune=f.t==='stones'?'#8af0ff':'#c490ff',on=f.on;
      ctx.fillStyle=f.t==='stones'?'rgba(20,40,44,0.35)':'rgba(30,16,44,0.4)';ctx.beginPath();ctx.ellipse(x,y,r,r*0.78,0,0,TAU);ctx.fill();
      ctx.strokeStyle=rune;ctx.globalAlpha=(on?0.9:0.35)+0.1*Math.sin(t*3);ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,r*0.9,r*0.7,0,0,TAU);ctx.stroke();
      ctx.setLineDash([3,7]);ctx.lineDashOffset=t*14;ctx.beginPath();ctx.ellipse(x,y,r*0.62,r*0.48,0,0,TAU);ctx.stroke();ctx.setLineDash([]);
      for(let i=0;i<8;i++){const a=i/8*TAU+t*0.25*(f.t==='circle'?1:0);ctx.fillRect(x+Math.cos(a)*r*0.76-1,y+Math.sin(a)*r*0.59-1,3,3);}
      ctx.globalAlpha=1;
      if(f.t==='stones'){for(let i=0;i<6;i++){const a=i/6*TAU+0.3,sx=x+Math.cos(a)*r*0.88,sy=y+Math.sin(a)*r*0.68,h=22+(i%3)*5;
        ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(sx+3,sy+2,8,3,0,0,TAU);ctx.fill();
        ctx.fillStyle='#6c7078';ctx.fillRect(sx-6,sy-h,12,h);ctx.fillStyle='#8c9098';ctx.fillRect(sx-6,sy-h,5,h);ctx.fillStyle='#50545c';ctx.fillRect(sx+3,sy-h,3,h);
        ctx.fillStyle='#7a7e86';ctx.fillRect(sx-5,sy-h-2,10,3);
        if(on){ctx.fillStyle=rune;ctx.globalAlpha=0.6+0.3*Math.sin(t*5+i);ctx.fillRect(sx-1,sy-h*0.6,2,6);ctx.globalAlpha=1;}}}
      else{for(let i=0;i<5;i++){const a=i/5*TAU+t*0.25;ctx.fillStyle=rune;ctx.globalAlpha=0.5+0.3*Math.sin(t*4+i*2);const px=x+Math.cos(a)*r*0.55,py=y+Math.sin(a)*r*0.43;ctx.fillRect(px-1,py-4,3,8);ctx.fillRect(px-4,py-1,8,3);}ctx.globalAlpha=1;}
      if(on)glow(x,y,r,f.t==='stones'?'rgba(120,230,255,A)':'rgba(190,130,255,A)',0.16);
    }else if(f.t==='fairy'){
      ctx.fillStyle='rgba(180,120,200,0.14)';ctx.beginPath();ctx.ellipse(x,y,r,r*0.78,0,0,TAU);ctx.fill();
      ctx.strokeStyle='#e8a8f0';ctx.globalAlpha=0.25+0.15*Math.sin(t*2);ctx.lineWidth=1.5;ctx.setLineDash([2,6]);ctx.beginPath();ctx.ellipse(x,y,r*0.86,r*0.67,0,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
      for(let i=0;i<10;i++){const a=i/10*TAU+0.2,mx=x+Math.cos(a)*r*0.86,my=y+Math.sin(a)*r*0.67;drawPix('shroom',0,mx,my,i%2?15:19,false,false);}
      ctx.fillStyle='#ffe8ff';
      for(let i=0;i<7;i++){const a=t*0.6+i*0.9+sd,d=r*(0.2+0.55*((i*37)%10)/10),fx=x+Math.cos(a)*d,fy=y+Math.sin(a*1.2)*d*0.7-8;ctx.globalAlpha=0.4+0.5*Math.sin(t*5+i*2)**2;ctx.fillRect(Math.round(fx),Math.round(fy),2,2);}
      ctx.globalAlpha=1;if(f.on)glow(x,y,r,'rgba(255,170,240,A)',0.14);
    }else if(f.t==='cursed'){
      ctx.fillStyle='rgba(34,24,50,0.5)';ctx.beginPath();ctx.ellipse(x,y,r,r*0.78,0,0,TAU);ctx.fill();
      ctx.fillStyle='rgba(88,60,120,0.22)';ctx.beginPath();ctx.ellipse(x,y,r*0.7,r*0.55,0,0,TAU);ctx.fill();
      for(let i=0;i<5;i++){const a=t*0.35*(i%2?1:-1)+i*1.3+sd,d=r*0.5;ctx.fillStyle='rgba(150,120,190,0.16)';ctx.beginPath();ctx.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*0.7,r*0.3,r*0.15,a,0,TAU);ctx.fill();}
      drawPix('bones',0,x-r*0.35,y+r*0.2,22,false,false);drawPix('bones',0,x+r*0.4,y-r*0.15,18,true,false);
      zone(f,'#a080d0',0.3);
    }else if(f.t==='grave'){
      const open=f.done;
      ctx.fillStyle=open?'#1a1210':'#4a3a2a';ctx.beginPath();ctx.ellipse(x,y+8,open?22:26,open?10:11,0,0,TAU);ctx.fill();
      if(!open){ctx.fillStyle='#5a4a36';ctx.beginPath();ctx.ellipse(x,y+6,20,8,0,0,TAU);ctx.fill();drawPix('gravestone',0,x,y-6,30,false,false);
        ctx.strokeStyle='#d8c090';ctx.globalAlpha=0.3+0.2*Math.sin(t*3+sd);ctx.lineWidth=1.5;ctx.setLineDash([3,5]);ctx.beginPath();ctx.ellipse(x,y+6,34,16,0,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
      else{ctx.strokeStyle='#6a5a46';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-22,y+8);ctx.lineTo(x-12,y+3);ctx.moveTo(x+22,y+8);ctx.lineTo(x+13,y+14);ctx.stroke();}
    }
    ctx.restore();
  }
}
function drawWorldBg(cam,t){
  const lv=G?G.lv:1,gt=lv===2?getGround2():getGround();
  ctx.imageSmoothingEnabled=false;
  const ok=gt.complete!==false&&(gt.naturalWidth||gt.width);
  if(!ok){ctx.fillStyle=lv===2?'#3f4a44':'#2c5532';ctx.fillRect(cam.x,cam.y,VW,VH);}
  else{
    const x0=Math.floor(cam.x/TILE),y0=Math.floor(cam.y/TILE),x1=Math.floor((cam.x+VW)/TILE),y1=Math.floor((cam.y+VH)/TILE);
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)ctx.drawImage(gt,tx*TILE,ty*TILE,TILE+1,TILE+1);
  }
  ctx.imageSmoothingEnabled=true;
  // low decor drawn flat on the ground (flowers)
  const C=150,cx0=Math.floor((cam.x-40)/C),cy0=Math.floor((cam.y-60)/C),cx1=Math.floor((cam.x+VW+40)/C),cy1=Math.floor((cam.y+VH+40)/C);
  const list=[];
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){
    const h=hash(cx,cy);if(h>0.40)continue;
    if(Math.abs(cx)<1&&Math.abs(cy)<1)continue;
    const t2=hash(cx+9,cy+4),px=cx*C+hash(cx+3,cy+8)*C,py=cy*C+hash(cx+5,cy+2)*C;
    let nm,S,sh;
    if(lv===2){
      if(t2<0.28){nm='deadtree';S=72;sh=1;}
      else if(t2<0.46){nm='gravestone';S=30;sh=0.7;}
      else if(t2<0.60){nm='gravestone2';S=30;sh=0.7;}
      else if(t2<0.70){nm='tombcross';S=34;sh=0.7;}
      else if(t2<0.77){nm='fence';S=50;sh=0.5;}
      else if(t2<0.81){nm='crypt';S=78;sh=1;}
      else if(t2<0.92){nm='bones';S=26;sh=0;}
      else{nm='candles';S=18;sh=0;}
    }
    else if(t2<0.34){nm='tree';S=64;sh=1;}
    else if(t2<0.54){nm='bush';S=34;sh=0.7;}
    else if(t2<0.68){nm='rock';S=32;sh=0.8;}
    else if(t2<0.76){nm='stump';S=28;sh=0.7;}
    else if(t2<0.86){nm='shroom';S=20;sh=0;}
    else{nm='flowers';S=24;sh=0;}
    const s=SPR[nm],hh=(s.h+2)*(S/s.w)/2;
    list.push({y:py+hh*0.9,nm,S,px,py,sh,hh});
  }
  return list;
}
function drawDecor(d){
  let fade=false;
  if(G&&G.p&&(d.nm==='tree'||d.nm==='deadtree'||d.nm==='crypt'||d.nm==='treant')){const p=G.p;if(Math.abs(p.x-d.px)<d.S*0.42&&p.y>d.py-(d.hh||d.S)*0.75&&p.y+16<d.y){fade=true;ctx.globalAlpha=0.42;}}
  drawDecor2(d);if(fade)ctx.globalAlpha=1;
}
function drawDecor2(d){
  if(d.sh){ctx.fillStyle='rgba(4,12,8,0.34)';ctx.beginPath();ctx.ellipse(d.px+d.S*0.06,d.py+d.hh*0.82,d.S*(d.nm==='tree'?0.34:0.42),d.S*(d.nm==='tree'?0.10:0.13),0,0,TAU);ctx.fill();}
  if(d.nm==='tree'||d.nm==='bush'){
    const piv=d.py+d.hh*0.85,sw=Math.sin(menuT*1.25+d.px*0.043+d.py*0.021)*(d.nm==='tree'?0.022:0.03);
    ctx.save();ctx.translate(d.px,piv);ctx.transform(1,0,sw,1,0,0);ctx.translate(-d.px,-piv);drawPix(d.nm,0,d.px,d.py,d.S,false,false);ctx.restore();
  }else{
    drawPix(d.nm,0,d.px,d.py,d.S,false,false);
    if(d.nm==='candles'){const fl=0.14+0.06*Math.sin(menuT*9+d.px*0.3);const o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';glowAt(d.px,d.py-4,26,'255,170,70',fl);ctx.globalCompositeOperation=o;}
  }
}
function drawLightWorld(cam,t){
  // drifting canopy dapple (multiply-ish darkening)
  if(!dapple)dapple=makeDapple();
  const ox=(t*7)%256,oy=(t*3)%256;
  const x0=Math.floor((cam.x-ox)/256),y0=Math.floor((cam.y-oy)/256),x1=Math.floor((cam.x+VW-ox)/256),y1=Math.floor((cam.y+VH-oy)/256);
  ctx.globalAlpha=0.9;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)ctx.drawImage(dapple,tx*256+ox,ty*256+oy);
  ctx.globalAlpha=1;
}

/* cached glow and shadow images: one drawImage instead of building a gradient or path per object every frame */
const GLC=new Map();
function glowImg(rgb){let c=GLC.get(rgb);if(!c){c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba('+rgb+',1)');gr.addColorStop(0.5,'rgba('+rgb+',0.42)');gr.addColorStop(1,'rgba('+rgb+',0)');q.fillStyle=gr;q.fillRect(0,0,64,64);GLC.set(rgb,c);}return c;}
function glowAt(x,y,r,rgb,a){if(a<=0.004)return;const ga=ctx.globalAlpha;ctx.globalAlpha=ga*Math.min(1,a);ctx.drawImage(glowImg(rgb),x-r,y-r,r*2,r*2);ctx.globalAlpha=ga;}
let SHC=null;function shadowImg(){if(!SHC){SHC=document.createElement('canvas');SHC.width=48;SHC.height=16;const q=SHC.getContext('2d');q.fillStyle='rgba(0,0,0,0.3)';q.beginPath();q.ellipse(24,8,24,8,0,0,Math.PI*2);q.fill();}return SHC;}
function shadow(x,y,S,fy){const w=S*0.34,h=S*0.12;ctx.drawImage(shadowImg(),x-w,y+(fy===undefined?S*0.38:fy)-h,w*2,h*2);}

function renderWorld(){
  const g=G,p=g.p,cam=g.cam;
  const shk=save.noshake?0:Math.min(g.shake,12),shA=shk*0.34*(0.55+0.45*Math.min(1,shk/7)),sx=shk>0?Math.sin(menuT*63)*shA:0,sy=shk>0?Math.cos(menuT*51+1)*shA:0;
  ctx.save();
  ctx.scale(Z,Z);
  ctx.translate(-cam.x+sx,-cam.y+sy);
  const decor=drawWorldBg(cam,g.t);
  drawFeats(cam);drawWeb(cam);
  const L=cam.x-50,R=cam.x+VW+50,T=cam.y-50,B=cam.y+VH+50;
  const af=Math.floor(g.t*8)%2;
  // thorn patches
  for(const pa of g.patches){
    const a=Math.min(1,pa.life/0.5);
    if(pa.brew){
      const bc=pa.burn?'#2a0e06':'#3e2c14',hc=pa.burn?'#ff8a2a':'#9be04f';
      ctx.globalAlpha=0.88*a;ctx.fillStyle=bc;ctx.beginPath();ctx.ellipse(pa.x,pa.y,pa.r,pa.r*0.78,0,0,TAU);ctx.fill();
      ctx.globalAlpha=0.8*a;ctx.strokeStyle=hc;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(pa.x,pa.y,pa.r*0.96,pa.r*0.74,0,0,TAU);ctx.stroke();
      ctx.globalAlpha=0.85*a;ctx.fillStyle=hc;
      for(let i=0;i<5;i++){const ph=(g.t*0.9+i*0.37+pa.seed)%1,bx=pa.x+Math.cos(pa.seed+i*1.9)*pa.r*0.6,by=pa.y+Math.sin(pa.seed+i*2.7)*pa.r*0.45-ph*6,bs=1+Math.sin(ph*3.14)*1.8;ctx.fillRect(Math.round(bx),Math.round(by),Math.round(bs),Math.round(bs));}
      ctx.globalAlpha=1;continue;
    }
    ctx.globalAlpha=0.55*a;ctx.fillStyle='#1d4a22';ctx.beginPath();ctx.arc(pa.x,pa.y,pa.r,0,TAU);ctx.fill();
    if(pa.ev){ctx.globalAlpha=0.85*a;for(let i=0;i<6;i++){const ang=pa.seed+i*1.1,rr=pa.r*(0.25+0.5*((i*53)%10)/10);ctx.fillStyle='#e0455a';ctx.fillRect(pa.x+Math.cos(ang)*rr-2,pa.y+Math.sin(ang)*rr-2,4,4);ctx.fillStyle='#ffd34d';ctx.fillRect(pa.x+Math.cos(ang)*rr-1,pa.y+Math.sin(ang)*rr-1,2,2);}}
    ctx.globalAlpha=0.9*a;ctx.strokeStyle=pa.ev?'#8bdf5a':'#6bbf4a';ctx.lineWidth=pa.ev?3:2;
    for(let i=0;i<10;i++){
      const ang=pa.seed+i*0.63,rr=pa.r*(0.3+0.6*((i*37)%10)/10),bx=pa.x+Math.cos(ang)*rr,by=pa.y+Math.sin(ang)*rr;
      ctx.beginPath();ctx.moveTo(bx-3,by+3);ctx.lineTo(bx,by-5);ctx.lineTo(bx+3,by+3);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  // lobbed flasks
  for(const l of g.lobs){
    if(l.age<0)continue;
    const u=clamp(l.age/l.dur,0,1),x=l.sx+(l.tx-l.sx)*u,y=l.sy+(l.ty-l.sy)*u,z=Math.sin(u*Math.PI)*l.h;
    ctx.fillStyle='rgba(0,0,0,'+(0.28-0.12*Math.sin(u*Math.PI))+')';ctx.beginPath();ctx.ellipse(x,y+4,6-2*Math.sin(u*Math.PI),2.5,0,0,TAU);ctx.fill();
    ctx.save();ctx.translate(x,y-z);ctx.rotate(l.spin+u*9);drawPix(l.s.burn?'ic_tarpit':'ic_flask',0,0,0,l.s.burn?20:16,false,false);ctx.restore();
  }
  // cursed shrine
  if(g.shrine){
    const sh=g.shrine;
    if(sh.x>L-30&&sh.x<R+30&&sh.y>T-40&&sh.y<B+30){
      const on=sh.st===1,pu=0.5+0.5*Math.sin(g.t*(on?7:3)),cr=on?'255,70,110':'190,110',cc=on?'255,70,110':'190,120,255';
      shadow(sh.x,sh.y+4,16,6);
      const gl=ctx.createRadialGradient(sh.x,sh.y-12,2,sh.x,sh.y-12,on?60:38);gl.addColorStop(0,'rgba('+cc+','+(0.35+0.2*pu)+')');gl.addColorStop(1,'rgba('+cc+',0)');ctx.fillStyle=gl;ctx.fillRect(sh.x-64,sh.y-76,128,128);
      ctx.save();ctx.translate(sh.x,sh.y);ctx.scale(1.45,1.45);ctx.translate(-sh.x,-sh.y);
      ctx.fillStyle='#14101c';ctx.fillRect(Math.round(sh.x-10),Math.round(sh.y-2),20,6);
      ctx.fillStyle='#2a2238';ctx.fillRect(Math.round(sh.x-8),Math.round(sh.y-6),16,6);
      ctx.fillStyle='#14101c';ctx.fillRect(Math.round(sh.x-6),Math.round(sh.y-30),12,26);
      ctx.fillStyle='#3a2f4e';ctx.fillRect(Math.round(sh.x-5),Math.round(sh.y-29),10,24);ctx.fillStyle='#4c4066';ctx.fillRect(Math.round(sh.x-5),Math.round(sh.y-29),3,24);
      ctx.fillStyle='rgb('+cc+')';ctx.globalAlpha=0.6+0.4*pu;ctx.fillRect(Math.round(sh.x-1),Math.round(sh.y-26),2,10);ctx.fillRect(Math.round(sh.x-3),Math.round(sh.y-22),6,2);ctx.globalAlpha=1;
      for(let i=0;i<4;i++){const ph=(g.t*0.6+i*0.25)%1;ctx.fillStyle='rgba('+cc+','+(1-ph)+')';ctx.fillRect(Math.round(sh.x+Math.sin(i*2.3+g.t)*9),Math.round(sh.y-30-ph*22),2,2);}
      ctx.restore();
      if(on){ctx.strokeStyle='rgba(255,70,110,'+(0.25+0.2*pu)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(sh.x,sh.y-4,60+6*pu,0,TAU);ctx.stroke();}
    }
  }
  // gems and items
  for(const m of g.gems){
    if(m.x<L||m.x>R||m.y<T||m.y>B)continue;
    const z=m.z||0,gy=m.y-z,sc=1+0.35*(z/16);
    if(z>0.5){ctx.fillStyle='rgba(0,0,0,0.25)';ctx.beginPath();ctx.ellipse(m.x,m.y+3,3.5,1.5,0,0,TAU);ctx.fill();}
    if(m.t===0){
      const c=m.v>=30?'#ffd34d':m.v>=3?'#e07aff':'#5ee0ff';
      ctx.save();ctx.translate(m.x,gy);ctx.scale(sc,sc);
      ctx.fillStyle=c;ctx.globalAlpha=0.16+0.06*Math.sin(g.t*6+m.x);ctx.beginPath();ctx.arc(0,0,8,0,TAU);ctx.fill();ctx.globalAlpha=1;
      ctx.fillStyle=c;ctx.fillRect(-1,-4,2,8);ctx.fillRect(-3,-2,6,4);ctx.fillRect(-2,-3,4,6);
      ctx.fillStyle='rgba(255,255,255,0.85)';ctx.fillRect(-1,-2,1,2);
      if(z>1){ctx.fillStyle='rgba(255,255,255,0.9)';ctx.fillRect(-0.5,-7,1,3);ctx.fillRect(-0.5,4,1,3);ctx.fillRect(-7,-0.5,3,1);ctx.fillRect(4,-0.5,3,1);}
      ctx.restore();
    }else if(m.t===1)drawPix('coin',af,m.x,gy,10*sc,false,false);
    else if(m.t===2)drawPix('meat',0,m.x,gy,13*sc,false,false);
    else if(m.t>=4){
      const pk=PICKS[m.t],bob=Math.sin(g.t*4+m.x)*1.5;
      ctx.fillStyle=pk.col;ctx.globalAlpha=0.2+0.1*Math.sin(g.t*5+m.x);ctx.beginPath();ctx.arc(m.x,gy+bob,11*sc,0,TAU);ctx.fill();ctx.globalAlpha=1;
      shadow(m.x,m.y,14,5);drawPix(pk.ic,0,m.x,gy+bob,15*sc,false,false);
    }
    else{shadow(m.x,m.y,22);drawPix('chest',0,m.x,m.y,24,false,false);}
  }
  // enemy projectiles
  for(const q of g.eproj){
    if(!q.web){ctx.globalAlpha=0.5+0.2*Math.sin(g.t*14+q.x);ctx.fillStyle='#ff4a2a';ctx.beginPath();ctx.arc(q.x,q.y,q.r+4,0,TAU);ctx.fill();ctx.globalAlpha=0.9;ctx.fillStyle='#fff0c0';ctx.beginPath();ctx.arc(q.x,q.y,q.r*0.8,0,TAU);ctx.fill();ctx.globalAlpha=1;}
    if(q.web){ctx.fillStyle='rgba(235,235,245,0.9)';ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.fill();ctx.strokeStyle='#9a9ab0';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(q.x-q.r,q.y);ctx.lineTo(q.x+q.r,q.y);ctx.moveTo(q.x,q.y-q.r);ctx.lineTo(q.x,q.y+q.r);ctx.stroke();}
    else if(q.col==='#8ee8ff'||q.col==='#ff6a6a'){ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(q.x-1,q.y-1,2,2);}
    else{ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.ang);ctx.fillStyle='#e8dcc0';ctx.fillRect(-6,-1,10,2);ctx.fillStyle=q.col;ctx.fillRect(4,-2,3,4);ctx.restore();}
  }
  {
    const sw=g.weapons.spore;
    if(sw&&sw.r){
      const ev=sw.stage>0,R2=sw.r;
      const sg=ctx.createRadialGradient(p.x,p.y,R2*0.2,p.x,p.y,R2);
      sg.addColorStop(0,ev?'rgba(240,120,200,0.14)':'rgba(110,200,80,0.14)');sg.addColorStop(0.8,ev?'rgba(220,100,190,0.22)':'rgba(110,200,80,0.24)');sg.addColorStop(1,'rgba(110,200,80,0)');
      ctx.fillStyle=sg;ctx.beginPath();ctx.arc(p.x,p.y,R2,0,TAU);ctx.fill();
      for(let i=0;i<9;i++){
        const a=g.t*(0.5+i*0.07)+i*2.3,rr3=R2*(0.35+0.5*((i*37)%10)/10),px3=p.x+Math.cos(a)*rr3,py3=p.y+Math.sin(a)*rr3*0.85,sz=R2*(0.16+0.06*Math.sin(g.t*2+i));
        ctx.fillStyle=ev?(i%3?'rgba(255,170,225,0.22)':'rgba(255,230,120,0.25)'):(i%3?'rgba(150,230,110,0.2)':'rgba(220,120,200,0.2)');
        ctx.beginPath();ctx.arc(px3,py3,sz,0,TAU);ctx.fill();
      }
    }
  }
  if(g.hazards)for(const h of g.hazards){
    if(h.x<L-80||h.x>R+80||h.y<T-80||h.y>B+80)continue;
    const f=Math.min(1,h.life/1.2),pu=0.5+0.5*Math.sin(g.t*3+h.x);
    ctx.globalAlpha=(0.22+0.08*pu)*f;ctx.fillStyle='#4a8a1a';ctx.beginPath();ctx.ellipse(h.x,h.y,h.r,h.r*0.62,0,0,TAU);ctx.fill();
    ctx.globalAlpha=(0.5+0.2*pu)*f;ctx.strokeStyle='#9aff3a';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(h.x,h.y,h.r*0.97,h.r*0.6,0,0,TAU);ctx.stroke();
    if(!LOWFX()){ctx.globalAlpha=0.5*f;ctx.fillStyle='#c8ff7a';for(let i=0;i<4;i++){const ph=(g.t*0.5+i*0.25+h.x*0.01)%1;ctx.fillRect(Math.round(h.x+Math.sin(i*2.1+h.y)*h.r*0.6),Math.round(h.y-ph*18),2,2);}}
    ctx.globalAlpha=1;
  }
  for(const s of g.summons){
    const k=1-s.t/s.max,pul=0.5+0.5*Math.sin(g.t*14),dr=!!s.drain;
    if(s.line){
      ctx.save();ctx.lineCap='round';
      if(s.src&&!s.src.dead&&!LOWFX()){const o2=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';glowAt(s.src.x,s.src.y-s.src.S*0.2,s.src.S*(0.55+0.5*k),'255,200,110',0.12+0.3*k);ctx.globalCompositeOperation=o2;}
      for(const of of(s.offs||[0])){const ang=s.ang+of,ex=s.x+Math.cos(ang)*(s.len||420),ey=s.y+Math.sin(ang)*(s.len||420);
        const lk=s.t<0.22;ctx.globalAlpha=0.14+0.2*k;ctx.strokeStyle=lk?'#ffffff':'#ffb04a';ctx.lineWidth=2+5*k+(lk?2:0);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();
        ctx.globalAlpha=0.55+0.4*pul;ctx.strokeStyle='#ffe6b0';ctx.lineWidth=1.5;ctx.setLineDash([8,6]);ctx.lineDashOffset=-g.t*60;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);}
      ctx.restore();continue;
    }
    if(s.q!==2&&s.t<0.42&&!s.q&&!s.drain&&s.r>0){const bk=1-s.t/0.42;ctx.save();ctx.globalAlpha=0.35*bk;ctx.fillStyle=s.col||'#c9a0ff';const bw=Math.max(3,s.r*0.28*bk);ctx.fillRect(Math.round(s.x-bw/2),Math.round(s.y-150*bk),Math.round(bw),Math.round(150*bk));ctx.restore();}
    ctx.save();
    ctx.globalAlpha=0.16+0.14*k;ctx.fillStyle=dr?'#2a7aa8':(s.col||'#7a4aaa');ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();
    ctx.globalAlpha=0.55+0.4*pul;ctx.strokeStyle=s.t<0.18&&!s.q?'#ffffff':dr?'#8ee8ff':(s.col||'#c9a0ff');ctx.lineWidth=s.t<0.18&&!s.q?3.5:2.5;ctx.setLineDash([8,6]);ctx.lineDashOffset=-g.t*30;ctx.beginPath();ctx.arc(s.x,s.y,s.r*(1-0.1*k),0,TAU);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=0.5+0.4*k;ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,s.r*k,0,TAU);ctx.stroke();
    if(s.net){ctx.globalAlpha=0.5+0.4*pul;ctx.strokeStyle='#f0e8c8';ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(s.x-s.r*0.35,s.y);ctx.lineTo(s.x+s.r*0.35,s.y);ctx.moveTo(s.x,s.y-s.r*0.35);ctx.lineTo(s.x,s.y+s.r*0.35);ctx.stroke();ctx.restore();continue;}
    const n=dr?5:7;for(let i=0;i<n;i++){const a=i/n*TAU+g.t*0.8,px=s.x+Math.cos(a)*s.r*0.62,py=s.y+Math.sin(a)*s.r*0.62;ctx.globalAlpha=0.5+0.4*k;ctx.fillStyle=dr?'#cfeeff':'#e6d4ff';ctx.fillRect(px-1.5,py-5,3,10);ctx.fillRect(px-5,py-1.5,10,3);}
    ctx.restore();
  }
  if(g.snares)for(const t of g.snares){
    if(t.x<L-20||t.x>R+20||t.y<T-20||t.y>B+20)continue;
    const armed=t.arm<=0&&t.cool<=0,fa=t.life<1.2?0.4+0.6*Math.sin(g.t*20)*0.5+0.3:1;
    ctx.globalAlpha=(armed?1:0.55)*Math.min(1,fa);
    ctx.fillStyle='#14161c';ctx.beginPath();ctx.ellipse(t.x,t.y,12,6.4,0,0,TAU);ctx.fill();
    ctx.fillStyle=t.evo?'#c8a23a':'#8a94a6';ctx.beginPath();ctx.ellipse(t.x,t.y-1,10,5,0,0,TAU);ctx.fill();
    ctx.fillStyle='#e8eef8';for(let i=0;i<7;i++){ctx.fillRect(t.x-8+i*2.6,t.y-4.2+(i%2)*1.6,1.4,2.2);}
    if(armed){ctx.globalAlpha=0.18+0.1*Math.sin(g.t*6);ctx.strokeStyle=t.evo?'#ffd34d':'#d4dcf0';ctx.lineWidth=1;ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,TAU);ctx.stroke();}
    ctx.globalAlpha=1;
  }
  if(g.revs)for(const r of g.revs){const f=1-r.t/2.2;ctx.globalAlpha=0.5+0.4*f;ctx.fillStyle='#d8d0b0';for(let i=0;i<5;i++){ctx.fillRect(Math.round(r.x-7+i*3.4),Math.round(r.y-2+((i*7)%3)-f*(i%2?4:2)),3,2);}ctx.fillStyle='#e4dcc0';ctx.fillRect(Math.round(r.x-2),Math.round(r.y-4-f*3),4,4);ctx.globalAlpha=1;}
  if(g.traps)for(const tr of g.traps){
    const a=tr.t<2?tr.t/2:1,ar=tr.arm<=0;ctx.globalAlpha=a*(ar?1:0.55);
    ctx.fillStyle='#2a2e36';ctx.beginPath();ctx.ellipse(tr.x,tr.y,11,6,0,0,TAU);ctx.fill();
    ctx.fillStyle=ar?'#9aa0ac':'#6a707c';ctx.beginPath();ctx.ellipse(tr.x,tr.y-1,9,4.6,0,0,TAU);ctx.fill();
    ctx.fillStyle='#e8e8f0';for(let i=0;i<6;i++){const ax=tr.x-7+i*2.8;ctx.fillRect(ax,tr.y-3.4+(i%2)*1.4,1.4,2);}
    ctx.globalAlpha=1;
  }
  // y-sorted drawables: decor, enemies, player
  const draws=[];
  ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();
  for(const e of g.enemies){if(e.x<L||e.x>R||e.y<T||e.y>B)continue;const sp=SPR[e.spr],pu=e.S/sp.w,S2=Math.min(e.S,sp.h*pu*1.3),sy=e.y+(sp.h/2-1)*pu+1;ctx.moveTo(e.x+S2*0.34,sy);ctx.ellipse(e.x,sy,S2*0.34,S2*0.12,0,0,TAU);}
  ctx.fill();
  for(const e of g.enemies)if(e.hunt&&!e.dead&&e.x>L-300&&e.x<R+300&&e.y>T-300&&e.y<B+300)drawHuntGround(e);
  for(const d of decor){if(d.nm==='flowers'||d.nm==='shroom'||d.nm==='bones'||d.nm==='candles')drawDecor(d);else draws.push({y:d.y,f:()=>drawDecor(d)});}
  for(const e of g.enemies){if(e.x<L||e.x>R||e.y<T||e.y>B)continue;draws.push({y:e.y+e.S*0.3,f:()=>drawEnemy(e)});}
  draws.push({y:p.y+16,f:()=>drawPlayer()});
  draws.sort((a,b)=>a.y-b.y);
  for(const d of draws)d.f();
  function drawHuntGround(e){
    const c=hc(e),rgb=hrgb(e),pul=0.5+0.5*Math.sin(g.t*5+e.ph);
    // aura pooled under its feet
    const cl=1-0.75*(e.cloak||0);
    ctx.globalAlpha=(0.35+0.2*pul)*cl;ctx.fillStyle='#14040c';ctx.beginPath();ctx.ellipse(e.x,e.y+e.S*0.36,e.S*0.5,e.S*0.17,0,0,TAU);ctx.fill();
    ctx.globalAlpha=cl;{const o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';glowAt(e.x,e.y+e.S*0.3,e.S*0.75,rgb,0.28+0.14*pul);ctx.globalCompositeOperation=o;}
    ctx.globalAlpha=(0.5+0.3*pul)*cl;ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(e.x,e.y+e.S*0.36,e.S*(0.42+0.05*pul),e.S*(0.14+0.017*pul),0,0,TAU);ctx.stroke();
    ctx.globalAlpha=1;
    const ca=Math.cos(e.ang||0),sa=Math.sin(e.ang||0);
    if(e.k==='nightstalker'&&e.st==='aim'){
      const lock=e.stT<=0.3,k=1-clamp(e.stT/0.62,0,1),len=e.len||300;
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);ctx.lineCap='round';
      ctx.globalAlpha=0.18+0.25*k;ctx.strokeStyle='#ff2a4a';ctx.lineWidth=18+10*k;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();
      ctx.globalAlpha=lock?0.95:0.5+0.4*pul;ctx.strokeStyle=lock?'#fff0f2':'#ff8a9a';ctx.lineWidth=lock?2.5:1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();
      ctx.fillStyle=lock?'#ffffff':'#ff5a6a';for(let i=0;i<4;i++){const u=((g.t*2.2+i/4)%1)*len;ctx.globalAlpha=0.7;ctx.beginPath();ctx.moveTo(u+7,0);ctx.lineTo(u-3,-6);ctx.lineTo(u-3,6);ctx.closePath();ctx.fill();}
      ctx.restore();ctx.globalAlpha=1;
    }
    if(e.k==='iron_revenant'&&e.st==='brace'){
      const k=1-clamp(e.stT/0.92,0,1),lock=e.stT<=0.36,wd=e.r*2.4,len=440;
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);
      ctx.globalAlpha=0.16+0.22*k;ctx.fillStyle='#8a2aff';ctx.fillRect(0,-wd/2,len,wd);
      ctx.globalAlpha=0.35+0.3*k;ctx.fillStyle='#c46aff';ctx.fillRect(0,-wd/2,len*k,wd);
      ctx.globalAlpha=lock?0.95:0.6;ctx.strokeStyle=lock?'#f0d0ff':'#c46aff';ctx.lineWidth=2;ctx.setLineDash([10,7]);ctx.lineDashOffset=-g.t*80;
      ctx.beginPath();ctx.moveTo(0,-wd/2);ctx.lineTo(len,-wd/2);ctx.moveTo(0,wd/2);ctx.lineTo(len,wd/2);ctx.stroke();ctx.setLineDash([]);
      ctx.restore();ctx.globalAlpha=1;
    }
    if(e.k==='iron_revenant'&&e.st==='cleave'){
      const k=1-clamp(e.stT/0.68,0,1),lock=e.stT<=0.22,R0=128;
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.ang);
      ctx.globalAlpha=0.15+0.2*k;ctx.fillStyle='#c46aff';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R0,-1.15,1.15);ctx.closePath();ctx.fill();
      ctx.globalAlpha=0.35+0.35*k;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R0*k,-1.15,1.15);ctx.closePath();ctx.fill();
      ctx.globalAlpha=lock?0.95:0.6;ctx.strokeStyle=lock?'#f0d0ff':'#c46aff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R0,-1.15,1.15);ctx.stroke();
      ctx.restore();ctx.globalAlpha=1;
    }
    if(e.k==='blood_witch'&&e.st==='cast'){
      const k=1-clamp(e.stT/0.6,0,1);
      {const o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';glowAt(e.x,e.y-14,18+20*k,'255,40,60',0.5+0.4*k);ctx.globalCompositeOperation=o;}
      ctx.globalAlpha=0.6*k;ctx.strokeStyle='#ff3a5a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y-14,30*(1-k)+8,0,TAU);ctx.stroke();ctx.globalAlpha=1;
    }
  }
  function drawEnemy(e){
    const bob=Math.sin(g.t*10+e.ph)*1.2;
    const fr=Math.floor(g.t*8+e.ph)%4;
    const ak=e.boss?1:clamp((e.age||0)/0.35,0,1),sc=e.boss?1:0.6+0.4*easeOutBack(ak);
    if(ak<1)ctx.globalAlpha=ak;
    if(e.phz>0)ctx.globalAlpha=Math.min(ctx.globalAlpha,0.4);
    if(e.hunt){
      for(const q of e.trail){ctx.globalAlpha=q.t/0.28*0.5;drawPix(e.spr,fr,q.x,q.y,e.S,q.f<0,hc(e));}
      const cl=e.cloak||0,ex=e.exposed>0;
      ctx.globalAlpha=(1-0.8*cl)*(0.45+0.35*Math.sin(g.t*7+e.ph))*ak;drawPix(e.spr,fr,e.x,e.y+bob,e.S*1.14,e.face<0,ex?'#ffffff':hc(e));
      ctx.globalAlpha=Math.max(0.12,1-0.86*cl+(cl>0.5?0.06*Math.sin(g.t*23+e.ph):0))*ak;
      drawPix(e.spr,fr,e.x,e.y+bob,e.S,e.face<0,false);
      if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash/0.08)*0.8*ak*(1-0.8*cl);drawPix(e.spr,fr,e.x,e.y+bob,e.S,e.face<0,true);}
      if(ex&&Math.floor(g.t*10)%2===0){ctx.globalAlpha=0.9;ctx.fillStyle='#fff3c4';for(let i=0;i<3;i++){const a=g.t*5+i*2.1;ctx.fillRect(Math.round(e.x+Math.cos(a)*12-1),Math.round(e.y-e.S*0.55+Math.sin(a)*3-1),2,2);}}
      ctx.globalAlpha=(1-0.85*cl)*ak;
      const w=Math.round(e.S*0.9),bx=Math.round(e.x-w/2),by=Math.round(e.y-e.S*0.62-4);
      ctx.fillStyle='#0a0608';ctx.fillRect(bx-1,by-1,w+2,5);ctx.fillStyle='#3a0a16';ctx.fillRect(bx,by,w,3);
      ctx.fillStyle=hc(e);ctx.fillRect(bx,by,Math.round(w*clamp(e.hp/e.maxHp,0,1)),3);
      ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(bx,by,Math.round(w*clamp(e.hp/e.maxHp,0,1)),1);
      ctx.font='7px '+FU;ctx.textAlign='center';ctx.textBaseline='bottom';const nm=ETYPES[e.k].name.toUpperCase();
      ctx.fillStyle='rgba(0,0,0,0.85)';ctx.fillText(nm,e.x+0.7,by-1.3);ctx.fillStyle=e.rage?'#ffb0bc':'#f4e6ea';ctx.fillText(nm,e.x,by-2);
      ctx.globalAlpha=1;return;
    }
    if(e.ward>0||e.gd>0){ctx.globalAlpha=0.55*Math.min(1,e.ward>0?e.ward:e.gd);ctx.strokeStyle=e.ward>0?'#c06aff':'#9ab8ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x,e.y+e.S*0.18,e.S*0.42,e.S*0.2,0,0,TAU);ctx.stroke();ctx.globalAlpha=ak<1?ak:1;}
    if(e.el||e.p2||e.bl){ctx.globalAlpha=(e.bl&&!e.el?0.4:0.55+0.3*Math.sin(g.t*6+e.ph))*ak;drawPix(e.spr,fr,e.x,e.y+bob+(1-sc)*e.S*0.25,e.S*sc*1.2,e.face<0,e.el?e.elc:e.bl?'#9aff6a':'#ff3a2a');ctx.globalAlpha=ak<1?ak:1;}
    const hs=(!e.boss&&e.flash>0)?clamp(e.flash/0.08,0,1):0;
    if(hs>0){const fy2=e.y+e.S*0.4;ctx.save();ctx.translate(e.x,fy2);ctx.scale(1+0.16*hs,1-0.14*hs);ctx.translate(-e.x,-fy2);}
    drawPix(e.spr,fr,e.x,e.y+bob+(1-sc)*e.S*0.25,e.S*sc,e.face<0,false);
    if(e.flash>0){ctx.globalAlpha=Math.min(1,e.flash/0.08)*0.8*ak;drawPix(e.spr,fr,e.x,e.y+bob+(1-sc)*e.S*0.25,e.S*sc,e.face<0,true);}
    if(hs>0)ctx.restore();
    ctx.globalAlpha=1;
    if(e.el){
      const w=e.r*2.2,by=e.y-e.S*0.5-6;
      ctx.fillStyle='#000';ctx.fillRect(e.x-w/2-1,by-1,w+2,5);ctx.fillStyle=e.elc;ctx.fillRect(e.x-w/2,by,w*clamp(e.hp/e.maxHp,0,1),3);
    }
    if(!e.boss&&!e.el&&(e.sz||1)>=1.3&&e.hp<e.maxHp){
      const w=Math.round(e.r*2),bx=Math.round(e.x-w/2),by=Math.round(e.y-e.S*0.5-6);ctx.fillStyle='#0a0608';ctx.fillRect(bx-1,by-1,w+2,5);
      ctx.fillStyle='#c8302a';ctx.fillRect(bx,by,Math.round(w*Math.max(0,e.hp/e.maxHp)),3);
    }
    if(e.boss&&e.pst===1&&(e.k==='boar_king'||e.k==='hound_master'||e.k==='grave_knight')){
      const k=1-clamp(e.pt/(e.pt0||0.7),0,1),lock=e.pt<=0.2,wd=e.r*2,len=e.dlen||200,pul=0.5+0.5*Math.sin(g.t*14);
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.dy,e.dx));
      ctx.globalAlpha=0.14+0.2*k;ctx.fillStyle='#ff2a2a';ctx.fillRect(0,-wd/2,len,wd);
      ctx.globalAlpha=0.3+0.35*k;ctx.fillRect(0,-wd/2,len*k,wd);
      ctx.globalAlpha=lock?1:0.55+0.3*pul;ctx.strokeStyle=lock?'#ffffff':'#ff7a6a';ctx.lineWidth=lock?3:2;ctx.setLineDash(lock?[]:[10,7]);ctx.lineDashOffset=-g.t*70;
      ctx.beginPath();ctx.moveTo(0,-wd/2);ctx.lineTo(len,-wd/2);ctx.moveTo(0,wd/2);ctx.lineTo(len,wd/2);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=lock?'#fff':'#ff9a8a';for(let i=0;i<3;i++){const u=((g.t*1.8+i/3)%1)*len;ctx.globalAlpha=0.65;ctx.beginPath();ctx.moveTo(u+8,0);ctx.lineTo(u-4,-wd*0.32);ctx.lineTo(u-4,wd*0.32);ctx.closePath();ctx.fill();}
      ctx.restore();ctx.globalAlpha=1;
    }
    if(!e.boss&&e.cs===1&&e.cx!==undefined){ctx.strokeStyle='rgba(255,70,50,'+(0.4+0.3*Math.sin(g.t*34))+')';ctx.lineWidth=e.r*1.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+e.cx*130,e.y+e.cy*130);ctx.stroke();ctx.lineCap='butt';}
    if(!e.boss&&e.pz>0.3){ctx.fillStyle='#ff5a3a';ctx.fillRect(Math.round(e.x-1),Math.round(e.y-e.S*0.62-7),3,6);ctx.fillRect(Math.round(e.x-1),Math.round(e.y-e.S*0.62+1),3,3);}
  }
  // wisps
  const ww=g.weapons.wisp;
  if(ww&&ww.n)for(let i=0;i<ww.n;i++){
    const b=wispPos(ww,i);
    // friendly wisps: warm star-orbs with a short trail, nothing like the enemy spirit
    const ev=ww.stage>0,R0=ev?7.5:6,c1=ev?'#ffd34d':'#b8ffcf',c2=ev?'#fff6c8':'#ffffff',gl=ev?'255,200,80':'140,255,190';
    glowAt(b.x,b.y,R0*3.4,gl.replace(/\s/g,''),0.75);
    for(let k=1;k<=4;k++){const a2=ww.a+i*TAU/ww.n-k*0.11*Math.sign(ww.spd||1),tx=G.p.x+Math.cos(a2)*ww.rad,ty=G.p.y+Math.sin(a2)*ww.rad,ts=Math.max(1,Math.round(R0*(1-k*0.2)));ctx.globalAlpha=0.6-k*0.13;ctx.fillStyle=c1;ctx.fillRect(Math.round(tx-ts/2),Math.round(ty-ts/2),ts,ts);}
    ctx.globalAlpha=1;const r1=Math.round(R0);
    ctx.fillStyle=c1;ctx.fillRect(Math.round(b.x-r1),Math.round(b.y-1),r1*2,3);ctx.fillRect(Math.round(b.x-1),Math.round(b.y-r1),3,r1*2);
    ctx.fillRect(Math.round(b.x-r1*0.6),Math.round(b.y-r1*0.6),Math.round(r1*1.2),Math.round(r1*1.2));
    ctx.fillStyle=c2;ctx.fillRect(Math.round(b.x-1),Math.round(b.y-1),3,3);
  }
  function drawPlayer(){
    shadow(p.x,p.y,34,16);
    if(g.dying||g.fallen){
      const k=easeOutCubic(clamp((g.dying||9)/0.75,0,1)),fx=p.face<0?1:-1,fy=p.y+17;
      ctx.save();ctx.translate(p.x,fy);ctx.rotate(fx*k*Math.PI*0.48);
      drawPix('huntress',5,0,-28,44,p.face<0,false);
      const wf=clamp(1-(g.dying||9)/0.25,0,1);if(wf>0){ctx.globalAlpha=wf;drawPix('huntress',5,0,-28,44,p.face<0,true);}
      if(g.fallen||g.dying>1){ctx.globalAlpha=clamp(((g.dying||2)-1)/0.6,0,0.45);drawPix('huntress',5,0,-28,44,p.face<0,'#0a0612');}
      ctx.restore();ctx.globalAlpha=1;return;
    }
    if(p.healT>0){const ha=Math.min(1,p.healT/0.3),o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';glowAt(p.x,p.y-2,40,'70,255,130',0.6*ha*(0.82+0.18*Math.sin(g.t*7)));ctx.globalCompositeOperation=o;ctx.globalAlpha=0.55*ha;ctx.strokeStyle='#8dffb0';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y+14,15+2*Math.sin(g.t*6),5.5,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
    {
      const sd=g.t-(p.shAt||-9),pf=g.hurtT>0.2?5:sd<Math.min(0.2,0.35*(p.bowCd||0.8))?7:g.t-(p.drawT||-9)<0.1?6:p.moving?8+Math.floor(g.t*11)%6:[0,4,14,4,0,4,15,4][Math.floor(g.t*2.4)%8];
      const bob=p.moving?0:Math.sin(g.t*2.4)*0.4;
      __pf=pf;const ht=g.hurtT||0,sq=ht>0.3?1+(ht-0.3)*1.2:1,fy=p.y+17;
      ctx.save();ctx.translate(p.x,fy);ctx.scale(sq,2-sq);ctx.translate(-p.x,-fy);
      if(p.inv>0&&p.inv<3&&ht<=0.2)ctx.globalAlpha=0.62+0.38*(0.5+0.5*Math.sin(g.t*26));
      drawPix('huntress',pf,p.x,p.y-11+bob,44,p.face<0,false);
      if(p.healT>0&&ht<=0.1){ctx.globalAlpha=0.2*Math.min(1,p.healT/0.3)*(0.7+0.3*Math.sin(g.t*7));drawPix('huntress',pf,p.x,p.y-11+bob,44,p.face<0,'#7dffa8');ctx.globalAlpha=1;}
      if(ht>0.3){ctx.globalAlpha=1;drawPix('huntress',pf,p.x,p.y-11+bob,44,p.face<0,true);}
      else if(ht>0.1){ctx.globalAlpha=(ht-0.1)/0.2*0.7;drawPix('huntress',pf,p.x,p.y-11+bob,44,p.face<0,'#ff3a3a');}
      ctx.restore();ctx.globalAlpha=1;
    }
    if(p.shield>0&&(p.shield>1.6||Math.floor(g.t*10)%2===0)){const sr=24+Math.sin(g.t*6)*1.5;ctx.fillStyle='rgba(127,200,255,0.16)';ctx.beginPath();ctx.arc(p.x,p.y-4,sr,0,TAU);ctx.fill();ctx.strokeStyle='rgba(170,225,255,0.85)';ctx.lineWidth=2;ctx.stroke();}
    if(p.haste>0&&Math.random()<0.4&&g.parts.length<PC())g.parts.push({x:p.x+rnd(-8,8),y:p.y+rnd(2,14),vx:-p.face*30,vy:rnd(-10,0),t:0.3,max:0.3,c:'#7dffa8',r:2});
    ctx.fillStyle='#000';ctx.fillRect(p.x-15,p.y+22,30,4);
    ctx.fillStyle=p.hp/p.maxHp>0.3?'#4dd24d':'#ff4444';ctx.fillRect(p.x-14,p.y+23,28*clamp(p.hp/p.maxHp,0,1),2);
  }
  // projectiles
  for(const pr of g.proj){
    if(pr.k==='arrow'){
      ctx.save();ctx.translate(pr.x,pr.y);ctx.rotate(pr.ang);
      const tr=pr.tr||0;
      if(pr.sk==='spear'){
        const L=tr===3?44:30,sh=['#9a6a3a','#7a4a22','#3a2a1e','#d8b060'][tr],hd=['#e8c890','#9aa4b4','#e8eef6','#ffffff'][tr];
        if(tr===3){ctx.fillStyle='rgba(127,224,255,0.25)';ctx.fillRect(-L-14,-3,L+14,6);}
        ctx.fillStyle=sh;ctx.fillRect(-L+8,-1.5,L,3);ctx.fillStyle='rgba(255,255,255,0.25)';ctx.fillRect(-L+8,-1.5,L,1);
        if(tr===2||tr===3){ctx.fillStyle='#ffd34d';ctx.fillRect(4,-2,3,4);}
        if(tr===2){ctx.fillStyle='#c03a30';ctx.fillRect(2,1,3,5);}
        const hl=tr===0?6:tr===3?13:9,hw=tr===0?2.5:tr===3?5:4;
        ctx.fillStyle=hd;ctx.beginPath();ctx.moveTo(8,-hw);ctx.lineTo(8+hl,0);ctx.lineTo(8,hw);ctx.closePath();ctx.fill();
        ctx.fillStyle='rgba(0,0,0,0.25)';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(8+hl,0);ctx.lineTo(8,hw);ctx.closePath();ctx.fill();
        ctx.restore();continue;
      }
      if(pr.sk==='knife'){
        const bl=['#a89078','#dfe6ee','#4a5060','#e8f6ff'][tr],hn=['#5a3a1e','#5a3a1e','#20222a','#ffd34d'][tr];
        if(tr>=2){ctx.fillStyle=tr===3?'rgba(127,224,255,0.3)':'rgba(140,60,180,0.3)';ctx.fillRect(-16,-1.5,12,3);}
        ctx.fillStyle=hn;ctx.fillRect(-6,-1.5,5,3);ctx.fillStyle=tr>=2?'#ffd34d':'#8a6a4a';ctx.fillRect(-1,-3,2,6);
        ctx.fillStyle=bl;ctx.beginPath();ctx.moveTo(1,-2.2);ctx.lineTo(9,0);ctx.lineTo(1,2.2);ctx.closePath();ctx.fill();
        ctx.restore();continue;
      }
      if(pr.sk==='stone'){
        ctx.rotate(-pr.ang);pr.spin=(pr.spin||0)+0.3;
        const r=pr.r*0.9,c1=['#8a8a94','#9a9aa8','#4a4e5a','#5a4a4a'][tr],c2=['#c8c8d0','#e0e0e8','#9aa4b4','#ffb040'][tr];
        if(tr===3){ctx.fillStyle='rgba(255,140,50,0.3)';ctx.beginPath();ctx.arc(-pr.vx*0.03,-pr.vy*0.03,r*1.9,0,TAU);ctx.fill();ctx.fillStyle='#ff6a2a';ctx.beginPath();ctx.arc(-pr.vx*0.02,-pr.vy*0.02,r*1.3,0,TAU);ctx.fill();}
        ctx.fillStyle=c1;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
        ctx.fillStyle=c2;ctx.fillRect(Math.round(Math.cos(pr.spin)*r*0.4)-1,Math.round(Math.sin(pr.spin)*r*0.4)-1,2.5,2.5);
        if(tr===2){ctx.strokeStyle='#2a2a32';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();}
        ctx.restore();continue;
      }
      const evc=pr.ev==='stormbow'?'127,224,255':pr.ev==='skyfall'?'255,211,77':tr===2?'255,190,120':'255,240,190';
      const tg=ctx.createLinearGradient(-34,0,-10,0);tg.addColorStop(0,'rgba('+evc+',0)');tg.addColorStop(1,'rgba('+evc+','+(pr.ev?0.7:0.35+tr*0.1)+')');
      ctx.fillStyle=tg;ctx.fillRect(-34,pr.ev?-2:-1,24,pr.ev||tr===2?4:2);
      const sl=tr>=1&&!pr.ev?20:17;
      ctx.fillStyle=tr===2&&!pr.ev?'#5a1e22':tr===1&&!pr.ev?'#6a4220':'#8a5a2b';ctx.fillRect(-10,-1,sl,2);
      ctx.fillStyle='#c99a5a';ctx.fillRect(-10,-1,sl,1);
      const hx=sl-10;
      ctx.fillStyle=pr.ev==='stormbow'?'#bff2ff':pr.ev==='skyfall'?'#ffe58a':tr===2?'#ffd34d':tr===1?'#f4f8fc':'#e8eef2';ctx.beginPath();ctx.moveTo(hx,-3);ctx.lineTo(hx+6+(tr&&!pr.ev?2:0),0);ctx.lineTo(hx,3);ctx.closePath();ctx.fill();
      ctx.fillStyle=tr===2&&!pr.ev?'#c89a2a':'#9aa6b0';ctx.beginPath();ctx.moveTo(hx,0);ctx.lineTo(hx+6+(tr&&!pr.ev?2:0),0);ctx.lineTo(hx,3);ctx.closePath();ctx.fill();
      ctx.fillStyle='#f4efe0';ctx.beginPath();ctx.moveTo(-10,-1);ctx.lineTo(-14,-4);ctx.lineTo(-8,-4);ctx.lineTo(-5,-1);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(-10,1);ctx.lineTo(-14,4);ctx.lineTo(-8,4);ctx.lineTo(-5,1);ctx.closePath();ctx.fill();
      ctx.fillStyle=tr===2&&!pr.ev?'#ffd34d':tr===1&&!pr.ev?'#3a6ab0':'#d8483c';ctx.fillRect(-12,-3,2,1);ctx.fillRect(-12,2,2,1);
      ctx.restore();
    }else if(pr.k==='fly'){
      const fl=Math.sin(g.t*30+pr.ph)>0;
      ctx.save();ctx.translate(pr.x,pr.y);
      glowAt(0,0,13,pr.evo?'127,224,255':'255,224,102',0.65);
      ctx.fillStyle=pr.evo?'#e8ffff':'#fff6b0';ctx.fillRect(-2,-2,4,4);
      ctx.fillStyle=pr.evo?'#7fe0ff':'#bfe8ff';ctx.fillRect(-5,fl?-4:-2,3,2);ctx.fillRect(2,fl?-4:-2,3,2);
      ctx.restore();
    }else if(pr.k==='moon'){
      ctx.save();ctx.translate(pr.x,pr.y);
      glowAt(0,0,18,'170,200,255',0.5);
      ctx.rotate(pr.spin);if(pr.big)ctx.scale(1.35,1.35);ctx.beginPath();ctx.arc(0,0,11,0,TAU);ctx.clip();
      ctx.fillStyle=pr.big?'#fff4c8':'#eef4ff';ctx.beginPath();ctx.rect(-12,-12,24,24);ctx.arc(5,0,9.5,0,TAU);ctx.fill('evenodd');
      ctx.restore();
    }else{
      ctx.save();ctx.translate(pr.x,pr.y);ctx.rotate(pr.spin);
      if(pr.k==='hatchet'){ctx.fillStyle='rgba(255,170,60,0.28)';ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.fill();drawPix('ic_hatchets',0,0,0,32,false,false);}
      else drawPix('ic_axe'+(pr.tr?pr.tr+1:''),0,0,0,pr.tr?18:16,false,false);
      ctx.restore();
    }
  }
  for(const f of g.fx){
    const k=clamp(f.t/f.max,0,1);
    if(f.k==='ghost'){
      const u=1-k,fy=f.y+f.S*0.38,ct=f.cat;let sx=1,sy=1,ox=0,oy=0,al=k,wh=u<0.4;
      if(ct==='SPIRIT'){sx=1+0.3*u;sy=1+0.3*u;oy=-u*16;al=k*0.9;wh=true;}
      else if(ct==='UNDEAD'){sx=1+0.2*u;sy=1-0.75*u;al=k;wh=u<0.55;}
      else{sx=1+0.4*u;sy=1-0.55*u;ox=(f.dx||0)*u*14;oy=(f.dy||0)*u*6;al=Math.min(1,k*1.6);}
      ctx.save();ctx.translate(f.x+ox,fy+oy);ctx.scale(sx,sy);ctx.translate(-f.x,-fy);
      ctx.globalAlpha=al*0.9;drawPix(f.spr,0,f.x,f.y,f.S,f.face<0,wh);ctx.restore();ctx.globalAlpha=1;}
    else if(f.k==='cleave'){const kk=1-k;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=k;ctx.strokeStyle='#f0d0ff';ctx.lineWidth=10*k+2;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,0,f.r*(0.55+0.4*kk),-1.15,1.15);ctx.stroke();ctx.strokeStyle='#c46aff';ctx.lineWidth=4*k+1;ctx.beginPath();ctx.arc(0,0,f.r*(0.75+0.3*kk),-1.0,1.0);ctx.stroke();ctx.restore();ctx.globalAlpha=1;}
    else if(f.k==='disc'){const rr=f.r*(0.35+0.65*easeOutCubic(1-k));const gd=ctx.createRadialGradient(f.x,f.y,rr*0.2,f.x,f.y,rr);gd.addColorStop(0,'rgba(255,200,100,0)');gd.addColorStop(1,f.c);ctx.globalAlpha=k*0.5;ctx.fillStyle=gd;ctx.beginPath();ctx.arc(f.x,f.y,rr,0,TAU);ctx.fill();ctx.globalAlpha=1;}
    else if(f.k==='arc'){ctx.globalAlpha=k;ctx.strokeStyle='#cfe6ff';ctx.lineWidth=2.5*k+1;ctx.beginPath();ctx.moveTo(f.x,f.y);for(let i=1;i<5;i++){const u=i/5;ctx.lineTo(f.x+(f.x2-f.x)*u+rnd(-7,7),f.y+(f.y2-f.y)*u+rnd(-7,7));}ctx.lineTo(f.x2,f.y2);ctx.stroke();ctx.globalAlpha=1;}
    else if(f.k==='strike'){ctx.globalAlpha=k;ctx.strokeStyle=f.c||'#e8d8ff';ctx.lineWidth=(f.big?5:3)*k+1;ctx.beginPath();let lx=f.x+rnd(-6,6),ly=f.y-260;ctx.moveTo(lx,ly);for(let i=0;i<7;i++){lx=f.x+rnd(-14,14)*(1-i/7);ly+=(f.y-(f.y-260))/7;ctx.lineTo(lx,ly);}ctx.lineTo(f.x,f.y);ctx.stroke();ctx.globalAlpha=1;}
    else if(f.k==='ring'){ctx.globalAlpha=k;ctx.strokeStyle=f.c;ctx.lineWidth=(f.w||3)*k+1;ctx.beginPath();ctx.arc(f.x,f.y,f.r0+(f.r1-f.r0)*easeOutCubic(1-k),0,TAU);ctx.stroke();ctx.globalAlpha=1;}
  }
  for(const q of g.parts){ctx.globalAlpha=Math.max(0,q.t/q.max);ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,q.r*1.4,q.r*1.4);}
  ctx.globalAlpha=1;
  for(const f of g.floats){
    ctx.globalAlpha=clamp(f.t/0.3,0,1);
    const fz=typeof f.s==='number'?clamp(0.82+Math.log10(Math.max(1,f.s))*0.22,0.82,1.4):1,fp=(1+0.55*clamp((f.t-(f.big?0.62:0.42))/0.18,0,1))*(f.big?1.45:1)*fz;ctx.font=Math.round(13*fp)+'px '+FU;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#000';ctx.fillText(String(f.s),f.x+1,f.y+1);ctx.fillStyle=f.c;ctx.fillText(String(f.s),f.x,f.y);
  }
  ctx.globalAlpha=1;
  ctx.restore();
  // atmosphere: warm light pool + drifting motes
  {
    const lx=(p.x-cam.x)*Z,ly=(p.y-cam.y)*Z,lr=Math.min(W,H)*0.62;
    ctx.save();
    if(!motes){motes=[];for(let i=0;i<26;i++)motes.push({x:Math.random(),y:Math.random(),ph:Math.random()*6,s:0.5+Math.random()});}
    for(const f of (LOWFX()?motes.slice(0,6):motes.slice(0,14))){
      const mx=((f.x*W-cam.x*Z*0.35+Math.sin(g.t*0.5+f.ph)*18)%W+W)%W,my=((f.y*H-cam.y*Z*0.35+Math.cos(g.t*0.4+f.ph)*14-g.t*5*f.s)%H+H)%H;
      const a=0.35+0.35*Math.sin(g.t*2.2+f.ph*3);
      const m2=g.lv===2;ctx.fillStyle=m2?'rgba(130,190,255,'+(a*0.18)+')':'rgba(220,255,140,'+(a*0.18)+')';ctx.beginPath();ctx.arc(mx,my,5*f.s,0,TAU);ctx.fill();
      ctx.fillStyle=m2?'rgba(190,225,255,'+a+')':'rgba(240,255,190,'+a+')';ctx.fillRect(Math.round(mx),Math.round(my),2,2);
    }
    ctx.restore();
  }
  if(g.lv===2){ // graveyard life: fog banks, ghost lights, crow flocks
    ctx.save();
    const nf=LOWFX()?2:4;
    for(let i=0;i<nf;i++){
      const fw=W*(0.9+0.3*hash(i,71)),fx=((hash(i,72)*W*1.6-cam.x*Z*(0.18+0.08*i)+g.t*(5+3*i)*(i%2?1:-1))%(W*1.6)+W*1.6)%(W*1.6)-W*0.3,fy=H*(0.12+0.22*i)+Math.sin(g.t*0.2+i)*12;
      glowAt(fx,fy,fw*0.5,'150,180,200',0.1+0.04*Math.sin(g.t*0.3+i*2));
    }
    if(!LOWFX())for(let i=0;i<4;i++){
      const gx=((hash(i,81)*W-cam.x*Z*0.5+Math.sin(g.t*0.35+i*2)*40)%W+W)%W,gy=((hash(i,82)*H-cam.y*Z*0.5-g.t*6+Math.cos(g.t*0.3+i)*26)%H+H)%H;
      glowAt(gx,gy,20+6*Math.sin(g.t*1.7+i*3),'120,230,255',0.38+0.2*Math.sin(g.t*1.3+i*5));
    }
    const cp=(g.t%46)/46;if(cp<0.22&&!LOWFX()){ // a flock of crows crossing the sky
      const k=cp/0.22,dirn=Math.floor(g.t/46)%2?1:-1,bx=dirn>0?-40+k*(W+80):W+40-k*(W+80),by=H*(0.16+0.2*hash(Math.floor(g.t/46),83));
      ctx.fillStyle='#0a0a12';
      for(let i=0;i<6;i++){const x=bx-dirn*i*13+Math.sin(i*3)*4,y=by+Math.sin(k*18+i)*8+i*5,fl=Math.sin(g.t*16+i*2)>0?-2.4:2.4;ctx.fillRect(Math.round(x-3),Math.round(y),6,2);ctx.fillRect(Math.round(x-5),Math.round(y+fl-1),3,2);ctx.fillRect(Math.round(x+2),Math.round(y+fl-1),3,2);}
    }
    ctx.restore();
  }
  beginOv();
  {const lx=(p.x-cam.x)*Z,ly=(p.y-cam.y)*Z,lr=Math.min(W,H)*0.62,lg=ctx.createRadialGradient(lx,ly,0,lx,ly,lr);lg.addColorStop(0,'rgba(255,226,150,0.09)');lg.addColorStop(1,'rgba(255,226,150,0)');ctx.fillStyle=lg;ctx.fillRect(0,0,W,H);}
  {
    const t=g.t,l2=g.lv===2,night=clamp(t/840,0,1);
    if(!l2){
      // golden hour at the start, magenta dusk in the middle, indigo night by the end
      const gold=clamp(1-t/260,0,1)*0.13,dusk=Math.sin(Math.PI*clamp((t-60)/460,0,1))*0.17,deep=clamp((t-300)/540,0,1)*0.3;
      if(gold>0.002){ctx.fillStyle='rgba(255,168,70,'+gold+')';ctx.fillRect(0,0,W,H);}
      if(dusk>0.002){ctx.fillStyle='rgba(170,64,120,'+dusk+')';ctx.fillRect(0,0,W,H);}
      if(deep>0.002){ctx.fillStyle='rgba(16,20,74,'+deep+')';ctx.fillRect(0,0,W,H);}
    }else{ctx.fillStyle='rgba(34,18,78,'+(0.24*clamp(0.5+t/900,0,1))+')';ctx.fillRect(0,0,W,H);}
    {// lantern light: the dark closes in as night falls
      const lx=(p.x-cam.x)*Z,ly=(p.y-cam.y)*Z,m0=Math.min(W,H),r0=m0*(0.42-0.14*night),r1=m0*(1.0-0.2*night),al=(l2?0.30:0.0)+0.42*night;
      if(al>0.01){const lg2=ctx.createRadialGradient(lx,ly,r0,lx,ly,r1);lg2.addColorStop(0,'rgba(8,8,28,0)');lg2.addColorStop(1,'rgba(8,8,28,'+al+')');ctx.fillStyle=lg2;ctx.fillRect(0,0,W,H);}
    }
    const na=0;
    const fa=l2?clamp(0.35+t/1200,0,0.9):clamp((t-540)/240,0,1);
    if(fa>0){const fx=((t*12)%W);const fg=ctx.createLinearGradient(fx-W,0,fx+W,0);fg.addColorStop(0,'rgba(190,200,215,0)');fg.addColorStop(0.5,'rgba(190,200,215,'+(0.1*fa)+')');fg.addColorStop(1,'rgba(190,200,215,0)');ctx.fillStyle=fg;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(170,185,205,'+(0.05*fa)+')';ctx.fillRect(0,0,W,H);}
  }
  // vignette and effects
  const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.max(W,H)*0.75);
  vg.addColorStop(0,'rgba(5,15,10,0)');vg.addColorStop(1,g.lv===2?'rgba(10,6,22,0.68)':'rgba(5,12,8,0.6)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(g.huntPulse>0){const ha=Math.min(1,g.huntPulse/0.6)*0.55,hv=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.32,W/2,H/2,Math.max(W,H)*0.7);hv.addColorStop(0,'rgba(120,0,30,0)');hv.addColorStop(1,'rgba(150,0,40,'+ha+')');ctx.fillStyle=hv;ctx.fillRect(0,0,W,H);}
  if(g.frenzy>0){const fa=Math.min(1,g.frenzy/2)*(0.1+0.06*Math.sin(g.t*7));ctx.fillStyle='rgba(255,40,30,'+fa+')';ctx.fillRect(0,0,W,H);const fv=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.7);fv.addColorStop(0,'rgba(255,40,30,0)');fv.addColorStop(1,'rgba(255,40,30,'+0.4*Math.min(1,g.frenzy/2)+')');ctx.fillStyle=fv;ctx.fillRect(0,0,W,H);}
  if(g.shrine&&g.shrine.st===1){const sa=(0.16+0.07*Math.sin(g.t*6))*Math.min(1,g.shrine.left/1.5);const sv=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.28,W/2,H/2,Math.max(W,H)*0.7);sv.addColorStop(0,'rgba(120,0,60,0)');sv.addColorStop(1,'rgba(150,10,70,'+(sa*3)+')');ctx.fillStyle=sv;ctx.fillRect(0,0,W,H);}
  if(g.moon>0){const ma=Math.min(1,g.moon/2,(35-g.moon)/1.5+0.3)*(0.26+0.06*Math.sin(g.t*3));ctx.fillStyle='rgba(170,0,24,'+ma+')';ctx.fillRect(0,0,W,H);}
  if(g.fog>0){const fa2=Math.min(1,g.fog/3,(30-g.fog)/2+0.2),fr=Math.min(W,H)*0.3;const fv2=ctx.createRadialGradient(W/2,H*0.5,fr*0.6,W/2,H*0.5,Math.max(W,H)*0.62);fv2.addColorStop(0,'rgba(175,190,205,0)');fv2.addColorStop(0.55,'rgba(175,190,205,'+(0.5*fa2)+')');fv2.addColorStop(1,'rgba(175,190,205,'+(0.88*fa2)+')');ctx.fillStyle=fv2;ctx.fillRect(0,0,W,H);}
  {const hf=g.p.hp/g.p.maxHp;if(hf<0.3&&state==='play'){const pul=Math.pow(0.5+0.5*Math.sin(g.t*7.5),3),lk=(0.3-hf)/0.3;const lv=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.7);lv.addColorStop(0,'rgba(200,10,20,0)');lv.addColorStop(1,'rgba(200,10,20,'+(0.3+0.35*pul)*(0.6+0.4*lk)+')');ctx.fillStyle=lv;ctx.fillRect(0,0,W,H);
    g.beatT=(g.beatT||0)-FDT;if(g.beatT<=0){g.beatT=0.83;sfx('beat');}}}
  if(g.hurtT>0){const hv=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.max(W,H)*0.72);hv.addColorStop(0,'rgba(220,20,20,0)');hv.addColorStop(1,'rgba(220,20,20,'+(g.hurtT/0.4*0.5)+')');ctx.fillStyle=hv;ctx.fillRect(0,0,W,H);}
  if(p.hp/p.maxHp<0.3){ctx.fillStyle='rgba(200,0,0,'+(0.08+0.06*Math.sin(g.t*8))+')';ctx.fillRect(0,0,W,H);}
  endOv();
  if(g.flash>0){ctx.fillStyle='rgba(255,255,255,'+clamp(g.flash*1.6,0,0.8)+')';ctx.fillRect(0,0,W,H);}
  if(g.cine>0){
    const k=Math.min(1,(2.8-g.cine)/0.35,g.cine/0.35),bh2=easeOutCubic(clamp(k,0,1))*58*U;
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,SAT+bh2);ctx.fillRect(0,H-bh2-SAB,W,bh2+SAB);
    ctx.fillStyle='#8a1c1c';ctx.fillRect(0,SAT+bh2,W,2);ctx.fillRect(0,H-bh2-SAB-2,W,2);
  }
}
function drawHuntPointers(){
  const g=G,cam=g.cam,m=26*U;
  for(const e of g.enemies){
    if(!e.hunt||e.dead)continue;
    const sx=(e.x-cam.x)*Z,sy=(e.y-cam.y)*Z;
    if(sx>-10&&sx<W+10&&sy>SAT-10&&sy<H+10)continue;
    const cx=W/2,cy=H/2,dx=sx-cx,dy=sy-cy,sc=Math.min((W/2-m)/Math.abs(dx||1e-6),(H/2-m-SAT)/Math.abs(dy||1e-6)),px=cx+dx*sc,py=cy+dy*sc,a=Math.atan2(dy,dx),pul=0.5+0.5*Math.sin(menuT*6);
    ctx.save();ctx.translate(px,py);
    ctx.globalAlpha=0.35+0.25*pul;ctx.fillStyle=hc(e);ctx.beginPath();ctx.arc(0,0,(13+3*pul)*U,0,TAU);ctx.fill();
    ctx.globalAlpha=1;ctx.fillStyle='#0a0608';ctx.beginPath();ctx.arc(0,0,10*U,0,TAU);ctx.fill();
    ctx.rotate(a);ctx.fillStyle=hc(e);ctx.beginPath();ctx.moveTo(15*U,0);ctx.lineTo(7*U,-5*U);ctx.lineTo(7*U,5*U);ctx.closePath();ctx.fill();
    ctx.rotate(-a);icon('skull',0,0,12*U);
    ctx.restore();
  }
}
function renderHUD(){
  const g=G,p=g.p,pp=PU();
  drawHuntPointers();
  // XP rail with a round level badge
  const bh=9*U,bx0=26*U,ry0=SAT+5*U;
  ctx.fillStyle='#0a0812';ctx.fillRect(bx0,ry0,W-bx0,bh+4);ctx.fillStyle='#241f3c';ctx.fillRect(bx0,ry0+2,W-bx0,bh);
  const xf=clamp(p.xp/p.xpNext,0,1);ctx.fillStyle=gradV(ry0+2,ry0+2+bh,[[0,'#8af5d0'],[1,'#1fae8a']]);ctx.fillRect(bx0,ry0+2,(W-bx0)*xf,bh);
  ctx.fillStyle='rgba(255,255,255,0.3)';ctx.fillRect(bx0,ry0+2,(W-bx0)*xf,2);
  if(p.xf>0){ctx.fillStyle='rgba(255,255,255,'+clamp(p.xf*3,0,0.5)+')';ctx.fillRect(bx0,ry0+2,(W-bx0)*xf,bh);}
  {const bcx=24*U,bcy=ry0+bh/2+2,br=17*U*(1+0.14*clamp((p.lvT||0)/0.45,0,1));
   pdisc(bcx,bcy,br+pp,'#0a0812');pdisc(bcx,bcy,br,p.lvT>0?'#f0be50':'#6a4aa0');pdisc(bcx,bcy+1,br*0.8,p.lvT>0?'#c4902a':'#3d2a6a');
   otxt(String(p.level),bcx,bcy+1,11*U,p.lvT>0?'#fff3c4':'#ffffff','center');}
  const y2=SAT+42*U;
  // kills and coins as plain numbers
  {const ky=y2-8*U;icon('skull',16*U,ky,15*U);otxt(String(g.kills),28*U,ky+1,11*U,'#f6ecd0','left');
   icon('coin',16*U,ky+24*U,15*U*(1+0.5*clamp((g.cb||0)/0.25,0,1)));otxt(String(g.coins),28*U,ky+25*U,11*U,'#ffd34d','left');}
  // the clock
  {const lim=g.endless?'':'/'+fmtTime(WIN_TIME),tcy=y2-4*U;
   ctx.font=Math.round(30*U)+'px '+FT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.round(5*U);ctx.strokeStyle='rgba(8,6,16,0.85)';ctx.strokeText(fmtTime(g.t),W/2,tcy);
   ctx.fillStyle=g.endless?'#e0c0ff':'#fff3c4';ctx.fillText(fmtTime(g.t),W/2,tcy);
   otxt(lim||'ENDLESS',W/2,tcy+21*U,7*U,g.endless?'#e0c0ff':'#b8c4b0','center');}
  // pause
  if(state==='play'){
    const pcx=W-26*U,pcy=y2-4*U;
    discBtn(pcx,pcy,17*U,DISC.slate,()=>{state='pause';joy=null;},(cx,cy,r)=>{const bw=4*U,bh2=13*U;ctx.fillStyle='#f6ecd0';ctx.fillRect(cx-bw-1.5*U,cy-bh2/2,bw,bh2);ctx.fillRect(cx+1.5*U,cy-bh2/2,bw,bh2);},null);
    buttons.push({x:W-56*U,y:pcy-30*U,w:56*U,h:60*U,fn:()=>{state='pause';joy=null;},quiet:1});
  }
  // boss bar
  if(g.boss&&!g.boss.dead){
    const bw=W-70,by=y2+44*U;
    icon('skull',W/2-bw/2-2,by+7*U,16*U);
    bar(W/2-bw/2+14*U,by,bw-14*U,14*U,g.boss.hp/g.boss.maxHp,'#ff6a5a','#a81e22',10);
    stxt(g.boss.name.toUpperCase(),W/2+7*U,by+7*U+1,7.5*U,'#ffffff');
  }
  // HP bar bottom
  const hy=H-SAB-26*U;
  const lowHp=p.hp/p.maxHp<=0.3;
  {const hcx=14*U+16*U,hcy=hy+9*U,hr=16*U*(1+(lowHp?0.12*Math.abs(Math.sin(g.t*6)):0)),hx=hcx+8*U,hw2=W-hx-14*U;
   bar(hx,hy+1,hw2,17*U,p.hp/p.maxHp,p.hp/p.maxHp>0.3?'#ff6a64':'#ff9a8a',p.hp/p.maxHp>0.3?'#b01e26':'#d03030',10);
   if(lowHp){ctx.strokeStyle='rgba(255,90,90,'+(0.35+0.4*Math.sin(g.t*8))+')';ctx.lineWidth=2;ctx.strokeRect(hx-1,hy,hw2+2,17*U+2);}
   otxt(Math.ceil(Math.max(0,p.hp))+' / '+Math.ceil(p.maxHp),hx+hw2/2+6*U,hy+10*U,8*U,'#ffffff','center');
   pdisc(hcx,hcy,hr+pp,'#0a0812');pdisc(hcx,hcy,hr,'#8c2d40');pdisc(hcx,hcy+1,hr*0.78,'#b83a52');icon('heart',hcx,hcy,hr*1.15);}
  // owned weapons and passives as round medallions
  const cyw=hy-24*U;let ix=14*U+15*U;
  for(const k in g.weapons){
    const w=g.weapons[k],r=15*U;
    pdisc(ix,cyw,r+pp,'#0a0812');pdisc(ix,cyw,r,w.stage>0?'#c99a38':'#4a4580');pdisc(ix,cyw,r*0.82,'#1b1830');
    icon(wIcon(w),ix,cyw,19*U);
    otxt(String(w.lvl),ix+r*0.8,cyw+r*0.75,7.5*U,'#ffd34d','center');ix+=r*2+6*U;
  }
  ix+=2*U;
  for(const k in g.passives){
    const r=11*U;
    pdisc(ix,cyw+3*U,r+pp,'#0a0812');pdisc(ix,cyw+3*U,r,'#3f7a56');pdisc(ix,cyw+3*U,r*0.8,'#16241c');
    icon(PASS[k].icon,ix,cyw+3*U,14*U);
    otxt(String(g.passives[k]),ix+r*0.75,cyw+3*U+r*0.7,6.5*U,'#9fe8a8','center');ix+=r*2+5*U;
  }
  {
    const bf=[];if(p.shield>0)bf.push(['shield',p.shield,7,'#7fb4ff']);if(p.haste>0)bf.push(['tonic',p.haste,12,'#5ee89a']);if(p.fury>0)bf.push(['might',p.fury,25,'#ff9a5a']);if(g.frenzy>0)bf.push(['skull',g.frenzy,18,'#ff6a5a']);
    let bx2=14*U+13*U;const by2=cyw-40*U;for(const[ic,tv,mx,col]of bf){
      const r=12*U;pdisc(bx2,by2,r+pp,'#0a0812');pdisc(bx2,by2,r,'#1b1830');icon(ic,bx2,by2,15*U);
      ctx.strokeStyle=col;ctx.lineWidth=3*U;ctx.beginPath();ctx.arc(bx2,by2,r+1.5*U,-Math.PI/2,-Math.PI/2+TAU*clamp(tv/mx,0,1));ctx.stroke();
      otxt(Math.ceil(tv)+'s',bx2+r+14*U,by2+1,7.5*U,'#f6ecd0','center');bx2+=r*2+40*U;
    }
  }
  if(g.relics.length){
    const r=10*U;let rx=W-14*U-r;const ry=cyw-40*U;
    for(const k of g.relics){pdisc(rx,ry,r+pp,'#0a0812');pdisc(rx,ry,r,'#7a3a78');pdisc(rx,ry,r*0.8,'#1d1020');icon(RELICS[k].icon,rx,ry,13*U);rx-=r*2+5*U;}
  }
  if(g.banner){
    const ba=g.banner.a||0,bk=easeOutCubic(clamp(ba/0.25,0,1)),bp=easeOutBack(clamp(ba/0.4,0,1));
    ctx.globalAlpha=clamp(g.banner.t,0,1);
    const by=H*0.26;
    ctx.save();ctx.translate(W/2,by);ctx.scale(1,bk);ctx.translate(-W/2,-by);
    ctx.fillStyle='rgba(6,10,8,0.55)';ctx.fillRect(0,by-34*U,W,68*U);
    ctx.fillStyle='rgba(184,146,76,0.9)';ctx.fillRect(0,by-34*U,W,2);ctx.fillRect(0,by+34*U-2,W,2);
    ctx.restore();
    ctx.save();ctx.translate(W/2,by);const bs=0.6+0.4*bp;ctx.scale(bs,bs);ctx.translate(-W/2,-by);
    ttl(tc(g.banner.text),W/2,by,40*U,g.banner.col||'#fff','center',W-30);ctx.restore();ctx.globalAlpha=1;
  }
  if(g.hint>0){ctx.globalAlpha=clamp(g.hint,0,1);stxt('DRAG TO MOVE',W/2,H*0.62,12*U,'#fff');stxt('ATTACKS ARE AUTOMATIC',W/2,H*0.62+20*U,8*U,'#cdd6c0');ctx.globalAlpha=1;}
  if(joy&&state==='play'){
    ctx.beginPath();ctx.arc(joy.ox,joy.oy,50,0,TAU);ctx.fillStyle='rgba(255,255,255,0.07)';ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='rgba(232,208,140,0.45)';ctx.stroke();
    const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy)||1,m=Math.min(d,50);
    ctx.beginPath();ctx.arc(joy.ox+dx/d*m,joy.oy+dy/d*m,22,0,TAU);ctx.fillStyle='rgba(232,208,140,0.4)';ctx.fill();
  }
  if(G&&state==='play'){
    // edge arrows for things that are off-screen
    const g=G,cam=g.cam,tg=[];
    if(g.boss&&!g.boss.dead)tg.push({x:g.boss.x,y:g.boss.y,c:'#ff5a5a',k:'skull',big:1});
    if(g.shrine&&g.shrine.st===0)tg.push({x:g.shrine.x,y:g.shrine.y,c:'#c88aff',k:'shrine'});
    let gob=null,chest=null,cd=1e9;
    for(const e of g.enemies)if(e.k==='goblin'&&!e.dead)gob=e;
    if(gob)tg.push({x:gob.x,y:gob.y,c:'#ffd34d',k:'coin'});
    for(const m of g.gems)if(m.t===3){const d=(m.x-g.p.x)**2+(m.y-g.p.y)**2;if(d<cd){cd=d;chest=m;}}
    if(chest)tg.push({x:chest.x,y:chest.y,c:'#ffd34d',k:'chest'});
    const mx0=22*U,mx1=W-22*U,my0=SAT+(g.boss&&!g.boss.dead?122:86)*U,my1=H-SAB-96*U,cx=W/2,cy=(my0+my1)/2;
    for(const t of tg){
      const sx2=(t.x-cam.x)*Z,sy2=(t.y-cam.y)*Z;
      if(sx2>-10&&sx2<W+10&&sy2>-10&&sy2<H+10)continue;
      const dx=sx2-cx,dy=sy2-cy,k=Math.min(Math.abs(dx)>0?(dx>0?mx1-cx:cx-mx0)/Math.abs(dx):1e9,Math.abs(dy)>0?(dy>0?my1-cy:cy-my0)/Math.abs(dy):1e9),
        ax=cx+dx*k,ay=cy+dy*k,ang=Math.atan2(dy,dx),pul=0.5+0.5*Math.sin(menuT*6),R=(t.big?13:10)*U;
      ctx.save();ctx.translate(ax,ay);
      ctx.globalAlpha=0.55+0.35*pul;
      ctx.rotate(ang);ctx.fillStyle=t.c;ctx.beginPath();ctx.moveTo(R+9*U,0);ctx.lineTo(R-1*U,-7*U);ctx.lineTo(R-1*U,7*U);ctx.closePath();ctx.fill();
      ctx.rotate(-ang);ctx.globalAlpha=1;
      pdisc(0,0,R+PU(),'#0c0810');pdisc(0,0,R,t.c);pdisc(0,0,R*0.78,'#1c1426');
      if(t.k==='skull')icon('skull',0,0,R*1.35);else if(t.k==='shrine')icon('moon',0,0,R*1.3);else if(t.k==='coin')icon('coin',0,0,R*1.3);else drawPix('chest',0,0,0,R*1.5,false,false);
      ctx.restore();
    }
  }
  if(G&&G.shrine&&G.shrine.st===1){
    const sh=G.shrine,bw=150*U,bx=W/2-bw/2,by=H-SAB-86*U,f=Math.max(0,sh.left/sh.max);
    ctx.fillStyle='#0a0812';ctx.fillRect(bx-2,by-2,bw+4,8*U+4);ctx.fillStyle='#3a1226';ctx.fillRect(bx,by,bw,8*U);
    ctx.fillStyle='#ff5a7a';ctx.fillRect(bx,by,bw*f,8*U);ctx.fillStyle='#ffb0c0';ctx.fillRect(bx,by,bw*f,2*U);
    otxt('CURSE  '+Math.ceil(sh.left)+'s',W/2,by-7*U,7.5*U,'#ffc0d0','center');
  }
  if(state==='play'||state==='victory'||state==='over')renderToasts();
}
function otxt(s,x,y,size,color,align){
  ctx.font=fpx(size)+'px '+FU;ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.lineWidth=Math.max(3,fpx(size)/4.2);ctx.strokeStyle='rgba(8,6,16,0.88)';ctx.strokeText(s,x,y);
  ctx.fillStyle=color||'#fff';ctx.fillText(s,x,y);
}
function renderToasts(){
  const inRun=state==='play';
  if(inRun&&G&&G.cine>0)return;
  let y=inRun?H-SAB-150*U:SAT+104*U;
  const tl=inRun?toasts.slice(0,1):toasts.filter(t=>!t.out).slice(0,2).concat(toasts.filter(t=>t.out));
  for(const t of tl){
    const out=!!t.out,a=out?clamp(1-t.oa/0.3,0,1):clamp(Math.min(t.t*3,(t.a||0)*6),0,1),yl=out?y-Math.pow(clamp(t.oa/0.3,0,1),2)*170*U:y;
    ctx.globalAlpha=a;
    const w=Math.min(W-40,320*U),x=W/2-w/2,h=44*U,yo=(1-easeOutBack(clamp((t.a||0)/0.35,0,1)))*(inRun?60:-50)*U,p=PU(),rot=(toasts.indexOf(t)%2?0.012:-0.01);
    ctx.save();ctx.translate(x+w/2,yl+h/2+(out?0:yo));ctx.rotate(rot);ctx.translate(-w/2,-h/2);
    cardShape(w,h,'rgba(0,0,0,0.4)',0,p*2,p*3);cardShape(w,h,'#1b120d',0);cardShape(w,h,'#d6c294',p);
    ctx.fillStyle='rgba(255,248,224,0.4)';ctx.fillRect(p*2,p*2,w-p*4,p);
    ctx.fillStyle='rgba(236,214,120,0.6)';ctx.fillRect(Math.round(w/2-14*U),-5*U,Math.round(28*U),Math.round(9*U));
    pdisc(24*U,h/2,14*U,'#3a2a14');icon('star',24*U,h/2,18*U*(1+0.25*Math.sin(clamp((t.a||0)/0.6,0,1)*Math.PI)));
    ink(t.title,44*U,h*0.35,14*U,'#2a1c10','left',w-56*U);
    ctx.font=fpx(6.8*U)+'px '+FU;let s=t.sub||'';while(s.length>8&&ctx.measureText(s).width>w-58*U)s=s.slice(0,-2);if(s!==(t.sub||''))s+='...';
    txt(s,44*U,h*0.74,6.8*U,'#5a4228','left');
    ctx.restore();ctx.globalAlpha=1;if(!out)y+=h+10*U;
  }
}
function dim(a){ctx.fillStyle='rgba(8,6,16,'+a+')';ctx.fillRect(0,0,W,H);}

/* ================= SCREENS ================= */
function spaced(s,x,y,size,color,sp){
  ctx.font=fpx(size)+'px '+FU;ctx.textAlign='left';ctx.textBaseline='middle';
  let tw=0;const ws=[...s].map(c=>{const w=ctx.measureText(c).width;tw+=w+sp;return w;});tw-=sp;
  let cx=x-tw/2;const o=Math.max(1,fpx(size)/10);
  [...s].forEach((c,i)=>{ctx.fillStyle='rgba(0,0,0,0.85)';ctx.fillText(c,cx+o,y+o);ctx.fillStyle=color;ctx.fillText(c,cx,y);cx+=ws[i]+sp;});
}
function pill(x,y,s,col,size){
  ctx.font=fpx(size)+'px '+FU;const w=ctx.measureText(s).width+10*U,h=size*U*0+fpx(size)*0.9+4;
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(x,y-h/2,w,h);ctx.fillStyle=col;ctx.fillRect(x,y-h/2,2,h);
  txt(s,x+7*U,y+1,size,col,'left');return w;
}
function menuTree(x,y,S,flip,amp,ph){
  const s=SPR.tree,dh=(s.h+2)*S/s.w,piv=y+dh/2,sw=Math.sin(menuT*1.1+ph)*amp;
  ctx.save();ctx.translate(x,piv);ctx.transform(1,0,sw,1,0,0);ctx.translate(-x,-piv);drawPix('tree',0,x,y,S,flip,false,1);ctx.restore();
}
function menuBg(){
  const mx=W-40*U,my=SAT+40*U,pan=Math.sin(menuT*0.12)*28*U;
  ctx.fillStyle=gradV(0,H,[[0,'#07111b'],[0.36,'#0f2f3a'],[0.58,'#1b493b'],[1,'#0b1b13']]);ctx.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){
    const x=Math.floor(hash(i,1)*W),y=Math.floor(hash(i,2)*H*0.38),tw=0.35+0.65*Math.abs(Math.sin(menuT*1.4+i*1.7));
    ctx.fillStyle='rgba(255,250,225,'+(0.5*tw)+')';const s=hash(i,9)>0.9?3:2;ctx.fillRect(x,y,s,s);
  }
  {const cyc=7,ph=(menuT%cyc)/0.9;if(ph<1){const sx=W*0.15+ph*W*0.5,sy=H*0.04+ph*H*0.1,a=Math.sin(ph*Math.PI);
    const gr=ctx.createLinearGradient(sx,sy,sx-70*U,sy-24*U);gr.addColorStop(0,'rgba(255,250,225,'+a+')');gr.addColorStop(1,'rgba(255,250,225,0)');
    ctx.strokeStyle=gr;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-70*U,sy-24*U);ctx.stroke();}}
  // moon with glow
  const mg=ctx.createRadialGradient(mx,my,10,mx,my,90*U);mg.addColorStop(0,'rgba(255,244,200,0.35)');mg.addColorStop(1,'rgba(255,244,200,0)');
  ctx.fillStyle=mg;ctx.fillRect(mx-100*U,my-100*U,200*U,200*U);
  ctx.fillStyle='#f6efcf';ctx.beginPath();ctx.arc(mx,my,17*U,0,TAU);ctx.fill();
  ctx.fillStyle='#ddd4af';ctx.beginPath();ctx.arc(mx-5*U,my-4*U,4*U,0,TAU);ctx.arc(mx+6*U,my+5*U,2.8*U,0,TAU);ctx.arc(mx+3*U,my-8*U,2*U,0,TAU);ctx.fill();
  getGround();
  const gy=H*0.335;
  // far tree line
  for(let k=0;k<13;k++){const i=k-2,x=(i+0.3+hash(k,3)*0.4)*W/8.4+pan*0.2;menuTree(x,gy-8*U,(58+hash(k,4)*14)*U,hash(k,5)>0.5,0.012,k);}
  ctx.fillStyle=gradV(gy-90*U,gy+10*U,[[0,'rgba(17,52,60,0)'],[1,'rgba(17,52,60,0.8)']]);ctx.fillRect(0,gy-90*U,W,100*U);
  // ground
  if(groundTile&&(groundTile.complete!==false)){
    ctx.imageSmoothingEnabled=false;const ts=300*U;
    ctx.save();ctx.beginPath();ctx.rect(0,gy,W,H-gy);ctx.clip();
    for(let ty=0;ty*ts<H;ty++)for(let tx=0;tx*ts<W+ts;tx++)ctx.drawImage(groundTile,tx*ts-20-ts+((pan*0.7)%ts),gy-30+ty*ts,ts,ts);
    ctx.restore();ctx.imageSmoothingEnabled=true;
  }else{ctx.fillStyle='#2b5a31';ctx.fillRect(0,gy,W,H-gy);}
  ctx.fillStyle=gradV(gy,H,[[0,'rgba(17,52,60,0.7)'],[0.25,'rgba(8,22,16,0.35)'],[1,'rgba(4,10,7,0.78)']]);ctx.fillRect(0,gy,W,H-gy);
  // mid trees
  for(let k=0;k<8;k++){const i=k-1,x=(i+0.5+(hash(k,6)-0.5)*0.4)*W/4.6+pan*0.45;menuTree(x,gy+4*U,(96+hash(k,7)*20)*U,hash(k,8)>0.5,0.02,k*1.7);}
  ctx.fillStyle=gradV(gy-60*U,gy+60*U,[[0,'rgba(17,52,60,0)'],[0.6,'rgba(17,52,60,0.28)'],[1,'rgba(17,52,60,0)']]);ctx.fillRect(0,gy-60*U,W,120*U);
  // drifting mist
  for(let i=0;i<4;i++){
    const x=((hash(i,11)*W*1.4+menuT*(8+i*3))%(W*1.4))-W*0.2,y=gy+(i-1)*34*U+Math.sin(menuT*0.4+i)*6;
    const mg2=ctx.createRadialGradient(x,y,0,x,y,120*U);mg2.addColorStop(0,'rgba(190,225,210,0.10)');mg2.addColorStop(1,'rgba(190,225,210,0)');
    ctx.save();ctx.translate(0,y);ctx.scale(1,0.22);ctx.translate(0,-y);ctx.fillStyle=mg2;ctx.fillRect(x-130*U,y-130*U,260*U,260*U);ctx.restore();
  }
  for(let i=0;i<18;i++){
    const x=((hash(i,5)*W+Math.sin(menuT*0.7+i)*14)%W+W)%W,y=H*0.42+hash(i,6)*H*0.5+Math.cos(menuT*0.9+i)*10;
    const a=0.35+0.45*Math.sin(menuT*2+i*2);
    ctx.fillStyle='rgba(240,255,150,'+(a*0.2)+')';ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(255,250,170,'+a+')';ctx.fillRect(Math.round(x),Math.round(y),3,3);
  }
}
function menuCamp(hy,hb){
  const fx=W/2+62*U,fy=hy+52*U,fl=0.8+0.2*Math.sin(menuT*13)*Math.sin(menuT*5.3+1);
  // warm light on ground and hero
  ctx.save();ctx.globalCompositeOperation='lighter';
  const gl=ctx.createRadialGradient(fx,fy-6*U,0,fx,fy-6*U,130*U);gl.addColorStop(0,'rgba(255,140,40,'+(0.34*fl)+')');gl.addColorStop(1,'rgba(255,120,30,0)');
  ctx.fillStyle=gl;ctx.fillRect(fx-140*U,fy-140*U,280*U,280*U);ctx.restore();
  // wolf companion (breathing, tail-less idle frame) and hero
  const sh='rgba(2,8,5,0.45)';ctx.fillStyle=sh;ctx.beginPath();ctx.ellipse(W/2,hy+56*U,34*U,9*U,0,0,TAU);ctx.fill();
  ctx.beginPath();ctx.ellipse(W/2-86*U,hy+62*U,32*U,7*U,0,0,TAU);ctx.fill();
  {const wy=hy+44*U+Math.sin(menuT*1.7)*0.8*U;drawPix('wolf',0,W/2-86*U,wy,68*U,false,false,1);}
  {const s=SPR.huntress,dh=(s.h+2)*92*U/s.w,feet=hy+hb+dh/2,br=1+0.014*Math.sin(menuT*2);
   ctx.save();ctx.translate(W/2,feet);ctx.scale(1,br);ctx.translate(-W/2,-feet);drawPix('huntress',0,W/2,hy+hb,92*U,false,false,1);ctx.restore();}
  // fire: logs, pixel flames, embers
  ctx.save();ctx.translate(fx,fy+10*U);ctx.scale(1.55,1.55);ctx.translate(-fx,-fy-10*U);
  const px=Math.max(2,Math.round(3*U));
  ctx.fillStyle='#120a06';ctx.fillRect(fx-16*U,fy+5*U,32*U,7*U);
  ctx.fillStyle='#5a3a22';ctx.fillRect(fx-15*U,fy+4*U,30*U,6*U);ctx.fillStyle='#7a5230';ctx.fillRect(fx-15*U,fy+4*U,30*U,2*U);
  ctx.fillStyle='#3a2414';ctx.fillRect(fx-9*U,fy+1*U,18*U,5*U);
  const cols=[['#d8441a',1],['#ff8a24',0.72],['#ffd04a',0.48],['#fff3b0',0.26]];
  for(let c=-3;c<=3;c++){
    const hh=(12+10*(1-Math.abs(c)/4))*U*(0.7+0.3*Math.sin(menuT*11+c*1.7)+0.15*Math.sin(menuT*23+c*3.1));
    for(const[col,k]of cols){ctx.fillStyle=col;const h2=Math.round(hh*k/px)*px;ctx.fillRect(Math.round(fx+c*px*1.6-px*0.8),Math.round(fy+4*U-h2),Math.round(px*1.6),h2);}
  }
  for(let i=0;i<9;i++){
    const t=(menuT*0.55+i/9)%1,ex=fx+Math.sin(i*2.3+menuT*1.5)*(8+22*t)*U*0.6,ey=fy-6*U-t*70*U,a=1-t;
    ctx.fillStyle='rgba(255,'+Math.round(210-120*t)+',70,'+a+')';ctx.fillRect(Math.round(ex),Math.round(ey),px*0.7,px*0.7);
  }
  ctx.restore();
}
function menuFore(){
  const pan=Math.sin(menuT*0.12)*28*U,gy=H*0.335,S=150*U,y=gy+60*U;
  menuTree(-20*U-pan*1.1,y,S,false,0.008,0.5);
  menuTree(W+20*U-pan*1.1,y+10*U,S,true,0.008,2.5);
  {const cx=W/2,cy=H*0.4,rg=ctx.createRadialGradient(cx,cy,W*0.42,cx,cy,H*0.62);rg.addColorStop(0,'rgba(2,6,4,0)');rg.addColorStop(1,'rgba(2,6,4,0.62)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);}
}
function renderMenu(){
  menuBg();
  const st=stateT,ty0=H*0.125+SAT*0.5;
  const tk=easeOutBack(clamp(st/0.55,0,1)),ty=ty0-(1-tk)*70*U+Math.sin(menuT*1.6)*1.8*U;
  {const gl=ctx.createRadialGradient(W/2,ty,0,W/2,ty,150*U);gl.addColorStop(0,'rgba(255,200,90,'+(0.16+0.05*Math.sin(menuT*2))+')');gl.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=gl;ctx.fillRect(0,ty-150*U,W,300*U);}
  ctx.globalAlpha=clamp(st/0.3,0,1);
  ttl('Nightfall',W/2,ty,66*U,'#ffd86b','center',W-40);
  {let f=66*U;ctx.font=f+'px '+FT;const w0=ctx.measureText('Nightfall').width;if(w0>W-40)f=Math.floor(f*(W-40)/w0);ctx.font=f+'px '+FT;ctx.textAlign='center';ctx.textBaseline='middle';
   const tw=ctx.measureText('Nightfall').width,ph=(menuT%4.2)/1.2;
   if(ph<1){const bx=W/2-tw/2-40*U+ph*(tw+80*U),gr=ctx.createLinearGradient(bx-26*U,ty-f*0.5,bx+26*U,ty+f*0.5);
     gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,'rgba(255,255,255,0.9)');gr.addColorStop(1,'rgba(255,255,255,0)');
     ctx.fillStyle=gr;ctx.fillText('Nightfall',W/2,ty);}
   for(let i=0;i<4;i++){const a=Math.max(0,Math.sin(menuT*2.1+i*1.9)),sx=W/2+(hash(i,21)-0.5)*tw*0.95,sy=ty+(hash(i,22)-0.6)*f*0.7;
     if(a>0.05){ctx.fillStyle='rgba(255,246,196,'+a+')';const L=(3+4*a)*U;ctx.fillRect(sx-L,sy-1,L*2,2);ctx.fillRect(sx-1,sy-L,2,L*2);}}}
  const rw=Math.min(210*U,W-90),rh=26*U,ry=ty+44*U;
  ctx.globalAlpha=clamp((st-0.2)/0.3,0,1);
  uiFrame(W/2-rw/2,ry-rh/2,rw,rh,'danger',false,false);
  spaced('SURVIVORS',W/2,ry+1,13*U,'#f8efd2',5*U);
  ctx.globalAlpha=clamp((st-0.15)/0.4,0,1);
  const hb=Math.sin(menuT*2)*1.5,hy=H*0.36;
  ctx.fillStyle='rgba(2,8,5,0.45)';ctx.beginPath();ctx.ellipse(W/2,hy+56*U,34*U,9*U,0,0,TAU);ctx.fill();
  menuCamp(hy,hb);
  menuFore();
  ctx.globalAlpha=1;
  signpost(st);
  icon('coin',16*U,H-SAB-10*U,16*U);stxt(String(save.gold),26*U,H-SAB-9*U,9*U,'#ffd34d','left');
  txt('BEST '+fmtTime(save.best),W/2,H-SAB-8*U,7.5*U,'#a9c4b0');
  txt('v'+VERSION,W-10*U,H-SAB-8*U,7*U,'#6f8a7c','right');
  renderToasts();
}

function plainHeader(title,col){
  ttl(title,22*U,SAT+30*U,36*U,col||'#ffd86b','left',W-40*U);
  return SAT+64*U;
}
function signpost(st){
  const y0=H*0.452,yb=H-SAB-30*U,cx=W/2,g=7*U;
  const fl=0.8+0.2*Math.sin(menuT*13)*Math.sin(menuT*5.3+1);
  signpostBase(y0,yb,fl);
  const shopOK=hasU('shop'),done=ACH.filter(a=>save.ach[a.id]).length,nu=nUnclaimed();
  const rows=[
    {l:'PLAY',dir:1,w:0.72,h:1.3,wood:'play',size:21,glow:1,fn:()=>{state='levels';}},
    {l:shopOK?'SHOP':'SHOP LOCKED',dir:-1,w:0.6,wood:shopOK?'b':'dead',size:12,ico:shopOK?'coin':'lock',fn:()=>{
      if(shopOK){state='shop';scrollY=0;armed=null;}else toasts.push({title:'Shop locked',sub:save.ach.first_steps?'Claim "Into the Woods" in Achievements':'Survive 2 minutes to unlock',t:3});}},
    {l:'ACHIEVEMENTS '+done+'/'+ACH.length,dir:1,w:0.8,wood:nu?'gold':'a',size:10.5,ico:'star',badge:nu||0,fn:()=>goScreen('ach')},
    {l:'BESTIARY',dir:-1,w:0.56,wood:'a',size:11,ico:'paw',fn:()=>goScreen('best')},
    {l:'GLOSSARY',dir:1,w:0.62,wood:'b',size:11,ico:'book',fn:()=>goScreen('gloss')}
  ];
  const last=0.92,hs=[1.3,1,1,1,1],tot=hs.reduce((a,b)=>a+b,0)+last;
  const avail=yb-30*U-(y0+44*U)-g*rows.length;
  const hu=clamp(avail/tot,34*U,56*U);
  let y=y0+44*U;
  rows.forEach((r,i)=>{
    const h=hu*hs[i],w=Math.min(W*r.w,272*U),x=r.dir>0?cx-w*0.34:cx-w*0.66;
    const rot=(i%2?-1:1)*(0.012+0.006*(i%3))+Math.sin(menuT*0.9+i*1.7)*0.0045;
    inBegin(st-0.25,i,26);
    plankBtn(x,y,w,h,r.dir,r.l,r.fn,{wood:r.wood,size:r.size*U,ico:r.ico,badge:r.badge,glow:r.glow,rot,noburst:i>0});
    ctx.restore();
    y+=h+g;
  });
  const h2=hu*last,w2=Math.min(W*0.4,160*U);
  inBegin(st-0.25,5,26);
  plankBtn(cx-w2*0.96,y,w2,h2,-1,'STATS',()=>{state='stats';scrollY=0;},{wood:'b',size:10*U,rot:-0.02+Math.sin(menuT*0.8)*0.004,noburst:1});
  plankBtn(cx-w2*0.04,y+4*U,w2,h2,1,'SETTINGS',()=>{state='settings';},{wood:'a',size:10*U,rot:0.018+Math.sin(menuT*0.8+2)*0.004,noburst:1});
  ctx.restore();
}
function renderSettings(){
  menuBg();dim(0.74);
  ttl('Settings',22*U,SAT+36*U,40*U,'#ffd86b','left',W-60*U);
  // stitched leather panel
  const bx=10*U,by=SAT+56*U,bw=W-20*U,bh=H-SAB-by-64*U,pu=PU();
  ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(bx+3*U,by+4*U,bw,bh);
  ctx.fillStyle='#120a08';ctx.fillRect(bx-pu,by-pu,bw+pu*2,bh+pu*2);
  ctx.fillStyle='#3b2a20';ctx.fillRect(bx,by,bw,bh);
  ctx.fillStyle='#4a3628';ctx.fillRect(bx,by,bw,3*U);
  for(let i=0;i<70;i++){const hx=bx+hash(i,41)*bw,hy=by+hash(i,42)*bh;ctx.fillStyle=hash(i,43)>0.5?'rgba(0,0,0,0.12)':'rgba(255,220,170,0.05)';ctx.fillRect(Math.round(hx),Math.round(hy),Math.round(hash(i,44)*14*U+4),Math.max(1,Math.round(pu*0.7)));}
  ctx.fillStyle='rgba(214,170,106,0.75)';
  const st=7*U,ins=7*U;
  for(let xx=bx+ins;xx<bx+bw-ins;xx+=st){ctx.fillRect(Math.round(xx),Math.round(by+ins),Math.round(st*0.55),Math.max(1,Math.round(pu*0.8)));ctx.fillRect(Math.round(xx),Math.round(by+bh-ins),Math.round(st*0.55),Math.max(1,Math.round(pu*0.8)));}
  for(let yy=by+ins;yy<by+bh-ins;yy+=st){ctx.fillRect(Math.round(bx+ins),Math.round(yy),Math.max(1,Math.round(pu*0.8)),Math.round(st*0.55));ctx.fillRect(Math.round(bx+bw-ins),Math.round(yy),Math.max(1,Math.round(pu*0.8)),Math.round(st*0.55));}
  const x0=bx+20*U,x1=bx+bw-20*U;
  let y=by+34*U;
  const sect=(t)=>{chalk(t,x0,y,7.5*U,'#d49a64','left');dotted(x0+ctx.measureText(t).width+8*U,x1,y,'rgba(212,154,100,0.5)');y+=22*U;};
  sect('SOUND');
  const slider=(label,key)=>{
    chalk(label,x0,y,9*U,'#f1e6cf','left');
    const v=save[key]??1;chalk(Math.round(v*100)+'%',x1,y,9*U,'#ffc477','right');
    const ty=y+18*U,tw=x1-x0-14*U,n=10,th=6*U;
    // twisted rope track
    ctx.fillStyle='#0a0604';ctx.fillRect(x0-2,ty-th/2-2,tw+4,th+4);
    const seg=Math.max(3,Math.round(4*U)),fw=Math.round(tw*v);
    for(let xx=0,k=0;xx<tw;xx+=seg,k++){const lit=xx<fw;ctx.fillStyle=lit?(k%2?'#e0903f':'#ffc477'):(k%2?'#5a4636':'#6e5844');ctx.fillRect(Math.round(x0+xx),Math.round(ty-th/2+(k%2?1:0)),Math.min(seg,tw-xx),Math.round(th-1));}
    ctx.fillStyle='rgba(0,0,0,0.5)';for(let i=0;i<=n;i++)ctx.fillRect(Math.round(x0+tw*i/n)-1,Math.round(ty+th/2+3*U),2,Math.round(3*U));
    const sw2=Math.sin(menuT*2.2+key.length)*1.5*U;
    const lg=ctx.createRadialGradient(x0+fw,ty+9*U,0,x0+fw,ty+9*U,26*U);lg.addColorStop(0,'rgba(255,190,90,'+(0.25*v+0.05)+')');lg.addColorStop(1,'rgba(255,190,90,0)');ctx.fillStyle=lg;ctx.fillRect(x0+fw-30*U,ty-20*U,60*U,60*U);
    ctx.fillStyle='#120a08';ctx.fillRect(Math.round(x0+fw-1),Math.round(ty),2,Math.round(5*U));
    icon('lantern',x0+fw+sw2*0.4,ty+14*U,26*U);
    const fill=Math.round(v*n);
    for(let i=0;i<n;i++)hitRow(x0+i*tw/n,y-8*U,tw/n,50*U,()=>{save[key]=(i+1)/n;if(i===0&&fill===1)save[key]=0;persist();applyVol();sfx('coin');});
    y+=58*U;
  };
  slider('MUSIC','vmus');slider('SOUND EFFECTS','vsfx');
  y+=2*U;sect('GAME');
  // lamp indicators instead of switches
  const tog=(label,sub,key,inv)=>{
    const on=inv?!save[key]:!!save[key],h=48*U,rx=bx+10*U,rw=bw-20*U,pr=hitRow(rx,y-h/2+4*U,rw,h,()=>{save[key]=!save[key];persist();if(key==='mute'&&!save.mute)sfx('coin');});
    if(pr){ctx.fillStyle='rgba(255,200,120,0.09)';ctx.fillRect(rx,y-h/2+4*U,rw,h);}
    const lr=10*U,lx=x0+lr,ly=y+3*U;
    if(on){const g2=ctx.createRadialGradient(lx,ly,0,lx,ly,34*U);g2.addColorStop(0,'rgba(255,170,70,0.42)');g2.addColorStop(1,'rgba(255,170,70,0)');ctx.fillStyle=g2;ctx.fillRect(lx-36*U,ly-36*U,72*U,72*U);}
    pdisc(lx,ly,lr+pu,'#120a08');pdisc(lx,ly,lr,on?'#a8541e':'#4a4046');pdisc(lx,ly-lr*0.08,lr*0.72,on?'#ffb347':'#6a5f66');
    if(on)pdisc(lx-lr*0.22,ly-lr*0.3,lr*0.22,'#fff3c8');
    chalk(label,x0+lr*2+14*U,y-3*U,9.5*U,'#f1e6cf','left');chalk(sub,x0+lr*2+14*U,y+13*U,6.8*U,'#a79b8f','left');
    chalk(on?'ON':'OFF',x1,y+3*U,8*U,on?'#ffc477':'#7d7274','right');
    dotted(x0,x1,y+h/2-3*U,'rgba(255,255,255,0.1)');
    y+=h;
  };
  tog('Music','Background music','nomus',1);tog('Sound effects','Hits, pickups and menus','mute',1);
  tog('Screen shake','Camera shake on hits and bosses','noshake',1);tog('Damage numbers','Turn off for a cleaner screen','nonums',1);
  tog('Battery saver','30 frames per second: cooler and longer battery','fps30');
  tog('Low effects','Fewer particles, helps older phones','lowfx');
  y+=6*U;sect('HOW TO PLAY');
  for(const t of ['Drag anywhere to move. Your weapons fire on their own.','Collect gems to level up and pick new weapons.','Survive until dawn. Bosses arrive on a timer.','Max out a weapon and it may evolve into something fiercer.']){
    ctx.fillStyle='#d49a64';ctx.fillRect(Math.round(x0+2*U),Math.round(y-3*U),Math.round(3*U),Math.round(3*U));
    chalk(t,x0+12*U,y,7*U,'#cfc3b3','left',x1-x0-12*U);y+=17*U;
  }
  chalk('Nightfall Survivors  v'+VERSION,W/2,by+bh-16*U,7*U,'#8b7a6a','center');
  backBtn();renderToasts();
}
function renderStats(){
  menuBg();dim(0.7);
  const bx=10*U,by=SAT+8*U,bw=W-20*U,bh=H-SAB-by-62*U;
  const sl=slateBoard(bx,by,bw,bh);nailsAt(bx,by,bw,bh);
  const bestK=Object.keys(save.bes).sort((a,b)=>save.bes[b]-save.bes[a])[0];
  const favW=Object.keys(save.wused).sort((a,b)=>save.wused[b]-save.wused[a])[0];
  const bn=k=>{const b=BEST.find(q=>q.k===k);return b?b.name:(ETYPES[k]&&ETYPES[k].name)||k;};
  const S=save.stats,done=ACH.filter(a=>save.ach[a.id]).length;
  const secs=[
    ['Runs',[['Runs played',save.runs],['Victories',save.wins],['Best survival',fmtTime(save.best)],['Best endless',fmtTime(save.bestEndless||0)],['Graveyard best',fmtTime(save.lv2.best)],['Graveyard endless',fmtTime(save.lv2.bestEndless)]]],
    ['Combat',[['Enemies defeated',S.kills],['Beasts',S.beasts],['Hunters',S.hunters],['Spirits',S.spirits],['Champions',S.elites],['Elites slain',S.hunted||0],['Ambushes survived',S.frenzies],['Health restored',Math.round(S.heal)],['Most defeated',bestK?bn(bestK)+' ('+save.bes[bestK]+')':'-']]],
    ['Collection',[['Achievements',done+' / '+ACH.length],['Bestiary',nBes()+' / '+BEST.length],['Glossary',nSeen()+' / '+GLOSS_TOTAL],['Favourite weapon',favW&&WDEF[favW]?WDEF[favW].name:'-'],['Gold',save.gold]]]
  ];
  const rh=25*U,hh=34*U,px=sl.x+14*U,pr=sl.x+sl.w-14*U,top=sl.y+52*U,bottom=sl.y+sl.h-6*U;
  let total=0;for(const s of secs)total+=hh+s[1].length*rh+8*U;
  total+=34*U;
  scrollMax=Math.max(0,total-(bottom-top));
  ttl('Stats',sl.x+sl.w/2,sl.y+28*U,34*U,'#fff6dc','center',sl.w-30*U);
  ctx.save();ctx.beginPath();ctx.rect(sl.x,top-4*U,sl.w,bottom-top+4*U);ctx.clip();
  let y=top-scrollY;
  for(const[t,rows]of secs){
    chalk(t.toUpperCase(),px,y+10*U,8.5*U,'#f2c76a','left');
    ctx.fillStyle='rgba(242,199,106,0.55)';for(let xx=px;xx<pr;xx+=3)ctx.fillRect(xx,y+22*U+Math.round(Math.sin(xx*0.18)*1.2),2,1);
    y+=hh;
    if(t==='Runs'){
      // tally marks for every run played
      const n=Math.min(save.runs,40),groups=Math.ceil(n/5);
      for(let gi=0;gi<groups;gi++){
        const cnt=Math.min(5,n-gi*5),gx=px+gi*30*U;
        ctx.fillStyle='#ece7d6';for(let k=0;k<Math.min(4,cnt);k++)ctx.fillRect(Math.round(gx+k*5*U),Math.round(y-8*U),2,Math.round(14*U));
        if(cnt===5){ctx.save();ctx.translate(gx+8*U,y-1*U);ctx.rotate(-0.55);ctx.fillRect(Math.round(-14*U),0,Math.round(28*U),2);ctx.restore();}
      }
      if(save.runs>40)chalk('+'+(save.runs-40),px+groups*30*U+4*U,y,8*U,'#ece7d6','left');
      if(!n)chalk('no runs yet',px,y,8*U,'#8d9aa0','left');
      y+=22*U;
    }
    for(const rw of rows){
      chalk(rw[0],px,y+rh/2,8.5*U,'#d8d6c9','left');
      const val=String(rw[1]);ctx.font=fpx(9*U)+'px '+FU;const vw=ctx.measureText(val).width;ctx.font=fpx(8.5*U)+'px '+FU;const lw=ctx.measureText(rw[0]).width;
      dotted(px+lw+6*U,pr-vw-8*U,y+rh/2+3*U,'rgba(216,214,201,0.3)');
      chalk(val,pr,y+rh/2,9*U,'#fff3c4','right');
      y+=rh;
    }
    y+=8*U;
  }
  ctx.restore();
  drawScrollbar(top,bottom,'#f2c76a');
  backBtn();renderToasts();
}
let lvSel=1;
function mapInk(name,fr,x,y,S,col,a){ctx.globalAlpha=a;drawPix(name,fr,x,y,S,false,col,1);ctx.globalAlpha=1;}
function renderLevels(){
  menuBg();dim(0.78);
  ttl('Choose a Trail',22*U,SAT+30*U,34*U,'#ffd86b','left',W-40*U);
  const sx=10*U,sy=SAT+56*U,sw=W-20*U,sh=H-SAB-sy-60*U;
  parchment(sx,sy,sw,sh,7);
  const mapH=sh*0.5,l2=hasU('level2'),INK='#4a3522';
  const pt=(fx,fy)=>({x:sx+sw*fx,y:sy+14*U+mapH*fy});
  const camp=pt(0.14,0.86),n1=pt(0.38,0.6),n2=pt(0.72,0.27);
  // scenery inked onto the map
  const mt=pt(0.12,0.2);
  ctx.strokeStyle='rgba(74,53,34,0.7)';ctx.lineWidth=2;ctx.lineJoin='miter';
  for(const[dx,s]of[[0,1],[34,0.8],[62,0.95]]){ctx.beginPath();ctx.moveTo(mt.x+dx*U-22*U*s,mt.y+16*U);ctx.lineTo(mt.x+dx*U,mt.y-14*U*s);ctx.lineTo(mt.x+dx*U+22*U*s,mt.y+16*U);ctx.stroke();
    ctx.beginPath();ctx.moveTo(mt.x+dx*U,mt.y-14*U*s);ctx.lineTo(mt.x+dx*U+4*U,mt.y+16*U);ctx.stroke();}
  ctx.strokeStyle='rgba(88,126,140,0.65)';ctx.lineWidth=3*U;ctx.beginPath();
  for(let i=0;i<=24;i++){const t=i/24,rx=sx+sw*(0.55+0.42*t),ry=sy+14*U+mapH*(0.98-0.5*t)+Math.sin(t*9+menuT*0.6)*3*U;i?ctx.lineTo(rx,ry):ctx.moveTo(rx,ry);}ctx.stroke();
  for(let i=0;i<8;i++){const a=hash(i,1)*TAU,r=(30+hash(i,2)*18)*U;mapInk('tree',0,n1.x+Math.cos(a)*r,n1.y+Math.sin(a)*r*0.7+4*U,(18+hash(i,3)*8)*U,'#4d6a3c',0.8);}
  for(let i=0;i<5;i++){const a=hash(i,11)*TAU,r=(32+hash(i,12)*16)*U;mapInk(i%2?'deadtree':'crypt',0,n2.x+Math.cos(a)*r,n2.y+Math.sin(a)*r*0.7,(i%2?20:18)*U,'#5a4470',0.8);}
  // dotted trail: camp -> forest -> graveyard, footprints that pulse along it
  const pathPts=[camp,{x:camp.x+sw*0.1,y:camp.y-mapH*0.18},n1,{x:n1.x+sw*0.2,y:n1.y-mapH*0.02},n2];
  const seg=[];for(let i=0;i<pathPts.length-1;i++)seg.push([pathPts[i],pathPts[i+1]]);
  let di=0;
  for(let s=0;s<seg.length;s++){
    const[a,b]=seg[s],L=Math.hypot(b.x-a.x,b.y-a.y),nn=Math.floor(L/(9*U));
    for(let k=1;k<nn;k++){
      const t=k/nn,px=a.x+(b.x-a.x)*t,py=a.y+(b.y-a.y)*t,nx=-(b.y-a.y)/L,ny=(b.x-a.x)/L,off=(di%2?1:-1)*2.4*U;
      const locked=(s>=2&&!l2);
      const al=locked?0.18:0.35+0.4*Math.max(0,Math.sin(menuT*3-di*0.5));
      ctx.fillStyle='rgba(74,53,34,'+al+')';ctx.fillRect(Math.round(px+nx*off),Math.round(py+ny*off),Math.round(3*U),Math.round(4*U));di++;
    }
  }
  // camp fire mark
  mapInk('ic_star',0,camp.x,camp.y,1,'#000',0);
  ctx.fillStyle='#8a3a1e';ctx.fillRect(Math.round(camp.x-5*U),Math.round(camp.y-8*U),Math.round(10*U),Math.round(10*U));ctx.fillStyle='#e8913f';ctx.fillRect(Math.round(camp.x-3*U),Math.round(camp.y-12*U),Math.round(6*U),Math.round(9*U));ctx.fillStyle='#ffd34d';ctx.fillRect(Math.round(camp.x-1*U),Math.round(camp.y-9*U),Math.round(2*U),Math.round(5*U));
  ink('camp',camp.x,camp.y+12*U,10*U,INK,'center');
  // compass
  {const c=pt(0.86,0.12);ctx.fillStyle='rgba(74,53,34,0.75)';ctx.beginPath();ctx.moveTo(c.x,c.y-16*U);ctx.lineTo(c.x+4*U,c.y);ctx.lineTo(c.x,c.y+16*U);ctx.lineTo(c.x-4*U,c.y);ctx.fill();ctx.beginPath();ctx.moveTo(c.x-16*U,c.y);ctx.lineTo(c.x,c.y+4*U);ctx.lineTo(c.x+16*U,c.y);ctx.lineTo(c.x,c.y-4*U);ctx.fill();ink('N',c.x,c.y-24*U,10*U,INK,'center');}
  // level seals
  const nodes=[{n:n1,lv:1,spr:'tree',col:'#3f7a49',nm:'THE WHISPERING FOREST'},{n:n2,lv:2,spr:'crypt',col:'#6a4a9a',nm:'THE HAUNTED GRAVEYARD'}];
  for(const o of nodes){
    const lockd=o.lv===2&&!l2,sel=lvSel===o.lv,r=(sel?24:21)*U,bob=sel?Math.sin(menuT*3)*1.5*U:0,cy=o.n.y+bob;
    buttons.push({x:o.n.x-34*U,y:o.n.y-34*U,w:68*U,h:68*U,fn:()=>{lvSel=o.lv;if(lockd)toasts.push({title:'Level 2 is locked',sub:'Defeat the Elder Stag in the forest',t:2.5});},quiet:1});
    ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.ellipse(o.n.x+3*U,cy+r*0.8,r,r*0.5,0,0,TAU);ctx.fill();
    if(sel){const pul=1+0.1*Math.sin(menuT*4);ctx.strokeStyle='rgba(168,58,44,'+(0.55+0.3*Math.sin(menuT*4))+')';ctx.lineWidth=2*U;ctx.beginPath();ctx.arc(o.n.x,cy,(r+7*U)*pul,0,TAU);ctx.stroke();}
    pdisc(o.n.x,cy,r+PU(),'#1b120d');pdisc(o.n.x,cy,r,lockd?'#6b6670':o.col);pdisc(o.n.x,cy-r*0.18,r*0.78,lockd?'#7d7882':o.col==='#3f7a49'?'#4f9459':'#7d5cb0');
    if(lockd)icon('lock',o.n.x,cy,22*U);else drawPix(o.spr,0,o.n.x,cy,(o.lv===1?26:24)*U,false,'#f4e8c8',1);
    if(sel){ctx.fillStyle='#1b120d';ctx.fillRect(Math.round(o.n.x-1),Math.round(cy-r-22*U),3,Math.round(22*U));ctx.fillStyle='#c0392b';ctx.beginPath();ctx.moveTo(o.n.x+2,cy-r-22*U);ctx.lineTo(o.n.x+16*U,cy-r-16*U);ctx.lineTo(o.n.x+2,cy-r-10*U);ctx.fill();}
    ink(lockd?'? ? ?':o.nm.replace('THE ','').split(' ')[0],o.n.x,cy+r+13*U,9*U,INK,'center');
  }
  // fog over the locked graveyard
  if(!l2){for(let i=0;i<6;i++){const fx=n2.x+Math.sin(menuT*0.35+i*1.9)*24*U+(i-3)*8*U,fy=n2.y+Math.cos(menuT*0.3+i*1.3)*10*U+(i%2?8:-8)*U,fg=ctx.createRadialGradient(fx,fy,0,fx,fy,40*U);fg.addColorStop(0,'rgba(216,196,150,0.55)');fg.addColorStop(1,'rgba(216,196,150,0)');ctx.fillStyle=fg;ctx.fillRect(fx-42*U,fy-42*U,84*U,84*U);}}
  // info block for the selected trail
  const iy=sy+14*U+mapH+4*U;
  ctx.fillStyle='rgba(74,53,34,0.5)';for(let xx=sx+16*U;xx<sx+sw-16*U;xx+=8*U)ctx.fillRect(Math.round(xx),Math.round(iy),Math.round(4*U),2);
  const lv=lvSel,locked=lv===2&&!l2,cleared=lv===1?(save.wins>0||save.ach.forest_clear):(save.lv2.wins>0||save.ach.graveyard_clear),bestT=lv===1?save.best:save.lv2.best;
  const ix=sx+20*U;
  ink('TRAIL '+lv,ix,iy+18*U,10*U,'#8a6a46','left');
  ink(locked?'Sealed by fog':lv===1?'The Whispering Forest':'The Haunted Graveyard',ix,iy+42*U,28*U,INK,'left',sw-40*U);
  if(locked){
    ink('Defeat the Elder Stag to find the way.',ix,iy+72*U,13*U,'#6a4e30','left',sw-40*U);
  }else{
    ink('Best night  '+fmtTime(bestT),ix,iy+70*U,14*U,'#6a4e30','left');
    ink(lv===1?'Hold until dawn. The Elder Stag waits at the end.':'The dead rise in crowds. A Lich keeps the gate.',ix,iy+92*U,11*U,'#8a6a46','left',sw-40*U);
    if(cleared){ctx.save();ctx.translate(sx+sw-82*U,iy+52*U);ctx.rotate(-0.2);ctx.strokeStyle='rgba(168,58,44,0.85)';ctx.lineWidth=2*U;ctx.strokeRect(-44*U,-14*U,88*U,28*U);ctx.strokeRect(-41*U,-11*U,82*U,22*U);ctx.fillStyle='rgba(168,58,44,0.9)';ctx.font=fpx(10*U)+'px '+FU;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CLEARED',0,1);ctx.restore();}
    // run modifiers as wax seals
    const my=iy+144*U,r=17*U;
    ink('Run seals',ix,my-30*U,12*U,'#8a6a46','left');
    Object.keys(MODS).forEach((k,i)=>{
      const m=MODS[k],un=hasU('mod:'+k),on=un&&save.mods[k],cx2=ix+r+i*(r*2+28*U);
      buttons.push({x:cx2-r-8*U,y:my-r-6*U,w:r*2+16*U,h:r*2+30*U,fn:()=>{if(un){save.mods[k]=!save.mods[k];persist();toasts.push({title:m.name+(save.mods[k]?' ON':' OFF'),sub:m.desc,t:2.5});}else toasts.push({title:m.name,sub:'Locked: see Achievements',t:2});},quiet:1});
      pdisc(cx2+2*U,my+3*U,r,'rgba(0,0,0,0.3)');pdisc(cx2,my,r+PU(),'#1b120d');pdisc(cx2,my,r,on?'#7a3fb8':un?'#9a5a32':'#6b6670');pdisc(cx2,my-r*0.15,r*0.76,on?'#9a62d8':un?'#b8733f':'#7d7882');
      if(un)drawPix('ic_'+m.icon,0,cx2,my,r*1.25,false,on?'#fff1c0':'#f0dcb8',1);else icon('lock',cx2,my,r*1.1);
      if(on){ctx.strokeStyle='#ffd34d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx2,my,r+5*U,0,TAU);ctx.stroke();}
      ink(un?m.name:'locked',cx2,my+r+13*U,9*U,on?'#5a2f8a':'#6a4e30','center');
    });
    const by2=sy+sh-52*U,bh=40*U;
    plankBtn(sx+16*U,by2,cleared?sw*0.5:sw-32*U,bh,1,'START',()=>newGame(false,lv),{wood:'play',size:15*U,glow:1,px:sx+16*U,rot:-0.004});
    if(cleared)plankBtn(sx+sw*0.5+22*U,by2+3*U,sw*0.5-38*U,bh-6*U,1,'ENDLESS',()=>newGame(true,lv),{wood:'dead',size:11*U,px:sx+sw*0.5+22*U,rot:0.006});
  }
  backBtn();renderToasts();
}
/* ---- ribbon bookmarks + shared header for Achievements / Glossary / Bestiary ---- */
const SCR={
  ach:{title:'Achievements',acc:'#ffd34d',acc2:'#b9832a',rib:['#b8892f','#e0b455','#7b5719'],ico:'star',tab:'MEDALS',tint:[40,26,14]},
  gloss:{title:'Glossary',acc:'#7be0e8',acc2:'#2a6f73',rib:['#2a6a78','#4ca0ae','#17404c'],ico:'book',tab:'GLOSSARY',tint:[10,34,44]},
  best:{title:'Bestiary',acc:'#ff8a78',acc2:'#8c2d30',rib:['#8c2d40','#c4546a','#581a2a'],ico:'paw',tab:'BESTIARY',tint:[48,12,22]}
};
function ribbon(x,y,w,h,c,notch){
  const p=PU(),n=Math.max(2,Math.round(notch/p));
  const shape=(g,col)=>{ctx.fillStyle=col;ctx.fillRect(x+g,y,w-2*g,h-notch);
    for(let k=0;k<n;k++){const cut=((k+1)/n)*w*0.22,yy=y+h-notch+k*p;ctx.fillRect(x+g,yy,Math.max(0,w/2-cut-g),p);ctx.fillRect(x+w/2+cut,yy,Math.max(0,w/2-cut-g),p);}};
  ctx.save();ctx.translate(p*1.5,p*2);ctx.globalAlpha=0.35;shape(0,'#000');ctx.restore();
  shape(0,'#0a0812');shape(p,c[0]);
  ctx.fillStyle=c[1];ctx.fillRect(x+p,y,p*2,h-notch);ctx.fillStyle=c[2];ctx.fillRect(x+w-p*3,y,p*2,h-notch);
}
const scrKey=()=>state==='ach'?'ach':codexTab==='g'?'gloss':'best';
function goScreen(k){
  scrollY=0;scrollV=0;dexSel=null;achSel=null;
  if(k==='ach')state='ach';else{state='codex';codexTab=k==='gloss'?'g':'b';}
}
function scrBg(sc){
  menuBg();dim(0.74);
  ctx.fillStyle=gradV(0,H,[[0,'rgba('+sc.tint+',0.55)'],[0.5,'rgba('+sc.tint+',0.15)'],[1,'rgba('+sc.tint+',0.05)']]);ctx.fillRect(0,0,W,H);
}
function scrHeader(key,done,total){
  const sc=SCR[key],mg=14*U,gap=6*U,tw=(W-2*mg-2*gap)/3;
  ['ach','gloss','best'].forEach((k,i)=>{
    const s2=SCR[k],on=k===key,x=mg+i*(tw+gap),hh=(on?64:46)*U,y=SAT-4*U,bob=on?0:Math.sin(menuT*1.2+i)*0.8*U;
    buttons.push({x,y,w:tw,h:hh,fn:()=>{if(!on)goScreen(k);},quiet:1});
    ctx.save();ctx.globalAlpha=on?1:0.72;
    ribbon(x,y+bob,tw,hh,on?s2.rib:['#3a3650','#55506f','#26233a'],12*U);
    icon(s2.ico,x+tw/2,y+bob+hh*0.4-(on?2*U:0),on?22*U:16*U);
    stxt(s2.tab,x+tw/2,y+bob+hh*0.4+(on?19*U:14*U),on?6.8*U:6*U,on?'#ffffff':'#b8b4cc');
    ctx.restore();
  });
  const ty=SAT+82*U;
  ttl(sc.title,22*U,ty,36*U,key==='ach'?'#ffd86b':sc.acc,'left',W*0.62);
  const num=String(done);ctx.font=Math.round(30*U)+'px '+FT;ctx.textAlign='right';ctx.textBaseline='middle';
  const tot='/'+total,tws=ctx.measureText(tot).width;
  ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillText(num,W-22*U-tws+1.5,ty+1.5);ctx.fillStyle='#fff3c4';ctx.fillText(num,W-22*U-tws,ty);
  txt(tot,W-22*U,ty+6*U,9*U,'#9a93b3','right');
  const ry=ty+26*U,rw=W-44*U,rx=22*U,rh=6*U;
  ctx.fillStyle='#0a0812';ctx.fillRect(rx-2,ry-2,rw+4,rh+4);ctx.fillStyle='#2a2440';ctx.fillRect(rx,ry,rw,rh);
  const f=total?Math.round(rw*done/total):0;ctx.fillStyle=sc.acc2;ctx.fillRect(rx,ry,f,rh);ctx.fillStyle=sc.acc;ctx.fillRect(rx,ry,f,Math.max(2,rh/3));
  return ry+rh+14*U;
}
function fadeEdges(top,bottom,sc){
  const c='rgba(10,8,18,',h=16*U;
  ctx.fillStyle=gradV(top,top+h,[[0,c+'0.85)'],[1,c+'0)']]);ctx.fillRect(0,top,W,h);
  ctx.fillStyle=gradV(bottom-h,bottom,[[0,c+'0)'],[1,c+'0.85)']]);ctx.fillRect(0,bottom-h,W,h);
}
function secHead(x,y,w,title,count,col){
  chalk(title,x,y+12*U,7.8*U,col,'left');
  ctx.font=fpx(7.8*U)+'px '+FU;const tw=ctx.measureText(title).width;
  dotted(x+tw+8*U,x+w-(count!==undefined?30*U:0),y+14*U,'rgba(255,255,255,0.16)');
  if(count!==undefined)chalk(count,x+w,y+12*U,7.5*U,'#9a93b3','right');
}
const PROG={
  beast_hunter:()=>[save.stats.beasts,150],veteran:()=>[save.runs,10],trigger_happy:()=>[save.stats.kills,1000],second_wind:()=>[save.stats.heal,250],
  moonlit:()=>[save.stats.hunters,300],spirit_breaker:()=>[save.stats.spirits,250],elite_hunter:()=>[save.stats.elites,10],frenzied:()=>[save.stats.frenzies,6],
  naturalist:()=>[nBes(),4],field_guide:()=>[nBes(),7],bestiary_full:()=>[nBes(),BEST.length],collector:()=>[nSeen(),6],curator:()=>[nSeen(),GLOSS_TOTAL],
  prismatic:()=>[Object.keys(save.elites).length,4]
};
function nextUnlock(){
  let best=null,bf=-1;
  for(const a of ACH){
    if(save.ach[a.id])continue;
    const rw=a.rw||'';if(!/^(weapon|passive|mod):/.test(rw))continue;
    const pr=PROG[a.id];if(!pr)continue;
    const[c,gl]=pr();if(!gl)continue;
    const f=Math.min(0.999,c/gl);
    if(f>bf){bf=f;best={a,c:Math.min(c,gl),gl,f};}
  }
  return best;
}
let achSel=null;
function medal(cx,cy,r,a,st){
  const got=!!save.ach[a.id],cl=!!save.claimed[a.id],rdy=got&&!cl,p=PU(),pr=a.vis||got?PROG[a.id]&&PROG[a.id]():null;
  if(rdy||cl){ctx.fillStyle='#0a0812';ctx.fillRect(Math.round(cx-r*0.55-p),Math.round(cy+r*0.4),Math.round(r*0.5),Math.round(r*0.95));ctx.fillRect(Math.round(cx+r*0.05-p),Math.round(cy+r*0.4),Math.round(r*0.5),Math.round(r*0.95));
    ctx.fillStyle=cl?'#3f7a8e':'#c0392b';ctx.fillRect(Math.round(cx-r*0.55),Math.round(cy+r*0.4),Math.round(r*0.5-p),Math.round(r*0.9));ctx.fillStyle=cl?'#4f94a8':'#e0503f';ctx.fillRect(Math.round(cx+r*0.05),Math.round(cy+r*0.4),Math.round(r*0.5-p),Math.round(r*0.9));}
  if(rdy){ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(cx,cy,r*0.6,cx,cy,r*1.9);gl.addColorStop(0,'rgba(255,220,120,'+(0.45+0.2*Math.sin(menuT*5))+')');gl.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=gl;ctx.fillRect(cx-r*2,cy-r*2,r*4,r*4);ctx.restore();}
  pdisc(cx+p,cy+p*2,r,'rgba(0,0,0,0.4)');
  pdisc(cx,cy,r+p,'#0a0812');
  if(got){pdisc(cx,cy,r,cl?'#a8812e':'#c99a38');pdisc(cx,cy,r*0.82,cl?'#d8aa48':'#f0c658');pdisc(cx,cy,r*0.68,'#3a2a14');}
  else if(a.vis){pdisc(cx,cy,r,'#4a4c60');pdisc(cx,cy,r*0.82,'#5d6078');pdisc(cx,cy,r*0.68,'#23243a');}
  else{pdisc(cx,cy,r,'#2a2a38');pdisc(cx,cy,r*0.8,'#1b1b28');}
  if(got)achIcon(a.id,cx,cy,r*1.15);
  else if(a.vis){ctx.globalAlpha=0.45;achIcon(a.id,cx,cy,r*1.05);ctx.globalAlpha=1;}
  else txt('?',cx,cy+1,r*0.7,'#4a4a5c');
  if(!got&&pr&&pr[0]>0){ctx.strokeStyle='#6fc58a';ctx.lineWidth=3*U;ctx.lineCap='butt';ctx.beginPath();ctx.arc(cx,cy,r+3*U,-Math.PI/2,-Math.PI/2+TAU*clamp(pr[0]/pr[1],0,1));ctx.stroke();}
  if(rdy)for(let i=0;i<3;i++){const sa=Math.abs(Math.sin(menuT*3+i*2.1)),sx=cx+Math.cos(i*2.1+menuT)*r*1.1,sy=cy+Math.sin(i*2.1+menuT)*r*1.1;ctx.fillStyle='rgba(255,246,196,'+sa+')';ctx.fillRect(sx-1,sy-4,2,8);ctx.fillRect(sx-4,sy-1,8,2);}
}
function renderAch(){
  const sc=SCR.ach;scrBg(sc);
  const done=ACH.filter(a=>save.ach[a.id]).length,nu=nUnclaimed();
  const top0=scrHeader('ach',done,ACH.length);
  const bottom=H-SAB-62*U,mg=14*U,cols=4,cw=(W-2*mg)/cols,chh=96*U;
  let top=top0;
  if(nu>1){plankBtn(W/2-60*U,top-4*U,190*U,36*U,1,'CLAIM ALL ('+nu+')',()=>{for(const a of ACH)claimAch(a);uiBurst(W/2,top+14*U,'#ffd34d',40,220);},{wood:'gold',size:10.5*U,glow:1,px:W/2-60*U,rot:-0.006});top+=44*U;}
  const groups=[
    ['READY TO CLAIM','#ffe58a',ACH.filter(a=>save.ach[a.id]&&!save.claimed[a.id])],
    ['IN PROGRESS','#e8d9a8',ACH.filter(a=>!save.ach[a.id]&&a.vis)],
    ['COMPLETED','#8fe0a0',ACH.filter(a=>save.claimed[a.id])],
    ['SECRET','#9a93b3',ACH.filter(a=>!save.ach[a.id]&&!a.vis)]
  ].filter(gr=>gr[2].length);
  let total=0;for(const gr of groups)total+=28*U+Math.ceil(gr[2].length/cols)*chh+6*U;
  scrollMax=Math.max(0,total-(bottom-top));
  ctx.save();ctx.beginPath();ctx.rect(0,top,W,bottom-top);ctx.clip();
  let y=top-scrollY,idx=0;
  for(const[name,col,list]of groups){
    if(y>-30*U&&y<bottom)secHead(mg+4*U,y,W-2*mg-8*U,name,String(list.length),col);
    y+=28*U;
    list.forEach((a,i)=>{
      const cx=mg+(i%cols)*cw+cw/2,ry=y+Math.floor(i/cols)*chh;idx++;
      if(ry>bottom||ry+chh<top)return;
      const got=!!save.ach[a.id],cl=!!save.claimed[a.id],rdy=got&&!cl,mr=Math.min(28*U,cw*0.34);
      inBegin(stateT,Math.min(idx,10),14);
      buttons.push({x:cx-cw/2,y:ry,w:cw,h:chh,fn:()=>{if(rdy){claimAch(a);uiBurst(cx,ry+mr+6*U,'#ffd34d',26,170);uiBurst(cx,ry+mr+6*U,'#ffffff',8,110);}else achSel=a;},quiet:1});
      medal(cx,ry+mr+6*U,mr,a);
      const nm=got||a.vis?wrap(a.name,cw-4*U,6.2*U):['???'];
      nm.slice(0,2).forEach((l,li)=>txt(l,cx,ry+mr*2+22*U+li*9*U,6.2*U,rdy?'#ffe58a':cl?'#cfd6c0':got?'#ffe58a':'#b8b4cc'));
      ctx.restore();
    });
    y+=Math.ceil(list.length/cols)*chh+6*U;
  }
  ctx.restore();
  fadeEdges(top,bottom,sc);drawScrollbar(top,bottom,sc.acc);
  if(achSel){
    const a=achSel,got=!!save.ach[a.id],cl=!!save.claimed[a.id],show=got||a.vis;
    buttons.length=0;buttons.push({x:0,y:0,w:W,h:H,fn:()=>{achSel=null;}});
    dim(0.66);popBegin(stateT*0+0.32);
    const mw=Math.min(W-36,330*U),mh=250*U,mx=W/2-mw/2,my=(H-mh)/2-10*U;
    parchment(mx,my,mw,mh,11);
    medal(W/2,my+44*U,30*U,a);
    if(show){
      ink(a.name,W/2,my+98*U,26*U,'#3a2614','center',mw-40*U);
      let ly=my+128*U;ctx.font=fpx(8*U)+'px '+FU;
      for(const l of wrap(a.desc,mw-50*U,8*U).slice(0,3)){txt(l,W/2,ly,8*U,'#4a3522');ly+=14*U;}
      const pr=PROG[a.id]?PROG[a.id]():null;
      if(pr&&!cl){const bw2=mw-70*U,bx2=W/2-bw2/2,f=clamp(pr[0]/pr[1],0,1);ctx.fillStyle='#3a2614';ctx.fillRect(bx2,my+mh-70*U,bw2,9*U);ctx.fillStyle='#bfa874';ctx.fillRect(bx2+2,my+mh-70*U+2,bw2-4,9*U-4);ctx.fillStyle=got?'#c99a38':'#4f8a56';ctx.fillRect(bx2+2,my+mh-70*U+2,(bw2-4)*f,9*U-4);txt(Math.min(pr[0],pr[1])+' / '+pr[1],W/2,my+mh-50*U,7*U,'#4a3522');}
      ink('Reward: '+a.rwt,W/2,my+mh-26*U,13*U,cl?'#3f6a3e':'#7a4a1a','center',mw-40*U);
    }else{
      ink('A secret',W/2,my+104*U,26*U,'#3a2614','center');
      txt('Keep playing to uncover it.',W/2,my+140*U,8*U,'#4a3522');
    }
    popEnd();
  }
  if(!achSel)backBtn();
  renderToasts();
}
/* ---- shop: rune stones with hanging price tags ---- */
const SHOPC={hp:'#8c2d40',dmg:'#c4682a',spd:'#3f8a56',mag:'#3a6ea8',xp:'#7a4ab8',gold:'#b8892f',haste:'#2a8aa8',regen:'#3a8a5a',armor:'#4a5e9a',area:'#8a5ab0',crit:'#b83a3a',loot:'#5a9a3a',fate:'#a8683a'};
function tagShape(x,y,w,h,col,g){const p=PU(),ch=Math.round(h*0.3/p)*p;ctx.fillStyle=col;ctx.fillRect(x+g+ch,y+g,w-2*g-2*ch,h-2*g);ctx.fillRect(x+g,y+g+ch,w-2*g,h-2*g-ch);ctx.fillRect(x+g+p,y+g+p,w-2*g-2*p,h-2*g-p);}
function priceTag(cx,y,w,h,label,fn,c,ico,sway){
  const p=PU(),hb={x:cx-w/2,y:y-10*U,w,h:h+10*U,fn};buttons.push(hb);
  const pr=!!(press&&press.b===hb&&press.on);
  ctx.save();ctx.translate(cx,y-8*U);ctx.rotate(sway);ctx.translate(0,pr?p:0);
  ctx.fillStyle='#0a0812';ctx.fillRect(-1,0,2,10*U);
  ctx.translate(-w/2,8*U);
  tagShape(p*1.5,p*2,w,h,'rgba(0,0,0,0.4)',0);
  tagShape(0,0,w,h,'#0a0812',0);tagShape(0,0,w,h,c[2],p);tagShape(0,0,w,h,c[0],p*2);
  ctx.fillStyle=c[1];ctx.fillRect(p*3,p*2,w-p*6,p);
  pdisc(w/2,6*U,2.5*U,'#0a0812');
  ctx.font=fpx(10.5*U)+'px '+FU;
  if(ico)icon(ico,w/2-ctx.measureText(label).width/2-4*U,h*0.62,14*U);
  stxt(label,w/2+(ico?8*U:0),h*0.62,10.5*U,c[3]||'#fff0cf');
  ctx.restore();
}
function renderShop(){
  menuBg();dim(0.76);
  ttl('Shop',22*U,SAT+36*U,42*U,'#ffd86b','left',W*0.5);
  ctx.font=fpx(15*U)+'px '+FU;const gw=ctx.measureText(String(save.gold)).width;
  icon('coin',W-22*U-gw-14*U,SAT+34*U,20*U);stxt(String(save.gold),W-22*U,SAT+35*U,15*U,'#ffd34d','right');
  chalk('Permanent upgrades. They carry into every run.',22*U,SAT+68*U,7*U,'#9a93b3','left');
  const top=SAT+86*U,bottom=H-SAB-62*U,mg=14*U,gap=10*U,tw=(W-2*mg-gap)/2,th=158*U,pitch=th+54*U;
  const rows=Math.ceil(SHOP.length/2);scrollMax=Math.max(0,rows*pitch+10*U-(bottom-top));
  ctx.save();ctx.beginPath();ctx.rect(0,top-6*U,W,bottom-top+6*U);ctx.clip();
  SHOP.forEach((d,i)=>{
    const col=i%2,row=Math.floor(i/2),x=mg+col*(tw+gap),y=top+row*pitch+(col?14*U:0)-scrollY;
    if(y>bottom||y+pitch<top-10*U)return;
    const[m,r]=save.shop[d.id],p=PU(),ac=SHOPC[d.id]||'#8c2d40';
    inBegin(stateT,i,18);
    ctx.save();ctx.translate(x,y);
    cardShape(tw,th,'rgba(0,0,0,0.42)',0,p*2,p*3);cardShape(tw,th,'#0a0812',0);cardShape(tw,th,'#6a6b8e',p);cardShape(tw,th,'#262640',p*3);
    ctx.strokeStyle='#3c3a62';ctx.lineWidth=1;ctx.strokeRect(Math.round(7*U)+0.5,Math.round(7*U)+0.5,Math.round(tw-14*U),Math.round(th-14*U));
    nail(11*U,11*U);nail(tw-11*U,11*U);
    const dcy=44*U,dr=27*U;
    pdisc(tw/2,dcy,dr+p,'#0a0812');pdisc(tw/2,dcy,dr,ac);pdisc(tw/2,dcy+dr*0.1,dr*0.78,'rgba(0,0,0,0.3)');
    icon(d.icon,tw/2,dcy,dr*1.3);
    ctx.font=Math.round(16*U)+'px '+FT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillText(d.name,tw/2+1,88*U+1);ctx.fillStyle='#f8efd2';ctx.fillText(d.name,tw/2,88*U);
    const lk=shopLocked(d),MR=shopMR(d),la=achFor('trait:'+d.id);
    if(lk)txt(la?la.desc:'Locked',tw/2,106*U,6.2*U,'#c9b98a');else txt(shopTxt(d,sval(d.id)),tw/2,106*U,7*U,'#b8e0c0');
    if(!lk)for(let k=0;k<MR;k++){const px=tw/2+(k-(MR-1)/2)*17*U,py=124*U,s2=6*U;ctx.fillStyle='#0a0812';ctx.beginPath();ctx.moveTo(px,py-s2-2);ctx.lineTo(px+s2+2,py);ctx.lineTo(px,py+s2+2);ctx.lineTo(px-s2-2,py);ctx.fill();ctx.fillStyle=k<r?'#f0be50':'#2a2748';ctx.beginPath();ctx.moveTo(px,py-s2);ctx.lineTo(px+s2,py);ctx.lineTo(px,py+s2);ctx.lineTo(px-s2,py);ctx.fill();if(k<r){ctx.fillStyle='#fff1b8';ctx.fillRect(px-1,py-s2+2,2,3);}}
    if(!d.nm&&!lk)for(let k=0;k<MAXM;k++){ctx.globalAlpha=k<m?1:0.25;icon('star',tw/2+(k-(MAXM-1)/2)*14*U,144*U,11*U);ctx.globalAlpha=1;}
    nail(tw/2,th-5*U);
    ctx.restore();
    // price tag hangs below the stone
    const sway=Math.sin(menuT*1.4+i*1.3)*0.025,tcx=x+tw/2,ty=y+th-3*U,tgw=Math.min(112*U,tw-24*U),tgh=34*U;
    if(lk){priceTag(tcx,ty,tgw*0.8,tgh,'LOCKED',()=>{toasts.push({title:d.name+' locked',sub:la?'Earn "'+la.name+'" in Achievements':'Locked',t:3});},['#3a3750','#4c4966','#25233a','#8a86a0'],null,sway);}
    else if(r<MR){
      const cost=scost(d,m,r),can=save.gold>=cost,bcx=tcx,bcy=ty+tgh/2+8*U;
      priceTag(tcx,ty,tgw,tgh,String(cost),()=>{
        if(save.gold>=cost){save.gold-=cost;save.shop[d.id][1]++;persist();sfx('buy',700,0.15,'triangle',0.07,400);uiBurst(bcx,bcy,'#ffd34d',16,140);uiFloat(tcx,y+th*0.55,shopTxt(d,d.inc*(r+1)*Math.pow(MG,m)),'#ffe27a');if(r+1>=MR)uiFloat(tcx,y+th*0.3,'MAXED!','#8af5d0',1);}
      },can?['#c4682a','#f0974a','#86401a']:['#3a3750','#4c4966','#25233a','#8a86a0'],'coin',sway);
    }else if(!d.nm&&m<MAXM){
      const isArmed=armed===d.id,mcx=tcx,mcy=ty+tgh/2+8*U;
      priceTag(tcx,ty,tgw,tgh,isArmed?'CONFIRM':'MASTER',()=>{
        if(armed===d.id){save.shop[d.id]=[m+1,0];armed=null;persist();sfx('evo',300,0.5,'sawtooth',0.08,700);uiFloat(tcx,y+th*0.4,'MASTERED!','#7be0e8',1);uiBurst(mcx,mcy,'#7be0e8',30,200);uiBurst(mcx,mcy,'#ffffff',10,120);}
        else{armed=d.id;setTimeout(()=>{if(armed===d.id)armed=null;},3500);}
      },isArmed?['#7a3fb8','#9a62d8','#40206a']:['#2a6a78','#4ca0ae','#17404c'],null,sway);
      if(isArmed)txt('RESETS RANKS, EACH WORTH x1.7',tcx,ty+tgh+22*U,5.6*U,'#ffd9a0');
    }else priceTag(tcx,ty,tgw*0.7,tgh,'MAX',()=>{},['#3a3750','#4c4966','#25233a','#d8c88a'],null,sway);
    ctx.restore();
  });
  ctx.restore();
  fadeEdges(top,bottom,{});drawScrollbar(top,bottom,'#ffd34d');
  backBtn();renderToasts();
}
/* ---- glossary / bestiary ---- */
let codexTab='g',dexSel=null,dexT=0;
function achFor(rw){return ACH.find(a=>a.rw===rw)||null;}
const unlockedKey=k=>!k||hasU(k);
function glossSections(){
  const wk=Object.keys(WDEF),ev=[];
  for(const k of wk)for(const e of WDEF[k].evos)ev.push(e);
  return[
    {title:'WEAPONS',items:wk.map(k=>({kind:'w',key:k,name:WDEF[k].name,icon:WDEF[k].icon,seenRun:!!save.seen.w[k],found:!!save.seen.w[k]||(!!WDEF[k].unl&&hasU(WDEF[k].unl)),ach:WDEF[k].unl?achFor(WDEF[k].unl):null,
      lines:(WDEF[k].tn?['Forms: '+WDEF[k].tn.join(' > ')]:[]).concat(WDEF[k].lv.map((t,i)=>'Lv'+(i+1)+': '+t)),free:!WDEF[k].unl}))},
    {title:'WEAPON EVOLUTIONS',items:ev.map(k=>({kind:'w',key:k,name:EVO[k].name,icon:EVO[k].icon,seenRun:!!save.seen.w[k],found:!!save.seen.w[k]||(hasU('evo')&&(!!save.seen.w[EVO[k].base]||hasU(WDEF[EVO[k].base].unl||'evo'))),ach:achFor('evo'),lines:[EVO[k].desc,'Evolves from the '+WDEF[EVO[k].base].name+'.'],evo:true}))},
    {title:'PICKUPS',items:[
      ['coin','Coin','coin','Gold coins. Collect them for gold.'],['meat','Roast Meat','meat','Restores 25% of your health.'],['chest','Treasure Chest','chest','Dropped by bosses and elites. Pick 1 of 3 rewards.'],
      ['magnet','Magnet Pulse','ic_magnet','Pulls every gem and coin on the map to you.'],['thunder','Thunderstone','ic_bolt','Lightning strikes every enemy on screen.'],
      ['aegis','Aegis','ic_shield','Blocks all damage for 7 seconds.'],['tonic','Haste Tonic','ic_tonic','Weapons fire 35% faster for 12 seconds.']
    ].map(([k,n,s,d])=>({kind:'k',key:k,name:n,spr:s,found:!!save.seen.k[k],seenRun:!!save.seen.k[k],lines:[d],ach:null}))},
    {title:'RELICS',items:Object.keys(RELICS).map(k=>({kind:'p',key:k,name:RELICS[k].name,icon:RELICS[k].icon,seenRun:!!save.seen.r[k],found:!!save.seen.r[k],ach:null,lines:[RELICS[k].desc,'A rare find in treasure chests.'],free:true}))},
    {title:'UPGRADES',items:Object.keys(PASS).map(k=>({kind:'p',key:k,name:PASS[k].name,icon:PASS[k].icon,seenRun:!!save.seen.p[k],found:!!save.seen.p[k]||(!!PASS[k].unl&&hasU(PASS[k].unl)),ach:PASS[k].unl?achFor(PASS[k].unl):null,lines:[PASS[k].desc],free:!PASS[k].unl}))}
  ];
}
function bestSections(){
  const mk=(cat,lv)=>BEST.filter(b=>b.cat===cat&&(b.lv||1)===(lv||1)).map(b=>({kind:'e',key:b.k,name:ETYPES[b.k].name||b.name,icon:null,spr:ETYPES[b.k].spr,found:save.bes[b.k]!==undefined,kills:save.bes[b.k]||0,cat:b.cat,lore:b.lore,boss:b.cat==='BOSS'}));
  return[{title:'BEASTS',items:mk('BEAST')},{title:'HUNTERS',items:mk('HUNTER')},{title:'SPIRITS',items:mk('SPIRIT')},{title:'BOSSES',items:mk('BOSS')},
    {title:'THE UNDEAD',items:mk('UNDEAD',2).concat(mk('SPIRIT',2))},{title:'GRAVEYARD BOSSES',items:mk('BOSS',2)},
    {title:'ELITES',items:mk('ELITE')},
    {title:'CHAMPIONS',items:Object.keys(ELITE).map(k=>({kind:'x',key:k,name:ELITE[k].name,cat:'ELITE',lore:ELITE[k].lore,kills:save.elites[k]||0,found:!!save.elites[k],col:ELITE[k].col}))}];
}
function milestoneLines(it){
  // what to show when an unfound entry is tapped: its milestone, or ??? when that milestone is secret
  let a=null,fallback;
  if(it.kind==='e'){a=BEST_ACH.map(id=>ACH.find(x=>x.id===id)).find(x=>!save.ach[x.id])||null;fallback=['Defeat this enemy in a run.'];}
  else if(it.kind==='x'){a=ACH.find(x=>x.id==='prismatic');fallback=['Defeat this champion in a run.'];if(!save.ach.elite_hunter)a=ACH.find(x=>x.id==='elite_hunter');}
  else{a=it.ach;fallback=[it.kind==='k'?'Find this during a run.':'Find this by levelling up in a run.'];}
  if(!a)return{title:'???',lines:fallback};
  if(!a.vis&&!save.ach[a.id])return{title:'???',lines:['???']};
  const st=save.claimed[a.id]?'UNLOCKED':(save.ach[a.id]?'EARNED: CLAIM IT IN ACHIEVEMENTS':'LOCKED');
  const lines=[(it.kind==='e'||it.kind==='x'?'MILESTONE':'UNLOCKED BY')+': '+a.name,a.desc,'REWARD: '+a.rwt,st];
  if(save.claimed[a.id]&&it.kind!=='e')lines.push('Now available. Find it by levelling up.');
  return{title:'???',lines};
}
function achIcon(id,cx,cy,box){
  const nm=ACH_ICON[id]||'ic_star',sp=SPR[nm],S=sp.w*(box/Math.max(sp.w,sp.h));
  drawPix(nm,nm.indexOf('ic_')===0?0:Math.floor(menuT*6)%4,cx,cy,S,false,false,1);
}
function drawCodexIcon(it,cx,cy,box,big){
  if(it.kind==='x'&&it.found){const sp=SPR.ic_skull;ctx.fillStyle=it.col;ctx.globalAlpha=0.35+0.15*Math.sin(menuT*5);ctx.beginPath();ctx.arc(cx,cy,box*0.62,0,TAU);ctx.fill();ctx.globalAlpha=1;drawPix('ic_skull',0,cx,cy,sp.w*(box/sp.w)*0.8,false,it.col,1);drawPix('ic_skull',0,cx,cy,sp.w*(box/sp.w)*0.68,false,false,1);return;}
  if(!it.found){txt('?',cx,cy+box*0.03,box*0.55,'#3c4843');return;}
  const t=Math.floor(menuT*6)%4;
  if(it.kind==='e'){
    const sp=SPR[it.spr],m=Math.max(sp.w,sp.h),pu=box/m,S=sp.w*pu;
    drawPix(it.spr,t,cx,cy,S,false,it.found?false:2,1);
  }else{
    const nm=it.spr||('ic_'+it.icon),sp=SPR[nm],S=sp.w*(box/Math.max(sp.w,sp.h));
    drawPix(nm,0,cx,cy,S,false,it.found?false:2,1);
    if(it.evo&&it.found)drawPix('ic_star',0,cx+box*0.42,cy-box*0.42,box*0.36,false,false,1);
  }
}
const POLA={BEAST:'#27352b',HUNTER:'#3a2f27',SPIRIT:'#2b2744',BOSS:'#45222c',UNDEAD:'#262d36',ELITE:'#3a3018'};
function polaroid(x,y,w,h,it,rot,idx){
  const p=PU();ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(rot);ctx.translate(-w/2,-h/2);
  cardShape(w,h,'rgba(0,0,0,0.4)',0,p*2,p*3);cardShape(w,h,'#0a0812',0);cardShape(w,h,it.boss?'#e0b455':'#e9dfc4',p);
  const ix=7*U,iy=7*U,iw=w-14*U,ih=w*0.8;
  ctx.fillStyle='#0a0812';ctx.fillRect(ix-p,iy-p,iw+2*p,ih+2*p);
  ctx.fillStyle=it.found?(POLA[it.cat]||'#27352b'):'#16141f';ctx.fillRect(ix,iy,iw,ih);
  if(it.found){const g2=ctx.createRadialGradient(w/2,iy+ih*0.55,2,w/2,iy+ih*0.55,iw*0.7);g2.addColorStop(0,'rgba(255,255,255,0.14)');g2.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g2;ctx.fillRect(ix,iy,iw,ih);
    ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(w/2,iy+ih*0.82,iw*0.28,5*U,0,0,TAU);ctx.fill();}
  drawCodexIcon(it,w/2,iy+ih*0.5,iw*0.62,false);
  if(it.found&&it.kind==='e'&&it.kills>0)txt('x'+it.kills,ix+4*U,iy+9*U,6*U,'#ffb8a8','left');
  const ny=iy+ih+p+(h-iy-ih-p)/2;
  if(it.found){const px=Math.round(Math.min(12*U,w*0.11)),nl=wrapF(it.name,w-12*U,px).slice(0,2);
    nl.forEach((l,li)=>ink(l,w/2,ny+(li-(nl.length-1)/2)*(px+0.5),px,'#2a1c10','center'));}
  else ink('???',w/2,ny,13*U,'#8a8070','center');
  ctx.fillStyle='rgba(236,214,120,0.62)';ctx.save();ctx.translate(w/2,0);ctx.rotate(((idx*5)%7-3)*0.03);ctx.fillRect(-14*U,-5*U,28*U,10*U);ctx.restore();
  if(it.fresh){ctx.save();ctx.translate(w-12*U,10*U);ctx.rotate(0.25);ctx.fillStyle=Math.sin(menuT*6)>0?'#c0392b':'#e0503f';ctx.fillRect(-14*U,-6*U,28*U,12*U);stxt('NEW',0,1,6*U,'#fff');ctx.restore();}
  ctx.restore();
}
function glossRow(x,y,w,h,it,idx){
  const p=PU();ctx.save();ctx.translate(x,y);
  cardShape(w,h,'rgba(0,0,0,0.38)',0,p*1.5,p*2);cardShape(w,h,'#1b120d',0);cardShape(w,h,it.found?(it.evo?'#e6cf86':'#d6c294'):'#8b8372',p);
  ctx.fillStyle=it.found?'rgba(255,248,224,0.35)':'rgba(255,255,255,0.1)';ctx.fillRect(p*2,p*2,w-p*4,p);
  const ss=h-12*U;slot(8*U,6*U,ss,it.found);drawCodexIcon(it,8*U+ss/2,6*U+ss/2,ss*0.62,false);
  const tx=8*U+ss+12*U;
  if(it.found){
    ink(it.name,tx,h*0.34,15*U,'#2a1c10','left',w-tx-60*U);
    const sub=(it.lines&&it.lines[0])||'';let s=sub;ctx.font=fpx(6.6*U)+'px '+FU;while(s.length>8&&ctx.measureText(s).width>w-tx-60*U)s=s.slice(0,-2);if(s!==sub)s+='...';
    txt(s,tx,h*0.72,6.6*U,'#5a4228','left');
    if(it.evo)icon('star',w-18*U,h/2,16*U);
  }else{ink('???',tx,h*0.4,15*U,'#5a5446','left');txt('Not found yet. Tap for a hint.',tx,h*0.72,6.6*U,'#4a4438','left');}
  if(it.fresh){ctx.save();ctx.translate(w-34*U,h/2);ctx.rotate(-0.15);ctx.fillStyle='#c0392b';ctx.fillRect(-15*U,-7*U,30*U,14*U);stxt('NEW',0,1,6.5*U,'#fff');ctx.restore();}
  ctx.restore();
}
function renderCodex(){
  const key=scrKey(),sc=SCR[key];scrBg(sc);
  const secs=codexTab==='g'?glossSections():bestSections();
  let tot=0,fnd=0;for(const s of secs)for(const it of s.items){it.fresh=it.found&&it.seenRun===false;tot++;if(it.found)fnd++;}
  const top=scrHeader(key,fnd,tot);
  const tw=Math.min(W-28,400),tx=W/2-tw/2,bottom=H-SAB-62*U,gap=11*U,pol=key==='best';
  const cols=pol?3:1,cw=(tw-gap*(cols-1))/cols,chh=pol?cw*1.2:50*U,pitch=chh+(pol?gap+4*U:8*U);
  let yy=0;const lay=[];
  for(const s of secs){
    const f2=s.items.filter(i=>i.found).length;
    lay.push({hd:s.title,cnt:f2+'/'+s.items.length,y:yy});yy+=28*U;
    for(let i=0;i<s.items.length;i++)lay.push({it:s.items[i],i,x:(i%cols)*(cw+gap),y:yy+Math.floor(i/cols)*pitch,ri:Math.floor(i/cols)});
    yy+=Math.ceil(s.items.length/cols)*pitch+6*U;
  }
  scrollMax=Math.max(0,yy-(bottom-top));
  ctx.save();ctx.beginPath();ctx.rect(0,top,W,bottom-top);ctx.clip();
  let n=0;
  for(const L of lay){
    const y=top+L.y-scrollY;
    if(L.hd){if(y>bottom||y<top-30*U)continue;secHead(tx+4*U,y,tw-8*U,L.hd,L.cnt,sc.acc);continue;}
    if(y>bottom||y+chh<top)continue;
    const it=L.it,x=tx+L.x+(pol?0:(L.i%2)*7*U);n++;
    inBegin(stateT,Math.min(n,10),14);
    if(!dexSel)buttons.push({x:tx+L.x,y,w:cw,h:chh,fn:()=>{dexSel=it;dexT=menuT;},quiet:1});
    if(pol)polaroid(x,y,cw,chh,it,((L.i*7)%5-2)*0.011,L.i);else glossRow(x,y,cw-(L.i%2)*7*U,chh,it,L.i);
    ctx.restore();
  }
  ctx.restore();
  fadeEdges(top,bottom,sc);drawScrollbar(top,bottom,sc.acc);
  if(dexSel){
    const it=dexSel;
    buttons.length=0;buttons.push({x:0,y:0,w:W,h:H,fn:()=>{dexSel=null;}});
    dim(0.66);popBegin(menuT-dexT);
    const mw=Math.min(W-34,340*U),mh=Math.min(H-SAB-SAT-110*U,340*U),mx=W/2-mw/2,my=Math.max(SAT+24*U,(H-mh)/2);
    parchment(mx,my,mw,mh,13);
    const bs=64*U;slot(mx+mw/2-bs/2,my+22*U,bs,it.found);
    drawCodexIcon(it,mx+mw/2,my+22*U+bs/2,bs-14*U,true);
    let ly=my+22*U+bs+24*U;
    const INK='#3a2614',INK2='#4a3522';
    if(it.found){
      const cat=it.kind==='e'||it.kind==='x'?it.cat:it.kind==='w'?(it.evo?'EVOLUTION':'WEAPON'):it.kind==='p'?'UPGRADE':'PICKUP';
      ink(it.name,mx+mw/2,ly,28*U,INK,'center',mw-40*U);ly+=24*U;
      ink(cat,mx+mw/2,ly,11*U,'#8a6a46','center');ly+=22*U;
      const lines=[];
      if(it.kind==='e'||it.kind==='x'){ink('Defeated  '+it.kills,mx+mw/2,ly,15*U,'#7a2a2a','center');ly+=26*U;for(const l of wrap(it.lore,mw-52*U,8))lines.push(l);}
      else{for(const l of it.lines)for(const w2 of wrap(l,mw-52*U,7.8))lines.push(w2);if(it.fresh)lines.push('','Unlocked! Not found in a run yet.');}
      for(const l of lines){if(ly>my+mh-34*U)break;txt(l,mx+mw/2,ly,7.8*U,INK2);ly+=14*U;}
    }else{
      const m=milestoneLines(it);
      ink(m.title,mx+mw/2,ly,34*U,'#6a5a46','center');ly+=36*U;
      m.lines.forEach((l,i)=>{for(const w2 of wrap(l,mw-52*U,7.8)){if(ly>my+mh-34*U)return;txt(w2,mx+mw/2,ly,7.8*U,i===0&&l!=='???'?'#7a4a1a':INK2);ly+=14*U;}});
    }
    txt('tap to close',mx+mw/2,my+mh-16*U,7*U,'#8a6a46');
    popEnd();
  }
  if(!dexSel)backBtn();
  renderToasts();
}
function panelTitle(title,tcol,y0,h){
  const pw=Math.min(W-40,340);uiFrame(W/2-pw/2,y0,pw,h,'panel',false,true);
  ttl(title,W/2,y0+44*U,46*U,tcol||'#ffd86b','center',pw-30);
  return pw;
}
function loadout(cx,y,sz,showStats){
  const g=G,ws=Object.keys(g.weapons),ps=Object.keys(g.passives);
  const rowDraw=(items,yy,label)=>{
    if(!items.length)return;
    const gp=6*sz/50*U*2,tw=items.length*sz+(items.length-1)*gp;let x=cx-tw/2;
    stxt(label,cx-tw/2,yy-sz*0.62,6*U,'#a9c4b0','left');
    for(const it of items){
      slot(x,yy-sz/2,sz,it.evo);icon(it.ico,x+sz/2,yy-sz/2+sz*0.46,sz*0.72);
      const t2=it.max?'MAX':'LV '+it.lv;
      ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(x+2,yy+sz/2-11*U,sz-4,11*U);
      stxt(t2,x+sz/2,yy+sz/2-5*U,5.8*U,it.max?'#ffd34d':'#f6ecd0');
      x+=sz+gp;
    }
  };
  rowDraw(ws.map(k=>{const w=g.weapons[k];return{ico:wIcon(w),lv:w.lvl,max:w.lvl>=wmax(w),evo:w.stage>0};}),y,'WEAPONS');
  rowDraw(ps.map(k=>({ico:PASS[k].icon,lv:g.passives[k],max:g.passives[k]>=pmax(k),evo:false})),y+sz+22*U,'PASSIVES');
}
function wrapF(s,maxW,px){
  ctx.font=px+'px '+FT;const words=s.split(' '),lines=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}
  if(cur)lines.push(cur);return lines;
}
function cardShape(w,h,col,g,x0,y0){
  const p=PU(),n=p*2;x0=x0||0;y0=y0||0;ctx.fillStyle=col;
  ctx.fillRect(x0+g+n,y0+g,w-2*g-2*n,h-2*g);ctx.fillRect(x0+g,y0+g+n,w-2*g,h-2*g-2*n);
  ctx.fillRect(x0+g+p,y0+g+p,w-2*g-2*p,h-2*g-2*p);
}
const CARDS={
  norm:{face:'#241f3c',edge:'#8d6a52',inner:'#41376a',disc:'#3b3360'},
  newc:{face:'#2c2142',edge:'#e6a85a',inner:'#6a4a62',disc:'#5a3a3a'},
  evo:{face:'#46320f',edge:'#ffd34d',inner:'#8a6420',disc:'#7a5a1a'}
};
function optInfo(o,g){
  let ico,name,desc,tag,tcol='#9fe8a8',th='norm',lvl=0;
  if(o.kind==='w'){const d=WDEF[o.key],cw0=g.weapons[o.key],evd=cw0&&cw0.stage>0;ico=evd?EVO[wkey(cw0)].icon:tIcon(o.key,o.lvl);name=evd?wName(cw0):tName(o.key,o.lvl);desc=evd?evoLv(wkey(cw0),o.lvl-1):(d.lv[o.lvl-1]||'Stronger');const maj=!evd&&(o.lvl===4||o.lvl===7);tag=o.lvl===1?'NEW WEAPON':maj?'NEW FORM':'LEVEL '+o.lvl;tcol='#ffd34d';if(o.lvl===1||maj)th='newc';lvl=o.lvl;}
  else if(o.kind==='p'){const d=PASS[o.key];ico=d.icon;name=d.name;desc=d.desc;tag=o.lvl===1?'NEW':'LEVEL '+o.lvl;if(o.lvl===1)th='newc';lvl=o.lvl;}
  else if(o.kind==='evo'){const w=g.weapons[o.key];const ek=WDEF[o.key].evos[w.stage];ico=EVO[ek].icon;name=EVO[ek].name;desc=EVO[ek].desc;tag='EVOLUTION';tcol='#ffe58a';th='evo';}
  else if(o.kind==='relic'){const d=RELICS[o.id];ico=d.icon;name=d.name;desc=d.desc;tag='RELIC';tcol='#ff9ae0';th='evo';}
  else if(o.kind==='heal'){ico='heart';name='Roast Meat';desc='Restore 30% HP';tag='';}
  else if(o.kind==='cfull'){ico='heart';name='Feast';desc='Fully restore your health';tag='TREASURE';tcol='#ffe58a';th='evo';}
  else if(o.kind==='cgold'){ico='coin';name='Hoard of Gold';desc='Gain '+chestGold()+' gold';tag='TREASURE';tcol='#ffe58a';th='evo';}
  else if(o.kind==='clvl'){ico='star';name='Ancient Insight';desc='Gain a free level-up';tag='TREASURE';tcol='#ffe58a';th='evo';}
  else if(o.kind==='cfury'){ico='might';name='Hunter Fury';desc='+50% damage for 25 seconds';tag='TREASURE';tcol='#ffe58a';th='evo';}
  else{ico='coin';name='Pouch of Coins';desc='Gain 25 gold';tag='';}
  return{ico,name,desc,tag,tcol,th,lvl};
}
let dealN=0,tombSnd=0;
function renderLevelUp(){
  const g=G;
  dim(0.82);
  {const k=easeOutBack(clamp(stateT/0.45,0,1));ctx.save();ctx.translate(W/2,SAT+50*U);const s=0.5+0.5*k;ctx.scale(s,s);ctx.globalAlpha=clamp(stateT/0.2,0,1);
   ttl(g.chest?'Treasure!':'Level Up!',0,0,48*U,'#ffd86b','center',(W-30)/s);ctx.restore();
   if(!g.chest){ctx.globalAlpha=clamp((stateT-0.3)/0.3,0,1);txt('choose one',W/2,SAT+88*U,8*U,'#9a93b3');ctx.globalAlpha=1;}}
  const co=g.chest?0.85:0,sT=stateT-co;
  if(stateT<0.03)dealN=0;
  if(g.chest){
    // the chest itself: shakes, bursts open, then the cards fly out of it
    const cx=W/2,cy=H*0.5,op=clamp((stateT-0.55)/0.25,0,1),gone=clamp((stateT-0.8)/0.3,0,1);
    if(gone<1){
      ctx.save();ctx.globalAlpha=1-gone;
      if(op>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(cx,cy-10*U);ctx.rotate(menuT*0.6);ctx.fillStyle='rgba(255,215,110,'+(0.22*op)+')';for(let a=0;a<12;a++){ctx.rotate(TAU/12);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-16*U,-170*U);ctx.lineTo(16*U,-170*U);ctx.fill();}ctx.restore();
        const gl=ctx.createRadialGradient(cx,cy,0,cx,cy,120*U);gl.addColorStop(0,'rgba(255,230,150,'+(0.6*op)+')');gl.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=gl;ctx.fillRect(cx-130*U,cy-130*U,260*U,260*U);}
      const shk=stateT<0.55?Math.sin(stateT*70)*4*U*clamp(stateT/0.3,0,1):0,dropY=(1-easeOutBack(clamp(stateT/0.3,0,1)))*-120*U;
      drawPix('chest',0,cx+shk,cy+dropY+op*-6*U,(64+op*14)*U,false,false,1);
      ctx.restore();
    }
    if(stateT>=0.55&&!g.chestBurst){g.chestBurst=1;sfx('chest',700,0.4,'triangle',0.08,500);uiBurst(cx,cy,'#ffd34d',30,260);uiBurst(cx,cy,'#fff6c8',14,180);}
    if(stateT<0.1)g.chestBurst=0;
  }
  {const want=g.opts.filter((_,i)=>sT>0.12+0.1*i).length;while(dealN<want){sfx('deal');dealN++;}}
  const n=g.opts.length,mg=12*U,gp=9*U,cw=(W-2*mg-gp*(n-1))/n,chh=g.chest?Math.min(236*U,H*0.35):Math.min(300*U,H*0.46),cy0=Math.max(SAT+112*U,(H-chh)/2+4*U);
  g.opts.forEach((o,i)=>{
    const I=optInfo(o,g),C=CARDS[I.th],x=mg+i*(cw+gp);
    const t=sT-0.12-0.1*i,k=easeOutBack(clamp(t/0.5,0,1)),al=clamp(t/0.18,0,1);
    const rot=(i-(n-1)/2)*0.045*k+(1-k)*(i-1)*0.5+Math.sin(menuT*1.1+i*2)*0.006;
    const bob=Math.sin(menuT*1.6+i*1.7)*2*U,y=cy0+bob+(1-k)*H*0.5;
    const hb={x,y:cy0,w:cw,h:chh,fn:()=>{if(!g.chest&&g.lvlDelay<=0&&sT>0.5&&g.pickI===undefined){g.pickI=i;g.pickT=stateT;sfx('ui');}}};if(!g.chest&&g.pickI===undefined)buttons.push(hb);
    const pr=!!(press&&press.b===hb&&press.on),p=PU();
    let pk=0,pkO=0;if(g.pickI!==undefined){const u=clamp((stateT-g.pickT)/0.3,0,1);if(i===g.pickI)pk=easeOutBack(u);else pkO=easeOutCubic(u);}
    const cA=al*(1-pkO);ctx.save();ctx.globalAlpha=cA;ctx.translate(x+cw/2,y+chh/2+(pr?2*U:0)+pkO*60*U-pk*10*U);ctx.rotate(rot*(1-pk));const sc=(pr?0.97:1)*(1+0.07*pk)*(1-0.12*pkO);ctx.scale(sc,sc);ctx.translate(-cw/2,-chh/2);
    cardShape(cw,chh,'rgba(0,0,0,0.42)',0,p*2,p*3);
    cardShape(cw,chh,'#0a0812',0);cardShape(cw,chh,C.edge,p);cardShape(cw,chh,C.face,p*3);
    ctx.strokeStyle=C.inner;ctx.lineWidth=1;ctx.strokeRect(Math.round(7*U)+0.5,Math.round(7*U)+0.5,Math.round(cw-14*U),Math.round(chh-14*U));
    for(const[ax,ay]of[[9*U,9*U],[cw-9*U,9*U],[9*U,chh-9*U],[cw-9*U,chh-9*U]]){ctx.fillStyle=C.edge;ctx.fillRect(Math.round(ax-p),Math.round(ay-p),p*2,p*2);}
    // light sweep across special cards, and a flash on the picked one
    if(I.th!=='norm'||pk>0){const per=2.8,u=((menuT+i*0.37)%per)/per,sx=-cw*0.6+u*cw*2.4;
      ctx.save();ctx.beginPath();ctx.rect(p*3,p*3,cw-p*6,chh-p*6);ctx.clip();ctx.globalCompositeOperation='lighter';
      if(I.th!=='norm'){ctx.globalAlpha=0.16*cA;ctx.fillStyle='#fff6d8';ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx+cw*0.22,0);ctx.lineTo(sx+cw*0.22-chh*0.35,chh);ctx.lineTo(sx-chh*0.35,chh);ctx.closePath();ctx.fill();}
      if(pk>0){ctx.globalAlpha=0.35*(1-clamp((stateT-g.pickT)/0.3,0,1));ctx.fillStyle='#fff6d8';ctx.fillRect(0,0,cw,chh);}
      ctx.restore();}
    // tag
    if(I.tag){ctx.font=fpx(6.2*U)+'px '+FU;const tw=ctx.measureText(I.tag).width;ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(Math.round(cw/2-tw/2-8*U),Math.round(14*U),Math.round(tw+16*U),Math.round(12*U));txt(I.tag,cw/2,20.5*U,6.2*U,I.tcol);}
    // art disc
    const dcy=62*U,dr=Math.min(30*U,cw*0.3);
    if(I.th==='evo'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(cw/2,dcy);ctx.rotate(menuT*0.35);ctx.fillStyle='rgba(255,220,120,0.16)';for(let a=0;a<8;a++){ctx.rotate(TAU/8);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(dr*2.2,-dr*0.22);ctx.lineTo(dr*2.2,dr*0.22);ctx.closePath();ctx.fill();}ctx.restore();}
    pdisc(cw/2,dcy,dr+p,'#0a0812');pdisc(cw/2,dcy,dr,C.disc);pdisc(cw/2,dcy+dr*0.12,dr*0.8,'rgba(0,0,0,0.25)');
    icon(I.ico,cw/2,dcy,dr*1.45);
    // name
    const px=Math.round(Math.min(15*U,cw*0.13)),nl=wrapF(I.name,cw-20*U,px).slice(0,2);
    ctx.font=px+'px '+FT;ctx.textAlign='center';ctx.textBaseline='middle';
    const ny=dcy+dr+22*U;
    nl.forEach((l,li)=>{const yy=ny+li*(px+1)-(nl.length-1)*(px+1)/2+((nl.length===1)?(px+1)/2:0);ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillText(l,cw/2+1,yy+1);ctx.fillStyle='#f8efd2';ctx.fillText(l,cw/2,yy);});
    // divider
    const dy=ny+(px+1)*1.6+8*U;ctx.fillStyle=C.edge;ctx.fillRect(Math.round(cw/2-22*U),Math.round(dy),Math.round(16*U),1);ctx.fillRect(Math.round(cw/2+6*U),Math.round(dy),Math.round(16*U),1);ctx.fillRect(Math.round(cw/2-2*U),Math.round(dy-2*U),Math.round(4*U),Math.round(4*U));
    // description
    const fw=o.kind==='w'&&!(g.weapons[o.key]&&g.weapons[o.key].stage>0)&&WDEF[o.key].tn;
    const dl=wrap(I.desc,cw-18*U,8.4*U);
    if(fw){
      // the weapon's forms: Lv1 > Lv4 > Lv7 > evolution
      const ek=WDEF[o.key].evos&&WDEF[o.key].evos[0],ics=[tIcon(o.key,1),tIcon(o.key,4),tIcon(o.key,7)].concat(ek?[EVO[ek].icon]:[]),cur=wTier(o.lvl),maj=o.lvl===1||o.lvl===4||o.lvl===7;
      const nI=ics.length,ss=Math.min(22*U,(cw-24*U)/(nI*1.45)),gap2=ss*0.45,tw3=nI*ss+(nI-1)*gap2,fx0=cw/2-tw3/2,fy0=chh-78*U;
      for(let q=0;q<nI;q++){
        const xx=fx0+q*(ss+gap2),evS=q===3,on=!evS&&q<=cur,isNew=!evS&&q===cur&&maj;
        if(q>0){ctx.globalAlpha=(on||isNew?0.9:0.35)*cA;ctx.fillStyle=C.edge;const ax=xx-gap2/2,ay=fy0+ss/2;ctx.beginPath();ctx.moveTo(ax+2.5*U,ay);ctx.lineTo(ax-1.5*U,ay-3*U);ctx.lineTo(ax-1.5*U,ay+3*U);ctx.closePath();ctx.fill();}
        ctx.globalAlpha=cA;ctx.fillStyle='#0a0812';ctx.fillRect(Math.round(xx-1),Math.round(fy0-1),Math.round(ss+2),Math.round(ss+2));
        ctx.fillStyle=isNew?'#5a4420':on?C.disc:'#16121f';ctx.fillRect(Math.round(xx),Math.round(fy0),Math.round(ss),Math.round(ss));
        if(isNew){const pu=0.5+0.5*Math.sin(menuT*6);ctx.strokeStyle='rgba(255,211,77,'+(0.6+0.4*pu)+')';ctx.lineWidth=Math.max(1,U*1.5);ctx.strokeRect(Math.round(xx)-1.5,Math.round(fy0)-1.5,Math.round(ss)+3,Math.round(ss)+3);}
        ctx.globalAlpha=(on||isNew?1:evS?0.28:0.4)*cA;icon(ics[q],xx+ss/2,fy0+ss/2,ss*0.85);ctx.globalAlpha=cA;
      }
      if(ek){ctx.globalAlpha=0.75*cA;txt('EVOLVES AT MAX',cw/2,fy0-8*U,5.4*U,'#9a93b3');ctx.globalAlpha=cA;}
    }
    dl.slice(0,fw?3:5).forEach((l,li)=>txt(l,cw/2,dy+18*U+li*15.5*U,8.4*U,'#ddd8ec'));
    {let mx=0,lv=0;if(o.kind==='w'){const w=g.weapons[o.key];mx=w?wmax(w):WDEF[o.key].max;lv=o.lvl;}else if(o.kind==='p'){mx=pmax(o.key);lv=o.lvl;}
     if(mx>1){const ps=Math.min(9*U,(cw-30*U)/mx-3*U),gp2=3*U,tw2=mx*ps+(mx-1)*gp2,px0=cw/2-tw2/2,py0=chh-46*U;
       for(let q=0;q<mx;q++){const xx=Math.round(px0+q*(ps+gp2)),on=q<lv,nw=q===lv-1;ctx.fillStyle='#0a0812';ctx.fillRect(xx-1,Math.round(py0)-1,Math.round(ps)+2,Math.round(ps*0.7)+2);ctx.fillStyle=nw?(0.5+0.5*Math.sin(menuT*6)>0.5?'#fff2b0':'#ffd34d'):on?C.edge:'#2a2440';ctx.fillRect(xx,Math.round(py0),Math.round(ps),Math.round(ps*0.7));}}}
    if(I.lvl>0){ctx.font=fpx(6*U)+'px '+FU;const lt='LV '+I.lvl,lw2=ctx.measureText(lt).width;ctx.fillStyle='rgba(0,0,0,0.4)';ctx.fillRect(Math.round(cw/2-lw2/2-8*U),Math.round(chh-26*U),Math.round(lw2+16*U),Math.round(12*U));txt(lt,cw/2,chh-19.5*U,6*U,C.edge);}
    ctx.restore();
  });
  if(!g.chest&&g.rerolls>0){
    const k=clamp((stateT-0.55)/0.3,0,1),bw=150*U,bh=40*U,by=Math.min(cy0+chh+22*U,H-SAB-bh-16*U);
    ctx.save();ctx.globalAlpha=k;
    plankBtn(W/2-bw/2,by,bw,bh,1,'REROLL  x'+g.rerolls,()=>{if(g.lvlDelay>0||stateT<0.6)return;g.rerolls--;g.pending++;openLevelUp();stateT=0;sfx('deal');},{wood:'b',size:10*U,rot:-0.008,noburst:1,px:W/2});
    ctx.restore();
  }
}
function discBtn(cx,cy,r,c,fn,icoFn,label,o){
  o=o||{};const p=PU();
  const hb={x:cx-r,y:cy-r,w:r*2,h:r*2,fn};buttons.push(hb);
  const pr=!!(press&&press.b===hb&&press.on),oy=pr?p:0;
  pdisc(cx+p,cy+p*2,r,'rgba(0,0,0,0.4)');
  pdisc(cx,cy+oy,r+p,'#0a0812');pdisc(cx,cy+oy,r,c.lo);pdisc(cx,cy+oy-p,r-p*1.5,c.f);
  ctx.globalAlpha=0.5;pdisc(cx-r*0.14,cy+oy-r*0.2,r*0.55,c.hi);ctx.globalAlpha=1;
  if(o.glow){ctx.globalAlpha=0.12+0.1*Math.sin(menuT*3);pdisc(cx,cy+oy,r,'#fff0c8');ctx.globalAlpha=1;}
  icoFn(cx,cy+oy,r);
  if(label)stxt(label,cx,cy+r+16*U,o.size||9*U,'#f1e6cf');
}
const DISC={ember:{f:'#c4682a',hi:'#ffb870',lo:'#86401a'},rose:{f:'#8c2d40',hi:'#e07a8a',lo:'#581a2a'},slate:{f:'#444a68',hi:'#8a94c0',lo:'#2a2f48'}};
function renderPause(){
  dim(0.9);
  const g=G,mg=18*U,pw=W-mg*2;
  {const vg=ctx.createRadialGradient(W/2,H*0.3,10,W/2,H*0.3,Math.max(W,H)*0.8);vg.addColorStop(0,'rgba(60,50,110,0.28)');vg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}
  ttl('Paused',mg,SAT+40*U,44*U,'#ffd86b','left',W-40*U);
  // stat cards
  const cw=(pw-2*8*U)/3,ch=54*U,cy=SAT+72*U,k0=clamp(stateT/0.25,0,1);
  const cards=[['TIME',fmtTime(g.t),'#7fb4ff'],['LEVEL',String(g.p.level),'#ffd34d'],['KILLS',String(g.kills),'#ff7a6a']];
  cards.forEach((c,i)=>recapCard(mg+i*(cw+8*U),cy,cw,ch,c[0],c[1],clamp((stateT-0.04*i)/0.25,0,1),c[2]));
  const g2=(g.run&&(g.run.gold||0))|0,hp=Math.max(0,Math.ceil(g.p.hp)),mh=Math.ceil(g.p.maxHp);
  const ry=cy+ch+12*U;
  txt('HEALTH  '+hp+' / '+mh+(g2?'      GOLD  '+g2:''),W/2,ry,6.6*U,'#b9b2d0');
  dotted(mg,W-mg,ry+14*U,'rgba(255,255,255,0.14)');
  // loadout
  const sz=Math.min(44*U,(pw-30*U)/4.4);
  inBegin(stateT-0.12,3,14);loadout(W/2,ry+58*U,sz);ctx.restore();
  const mods=Object.keys(g.mods||{});
  if(mods.length)txt(mods.map(k=>MODS[k].name.toUpperCase()).join(' + '),W/2,ry+100*U,6.5*U,'#ff9a5a');
  // quick settings
  const qy=ry+124*U,qw=(pw-2*8*U)/3,qh=34*U;
  [['MUSIC','nomus',1],['SOUND','mute',1],['SHAKE','noshake',1]].forEach((q,i)=>{
    const x=mg+i*(qw+8*U),on=q[2]?!save[q[1]]:!!save[q[1]],pr=hitRow(x,qy,qw,qh,()=>{save[q[1]]=!save[q[1]];persist();if(q[1]==='mute'&&!save.mute)sfx('coin');});
    const p=PU();
    ctx.fillStyle='#0a0812';ctx.fillRect(Math.round(x-p),Math.round(qy-p),Math.round(qw+p*2),Math.round(qh+p*2));
    ctx.fillStyle=pr?'#2c2548':'#1d1830';ctx.fillRect(Math.round(x),Math.round(qy),Math.round(qw),Math.round(qh));
    const lr=5*U,lx=x+12*U,ly=qy+qh/2;
    if(on){glowAt(lx,ly,16*U,'255,170,70',0.5);}
    pdisc(lx,ly,lr+p,'#0a0812');pdisc(lx,ly,lr,on?'#ffb347':'#4a4046');
    txt(q[0],x+qw/2+6*U,ly,6.4*U,on?'#f1e6cf':'#7d7274');
  });
  perfLink(qy+qh+16*U);
  const by=H*0.8;
  inBegin(stateT-0.3,4,20);
  discBtn(W*0.26,by+8*U,32*U,DISC.rose,()=>endRun(false),(cx,cy,r)=>{icon('skull',cx,cy,r*1.15);},'END RUN',{size:8.5*U});
  discBtn(W*0.64,by,52*U,DISC.ember,()=>{state='play';},(cx,cy,r)=>{
    ctx.fillStyle='rgba(0,0,0,0.5)';ctx.beginPath();ctx.moveTo(cx-r*0.2+2,cy-r*0.4+2);ctx.lineTo(cx+r*0.46+2,cy+2);ctx.lineTo(cx-r*0.2+2,cy+r*0.4+2);ctx.fill();
    ctx.fillStyle='#fff0cf';ctx.beginPath();ctx.moveTo(cx-r*0.2,cy-r*0.4);ctx.lineTo(cx+r*0.46,cy);ctx.lineTo(cx-r*0.2,cy+r*0.4);ctx.fill();},'RESUME',{size:11*U,glow:1});
  ctx.restore();
}
/* ---- tombstone: the result screens are carved into stone ---- */
function archFill(x,y,w,h,ins,ha,col){
  const p=Math.max(1,Math.round(PU()/2)),rx=w/2-ins,cx=x+w/2,top=y+ins;ctx.fillStyle=col;
  for(let dy=0;dy<ha;dy+=p){const d=(ha-dy-p/2)/ha,hw=rx*Math.sqrt(Math.max(0,1-d*d));ctx.fillRect(Math.round(cx-hw),Math.round(top+dy),Math.round(hw*2),Math.ceil(p));}
  ctx.fillRect(Math.round(x+ins),Math.round(top+ha),Math.round(w-2*ins),Math.round(y+h-ins-(top+ha)));
}
const STONES={
  grave:{out:'#12101a',stone:'#5a5870',hi:'#7a7894',lo:'#3a3950',face:'#46455c',moss:1,cut:'#22202e',hl:'rgba(255,255,255,0.2)'},
  sun:{out:'#2a1d0f',stone:'#b09462',hi:'#d2b884',lo:'#7c653c',face:'#97804e',moss:0,cut:'#3d2a10',hl:'rgba(255,246,210,0.35)'}
};
function tomb(x,y,w,h,ha,pal,seed){
  const p=PU(),ins=7*U;
  archFill(x+p*2,y+p*3,w,h,0,ha,'rgba(0,0,0,0.42)');
  ctx.fillStyle=pal.out;ctx.fillRect(Math.round(x-7*U),Math.round(y+h-12*U),Math.round(w+14*U),Math.round(12*U));
  ctx.fillStyle=pal.stone;ctx.fillRect(Math.round(x-6*U),Math.round(y+h-11*U),Math.round(w+12*U),Math.round(10*U));ctx.fillStyle=pal.hi;ctx.fillRect(Math.round(x-6*U),Math.round(y+h-11*U),Math.round(w+12*U),2);
  archFill(x-p,y-p,w+2*p,h-8*U,0,ha,pal.out);
  archFill(x,y,w,h-8*U,0,ha,pal.stone);
  archFill(x+p,y+p,w-2*p,h-8*U-2*p,0,ha,pal.hi);
  archFill(x+3*p,y+3*p,w-6*p,h-8*U-6*p,0,ha,pal.stone);
  archFill(x,y,w,h-8*U,ins,ha*0.92,pal.lo);
  archFill(x+p,y+p,w-p,h-8*U-p,ins,ha*0.92,pal.face);
  if(pal.moss){
    for(let i=0;i<26;i++){const mx=x+ins+hash(seed,i)*(w-2*ins),my=y+h-12*U-Math.pow(hash(seed,i+30),2.2)*70*U;ctx.fillStyle=i%3?'rgba(82,128,76,0.55)':'rgba(120,168,96,0.5)';ctx.fillRect(Math.round(mx),Math.round(my),Math.round((2+hash(seed,i+60)*4)*U),Math.round(2*U));}
    ctx.fillStyle='rgba(20,16,30,0.5)';let cx0=x+w*0.78,cy0=y+ha*0.5;for(let i=0;i<9;i++){ctx.fillRect(Math.round(cx0),Math.round(cy0),2,Math.round(5*U));cx0+=(hash(seed,i+90)-0.4)*7*U;cy0+=5*U;}
  }
  return{x:x+ins,y:y+ins,w:w-2*ins,h:h-2*ins-8*U};
}
function carve(s,x,y,px,col,align,maxW){
  let f=px;ctx.font=f+'px '+FT;if(maxW){const w=ctx.measureText(s).width;if(w>maxW)f=Math.floor(f*maxW/w);}
  ctx.font=f+'px '+FT;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  ctx.fillStyle='rgba(255,255,255,0.28)';ctx.fillText(s,x+1.5,y+1.5);ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillText(s,x-1,y-1);ctx.fillStyle=col;ctx.fillText(s,x,y);
}
function etch(s,x,y,size,col,align,hl){
  ctx.font=fpx(size)+'px '+FU;ctx.textAlign=align||'center';ctx.textBaseline='middle';
  ctx.fillStyle=hl||'rgba(255,255,255,0.2)';ctx.fillText(s,x+1,y+1.5);ctx.fillStyle=col;ctx.fillText(s,x,y);
}
function resultPlanks(by,onAgain,again,hasShop,onShop,onMenu,ready){
  const bw=Math.min(260*U,W*0.68),bh=52*U,cx=W/2;
  const fk=clamp((stateT-0.9)/0.35,0,1);
  ctx.save();ctx.globalAlpha=fk;ctx.translate(0,(1-easeOutCubic(fk))*20*U);
  plankBtn(cx-bw*0.3,by,bw,bh,1,again,()=>{if(ready)onAgain();},{wood:'play',size:15*U,glow:1,rot:-0.006});
  by+=bh+10*U;
  const sw=Math.min(150*U,W*0.4),sh=40*U;
  if(hasShop){
    plankBtn(cx-sw*1.0-2*U,by,sw,sh,-1,'MENU',()=>{if(ready)onMenu();},{wood:'b',size:10*U,rot:-0.015,noburst:1});
    plankBtn(cx+2*U,by+4*U,sw,sh,1,'SHOP',()=>{if(ready)onShop();},{wood:'a',size:10*U,ico:'coin',rot:0.012,noburst:1});
  }else plankBtn(cx-sw*0.5,by,sw,sh,-1,'MENU',()=>{if(ready)onMenu();},{wood:'b',size:10*U,px:cx,rot:-0.01,noburst:1});
  ctx.restore();
}
function renderVictory(){
  const g=G;
  dim(0.76);
  const pw=Math.min(W-44,310*U),px=W/2-pw/2,py=SAT+40*U,ha=Math.min(70*U,pw*0.22),ph=Math.min(262*U,H*0.4);
  // rising sun behind the stone
  {const sx=W/2,sy=py+ha*0.9;ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(sx,sy);ctx.rotate(menuT*0.12);ctx.fillStyle='rgba(255,210,110,0.13)';for(let a=0;a<14;a++){ctx.rotate(TAU/14);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W*0.9,-18*U);ctx.lineTo(W*0.9,18*U);ctx.closePath();ctx.fill();}ctx.restore();
   const gl=ctx.createRadialGradient(sx,sy,0,sx,sy,150*U);gl.addColorStop(0,'rgba(255,220,130,0.5)');gl.addColorStop(1,'rgba(255,170,60,0)');ctx.fillStyle=gl;ctx.fillRect(sx-160*U,sy-160*U,320*U,320*U);}
  popBegin(stateT,W/2,py+ph/2);
  const R=tomb(px,py,pw,ph,ha,STONES.sun,5),P=STONES.sun;
  carve('Victory!',W/2,py+ha*0.78,44*U,'#fff0b8','center',pw-50*U);
  etch(LVL().clear,W/2,py+ha+34*U,8*U,P.cut,'center',P.hl);
  dotted(px+24*U,px+pw-24*U,py+ha+52*U,'rgba(61,42,16,0.5)');
  etch('TIME',px+30*U,py+ha+76*U,8*U,P.cut,'left',P.hl);etch(fmtTime(g.t),px+pw-30*U,py+ha+76*U,9*U,'#fff6d0','right','rgba(0,0,0,0.3)');
  etch('KILLS',px+30*U,py+ha+102*U,8*U,P.cut,'left',P.hl);etch(String(g.kills),px+pw-30*U,py+ha+102*U,9*U,'#fff6d0','right','rgba(0,0,0,0.3)');
  etch('GOLD IF YOU FINISH NOW',px+30*U,py+ha+128*U,7*U,P.cut,'left',P.hl);etch('+'+runGold(true),px+pw-30*U,py+ha+128*U,9*U,'#ffe27a','right','rgba(0,0,0,0.35)');
  popEnd();
  const by=py+ph+28*U,bw=Math.min(264*U,W*0.7),bh=50*U;
  plankBtn(W/2-bw*0.3,by,bw,bh,1,'FINISH AND COLLECT',()=>endRun(true),{wood:'play',size:12.5*U,glow:1,rot:-0.006});
  plankBtn(W/2-bw*0.7,by+bh+12*U,bw,bh,-1,'ENDLESS',()=>{g.endless=true;g.won=true;state='play';},{wood:'dead',size:12.5*U,rot:0.008});
  txt('Endless: bosses keep returning, stronger each time',W/2,by+2*bh+36*U,6.5*U,'#bfae86');
}
function recapCard(x,y,w,h,label,val,k,col,sub){
  const e=easeOutCubic(clamp(k,0,1)),p=PU();
  ctx.save();ctx.globalAlpha=clamp(k*2,0,1);ctx.translate(0,(1-e)*14*U);
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(Math.round(x+p),Math.round(y+p*2),Math.round(w),Math.round(h));
  ctx.fillStyle='#0a0812';ctx.fillRect(Math.round(x-p),Math.round(y-p),Math.round(w+p*2),Math.round(h+p*2));
  ctx.fillStyle='#1d1830';ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  ctx.fillStyle='#2c2548';ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h*0.42));
  ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(3*U),Math.round(h));
  txt(label,x+w/2+1.5*U,y+h*0.24,6*U,'#9a93b3');
  ctx.font=Math.round(17*U)+'px '+FT;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillText(val,x+w/2+1.5*U+1,y+h*0.64+1);ctx.fillStyle='#fff3c4';ctx.fillText(val,x+w/2+1.5*U,y+h*0.64);
  if(sub)txt(sub,x+w/2+1.5*U,y+h*0.9,5.4*U,col);
  ctx.restore();
}
function renderOver(){
  const g=G,r=g.result,R=g.run,t=stateT;
  dim(0.95);
  {const vg=ctx.createRadialGradient(W/2,H*0.3,10,W/2,H*0.3,Math.max(W,H)*0.8);vg.addColorStop(0,r.win?'rgba(120,80,20,0.28)':'rgba(110,20,40,0.26)');vg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}
  const mg=18*U,pw=W-mg*2;let y=SAT+10*U;
  // title
  {const k=easeOutBack(clamp(t/0.5,0,1)),s=0.6+0.4*k;ctx.save();ctx.translate(W/2,y+24*U);ctx.scale(s,s);ctx.globalAlpha=clamp(t/0.2,0,1);
   ttl(r.win?'Sunrise!':g.t<120?'Too Soon':g.t<300?'Night Took You':g.t<600?'You Fell':'A Long Night',0,0,44*U,r.win?'#ffd86b':'#e0505f','center',(pw)/s);ctx.restore();}
  y+=58*U;
  {const k=clamp((t-0.25)/0.35,0,1),kt=r.killer&&ETYPES[r.killer],kd=kt?tc(ename(r.killer)):'',boss=kt&&kt.kind==='boss';
   const line=r.win?(g.endless?'The dawn is only a pause':'You held until dawn'):kd?'Slain by '+(boss?kd:(/^[AEIOU]/i.test(kd)?'an ':'a ')+kd):'The night took you';
   ctx.globalAlpha=k;txt(line,W/2,y,8.6*U,'#b9b2d0');ctx.globalAlpha=1;}
  y+=22*U;
  // hero: gold earned
  {const k=clamp((t-0.4)/0.9,0,1),e=easeOutCubic(k),done=k>=1,hh=64*U;
   const pul=done?1+0.1*Math.max(0,1-(t-1.3)*3):1;
   ctx.save();ctx.globalAlpha=clamp((t-0.35)/0.2,0,1);
   ctx.fillStyle='#0a0812';ctx.fillRect(mg-PU(),y-PU(),pw+PU()*2,hh+PU()*2);
   const gr=ctx.createLinearGradient(0,y,0,y+hh);gr.addColorStop(0,'#4a3512');gr.addColorStop(1,'#2a1d0a');ctx.fillStyle=gr;ctx.fillRect(mg,y,pw,hh);
   ctx.fillStyle='rgba(255,221,120,0.14)';ctx.fillRect(mg,y,pw,hh*0.4);
   ctx.save();ctx.beginPath();ctx.rect(mg,y,pw,hh);ctx.clip();ctx.globalCompositeOperation='lighter';
   const sx=mg+((menuT*0.35)%1.6-0.3)*pw;ctx.fillStyle='rgba(255,236,170,0.1)';ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(sx+pw*0.16,y);ctx.lineTo(sx+pw*0.16-hh*0.4,y+hh);ctx.lineTo(sx-hh*0.4,y+hh);ctx.closePath();ctx.fill();ctx.restore();
   txt('GOLD EARNED',W/2,y+13*U,6.6*U,'#e8c470');
   ctx.save();ctx.translate(W/2,y+hh*0.62);ctx.scale(pul,pul);
   const num='+'+Math.round(r.gold*e);ctx.font=Math.round(26*U)+'px '+FT;const nw=ctx.measureText(num).width;
   icon('coin',-nw/2-16*U,0,20*U);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillText(num,4*U+1.5,1.5);ctx.fillStyle='#ffe27a';ctx.fillText(num,4*U,0);ctx.restore();
   ctx.restore();
   if(t<0.03){g.rcB=0;}
   if(done&&!g.rcB){g.rcB=1;sfx('coin');uiBurst(W/2,y+hh*0.62,'#ffd34d',22,220);uiBurst(W/2,y+hh*0.62,'#fff6c8',10,150);}
   y+=hh+14*U;}
  // stat grid
  const bosses=Object.values(R.boss||{}).reduce((a,b)=>a+b,0),elT=(R.champs||0)+(R.hunted||0);
  const dwT=Object.keys(R.dmgW||{}).reduce((a,k)=>a+R.dmgW[k],0),dwK=Object.keys(R.dmgW||{}).sort((a,b)=>R.dmgW[b]-R.dmgW[a])[0],dwOK=dwT>50&&dwK&&g.weapons[dwK];
  const cells=[
    ['SURVIVED',fmtTime(g.t*clamp((t-0.7)/0.8,0,1)),'#7fd6ff',r.newBest?'NEW BEST':''],
    ['KILLS',String(Math.round(g.kills*easeOutCubic(clamp((t-0.8)/0.8,0,1)))),'#ff8a7a',''],
    ['LEVEL',String(g.p.level),'#8af5d0',''],
    ['BOSSES SLAIN',String(bosses),'#ffd34d',''],
    ['ELITES AND CHAMPIONS',String(elT),'#ff6a8a',R.hunted?R.hunted+(R.hunted>1?' ELITES':' ELITE'):''],
    ['DAMAGE TAKEN',String(Math.round(R.taken||0)),'#c9a0ff','']
  ];
  const cg=8*U,cw=(pw-cg)/2,ch=50*U;
  cells.forEach((c,i)=>{const cx=mg+(i%2)*(cw+cg),cy=y+Math.floor(i/2)*(ch+cg);
    const sub=c[3]&&c[0]==='SURVIVED'?(0.5+0.5*Math.sin(menuT*7)>0.2?c[3]:''):c[3];
    recapCard(cx,cy,cw,ch,c[0],c[1],(t-0.7-0.08*i)/0.35,c[2],sub);});
  y+=3*(ch+cg)+4*U;
  // loadout
  {const k=clamp((t-1.3)/0.4,0,1);ctx.save();ctx.globalAlpha=k;loadout(W/2,y+22*U,30*U);ctx.restore();y+=76*U;
   if(dwOK){ctx.save();ctx.globalAlpha=k;const bw=pw-8*U,bx=mg+4*U,by=y-14*U,fr=R.dmgW[dwK]/dwT;
     chalk('MOST DAMAGE',bx,by-8*U,6.2*U,'#9a93b3','left');chalk(wName(g.weapons[dwK])+'  '+Math.round(fr*100)+'%',bx+bw,by-8*U,6.8*U,'#f4efe0','right');
     ctx.fillStyle='#0a0812';ctx.fillRect(bx-2,by-2,bw+4,7*U+4);ctx.fillStyle='#2a2440';ctx.fillRect(bx,by,bw,7*U);ctx.fillStyle='#e0903f';ctx.fillRect(bx,by,bw*fr*clamp((t-1.5)/0.5,0,1),7*U);ctx.fillStyle='#ffc477';ctx.fillRect(bx,by,bw*fr*clamp((t-1.5)/0.5,0,1),2*U);
     ctx.restore();y+=22*U;}}
  // achievements earned
  const na=Math.min(3,g.newAch.length);
  if(na){ctx.save();let ai=0;for(const a of g.newAch.slice(0,3)){const kk=clamp((t-1.6-0.12*ai)/0.3,0,1);ctx.globalAlpha=kk;
    ctx.fillStyle='rgba(255,226,120,0.1)';ctx.fillRect(mg,y+ai*20*U-8*U+(1-kk)*6*U,pw,17*U);
    icon('star',mg+12*U,y+ai*20*U+(1-kk)*6*U,10*U);txt(a.name+'  '+a.rwt,W/2+6*U,y+ai*20*U+(1-kk)*6*U,6.8*U,'#cfeccf');ai++;}ctx.restore();y+=na*20*U+4*U;}
  // next unlock
  const nu=nextUnlock();
  if(nu){const k=clamp((t-1.8)/0.4,0,1),tw=pw,tx=mg;
    ctx.save();ctx.globalAlpha=k;
    chalk('NEXT UNLOCK',tx+2*U,y,6.4*U,'#d49a64','left');chalk(nu.a.rwt.replace('Unlocks ',''),tx+tw-2*U,y,6.8*U,'#ffe0a0','right');
    const bw2=tw-4*U,bx=tx+2*U,by2=y+8*U;
    ctx.fillStyle='#0a0812';ctx.fillRect(bx-2,by2-2,bw2+4,7*U+4);ctx.fillStyle='#2a2036';ctx.fillRect(bx,by2,bw2,7*U);
    ctx.fillStyle='#e0903f';ctx.fillRect(bx,by2,bw2*nu.f*k,7*U);ctx.fillStyle='#ffc477';ctx.fillRect(bx,by2,bw2*nu.f*k,2*U);
    ctx.restore();y+=24*U;}
  const by=Math.min(Math.max(y+8*U,H*0.66),H-SAB-118*U);
  perfLink(H-SAB-10*U);
  resultPlanks(by,()=>newGame(g.endless,g.lv),'PLAY AGAIN',hasU('shop'),()=>{state='shop';scrollY=0;},()=>{state='menu';},stateT>1.0);
}

/* ================= POLISH HELPERS ================= */
function easeOutCubic(t){return 1-Math.pow(1-t,3);}
function easeOutBack(t){const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);}
const uiParts=[],uiFloats=[];
function uiFloat(x,y,s,c,big){uiFloats.push({x,y,s,c,t:big?1.4:1.0,max:big?1.4:1.0,big});}
function uiBurst(x,y,c,n,sp){
  if(uiParts.length>140)return;
  sp=sp||100;
  for(let i=0;i<n;i++){const a=Math.random()*TAU,s=sp*(0.4+Math.random()*0.8);
    uiParts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*0.3,t:0.45+Math.random()*0.35,max:0.8,c,r:(1.4+Math.random()*2.2)*U});}
}
function renderUIFx(dt){
  for(const q of uiParts){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=300*dt;q.vx*=0.985;}
  compact(uiParts,q=>q.t>0);
  for(const q of uiParts){
    ctx.globalAlpha=clamp(q.t/0.3,0,1);ctx.fillStyle=q.c;
    const s=Math.round(q.r);
    ctx.fillRect(Math.round(q.x-s/2),Math.round(q.y-s/2),s,s);
    if(q.r>2.6*U){ctx.fillStyle='#ffffff';ctx.fillRect(Math.round(q.x-0.5),Math.round(q.y-s),1,s*2);ctx.fillRect(Math.round(q.x-s),Math.round(q.y-0.5),s*2,1);}
  }
  ctx.globalAlpha=1;
  for(const f of uiFloats){f.t-=dt;f.y-=(f.big?26:34)*dt;}
  compact(uiFloats,f=>f.t>0);
  for(const f of uiFloats){
    const k=f.t/f.max,sz=(f.big?15:10.5)*U*(1+0.25*Math.max(0,k-0.8)*5);
    ctx.globalAlpha=Math.min(1,k*2.5);ctx.font=fpx(sz);ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#1a1008';ctx.fillText(f.s,f.x+1.5,f.y+1.5);ctx.fillStyle=f.c;ctx.fillText(f.s,f.x,f.y);
  }
  ctx.globalAlpha=1;
}
// pop-in scale/fade for panels and modals (t = seconds since shown)
function popBegin(t,cx,cy){
  const k=clamp(t/0.32,0,1),s=0.86+0.14*easeOutBack(k);
  ctx.save();ctx.globalAlpha=Math.min(1,k*3);
  cx=cx===undefined?W/2:cx;cy=cy===undefined?H/2:cy;
  ctx.translate(cx,cy);ctx.scale(s,s);ctx.translate(-cx,-cy);
}
function popEnd(){ctx.restore();}
// slide+fade in for a stagger index
function inBegin(t,i,dist){
  const k=clamp((t-0.045*i)/0.3,0,1),e=easeOutCubic(k);
  ctx.save();ctx.globalAlpha=k;ctx.translate(0,(1-e)*(dist||18)*U);
}

function scrollStep(dt){
  if(!(state==='ach'||state==='shop'||state==='codex'||state==='stats')){scrollV=0;return;}
  if(!drag){
    if(Math.abs(scrollV)>10){scrollY+=scrollV*dt;scrollV*=Math.exp(-3.4*dt);scrollShow=1;}else scrollV=0;
    if(scrollY<0){scrollV*=0.5;scrollY+=(0-scrollY)*Math.min(1,dt*12);}
    else if(scrollY>scrollMax){scrollV*=0.5;scrollY+=(scrollMax-scrollY)*Math.min(1,dt*12);}
    if(Math.abs(scrollV)<=10&&!(scrollY<0||scrollY>scrollMax))scrollShow=Math.max(0,scrollShow-dt*1.4);
  }
}
function drawScrollbar(top,bottom,col){
  if(scrollMax<2||scrollShow<=0.02)return;
  const h=bottom-top,th=Math.max(28*U,h*h/(h+scrollMax)),ty=top+(h-th)*clamp(scrollY/scrollMax,0,1),x=W-7*U;
  ctx.globalAlpha=Math.min(1,scrollShow)*0.85;
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(x,top,4*U,h);
  ctx.fillStyle=col;ctx.fillRect(x,ty,4*U,th);ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(x,ty,4*U,2);
  ctx.globalAlpha=1;
}
/* ================= MAIN LOOP ================= */
let FDT=1/60;let last=0,lastState='',prevState='',stateT=0;
const PF={u:0,r:0,n:0,sum:0,max:0,wk:0,log:[],ev:[],lv:0,t0:0,lastT:-1,sv:0};
function perfSample(raw,w0){
  if(state!=='play'||!G||raw>1000){PF.u=PF.r=0;return;}
  if(PF.G!==G){PF.G=G;PF.log=[];PF.ev=[];PF.n=PF.sum=PF.max=PF.wk=PF.u=PF.r=0;PF.lv=perfLvl;PF.lastT=-1;}
  PF.n++;PF.sum+=raw;if(raw>PF.max)PF.max=raw;PF.wk+=w0-(PF.w0||w0);
  if(perfLvl!==PF.lv){PF.lv=perfLvl;PF.ev.push('t='+Math.round(G.t)+'s auto quality dropped to level '+perfLvl+' (fpsEma '+fpsEma.toFixed(1)+'ms)');}
  const s=Math.floor(G.t);
  if(s!==PF.lastT&&PF.n>3){
    PF.lastT=s;const n=PF.n,m=performance&&performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):-1;
    if(PF.log.length<2400)PF.log.push([s,+(PF.sum/n).toFixed(1),+PF.max.toFixed(0),+(PF.u/n).toFixed(1),+(PF.r/n).toFixed(1),G.enemies.length,G.proj.length,G.eproj.length,G.parts.length,G.fx.length,G.floats.length,G.gems.length,G.summons.length,(G.hazards||[]).length,m,perfLvl]);
    PF.n=PF.sum=PF.max=PF.u=PF.r=0;
    if(s%30===0)try{localStorage.setItem('nightfall_perf',perfReport());}catch(e){}
  }
}
function perfReport(){
  const g=G||{},rows=PF.log.map(r=>r.join(',')).join('\n');
  const ua=navigator.userAgent,sc=screen.width+'x'+screen.height;
  return 'NIGHTFALL PERF REPORT v'+VERSION+'\ndevice: '+ua+'\nscreen '+sc+' dpr '+(window.devicePixelRatio||1)+' canvasDPR '+DPR+' view '+W+'x'+H+'\nlevel '+(g.lv||'?')+' time '+Math.round(g.t||0)+'s kills '+(g.kills||0)+' hunters '+(g.huntN||0)+'\nsettings: fps30='+(save.fps30?1:0)+' lowfx='+(save.lowfx?1:0)+' perfLvl='+perfLvl+' nonums='+(save.nonums?1:0)+'\nevents:\n'+(PF.ev.join('\n')||'none')+'\ncolumns: t,avgFrameMs,maxFrameMs,updateMs,renderMs,enemies,proj,eproj,parts,fx,floats,gems,summons,hazards,heapMB,perfLvl\n'+rows;
}
function copyPerf(){
  const t=perfReport();let ok=false;
  try{localStorage.setItem('nightfall_perf',t);}catch(e){}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);ok=true;}}catch(e){}
  if(!ok)try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.appendChild(a);a.focus();a.select();ok=document.execCommand('copy');a.remove();}catch(e){}
  PF.msg=ok?'COPIED':'COPY FAILED';PF.msgT=menuT;
}
function perfLink(y){
  const w=150*U,x=W/2-w/2,h=22*U;
  hitRow(x,y-h/2,w,h,copyPerf);
  const ok=PF.msg&&menuT-PF.msgT<2;
  txt(ok?PF.msg:'COPY PERF REPORT',W/2,y,6*U,ok?'#9be37a':'#8a84a3');
}
function frame(ts){
  requestAnimationFrame(frame);
  if(ts-last<((save.fps30||state==='pause')?25:12))return;
  const w0=performance.now();
  const raw=ts-last;perfSample(raw,w0);let dt=raw/1000;last=ts;FDT=Math.min(0.05,Math.max(0.001,dt));
  if(state==='play'&&perfLvl===0&&raw<250){fpsEma+=(raw-fpsEma)*0.05;const tg=save.fps30?33.3:16.7;if(fpsEma>tg*1.45){slowT+=raw/1000;if(slowT>4){perfLvl=1;resize();}}else slowT=Math.max(0,slowT-raw/500);}
  if(!(dt>0))dt=0.016;dt=Math.min(dt,0.05);
  menuT+=dt;
  if(state!==lastState){prevState=lastState;lastState=state;stateT=0;}stateT+=dt;
  buttons.length=0;
  musTick();scrollStep(dt);
  if(G&&G.lvlDelay>0)G.lvlDelay-=dt;
  if(state==='levelup'&&G&&G.chest&&stateT>=G.chestT)finishChest();
  if(state==='levelup')finishPick();
  if(state==='play'&&G){
    if(G.hitstop>0){G.hitstop-=dt;dt=0;}
    else if(G.slowT>0){G.slowT-=dt;dt*=0.35;}
    if(dt>0){const u0=performance.now();update(dt);PF.u+=performance.now()-u0;}
  }else if(state==='play')update(dt);
  else{
    for(let i=toasts.length-1;i>=0;i--){const q=toasts[i];if(q.out){q.oa+=dt;if(q.oa>=0.3)toasts.splice(i,1);}else{q.t-=dt;if(q.t<=0)toasts.splice(i,1);}}
    const live=toasts.filter(q=>!q.out);while(live.length>2){const q=live.shift();q.out=1;q.oa=0;}
  }
  for(const t of (state==='play'?toasts.slice(0,1):toasts))if(!(state==='play'&&G&&G.cine>0))t.a=(t.a||0)+dt;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,W,H);
  if(state==='menu')renderMenu();
  else if(state==='levels')renderLevels();
  else if(state==='settings')renderSettings();
  else if(state==='stats')renderStats();
  else if(state==='ach')renderAch();
  else if(state==='shop')renderShop();
  else if(state==='codex')renderCodex();
  else if(G){
    {const r0=performance.now();renderWorld();renderHUD();PF.r+=performance.now()-r0;}
    if(state==='levelup')renderLevelUp();
    else if(state==='pause')renderPause();
    else if(state==='victory')renderVictory();
    else if(state==='over')renderOver();
  }
  renderUIFx(dt);
  {const pl=s=>s==='play'||s==='pause'||s==='levelup';
   if(stateT<0.36&&!(pl(prevState)&&pl(state))&&!(prevState==='play'&&(state==='over'||state==='victory'))&&prevState){
     const k=stateT/0.36,cs=Math.max(8,Math.round(13*U)),cols=Math.ceil(W/cs),rows=Math.ceil(H/cs);ctx.fillStyle='#0a0812';
     for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const th=k*1.35-(j/rows)*0.35;if(hash(i*7+3,j*13+5)>th)ctx.fillRect(i*cs,j*cs,cs,cs);}
   }}
}
try{if('serviceWorker' in navigator&&location.protocol.startsWith('http')){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toasts.push({title:'Update installed',sub:'Close and reopen the game for the newest version',t:6});});}}catch(e){}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
addEventListener('resize',resize);
resize();
requestAnimationFrame(frame);
window.__nf={get pf(){return __pf;},get lastHitBy(){return lastHitBy;},spawnHunter,finishPick,RELICS,openChest,toasts,spawnFormation,startEvent,spawnBoss,addSummon,get scrollY(){return scrollY;},get scrollV(){return scrollV;},setBot:v=>{botMove=v;},spawnEnemy,makeElite,setScroll:v=>{scrollY=v;},audioTest,sfxTest,get AC(){return AC;},get MUS(){return MUS;},sfx,audio,SFXR,claimAch,markSeen,get codexTab(){return codexTab;},set codexTab(v){codexTab=v;},get dexSel(){return dexSel;},set dexSel(v){dexSel=v;},get state(){return state;},get G(){return G;},newGame,update,renderWorld,renderHUD,choose,save,set state(v){state=v;},ACH,checkAch,openLevelUp,endRun,hasU,unlockAch,hurtPlayer,hurt,onKill};
})();
