const fs=require('fs');
let seed=+process.env.SEED||1;Math.random=function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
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

const SKILL=process.env.SKILL||'good',UNL=process.env.UNL||'fresh',MAXMIN=+(process.env.MINUTES||16);
step(5);nf.state='menu';
if(UNL==='mid'){for(const k of ['shop','evo','level2','weapon:axe','weapon:thorn','weapon:wisp','weapon:lantern','weapon:crescent','weapon:storm','weapon:firefly','weapon:spore','weapon:flask','weapon:snare','passive:regen','passive:haste','passive:fang','passive:mark'])nf.save.unl[k]=1;nf.save.shop={hp:[0,3],dmg:[0,3],spd:[0,2],mag:[0,2],xp:[0,2],gold:[0,0]};}
if(process.env.STARTW)nf.save.startW=process.env.STARTW;
nf.newGame(false,+process.env.LV||1);
if(process.env.RELIC){for(const k of process.env.RELIC.split(',')){nf.G.relics.push(k);nf.RELICS[k].apply(nf.G.p,nf.G);}}
const per=SKILL==='good'?10:30;let mv={x:0,y:0},lastHp=null,hpLost=0;const rows=[];let dead=-1;
function decide(){
  const g=nf.G,p=g.p;
  const N=SKILL==='good'?24:8,T=0.6,sp=p.speed;
  const es=[];for(const e of g.enemies){if(e.dead)continue;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d>260)continue;es.push(e);}
  let best=null,bc=1e18;
  for(let i=-1;i<N;i++){
    const a=i<0?0:i/N*Math.PI*2,vx=i<0?0:Math.cos(a),vy=i<0?0:Math.sin(a);
    let cost=0;
    for(const tt of [0.25,0.6]){
      const px=p.x+vx*sp*tt,py=p.y+vy*sp*tt;
      for(const e of es){
        const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,ms=e.stamp?e.sp:e.sp*0.9;
        const ex=e.x+(e.stamp?e.sdx:dx/d)*ms*tt,ey=e.y+(e.stamp?e.sdy:dy/d)*ms*tt;
        const dd=Math.hypot(px-ex,py-ey),R=e.r+p.r+(e.boss?60:26);
        if(dd<R)cost+=(R-dd)*(R-dd)*(e.dmg||5)*(tt<0.4?1.3:1)*(e.boss?1.5:1);
      }
      if(g.summons)for(const sm of g.summons){const dd=Math.hypot(px-sm.x,py-sm.y),R=sm.r+24;if(dd<R)cost+=(R-dd)*(R-dd)*(sm.drain?30:10);}
      if(g.traps)for(const tr of g.traps){const dd=Math.hypot(px-tr.x,py-tr.y),R=26;if(tr.t>0&&dd<R)cost+=(R-dd)*(R-dd)*12;}
      for(const q of g.eproj){const qx=q.x+q.vx*tt,qy=q.y+q.vy*tt,dd=Math.hypot(px-qx,py-qy),R=q.r+p.r+8;if(dd<R)cost+=(R-dd)*(R-dd)*(q.dmg||6)*1.5;}
    }
    // prefer gems when relatively safe
    const px2=p.x+vx*sp*0.6,py2=p.y+vy*sp*0.6;
    let gd=1e9;for(const m of g.gems){const d=Math.hypot(m.x-px2,m.y-py2);if(d<gd)gd=d;}
    if(gd<400)cost+=gd*0.35;
    if(mv&&(mv.x||mv.y)&&i>=0)cost-=(vx*mv.x+vy*mv.y)*20;   // inertia
    if(i<0)cost+=25;
    if(SKILL==='poor')cost+=Math.random()*400;
    if(cost<bc){bc=cost;best={x:vx,y:vy};}
  }
  mv=best;nf.setBot(mv);
}
function pickOpt(g){
  let o=g.opts;if(process.env.SOLO){const f=o.filter(x=>x.kind!=='w'||g.weapons[x.key]);if(f.length)o=f;}
  const score=x=>x.kind==='evo'?100:x.kind==='w'?(x.lvl===1?80:70)+Math.random():x.kind==='p'?50+Math.random():x.kind==='heal'?20:10;
  return o.slice().sort((a,b)=>score(b)-score(a))[0];
}
let deathInfo=null;const hunts={};let f=0,min=-1,errs=0,acc={hp:0,en:0,n:0};
const maxFrames=60*60*MAXMIN;
for(let s=0;s<maxFrames;s++){
  if(f++%per===0&&nf.state==='play')decide();
  try{step(1);}catch(e){errs++;break;}
  if(nf.state==='levelup'){nf.G.lvlDelay=0;nf.choose(pickOpt(nf.G));}
  if(nf.state==='victory'){dead=-2;break;}
  if(nf.state==='over'){dead=nf.G.t;const g0=nf.G,c={};for(const e of g0.enemies){if(e.dead)continue;if(Math.hypot(e.x-g0.p.x,e.y-g0.p.y)<70){const k=(e.el?e.el+' ':'')+e.k;c[k]=(c[k]||0)+1;}}deathInfo={boss:!!(g0.boss&&!g0.boss.dead),bossName:g0.boss&&g0.boss.k,near:c,en:g0.enemies.length,frenzy:g0.frenzy>0,w:Object.values(g0.weapons).map(w=>w.id+w.stage+'.'+w.lvl).join(',')};break;}
  const g=nf.G;if(!g)continue;
  if(process.env.FORCEHUNT){for(const[t0,k]of[[330,'nightstalker'],[470,'blood_witch'],[610,'iron_revenant']]){if(g.t>=t0&&!hunts[k]){hunts[k]={t:g.t,dmg:0};Object.defineProperty(hunts[k],'e',{value:nf.spawnHunter(k),enumerable:false});}}}
  for(const k in hunts){const h=hunts[k];if(h.e&&h.e.dead&&!h.ttk)h.ttk=Math.round(g.t-h.t);if(h.e&&!h.ttk)h.hp=Math.round(h.e.hp/h.e.maxHp*100);}
  if(lastHp!==null&&g.p.hp<lastHp){const hk=nf.lastHitBy;if(hunts[hk]&&!hunts[hk].ttk)hunts[hk].dmg+=lastHp-g.p.hp;}
  if(lastHp!==null&&g.p.hp<lastHp)hpLost+=lastHp-g.p.hp;lastHp=g.p.hp;
  acc.hp+=g.p.hp/g.p.maxHp;acc.en+=g.enemies.length;acc.n++;
  const m=Math.floor(g.t/60);
  if(m!==min&&m>0){rows.push({m,hp:acc.hp/acc.n,en:acc.en/acc.n,lvl:g.p.level,kills:g.kills,lost:hpLost,elites:nf.save.stats.elites,w:Object.values(g.weapons).map(w=>w.id+w.stage+'.'+w.lvl).join(',')});min=m;acc={hp:0,en:0,n:0};hpLost=0;}
}
console.log(JSON.stringify({hunts,killer:nf.lastHitBy,deathInfo,seed:process.env.SEED,skill:SKILL,unl:UNL,dead:dead===-2?'WIN':dead.toFixed?dead.toFixed(0):dead,errs,rows}));
