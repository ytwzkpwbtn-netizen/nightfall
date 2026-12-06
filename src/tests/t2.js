const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','..','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
fs.writeFileSync('/tmp/game_extracted.js',code);
const noop=()=>{};
function mkCtx(){return new Proxy({},{get:(t,k)=>{if(k in t)return t[k];if(k==='createRadialGradient'||k==='createLinearGradient')return()=>({addColorStop:noop});if(k==='measureText')return(s)=>({width:String(s).length*8});if(k==='createImageData')return(w,h)=>({data:new Uint8ClampedArray(w*h*4)});return noop;},set:(t,k,v)=>{t[k]=v;return true;}});}
const mkCanvas=()=>({width:0,height:0,style:{},getContext:mkCtx,addEventListener:noop,setPointerCapture:noop});
const cv=mkCanvas();
global.window=global;global.innerWidth=390;global.innerHeight=800;global.devicePixelRatio=3;
global.document={getElementById:()=>cv,createElement:()=>mkCanvas(),body:{appendChild:noop},addEventListener:noop,hidden:false,fonts:{load:noop}};
global.getComputedStyle=()=>({paddingTop:'47px',paddingBottom:'34px'});
const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;}};
global.Image=function(){this.complete=true;this.width=256;this.height=256;};
let raf=null;global.requestAnimationFrame=f=>{raf=f;};
global.addEventListener=noop;global.performance={now:()=>Date.now()};global.location={protocol:'https:'};global.navigator={};
(0,eval)(code);
const nf=window.__nf;let ts=0;
function step(n){for(let i=0;i<n;i++){ts+=16.7;const f=raf;raf=null;f(ts);}}
const mode=process.argv[2]||'normal';
step(5);
for(const s of ['menu','levels','ach','shop']){nf.state=s;step(3);}
nf.state='menu';
// give unlocks to test everything
if(mode==='god'||mode==='wtest'){for(const k of ['shop','evo','level2','weapon:axe','weapon:thorn','weapon:wisp','weapon:lantern','weapon:crescent','weapon:storm','weapon:firefly','weapon:spore','passive:regen','passive:haste'])nf.save.unl[k]=1;}
if(mode==='wtest'){
  for(const id of ['bow','axe','thorn','wisp','lantern','crescent','storm','firefly','spore'])for(const [stage,lvl] of [[0,1],[0,7],[1,4]]){
    nf.newGame(false);const g=nf.G;g.weapons={};g.weapons[id]={id,stage,lvl,t:0.1,a:0};g.t=240;g.p.hp=g.p.maxHp=1e9;g.nextEvent=1e9;g.bossIdx=99;g.nextCycle=1e9;g.nextSwarm=1e9;
    let e0=0;try{for(let i=0;i<60*20;i++){step(1);if(nf.state==='levelup'){g.lvlDelay=0;nf.state='play';g.pending=0;}}}catch(e){console.log('ERR',id,stage,lvl,e.stack);e0=1;}
    console.log(id.padEnd(9),'stage',stage,'lvl',lvl,'kills in 20s',g.kills,e0?'ERROR':'');
  }
  process.exit(0);
}
nf.newGame(false,+process.env.LV||1);
let errs=0,lastPrint=-1;
const maxFrames=60*60*(mode==='god'?22:3);
for(let s=0;s<maxFrames;s++){
  try{if(mode==='god'&&nf.G)nf.G.p.hp=nf.G.p.maxHp;step(1);}catch(e){console.log('ERR',e.stack);errs++;break;}
  if(nf.state==='levelup'){nf.G.lvlDelay=0;nf.choose(nf.G.opts[Math.floor(Math.random()*nf.G.opts.length)]);}
  if(nf.state==='victory'){console.log('VICTORY at',nf.G.t.toFixed(0),'kills',nf.G.kills);step(3);nf.G.endless=true;nf.G.won=true;nf.state='play';}
  if(nf.state==='over'){console.log('over at',nf.G.t.toFixed(1),'kills',nf.G.kills,'win',nf.G.result.win,'lvl',nf.G.p.level);step(3);break;}
  const g=nf.G;if(g&&Math.floor(g.t/120)!==lastPrint){lastPrint=Math.floor(g.t/120);console.log('t',g.t.toFixed(0),'en',g.enemies.length,'hp',g.p.hp.toFixed(0),'lvl',g.p.level,'weapons',Object.values(g.weapons).map(w=>w.id+w.stage+'.'+w.lvl).join(','));}
}
if(mode==='god'){nf.state='over';}
console.log('elites',JSON.stringify(nf.save.elites),'frenzies',nf.save.stats.frenzies,'seenK',JSON.stringify(nf.save.seen.k));console.log('unl',JSON.stringify(nf.save.unl),'ach',Object.keys(nf.save.ach).join(','));
step(3);
console.log('errs',errs);
